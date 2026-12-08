'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { languages } from '@/i18n/dict';
import { usePrefs } from '@/i18n/prefs';
import { useDroplet } from './useDroplet';

/** EN / RU / EL segmented control with a liquid glass lens that slides and stretches. */
export default function LangSwitch({ className = '', size = 'sm' }: { className?: string; size?: 'sm' | 'lg' }) {
  const { lang, setLang, t } = usePrefs();
  const wrap = useRef<HTMLDivElement>(null);
  const knob = useRef<HTMLSpanElement>(null);
  const splash = useDroplet(knob);
  const [box, setBox] = useState({ left: 0, width: 0 });

  useLayoutEffect(() => {
    const place = () => {
      const b = wrap.current?.querySelector<HTMLElement>(`[data-lang="${lang}"]`);
      if (b) setBox({ left: b.offsetLeft, width: b.offsetWidth });
    };
    place();
    window.addEventListener('resize', place);
    document.fonts?.ready.then(place);
    return () => window.removeEventListener('resize', place);
  }, [lang]);

  const pad = size === 'lg' ? 'h-12 px-5 text-base' : 'h-[34px] px-3 text-[13px]';
  return (
    <div
      ref={wrap}
      role="radiogroup"
      aria-label={t.nav.language}
      className={`relative flex shrink-0 items-center rounded-full p-[3px] ${className}`}
      style={{ background: 'var(--g-track)', boxShadow: 'inset 0 1px 3px rgb(0 0 0 / 0.25)' }}
    >
      <span
        ref={knob}
        aria-hidden
        className="lens lens-soft pointer-events-none absolute z-20 top-[3px] bottom-[3px] rounded-full transition-[left,width] duration-[650ms] [transition-timing-function:cubic-bezier(0.34,1.5,0.64,1)]"
        style={{ left: box.left, width: box.width, opacity: box.width ? 1 : 0 }}
      />
      {languages.map((l, i) => {
        const on = l.code === lang;
        return (
          <button
            key={l.code}
            type="button"
            role="radio"
            aria-checked={on}
            data-lang={l.code}
            title={l.name}
            lang={l.code}
            onClick={() => {
              if (on) return;
              const from = languages.findIndex((x) => x.code === lang);
              splash(i > from ? 1 : -1);
              setLang(l.code);
            }}
            className={`relative z-10 grid place-items-center rounded-full font-mono font-medium tracking-wide transition-colors duration-300 ${pad} ${
              on ? 'text-ink' : 'text-muted hover:text-ink'
            }`}
          >
            {l.short}
          </button>
        );
      })}
    </div>
  );
}
