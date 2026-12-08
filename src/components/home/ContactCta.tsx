'use client';

import Link from 'next/link';
import Magnet from '@/components/bits/Magnet';
import { site } from '@/data/site';

export default function ContactCta() {
  return (
    <section className="relative overflow-hidden border-t border-line">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_80%_at_50%_100%,rgba(61,123,255,0.28),transparent_70%)]" />
      <div className="container-x relative flex flex-col items-start gap-10 py-24 md:py-36">
        <h2 className="max-w-4xl font-display text-[clamp(40px,7vw,104px)] font-semibold leading-[0.95] text-balance" data-reveal>
          Have a project in mind? Let’s build it.
        </h2>
        <div className="flex flex-wrap items-center gap-4" data-reveal>
          <Magnet padding={80} magnetStrength={3}>
            <Link
              href="/contact"
              className="inline-flex min-h-14 items-center gap-2 rounded-2xl bg-accent px-8 text-lg font-medium text-white transition-colors hover:bg-ink hover:text-bg"
            >
              Get in contact <span aria-hidden>→</span>
            </Link>
          </Magnet>
          <a href={`mailto:${site.email}`} className="break-all text-lg text-muted underline-offset-4 hover:text-ink hover:underline">
            {site.email}
          </a>
        </div>
      </div>
    </section>
  );
}
