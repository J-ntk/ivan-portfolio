import type { Metadata } from 'next';
import { site } from '@/data/site';
import type { Lang } from './dict';
import { langs, localePath } from './routing';

const ogLocale: Record<Lang, string> = { en: 'en_US', ru: 'ru_RU', el: 'el_GR' };

/** Description, canonical address, hreflang links and Open Graph fields for one page. */
export function pageMeta(lang: Lang, path: string, description: string, title?: string): Metadata {
  const languages: Record<string, string> = Object.fromEntries(langs.map((l) => [l, localePath(l, path)]));
  languages['x-default'] = localePath('en', path);
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: localePath(lang, path), languages },
    openGraph: {
      ...(title ? { title: `${title} | ${site.name}` } : {}),
      description,
      url: localePath(lang, path),
      siteName: site.name,
      locale: ogLocale[lang],
      type: 'website',
    },
    twitter: { card: 'summary_large_image' },
  };
}
