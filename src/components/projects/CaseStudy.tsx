'use client';

import Link from 'next/link';
import SplitText from '@/components/bits/SplitText';
import Btn from '@/components/Btn';
import ProjectCover from '@/components/ProjectCover';
import { projects } from '@/data/projects';
import { usePrefs } from '@/i18n/prefs';

/** One project's page. Challenge and results show only once real facts are added to projects.ts. */
export default function CaseStudy({ slug }: { slug: string }) {
  const { t, lang, href } = usePrefs();
  const i = projects.findIndex((p) => p.slug === slug);
  const p = projects[i];
  const next = projects[(i + 1) % projects.length];
  const tx = t.projects[p.slug] ?? p;
  const c = t.caseStudy;
  const cat = t.categories[p.category as keyof typeof t.categories] ?? p.category;

  return (
    <article>
      <header className="grid-bg border-b border-line">
        <div className="container-x pb-14 pt-36 md:pb-16 md:pt-44">
          <Link
            href={href('/projects')}
            className="inline-flex min-h-11 items-center gap-2 text-sm text-muted hover:text-ink"
          >
            <span aria-hidden>←</span> {c.back}
          </Link>
          <p className="mt-6 text-sm" style={{ color: p.accent }}>
            {cat} · {p.year}
          </p>
          <h1 className="mt-3">
            <SplitText
              key={lang}
              text={p.name}
              tag="span"
              className="font-display text-[clamp(52px,10vw,140px)] font-bold leading-[0.92]"
              textAlign="left"
              splitType="chars"
              delay={30}
              trigger="load"
              mask
            />
          </h1>
          <p className="mt-8 max-w-2xl text-lg text-muted md:text-xl">{tx.summary}</p>
        </div>
      </header>

      <div className="container-x py-14 md:py-20">
        <div className="glass overflow-hidden rounded-[32px]" data-reveal>
          <div className="relative aspect-[16/9]">
            <ProjectCover project={p} />
          </div>
        </div>

        <div className="mt-14 grid gap-12 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-16">
          <dl className="space-y-6 self-start md:sticky md:top-28" data-reveal>
            <div>
              <dt className="text-sm text-muted">{c.type}</dt>
              <dd className="mt-1">{cat}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted">{c.year}</dt>
              <dd className="mt-1">{p.year}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted">{c.stack}</dt>
              <dd className="mt-2 flex flex-wrap gap-2">
                {p.tech.map((x) => (
                  <span key={x} className="rounded-full border border-line-2 px-3 py-1 text-xs text-ink/80">
                    {x}
                  </span>
                ))}
              </dd>
            </div>
            {(p.links.length > 0 || p.privateNote) && (
              <div>
                <dt className="text-sm text-muted">{c.links}</dt>
                <dd className="mt-1 space-y-1">
                  {p.links.map((l) => (
                    <a
                      key={l.href}
                      href={l.href}
                      target="_blank"
                      rel="noreferrer"
                      className="flex min-h-11 items-center gap-1.5 font-medium hover:text-accent-2"
                    >
                      {l.label === 'Source on GitHub' ? t.projectsPage.source : l.label} <span aria-hidden>↗</span>
                    </a>
                  ))}
                  {p.privateNote && <p className="text-sm text-muted">{t.projectsPage.private}</p>}
                </dd>
              </div>
            )}
          </dl>

          <div className="space-y-14">
            {p.challenge && (
              <section data-reveal>
                <h2 className="font-display text-3xl font-semibold">{c.challenge}</h2>
                <p className="mt-4 text-lg leading-relaxed text-muted">{p.challenge}</p>
              </section>
            )}
            <section data-reveal>
              <h2 className="font-display text-3xl font-semibold">{c.built}</h2>
              <ul className="mt-6 space-y-4">
                {tx.highlights.map((h) => (
                  <li key={h} className="flex gap-4 text-lg">
                    <span className="mt-3 h-2 w-2 shrink-0 rounded-full" style={{ background: p.accent }} />
                    {h}
                  </li>
                ))}
              </ul>
            </section>
            {p.results && p.results.length > 0 && (
              <section data-reveal>
                <h2 className="font-display text-3xl font-semibold">{c.results}</h2>
                <ul className="mt-6 grid gap-4 sm:grid-cols-2">
                  {p.results.map((r) => (
                    <li key={r} className="glass rounded-3xl p-6 text-lg">
                      {r}
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>
      </div>

      <div className="container-x grid gap-5 pb-24 md:grid-cols-2">
        <Link
          href={href(`/projects/${next.slug}`)}
          className="glass press group flex flex-col justify-between gap-6 rounded-[32px] p-7 md:p-9"
          data-reveal
        >
          <span className="text-sm text-muted">{c.next}</span>
          <span className="flex items-center justify-between gap-4 font-display text-4xl font-semibold">
            {next.name}
            <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>
          </span>
        </Link>
        <div className="glass flex flex-col justify-between gap-6 rounded-[32px] p-7 md:p-9" data-reveal>
          <span className="font-display text-2xl font-semibold">{c.ctaTitle}</span>
          <Btn href="/contact" className="w-fit">
            {c.ctaButton}
          </Btn>
        </div>
      </div>
    </article>
  );
}
