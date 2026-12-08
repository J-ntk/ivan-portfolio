'use client';

import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import Link from 'next/link';
import { useRef, useState } from 'react';
import SpotlightCard from '@/components/bits/SpotlightCard';
import ProjectCover from '@/components/ProjectCover';
import { categories, projects, type Category } from '@/data/projects';
import { usePrefs } from '@/i18n/prefs';

gsap.registerPlugin(useGSAP);

export default function ProjectGrid() {
  const { t, href } = usePrefs();
  const cat = (c: string) => t.categories[c as keyof typeof t.categories] ?? c;
  const [filter, setFilter] = useState<'All' | Category>('All');
  const grid = useRef<HTMLDivElement>(null);
  const shown = filter === 'All' ? projects : projects.filter((p) => p.category === filter);

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      gsap.fromTo(
        '[data-card]',
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.7, stagger: 0.06, ease: 'power3.out' },
      );
    },
    { dependencies: [filter], scope: grid, revertOnUpdate: true },
  );

  const count = (c: 'All' | Category) =>
    c === 'All' ? projects.length : projects.filter((p) => p.category === c).length;

  return (
    <>
      <div
        className="glass mb-10 inline-flex max-w-full flex-wrap gap-1 rounded-[28px] p-1.5"
        role="group"
        aria-label={t.projectsPage.filter}
      >
        {categories
          .filter((c) => count(c) > 0)
          .map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={filter === c}
              onClick={() => setFilter(c)}
              className={`press min-h-11 rounded-full border px-4 text-[15px] ${
                filter === c ? 'lens chip-on' : 'border-transparent text-muted hover:text-ink'
              }`}
            >
              {cat(c)} <span className="ml-1 opacity-60">{count(c)}</span>
            </button>
          ))}
      </div>

      <div ref={grid} className="grid gap-6 md:grid-cols-2">
        {shown.map((p) => {
          const tx = t.projects[p.slug] ?? p;
          return (
            <div key={p.slug} data-card>
              <SpotlightCard
                className="glass group h-full overflow-hidden rounded-[32px]"
                spotlightColor={`${p.accent}33`}
                style={
                  {
                    '--spotlight-card-surface': 'transparent',
                    '--spotlight-card-shadow': 'var(--glass-shadow)',
                  } as React.CSSProperties
                }
              >
                <div className="relative z-10 flex h-full flex-col">
                  <div className="relative aspect-[16/10] overflow-hidden border-b border-line">
                    <ProjectCover project={p} />
                  </div>
                  <div className="flex flex-1 flex-col p-6 md:p-8">
                    <div className="flex items-center justify-between gap-3 text-sm text-muted">
                      <span>{cat(p.category)}</span>
                      <span>{p.year}</span>
                    </div>
                    <h2 className="mt-3 font-display text-3xl font-semibold">
                      <Link href={href(`/projects/${p.slug}`)} className="hover:text-accent-2">
                        {p.name}
                      </Link>
                    </h2>
                    <p className="mt-3 text-muted">{tx.summary}</p>
                    <div className="mt-5 flex flex-wrap gap-2">
                      {p.tech.map((x) => (
                        <span key={x} className="rounded-full border border-line-2 px-3 py-1 text-xs text-ink/80">
                          {x}
                        </span>
                      ))}
                    </div>
                    <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-2 pt-6">
                      <Link
                        href={href(`/projects/${p.slug}`)}
                        className="inline-flex min-h-11 items-center gap-1.5 font-medium transition-colors hover:text-accent-2"
                      >
                        {t.caseStudy.view} <span aria-hidden>→</span>
                      </Link>
                      {p.links.map((l) => (
                        <a
                          key={l.href}
                          href={l.href}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex min-h-11 items-center gap-1.5 font-medium transition-colors hover:text-accent-2"
                          style={{ color: p.accent === '#f2f2f2' ? undefined : p.accent }}
                        >
                          {l.label === 'Source on GitHub' ? t.projectsPage.source : l.label} <span aria-hidden>↗</span>
                        </a>
                      ))}
                      {p.privateNote && (
                        <span className="inline-flex min-h-11 items-center gap-2 text-sm text-muted">
                          <span className="h-1.5 w-1.5 rounded-full bg-muted" /> {t.projectsPage.private}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </SpotlightCard>
            </div>
          );
        })}
      </div>
    </>
  );
}
