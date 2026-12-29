import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Copy,
  Inbox,
  KeyRound,
  Lock,
  Mail,
  RefreshCw,
  Reply,
  Trash2,
  X,
} from 'lucide-react';

type MessageStatus = 'unread' | 'read' | 'replied';
type FilterTab = 'all' | MessageStatus;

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

interface OwnerInboxModalProps {
  open: boolean;
  onClose: () => void;
}

function buildSafeReplyHref(msg: ContactMessageRecord): string | null {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(msg.email)) {
    return null;
  }
  const subject = encodeURIComponent(`Re: ${msg.subject}`);
  const body = encodeURIComponent(
    `Hi ${msg.name},\n\nThank you for reaching out regarding "${msg.subject}".\n\n`
  );
  return `mailto:${encodeURIComponent(msg.email)}?subject=${subject}&body=${body}`;
}

export function OwnerInboxModal({ open, onClose }: OwnerInboxModalProps) {
  const [statusLoading, setStatusLoading] = useState(false);
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [envManaged, setEnvManaged] = useState(false);

  // Bearer token kept strictly in React memory (never persisted to browser storage)
  const [token, setToken] = useState<string | null>(null);

  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [messages, setMessages] = useState<ContactMessageRecord[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [inboxError, setInboxError] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<FilterTab>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const checkStatus = useCallback(async () => {
    setStatusLoading(true);
    setAuthError(null);
    try {
      const res = await fetch('/api/inbox/status');
      const data = (await res.json().catch(() => null)) as
        | { ok?: boolean; configured?: boolean; envManaged?: boolean; error?: string }
        | null;
      if (!res.ok || !data?.ok) {
        setAuthError(data?.error || 'Inbox server is unavailable in this environment.');
        setConfigured(null);
        return;
      }
      setConfigured(Boolean(data.configured));
      setEnvManaged(Boolean(data.envManaged));
    } catch {
      setAuthError('Unable to reach the inbox server.');
      setConfigured(null);
    } finally {
      setStatusLoading(false);
    }
  }, []);

  const loadMessages = useCallback(async (authToken: string) => {
    setMessagesLoading(true);
    setInboxError(null);
    try {
      const res = await fetch('/api/messages', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      const data = (await res.json().catch(() => null)) as
        | { ok?: boolean; messages?: ContactMessageRecord[]; error?: string }
        | null;
      if (res.status === 401) {
        setToken(null);
        setAuthError('Session expired. Please enter your passcode again.');
        return;
      }
      if (!res.ok || !data?.ok || !Array.isArray(data.messages)) {
        setInboxError(data?.error || 'Could not load messages.');
        return;
      }
      setMessages(data.messages);
    } catch {
      setInboxError('Unable to fetch messages from server.');
    } finally {
      setMessagesLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    if (token) {
      void loadMessages(token);
    } else {
      void checkStatus();
    }

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, token, checkStatus, loadMessages, onClose]);

  const handleSetup = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAuthError(null);

    if (passcode.length < 8) {
      setAuthError('Choose a passcode of at least 8 characters.');
      return;
    }
    if (passcode !== confirmPasscode) {
      setAuthError('Passcodes do not match.');
      return;
    }

    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/inbox/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = (await res.json().catch(() => null)) as
        | { ok?: boolean; token?: string; error?: string }
        | null;
      if (!res.ok || !data?.ok || !data.token) {
        setAuthError(data?.error || 'Unable to set up Owner Inbox.');
        if (res.status === 409) {
          await checkStatus();
        }
        return;
      }
      setPasscode('');
      setConfirmPasscode('');
      setConfigured(true);
      setToken(data.token);
    } catch {
      setAuthError('Unable to connect to setup endpoint.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAuthError(null);

    if (!passcode) {
      setAuthError('Please enter your passcode.');
      return;
    }

    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/inbox/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = (await res.json().catch(() => null)) as
        | { ok?: boolean; token?: string; error?: string }
        | null;
      if (!res.ok || !data?.ok || !data.token) {
        setAuthError(data?.error || 'Incorrect passcode.');
        return;
      }
      setPasscode('');
      setToken(data.token);
    } catch {
      setAuthError('Unable to sign in right now.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleStatusChange = async (id: string, nextStatus: MessageStatus) => {
    if (!token) return;
    setInboxError(null);
    try {
      const res = await fetch(`/api/messages/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = (await res.json().catch(() => null)) as
        | { ok?: boolean; message?: ContactMessageRecord; error?: string }
        | null;
      if (res.status === 401) {
        setToken(null);
        return;
      }
      if (!res.ok || !data?.ok || !data.message) {
        setInboxError(data?.error || 'Unable to update message status.');
        return;
      }
      setMessages((prev) => prev.map((m) => (m.id === id ? data.message! : m)));
    } catch {
      setInboxError('Unable to reach server.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!token) return;
    setInboxError(null);
    try {
      const res = await fetch(`/api/messages/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = (await res.json().catch(() => null)) as
        | { ok?: boolean; error?: string }
        | null;
      if (res.status === 401) {
        setToken(null);
        return;
      }
      if (!res.ok || !data?.ok) {
        setInboxError(data?.error || 'Unable to delete message.');
        return;
      }
      setMessages((prev) => prev.filter((m) => m.id !== id));
    } catch {
      setInboxError('Unable to reach server.');
    }
  };

  const handleCopySender = async (msg: ContactMessageRecord) => {
    try {
      await navigator.clipboard.writeText(msg.email);
      setCopiedId(msg.id);
      window.setTimeout(() => setCopiedId((curr) => (curr === msg.id ? null : curr)), 2200);
    } catch {
      setCopiedId(null);
    }
  };

  const filteredMessages = useMemo(() => {
    if (activeFilter === 'all') return messages;
    return messages.filter((m) => m.status === activeFilter);
  }, [activeFilter, messages]);

  const counts = useMemo(
    () => ({
      all: messages.length,
      unread: messages.filter((m) => m.status === 'unread').length,
      read: messages.filter((m) => m.status === 'read').length,
      replied: messages.filter((m) => m.status === 'replied').length,
    }),
    [messages]
  );

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="owner-inbox-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[85] bg-[#000000]/92 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl max-h-[90dvh] bg-[#0A0A0A] text-[#FFFFFF] border border-[#333333] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-5 sm:px-7 py-4 border-b border-[#262626] flex items-center justify-between gap-4 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-9 h-9 border border-[#333333] flex items-center justify-center shrink-0">
                  <Inbox size={16} />
                </span>
                <div className="min-w-0">
                  <h3
                    id="owner-inbox-title"
                    className="font-heading font-bold uppercase text-sm sm:text-base tracking-[0.06em] truncate"
                  >
                    Owner Inbox
                  </h3>
                  <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#737373]">
                    Portfolio Inquiries · Private Access
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {token && (
                  <>
                    <button
                      type="button"
                      onClick={() => void loadMessages(token)}
                      aria-label="Refresh messages"
                      className="w-10 h-10 flex items-center justify-center border border-[#333333] hover:bg-[#FFFFFF] hover:text-[#000000] transition-colors cursor-pointer"
                    >
                      <RefreshCw size={15} className={messagesLoading ? 'animate-spin' : ''} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setToken(null);
                        setMessages([]);
                      }}
                      className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 text-xs uppercase tracking-[0.14em] border border-[#333333] hover:bg-[#FFFFFF] hover:text-[#000000] transition-colors cursor-pointer"
                    >
                      <Lock size={13} />
                      <span className="hidden sm:inline">Lock</span>
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close owner inbox"
                  className="w-10 h-10 flex items-center justify-center border border-[#333333] hover:bg-[#FFFFFF] hover:text-[#000000] transition-colors cursor-pointer"
                >
                  <X size={17} />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-7">
              {!token ? (
                <div className="max-w-md mx-auto py-4 sm:py-8">
                  {statusLoading ? (
                    <p className="text-sm text-[#A3A3A3] text-center py-8">
                      Checking inbox status...
                    </p>
                  ) : configured === false ? (
                    <form onSubmit={handleSetup} className="space-y-5">
                      <div>
                        <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#737373] mb-2">
                          First-Time Setup
                        </p>
                        <h4 className="font-heading font-bold uppercase text-xl tracking-[-0.02em] mb-2">
                          Set Your Owner Passcode
                        </h4>
                        <p className="text-sm text-[#A3A3A3] leading-relaxed">
                          Create a private passcode (at least 8 characters) to lock this inbox.
                          Once saved, only someone with this passcode can read or reply to incoming
                          messages.
                        </p>
                      </div>

                      <div>
                        <label
                          htmlFor="inbox-setup-passcode"
                          className="block text-[11px] font-mono uppercase tracking-[0.2em] text-[#A3A3A3] mb-2"
                        >
                          Passcode *
                        </label>
                        <input
                          id="inbox-setup-passcode"
                          type="password"
                          required
                          minLength={8}
                          maxLength={128}
                          autoComplete="new-password"
                          value={passcode}
                          onChange={(e) => setPasscode(e.target.value)}
                          placeholder="Minimum 8 characters"
                          className="w-full bg-[#000000] border border-[#333333] focus:border-[#FFFFFF] focus:outline-none px-4 py-3 text-base sm:text-sm text-[#FFFFFF]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="inbox-setup-confirm"
                          className="block text-[11px] font-mono uppercase tracking-[0.2em] text-[#A3A3A3] mb-2"
                        >
                          Confirm Passcode *
                        </label>
                        <input
                          id="inbox-setup-confirm"
                          type="password"
                          required
                          minLength={8}
                          maxLength={128}
                          autoComplete="new-password"
                          value={confirmPasscode}
                          onChange={(e) => setConfirmPasscode(e.target.value)}
                          placeholder="Re-enter passcode"
                          className="w-full bg-[#000000] border border-[#333333] focus:border-[#FFFFFF] focus:outline-none px-4 py-3 text-base sm:text-sm text-[#FFFFFF]"
                        />
                      </div>

                      {authError && (
                        <p
                          role="alert"
                          className="text-sm text-[#FFFFFF] border border-[#FFFFFF] bg-[#000000] px-4 py-3"
                        >
                          {authError}
                        </p>
                      )}

                      <button
                        type="submit"
                        disabled={authSubmitting}
                        className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 bg-[#FFFFFF] hover:bg-[#E5E5E5] disabled:opacity-60 text-[#000000] text-xs font-bold uppercase tracking-[0.18em] px-6 py-3.5 transition-colors cursor-pointer"
                      >
                        <KeyRound size={14} />
                        {authSubmitting ? 'Saving...' : 'Save Passcode & Open Inbox'}
                      </button>
                    </form>
                  ) : configured === true ? (
                    <form onSubmit={handleLogin} className="space-y-5">
                      <div>
                        <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#737373] mb-2">
                          {envManaged ? 'Environment Configured' : 'Protected Inbox'}
                        </p>
                        <h4 className="font-heading font-bold uppercase text-xl tracking-[-0.02em] mb-2">
                          Unlock Messages
                        </h4>
                        <p className="text-sm text-[#A3A3A3] leading-relaxed">
                          Enter your Owner Inbox passcode to view, reply to, or manage submitted
                          contact messages.
                        </p>
                      </div>

                      <div>
                        <label
                          htmlFor="inbox-login-passcode"
                          className="block text-[11px] font-mono uppercase tracking-[0.2em] text-[#A3A3A3] mb-2"
                        >
                          Passcode
                        </label>
                        <input
                          id="inbox-login-passcode"
                          type="password"
                          required
                          maxLength={128}
                          autoComplete="current-password"
                          value={passcode}
                          onChange={(e) => setPasscode(e.target.value)}
                          placeholder="Enter owner passcode"
                          className="w-full bg-[#000000] border border-[#333333] focus:border-[#FFFFFF] focus:outline-none px-4 py-3 text-base sm:text-sm text-[#FFFFFF]"
                        />
                      </div>

                      {authError && (
                        <p
                          role="alert"
                          className="text-sm text-[#FFFFFF] border border-[#FFFFFF] bg-[#000000] px-4 py-3"
                        >
                          {authError}
                        </p>
                      )}

                      <button
                        type="submit"
                        disabled={authSubmitting}
                        className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 bg-[#FFFFFF] hover:bg-[#E5E5E5] disabled:opacity-60 text-[#000000] text-xs font-bold uppercase tracking-[0.18em] px-6 py-3.5 transition-colors cursor-pointer"
                      >
                        <Lock size={14} />
                        {authSubmitting ? 'Verifying...' : 'Unlock Inbox'}
                      </button>
                    </form>
                  ) : (
                    <div className="text-center space-y-5 py-6">
                      <p className="text-sm text-[#A3A3A3] leading-relaxed">
                        {authError ||
                          'The live Owner Inbox requires the server runtime. Direct visitor messages are formatted for one-click Gmail and email delivery.'}
                      </p>
                      <a
                        href="https://mail.google.com/mail/u/0/#inbox"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 min-h-[44px] bg-[#FFFFFF] hover:bg-[#E5E5E5] text-[#000000] text-xs font-bold uppercase tracking-[0.16em] px-6 py-3 transition-colors"
                      >
                        <Mail size={14} />
                        Open Gmail Inbox
                      </a>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Filter Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#262626]">
                    <div
                      role="tablist"
                      aria-label="Filter messages by status"
                      className="flex flex-wrap items-center gap-2"
                    >
                      {(
                        [
                          { id: 'all', label: 'All' },
                          { id: 'unread', label: 'Unread' },
                          { id: 'read', label: 'Read' },
                          { id: 'replied', label: 'Replied' },
                        ] as const
                      ).map((tab) => {
                        const isActive = activeFilter === tab.id;
                        return (
                          <button
                            key={tab.id}
                            role="tab"
                            type="button"
                            aria-selected={isActive}
                            onClick={() => setActiveFilter(tab.id)}
                            className={`px-3.5 py-2 text-xs uppercase tracking-[0.14em] border transition-colors cursor-pointer whitespace-nowrap ${
                              isActive
                                ? 'bg-[#FFFFFF] text-[#000000] border-[#FFFFFF] font-semibold'
                                : 'bg-[#000000] text-[#A3A3A3] border-[#333333] hover:border-[#FFFFFF] hover:text-[#FFFFFF]'
                            }`}
                          >
                            {tab.label}{' '}
                            <span className="font-mono tabular-nums opacity-70 ml-1">
                              {counts[tab.id]}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <p className="text-xs font-mono text-[#737373] tabular-nums">
                      {counts.unread} unread of {counts.all}
                    </p>
                  </div>

                  {inboxError && (
                    <p
                      role="alert"
                      className="text-sm text-[#FFFFFF] border border-[#FFFFFF] bg-[#000000] px-4 py-3"
                    >
                      {inboxError}
                    </p>
                  )}

                  {messagesLoading && messages.length === 0 ? (
                    <p className="text-sm text-[#A3A3A3] py-12 text-center">Loading messages...</p>
                  ) : filteredMessages.length === 0 ? (
                    <div className="border border-[#262626] bg-[#000000] px-6 py-12 text-center space-y-2">
                      <Mail size={20} className="mx-auto text-[#737373] mb-3" />
                      <p className="font-heading font-bold uppercase text-sm tracking-[0.06em]">
                        No Messages Found
                      </p>
                      <p className="text-xs text-[#737373] max-w-sm mx-auto leading-relaxed">
                        {activeFilter === 'all'
                          ? 'Inquiries sent through your contact form will appear here immediately.'
                          : `There are currently no ${activeFilter} messages.`}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {filteredMessages.map((msg) => {
                        const replyHref = buildSafeReplyHref(msg);
                        const dateLabel = new Date(msg.receivedAt).toLocaleString(undefined, {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        });

                        return (
                          <article
                            key={msg.id}
                            className={`border p-5 sm:p-6 transition-colors ${
                              msg.status === 'unread'
                                ? 'border-[#FFFFFF] bg-[#141414]'
                                : 'border-[#262626] bg-[#000000]'
                            }`}
                          >
                            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-[#262626]">
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-mono uppercase tracking-[0.16em] text-[#A3A3A3] mb-1.5">
                                  <span className="text-[#FFFFFF]">{msg.id}</span>
                                  <span aria-hidden="true">·</span>
                                  <span
                                    className={
                                      msg.status === 'unread' ? 'text-[#FFFFFF] font-semibold' : ''
                                    }
                                  >
                                    {msg.status}
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span className="tabular-nums">{dateLabel}</span>
                                  {msg.emailed && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span>Emailed</span>
                                    </>
                                  )}
                                </div>
                                <h4 className="font-heading font-bold uppercase text-base text-[#FFFFFF] tracking-[0.02em]">
                                  {msg.subject}
                                </h4>
                                <p className="text-xs text-[#A3A3A3] mt-1 break-all">
                                  {msg.name} · {msg.email}
                                </p>
                              </div>

                              <div className="flex flex-wrap items-center gap-2 shrink-0">
                                {replyHref && (
                                  <a
                                    href={replyHref}
                                    onClick={() => {
                                      if (msg.status !== 'replied') {
                                        void handleStatusChange(msg.id, 'replied');
                                      }
                                    }}
                                    className="inline-flex items-center gap-1.5 min-h-[38px] px-3 text-xs font-semibold uppercase tracking-[0.12em] bg-[#FFFFFF] text-[#000000] hover:bg-[#E5E5E5] transition-colors whitespace-nowrap"
                                  >
                                    <Reply size={13} />
                                    Reply
                                  </a>
                                )}
                                <button
                                  type="button"
                                  onClick={() => void handleCopySender(msg)}
                                  className="inline-flex items-center gap-1.5 min-h-[38px] px-3 text-xs uppercase tracking-[0.12em] border border-[#333333] hover:border-[#FFFFFF] text-[#FFFFFF] transition-colors cursor-pointer whitespace-nowrap"
                                >
                                  {copiedId === msg.id ? <Check size={13} /> : <Copy size={13} />}
                                  {copiedId === msg.id ? 'Copied' : 'Copy Email'}
                                </button>
                              </div>
                            </div>

                            <p className="mt-4 text-sm text-[#E5E5E5] whitespace-pre-wrap leading-relaxed break-words">
                              {msg.message}
                            </p>

                            <div className="mt-5 pt-3 border-t border-[#262626] flex flex-wrap items-center justify-between gap-3">
                              <div className="flex flex-wrap items-center gap-2">
                                {msg.status !== 'read' && (
                                  <button
                                    type="button"
                                    onClick={() => void handleStatusChange(msg.id, 'read')}
                                    className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#A3A3A3] hover:text-[#FFFFFF] border border-[#262626] hover:border-[#FFFFFF] px-2.5 py-1.5 transition-colors cursor-pointer"
                                  >
                                    Mark Read
                                  </button>
                                )}
                                {msg.status !== 'replied' && (
                                  <button
                                    type="button"
                                    onClick={() => void handleStatusChange(msg.id, 'replied')}
                                    className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#A3A3A3] hover:text-[#FFFFFF] border border-[#262626] hover:border-[#FFFFFF] px-2.5 py-1.5 transition-colors cursor-pointer"
                                  >
                                    Mark Replied
                                  </button>
                                )}
                                {msg.status !== 'unread' && (
                                  <button
                                    type="button"
                                    onClick={() => void handleStatusChange(msg.id, 'unread')}
                                    className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#A3A3A3] hover:text-[#FFFFFF] border border-[#262626] hover:border-[#FFFFFF] px-2.5 py-1.5 transition-colors cursor-pointer"
                                  >
                                    Mark Unread
                                  </button>
                                )}
                              </div>

                              <button
                                type="button"
                                onClick={() => void handleDelete(msg.id)}
                                aria-label={`Delete message ${msg.id}`}
                                className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.14em] text-[#A3A3A3] hover:text-[#FFFFFF] border border-[#262626] hover:border-[#FFFFFF] px-2.5 py-1.5 transition-colors cursor-pointer"
                              >
                                <Trash2 size={12} />
                                Delete
                              </button>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
