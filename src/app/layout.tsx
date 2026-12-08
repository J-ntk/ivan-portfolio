import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono, Manrope, Space_Grotesk } from 'next/font/google';
import Footer from '@/components/Footer';
import GlassPointer from '@/components/GlassPointer';
import Nav from '@/components/Nav';
import SmoothScroll from '@/components/SmoothScroll';
import { site } from '@/data/site';
import { prefsScript } from '@/i18n/script';
import LiquidFilter from '@/components/LiquidFilter';
import './globals.css';

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin', 'cyrillic'] });
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin', 'cyrillic'] });
// fills in the Greek (and Cyrillic headings) that Geist and Space Grotesk don't have
const alt = Manrope({ variable: '--font-alt', subsets: ['greek', 'cyrillic'], weight: ['400', '500', '600', '700', '800'] });
const display = Space_Grotesk({ variable: '--font-display', subsets: ['latin'], weight: ['500', '600', '700'] });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name}, ${site.role}`, template: `%s | ${site.name}` },
  description: site.description,
  openGraph: {
    title: `${site.name}, ${site.role}`,
    description: site.description,
    type: 'website',
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#06070a' },
    { media: '(prefers-color-scheme: light)', color: '#f3f5fa' },
  ],
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable} ${display.variable} ${alt.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: prefsScript }} />
      </head>
      <body className="min-h-screen">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-ink focus:px-4 focus:py-2 focus:text-bg">
          Skip to content
        </a>
        <LiquidFilter />
        <SmoothScroll />
        <GlassPointer />
        <Nav />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
