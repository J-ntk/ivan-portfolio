'use client';

import Link from 'next/link';
import DotGrid from '@/components/bits/DotGrid';
import Magnet from '@/components/bits/Magnet';
import RotatingText from '@/components/bits/RotatingText';
import ShinyText from '@/components/bits/ShinyText';
import SplitText from '@/components/bits/SplitText';
import { projects } from '@/data/projects';
import { site } from '@/data/site';

export default function Hero() {
  const shipped = projects.length;
  return (
    <section className="relative isolate overflow-hidden">
      <div className="absolute inset-0 -z-10 opacity-70">
        <DotGrid
          dotSize={3}
          gap={26}
          baseColor="#1f2533"
          activeColor="#3d7bff"
          proximity={140}
          shockRadius={220}
          shockStrength={4}
        />
      </div>
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60%_55%_at_70%_30%,rgba(61,123,255,0.18),transparent_70%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-48 bg-gradient-to-b from-transparent to-bg" />

      <div className="container-x flex min-h-[100svh] flex-col justify-end pb-14 pt-32 md:pb-20">
        <div className="mb-6 inline-flex w-fit items-center gap-3 rounded-full border border-line bg-surface/70 px-4 py-2 text-sm backdrop-blur">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ok opacity-60" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-ok" />
          </span>
          <ShinyText text="Taking new client projects" color="#aab2c3" shineColor="#ffffff" speed={3} />
        </div>

        <h1 className="sr-only">
          {site.name}, {site.role}
        </h1>
        <SplitText
          text={site.name}
          tag="p"
          className="font-display text-[clamp(56px,13vw,200px)] font-bold leading-[0.9]"
          textAlign="left"
          splitType="chars"
          delay={40}
          duration={1.1}
          trigger="load"
          effect="rise"
          mask
        />

        <div className="mt-8 grid gap-10 md:mt-12 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:items-end">
          <div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[clamp(22px,3vw,36px)] font-medium leading-tight">
              <span className="text-muted">I build</span>
              <RotatingText
                texts={['websites', 'web apps', 'mobile apps', 'automations']}
                mainClassName="rounded-xl bg-accent px-3 py-1 text-white overflow-hidden"
                staggerFrom="last"
                staggerDuration={0.025}
                rotationInterval={2400}
                effect="slide"
              />
              <span className="text-muted">for businesses.</span>
            </div>
            <p className="mt-6 max-w-xl text-lg text-muted">
              {site.role} based in {site.location}. I design, build and launch fast, animated products, from client
              websites to Next.js platforms and React Native apps.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Magnet padding={60} magnetStrength={3}>
                <Link
                  href="/projects"
                  className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-ink px-6 font-medium text-bg transition-colors hover:bg-accent hover:text-white"
                >
                  View projects <span aria-hidden>→</span>
                </Link>
              </Magnet>
              <Magnet padding={60} magnetStrength={3}>
                <Link
                  href="/contact"
                  className="inline-flex min-h-12 items-center rounded-xl border border-line-2 px-6 font-medium transition-colors hover:border-ink"
                >
                  Get in contact
                </Link>
              </Magnet>
            </div>
          </div>

          <dl className="grid grid-cols-3 overflow-hidden rounded-2xl border border-line bg-surface/70 backdrop-blur">
            {[
              [String(shipped), 'projects shown'],
              [site.location, 'based in'],
              ['Next.js', 'main stack'],
            ].map(([v, l]) => (
              <div key={l} className="flex flex-col-reverse border-r border-line p-4 last:border-r-0 sm:p-5">
                <dt className="mt-1 text-xs text-muted sm:text-sm">{l}</dt>
                <dd className="font-display text-xl font-semibold sm:text-3xl">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
