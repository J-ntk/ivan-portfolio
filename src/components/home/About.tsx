'use client';

import ScrollReveal from '@/components/bits/ScrollReveal';
import { usePrefs } from '@/i18n/prefs';

export default function About() {
  const { t, lang } = usePrefs();
  return (
    <section className="grid-bg">
      <div className="container-x grid gap-12 py-24 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] md:py-36">
        <div>
          <p className="mb-6 text-sm text-accent-2" data-reveal>
            {t.about.label}
          </p>
          <ScrollReveal
            key={lang}
            textClassName="font-display text-[clamp(26px,3.4vw,44px)] font-medium leading-[1.15]"
            baseOpacity={0.12}
            enableBlur
            blurStrength={6}
            baseRotation={0}
          >
            {t.about.text}
          </ScrollReveal>
        </div>
        <dl className="self-end border-t border-ink/80" data-reveal>
          {t.about.facts.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-6 border-b border-line py-4">
              <dt className="shrink-0 text-muted">{k}</dt>
              <dd className="text-right">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
