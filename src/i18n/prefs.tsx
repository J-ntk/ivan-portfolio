'use client';

import { usePathname, useRouter } from 'next/navigation';
import { createContext, useContext, useLayoutEffect, useSyncExternalStore, type ReactNode } from 'react';
import { dict, type Dict, type Lang } from './dict';
import { localePath, stripLocale } from './routing';

export type Theme = 'dark' | 'light';

/* ---------- language: comes from the address (/, /ru, /el) ---------- */
const LangContext = createContext<Lang>('en');

export function LangProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  // Switching language swaps the root layout, and React then resets <html>'s attributes
  // to the server's (dark theme, no js/refract classes). Put the visitor's choices back
  // before the browser paints, or the page turns dark and the menu pill goes blurry.
  useLayoutEffect(() => {
    const d = document.documentElement;
    d.classList.add('js');
    if (/Chrome\//.test(navigator.userAgent)) d.classList.add('refract');
    let saved: string | null = theme;
    try {
      saved ??= localStorage.getItem('theme');
    } catch {
      /* storage blocked */
    }
    d.dataset.theme = saved === 'light' ? 'light' : 'dark';
  }, [lang]);
  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>;
}

/* ---------- theme: a tiny store on <html data-theme>, saved in localStorage ---------- */
let theme: Theme | null = null;
const listeners = new Set<() => void>();
const readTheme = (): Theme => (theme ??= document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
function writeTheme(next: Theme) {
  theme = next;
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem('theme', next);
  } catch {
    /* storage may be blocked; the choice still applies for this visit */
  }
  listeners.forEach((l) => l());
}

export function usePrefs() {
  const lang = useContext(LangContext);
  const themeNow = useSyncExternalStore(subscribe, readTheme, () => 'dark' as Theme);
  const router = useRouter();
  const pathname = usePathname();
  return {
    lang,
    theme: themeNow,
    t: dict[lang] as Dict,
    /** turns an English path into this language's address */
    href: (path: string) => localePath(lang, path),
    setLang: (next: Lang) => {
      try {
        localStorage.setItem('lang', next);
      } catch {
        /* ignore */
      }
      router.push(localePath(next, stripLocale(pathname)), { scroll: false });
    },
    setTheme: writeTheme,
  };
}

export const useT = () => usePrefs().t;
