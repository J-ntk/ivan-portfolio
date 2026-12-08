import { site } from '@/data/site';
import { ogCard, ogSize } from '@/lib/og';

export const size = ogSize;
export const contentType = 'image/png';
export const alt = `${site.name}, full-stack developer`;

export default function Image() {
  return ogCard({ title: site.name, kicker: 'Full-stack developer in Greece' });
}
