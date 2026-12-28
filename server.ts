import express from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Data directory confined strictly within workspace root
const DATA_DIR = path.resolve(__dirname, 'data');
const MESSAGES_FILE = path.resolve(DATA_DIR, 'contact_messages.json');

interface ContactMessageRecord {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  receivedAt: string;
}

const DEFAULT_SUBJECT = 'General Inquiry';

// Lightweight in-memory IP rate limiter (5 requests per 15 minutes)
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX = 5;
const ipHits = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  if (ipHits.size > 500) {
    for (const [key, timestamps] of ipHits.entries()) {
      const fresh = timestamps.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
      if (fresh.length === 0) {
        ipHits.delete(key);
      } else {
        ipHits.set(key, fresh);
      }
    }
  }
  const hits = (ipHits.get(ip) ?? []).filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  if (hits.length >= RATE_LIMIT_MAX) {
    ipHits.set(ip, hits);
    return true;
  }
  hits.push(now);
  ipHits.set(ip, hits);
  return false;
}

function cleanSingleLine(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\r\n\t\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, maxLen);
}

function cleanMultiLine(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]+/g, '').trim().slice(0, maxLen);
}

function isValidEmail(email: string): boolean {
  return email.length <= 160 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

let writeQueue: Promise<void> = Promise.resolve();

function saveMessage(record: ContactMessageRecord): Promise<void> {
  const task = writeQueue.then(async () => {
    // Enforce strict directory boundary check
    if (!MESSAGES_FILE.startsWith(DATA_DIR + path.sep)) {
      throw new Error('Invalid storage path.');
    }
    await fs.promises.mkdir(DATA_DIR, { recursive: true });

    let existing: ContactMessageRecord[] = [];
    try {
      const raw = await fs.promises.readFile(MESSAGES_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        existing = parsed;
      }
    } catch (err) {
      const code = (err as NodeJS.ErrnoException).code;
      if (code !== 'ENOENT') {
        throw err;
      }
    }

    existing.unshift(record);
    const capped = existing.slice(0, 500);
    const tempPath = path.resolve(
      DATA_DIR,
      `.contact_messages.${crypto.randomBytes(6).toString('hex')}.tmp`
    );
    if (!tempPath.startsWith(DATA_DIR + path.sep)) {
      throw new Error('Invalid temp file path.');
    }

    await fs.promises.writeFile(tempPath, JSON.stringify(capped, null, 2), 'utf-8');
    await fs.promises.rename(tempPath, MESSAGES_FILE);
  });

  writeQueue = task.catch(() => {});
  return task;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use(express.json({ limit: '32kb' }));

  // Return clean JSON error for malformed JSON payloads without leaking stack traces
  app.use(
    (
      err: unknown,
      _req: express.Request,
      res: express.Response,
      next: express.NextFunction
    ) => {
      if (err instanceof SyntaxError && 'status' in err && (err as { status?: number }).status === 400) {
        res.status(400).json({ ok: false, error: 'Invalid JSON request body.' });
        return;
      }
      next(err);
    }
  );

  // Baseline security headers (avoiding X-Frame-Options for preview iframe compatibility)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  // Health endpoint
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Contact form backend integration
  app.post('/api/contact', async (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ ok: false, error: 'Invalid request payload.' });
      return;
    }

    // Silent honeypot drop for bots
    const honeypot = cleanSingleLine(body.website, 100);
    if (honeypot.length > 0) {
      res.status(200).json({
        ok: true,
        id: `SC-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
        receivedAt: new Date().toISOString(),
      });
      return;
    }

    const clientIp = req.ip || 'unknown';
    if (isRateLimited(clientIp)) {
      res.status(429).json({
        ok: false,
        error: 'Too many messages sent recently. Please wait a few minutes and try again.',
      });
      return;
    }

    const name = cleanSingleLine(body.name, 100);
    const email = cleanSingleLine(body.email, 160).toLowerCase();
    const rawSubject = cleanSingleLine(body.subject, 120);
    const subject = rawSubject.length > 0 ? rawSubject : DEFAULT_SUBJECT;
    const message = cleanMultiLine(body.message, 2000);

    if (name.length < 2) {
      res.status(400).json({ ok: false, error: 'Please provide your full name.' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ ok: false, error: 'Please provide a valid email address.' });
      return;
    }
    if (message.length < 10) {
      res.status(400).json({
        ok: false,
        error: 'Please enter a message of at least 10 characters.',
      });
      return;
    }

    const record: ContactMessageRecord = {
      id: `SC-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
      name,
      email,
      subject,
      message,
      receivedAt: new Date().toISOString(),
    };

    try {
      await saveMessage(record);
      res.status(201).json({
        ok: true,
        id: record.id,
        receivedAt: record.receivedAt,
      });
    } catch (err) {
      console.error('Failed to persist contact inquiry:', err instanceof Error ? err.message : err);
      res.status(500).json({
        ok: false,
        error: 'Unable to save your message right now. Please try again later.',
      });
    }
  });

  // Dynamic SEO endpoints
  const resolveBaseUrl = (req: express.Request): string => {
    const rawHost = req.get('host') || 'localhost';
    const safeHost = /^[a-zA-Z0-9.-]+(:\d{1,5})?$/.test(rawHost) ? rawHost : 'localhost';
    const raw = process.env.APP_URL || `${req.protocol}://${safeHost}`;
    try {
      const parsed = new URL(raw);
      if (
        (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') ||
        parsed.username ||
        parsed.password
      ) {
        return '';
      }
      return parsed.origin;
    } catch {
      return '';
    }
  };

  const escapeXml = (str: string): string =>
    str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');

  app.get('/robots.txt', (req, res) => {
    const baseUrl = resolveBaseUrl(req);
    const sitemapLine = baseUrl ? `Sitemap: ${baseUrl}/sitemap.xml\n` : '';
    res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /api/\n${sitemapLine}`);
  });

  app.get('/sitemap.xml', (req, res) => {
    const baseUrl = resolveBaseUrl(req);
    const today = new Date().toISOString().split('T')[0];
    const loc = escapeXml(`${baseUrl}/`);
    res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
`);
  });

  // Explicit JSON 404 for unknown API endpoints
  app.use('/api', (_req, res) => {
    res.status(404).json({ ok: false, error: 'Endpoint not found.' });
  });

  if (IS_PROD) {
    const distDir = path.resolve(__dirname, 'dist');
    // Aggressive immutable caching for optimized media assets
    app.use(
      '/assets/optimized',
      express.static(path.resolve(distDir, 'assets/optimized'), {
        maxAge: '30d',
        immutable: true,
      })
    );
    app.use(express.static(distDir, { maxAge: '1h' }));
    // Return 404 for missing static assets instead of serving index.html
    app.use('/assets', (_req, res) => {
      res.status(404).send('Asset not found');
    });
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Portfolio server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server failed to start:', err);
  process.exit(1);
});
