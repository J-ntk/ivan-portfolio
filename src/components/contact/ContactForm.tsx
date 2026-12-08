'use client';

import { useRef, useState, type FormEvent } from 'react';
import Btn from '@/components/Btn';
import { site } from '@/data/site';
import { dict } from '@/i18n/dict';
import { useT } from '@/i18n/prefs';

// the email always uses the English names, whatever language the visitor reads
const types = dict.en.form.types;

type Status = 'idle' | 'sending' | 'sent' | 'fallback' | 'error';

export default function ContactForm() {
  const t = useT();
  const f = t.form;
  const [type, setType] = useState(0);
  const [status, setStatus] = useState<Status>('idle');
  const started = useRef(0);
  const [error, setError] = useState('');

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const payload = { ...data, type: types[type], elapsed: started.current ? Date.now() - started.current : 99999 };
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
        const body = `Hi Ivan,\n\n${data.message}\n\nProject type: ${types[type]}\nBudget: ${data.budget}\n\n${data.name}\n${data.email}`;
        window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(
          `Project enquiry: ${types[type]}`,
        )}&body=${encodeURIComponent(body)}`;
        setStatus('fallback');
        return;
      }
      setError(json.error || f.error);
      setStatus('error');
    } catch {
      setError(f.errorNet);
      setStatus('error');
    }
  }

  if (status === 'sent') {
    return (
      <div className="glass rounded-[32px] p-8 md:p-10" role="status">
        <p className="font-display text-3xl font-semibold">{f.sentTitle}</p>
        <p className="mt-3 text-muted">{f.sentText}</p>
        <button type="button" onClick={() => setStatus('idle')} className="mt-6 min-h-11 text-accent-2 hover:text-ink">
          {f.another}
        </button>
      </div>
    );
  }

  const field =
    'glass-field w-full rounded-2xl px-4 py-3.5 text-base text-ink placeholder:text-muted/60 transition-[border-color,box-shadow] focus:outline-none';

  return (
    <form
      onSubmit={onSubmit}
      onFocus={() => {
        if (!started.current) started.current = Date.now();
      }}
      className="glass rounded-[32px] p-6 md:p-10"
    >
      <fieldset>
        <legend className="mb-3 text-sm text-muted">{f.need}</legend>
        <div className="flex flex-wrap gap-2">
          {f.types.map((label, i) => (
            <button
              key={i}
              type="button"
              aria-pressed={type === i}
              onClick={() => setType(i)}
              className={`press min-h-11 rounded-full px-4 text-[15px] ${
                type === i ? 'lens chip-on' : 'glass text-muted hover:text-ink'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="mb-2 block text-sm text-muted">{f.name}</span>
          <input id="cf-name" name="name" required autoComplete="name" className={field} placeholder={f.namePh} />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm text-muted">{f.email}</span>
          <input
            id="cf-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            className={field}
            placeholder={f.emailPh}
          />
        </label>
      </div>

      <label className="mt-5 block">
        <span className="mb-2 block text-sm text-muted">{f.budget}</span>
        <select id="cf-budget" name="budget" className={field} defaultValue={dict.en.form.budgets[4]}>
          {f.budgets.map((b, i) => (
            <option key={i} value={dict.en.form.budgets[i]}>
              {b}
            </option>
          ))}
        </select>
      </label>

      <label className="mt-5 block">
        <span className="mb-2 block text-sm text-muted">{f.about}</span>
        <textarea
          id="cf-message"
          name="message"
          required
          rows={6}
          className={`${field} resize-y`}
          placeholder={f.aboutPh}
          data-lenis-prevent
        />
      </label>

      <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      <div className="mt-8 flex flex-wrap items-center gap-4">
        <Btn type="submit" disabled={status === 'sending'}>
          {status === 'sending' ? f.sending : f.send}
        </Btn>
        <p className="text-sm text-muted" aria-live="polite">
          {status === 'fallback' && f.fallback}
          {status === 'error' && <span className="text-red-400">{error}</span>}
        </p>
      </div>
    </form>
  );
}
