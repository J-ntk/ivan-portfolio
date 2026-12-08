import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import { Analytics } from '@vercel/analytics/next';
import { Geist, Geist_Mono, Manrope, Space_Grotesk } from 'next/font/google';
import ChatLoader from '@/components/chat/ChatLoader';
import Footer from '@/components/Footer';
import GlassPointer from '@/components/GlassPointer';
import Nav from '@/components/Nav';
import SmoothScroll from '@/components/SmoothScroll';
import { site } from '@/data/site';
import { dict } from '@/i18n/dict';
import { LangProvider } from '@/i18n/prefs';
import { isLang, langs } from '@/i18n/routing';
import { pageMeta } from '@/i18n/meta';
import { prefsScript } from '@/i18n/script';
import LiquidFilter from '@/components/LiquidFilter';
import '../globals.css';

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin', 'cyrillic'] });
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin', 'cyrillic'] });
// fills in the Greek (and Cyrillic headings) that Geist and Space Grotesk don't have
const alt = Manrope({ variable: '--font-alt', subsets: ['greek', 'cyrillic'], weight: ['400', '500', '600', '700', '800'] });
const display = Space_Grotesk({ variable: '--font-display', subsets: ['latin'], weight: ['500', '600', '700'] });

export function generateStaticParams() {
  return langs.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<'/[lang]'>): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = dict[lang];
  return {
    metadataBase: new URL(site.url),
    title: { default: `${site.name}, ${t.role}`, template: `%s | ${site.name}` },
    ...pageMeta(lang, '/', t.meta.homeDescription),
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#06070a' },
    { media: '(prefers-color-scheme: light)', color: '#f3f5fa' },
  ],
};

export default async function RootLayout({ children, params }: LayoutProps<'/[lang]'>) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return (
    <html lang={lang} data-theme="dark" suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable} ${display.variable} ${alt.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: prefsScript }} />
      </head>
      <body className="min-h-screen">
        <LangProvider lang={lang}>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-ink focus:px-4 focus:py-2 focus:text-bg"
          >
            {dict[lang].nav.skip}
          </a>
          <LiquidFilter />
          <SmoothScroll />
          <GlassPointer />
          <Nav />
          <main id="main">{children}</main>
          <Footer />
          <ChatLoader />
        </LangProvider>
        <Analytics />
      </body>
    </html>
  );
}
