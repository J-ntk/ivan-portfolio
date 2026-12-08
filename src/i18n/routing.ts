import type { Lang } from './dict';

export const langs: Lang[] = ['en', 'ru', 'el'];
export const isLang = (v: string): v is Lang => (langs as string[]).includes(v);

/** English lives at the root (/projects); Russian and Greek get a prefix (/ru/projects). */
export function localePath(lang: Lang, path: string) {
  const clean = path.startsWith('/') ? path : `/${path}`;
  if (lang === 'en') return clean;
  return clean === '/' ? `/${lang}` : `/${lang}${clean}`;
}

/** /ru/projects -> /projects */
export function stripLocale(pathname: string) {
  const m = pathname.match(/^\/(ru|el|en)(?=\/|$)/);
  const rest = m ? pathname.slice(m[0].length) : pathname;
  return rest || '/';
}
