'use client';

import Btn from '@/components/Btn';
import { useT } from '@/i18n/prefs';

export default function NotFound() {
  const t = useT();
  return (
    <section className="container-x flex min-h-[80svh] flex-col items-start justify-center pt-32">
      <p className="font-mono text-accent-2">404</p>
      <h1 className="mt-4 font-display text-[clamp(44px,7vw,96px)] font-bold leading-[0.95]">{t.notFound.title}</h1>
      <Btn href="/" className="mt-10">
        {t.notFound.back}
      </Btn>
    </section>
  );
}
