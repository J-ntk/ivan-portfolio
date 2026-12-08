'use client';

import ScrollReveal from '@/components/bits/ScrollReveal';
import { site } from '@/data/site';

const facts = [
  ['Based in', site.location],
  ['Works on', 'Websites, web apps, mobile apps, automation'],
  ['Main stack', 'Next.js, React, React Native, Supabase, Python'],
  ['Studio', 'JNT Web Solutions'],
];

export default function About() {
  return (
    <section className="grid-bg">
      <div className="container-x grid gap-12 py-24 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] md:py-36">
        <div>
          <p className="mb-6 text-sm text-accent-2" data-reveal>
            About me
          </p>
          <ScrollReveal
            textClassName="font-display text-[clamp(26px,3.4vw,44px)] font-medium leading-[1.15]"
            baseOpacity={0.12}
            enableBlur
            blurStrength={6}
            baseRotation={0}
          >
            I’m Ivan, a developer who turns ideas into products people actually use. I’ve built planning tools, a 3D
            mobile game, AI clipping pipelines, a device platform and websites for restaurants, brands and consultancies.
            I care about speed, detail and motion that makes a site feel alive.
          </ScrollReveal>
        </div>
        <dl className="self-end border-t border-ink/80" data-reveal>
          {facts.map(([k, v]) => (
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
