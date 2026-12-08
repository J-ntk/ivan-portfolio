import type { Metadata } from 'next';
import ProjectsView from '@/components/projects/ProjectsView';
import { dict } from '@/i18n/dict';
import { pageMeta } from '@/i18n/meta';
import { isLang } from '@/i18n/routing';

export async function generateMetadata({ params }: PageProps<'/[lang]/projects'>): Promise<Metadata> {
  const { lang } = await params;
  const l = isLang(lang) ? lang : 'en';
  const m = dict[l].meta;
  return pageMeta(l, '/projects', m.projectsDescription, m.projectsTitle);
}

export default function ProjectsPage() {
  return <ProjectsView />;
}
