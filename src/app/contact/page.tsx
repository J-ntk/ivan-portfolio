import type { Metadata } from 'next';
import ContactView from '@/components/contact/ContactView';

export const metadata: Metadata = {
  title: 'Get in contact',
  description: 'Tell Ivan Dutca about your website, web app, mobile app or automation project.',
};

export default function ContactPage() {
  return <ContactView />;
}
