import About from '@/components/home/About';
import ContactCta from '@/components/home/ContactCta';
import FeaturedWork from '@/components/home/FeaturedWork';
import Hero from '@/components/home/Hero';
import Process from '@/components/home/Process';
import Services from '@/components/home/Services';
import StackMarquee from '@/components/home/StackMarquee';
import Testimonials from '@/components/home/Testimonials';
import { site } from '@/data/site';
import { dict } from '@/i18n/dict';
import { isLang, localePath } from '@/i18n/routing';

export default async function Home({ params }: PageProps<'/[lang]'>) {
  const { lang } = await params;
  const t = dict[isLang(lang) ? lang : 'en'];
  // tells Google who this site belongs to and what services are offered
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: site.name,
    jobTitle: t.role,
    url: new URL(localePath(isLang(lang) ? lang : 'en', '/'), site.url).href,
    email: `mailto:${site.email}`,
    telephone: site.phoneHref,
    address: { '@type': 'PostalAddress', addressCountry: 'GR' },
    sameAs: [site.github, site.telegram],
    knowsAbout: ['Next.js', 'React', 'React Native', 'Supabase', 'Python', 'Web design'],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Hero />
      <StackMarquee />
      <About />
      <FeaturedWork />
      <Services />
      <Testimonials />
      <Process />
      <ContactCta />
    </>
  );
}
