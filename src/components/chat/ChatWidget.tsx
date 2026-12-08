'use client';

import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { dict } from '@/i18n/dict';
import { usePrefs } from '@/i18n/prefs';

type Msg = { role: 'visitor' | 'ivan' | 'bot'; text: string; at: number; pending?: boolean };
type Mode = 'live' | 'lead';
type Lead = { step: number; answers: string[]; done: boolean };

const LS = { id: 'chatId', mode: 'chatMode', lead: 'chatLead', seen: 'chatSeen', nudged: 'chatNudged' };
const read = <T,>(k: string, fallback: T): T => {
  try {
    const v = localStorage.getItem(k);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
};
const write = (k: string, v: unknown) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {
    /* storage blocked: the chat still works for this visit */
  }
};
const newId = () => {
  const a = new Uint8Array(16);
  crypto.getRandomValues(a);
  return Array.from(a, (b) => b.toString(36).padStart(2, '0'))
    .join('')
    .slice(0, 32);
};

/**
 * Live chat bubble. Messages go to Ivan's Telegram and his replies show up here.
 * Outside working hours (12:00 to 00:00 Bucharest) it asks a few questions so no lead is lost.
 * Hidden until the Telegram bot and the free Upstash database are configured.
 */
export default function ChatWidget() {
  const { t, lang } = usePrefs();
  const c = t.chat;
  const pathname = usePathname();
  const [status, setStatus] = useState<{ enabled: boolean; online: boolean } | null>(null);
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [seen, setSeen] = useState(0);
  const [mode, setMode] = useState<Mode | null>(null);
  const [lead, setLead] = useState<Lead>({ step: 0, answers: [], done: false });
  const list = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const count = useRef(0);

  // is the chat set up, and is Ivan within working hours?
  useEffect(() => {
    fetch('/api/chat/status')
      .then((r) => r.json())
      .then((s) => {
        setMode(read<Mode | null>(LS.mode, null));
        setLead(read<Lead>(LS.lead, { step: 0, answers: [], done: false }));
        setSeen(read<number>(LS.seen, 0));
        setStatus(s);
      })
      .catch(() => setStatus({ enabled: false, online: false }));
  }, []);

  const poll = useCallback(async () => {
    const id = read<string | null>(LS.id, null);
    if (!id) return;
    try {
      const r = await fetch(`/api/chat?id=${id}&after=${count.current}`, { cache: 'no-store' });
      if (!r.ok) return;
      const { messages: fresh } = (await r.json()) as { messages: Msg[] };
      if (!fresh.length) return;
      count.current += fresh.length;
      setMessages((m) => [...m.filter((x) => !x.pending), ...fresh]);
    } catch {
      /* offline for a moment: try again on the next tick */
    }
  }, []);

  // load history, then check for replies: often while open, rarely while closed
  useEffect(() => {
    if (!status?.enabled) return;
    poll();
    const iv = setInterval(poll, open ? 4000 : 30000);
    return () => clearInterval(iv);
  }, [status, open, poll]);

  // unread badge for replies that arrive while the chat is closed
  const ivanCount = messages.filter((m) => m.role === 'ivan').length;
  const unread = open ? 0 : Math.max(0, ivanCount - seen);
  const toggle = (next: boolean) => {
    setOpen(next);
    setSeen(ivanCount);
    write(LS.seen, ivanCount);
  };

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight, behavior: 'smooth' });
  }, [messages, open]);

  useEffect(() => {
    if (open) setTimeout(() => input.current?.focus({ preventScroll: true }), 300);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) {
        setOpen(false);
        setSeen(ivanCount);
        write(LS.seen, ivanCount);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, ivanCount]);

  if (!status?.enabled) return null;

  // a new conversation started outside working hours runs the after-hours questions first
  const activeMode: Mode = mode ?? (status.online ? 'live' : 'lead');
  const inLead = activeMode === 'lead' && !lead.done;
  const choices = inLead && lead.step === 2 ? t.form.types : inLead && lead.step === 3 ? t.form.budgets : null;

  async function post(body: Record<string, unknown>) {
    const id = read<string | null>(LS.id, null) ?? newId();
    write(LS.id, id);
    const r = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, lang, page: pathname, ...body }),
    });
    if (!r.ok) throw new Error(String(r.status));
  }

  async function send(value: string) {
    const msg = value.trim();
    if (!msg) return;
    setError('');
    setText('');
    setMessages((m) => [...m, { role: 'visitor', text: msg, at: Date.now(), pending: true }]);
    if (!mode) {
      setMode(activeMode);
      write(LS.mode, activeMode);
    }
    try {
      if (inLead) {
        await post({ text: msg, forward: false });
        const answers = [...lead.answers, msg];
        const step = lead.step + 1;
        if (step < c.questions.length) {
          await post({ text: c.questions[step], role: 'bot' });
          const next = { step, answers, done: false };
          setLead(next);
          write(LS.lead, next);
        } else {
          // always send the summary with English labels and English choices, so Ivan reads one language
          const en = dict.en;
          const keyed = Object.fromEntries(
            answers.map((a, i) => {
              const fromList = i === 2 ? t.form.types : i === 3 ? t.form.budgets : null;
              const idx = fromList ? fromList.indexOf(a) : -1;
              const englishList = i === 2 ? en.form.types : en.form.budgets;
              return [c.leadKeys[i], idx >= 0 ? englishList[idx] : a];
            }),
          );
          await post({ lead: { ...keyed, Language: lang.toUpperCase() } });
          await post({ text: c.done, role: 'bot' });
          write(LS.nudged, true); // they already left their contact details
          const next = { step, answers, done: true };
          setLead(next);
          write(LS.lead, next);
        }
      } else {
        await post({ text: msg });
        if (!read<boolean>(LS.nudged, false)) {
          write(LS.nudged, true);
          await post({ text: c.keepContact, role: 'bot' });
        }
      }
      await poll();
    } catch {
      setMessages((m) => m.filter((x) => !x.pending));
      setText(msg);
      setError(c.error);
    }
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    send(text);
  };

  const intro: Msg[] =
    activeMode === 'lead'
      ? [
          { role: 'bot', text: c.away, at: 0 },
          { role: 'bot', text: c.questions[0], at: 0 },
        ]
      : [{ role: 'bot', text: c.hello, at: 0 }];

  return (
    <>
      <div
        role="dialog"
        aria-label={c.title}
        aria-hidden={!open}
        className={`glass glass-bar glass-panel fixed bottom-[88px] right-3 z-30 flex h-[min(560px,calc(100svh-120px))] w-[min(380px,calc(100vw-24px))] origin-bottom-right flex-col overflow-hidden rounded-[28px] transition-[transform,opacity] duration-500 [transition-timing-function:cubic-bezier(0.34,1.4,0.64,1)] sm:right-5 ${
          open ? 'pointer-events-auto scale-100 opacity-100' : 'pointer-events-none scale-50 opacity-0'
        }`}
      >
        <div className="flex items-center gap-3 border-b border-[var(--g-border)] px-4 py-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.svg" alt="" width={44} height={31} className="h-[31px] w-[44px]" />
          <div className="min-w-0 flex-1">
            <p className="font-display font-semibold">{c.title}</p>
            <p className="flex items-start gap-1.5 text-xs leading-snug text-muted">
              <span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${status.online ? 'bg-ok' : 'bg-amber-400'}`} />
              {status.online ? c.online : c.offline}
            </p>
          </div>
          <button
            type="button"
            onClick={() => toggle(false)}
            aria-label={c.close}
            tabIndex={open ? 0 : -1}
            className="press grid h-10 w-10 place-items-center rounded-full text-muted hover:text-ink"
          >
            ✕
          </button>
        </div>

        <div
          ref={list}
          data-lenis-prevent
          className="flex-1 space-y-2.5 overflow-y-auto overscroll-contain px-4 py-4"
          aria-live="polite"
        >
          {[...intro, ...messages].map((m, i) => (
            <div key={i} className={`flex ${m.role === 'visitor' ? 'justify-end' : 'justify-start'}`}>
              <p
                className={`max-w-[85%] whitespace-pre-wrap break-words rounded-[20px] px-4 py-2.5 text-[15px] leading-snug ${
                  m.role === 'visitor'
                    ? 'rounded-br-md bg-ink text-bg'
                    : m.role === 'ivan'
                      ? 'chip-on rounded-bl-md'
                      : 'rounded-bl-md bg-[var(--g-track)] text-ink/90'
                } ${m.pending ? 'opacity-60' : ''}`}
              >
                {m.text}
              </p>
            </div>
          ))}
          {choices && (
            <div className="flex flex-wrap gap-2 pt-1">
              {choices.map((o) => (
                <button
                  key={o}
                  type="button"
                  tabIndex={open ? 0 : -1}
                  onClick={() => send(o)}
                  className="lens press min-h-10 rounded-full px-3.5 text-sm"
                >
                  {o}
                </button>
              ))}
            </div>
          )}
        </div>

        {error && <p className="px-4 pb-1 text-sm text-red-400">{error}</p>}
        <form onSubmit={onSubmit} className="flex items-end gap-2 border-t border-[var(--g-border)] p-3">
          <textarea
            ref={input}
            rows={1}
            value={text}
            maxLength={1000}
            tabIndex={open ? 0 : -1}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                send(text);
              }
            }}
            placeholder={c.placeholder}
            aria-label={c.placeholder}
            className="glass-field max-h-32 min-h-11 flex-1 resize-none rounded-[22px] px-4 py-2.5 text-base text-ink placeholder:text-muted/70 focus:outline-none"
          />
          <button
            type="submit"
            tabIndex={open ? 0 : -1}
            aria-label={c.send}
            disabled={!text.trim()}
            className="btn-orb press h-11 w-11 shrink-0 justify-center! disabled:opacity-40"
          >
            ↑
          </button>
        </form>
      </div>

      <button
        type="button"
        onClick={() => toggle(!open)}
        aria-expanded={open}
        aria-label={unread ? `${c.open}. ${c.unread}` : open ? c.close : c.open}
        className="lens press fixed bottom-4 right-3 z-30 grid h-[60px] w-[60px] place-items-center rounded-full text-ink sm:bottom-5 sm:right-5"
      >
        <svg
          aria-hidden
          width="26"
          height="26"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {open ? (
            <path d="M6 6l12 12M18 6L6 18" />
          ) : (
            <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />
          )}
        </svg>
        <span
          aria-hidden
          className={`absolute right-1 top-1 h-3.5 w-3.5 rounded-full border-2 border-bg ${status.online ? 'bg-ok' : 'bg-amber-400'}`}
        />
        {unread > 0 && !open && (
          <span className="absolute -left-1 -top-1 grid h-6 min-w-6 place-items-center rounded-full bg-accent px-1.5 text-xs font-semibold text-white">
            {unread}
          </span>
        )}
      </button>
    </>
  );
}
