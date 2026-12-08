import type { Metadata } from 'next';
import ContactView from '@/components/contact/ContactView';
import { dict } from '@/i18n/dict';
import { pageMeta } from '@/i18n/meta';
import { isLang } from '@/i18n/routing';

export async function generateMetadata({ params }: PageProps<'/[lang]/contact'>): Promise<Metadata> {
  const { lang } = await params;
  const l = isLang(lang) ? lang : 'en';
  const m = dict[l].meta;
  return pageMeta(l, '/contact', m.contactDescription, m.contactTitle);
}

export default function ContactPage() {
  return <ContactView />;
}
