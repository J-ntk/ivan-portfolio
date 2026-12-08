import { projects } from '@/data/projects';
import { site } from '@/data/site';
import { ogCard, ogSize } from '@/lib/og';

export const size = ogSize;
export const contentType = 'image/png';
export const alt = `Project by ${site.name}`;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug)!;
  return ogCard({ title: p.name, kicker: `${p.category} · Case study`, accent: p.accent });
}
