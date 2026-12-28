/**
 * Core brand identity and permanent color palette constants.
 * Only user-provided information is defined here.
 */
export const BRAND_IDENTITY = {
  name: 'Hari Prasad',
  identity: 'ENGINEER IN THE MAKING.',
  subtitle: 'Aspiring Software Engineer | AI & Emerging Technologies.',
  tagline: 'DREAM. DESIGN. DEVELOP. REPEAT.',
  statement:
    'A curious engineering student passionate about software development, artificial intelligence and turning ambitious ideas into meaningful digital experiences.',
};

export const ENTRANCE_COPY = {
  name: 'HARI PRASAD',
  identity: 'ENGINEER IN THE MAKING.',
  tagline: 'DREAM. DESIGN. DEVELOP. REPEAT.',
  quote: 'Every great journey begins with curiosity.',
  enterLabel: 'Enter',
  openingLabel: 'Opening',
  loadingLabel: 'Initializing environment',
};

export const PORTAL_COPY = {
  name: 'HARI PRASAD',
  subtitle: 'WELCOME TO MY WORLD OF AI & INNOVATION.',
  quote:
    'A world where curiosity meets code, ideas become intelligence, and imagination becomes reality.',
  ctaLabel: 'ENTER MY WORLD',
  enteringLabel: 'ENTERING...',
  loadingLabel: 'Initializing AI Portal',
};

export const MONOLITH_COPY = {
  name: 'HARI PRASAD',
  subtitle: 'WELCOME TO MY WORLD OF AI & INNOVATION.',
  quote:
    'A world where curiosity meets code, ideas become intelligence, and imagination becomes reality.',
  ctaLabel: 'ENTER MY WORLD',
  enteringLabel: 'ENTERING...',
  loadingLabel: 'Awakening the Monolith',
};

export const BRAND_COLORS = {
  deepBlack: '#090909',
  crimsonRed: '#B5121B',
  electricRed: '#E32636',
  offWhite: '#F5F5F5',
  charcoal: '#242424',
};

export const COLOR_TOKENS = [
  {
    name: 'Deep Black',
    token: '--color-deep-black',
    hex: BRAND_COLORS.deepBlack,
    role: 'Primary canvas & void background',
  },
  {
    name: 'Crimson Red',
    token: '--color-crimson-red',
    hex: BRAND_COLORS.crimsonRed,
    role: 'Primary action surface, accents & edge lighting',
  },
  {
    name: 'Electric Red',
    token: '--color-electric-red',
    hex: BRAND_COLORS.electricRed,
    role: 'Interactive highlights, focus states & key emphasis',
  },
  {
    name: 'Off White',
    token: '--color-off-white',
    hex: BRAND_COLORS.offWhite,
    role: 'Primary editorial typography & high-contrast ink',
  },
  {
    name: 'Charcoal',
    token: '--color-charcoal',
    hex: BRAND_COLORS.charcoal,
    role: 'Elevated surfaces, subtle structural layers & tracks',
  },
];
