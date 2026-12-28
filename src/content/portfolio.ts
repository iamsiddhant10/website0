export type PhotoCategory =
  | 'all'
  | 'portraits'
  | 'nature'
  | 'architecture'
  | 'creative';

export type DesignCategory =
  | 'all'
  | 'branding-logos'
  | 'creative-experiments'
  | 'graphic-design'
  | 'posters-flyers'
  | 'social-media';

export interface GalleryPhoto {
  id: string;
  title: string;
  category: Exclude<PhotoCategory, 'all'>;
  categoryLabel: string;
  year: string;
  location: string;
  caption: string;
  orientation: 'landscape' | 'portrait';
  webpSrc: string;
  lightboxWebpSrc: string;
  originalSrc: string;
  alt: string;
  featured?: boolean;
}

export interface DesignProject {
  id: string;
  title: string;
  category: Exclude<DesignCategory, 'all'>;
  categoryLabel: string;
  year: string;
  location: string;
  description: string;
  tools: string[];
  kind: 'sc-monochrome' | 'image';
  webpSrc?: string;
  lightboxWebpSrc?: string;
  originalSrc?: string;
  alt: string;
}

export const PROFILE = {
  fullName: 'Siddhant Chaudhary',
  professions: [
    'Graphic Designer',
    'Photographer',
    'Visual Storyteller',
    'Football Operations Aspirant',
  ],
  heroHeadlineLine1: 'DESIGNING FORM.',
  heroHeadlineLine2: 'CAPTURING LIGHT.',
  heroIntro:
    'Visual designer and photographer from Kathmandu, Nepal — crafting quiet, high-contrast visual work and building toward a non-playing career in football.',
  location: 'Kathmandu, Nepal',
  email: 'siddhantschaudhary10@gmail.com',
  phone: '9861636342',
  phoneHref: 'tel:+9779861636342',
  cvPdfPath: '/assets/aistudio/CV_S_6ac68239.pdf',
  portrait: {
    dpWebp: '/assets/optimized/portrait-dp.webp',
    lgWebp: '/assets/optimized/portrait-lg.webp',
    original: '/assets/aistudio/IMG_2570_7f16d94c.jpg',
    alt: 'Portrait of Siddhant Chaudhary wearing sunglasses and a dark t-shirt against an open sky',
  },
  aboutIntro:
    'I am Siddhant Chaudhary, a student and creative visual maker based in Kathmandu, Nepal. Having completed Higher Secondary Education (+2) in Management with Computer Science at Gyanodaya Secondary School, I combine visual storytelling, graphic design, and structured management skills.',
  aboutBackground:
    'Alongside graphic design and documentary-style photography, my long-term ambition is to contribute in a non-playing role in football — spanning operations, digital media, team communications, and matchday visuals.',
  designPhilosophy:
    'Luxury lies in restraint. Removing clutter leaves typography, proportion, shadow, and authentic light to speak directly.',
  socials: [
    {
      name: 'Instagram',
      handle: '@siddhantchaudhary10',
      url: 'https://www.instagram.com/siddhantchaudhary10/',
    },
    {
      name: 'Facebook',
      handle: 'siddhant.chaudhary.A10',
      url: 'https://www.facebook.com/siddhant.chaudhary.A10',
    },
  ],
} as const;

export const KEY_HIGHLIGHTS = [
  { numeric: 3.53, decimals: 2, label: 'NEB +2 GPA', detail: 'Management & CS · 2026' },
  { numeric: 3.75, decimals: 2, label: 'SEE GPA', detail: 'Gyanodaya School · 2024' },
  { numeric: 6.0, decimals: 1, label: 'IELTS Band', detail: 'Overall Score · 2026' },
  { numeric: 9, decimals: 0, pad: 2, label: 'Original Frames', detail: 'Real Nepal Archive' },
] as const;

export const SKILL_CATEGORIES = [
  {
    category: 'Design & Typography',
    items: [
      {
        id: 'canva',
        title: 'Canva',
        description: 'Editorial posters, social graphics, clean visual layouts, and presentation decks.',
      },
      {
        id: 'typography',
        title: 'Typography',
        description: 'Bold headline hierarchy, spatial rhythm, and minimal black-and-white contrast.',
      },
      {
        id: 'layout',
        title: 'Layout Design',
        description: 'Asymmetric grids, generous negative space, and responsive composition.',
      },
    ],
  },
  {
    category: 'Photography & Media',
    items: [
      {
        id: 'photography',
        title: 'Photography',
        description: 'Camera handling, natural light framing, and documentary-style composition.',
      },
      {
        id: 'photo-editing',
        title: 'Photo Editing',
        description: 'Monochrome toning, highlight control, silhouette framing, and crisp finishing.',
      },
      {
        id: 'storytelling',
        title: 'Visual Storytelling',
        description: 'Building atmosphere and narrative clarity through shadow, geometry, and light.',
      },
      {
        id: 'video',
        title: 'Basic Video Editing',
        description: 'Clean cuts, steady pacing, and rhythmic visual edits for digital channels.',
      },
    ],
  },
  {
    category: 'Digital & Operations',
    items: [
      {
        id: 'social',
        title: 'Social Media Management',
        description: 'Maintaining cohesive visual feeds, scheduling posts, and clear digital messaging.',
      },
      {
        id: 'ai',
        title: 'AI Prompt Engineering',
        description: 'Certified structured prompting, document drafting, and factual output review.',
      },
      {
        id: 'office',
        title: 'MS Office Suite',
        description: 'Structured spreadsheets in Excel, documentation in Word, and PowerPoint briefs.',
      },
    ],
  },
  {
    category: 'Strengths & Languages',
    items: [
      {
        id: 'collaboration',
        title: 'Teamwork & Communication',
        description: 'Clear coordination, adaptability, time management, and practical problem-solving.',
      },
      {
        id: 'languages',
        title: 'Trilingual Fluency',
        description: 'Bhojpuri (Native), Nepali (Fluent), and English (IELTS Band 6.0, 2026).',
      },
    ],
  },
] as const;

export const EXPERIENCE_TIMELINE = [
  {
    period: 'Next Chapter',
    title: 'Non-Playing Role in Football',
    organization: 'Career Direction · Operations, Media & Management',
    type: 'Career Goal',
    details: [
      'Directing Management & Computer Science training, visual communications, and organizational discipline toward off-pitch football roles.',
    ],
  },
  {
    period: '17 November 2026',
    title: 'Mastering AI with Effective Prompt Engineering',
    organization: 'National Academy of Vocational Training (NAVT), Government of Nepal',
    type: 'Certification',
    details: [
      'Completed formal vocational training in structured prompt writing, document drafting, and verifying AI outputs for accuracy.',
    ],
  },
  {
    period: '2024 – 2026',
    title: 'Higher Secondary Education (+2), Management with Computer Science',
    organization: 'Gyanodaya Secondary School, Bafal, Nepal · NEB GPA: 3.53',
    type: 'Education',
    details: [
      'Focused on Accountancy, Economics, and Computer Science.',
    ],
  },
  {
    period: '1 September 2025',
    title: 'Photojournalism Workshop: Capturing Truth (Participant)',
    organization: 'Central Department of Journalism and Mass Communication, Balkhu, Kathmandu',
    type: 'Workshop',
    details: [
      'Trained in camera operation, natural lighting, and composing honest documentary photographs.',
    ],
  },
  {
    period: '2024',
    title: 'School Leaving Certificate (SEE)',
    organization: 'Gyanodaya Secondary School, Bafal, Nepal · GPA: 3.75',
    type: 'Education',
    details: [
      'Completed secondary education with a strong academic and technical foundation.',
    ],
  },
] as const;

export const PHOTO_FILTERS: { id: PhotoCategory; label: string }[] = [
  { id: 'all', label: 'All Work' },
  { id: 'nature', label: 'Nature' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'portraits', label: 'Portraits' },
  { id: 'creative', label: 'Creative' },
];

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'himalayan-sunrise',
    title: 'First Light on the Ridge',
    category: 'nature',
    categoryLabel: 'Nature',
    year: '2024',
    location: 'Hilltop Overlook, Nepal',
    caption:
      'Crimson dawn emerging above layered blue Himalayan ridges while silhouetted onlookers watch from the crest.',
    orientation: 'landscape',
    webpSrc: '/assets/optimized/sunrise-md.webp',
    lightboxWebpSrc: '/assets/optimized/sunrise-lg.webp',
    originalSrc: '/assets/aistudio/IMG20240118070248_10557ad3.jpg',
    alt: 'Silhouetted onlookers watching a glowing red sunrise over misty mountain ridges in Nepal',
    featured: true,
  },
  {
    id: 'kathmandu-pagoda',
    title: 'Layered Timber & Red Fringe',
    category: 'architecture',
    categoryLabel: 'Architecture',
    year: '2025',
    location: 'Kathmandu Valley, Nepal',
    caption:
      'Multi-tiered Newari pagoda roofline lined with perched pigeons and crimson eaves trim against a quiet sky.',
    orientation: 'portrait',
    webpSrc: '/assets/optimized/pagoda-md.webp',
    lightboxWebpSrc: '/assets/optimized/pagoda-md.webp',
    originalSrc: '/assets/aistudio/IMG20250426150149-01_da5c8926.jpeg',
    alt: 'Traditional tiered Nepali pagoda temple with wooden balconies and crimson eaves trim',
  },
  {
    id: 'evening-ride',
    title: 'Two Riders, One Horizon',
    category: 'creative',
    categoryLabel: 'Creative',
    year: '2024',
    location: 'Pine Ridge, Nepal',
    caption:
      'High-contrast silhouette of two riders pausing between pine trees and towering backlit clouds.',
    orientation: 'landscape',
    webpSrc: '/assets/optimized/riders-md.webp',
    lightboxWebpSrc: '/assets/optimized/riders-md.webp',
    originalSrc: '/assets/aistudio/edit_d64f69c7.jpeg',
    alt: 'High-contrast silhouette of two riders on a motorcycle framed by pine trees and bright clouds',
  },
  {
    id: 'suspension-bridge',
    title: 'Vertical Crossing',
    category: 'architecture',
    categoryLabel: 'Architecture',
    year: '2025',
    location: 'Suspension Bridge, Nepal',
    caption:
      'Upward low-angle geometry looking past fluttering prayer flags into a steel bridge against bright cobalt sky.',
    orientation: 'portrait',
    webpSrc: '/assets/optimized/bridge-md.webp',
    lightboxWebpSrc: '/assets/optimized/bridge-md.webp',
    originalSrc: '/assets/aistudio/IMG20250319123029-01_25c174c6.jpeg',
    alt: 'Low-angle upward perspective of a suspension bridge with colorful prayer flags beside a bright sun',
  },
  {
    id: 'terraced-valley',
    title: 'Above the Terraced Fields',
    category: 'nature',
    categoryLabel: 'Nature',
    year: '2024',
    location: 'Kathmandu Valley Rim, Nepal',
    caption:
      'Sweeping green paddy terraces stepping down toward the city skyline beneath heavy monsoon clouds.',
    orientation: 'landscape',
    webpSrc: '/assets/optimized/terraces-md.webp',
    lightboxWebpSrc: '/assets/optimized/terraces-lg.webp',
    originalSrc: '/assets/aistudio/IMG_2514_3d6801b9.jpeg',
    alt: 'Wide landscape view overlooking green terraced rice fields and Kathmandu valley under dramatic clouds',
  },
  {
    id: 'white-pavilion',
    title: 'Arches in Red & White',
    category: 'architecture',
    categoryLabel: 'Architecture',
    year: '2023',
    location: 'Kathmandu, Nepal',
    caption:
      'Curved white colonnade resting on a vivid red plinth surrounded by green lawns and open sky.',
    orientation: 'portrait',
    webpSrc: '/assets/optimized/pavilion-md.webp',
    lightboxWebpSrc: '/assets/optimized/pavilion-md.webp',
    originalSrc: '/assets/aistudio/IMG_20230711_114413_c62e6501.jpg',
    alt: 'Curved white architectural monument on a red base set on a green lawn against a clear blue sky',
  },
  {
    id: 'blue-hour-moon',
    title: 'Dusk Silhouette & Moon',
    category: 'portraits',
    categoryLabel: 'Portraits',
    year: '2026',
    location: 'Nepal',
    caption:
      'Minimalist twilight portrait study balancing deep shadow against a cool gradient sky and lone moon.',
    orientation: 'portrait',
    webpSrc: '/assets/optimized/moon-md.webp',
    lightboxWebpSrc: '/assets/optimized/moon-md.webp',
    originalSrc: '/assets/aistudio/IMG20260521192238-01_6b9ed93f.jpeg',
    alt: 'Moody silhouette portrait against a deep blue twilight sky with a small glowing moon',
  },
  {
    id: 'skyline-portrait',
    title: 'Open Sky Portrait',
    category: 'portraits',
    categoryLabel: 'Portraits',
    year: '2025',
    location: 'Kathmandu, Nepal',
    caption:
      'Natural-light portrait study set against clean bright sky, highlighting crisp shadow and minimalist framing.',
    orientation: 'portrait',
    webpSrc: '/assets/optimized/portrait-lg.webp',
    lightboxWebpSrc: '/assets/optimized/portrait-lg.webp',
    originalSrc: '/assets/aistudio/IMG_2570_7f16d94c.jpg',
    alt: 'Portrait of Siddhant Chaudhary wearing black sunglasses and a dark t-shirt against a bright sky',
  },
  {
    id: 'golden-field',
    title: 'Last Warmth in the Meadow',
    category: 'nature',
    categoryLabel: 'Nature',
    year: '2022',
    location: 'Terai Plains, Nepal',
    caption:
      'Shallow-focus dusk frame catching soft fading sunlight behind a dried wildflower stem over open fields.',
    orientation: 'portrait',
    webpSrc: '/assets/optimized/sunset-md.webp',
    lightboxWebpSrc: '/assets/optimized/sunset-md.webp',
    originalSrc: '/assets/aistudio/IMG20220510181140_3363e8b5.jpg',
    alt: 'Close-up silhouette of a wildflower stem against a soft pastel sunset over open fields',
  },
];

export const DESIGN_FILTERS: { id: DesignCategory; label: string }[] = [
  { id: 'all', label: 'All Projects' },
  { id: 'branding-logos', label: 'Branding & Logos' },
  { id: 'creative-experiments', label: 'Creative Experiments' },
  { id: 'graphic-design', label: 'Graphic Design' },
  { id: 'posters-flyers', label: 'Posters & Flyers' },
  { id: 'social-media', label: 'Social Media' },
];

export const DESIGN_PROJECTS: DesignProject[] = [
  {
    id: 'sc-monochrome-identity',
    title: 'SC Monochrome Identity System',
    category: 'branding-logos',
    categoryLabel: 'Branding & Logos',
    year: '2026',
    location: 'Personal Identity',
    description:
      'Pure black-and-white typographic mark pairing a squared SC monogram with spaced editorial display lettering, engineered for print, web navigation, and 16px favicons.',
    tools: ['Editorial Typography', 'Pure B&W System', 'Vector SVG'],
    kind: 'sc-monochrome',
    alt: 'SC monochrome personal identity system shown in black-on-white and white-on-black variations',
  },
  {
    id: 'evening-ride-edit',
    title: 'Two Riders, One Horizon',
    category: 'creative-experiments',
    categoryLabel: 'Creative Experiments',
    year: '2024',
    location: 'Pine Ridge, Nepal',
    description:
      'High-contrast tonal silhouette reducing a mountain dusk frame to stark architectural shape, atmosphere, and negative space.',
    tools: ['Contrast Shaping', 'Silhouette Edit', 'Minimal Framing'],
    kind: 'image',
    webpSrc: '/assets/optimized/riders-md.webp',
    lightboxWebpSrc: '/assets/optimized/riders-md.webp',
    originalSrc: '/assets/aistudio/edit_d64f69c7.jpeg',
    alt: 'High-contrast silhouette edit of two motorcycle riders framed by pines and bright clouds',
  },
  {
    id: 'blue-hour-composition',
    title: 'Dusk Silhouette & Moon',
    category: 'creative-experiments',
    categoryLabel: 'Creative Experiments',
    year: '2026',
    location: 'Nepal',
    description:
      'Low-light photographic study balancing deep shadow form against a smooth twilight horizon and crisp lunar focal point.',
    tools: ['Low-Light Exposure', 'Tone Control', 'Visual Composition'],
    kind: 'image',
    webpSrc: '/assets/optimized/moon-md.webp',
    lightboxWebpSrc: '/assets/optimized/moon-md.webp',
    originalSrc: '/assets/aistudio/IMG20260521192238-01_6b9ed93f.jpeg',
    alt: 'Minimalist silhouette portrait against a twilight sky with a small glowing moon',
  },
];
