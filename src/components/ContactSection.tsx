import { useState, type FormEvent } from 'react';
import { ArrowUpRight, Check, Copy, Inbox, Mail, MapPin, Phone, Send } from 'lucide-react';
import { PROFILE } from '../content/portfolio';
import { Reveal } from './MotionPrimitives';
import { OwnerInboxModal } from './OwnerInboxModal';

const QUICK_TOPICS = [
  'Photography Commission',
  'Graphic Design',
  'Football Operations',
  'General Inquiry',
] as const;

interface SubmittedReceipt {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  emailed: boolean;
  mode: 'server' | 'direct';
}

function buildMailtoHref(
  name: string,
  email: string,
  subject: string,
  message: string
): string {
  const cleanSub = subject.trim() || 'Portfolio Inquiry';
  const bodyLines = [
    message.trim(),
    '',
    '---',
    `From: ${name.trim() || 'Visitor'}`,
    email.trim() ? `Reply-To: ${email.trim()}` : '',
  ].filter(Boolean);

  return `mailto:${encodeURIComponent(PROFILE.email)}?subject=${encodeURIComponent(
    `[Portfolio] ${cleanSub}`
  )}&body=${encodeURIComponent(bodyLines.join('\n'))}`;
}

function buildGmailHref(
  name: string,
  email: string,
  subject: string,
  message: string
): string {
  const cleanSub = subject.trim() || 'Portfolio Inquiry';
  const bodyLines = [
    message.trim(),
    '',
    '---',
    `From: ${name.trim() || 'Visitor'}`,
    email.trim() ? `Reply-To: ${email.trim()}` : '',
  ].filter(Boolean);

  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
    PROFILE.email
  )}&su=${encodeURIComponent(`[Portfolio] ${cleanSub}`)}&body=${encodeURIComponent(
    bodyLines.join('\n')
  )}`;
}

export function ContactSection() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<SubmittedReceipt | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedDraft, setCopiedDraft] = useState(false);
  const [inboxOpen, setInboxOpen] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2400);
    } catch {
      setCopiedEmail(false);
    }
  };

  const handleCopyDraft = async (draft: SubmittedReceipt) => {
    const text = [
      `To: ${PROFILE.email}`,
      `Subject: [Portfolio] ${draft.subject}`,
      `From: ${draft.name} (${draft.email})`,
      '',
      draft.message,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopiedDraft(true);
      window.setTimeout(() => setCopiedDraft(false), 2400);
    } catch {
      setCopiedDraft(false);
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setReceipt(null);

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanSubject = subject.trim();
    const cleanMessage = message.trim();

    if (cleanName.length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      setError('Please provide a valid email address.');
      return;
    }
    if (cleanMessage.length < 10) {
      setError('Please enter a message of at least 10 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: cleanName,
          email: cleanEmail,
          subject: cleanSubject,
          message: cleanMessage,
          website,
        }),
      });

      const data = (await response.json().catch(() => null)) as
        | { ok?: boolean; id?: string; emailed?: boolean; error?: string }
        | null;

      if (response.ok && data?.ok) {
        setReceipt({
          id: data.id ?? 'SC-SENT',
          name: cleanName,
          email: cleanEmail,
          subject: cleanSubject || 'General Inquiry',
          message: cleanMessage,
          emailed: Boolean(data.emailed),
          mode: 'server',
        });
        setName('');
        setEmail('');
        setSubject('');
        setMessage('');
        setWebsite('');
        return;
      }

      // If the API explicitly rejected user input or rate-limited (JSON error present), display it
      if (data?.error && response.status >= 400 && response.status < 500 && response.status !== 404 && response.status !== 405) {
        setError(data.error);
        return;
      }

      // Static/preview host fallback without backend API: prepare seamless direct email delivery
      setReceipt({
        id: 'DIRECT',
        name: cleanName,
        email: cleanEmail,
        subject: cleanSubject || 'General Inquiry',
        message: cleanMessage,
        emailed: false,
        mode: 'direct',
      });
    } catch {
      setReceipt({
        id: 'DIRECT',
        name: cleanName,
        email: cleanEmail,
        subject: cleanSubject || 'General Inquiry',
        message: cleanMessage,
        emailed: false,
        mode: 'direct',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="bg-[#000000] text-[#FFFFFF] border-t border-[#262626] py-16 sm:py-24 lg:py-32"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <Reveal>
          <div className="pb-10 sm:pb-16 border-b border-[#262626] flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div>
              <p className="text-xs font-mono uppercase tracking-[0.26em] text-[#A3A3A3] mb-4">
                05 — Inquiries
              </p>
              <h2
                id="contact-heading"
                className="font-heading font-extrabold uppercase text-[clamp(2.15rem,8.5vw,5.5rem)] leading-[0.94] tracking-[-0.035em] text-[#FFFFFF] text-balance"
              >
                Let&apos;s Work Together.
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setInboxOpen(true)}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] text-xs font-semibold uppercase tracking-[0.16em] text-[#A3A3A3] hover:text-[#000000] hover:bg-[#FFFFFF] border border-[#333333] hover:border-[#FFFFFF] px-4 py-2.5 transition-colors cursor-pointer shrink-0 w-fit"
            >
              <Inbox size={14} />
              Owner Inbox
            </button>
          </div>
        </Reveal>

        <div className="pt-12 sm:pt-16 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Direct Channels */}
          <Reveal className="lg:col-span-5 flex flex-col gap-10">
            <p className="text-sm sm:text-base text-[#A3A3A3] leading-relaxed max-w-md">
              Available for graphic design commissions, photography collaborations, and non-playing
              opportunities in football operations, digital media, and management.
            </p>

            <div className="space-y-6 text-sm">
              <div className="flex items-start justify-between gap-3 pb-5 border-b border-[#262626]">
                <div className="flex items-start gap-3 min-w-0">
                  <Mail size={16} className="text-[#FFFFFF] mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#737373] mb-1">
                      Direct Email
                    </p>
                    <a
                      href={`mailto:${PROFILE.email}`}
                      className="text-[#FFFFFF] hover:underline underline-offset-4 break-all"
                    >
                      {PROFILE.email}
                    </a>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy email address"
                  className="inline-flex items-center gap-1.5 min-h-[40px] text-xs uppercase tracking-[0.14em] text-[#FFFFFF] border border-[#333333] hover:bg-[#FFFFFF] hover:text-[#000000] px-3.5 py-2 transition-colors cursor-pointer shrink-0"
                >
                  {copiedEmail ? (
                    <>
                      <Check size={13} />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy size={13} />
                      Copy
                    </>
                  )}
                </button>
              </div>

              <div className="flex items-start gap-3 pb-5 border-b border-[#262626]">
                <Phone size={16} className="text-[#FFFFFF] mt-0.5 shrink-0" />
                <div>
                  <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#737373] mb-1">
                    Telephone
                  </p>
                  <a
                    href={PROFILE.phoneHref}
                    className="text-[#FFFFFF] hover:underline underline-offset-4 tabular-nums"
                  >
                    +977 {PROFILE.phone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3 pb-5 border-b border-[#262626]">
                <MapPin size={16} className="text-[#FFFFFF] mt-0.5 shrink-0" />
                <div>
                  <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#737373] mb-1">
                    Base
                  </p>
                  <p className="text-[#FFFFFF]">{PROFILE.location}</p>
                </div>
              </div>
            </div>

            <div>
              <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#737373] mb-4">
                Social Channels
              </p>
              <div className="flex flex-wrap gap-3">
                {PROFILE.socials.map((social) => (
                  <a
                    key={social.name}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#FFFFFF] bg-[#171717] border border-[#333333] hover:bg-[#FFFFFF] hover:text-[#000000] px-5 py-3 transition-colors"
                  >
                    <span>{social.name}</span>
                    <ArrowUpRight size={14} />
                  </a>
                ))}
              </div>
            </div>
          </Reveal>

          {/* Functional Monochrome Contact Form */}
          <Reveal delay={0.08} className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="bg-[#0F0F0F] border border-[#262626] p-6 sm:p-10 space-y-6"
            >
              <div className="hidden" aria-hidden="true">
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-[11px] font-mono uppercase tracking-[0.2em] text-[#A3A3A3] mb-2"
                  >
                    Name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full bg-[#000000] border border-[#333333] focus:border-[#FFFFFF] focus:outline-none px-4 py-3 text-base sm:text-sm text-[#FFFFFF] placeholder:text-[#737373] transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-[11px] font-mono uppercase tracking-[0.2em] text-[#A3A3A3] mb-2"
                  >
                    Email *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    maxLength={160}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full bg-[#000000] border border-[#333333] focus:border-[#FFFFFF] focus:outline-none px-4 py-3 text-base sm:text-sm text-[#FFFFFF] placeholder:text-[#737373] transition-colors"
                  />
                </div>
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                  <label
                    htmlFor="contact-subject"
                    className="block text-[11px] font-mono uppercase tracking-[0.2em] text-[#A3A3A3]"
                  >
                    Subject
                  </label>
                  <div className="flex flex-wrap gap-1.5" role="group" aria-label="Quick topics">
                    {QUICK_TOPICS.map((topic) => {
                      const active = subject === topic;
                      return (
                        <button
                          key={topic}
                          type="button"
                          onClick={() => setSubject(topic)}
                          className={`px-2.5 py-1 text-[11px] font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                            active
                              ? 'bg-[#FFFFFF] text-[#000000] border-[#FFFFFF]'
                              : 'bg-[#000000] text-[#A3A3A3] border-[#333333] hover:border-[#FFFFFF] hover:text-[#FFFFFF]'
                          }`}
                        >
                          {topic}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <input
                  id="contact-subject"
                  type="text"
                  maxLength={120}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Photography commission, graphic design, or football role"
                  className="w-full bg-[#000000] border border-[#333333] focus:border-[#FFFFFF] focus:outline-none px-4 py-3 text-base sm:text-sm text-[#FFFFFF] placeholder:text-[#737373] transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-[11px] font-mono uppercase tracking-[0.2em] text-[#A3A3A3] mb-2"
                >
                  Message *
                </label>
                <textarea
                  id="contact-message"
                  required
                  minLength={10}
                  maxLength={2000}
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your message here (min. 10 characters)..."
                  className="w-full bg-[#000000] border border-[#333333] focus:border-[#FFFFFF] focus:outline-none px-4 py-3 text-base sm:text-sm text-[#FFFFFF] placeholder:text-[#737373] transition-colors resize-y min-h-[140px]"
                />
              </div>

              {error && (
                <div
                  role="alert"
                  className="text-sm text-[#FFFFFF] border border-[#FFFFFF] bg-[#000000] px-4 py-3.5"
                >
                  <p>{error}</p>
                </div>
              )}

              {receipt && (
                <div
                  role="status"
                  className="text-sm text-[#000000] bg-[#FFFFFF] p-4 sm:p-5 space-y-4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-heading font-bold uppercase text-xs tracking-[0.16em]">
                        {receipt.mode === 'server'
                          ? `Message Received · ${receipt.id}`
                          : 'Direct Email Ready'}
                      </p>
                      <p className="text-sm text-[#171717] mt-1">
                        {receipt.mode === 'server'
                          ? receipt.emailed
                            ? 'Your inquiry was saved to Siddhant’s Owner Inbox and emailed directly.'
                            : 'Your inquiry has been saved to Siddhant’s Owner Inbox.'
                          : `Your message is formatted and ready to send straight to ${PROFILE.email}.`}
                      </p>
                    </div>
                    <Check size={18} className="shrink-0 mt-0.5" />
                  </div>

                  <div className="pt-3 border-t border-[#E5E5E5] flex flex-wrap items-center gap-2.5">
                    <a
                      href={buildGmailHref(
                        receipt.name,
                        receipt.email,
                        receipt.subject,
                        receipt.message
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 min-h-[38px] text-xs font-semibold uppercase tracking-[0.14em] bg-[#000000] text-[#FFFFFF] hover:bg-[#171717] px-3.5 py-2 transition-colors"
                    >
                      <Mail size={13} />
                      Send via Gmail
                      <ArrowUpRight size={13} />
                    </a>
                    <a
                      href={buildMailtoHref(
                        receipt.name,
                        receipt.email,
                        receipt.subject,
                        receipt.message
                      )}
                      className="inline-flex items-center gap-1.5 min-h-[38px] text-xs font-semibold uppercase tracking-[0.14em] border border-[#000000] text-[#000000] hover:bg-[#F5F5F5] px-3.5 py-2 transition-colors"
                    >
                      <Mail size={13} />
                      Open Email App
                    </a>
                    <button
                      type="button"
                      onClick={() => void handleCopyDraft(receipt)}
                      className="inline-flex items-center gap-1.5 min-h-[38px] text-xs font-semibold uppercase tracking-[0.14em] border border-[#D4D4D4] text-[#000000] hover:border-[#000000] px-3.5 py-2 transition-colors cursor-pointer"
                    >
                      {copiedDraft ? <Check size={13} /> : <Copy size={13} />}
                      {copiedDraft ? 'Copied' : 'Copy Message'}
                    </button>
                    {receipt.mode === 'direct' && (
                      <button
                        type="button"
                        onClick={() => {
                          setName('');
                          setEmail('');
                          setSubject('');
                          setMessage('');
                          setWebsite('');
                          setReceipt(null);
                        }}
                        className="inline-flex items-center min-h-[38px] text-xs uppercase tracking-[0.14em] text-[#525252] hover:text-[#000000] px-2.5 py-2 transition-colors cursor-pointer"
                      >
                        Clear Form
                      </button>
                    )}
                  </div>

                  <p className="text-xs text-[#525252]">
                    Replies will be sent to {receipt.email}
                  </p>
                </div>
              )}

              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-xs text-[#737373]">
                  Direct Owner Inbox &amp; one-click Gmail / email delivery.
                </p>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 w-full sm:w-auto min-h-[48px] bg-[#FFFFFF] hover:bg-[#E5E5E5] disabled:opacity-60 text-[#000000] text-xs font-bold uppercase tracking-[0.18em] px-8 py-4 transition-colors cursor-pointer shrink-0"
                >
                  <Send size={14} />
                  {submitting ? 'Sending...' : 'Send Message'}
                </button>
              </div>
            </form>
          </Reveal>
        </div>
      </div>

      <OwnerInboxModal open={inboxOpen} onClose={() => setInboxOpen(false)} />
    </section>
  );
}
