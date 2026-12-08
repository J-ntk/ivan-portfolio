import type { Metadata } from 'next';
import Link from 'next/link';
import SplitText from '@/components/bits/SplitText';
import ProjectGrid from '@/components/projects/ProjectGrid';
import { moreSites, projects } from '@/data/projects';

export const metadata: Metadata = {
  title: 'Projects',
  description: 'Websites, web apps, mobile apps and automation projects built by Ivan Dutca.',
};

export default function ProjectsPage() {
  return (
    <>
      <section className="grid-bg border-b border-line">
        <div className="container-x pb-16 pt-40 md:pb-20 md:pt-48">
          <p className="mb-4 text-sm text-accent-2">Projects</p>
          <h1>
            <SplitText
              text="Work that ships."
              tag="span"
              className="font-display text-[clamp(52px,10vw,148px)] font-bold leading-[0.92]"
              textAlign="left"
              splitType="chars"
              delay={30}
              trigger="load"
              mask
            />
          </h1>
          <p className="mt-8 max-w-2xl text-lg text-muted">
            {projects.length} projects across client websites, web apps, mobile apps and automation. Some are private
            client work, so they’re shown without code.
          </p>
        </div>
      </section>

      <section className="container-x py-16 md:py-20">
        <ProjectGrid />
      </section>

      <section className="container-x pb-24">
        <div className="rounded-3xl border border-line p-6 md:p-10" data-reveal>
          <h2 className="font-display text-2xl font-semibold">More client sites</h2>
          <p className="mt-2 text-muted">Smaller sites built through JNT Web Solutions.</p>
          <ul className="mt-6 divide-y divide-line border-y border-line">
            {moreSites.map((s) => (
              <li key={s.href}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  className="flex min-h-14 items-center justify-between gap-4 transition-colors hover:text-accent-2"
                >
                  {s.name} <span aria-hidden>↗</span>
                </a>
              </li>
            ))}
          </ul>
          <Link
            href="/contact"
            className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-xl bg-ink px-6 font-medium text-bg transition-colors hover:bg-accent hover:text-white"
          >
            Start your project <span aria-hidden>→</span>
          </Link>
        </div>
      </section>
    </>
  );
}
