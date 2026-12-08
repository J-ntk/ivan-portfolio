export type Category = 'Web app' | 'Mobile app' | 'Website' | 'Automation' | 'Platform';

export type CoverKind =
  | 'anima'
  | 'daska'
  | 'clipforge'
  | 'easyway'
  | 'msgr'
  | 'dj'
  | 'karas'
  | 'hadan'
  | 'jnt'
  | 'calc';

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
    tech: ['React Native', '3D', 'AI', 'iOS and Android'],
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
    links: [{ label: 'Source on GitHub', href: 'https://github.com/J-ntk/daska-app' }],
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
    image: '/projects/msgr.jpg',
    links: [{ label: 'mystudygr.com', href: 'https://mystudygr.com' }],
  },
  {
    slug: 'dj-dordje',
    name: 'DJ Dordje',
    year: '2026',
    category: 'Website',
    summary:
      'A one-page site for a DJ and live vocalist in Athens with two sides: an elegant wedding theme and a dark club theme, picked by the visitor on arrival.',
    highlights: [
      'Two complete themes on one page',
      'Video hero and a tracklist-style price list',
      'Booking form and redirects from the old site',
    ],
    tech: ['HTML', 'CSS', 'JavaScript', 'Video'],
    cover: 'dj',
    accent: '#ff4a3d',
    image: '/projects/dj-dordje.jpg',
    links: [{ label: 'djdordje.com', href: 'https://djdordje.com' }],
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
  {
    slug: 'hadan',
    name: 'HADAN',
    year: '2025',
    category: 'Website',
    summary:
      'A launch store for a streetwear brand, built around a countdown to the next drop, product promotions and a newsletter signup.',
    highlights: ['Drop countdown', 'Product promotions', 'Newsletter signup'],
    tech: ['Framer', 'E-commerce'],
    cover: 'hadan',
    accent: '#f2f2f2',
    links: [{ label: 'hadan.store', href: 'https://hadan.store' }],
  },
  {
    slug: 'jnt',
    name: 'JNT Web Solutions',
    year: '2025',
    category: 'Website',
    summary:
      'The site for JNT, my web studio: websites, e-commerce, e-portfolios and landing pages for small businesses and freelancers.',
    highlights: ['Services and portfolio', 'Live chat widget', 'Links to client work'],
    tech: ['Framer'],
    cover: 'jnt',
    accent: '#3d7bff',
    links: [{ label: 'johnsnetwork.site', href: 'https://johnsnetwork.site' }],
  },
  {
    slug: 'smart-calculator',
    name: 'Smart Calculator',
    year: '2026',
    category: 'Automation',
    summary: 'A command-line calculator in Python with powers, roots, error handling and a saved history.',
    highlights: ['Modular structure', 'Calculation history'],
    tech: ['Python'],
    cover: 'calc',
    accent: '#f5c542',
    links: [{ label: 'Source on GitHub', href: 'https://github.com/J-ntk/Smart_Calculator' }],
  },
];

export const moreSites = [
  { name: 'KP Accounting Solutions', href: 'https://kpaccountingsolutionis.framer.website' },
  { name: 'Konstantinos Polimeros', href: 'https://konstantinospolimeros.framer.website' },
  { name: 'GP Portfolio', href: 'https://gpportofolio.framer.website' },
];

export const categories: ('All' | Category)[] = ['All', 'Web app', 'Mobile app', 'Website', 'Automation', 'Platform'];
