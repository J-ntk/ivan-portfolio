import type { Metadata } from 'next';
import ProjectsView from '@/components/projects/ProjectsView';

export const metadata: Metadata = {
  title: 'Projects',
  description: 'Websites, web apps, mobile apps and automation projects built by Ivan Dutca.',
};

export default function ProjectsPage() {
  return <ProjectsView />;
}
