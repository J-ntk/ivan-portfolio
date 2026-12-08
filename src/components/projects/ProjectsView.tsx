'use client';

import SplitText from '@/components/bits/SplitText';
import Btn from '@/components/Btn';
import ProjectGrid from '@/components/projects/ProjectGrid';
import { projects } from '@/data/projects';
import { usePrefs } from '@/i18n/prefs';

export default function ProjectsView() {
  const { t, lang } = usePrefs();
  const p = t.projectsPage;
  return (
    <>
      <section className="grid-bg border-b border-line">
        <div className="container-x pb-16 pt-40 md:pb-20 md:pt-48">
          <p className="mb-4 text-sm text-accent-2">{p.label}</p>
          <h1>
            <SplitText
              key={lang}
              text={p.title}
              tag="span"
              className="font-display text-[clamp(52px,10vw,148px)] font-bold leading-[0.92]"
              textAlign="left"
              splitType="chars"
              delay={30}
              trigger="load"
              mask
            />
          </h1>
          <p className="mt-8 max-w-2xl text-lg text-muted">{p.lead(projects.length)}</p>
        </div>
      </section>

      <section className="container-x py-16 md:py-20">
        <ProjectGrid />
      </section>

      <section className="container-x pb-24">
        <div className="glass rounded-[32px] p-6 md:p-10" data-reveal>
          <h2 className="font-display text-2xl font-semibold">{p.ctaTitle}</h2>
          <p className="mt-2 text-muted">{p.ctaText}</p>
          <Btn href="/contact" className="mt-8">
            {p.ctaButton}
          </Btn>
        </div>
      </section>
    </>
  );
}
