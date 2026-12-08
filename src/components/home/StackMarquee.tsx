'use client';

import ScrollVelocity from '@/components/bits/ScrollVelocity';
import { stack } from '@/data/site';

export default function StackMarquee() {
  const half = Math.ceil(stack.length / 2);
  return (
    <section aria-label="Technologies I use" className="border-y border-line py-8">
      <ScrollVelocity
        texts={[stack.slice(0, half).join('   /   ') + '   /   ', stack.slice(half).join('   /   ') + '   /   ']}
        velocity={40}
        className="font-display px-4 text-[clamp(28px,4.5vw,56px)] font-semibold text-ink/90"
        outlineAlternate
        fadeEdges
        skewWithVelocity={4}
        numCopies={4}
      />
    </section>
  );
}
