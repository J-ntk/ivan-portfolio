'use client';

import Btn from '@/components/Btn';
import DotGrid from '@/components/bits/DotGrid';
import Magnet from '@/components/bits/Magnet';
import RotatingText from '@/components/bits/RotatingText';
import ShinyText from '@/components/bits/ShinyText';
import SplitText from '@/components/bits/SplitText';
import { projects } from '@/data/projects';
import { site } from '@/data/site';
import { usePrefs } from '@/i18n/prefs';
import { useSyncExternalStore } from 'react';

// phones and tablets: touch only, no hover
const COARSE = '(hover: none), (pointer: coarse)';
const useCoarse = () =>
  useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(COARSE);
      mq.addEventListener('change', cb);
      return () => mq.removeEventListener('change', cb);
    },
    () => window.matchMedia(COARSE).matches,
    () => false,
  );

export default function Hero() {
  const shipped = projects.length;
  const { t, lang, theme } = usePrefs();
  const coarse = useCoarse();
  const h = t.hero;
  return (
    <section className="relative isolate overflow-hidden">
      <div className="absolute inset-0 -z-10 opacity-70">
        <DotGrid
          dotSize={3}
          gap={26}
          baseColor={theme === 'light' ? '#d3d9e6' : '#1f2533'}
          activeColor="#3d7bff"
          proximity={140}
          shockRadius={220}
          shockStrength={4}
          dpr={coarse ? 1 : undefined}
          mouseInteraction={!coarse}
        />
      </div>
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60%_55%_at_70%_30%,rgba(61,123,255,0.18),transparent_70%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-48 bg-gradient-to-b from-transparent to-bg" />

      <div className="container-x flex min-h-[100svh] flex-col justify-end pb-14 pt-32 md:pb-20">
        <div className="glass mb-6 inline-flex w-fit items-center gap-3 rounded-full px-4 py-2 text-sm">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ok opacity-60" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-ok" />
          </span>
          <ShinyText
            text={h.available}
            color={theme === 'light' ? '#586174' : '#aab2c3'}
            shineColor={theme === 'light' ? '#0a0d14' : '#ffffff'}
            speed={3}
          />
        </div>

        <h1 className="sr-only">
          {site.name}, {t.role}
        </h1>
        {/* the name is announced by the heading above, so screen readers skip the animated copy */}
        <div aria-hidden>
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
        </div>

        <div className="mt-8 grid gap-10 md:mt-12 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:items-end">
          <div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[clamp(22px,3vw,36px)] font-medium leading-tight">
              <span className="text-muted">{h.iBuild}</span>
              <RotatingText
                key={lang}
                texts={h.words}
                highlight
                highlightColor="#3d7bff"
                mainClassName="!rounded-xl !px-3 !py-1 text-white"
                splitLevelClassName="overflow-hidden pb-1"
                staggerFrom="last"
                staggerDuration={0.025}
                rotationInterval={2400}
                effect="flip"
              />
              <span className="text-muted">{h.forBiz}</span>
            </div>
            <p className="mt-6 max-w-xl text-lg text-muted">{h.lead}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Magnet padding={60} magnetStrength={3}>
                <Btn href="/projects">{h.viewProjects}</Btn>
              </Magnet>
              <Magnet padding={60} magnetStrength={3}>
                <Btn href="/contact" variant="glass">
                  {h.contact}
                </Btn>
              </Magnet>
            </div>
          </div>

          <dl className="glass grid grid-cols-3 overflow-hidden rounded-3xl">
            {[
              [String(shipped), h.stats[0]],
              [t.location, h.stats[1]],
              ['Next.js', h.stats[2]],
            ].map(([v, l]) => (
              <div
                key={l}
                className="flex min-w-0 flex-col-reverse border-r border-[var(--g-border)] p-4 last:border-r-0 sm:p-5 md:p-3.5 lg:p-5"
              >
                <dt className="mt-1 text-xs text-muted sm:text-sm">{l}</dt>
                <dd className="font-display text-lg font-semibold sm:text-3xl md:text-xl lg:text-2xl xl:text-3xl">
                  {v}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
