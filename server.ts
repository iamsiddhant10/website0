import express from 'express';
import crypto from 'crypto';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Primary data directory inside workspace root, with writable tmpdir fallback for read-only hosts
const PRIMARY_DATA_DIR = path.resolve(__dirname, 'data');
const FALLBACK_DATA_DIR = path.resolve(os.tmpdir(), 'sc-portfolio-data');
let activeDataDir = PRIMARY_DATA_DIR;

function getMessagesFile(dir: string): string {
  const file = path.resolve(dir, 'contact_messages.json');
  if (!file.startsWith(dir + path.sep)) throw new Error('Invalid storage path.');
  return file;
}

function getAuthFile(dir: string): string {
  const file = path.resolve(dir, 'admin_auth.json');
  if (!file.startsWith(dir + path.sep)) throw new Error('Invalid auth path.');
  return file;
}

type MessageStatus = 'unread' | 'read' | 'replied';

interface ContactMessageRecord {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: MessageStatus;
  emailed: boolean;
  receivedAt: string;
}

interface AdminAuthRecord {
  passcodeHash: string;
  claimedAt: string;
}

const DEFAULT_SUBJECT = 'General Inquiry';
const DEFAULT_RECIPIENT_EMAIL = 'siddhantschaudhary10@gmail.com';
const SESSION_TTL_MS = 2 * 60 * 60 * 1000;
const SESSION_SECRET =
  process.env.INBOX_SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

// Lightweight in-memory IP rate limiters
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const CONTACT_RATE_LIMIT_MAX = 20;
const AUTH_RATE_LIMIT_MAX = 10;
const contactIpHits = new Map<string, number[]>();
const authIpHits = new Map<string, number[]>();

function isRateLimited(store: Map<string, number[]>, ip: string, maxHits: number): boolean {
  const now = Date.now();
  if (store.size > 500) {
    for (const [key, timestamps] of store.entries()) {
      const fresh = timestamps.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
      if (fresh.length === 0) {
        store.delete(key);
      } else {
        store.set(key, fresh);
      }
    }
  }
  const hits = (store.get(ip) ?? []).filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  if (hits.length >= maxHits) {
    store.set(ip, hits);
    return true;
  }
  hits.push(now);
  store.set(ip, hits);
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

function normalizeMessage(raw: unknown): ContactMessageRecord | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  if (typeof obj.id !== 'string' || typeof obj.name !== 'string' || typeof obj.email !== 'string') {
    return null;
  }
  const status: MessageStatus =
    obj.status === 'read' || obj.status === 'replied' ? obj.status : 'unread';
  return {
    id: obj.id,
    name: obj.name,
    email: obj.email,
    subject: typeof obj.subject === 'string' && obj.subject ? obj.subject : DEFAULT_SUBJECT,
    message: typeof obj.message === 'string' ? obj.message : '',
    status,
    emailed: Boolean(obj.emailed),
    receivedAt: typeof obj.receivedAt === 'string' ? obj.receivedAt : new Date().toISOString(),
  };
}

let writeQueue: Promise<void> = Promise.resolve();
let authQueue: Promise<void> = Promise.resolve();
let memoryMessagesFallback: ContactMessageRecord[] = [];

async function ensureWritableDataDir(): Promise<string> {
  try {
    await fs.promises.mkdir(activeDataDir, { recursive: true });
    await fs.promises.access(activeDataDir, fs.constants.W_OK);
    return activeDataDir;
  } catch {
    activeDataDir = FALLBACK_DATA_DIR;
    await fs.promises.mkdir(activeDataDir, { recursive: true });
    return activeDataDir;
  }
}

async function readMessagesUnsafe(): Promise<ContactMessageRecord[]> {
  for (const dir of [activeDataDir, PRIMARY_DATA_DIR, FALLBACK_DATA_DIR]) {
    try {
      const file = getMessagesFile(dir);
      const raw = await fs.promises.readFile(file, 'utf-8');
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      const normalized = parsed
        .map(normalizeMessage)
        .filter((m): m is ContactMessageRecord => m !== null);
      memoryMessagesFallback = normalized;
      return normalized;
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code === 'ENOENT') continue;
      throw err;
    }
  }
  return memoryMessagesFallback;
}

async function writeMessagesUnsafe(records: ContactMessageRecord[]): Promise<void> {
  const capped = records.slice(0, 500);
  memoryMessagesFallback = capped;
  const dir = await ensureWritableDataDir();
  const targetFile = getMessagesFile(dir);
  const tempPath = path.resolve(
    dir,
    `.contact_messages.${crypto.randomBytes(6).toString('hex')}.tmp`
  );
  if (!tempPath.startsWith(dir + path.sep)) {
    throw new Error('Invalid temp file path.');
  }
  await fs.promises.writeFile(tempPath, JSON.stringify(capped, null, 2), 'utf-8');
  await fs.promises.rename(tempPath, targetFile);
}

function enqueueMessageMutation<T>(fn: (records: ContactMessageRecord[]) => Promise<{ next?: ContactMessageRecord[]; result: T }>): Promise<T> {
  const task = writeQueue.then(async () => {
    const current = await readMessagesUnsafe();
    const { next, result } = await fn(current);
    if (next) {
      await writeMessagesUnsafe(next);
    }
    return result;
  });
  writeQueue = task.then(
    () => undefined,
    () => undefined
  );
  return task;
}

function saveMessage(record: ContactMessageRecord): Promise<void> {
  return enqueueMessageMutation(async (current) => ({
    next: [record, ...current],
    result: undefined,
  }));
}

async function readAdminAuth(): Promise<AdminAuthRecord | null> {
  for (const dir of [activeDataDir, PRIMARY_DATA_DIR, FALLBACK_DATA_DIR]) {
    try {
      const file = getAuthFile(dir);
      const raw = await fs.promises.readFile(file, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<AdminAuthRecord>;
      if (typeof parsed.passcodeHash === 'string' && parsed.passcodeHash.includes(':')) {
        return {
          passcodeHash: parsed.passcodeHash,
          claimedAt:
            typeof parsed.claimedAt === 'string' ? parsed.claimedAt : new Date().toISOString(),
        };
      }
      return null;
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code === 'ENOENT') continue;
      throw err;
    }
  }
  return null;
}

function scryptAsync(password: string, salt: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    crypto.scrypt(password, salt, 64, (err, derivedKey) => {
      if (err) reject(err);
      else resolve(derivedKey);
    });
  });
}

async function hashPasscode(passcode: string): Promise<string> {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = await scryptAsync(passcode, salt);
  return `${salt}:${derived.toString('hex')}`;
}

async function verifyPasscodeHash(passcode: string, stored: string): Promise<boolean> {
  const [salt, expectedHex] = stored.split(':');
  if (!salt || !expectedHex) return false;
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  const actualBuf = await scryptAsync(passcode, salt);
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

function safeEqualStrings(a: string, b: string): boolean {
  const digestA = crypto.createHash('sha256').update(a).digest();
  const digestB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

function issueInboxToken(): { token: string; expiresAt: number } {
  const expiresAt = Date.now() + SESSION_TTL_MS;
  const payload = Buffer.from(JSON.stringify({ sub: 'owner', exp: expiresAt })).toString(
    'base64url'
  );
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return { token: `${payload}.${signature}`, expiresAt };
}

function verifyInboxToken(authHeader: string | undefined): boolean {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return false;
  const rawToken = authHeader.slice(7).trim();
  const parts = rawToken.split('.');
  if (parts.length !== 2) return false;
  const [payload, signature] = parts;
  if (!payload || !signature) return false;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  const actualBuf = Buffer.from(signature);
  const expectedBuf = Buffer.from(expectedSig);
  if (actualBuf.length !== expectedBuf.length) return false;
  if (!crypto.timingSafeEqual(actualBuf, expectedBuf)) return false;

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8')) as {
      sub?: string;
      exp?: number;
    };
    return decoded.sub === 'owner' && typeof decoded.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

async function sendEmailNotification(record: ContactMessageRecord): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return false;

  const rawRecipient = process.env.CONTACT_RECIPIENT_EMAIL?.trim() || DEFAULT_RECIPIENT_EMAIL;
  const recipient = isValidEmail(rawRecipient) ? rawRecipient : DEFAULT_RECIPIENT_EMAIL;
  const from =
    process.env.RESEND_FROM_EMAIL?.trim() || 'Portfolio Contact <onboarding@resend.dev>';

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [recipient],
        reply_to: record.email,
        subject: `[Portfolio Inquiry] ${record.subject}`,
        text: [
          `Reference: ${record.id}`,
          `From: ${record.name} <${record.email}>`,
          `Subject: ${record.subject}`,
          `Received: ${record.receivedAt}`,
          '',
          record.message,
        ].join('\n'),
      }),
      signal: AbortSignal.timeout(6000),
    });
    return res.ok;
  } catch {
    return false;
  }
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
        emailed: false,
        receivedAt: new Date().toISOString(),
      });
      return;
    }

    const clientIp = req.ip || 'unknown';
    if (isRateLimited(contactIpHits, clientIp, CONTACT_RATE_LIMIT_MAX)) {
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
      status: 'unread',
      emailed: false,
      receivedAt: new Date().toISOString(),
    };

    try {
      record.emailed = await sendEmailNotification(record);
      await saveMessage(record);
      res.status(201).json({
        ok: true,
        id: record.id,
        emailed: record.emailed,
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

  // Owner Inbox authentication status
  app.get('/api/inbox/status', async (_req, res) => {
    try {
      const envPasscode = process.env.ADMIN_PASSCODE?.trim();
      if (envPasscode) {
        res.json({ ok: true, configured: true, envManaged: true });
        return;
      }
      const saved = await readAdminAuth();
      res.json({ ok: true, configured: Boolean(saved), envManaged: false });
    } catch {
      res.status(500).json({ ok: false, error: 'Unable to check inbox status.' });
    }
  });

  // One-time Owner Inbox passcode claim (locked permanently once configured or if ADMIN_PASSCODE is set)
  app.post('/api/inbox/setup', async (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (isRateLimited(authIpHits, clientIp, AUTH_RATE_LIMIT_MAX)) {
      res.status(429).json({ ok: false, error: 'Too many attempts. Please wait a few minutes.' });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    const passcode = typeof body?.passcode === 'string' ? body.passcode : '';
    if (passcode.length < 8 || passcode.length > 128) {
      res.status(400).json({
        ok: false,
        error: 'Passcode must be between 8 and 128 characters.',
      });
      return;
    }

    try {
      const session = await new Promise<{ token: string; expiresAt: number } | 'conflict'>(
        (resolve, reject) => {
          const run = authQueue.then(async () => {
            if (process.env.ADMIN_PASSCODE?.trim()) {
              return 'conflict' as const;
            }
            const existing = await readAdminAuth();
            if (existing) {
              return 'conflict' as const;
            }
            const passcodeHash = await hashPasscode(passcode);
            const dir = await ensureWritableDataDir();
            const authTarget = getAuthFile(dir);
            const tempPath = path.resolve(
              dir,
              `.admin_auth.${crypto.randomBytes(6).toString('hex')}.tmp`
            );
            if (!tempPath.startsWith(dir + path.sep)) {
              throw new Error('Invalid auth storage path.');
            }
            const payload: AdminAuthRecord = {
              passcodeHash,
              claimedAt: new Date().toISOString(),
            };
            await fs.promises.writeFile(tempPath, JSON.stringify(payload, null, 2), 'utf-8');
            await fs.promises.rename(tempPath, authTarget);
            return issueInboxToken();
          });
          authQueue = run.then(
            () => undefined,
            () => undefined
          );
          run.then(resolve, reject);
        }
      );

      if (session === 'conflict') {
        res.status(409).json({ ok: false, error: 'Owner passcode is already configured.' });
        return;
      }

      res.status(201).json({ ok: true, token: session.token, expiresAt: session.expiresAt });
    } catch {
      res.status(500).json({ ok: false, error: 'Unable to configure inbox passcode.' });
    }
  });

  // Owner Inbox sign-in
  app.post('/api/inbox/login', async (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (isRateLimited(authIpHits, clientIp, AUTH_RATE_LIMIT_MAX)) {
      res.status(429).json({ ok: false, error: 'Too many login attempts. Please wait a few minutes.' });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    const passcode = typeof body?.passcode === 'string' ? body.passcode : '';
    if (!passcode || passcode.length > 128) {
      res.status(400).json({ ok: false, error: 'Please enter your passcode.' });
      return;
    }

    try {
      const envPasscode = process.env.ADMIN_PASSCODE?.trim();
      let valid = false;

      if (envPasscode) {
        valid = safeEqualStrings(passcode, envPasscode);
      } else {
        const saved = await readAdminAuth();
        if (!saved) {
          res.status(409).json({ ok: false, error: 'Owner passcode has not been set up yet.' });
          return;
        }
        valid = await verifyPasscodeHash(passcode, saved.passcodeHash);
      }

      if (!valid) {
        res.status(401).json({ ok: false, error: 'Incorrect passcode.' });
        return;
      }

      const session = issueInboxToken();
      res.json({ ok: true, token: session.token, expiresAt: session.expiresAt });
    } catch {
      res.status(500).json({ ok: false, error: 'Authentication failed.' });
    }
  });

  const requireOwnerAuth: express.RequestHandler = (req, res, next) => {
    if (!verifyInboxToken(req.get('authorization'))) {
      res.status(401).json({ ok: false, error: 'Unauthorized. Please sign in to the Owner Inbox.' });
      return;
    }
    next();
  };

  // Protected Owner Inbox routes
  app.get('/api/messages', requireOwnerAuth, async (_req, res) => {
    try {
      const messages = await enqueueMessageMutation(async (current) => ({ result: current }));
      res.json({ ok: true, messages });
    } catch {
      res.status(500).json({ ok: false, error: 'Unable to load messages.' });
    }
  });

  app.patch('/api/messages/:id', requireOwnerAuth, async (req, res) => {
    const id = req.params.id;
    if (!/^SC-[A-F0-9]{6}$/.test(id)) {
      res.status(400).json({ ok: false, error: 'Invalid message reference.' });
      return;
    }
    const body = req.body as Record<string, unknown> | undefined;
    const status = body?.status;
    if (status !== 'unread' && status !== 'read' && status !== 'replied') {
      res.status(400).json({ ok: false, error: 'Invalid message status.' });
      return;
    }

    try {
      const updated = await enqueueMessageMutation(async (current) => {
        const index = current.findIndex((m) => m.id === id);
        if (index === -1) return { result: null };
        const copy = [...current];
        copy[index] = { ...copy[index], status };
        return { next: copy, result: copy[index] };
      });
      if (!updated) {
        res.status(404).json({ ok: false, error: 'Message not found.' });
        return;
      }
      res.json({ ok: true, message: updated });
    } catch {
      res.status(500).json({ ok: false, error: 'Unable to update message.' });
    }
  });

  app.delete('/api/messages/:id', requireOwnerAuth, async (req, res) => {
    const id = req.params.id;
    if (!/^SC-[A-F0-9]{6}$/.test(id)) {
      res.status(400).json({ ok: false, error: 'Invalid message reference.' });
      return;
    }

    try {
      const removed = await enqueueMessageMutation(async (current) => {
        const next = current.filter((m) => m.id !== id);
        if (next.length === current.length) return { result: false };
        return { next, result: true };
      });
      if (!removed) {
        res.status(404).json({ ok: false, error: 'Message not found.' });
        return;
      }
      res.json({ ok: true });
    } catch {
      res.status(500).json({ ok: false, error: 'Unable to delete message.' });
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
