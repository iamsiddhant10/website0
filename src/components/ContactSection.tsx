import { useState, type FormEvent } from 'react';
import {
  Mail,
  Phone,
  MapPin,
  Copy,
  Check,
  Send,
  Loader2,
  ArrowUpRight,
  AlertCircle,
  CheckCircle2,
  Instagram,
  Facebook,
} from 'lucide-react';
import { PROFILE } from '../content/portfolio';

interface ContactFormState {
  name: string;
  email: string;
  subject: string;
  message: string;
  website: string; // honeypot
}

interface SubmissionReceipt {
  id: string;
  receivedAt: string;
}

const INITIAL_FORM: ContactFormState = {
  name: '',
  email: '',
  subject: 'General Inquiry',
  message: '',
  website: '',
};

const SUBJECT_OPTIONS = [
  'General Inquiry',
  'Graphic Design Collaboration',
  'Photography & Video',
  'Freelance Project',
  'Opportunity / Networking',
];

export function ContactSection() {
  const [form, setForm] = useState<ContactFormState>(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof ContactFormState, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<SubmissionReceipt | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      setCopiedEmail(false);
    }
  };

  const validate = (): boolean => {
    const errors: Partial<Record<keyof ContactFormState, string>> = {};
    if (form.name.trim().length < 2) {
      errors.name = 'Please enter your name (at least 2 characters).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    if (form.message.trim().length < 10) {
      errors.message = 'Please share a short message (at least 10 characters).';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setServerError(null);
    if (!validate()) return;

    setSubmitting(true);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          subject: form.subject.trim(),
          message: form.message.trim(),
          website: form.website,
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        id?: string;
        receivedAt?: string;
      };

      if (!response.ok || !payload.ok) {
        setServerError(
          payload.error || 'Could not send your message right now. Please try again.'
        );
        return;
      }

      setReceipt({
        id: payload.id ?? 'SC-MSG',
        receivedAt: payload.receivedAt ?? new Date().toISOString(),
      });
      setForm(INITIAL_FORM);
      setFieldErrors({});
    } catch {
      setServerError(
        'Network error while sending your message. Please check your connection or email directly.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="py-20 sm:py-24 border-t border-slate-200/80 scroll-mt-16"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Direct Details & Social Links */}
          <div className="lg:col-span-5 scroll-mt-24" id="connect">
            <p className="text-sm font-medium text-[#1D4ED8] mb-2">
              Get in Touch
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] text-balance">
              Let’s connect or collaborate on something creative.
            </h2>
            <p className="mt-4 text-base text-slate-600 leading-relaxed">
              Whether you have a design idea, photography project, academic
              collaboration, or just want to say hello, send a message using the
              form or reach out directly.
            </p>

            {/* Portrait DP mini profile */}
            <div className="mt-8 flex items-center gap-4 pb-8 border-b border-slate-200">
              <picture className="shrink-0">
                <source srcSet={PROFILE.portrait.dpWebp} type="image/webp" />
                <img
                  src={PROFILE.portrait.original}
                  alt={PROFILE.fullName}
                  width={60}
                  height={60}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-15 h-15 rounded-full object-cover object-top border border-slate-200"
                />
              </picture>
              <div>
                <p className="font-display text-base font-semibold text-[#0F172A]">
                  {PROFILE.fullName}
                </p>
                <p className="text-sm text-slate-500">
                  {PROFILE.location}
                </p>
              </div>
            </div>

            {/* Direct Contact Rows */}
            <dl className="mt-6 space-y-4 text-sm">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <Mail size={18} className="text-[#1D4ED8] shrink-0" />
                  <div className="min-w-0 flex-1">
                    <dt className="sr-only">Email</dt>
                    <dd>
                      <a
                        href={`mailto:${PROFILE.email}`}
                        className="font-medium text-[#0F172A] hover:text-[#1D4ED8] transition-colors truncate block"
                      >
                        {PROFILE.email}
                      </a>
                    </dd>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-[#0F172A] hover:bg-slate-200/70 rounded-md transition-colors shrink-0"
                  aria-label="Copy email address"
                >
                  {copiedEmail ? (
                    <>
                      <Check size={13} className="text-emerald-700" />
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

              <div className="flex items-center gap-3">
                <Phone size={18} className="text-[#1D4ED8] shrink-0" />
                <div>
                  <dt className="sr-only">Phone</dt>
                  <dd>
                    <a
                      href={PROFILE.phoneHref}
                      className="font-medium text-[#0F172A] hover:text-[#1D4ED8] transition-colors tabular-nums"
                    >
                      +977 {PROFILE.phone}
                    </a>
                  </dd>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <MapPin size={18} className="text-[#1D4ED8] shrink-0" />
                <div>
                  <dt className="sr-only">Location</dt>
                  <dd className="text-slate-600">{PROFILE.location}</dd>
                </div>
              </div>
            </dl>

            {/* Social Links */}
            <div className="mt-8 pt-6 border-t border-slate-200">
              <p className="text-xs font-medium text-slate-500 mb-3">
                Connect on social media
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-3">
                {PROFILE.socials.map((social) => (
                  <a
                    key={social.name}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-w-0 inline-flex items-center justify-between gap-3 px-4 py-3 bg-white border border-slate-200 hover:border-[#1D4ED8] rounded-xl transition-colors group"
                  >
                    <span className="inline-flex items-center gap-2.5 min-w-0 flex-1">
                      {social.name === 'Instagram' ? (
                        <Instagram size={18} className="text-[#0F172A] group-hover:text-[#1D4ED8] shrink-0" />
                      ) : (
                        <Facebook size={18} className="text-[#0F172A] group-hover:text-[#1D4ED8] shrink-0" />
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-[#0F172A]">
                          {social.name}
                        </span>
                        <span className="block text-xs text-slate-500 truncate">
                          {social.handle}
                        </span>
                      </span>
                    </span>
                    <ArrowUpRight
                      size={16}
                      className="text-slate-400 group-hover:text-[#1D4ED8] shrink-0"
                    />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Backend-Integrated Contact Form */}
          <div className="lg:col-span-7">
            <div className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 shadow-sm">
              {receipt ? (
                <div className="py-8 text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-emerald-50 text-emerald-700 mb-4">
                    <CheckCircle2 size={26} />
                  </div>
                  <h3 className="font-display text-2xl font-bold text-[#0F172A]">
                    Message received
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                    Thank you for reaching out. Your inquiry has been saved securely
                    and Siddhant will get back to you as soon as possible.
                  </p>
                  <p className="mt-4 text-xs text-slate-500 tabular-nums">
                    Reference: <strong className="text-[#0F172A]">{receipt.id}</strong>
                    <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
                    {new Date(receipt.receivedAt).toLocaleString()}
                  </p>
                  <button
                    type="button"
                    onClick={() => setReceipt(null)}
                    className="mt-6 inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium text-white bg-[#0F172A] hover:bg-[#1D4ED8] rounded-lg transition-colors"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div>
                    <h3 className="font-display text-xl font-semibold text-[#0F172A]">
                      Send a message
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Messages are validated and saved directly via the server.
                    </p>
                  </div>

                  {serverError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 p-3.5 text-sm text-red-800 bg-red-50 border border-red-200 rounded-xl"
                    >
                      <AlertCircle size={18} className="shrink-0 mt-0.5" />
                      <span>{serverError}</span>
                    </div>
                  )}

                  {/* Hidden anti-spam honeypot */}
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="contact-website">Website</label>
                    <input
                      id="contact-website"
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={form.website}
                      onChange={(e) => setForm({ ...form, website: e.target.value })}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-sm font-medium text-[#0F172A] mb-1.5"
                      >
                        Full Name
                      </label>
                      <input
                        id="contact-name"
                        name="name"
                        type="text"
                        required
                        maxLength={100}
                        autoComplete="name"
                        placeholder="Your name"
                        value={form.name}
                        onChange={(e) => {
                          setForm({ ...form, name: e.target.value });
                          if (fieldErrors.name) {
                            setFieldErrors((prev) => ({ ...prev, name: undefined }));
                          }
                        }}
                        aria-invalid={Boolean(fieldErrors.name)}
                        aria-describedby={fieldErrors.name ? 'name-error' : undefined}
                        className={`w-full px-3.5 py-2.5 text-base sm:text-sm text-[#0F172A] bg-[#F7F8FA] border rounded-lg transition-colors placeholder:text-slate-400 focus:bg-white focus:border-[#1D4ED8] focus:outline-none ${
                          fieldErrors.name ? 'border-red-400' : 'border-slate-200'
                        }`}
                      />
                      {fieldErrors.name && (
                        <p id="name-error" className="mt-1.5 text-xs text-red-700">
                          {fieldErrors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-sm font-medium text-[#0F172A] mb-1.5"
                      >
                        Email Address
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        required
                        maxLength={160}
                        autoComplete="email"
                        placeholder="you@example.com"
                        value={form.email}
                        onChange={(e) => {
                          setForm({ ...form, email: e.target.value });
                          if (fieldErrors.email) {
                            setFieldErrors((prev) => ({ ...prev, email: undefined }));
                          }
                        }}
                        aria-invalid={Boolean(fieldErrors.email)}
                        aria-describedby={fieldErrors.email ? 'email-error' : undefined}
                        className={`w-full px-3.5 py-2.5 text-base sm:text-sm text-[#0F172A] bg-[#F7F8FA] border rounded-lg transition-colors placeholder:text-slate-400 focus:bg-white focus:border-[#1D4ED8] focus:outline-none ${
                          fieldErrors.email ? 'border-red-400' : 'border-slate-200'
                        }`}
                      />
                      {fieldErrors.email && (
                        <p id="email-error" className="mt-1.5 text-xs text-red-700">
                          {fieldErrors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-subject"
                      className="block text-sm font-medium text-[#0F172A] mb-1.5"
                    >
                      Topic
                    </label>
                    <select
                      id="contact-subject"
                      name="subject"
                      value={form.subject}
                      onChange={(e) => setForm({ ...form, subject: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-base sm:text-sm text-[#0F172A] bg-[#F7F8FA] border border-slate-200 rounded-lg focus:bg-white focus:border-[#1D4ED8] focus:outline-none transition-colors"
                    >
                      {SUBJECT_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <div className="flex items-baseline justify-between mb-1.5">
                      <label
                        htmlFor="contact-message"
                        className="block text-sm font-medium text-[#0F172A]"
                      >
                        Message
                      </label>
                      <span className="text-xs text-slate-400 tabular-nums">
                        {form.message.length}/2000
                      </span>
                    </div>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={5}
                      required
                      maxLength={2000}
                      placeholder="Write your message, project details, or question..."
                      value={form.message}
                      onChange={(e) => {
                        setForm({ ...form, message: e.target.value });
                        if (fieldErrors.message) {
                          setFieldErrors((prev) => ({ ...prev, message: undefined }));
                        }
                      }}
                      aria-invalid={Boolean(fieldErrors.message)}
                      aria-describedby={fieldErrors.message ? 'message-error' : undefined}
                      className={`w-full px-3.5 py-2.5 text-base sm:text-sm text-[#0F172A] bg-[#F7F8FA] border rounded-lg transition-colors placeholder:text-slate-400 focus:bg-white focus:border-[#1D4ED8] focus:outline-none resize-y ${
                        fieldErrors.message ? 'border-red-400' : 'border-slate-200'
                      }`}
                    />
                    {fieldErrors.message && (
                      <p id="message-error" className="mt-1.5 text-xs text-red-700">
                        {fieldErrors.message}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium text-white bg-[#0F172A] hover:bg-[#1D4ED8] disabled:bg-slate-400 disabled:cursor-not-allowed rounded-lg transition-colors duration-200"
                  >
                    {submitting ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        Sending message...
                      </>
                    ) : (
                      <>
                        <Send size={16} />
                        Send Message
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
