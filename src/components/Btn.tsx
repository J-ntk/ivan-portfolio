'use client';

import Link from 'next/link';
import { usePrefs } from '@/i18n/prefs';
import type { ReactNode } from 'react';

type Props = {
  children: ReactNode;
  href?: string;
  size?: 'md' | 'lg' | 'sm';
  variant?: 'white' | 'glass';
  className?: string;
  type?: 'button' | 'submit';
  disabled?: boolean;
  onClick?: () => void;
  arrow?: boolean;
};

const sizes = {
  sm: { box: 'h-11 pl-5 pr-1.5 text-[15px]', orb: 'h-8 w-8 text-sm' },
  md: { box: 'h-13 pl-6 pr-2 text-base', orb: 'h-9 w-9' },
  lg: { box: 'h-15 pl-8 pr-2 text-lg', orb: 'h-11 w-11 text-lg' },
};

/** Liquid-white pill with a sliding arrow orb, or a clear glass pill. */
export default function Btn({ children, href, size = 'md', variant = 'white', className = '', type = 'button', disabled, onClick, arrow = true }: Props) {
  const { href: local } = usePrefs();
  const s = sizes[size];
  const base =
    variant === 'white'
      ? `btn-white press ${s.box} ${arrow ? '' : 'pr-6'}`
      : `glass press inline-flex items-center rounded-full font-medium ${s.box.replace(/pr-\S+/, 'pr-6')}`;
  const inner = (
    <>
      <span>{children}</span>
      {variant === 'white' && arrow && (
        <span className={`btn-orb ${s.orb}`} aria-hidden>
          <span>
            <i>→</i>
            <i>→</i>
          </span>
        </span>
      )}
    </>
  );
  const cls = `${base} ${className}`;
  if (href) {
    const external = href.startsWith('http');
    return external ? (
      <a href={href} target="_blank" rel="noreferrer" className={cls}>
        {inner}
      </a>
    ) : (
      <Link href={local(href)} className={cls}>
        {inner}
      </Link>
    );
  }
  return (
    <button type={type} disabled={disabled} onClick={onClick} className={`${cls} disabled:opacity-60`}>
      {inner}
    </button>
  );
}
