'use client';

import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useRef } from 'react';
import { process } from '@/data/site';

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function Process() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      gsap.fromTo(
        '[data-line]',
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top 70%', end: 'bottom 60%', scrub: true },
        },
      );
      gsap.utils.toArray<HTMLElement>('[data-step]').forEach((el) => {
        gsap.fromTo(
          el.querySelector('[data-dot]'),
          { backgroundColor: '#1d212b' },
          { backgroundColor: '#3d7bff', scrollTrigger: { trigger: el, start: 'top 65%', toggleActions: 'play none none reverse' } },
        );
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="border-t border-line">
      <div className="container-x py-24 md:py-32">
        <h2 className="font-display text-[clamp(36px,5vw,64px)] font-semibold leading-[1.02]" data-reveal>
          How we work together
        </h2>
        <div className="relative mt-14">
          <div className="absolute left-0 right-0 top-[7px] hidden h-px bg-line md:block">
            <div data-line className="h-full origin-left bg-accent" />
          </div>
          <ol className="grid gap-10 md:grid-cols-4 md:gap-8">
            {process.map((p, i) => (
              <li key={p.title} data-step className="relative">
                <span data-dot className="block h-[15px] w-[15px] rounded-full border-4 border-bg bg-line" />
                <p className="mt-6 font-mono text-sm text-muted">Step {i + 1}</p>
                <h3 className="mt-1 font-display text-2xl font-semibold">{p.title}</h3>
                <p className="mt-2 text-muted">{p.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
