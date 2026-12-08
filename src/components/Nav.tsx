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
  const listRef = useRef<HTMLUListElement>(null);
  const [pill, setPill] = useState({ left: 0, width: 0 });

  // slide the glass pill under the active link, like an iOS segmented control
  useEffect(() => {
    const place = () => {
      const a = listRef.current?.querySelector<HTMLElement>('[data-active]');
      setPill(a ? { left: a.offsetLeft, width: a.offsetWidth } : { left: 0, width: 0 });
    };
    const id = requestAnimationFrame(place);
    window.addEventListener('resize', place);
    document.fonts?.ready.then(place);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener('resize', place);
    };
  }, [pathname]);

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
            className={`glass flex items-center justify-between gap-4 rounded-full py-2 pl-3 pr-2 transition-[background-color,box-shadow] duration-300 sm:pl-4 ${
              scrolled || open ? '' : 'shadow-none'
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

            <ul ref={listRef} className="relative hidden items-center gap-1 md:flex">
              <span
                aria-hidden
                className="glass glass-light pointer-events-none absolute top-0 h-full rounded-full transition-[left,width] duration-500 [transition-timing-function:cubic-bezier(0.34,1.4,0.64,1)]"
                style={{ left: pill.left, width: pill.width, opacity: pill.width ? 1 : 0 }}
              />
              {nav.map((n) => (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    data-active={isActive(n.href) || undefined}
                    className={`relative z-10 block rounded-full px-4 py-2.5 text-[15px] transition-colors duration-300 ${
                      isActive(n.href) ? 'text-bg' : 'text-muted hover:text-ink'
                    }`}
                  >
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>

            <Link
              href="/contact"
              className="glass glass-tint press hidden rounded-full px-5 py-2.5 text-[15px] font-medium md:inline-flex"
            >
              Start a project
            </Link>

            <button
              type="button"
              className="glass press relative grid h-11 w-11 place-items-center rounded-full md:hidden"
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
        className={`fixed inset-0 z-40 bg-bg/55 backdrop-blur-2xl backdrop-saturate-150 transition-opacity duration-300 md:hidden ${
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
            <a className="block" href={site.telegram} target="_blank" rel="noreferrer">
              Telegram @{site.telegramHandle}
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
