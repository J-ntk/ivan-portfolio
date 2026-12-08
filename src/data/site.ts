export const site = {
  name: 'Ivan Dutca',
  shortName: 'Ivan',
  role: 'Full-stack developer',
  location: 'Greece',
  email: 'tijntkps@gmail.com',
  phone: '+30 697 028 4525',
  phoneHref: '+306970284525',
  whatsapp: 'https://wa.me/306970284525',
  telegram: 'https://t.me/Jntk0420',
  telegramHandle: 'Jntk0420',
  github: 'https://github.com/J-ntk',
  githubHandle: 'J-ntk',
  // Live address used for share links and the sitemap. On Vercel it follows the production
  // domain automatically; NEXT_PUBLIC_SITE_URL overrides it if ever needed.
  url:
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : 'https://ivandutca.vercel.app'),
  description:
    'Ivan Dutca is a full-stack developer in Greece who builds websites, web apps, mobile apps and automation tools for businesses.',
};

export const stack = [
  'Next.js',
  'React',
  'React Native',
  'TypeScript',
  'Tailwind CSS',
  'Supabase',
  'PostgreSQL',
  'Python',
  'FastAPI',
  'Docker',
  'GSAP',
  'Framer',
  'PHP',
  'Debian Linux',
];
