import About from '@/components/home/About';
import ContactCta from '@/components/home/ContactCta';
import FeaturedWork from '@/components/home/FeaturedWork';
import Hero from '@/components/home/Hero';
import Process from '@/components/home/Process';
import Services from '@/components/home/Services';
import StackMarquee from '@/components/home/StackMarquee';

export default function Home() {
  return (
    <>
      <Hero />
      <StackMarquee />
      <About />
      <FeaturedWork />
      <Services />
      <Process />
      <ContactCta />
    </>
  );
}
