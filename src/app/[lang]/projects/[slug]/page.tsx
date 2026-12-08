import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import CaseStudy from '@/components/projects/CaseStudy';
import { projects } from '@/data/projects';
import { dict } from '@/i18n/dict';
import { pageMeta } from '@/i18n/meta';
import { isLang, langs } from '@/i18n/routing';

export function generateStaticParams() {
  return langs.flatMap((lang) => projects.map((p) => ({ lang, slug: p.slug })));
}

export async function generateMetadata({ params }: PageProps<'/[lang]/projects/[slug]'>): Promise<Metadata> {
  const { lang, slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  if (!p) return {};
  const l = isLang(lang) ? lang : 'en';
  const summary = dict[l].projects[slug]?.summary ?? p.summary;
  return pageMeta(l, `/projects/${slug}`, summary, p.name);
}

export default async function ProjectPage({ params }: PageProps<'/[lang]/projects/[slug]'>) {
  const { slug } = await params;
  if (!projects.some((p) => p.slug === slug)) notFound();
  return <CaseStudy slug={slug} />;
}
