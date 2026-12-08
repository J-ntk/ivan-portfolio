'use client';

import Link from 'next/link';
import { site } from '@/data/site';
import { usePrefs } from '@/i18n/prefs';
import Year from './Year';

export default function Footer() {
  const { t, href } = usePrefs();
  const nav = [
    { href: '/', label: t.nav.home },
    { href: '/projects', label: t.nav.projects },
    { href: '/contact', label: t.nav.contact },
  ];
  return (
    <footer className="border-t border-line">
      <div className="container-x grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="font-display text-2xl font-semibold">{site.name}</p>
          <p className="mt-3 max-w-sm text-muted">{t.footer.tagline}</p>
        </div>
        <div>
          <p className="mb-3 text-sm text-muted">{t.footer.pages}</p>
          <ul className="space-y-2">
            {nav.map((n) => (
              <li key={n.href}>
                <Link className="hover:text-accent-2" href={href(n.href)}>
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mb-3 text-sm text-muted">{t.footer.contact}</p>
          <ul className="space-y-2">
            <li>
              <a className="break-all hover:text-accent-2" href={`mailto:${site.email}`}>
                {site.email}
              </a>
            </li>
            <li>
              <a className="whitespace-nowrap hover:text-accent-2" href={`tel:${site.phoneHref}`}>
                {site.phone}
              </a>
            </li>
            <li>
              <a className="hover:text-accent-2" href={site.telegram} target="_blank" rel="noreferrer">
                Telegram @{site.telegramHandle}
              </a>
            </li>
            <li>
              <a className="hover:text-accent-2" href={site.github} target="_blank" rel="noreferrer">
                GitHub
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="container-x flex flex-wrap justify-between gap-2 border-t border-line py-6 text-sm text-muted">
        <span>
          © <Year /> {site.name}
        </span>
        <span className="flex flex-wrap gap-x-6 gap-y-2">
          <Link className="hover:text-ink" href={href('/privacy')}>
            {t.footer.privacy}
          </Link>
          <span>{t.footer.built}</span>
        </span>
      </div>
    </footer>
  );
}
