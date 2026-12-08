'use client';

import { useState, type FormEvent } from 'react';
import { site } from '@/data/site';

const types = ['Website', 'Web app', 'Mobile app', 'Automation', 'Something else'];
const budgets = ['Under €1,000', '€1,000 to €3,000', '€3,000 to €8,000', 'Over €8,000', 'Not sure yet'];

type Status = 'idle' | 'sending' | 'sent' | 'fallback' | 'error';

export default function ContactForm() {
  const [type, setType] = useState(types[0]);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const payload = { ...data, type };
    setStatus('sending');
    setError('');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok) {
        setStatus('sent');
        form.reset();
        return;
      }
      if (json.fallback) {
        const body = `Hi Ivan,\n\n${data.message}\n\nProject type: ${type}\nBudget: ${data.budget}\n\n${data.name}\n${data.email}`;
        window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(
          `Project enquiry: ${type}`,
        )}&body=${encodeURIComponent(body)}`;
        setStatus('fallback');
        return;
      }
      setError(json.error || 'Something went wrong. Please email me directly.');
      setStatus('error');
    } catch {
      setError('Could not send. Please check your connection or email me directly.');
      setStatus('error');
    }
  }

  if (status === 'sent') {
    return (
      <div className="rounded-3xl border border-line bg-surface p-8 md:p-10" role="status">
        <p className="font-display text-3xl font-semibold">Thanks, your message is on its way.</p>
        <p className="mt-3 text-muted">I’ll reply to the email you gave, usually within one working day.</p>
        <button type="button" onClick={() => setStatus('idle')} className="mt-6 min-h-11 text-accent-2 hover:text-ink">
          Send another message
        </button>
      </div>
    );
  }

  const field =
    'w-full rounded-xl border border-line-2 bg-bg px-4 py-3.5 text-base text-ink placeholder:text-muted/60 transition-colors focus:border-accent focus:outline-none';

  return (
    <form onSubmit={onSubmit} className="rounded-3xl border border-line bg-surface p-6 md:p-10" noValidate={false}>
      <fieldset>
        <legend className="mb-3 text-sm text-muted">What do you need?</legend>
        <div className="flex flex-wrap gap-2">
          {types.map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={type === t}
              onClick={() => setType(t)}
              className={`min-h-11 rounded-full border px-4 text-[15px] transition-colors ${
                type === t ? 'border-accent bg-accent text-white' : 'border-line-2 text-muted hover:border-ink hover:text-ink'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="mb-2 block text-sm text-muted">Your name</span>
          <input id="cf-name" name="name" required autoComplete="name" className={field} placeholder="Maria Papadopoulou" />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm text-muted">Email</span>
          <input
            id="cf-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            className={field}
            placeholder="maria@company.gr"
          />
        </label>
      </div>

      <label className="mt-5 block">
        <span className="mb-2 block text-sm text-muted">Budget</span>
        <select id="cf-budget" name="budget" className={field} defaultValue={budgets[4]}>
          {budgets.map((b) => (
            <option key={b}>{b}</option>
          ))}
        </select>
      </label>

      <label className="mt-5 block">
        <span className="mb-2 block text-sm text-muted">About the project</span>
        <textarea
          id="cf-message"
          name="message"
          required
          rows={6}
          className={`${field} resize-y`}
          placeholder="What are you building, who is it for, and when do you need it?"
          data-lenis-prevent
        />
      </label>

      <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      <div className="mt-8 flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={status === 'sending'}
          className="inline-flex min-h-13 items-center gap-2 rounded-xl bg-accent px-7 py-3.5 text-base font-medium text-white transition-colors hover:bg-ink hover:text-bg disabled:opacity-60"
        >
          {status === 'sending' ? 'Sending…' : 'Send message'} <span aria-hidden>→</span>
        </button>
        <p className="text-sm text-muted" aria-live="polite">
          {status === 'fallback' && 'Your email app should open with the message ready to send.'}
          {status === 'error' && <span className="text-red-400">{error}</span>}
        </p>
      </div>
    </form>
  );
}
