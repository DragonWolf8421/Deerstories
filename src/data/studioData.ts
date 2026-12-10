export type ServiceCategoryId =
  | 'weddings'
  | 'betrothal'
  | 'wedding-eve'
  | 'baby-showers'
  | 'baby-shoots'
  | 'editorial';

export interface ServiceOffering {
  id: ServiceCategoryId;
  index: string;
  title: string;
  shortLabel: string;
  tagline: string;
  description: string;
  image: string;
  imageAlt: string;
  objectPosition?: string;
  coverageWindow: string;
  locationNote: string;
  deliverables: string[];
  styles: string[];
}

export interface GalleryItem {
  id: string;
  title: string;
  category: ServiceCategoryId;
  categoryLabel: string;
  location: string;
  year: string;
  storyLead: string;
  image: string;
  imageAlt: string;
  objectPosition?: string;
  spanClass: string;
  aspectClass: string;
  exif?: {
    camera?: string;
    lens?: string;
    exposure?: string;
    aperture?: string;
    shutter?: string;
    iso?: string;
  };
}

export interface CraftPillar {
  index: string;
  title: string;
  summary: string;
  detail: string;
}

export interface ClientTestimonial {
  quote: string;
  coupleOrClient: string;
  occasion: string;
  city: string;
  outcome: string;
}

export interface CollectionTier {
  id: string;
  name: string;
  subtitle: string;
  idealFor: string;
  kicker: string;
  duration: string;
  featured?: boolean;
  dashed?: boolean;
  includes: string[];
  outputs?: string[];
  complements?: string[];
  ctaLabel: string;
  defaultService: ServiceCategoryId | 'custom';
}

export const BRAND = {
  name: 'Deer Stories',
  handle: '@deerstories_',
  instagramUrl: 'https://www.instagram.com/deerstories_/',
  tagline: 'For the dearest stories',
  location: 'Kerala, India',
  logoSrc: '/assets/aistudio/Deer_wht-01_2b393d66.png',
  phones: [
    { display: '+91 88484 59319', raw: '918848459319', short: '8848459319' },
    { display: '+91 62825 68826', raw: '916282568826', short: '6282568826' },
  ],
  disciplines: ['Candid', 'Traditional', 'Cinematic'],
};

export const HERO_METRICS = [
  { value: '350+', label: 'Stories Framed', detail: 'Across all 14 districts of Kerala' },
  { value: '4K Cinema', label: 'Dual-Rig Film', detail: 'Color-graded narrative films & teasers' },
  { value: '48 Hours', label: 'First Preview', detail: 'Curated signature frames delivered fast' },
  { value: 'Full Suite', label: 'Every Milestone', detail: 'Weddings, betrothals, showers & shoots' },
];

export const SERVICES: ServiceOffering[] = [
  {
    id: 'weddings',
    index: '01',
    title: 'Weddings',
    shortLabel: 'Weddings',
    tagline: 'Sacred rituals, unguarded laughter, and heirloom cinema.',
    description:
      'From dawn temple muhurthams and church vows to heritage nalukettu courtyards and coastal destination celebrations, we document every glance, blessing, and tear without interrupting the natural flow of your day.',
    image: '/src/assets/images/kerala_wedding_hero_1796748334011.jpg',
    imageAlt: 'Kerala bride in ivory gold kasavu saree and groom laughing beneath carved wooden courtyard arches',
    objectPosition: 'center 20%',
    coverageWindow: 'Full-Day & Multi-Day Coverage',
    locationNote: 'Kochi · Trivandrum · Thrissur · Calicut · Destinations',
    deliverables: [
      'Candid & Traditional Stills Team',
      '4K Cinematic Wedding Film & 3-Min Teaser',
      'Signature Fine-Art Linen Heirloom Album',
      'Private High-Resolution Online Gallery',
    ],
    styles: ['Candid Documentary', 'Traditional Coverage', '4K Cinema'],
  },
  {
    id: 'betrothal',
    index: '02',
    title: 'Betrothal & Engagement',
    shortLabel: 'Betrothal',
    tagline: 'The quiet promise where two families become one.',
    description:
      'Intimate, light-filled storytelling crafted around your ring exchange, family blessings, and couple portraiture. We focus on subtle textures—handwoven silk, fresh jasmine, and genuine emotion shared between both families.',
    image: '/src/assets/images/betrothal_engagement_moment_1796748335526.jpg',
    imageAlt: 'South Indian couple exchanging diamond rings during an intimate candlelit Kerala betrothal ceremony',
    objectPosition: 'center 20%',
    coverageWindow: 'Half-Day & Full Ceremony',
    locationNote: 'Intimate Homes · Boutique Halls · Heritage Venues',
    deliverables: [
      'Candid Ring Exchange & Ritual Stills',
      'Dedicated 45-Minute Couple Editorial Session',
      '90-Second Vertical & Widescreen Highlight Reel',
      'Curated Print-Ready Online Collection',
    ],
    styles: ['Intimate Candid', 'Family Portraits', 'Highlight Film'],
  },
  {
    id: 'wedding-eve',
    index: '03',
    title: 'Wedding Eve',
    shortLabel: 'Wedding Eve',
    tagline: 'Madhuramveppu, Haldi, Mylanchi & candlelit celebration nights.',
    description:
      'Low-light atmospheric photography and kinetic cinema built for evening energy. We capture warm fairy-lit courtyards, live music, spontaneous dance floors, and cherished family toasts with rich film-grade color.',
    image: '/src/assets/images/wedding_eve_celebration_1796748337024.jpg',
    imageAlt: 'Kerala couple dancing joyfully under warm overhead fairy lights and brass oil lamps at their wedding eve',
    objectPosition: 'center 20%',
    coverageWindow: 'Twilight to Late Evening',
    locationNote: 'Courtyards · Backwater Resorts · Garden Venues',
    deliverables: [
      'Low-Light Prime Lens Candid Coverage',
      'Cinematic Rhythm Edit & Audio Soundbites',
      'Next-Morning Social Preview Set',
      'Traditional Family Group Documentation',
    ],
    styles: ['Atmospheric Low-Light', 'Kinetic Film', 'Candid'],
  },
  {
    id: 'baby-showers',
    index: '04',
    title: 'Baby Showers & Maternity',
    shortLabel: 'Baby Showers',
    tagline: 'Seemantham, Valaikappu & serene motherhood portraiture.',
    description:
      'Graceful, unhurried coverage honoring a new chapter. Whether it is a traditional Kerala seemantham surrounded by elders or a modern sunlit baby shower and outdoor maternity session, we preserve warmth with natural elegance.',
    image: '/src/assets/images/baby_shower_maternity_1796748334517.jpg',
    imageAlt: 'Radiant South Indian expectant mother in ivory kasavu saree on a sunlit Kerala heritage verandah for her baby shower',
    objectPosition: 'center 20%',
    coverageWindow: '2 to 5 Hours Relaxed Pacing',
    locationNote: 'Family Homes · Sunlit Verandahs · Nature Estates',
    deliverables: [
      'Guided Maternity & Couple Portraits',
      'Complete Seemantham & Shower Ritual Coverage',
      'Soft Organic Retouching & Film Color Grade',
      'Keepsake Hardcover Memory Book Option',
    ],
    styles: ['Natural Light', 'Editorial Maternity', 'Ritual Candid'],
  },
  {
    id: 'baby-shoots',
    index: '05',
    title: 'Baby Shoots & Milestones',
    shortLabel: 'Baby Shoots',
    tagline: 'Newborn tenderness, Choroonu, baptisms & first birthdays.',
    description:
      'Safe, calm, and baby-led sessions designed around natural window light and organic textures. From delicate newborn portraits and Choroonu ceremonies to joyful cake smashes and baptism celebrations.',
    image: '/src/assets/images/baby_shoot_portrait_1796748337499.jpg',
    imageAlt: 'Peaceful sleeping newborn wrapped in organic oatmeal knit inside a handcrafted woven rattan cradle in soft window light',
    objectPosition: 'center 45%',
    coverageWindow: 'Baby-Led 2–3 Hour Sessions',
    locationNote: 'In-Home Comfort · Natural Light Studio',
    deliverables: [
      'Organic Linen & Minimalist Heirloom Styling',
      'Parent & Sibling Intimate Family Frames',
      'Milestone Album & Fine-Art Archival Prints',
      'Gentle Temperature & Comfort-First Workflow',
    ],
    styles: ['Fine-Art Newborn', 'Minimalist Studio', 'Milestone Events'],
  },
  {
    id: 'editorial',
    index: '06',
    title: 'Model, Couple & Editorial Shoots',
    shortLabel: 'Shoots',
    tagline: 'Architectural fashion portraits, couture lookbooks & save-the-dates.',
    description:
      'Sculpted studio lighting and location direction for bridal couture campaigns, model portfolios, pre-wedding editorials, and post-wedding fashion stories across Kerala’s misty hills, beaches, and architectural spaces.',
    image: '/src/assets/images/editorial_model_shoot_1796748335134.jpg',
    imageAlt: 'High-fashion editorial portrait of a South Indian model in minimalist raw silk couture against a charcoal backdrop',
    objectPosition: 'center 18%',
    coverageWindow: 'Half-Day Studio or Location',
    locationNote: 'Studio · Fort Kochi · Munnar · Varkala',
    deliverables: [
      'Creative Direction & Lighting Moodboard',
      'High-Fashion Retouched Editorial Stills',
      'Cinematic Motion Lookbook / Save-the-Date Reel',
      'Commercial & Portfolio Usage Licensing',
    ],
    styles: ['Editorial Fashion', 'Pre-Wedding', 'Studio Chiaroscuro'],
  },
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'nalukettu-vows',
    title: 'Devika & Arjun — Heritage Courtyard Wedding',
    category: 'weddings',
    categoryLabel: 'Weddings',
    location: 'Fort Kochi, Kerala',
    year: '2026',
    storyLead:
      'Captured in late-afternoon monsoon-cleared gold beneath 140-year-old carved teak pillars, honoring classic Kerala kasavu craft with unscripted documentary intimacy.',
    image: '/src/assets/images/kerala_wedding_hero_1796748334011.jpg',
    imageAlt: 'Devika and Arjun sharing a candid laugh in a traditional Kerala nalukettu courtyard',
    objectPosition: 'center 20%',
    spanClass: 'lg:col-span-7',
    aspectClass: 'aspect-[4/3]',
    exif: {
      camera: 'Sony A1',
      lens: '35mm f/1.4 GM',
      aperture: 'f/2.0',
      shutter: '1/640s',
      iso: 'ISO 200',
    },
  },
  {
    id: 'couture-portrait',
    title: 'Meera Nair — Raw Silk Couture Editorial',
    category: 'editorial',
    categoryLabel: 'Editorial',
    location: 'Kochi Studio',
    year: '2026',
    storyLead:
      'A stark architectural lighting study pairing handloomed raw silk draping with sculpted temple gold against matte obsidian tones.',
    image: '/src/assets/images/editorial_model_shoot_1796748335134.jpg',
    imageAlt: 'Meera Nair in raw silk couture photographed with dramatic studio rim lighting',
    objectPosition: 'center 15%',
    spanClass: 'lg:col-span-5',
    aspectClass: 'aspect-[4/3] lg:aspect-auto lg:h-full',
    exif: {
      camera: 'Leica SL2-S',
      lens: '50mm Summilux',
      aperture: 'f/2.8',
      shutter: '1/250s',
      iso: 'ISO 100',
    },
  },
  {
    id: 'candlelit-betrothal',
    title: 'Ananya & Rohith — The Ring Exchange',
    category: 'betrothal',
    categoryLabel: 'Betrothal',
    location: 'Thrissur, Kerala',
    year: '2026',
    storyLead:
      'Warm brass nilavilakku glow and white orchid arrangements framed an unhurried morning betrothal surrounded by close family.',
    image: '/src/assets/images/betrothal_engagement_moment_1796748335526.jpg',
    imageAlt: 'Ananya and Rohith exchanging engagement rings during their Kerala betrothal ceremony',
    objectPosition: 'center 20%',
    spanClass: 'lg:col-span-4',
    aspectClass: 'aspect-[4/3]',
    exif: {
      camera: 'Sony A7R V',
      lens: '50mm f/1.2 GM',
      aperture: 'f/1.6',
      shutter: '1/320s',
      iso: 'ISO 400',
    },
  },
  {
    id: 'twilight-eve',
    title: 'Nikhila & Pranav — Twilight Madhuramveppu',
    category: 'wedding-eve',
    categoryLabel: 'Wedding Eve',
    location: 'Kumarakom Backwaters',
    year: '2026',
    storyLead:
      'Tungsten fairy lights reflected across wet stone pavers as both families gathered for music, blessings, and a spontaneous first dance.',
    image: '/src/assets/images/wedding_eve_celebration_1796748337024.jpg',
    imageAlt: 'Nikhila and Pranav dancing beneath fairy lights during their Kumarakom wedding eve',
    objectPosition: 'center 20%',
    spanClass: 'lg:col-span-4',
    aspectClass: 'aspect-[4/3]',
    exif: {
      camera: 'Sony FX3 / A1',
      lens: '35mm f/1.4 GM',
      aperture: 'f/1.4',
      shutter: '1/200s',
      iso: 'ISO 1600',
    },
  },
  {
    id: 'verandah-seemantham',
    title: 'Lakshmi — Sunlit Seemantham & Maternity',
    category: 'baby-showers',
    categoryLabel: 'Baby Showers',
    location: 'Trivandrum, Kerala',
    year: '2026',
    storyLead:
      'Billowing ivory linen, fresh mullapoo garlands, and quiet morning sun along a heritage verandah celebrating new life.',
    image: '/src/assets/images/baby_shower_maternity_1796748334517.jpg',
    imageAlt: 'Lakshmi smiling peacefully on a sunlit Kerala heritage verandah during her baby shower',
    objectPosition: 'center 20%',
    spanClass: 'lg:col-span-4',
    aspectClass: 'aspect-[4/3]',
    exif: {
      camera: 'Sony A1',
      lens: '50mm f/1.2 GM',
      aperture: 'f/1.8',
      shutter: '1/800s',
      iso: 'ISO 160',
    },
  },
  {
    id: 'newborn-heirloom',
    title: 'Baby Aarav — 14 Days Old',
    category: 'baby-shoots',
    categoryLabel: 'Baby Shoots',
    location: 'Calicut, Kerala',
    year: '2026',
    storyLead:
      'Minimalist, baby-led natural window portraiture using woven rattan and breathable organic cotton—zero harsh flashes, pure serenity.',
    image: '/src/assets/images/baby_shoot_portrait_1796748337499.jpg',
    imageAlt: 'Newborn baby Aarav sleeping peacefully in a woven rattan cradle by soft morning window light',
    objectPosition: 'center 45%',
    spanClass: 'lg:col-span-12',
    aspectClass: 'aspect-[16/9] lg:aspect-[21/9]',
    exif: {
      camera: 'Sony A7R V',
      lens: '85mm f/1.4 GM',
      aperture: 'f/2.2',
      shutter: '1/250s',
      iso: 'ISO 320',
    },
  },
];

export const CRAFT_PILLARS: CraftPillar[] = [
  {
    index: '01',
    title: 'Candid',
    summary: 'Unscripted human emotion preserved as it unfolds.',
    detail:
      'We blend quietly into the celebration, anticipating stolen glances, grandparents’ blessings, and spontaneous bursts of laughter without staging awkward poses.',
  },
  {
    index: '02',
    title: 'Traditional',
    summary: 'Every ritual, elder, and family portrait honored with care.',
    detail:
      'From auspicious muhurtham seconds to complete multi-generational family groups, our dedicated traditional crew ensures no cherished guest or custom is ever missed.',
  },
  {
    index: '03',
    title: 'Cinematic',
    summary: '4K narrative filmmaking graded with timeless restraint.',
    detail:
      'Recorded with dual cinema rigs, ambient vows, and bespoke sound design—crafting intimate wedding teasers and full-length films that feel like genuine cinema.',
  },
];

export const CLIENT_TESTIMONIALS: ClientTestimonial[] = [
  {
    quote:
      'Before booking Deer Stories, we worried our two-day Kochi wedding would feel staged for cameras. Instead, the team moved invisibly through both our betrothal and muhurtham—delivering 48-hour previews that had our entire family in tears.',
    coupleOrClient: 'Devika & Arjun Menon',
    occasion: 'Betrothal & Heritage Wedding',
    city: 'Kochi',
    outcome: 'Full 2-day candid, traditional & 4K cinema film delivered in 3 weeks',
  },
  {
    quote:
      'We wanted our daughter’s seemantham and newborn shoot to feel timeless rather than overly propped. Deer Stories used natural morning verandah light and captured portraits we framed immediately in our living room.',
    coupleOrClient: 'Lakshmi & Vivek Nair',
    occasion: 'Baby Shower & Newborn Shoot',
    city: 'Trivandrum',
    outcome: '180+ edited heirloom frames & custom linen keepsake album',
  },
  {
    quote:
      'Our Kumarakom wedding eve went past midnight under dim fairy lights, and other studios warned us low-light footage would look grainy. Deer Stories turned the night into our favorite visual chapter of the entire wedding.',
    coupleOrClient: 'Nikhila & Pranav Varma',
    occasion: 'Wedding Eve & Reception Cinema',
    city: 'Kumarakom',
    outcome: 'Low-light 4K teaser & 240 atmospheric evening candid photographs',
  },
];

export const COLLECTIONS: CollectionTier[] = [
  {
    id: 'double-side-package',
    name: 'Double Side Package',
    subtitle: 'Complete Bride & Groom Side Coverage',
    idealFor: 'Both families documented together across every ceremony, output, and keepsake.',
    kicker: 'Most Requested',
    duration: 'Bride & Groom Sides',
    featured: true,
    defaultService: 'weddings',
    ctaLabel: 'Request Double Side Package',
    includes: [
      'Save the Date (Photo & Video)',
      'Madhuram Vepp — Bride & Groom Sides (Photo & Video)',
      'Engagement — Bride & Groom Sides (Photo & Video)',
      'Wedding Day — Bride & Groom Sides (Photo & Video)',
    ],
    outputs: [
      '70-leaf matte/glossy creative design album',
      '4K highlights video & full-length high-quality video',
      '3 reels, graded photos & all soft copies',
    ],
    complements: [
      '2 mini albums',
      '4 photo frames',
      '2 calendars',
      'Photo-printed box',
      '2 printed cups',
    ],
  },
  {
    id: 'single-side-wedding',
    name: 'Single Side Wedding',
    subtitle: 'Bride or Groom Side · Full Celebration',
    idealFor: 'Complete photo and 4K cinema storytelling dedicated to either the Bride or Groom side.',
    kicker: 'Bride or Groom Side',
    duration: 'Single Side Coverage',
    defaultService: 'weddings',
    ctaLabel: 'Request Single Side Wedding',
    includes: [
      'Save the Date (Photo & 4K Video)',
      'Eve / Madhuram Vepp & Engagement Coverage',
      'Wedding Day Photo & 4K Cinema Coverage',
      'Custom Creative Design Album',
      'Highlights Film, Full-Length Video, Reels & Graded Soft Copies',
    ],
  },
  {
    id: 'intimate-milestones',
    name: 'Intimate Milestones',
    subtitle: 'Betrothal · Baby Showers · Baby Shoots · Editorial',
    idealFor: 'Unhurried half-day sessions crafted around quiet family rituals and portraits.',
    kicker: 'Half-Day Coverage',
    duration: 'Half-Day Session',
    defaultService: 'betrothal',
    ctaLabel: 'Request Intimate Milestones',
    includes: [
      'Half-Day Coverage for Betrothal, Baby Showers, Baby Shoots & Editorials',
      'Graded High-Resolution Stills Gallery',
      '48-Hour First Preview Delivery',
      'Cinematic Highlight Reel Option',
      'Optional Handcrafted Keepsake Album',
    ],
  },
  {
    id: 'heirloom-suite',
    name: 'Heirloom Cinema Suite',
    subtitle: 'Multi-Day Destination & Heritage Celebrations',
    idealFor: 'Full-scale cinema production and archival monographs across Kerala and destination venues.',
    kicker: 'Full Concierge',
    duration: 'Multi-Day Coverage',
    defaultService: 'wedding-eve',
    ctaLabel: 'Request Heirloom Suite',
    includes: [
      'Senior Creative Direction & Dedicated Multi-Camera Crew',
      'Drone Aerials & Multi-Track Ceremony Audio Mastering',
      'Flagship Lay-Flat Linen Monograph',
      '2 Parent Albums & Destination Story Film',
      'Priority Express Preview & Lifetime Cloud Vault',
    ],
  },
  {
    id: 'bespoke-custom',
    name: 'Bespoke / Custom Collection',
    subtitle: 'Crafted Around Your Exact Celebration',
    idealFor:
      'Build a custom combination of events, coverage days, cinema rigs, albums, and keepsakes tailored entirely around your wishes.',
    kicker: 'Tailored to Your Wishes',
    duration: 'Flexible Scope',
    dashed: true,
    defaultService: 'custom',
    ctaLabel: 'Customize Your Package',
    includes: [
      'Choose Any Mix of Events & Coverage Days',
      'Tailored Candid, Traditional & Cinema Crew Size',
      'Custom Album Formats, Reels & Keepsake Add-Ons',
      'Personalized Timeline & Venue Planning Support',
    ],
  },
];
