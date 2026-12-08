'use client';

import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { nav, site } from '@/data/site';

gsap.registerPlugin(useGSAP);

export default function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const overlay = useRef<HTMLDivElement>(null);

  // hide the bar when scrolling down, show it when scrolling up
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 20);
      setHidden(y > 160 && y > last);
      last = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = open ? 'hidden' : '';
  }, [open]);

  useGSAP(
    () => {
      if (!open) return;
      gsap.fromTo(
        '[data-menu-link]',
        { yPercent: 110, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.7, stagger: 0.07, ease: 'power4.out' },
      );
    },
    { dependencies: [open], scope: overlay },
  );

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-transform duration-500 ${
          hidden && !open ? '-translate-y-full' : 'translate-y-0'
        }`}
      >
        <div className="container-x pt-4">
          <nav
            className={`flex items-center justify-between gap-4 rounded-2xl border px-4 py-3 transition-colors duration-300 sm:px-5 ${
              scrolled || open ? 'border-line bg-bg/75 backdrop-blur-xl' : 'border-transparent bg-transparent'
            }`}
            aria-label="Main"
          >
            <Link href="/" className="group flex items-center gap-3" aria-label={`${site.name}, home`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo.svg"
                alt=""
                width={60}
                height={42}
                className="h-[42px] w-[60px] transition-transform duration-500 group-hover:rotate-[-8deg]"
              />
              <span className="font-display text-lg font-semibold">{site.name}</span>
            </Link>

            <ul className="hidden items-center gap-1 md:flex">
              {nav.map((n) => (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    className={`relative rounded-lg px-4 py-2.5 text-[15px] transition-colors ${
                      isActive(n.href) ? 'text-ink' : 'text-muted hover:text-ink'
                    }`}
                  >
                    {n.label}
                    <span
                      className={`absolute inset-x-4 -bottom-0.5 h-px bg-accent transition-transform duration-300 ${
                        isActive(n.href) ? 'scale-x-100' : 'scale-x-0'
                      }`}
                    />
                  </Link>
                </li>
              ))}
            </ul>

            <Link
              href="/contact"
              className="hidden rounded-xl bg-ink px-4 py-2.5 text-[15px] font-medium text-bg transition hover:bg-accent hover:text-white md:inline-flex"
            >
              Start a project
            </Link>

            <button
              type="button"
              className="relative grid h-11 w-11 place-items-center rounded-xl border border-line md:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? 'Close menu' : 'Open menu'}
              onClick={() => setOpen((o) => !o)}
            >
              <span
                className={`absolute h-px w-5 bg-ink transition-transform duration-300 ${open ? 'rotate-45' : '-translate-y-1.5'}`}
              />
              <span
                className={`absolute h-px w-5 bg-ink transition-transform duration-300 ${open ? '-rotate-45' : 'translate-y-1.5'}`}
              />
            </button>
          </nav>
        </div>
      </header>

      <div
        id="mobile-menu"
        ref={overlay}
        className={`fixed inset-0 z-40 bg-bg/95 backdrop-blur-xl transition-opacity duration-300 md:hidden ${
          open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <div className="container-x flex h-full flex-col justify-between pb-10 pt-32">
          <ul className="space-y-3">
            {nav.map((n, i) => (
              <li key={n.href} className="overflow-hidden">
                <Link
                  data-menu-link
                  href={n.href}
                  onClick={() => setOpen(false)}
                  className={`flex items-baseline gap-4 font-display text-5xl font-semibold ${
                    isActive(n.href) ? 'text-ink' : 'text-muted'
                  }`}
                >
                  <span className="font-mono text-sm text-accent-2">{String(i + 1).padStart(2, '0')}</span>
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="space-y-1 text-muted">
            <a className="block break-all" href={`mailto:${site.email}`}>
              {site.email}
            </a>
            <a className="block" href={`tel:${site.phoneHref}`}>
              {site.phone}
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
