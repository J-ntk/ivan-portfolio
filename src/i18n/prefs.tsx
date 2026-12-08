'use client';

import { useSyncExternalStore } from 'react';
import { dict, type Dict, type Lang } from './dict';

export type Theme = 'dark' | 'light';
type Prefs = { lang: Lang; theme: Theme };

const SERVER: Prefs = { lang: 'en', theme: 'dark' };
let state: Prefs | null = null;
const listeners = new Set<() => void>();

function read(): Prefs {
  if (state) return state;
  const root = document.documentElement;
  const lang = (root.lang as Lang) in dict ? (root.lang as Lang) : 'en';
  const theme: Theme = root.dataset.theme === 'light' ? 'light' : 'dark';
  state = { lang, theme };
  return state;
}

function update(next: Partial<Prefs>) {
  state = { ...read(), ...next };
  const root = document.documentElement;
  root.lang = state.lang;
  root.dataset.theme = state.theme;
  try {
    localStorage.setItem('lang', state.lang);
    localStorage.setItem('theme', state.theme);
  } catch {
    /* storage may be blocked; the choice still applies for this visit */
  }
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function usePrefs() {
  const prefs = useSyncExternalStore(subscribe, read, () => SERVER);
  return {
    ...prefs,
    t: dict[prefs.lang] as Dict,
    setLang: (lang: Lang) => update({ lang }),
    setTheme: (theme: Theme) => update({ theme }),
  };
}

export const useT = () => usePrefs().t;
