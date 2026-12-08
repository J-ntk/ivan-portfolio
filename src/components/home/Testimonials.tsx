'use client';

import { testimonials } from '@/data/testimonials';
import { useT } from '@/i18n/prefs';

/** Client quotes. Renders nothing until real testimonials are added in src/data/testimonials.ts. */
export default function Testimonials() {
  const t = useT();
  if (!testimonials.length) return null;
  return (
    <section className="container-x py-24 md:py-32">
      <p className="mb-3 text-sm text-accent-2" data-reveal>
        {t.testimonials.label}
      </p>
      <h2 className="font-display text-[clamp(36px,5vw,64px)] font-semibold leading-[1.02]" data-reveal>
        {t.testimonials.title}
      </h2>
      <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {testimonials.map((q) => (
          <figure key={q.name} className="glass flex flex-col rounded-[32px] p-7" data-reveal>
            <blockquote className="text-lg leading-relaxed">“{q.quote}”</blockquote>
            <figcaption className="mt-auto pt-6 text-sm">
              <span className="block font-medium">{q.name}</span>
              <span className="text-muted">{q.role}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
