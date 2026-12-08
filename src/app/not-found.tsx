import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="container-x flex min-h-[80svh] flex-col items-start justify-center pt-32">
      <p className="font-mono text-accent-2">404</p>
      <h1 className="mt-4 font-display text-[clamp(44px,7vw,96px)] font-bold leading-[0.95]">This page doesn’t exist.</h1>
      <Link href="/" className="glass glass-light press mt-10 inline-flex min-h-12 items-center rounded-full px-6 font-medium">
        Back home
      </Link>
    </section>
  );
}
