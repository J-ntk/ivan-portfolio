import type { Metadata } from 'next';
import { dict } from '@/i18n/dict';
import { pageMeta } from '@/i18n/meta';
import { isLang } from '@/i18n/routing';

export async function generateMetadata({ params }: PageProps<'/[lang]/privacy'>): Promise<Metadata> {
  const { lang } = await params;
  const l = isLang(lang) ? lang : 'en';
  const m = dict[l].meta;
  return pageMeta(l, '/privacy', m.privacyDescription, m.privacyTitle);
}

export default async function PrivacyPage({ params }: PageProps<'/[lang]/privacy'>) {
  const { lang } = await params;
  const p = dict[isLang(lang) ? lang : 'en'].privacy;
  return (
    <section className="container-x pb-24 pt-40 md:pt-48">
      <div className="max-w-3xl">
        <h1 className="font-display text-[clamp(34px,9vw,88px)] font-bold leading-[0.95] break-words hyphens-auto">{p.title}</h1>
        <p className="mt-4 text-sm text-muted">{p.updated}</p>
        <div className="mt-12 space-y-10">
          {p.sections.map((s) => (
            <div key={s.h}>
              <h2 className="font-display text-2xl font-semibold">{s.h}</h2>
              <p className="mt-3 text-lg leading-relaxed text-muted">{s.p}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
