'use client';

import gsap from 'gsap';
import { useCallback, type RefObject } from 'react';

/**
 * Makes a glass knob stretch like a water drop while it moves, then wobble back
 * into shape. Position itself is left to CSS; this only squashes and stretches.
 */
export function useDroplet(ref: RefObject<HTMLElement | null>) {
  return useCallback(
    (direction = 1) => {
      const el = ref.current;
      if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      gsap.killTweensOf(el, 'scaleX,scaleY,skewX');
      gsap
        .timeline()
        .to(el, { scaleX: 1.38, scaleY: 0.8, skewX: -8 * direction, duration: 0.2, ease: 'power2.out' })
        .to(el, { scaleX: 1, scaleY: 1, skewX: 0, duration: 0.9, ease: 'elastic.out(1.1, 0.38)' });
    },
    [ref],
  );
}
