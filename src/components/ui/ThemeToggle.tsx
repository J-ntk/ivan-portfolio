'use client';

import { useRef } from 'react';
import { usePrefs } from '@/i18n/prefs';
import { useDroplet } from './useDroplet';

/** iOS-style switch: a clear glass knob slides over a coloured track and stretches like a drop. */
export default function ThemeToggle({ className = '' }: { className?: string }) {
  const { theme, setTheme, t } = usePrefs();
  const knob = useRef<HTMLSpanElement>(null);
  const splash = useDroplet(knob);
  const light = theme === 'light';

  return (
    <button
      type="button"
      role="switch"
      aria-checked={light}
      aria-label={t.nav.theme}
      title={t.nav.theme}
      onClick={() => {
        splash(light ? -1 : 1);
        setTheme(light ? 'dark' : 'light');
      }}
      className={`relative h-[34px] w-[62px] shrink-0 rounded-full p-[3px] transition-[background] duration-500 ${className}`}
      style={{
        background: light
          ? 'linear-gradient(90deg, #ffd36b, #ff9f43 55%, #ff6b8b)'
          : 'linear-gradient(90deg, #1b2a6b, #3d7bff 60%, #8a5cff)',
        boxShadow: 'inset 0 1px 3px rgb(0 0 0 / 0.35), inset 0 -1px 0 rgb(255 255 255 / 0.25)',
      }}
    >
      {/* stars and sun rays on the track, seen through the lens */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 flex items-center justify-between px-[9px] text-[11px] text-white/80"
      >
        <span>☾</span>
        <span>☀</span>
      </span>
      <span
        ref={knob}
        aria-hidden
        className="lens absolute top-[3px] grid h-[28px] w-[28px] place-items-center rounded-full text-[13px] transition-[left] duration-[650ms] [transition-timing-function:cubic-bezier(0.34,1.5,0.64,1)]"
        style={{ left: light ? 31 : 3 }}
      >
        <span className={light ? 'text-[#b45309]' : 'text-white'}>{light ? '☀' : '☾'}</span>
      </span>
    </button>
  );
}
