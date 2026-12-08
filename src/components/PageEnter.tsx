'use client';

import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useRef, type ReactNode } from 'react';

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * Fades each page in and reveals every [data-reveal] element as it scrolls into view.
 * The template stays mounted between /projects and /projects/[slug], so new elements
 * are picked up as they appear (a MutationObserver), not only on the first load.
 */
export default function PageEnter({ children }: { children: ReactNode }) {
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = scope.current;
      if (!root) return;
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const seen = new WeakSet<Element>();

      const register = () => {
        const items = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]')).filter((el) => !seen.has(el));
        if (!items.length) return;
        items.forEach((el) => seen.add(el));
        if (reduce) {
          gsap.set(items, { opacity: 1, y: 0 });
          return;
        }
        gsap.set(items, { y: 40 });
        ScrollTrigger.batch(items, {
          start: 'top 92%',
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08, overwrite: true }),
        });
        ScrollTrigger.refresh();
      };

      if (!reduce) {
        gsap.fromTo(root, { opacity: 0.01, y: 24 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', clearProps: 'transform,opacity' });
      }
      register();

      let queued = 0;
      const mo = new MutationObserver(() => {
        if (queued) return;
        queued = requestAnimationFrame(() => {
          queued = 0;
          register();
        });
      });
      mo.observe(root, { childList: true, subtree: true });
      return () => {
        mo.disconnect();
        cancelAnimationFrame(queued);
      };
    },
    { scope },
  );

  return <div ref={scope}>{children}</div>;
}
