import type { Metadata } from 'next';
import SplitText from '@/components/bits/SplitText';
import ContactForm from '@/components/contact/ContactForm';
import CopyEmail from '@/components/contact/CopyEmail';
import { site } from '@/data/site';

export const metadata: Metadata = {
  title: 'Get in contact',
  description: 'Tell Ivan Dutca about your website, web app, mobile app or automation project.',
};

const channels = [
  { label: 'Email', value: site.email, href: `mailto:${site.email}`, copy: true },
  { label: 'Phone', value: site.phone, href: `tel:${site.phoneHref}` },
  { label: 'WhatsApp', value: 'Message me', href: site.whatsapp, external: true },
  { label: 'Telegram', value: `@${site.telegramHandle}`, href: site.telegram, external: true },
  { label: 'GitHub', value: `@${site.githubHandle}`, href: site.github, external: true },
];

export default function ContactPage() {
  return (
    <section className="grid-bg relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_50%_at_15%_10%,rgba(61,123,255,0.16),transparent_70%)]" />
      <div className="container-x relative grid gap-14 pb-24 pt-40 md:pt-48 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div>
          <p className="mb-4 text-sm text-accent-2">Get in contact</p>
          <h1>
            <SplitText
              text="Let’s talk about your project."
              tag="span"
              className="font-display text-[clamp(44px,6.5vw,92px)] font-bold leading-[0.95]"
              textAlign="left"
              splitType="words"
              delay={60}
              trigger="load"
              mask
            />
          </h1>
          <p className="mt-8 max-w-md text-lg text-muted">
            Tell me what you want to build. I reply within one working day with questions, ideas and a rough plan.
          </p>

          <ul className="mt-12 divide-y divide-line border-y border-line" data-reveal>
            {channels.map((c) => (
              <li key={c.label} className="flex min-h-16 items-center justify-between gap-4 py-3">
                <span className="text-muted">{c.label}</span>
                <span className="flex items-center gap-3">
                  <a
                    href={c.href}
                    {...(c.external ? { target: '_blank', rel: 'noreferrer' } : {})}
                    className="break-all text-right font-medium transition-colors hover:text-accent-2"
                  >
                    {c.value}
                  </a>
                  {c.copy && <CopyEmail email={c.value} />}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div data-reveal>
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
