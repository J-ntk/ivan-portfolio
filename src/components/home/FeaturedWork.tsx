'use client';

import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Link from 'next/link';
import { useRef } from 'react';
import ProjectCover from '@/components/ProjectCover';
import { projects } from '@/data/projects';
import { usePrefs } from '@/i18n/prefs';

gsap.registerPlugin(useGSAP, ScrollTrigger);

const featured = projects.filter((p) => p.featured);

/** On wide screens the featured projects slide sideways while the section is pinned. */
export default function FeaturedWork() {
  const { t, href } = usePrefs();
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
        const el = track.current!;
        const distance = () => el.scrollWidth - window.innerWidth;
        const tween = gsap.to(el, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: section.current,
            start: 'top top',
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (bar.current) bar.current.style.transform = `scaleX(${self.progress})`;
            },
          },
        });
        gsap.utils.toArray<HTMLElement>('[data-card-media]').forEach((m) => {
          gsap.fromTo(
            m.firstElementChild,
            { scale: 1.15 },
            {
              scale: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: m,
                containerAnimation: tween,
                start: 'left right',
                end: 'right left',
                scrub: true,
              },
            },
          );
        });
      });
      return () => mm.revert();
    },
    { scope: section },
  );

  return (
    <section
      ref={section}
      className="relative overflow-hidden py-20 min-[900px]:flex min-[900px]:h-[100svh] min-[900px]:flex-col min-[900px]:justify-center min-[900px]:py-0"
    >
      <div className="container-x mb-10 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="mb-3 text-sm text-accent-2">{t.work.label}</p>
          <h2 className="font-display text-[clamp(36px,5vw,64px)] font-semibold leading-[1.02]">{t.work.title}</h2>
        </div>
        <Link
          href={href('/projects')}
          className="inline-flex min-h-11 items-center gap-2 text-muted transition-colors hover:text-ink"
        >
          {t.work.all(projects.length)} <span aria-hidden>→</span>
        </Link>
      </div>

      <div
        ref={track}
        className="flex flex-col gap-6 px-[max(20px,4vw)] min-[900px]:w-max min-[900px]:flex-row min-[900px]:gap-8"
      >
        {featured.map((p, i) => {
          const tx = t.projects[p.slug] ?? p;
          return (
            <article
              key={p.slug}
              className="glass group relative flex shrink-0 flex-col overflow-hidden rounded-[32px] min-[900px]:h-[62svh] min-[900px]:w-[min(66vw,980px)] min-[900px]:flex-row"
            >
              <div
                data-card-media
                className="relative aspect-[16/10] overflow-hidden min-[900px]:aspect-auto min-[900px]:w-[58%]"
              >
                <ProjectCover project={p} />
              </div>
              <div className="flex flex-1 flex-col p-6 md:p-8">
                <div className="flex items-center justify-between gap-3 text-sm text-muted">
                  <span>{t.categories[p.category as keyof typeof t.categories] ?? p.category}</span>
                  <span className="font-mono">
                    {String(i + 1).padStart(2, '0')} / {String(featured.length).padStart(2, '0')}
                  </span>
                </div>
                <h3 className="mt-5 font-display text-4xl font-semibold" style={{ color: p.accent }}>
                  <Link href={href(`/projects/${p.slug}`)} className="hover:opacity-80">
                    {p.name}
                  </Link>
                </h3>
                <p className="mt-3 text-muted">{tx.summary}</p>
                <ul className="mt-5 space-y-2 text-[15px]">
                  {tx.highlights.map((h) => (
                    <li key={h} className="flex gap-3">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: p.accent }} />
                      {h}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto flex flex-wrap gap-2 pt-6">
                  {p.tech.map((x) => (
                    <span key={x} className="rounded-full border border-line-2 px-3 py-1 text-xs text-ink/80">
                      {x}
                    </span>
                  ))}
                </div>
                <Link
                  href={href(`/projects/${p.slug}`)}
                  className="mt-5 inline-flex min-h-11 w-fit items-center gap-2 font-medium transition-colors hover:text-accent-2"
                >
                  {t.caseStudy.view} <span aria-hidden>→</span>
                </Link>
              </div>
            </article>
          );
        })}
      </div>

      <div className="container-x mt-10 hidden min-[900px]:block">
        <div className="h-px w-full bg-line">
          <div ref={bar} className="h-full origin-left scale-x-0 bg-accent" />
        </div>
      </div>
    </section>
  );
}
