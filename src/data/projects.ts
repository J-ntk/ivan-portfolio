export type Category = 'Web app' | 'Mobile app' | 'Website' | 'Automation' | 'Platform';

export type CoverKind =
  | 'anima'
  | 'daska'
  | 'clipforge'
  | 'easyway'
  | 'msgr'
  | 'karas'
  | 'catalyst';

export interface Project {
  slug: string;
  name: string;
  year: string;
  category: Category;
  summary: string;
  highlights: string[];
  tech: string[];
  cover: CoverKind;
  accent: string;
  image?: string;
  links: { label: string; href: string }[];
  privateNote?: string;
  featured?: boolean;
  /** Case study extras. Shown only when filled in, with real facts from Ivan. */
  challenge?: string;
  results?: string[];
}

export const projects: Project[] = [
  {
    slug: 'anima',
    name: 'ANIMA',
    year: '2026',
    category: 'Mobile app',
    summary:
      'A self-inquiry app with four contemplative practices, including Leela, the ancient Indian game of self-knowledge, played on a 3D board with rolling dice.',
    highlights: [
      '3D game board and dice on mobile',
      'AI facilitator that reflects patterns back and asks one question',
      'Built for iOS and Android',
    ],
    tech: ['React Native', '3D', 'AI', 'iOS', 'Android'],
    cover: 'anima',
    accent: '#8b7bff',
    links: [{ label: 'anima-app.net', href: 'https://anima-app.net' }],
    featured: true,
  },
  {
    slug: 'daska',
    name: 'Daska',
    year: '2026',
    category: 'Web app',
    summary:
      'A planning app with daily, weekly, monthly and yearly views, plus shared projects with a kanban board, member roles and an Android build.',
    highlights: [
      'Kanban project boards with progress stats',
      'Invite members as Viewer, Editor, Admin or Owner',
      'Row-level security so people only see their own projects',
    ],
    tech: ['Next.js', 'Supabase', 'Tailwind', 'Stripe', 'Capacitor'],
    cover: 'daska',
    accent: '#3d7bff',
    links: [
      { label: 'daska.site', href: 'https://www.daska.site' },
      { label: 'Source on GitHub', href: 'https://github.com/J-ntk/daska-app' },
    ],
    featured: true,
  },
  {
    slug: 'clipforge',
    name: 'ClipForge',
    year: '2026',
    category: 'Automation',
    summary:
      'A platform that watches live streams, cuts the best moments automatically, edits them into vertical clips and posts them to Shorts and Reels after a one-tap review in Telegram.',
    highlights: [
      'Detects hype moments from chat activity',
      'Auto-edit to 9:16 with captions and partner banners',
      'Team review in Telegram and a web dashboard',
    ],
    tech: ['Python', 'FastAPI', 'FFmpeg', 'Telegram bot', 'Docker'],
    cover: 'clipforge',
    accent: '#ff3d6e',
    links: [],
    privateNote: 'Private project',
    featured: true,
  },
  {
    slug: 'easyway',
    name: 'EasyWay',
    year: '2026',
    category: 'Platform',
    summary:
      'A business platform and a custom Debian-based operating system that connect on-site devices to one central dashboard, with a CRM, client portals and live device health.',
    highlights: [
      'Central API, database and team dashboard',
      'One OS image for servers, desktops and repurposed phones',
      'Client cabinets with roles and publishing',
    ],
    tech: ['FastAPI', 'PostgreSQL', 'React', 'Vite', 'Debian'],
    cover: 'easyway',
    accent: '#22d3a6',
    links: [],
    privateNote: 'Private project',
    featured: true,
  },
  {
    slug: 'msgr',
    name: 'My Study in Greece',
    year: '2026',
    category: 'Website',
    summary:
      'A full redesign of mystudygr.com, a consultancy that helps students move to Greece for university. Multilingual, with a lead inbox and content editor.',
    highlights: [
      'Russian, Ukrainian and Kazakh versions',
      'Forms and quiz send leads to a database, Telegram and email',
      'Admin panel to edit packages, FAQ and articles',
    ],
    tech: ['HTML', 'CSS', 'JavaScript', 'PHP', 'GitHub Actions'],
    cover: 'msgr',
    accent: '#d9b66c',
    image: '/projects/msgr.webp',
    links: [{ label: 'mystudygr.com', href: 'https://mystudygr.com' }],
  },
  {
    slug: 'catalyst',
    name: 'Catalyst',
    year: '2026',
    category: 'Website',
    summary:
      'A website and admin panel for a party brand: upcoming parties, aftermovies, a photo gallery and live table maps, with bookings sent straight to Telegram or Instagram.',
    highlights: [
      'Live club table maps: guests pick a free table',
      'Admin for parties, videos, photos, music and texts',
      'English, Ukrainian and Russian versions',
    ],
    tech: ['Next.js', 'Supabase', 'Admin panel', 'i18n'],
    cover: 'catalyst',
    accent: '#ff2a2a',
    links: [{ label: 'catalyst.show', href: 'https://www.catalyst.show' }],
  },
  {
    slug: 'karas',
    name: 'Karas Restaurant',
    year: '2025',
    category: 'Website',
    summary:
      'A website for a seafront Greek restaurant in Limenas, Thassos, with menu, reviews, gallery, location and table booking over WhatsApp.',
    highlights: ['Menu and gallery', 'Booking through WhatsApp', 'Social links and map'],
    tech: ['Framer'],
    cover: 'karas',
    accent: '#2bb3e6',
    links: [{ label: 'karasrestaurant.store', href: 'https://karasrestaurant.store' }],
  },
];


export const categories: ('All' | Category)[] = ['All', 'Web app', 'Mobile app', 'Website', 'Automation', 'Platform'];
