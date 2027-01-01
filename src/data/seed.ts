import type {
  NetworkContact,
  PricingTier,
  ProjectItem,
  SiteSettings,
  StudioRole,
  TestimonialItem,
  VideoItem,
} from '../types';

export const DISCORD_HANDLE = 'dev.akshat';
export const YOUTUBE_HANDLE = '@RealAkshatrbx';
export const YOUTUBE_CHANNEL_URL = 'https://www.youtube.com/@RealAkshatrbx';
export const YOUTUBE_CHANNEL_ID = 'UCpu5e64Qrx1XB77Sh_mMCLw';

export const CURRENT_ROLES: StudioRole[] = [
  {
    id: 'role-growth-acquisitions',
    organization: 'Growth Acquisitions',
    role: 'HR & Animator',
    url: 'https://growthacq.pages.dev/',
    description:
      'People operations and character animation at a Roblox game portfolio studio spanning 21 titles.',
    statusLabel: 'Current',
  },
  {
    id: 'role-willzic-productions',
    organization: 'Willzic Productions',
    role: 'Acquisition Officer',
    url: 'https://willzic.productions/',
    description:
      'Acquisitions and studio partnerships across live ops, analytics, thumbnails, and QA testing for Roblox games.',
    statusLabel: 'Current',
  },
];

export const DEFAULT_SETTINGS: SiteSettings = {
  discordWebhookUrl: '',
  availability: 'open',
};

/**
 * Live public showcase videos synced from Akshat's YouTube channel (@RealAkshatrbx).
 * Additional YouTube, Streamable, Google Drive, Veed, or X links can be managed in #/admin.
 */
export const DEFAULT_VIDEOS: VideoItem[] = [
  {
    id: 'yt-dzMMJzkUZ20',
    title: 'Fighting',
    platform: 'YouTube',
    url: 'https://www.youtube.com/watch?v=dzMMJzkUZ20',
    category: 'Combat',
    description:
      'Combat choreography and impact timing showcase from @RealAkshatrbx.',
    featured: true,
    createdAt: '2027-01-01T05:06:43.000Z',
  },
  {
    id: 'yt-gw47ttaR0_A',
    title: 'Kicks',
    platform: 'YouTube',
    url: 'https://www.youtube.com/watch?v=gw47ttaR0_A',
    category: 'Combat',
    description:
      'Kick combo animation clip focusing on anticipation, follow-through, and clean silhouettes.',
    featured: false,
    createdAt: '2027-01-01T05:08:06.000Z',
  },
  {
    id: 'yt-rZFKvQdJh6s',
    title: 'Animation',
    platform: 'YouTube',
    url: 'https://www.youtube.com/watch?v=rZFKvQdJh6s',
    category: 'Showreel',
    description:
      'Character animation sample showcasing smooth posing and responsive motion.',
    featured: false,
    createdAt: '2027-01-01T05:04:36.000Z',
  },
  {
    id: 'yt-_OATuO62l8U',
    title: 'Running',
    platform: 'YouTube',
    url: 'https://www.youtube.com/watch?v=_OATuO62l8U',
    category: 'Movement',
    description:
      'Locomotion run cycle built for clean, readable in-game Roblox movement.',
    featured: false,
    createdAt: '2027-01-01T05:02:39.000Z',
  },
  {
    id: 'yt-wBIJiUIokzU',
    title: 'Dance',
    platform: 'YouTube',
    url: 'https://www.youtube.com/watch?v=wBIJiUIokzU',
    category: 'Movement',
    description:
      'Emote and dance animation loop with snappy rhythm and full-body weight.',
    featured: false,
    createdAt: '2027-01-01T05:05:52.000Z',
  },
  {
    id: 'yt-D4tK2gX5yeo',
    title: 'UI Animation and UI',
    platform: 'YouTube',
    url: 'https://www.youtube.com/watch?v=D4tK2gX5yeo',
    category: 'UI',
    description:
      'Interface layout and motion polish combining technical UI scripting with clean animation.',
    featured: false,
    createdAt: '2027-01-01T05:09:51.000Z',
  },
  {
    id: 'yt-YHjJDOD3IsY',
    title: 'Practices',
    platform: 'YouTube',
    url: 'https://www.youtube.com/watch?v=YHjJDOD3IsY',
    category: 'R6',
    description:
      'Character motion practice reel exploring timing, spacing, and rig control.',
    featured: false,
    createdAt: '2027-01-01T05:08:43.000Z',
  },
  {
    id: 'yt-v1J2BM1nTc8',
    title: 'VFX and Animation (Past Sample)',
    platform: 'YouTube',
    url: 'https://www.youtube.com/watch?v=v1J2BM1nTc8',
    category: 'Cutscene',
    description:
      'Past combined clip. Currently focused on Animation & Technical Dev only (no longer taking VFX commissions).',
    featured: false,
    createdAt: '2027-01-01T05:10:44.000Z',
  },
];

function robloxSearchUrl(query: string): string {
  return `https://www.roblox.com/discover/?Keyword=${encodeURIComponent(query)}`;
}

export const PROJECTS: ProjectItem[] = [
  // Lead / Featured Animation Project
  {
    id: 'the-untitled-infection',
    name: 'The-Untitled Infection',
    role: 'Character Animator & Designer',
    category: 'Animation',
    visits: 30_716_098,
    visitsFormatted: '30,716,098',
    description: 'Created animations for all characters and designed the characters.',
    note: 'First game worked on',
    robloxUrl: robloxSearchUrl('The Untitled Infection'),
    isFeatured: true,
  },

  // Engineering & Scale Credits
  {
    id: 'ink-game',
    name: 'Ink-Game',
    role: 'Tester & Wiki Editor',
    category: 'Engineering',
    visits: 3_257_787_732,
    visitsFormatted: '3,257,787,732',
    description: 'Supported QA testing cycles and maintained structured community wiki documentation at massive player scale.',
    robloxUrl: robloxSearchUrl('Ink Game'),
  },
  {
    id: 'emergency-hamburg',
    name: 'Emergency-Hamburg',
    role: 'Wiki Editor & Tester',
    category: 'Engineering',
    visits: 1_389_102_694,
    visitsFormatted: '1,389,102,694',
    description: 'QA testing and documentation across a flagship open-world roleplay title.',
    note: 'Most popular project worked on',
    robloxUrl: robloxSearchUrl('Emergency Hamburg'),
  },
  {
    id: 'dig-to-earths-core',
    name: "Dig to Earth's Core",
    role: 'Game Engineer',
    category: 'Engineering',
    visits: 339_478_392,
    visitsFormatted: '339,478,392',
    description: 'Engineered core gameplay systems and technical features supporting high-concurrency sessions.',
    robloxUrl: robloxSearchUrl("Dig to Earth's Core"),
  },
  {
    id: 'formula-apex-racing',
    name: 'Formula-Apex-Racing',
    role: 'Loading Area & Programming',
    category: 'Engineering',
    visits: 158_422_650,
    visitsFormatted: '158,422,650',
    description: 'Built the loading area flow and supporting gameplay programming.',
    robloxUrl: robloxSearchUrl('Formula Apex Racing'),
  },
  {
    id: 'eurotunnel-border-roleplay',
    name: 'Eurotunnel-Border-Roleplay',
    role: 'Lead Programmer',
    category: 'Engineering',
    visits: 45_523_919,
    visitsFormatted: '45,523,919',
    description: 'Led programming architecture, core roleplay systems, and ongoing technical stability.',
    robloxUrl: robloxSearchUrl('Eurotunnel Border Roleplay'),
  },
  {
    id: 'rblx-exchange',
    name: 'RBLX Exchange',
    role: 'Programmer',
    category: 'Engineering',
    visits: 3_903_447,
    visitsFormatted: '3,903,447',
    description: 'Implemented core gameplay and UI scripting.',
    robloxUrl: robloxSearchUrl('RBLX Exchange'),
  },
  {
    id: 'naruto-outfits',
    name: 'Naruto-Outfits',
    role: 'Programmer',
    category: 'Engineering',
    visits: 966_868,
    visitsFormatted: '966,868',
    description: 'Made every avatar clickable with clean interactive inspection.',
    robloxUrl: robloxSearchUrl('Naruto Outfits'),
  },
  {
    id: 'dark-outfit-ideas',
    name: 'Dark-Outfit-Ideas',
    role: 'Programmer',
    category: 'Engineering',
    visits: 724_192,
    visitsFormatted: '724,192',
    description: 'Made every avatar clickable with responsive character preview logic.',
    robloxUrl: robloxSearchUrl('Dark Outfit Ideas'),
  },

  // Past Credits (VFX & Sold Community Project)
  {
    id: 'jujutsu-infinite',
    name: 'Jujutsu Infinite',
    role: 'Past Credit: VFX Work',
    category: 'Past Credits',
    visits: 716_871_812,
    visitsFormatted: '716,871,812',
    description: 'Worked on VFX work (past project).',
    note: 'Past credit — no longer taking VFX work',
    robloxUrl: robloxSearchUrl('Jujutsu Infinite'),
    isPastVfx: true,
  },
  {
    id: 'midnight-chasers',
    name: 'Midnight-Chasers-Highway-Racing',
    role: 'Past Credit: Environment VFX',
    category: 'Past Credits',
    visits: 297_241_385,
    visitsFormatted: '297,241,385',
    description: 'Made environment VFX for a night scene (past project).',
    note: 'Past credit — no longer taking VFX work',
    robloxUrl: robloxSearchUrl('Midnight Chasers Highway Racing'),
    isPastVfx: true,
  },
  {
    id: 'ninja-battlegrounds',
    name: 'Ninja Battlegrounds',
    role: 'Past Credit: Lead VFX & Programmer',
    category: 'Past Credits',
    visits: 98_784_605,
    visitsFormatted: '98,784,605',
    description: 'Lead VFX & Programmer (past project).',
    note: 'Past credit — no longer taking VFX work',
    robloxUrl: robloxSearchUrl('Ninja Battlegrounds'),
    isPastVfx: true,
  },
  {
    id: 'wingyblox-corporation',
    name: 'WingyBlox Corporation',
    role: 'Community',
    category: 'Past Credits',
    visits: null,
    visitsFormatted: 'Private',
    description: 'Community project involvement prior to ownership transfer.',
    note: 'Game sold to a new owner and made private.',
    robloxUrl: null,
    isPrivateSold: true,
  },
];

export const PRICING_TIERS: PricingTier[] = [
  {
    id: 'starter',
    name: 'Starter',
    revShare: '2%',
    subtitle: 'rev share',
    features: [
      'Basic programming support',
      'Bug fixes & patches',
      'Minor feature updates',
    ],
    contractNote: 'Includes contract terms',
  },
  {
    id: 'growth',
    name: 'Growth',
    revShare: '3%',
    subtitle: 'rev share',
    features: [
      'Programming & scripts',
      'Custom character animations',
      'Testing & QA',
      'Ongoing maintenance',
    ],
    contractNote: 'Includes contract terms',
  },
  {
    id: 'pro',
    name: 'Pro',
    revShare: '4%',
    subtitle: 'rev share',
    bestFit: true,
    features: [
      'Lead programming',
      'Advanced animation packs',
      'Wiki editing & docs',
      'Character design',
      'Feature development',
    ],
    contractNote: 'Includes contract terms',
  },
  {
    id: 'full-partner',
    name: 'Full Partner',
    revShare: '5%',
    subtitle: 'rev share',
    features: [
      'Comprehensive development',
      'Full animation pipeline & rigs',
      'Wiki management',
      'Testing & balancing',
      'Character design',
      'Full feature roadmap',
    ],
    contractNote: 'Includes contract terms',
  },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 't-r4yzo',
    quote:
      "The tutorial was completed within the 2-day deadline, great work! I'll be contacting him for more projects.",
    author: '_r4yzo',
  },
  {
    id: 't-26kviibezzz',
    quote: 'Thank you for creating a custom building system for us.',
    author: '26kviibezzz',
  },
  {
    id: 't-righthamster',
    quote: 'Appreciated your work.',
    author: 'RightHamster',
  },
  {
    id: 't-arian',
    quote:
      'Thank you for protecting against this bug and helping to fix it without any extra charges.',
    author: '𝓐𝓻𝓲𝓪𝓷',
  },
];

export const NETWORK_CONTACTS: NetworkContact[] = [
  { id: 'n-pizza', name: 'Pizza', role: 'Manager', org: 'Fixitup' },
  { id: 'n-crit', name: 'Crit_Magico', role: 'Ex Manager', org: 'Sailor Piece' },
  { id: 'n-sketork', name: 'sketork', role: 'CEO', org: 'Storky' },
  { id: 'n-buubleszs', name: 'buubleszs', role: 'Head of Dev', org: 'Stroky' },
  { id: 'n-olix', name: 'Olix', role: 'Owner', org: 'Animal Sim (in dev)' },
  { id: 'n-shadow', name: 'Shadow', role: 'Homies' },
];

export const COMMISSION_PROJECT_TYPES = [
  'Short-Term Animation Commission [Robux]',
  'Full Animation Pack [R6/R15]',
  'Long-Term Rev-Share — Starter (2%)',
  'Long-Term Rev-Share — Growth (3%)',
  'Long-Term Rev-Share — Pro (4%)',
  'Long-Term Rev-Share — Full Partner (5%)',
] as const;

export const TOTAL_VISITS_SUM = PROJECTS.reduce((acc, p) => acc + (p.visits ?? 0), 0);
