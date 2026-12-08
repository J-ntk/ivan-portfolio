import type { MetadataRoute } from 'next';
import { projects } from '@/data/projects';
import { site } from '@/data/site';
import { langs, localePath } from '@/i18n/routing';

const paths = ['/', '/projects', '/contact', '/privacy', ...projects.map((p) => `/projects/${p.slug}`)];

export default function sitemap(): MetadataRoute.Sitemap {
  const abs = (p: string) => new URL(p, site.url).href;
  return paths.flatMap((path) =>
    langs.map((lang) => ({
      url: abs(localePath(lang, path)),
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: path === '/' ? 1 : path.startsWith('/projects/') ? 0.7 : 0.8,
      alternates: { languages: Object.fromEntries(langs.map((l) => [l, abs(localePath(l, path))])) },
    })),
  );
}
