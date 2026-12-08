'use client';

import SpotlightCard from '@/components/bits/SpotlightCard';
import { services } from '@/data/site';

export default function Services() {
  return (
    <section className="container-x py-24 md:py-32">
      <div className="mb-12 grid gap-6 md:grid-cols-2 md:items-end">
        <h2 className="font-display text-[clamp(36px,5vw,64px)] font-semibold leading-[1.02] text-balance" data-reveal>
          What I can build for you
        </h2>
        <p className="max-w-md text-lg text-muted md:justify-self-end" data-reveal>
          One developer from first sketch to launch, so nothing gets lost between design, code and hosting.
        </p>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        {services.map((s, i) => (
          <div key={s.title} data-reveal>
            <SpotlightCard
              className="glass h-full rounded-[32px] p-7 md:p-9"
              spotlightColor="rgba(61, 123, 255, 0.22)"
              style={{ '--spotlight-card-surface': 'rgb(255 255 255 / 0.035)', '--spotlight-card-shadow': 'inset 0 1px 0 rgb(255 255 255 / 0.3), 0 10px 30px rgb(0 0 0 / 0.35)' } as React.CSSProperties}
            >
              <div className="relative z-10 flex h-full flex-col">
                <span className="font-mono text-sm text-accent-2">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="mt-6 font-display text-3xl font-semibold">{s.title}</h3>
                <p className="mt-3 text-muted">{s.text}</p>
                <ul className="mt-8 flex flex-wrap gap-2">
                  {s.points.map((p) => (
                    <li key={p} className="rounded-full border border-line-2 px-3 py-1 text-sm text-ink/80">
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            </SpotlightCard>
          </div>
        ))}
      </div>
    </section>
  );
}
