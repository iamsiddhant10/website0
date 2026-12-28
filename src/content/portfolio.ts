export type GalleryCategory = 'all' | 'landscapes' | 'heritage' | 'silhouettes';

export interface GalleryPhoto {
  id: string;
  title: string;
  category: Exclude<GalleryCategory, 'all'>;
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

export const PROFILE = {
  fullName: 'Siddhant Chaudhary',
  monogram: 'SC',
  roleHeadline: 'Creative mind, visual storyteller & digital builder',
  location: 'Kathmandu, Nepal',
  email: 'siddhantschaudhary10@gmail.com',
  phone: '9861636342',
  phoneHref: 'tel:+9779861636342',
  cvPdfPath: '/assets/aistudio/CV_S_6ac68239.pdf',
  portrait: {
    dpWebp: '/assets/optimized/portrait-dp.webp',
    lgWebp: '/assets/optimized/portrait-lg.webp',
    original: '/assets/aistudio/IMG_2570_7f16d94c.jpg',
    alt: 'Portrait of Siddhant Chaudhary wearing sunglasses and a black t-shirt under a bright sky',
  },
  summary:
    'I am a motivated student from Nepal who has completed higher secondary education in Management with Computer Science. Passionate about technology, graphic design, football, and creative work, I enjoy learning new skills, exploring digital tools, and building practical work toward a career in the creative and digital industry.',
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
  { value: '3.53', label: 'NEB +2 GPA', detail: 'Management & Computer Science · 2026' },
  { value: '3.75', label: 'SEE GPA', detail: 'Gyanodaya Secondary School · 2024' },
  { value: '6.0', label: 'IELTS Band', detail: 'Overall English Score · 2026' },
  { value: '08', label: 'Curated Works', detail: 'Photography & Visual Studies' },
] as const;

export const EDUCATION = [
  {
    degree: 'Higher Secondary Education (+2), Management with Computer Science',
    institution: 'Gyanodaya Secondary School, Bafal, Nepal',
    period: '2024 – 2026',
    meta: 'Board: NEB · GPA: 3.53',
    details: 'Key subjects: Accountancy, Economics, Computer Science',
  },
  {
    degree: 'School Leaving Certificate (SEE)',
    institution: 'Gyanodaya Secondary School, Bafal, Nepal',
    period: '2024',
    meta: 'GPA: 3.75',
    details: 'Completed secondary schooling with strong foundation in academics and technology.',
  },
] as const;

export const EXPERIENCE = [
  {
    title: 'Photojournalism Workshop: Capturing Truth (Participant)',
    organization: 'Central Department of Journalism and Mass Communication',
    location: 'Balkhu, Kathmandu',
    date: '1 September 2025',
    highlights: [
      'Learned how to operate a camera and compose clear, documentary-style photographs.',
      'Gained hands-on skills in camera handling, natural lighting, and basic photography.',
    ],
  },
] as const;

export const CERTIFICATIONS = [
  {
    title: 'Mastering AI with Effective Prompt Engineering',
    issuer: 'National Academy of Vocational Training (NAVT), Government of Nepal',
    date: '17 November 2026',
    description:
      'Covered structured prompt writing, applying modern AI tools effectively, drafting documents, and verifying AI output for accuracy.',
  },
] as const;

export const SKILLS = {
  technical: [
    'Microsoft Excel, Word & PowerPoint',
    'Canva Graphic Design',
    'Basic Video Editing',
    'Social Media Management',
    'Computer & Internet Fundamentals',
  ],
  personal: [
    'Clear Communication',
    'Teamwork & Collaboration',
    'Creativity & Innovation',
    'Time Management',
    'Problem-Solving',
    'Quick Learning & Adaptability',
  ],
} as const;

export const LANGUAGES = [
  { name: 'Bhojpuri', level: 'Native' },
  { name: 'Nepali', level: 'Fluent' },
  { name: 'English', level: 'IELTS Overall Band 6.0 (2026)' },
] as const;

export const INTERESTS = [
  'Graphic design and creativity',
  'Photography and video editing',
  'Technology and digital innovation',
  'Football and sports',
  'Digital content creation',
  'Freelancing and entrepreneurship',
  'Continuous learning and personal development',
] as const;

export const GALLERY_FILTERS: { id: GalleryCategory; label: string }[] = [
  { id: 'all', label: 'All Work' },
  { id: 'landscapes', label: 'Landscapes' },
  { id: 'heritage', label: 'Heritage' },
  { id: 'silhouettes', label: 'Silhouettes' },
];

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'himalayan-sunrise',
    title: 'First Light on the Ridge',
    category: 'landscapes',
    categoryLabel: 'Landscapes',
    year: '2024',
    location: 'Hilltop Overlook, Nepal',
    caption:
      'A crisp crimson sunrise emerging above layered blue Himalayan ridges while silhouettes gather on the crest.',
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
    category: 'heritage',
    categoryLabel: 'Heritage',
    year: '2025',
    location: 'Kathmandu Valley, Nepal',
    caption:
      'Traditional multi-tiered Newari pagoda roofline lined with pigeons and crimson fabric trim against a pale midday sky.',
    orientation: 'portrait',
    webpSrc: '/assets/optimized/pagoda-md.webp',
    lightboxWebpSrc: '/assets/optimized/pagoda-md.webp',
    originalSrc: '/assets/aistudio/IMG20250426150149-01_da5c8926.jpeg',
    alt: 'Traditional tiered Nepali pagoda temple with wooden balconies, red eaves trim, and perched pigeons',
  },
  {
    id: 'suspension-bridge',
    title: 'Vertical Crossing',
    category: 'heritage',
    categoryLabel: 'Heritage',
    year: '2025',
    location: 'Suspension Bridge, Nepal',
    caption:
      'Looking straight upward past fluttering prayer flags into the geometry of a steel bridge piercing bright cobalt sky.',
    orientation: 'portrait',
    webpSrc: '/assets/optimized/bridge-md.webp',
    lightboxWebpSrc: '/assets/optimized/bridge-md.webp',
    originalSrc: '/assets/aistudio/IMG20250319123029-01_25c174c6.jpeg',
    alt: 'Low-angle upward perspective of a suspension bridge with colorful prayer flags beside a bright sun',
  },
  {
    id: 'terraced-valley',
    title: 'Above the Terraced Fields',
    category: 'landscapes',
    categoryLabel: 'Landscapes',
    year: '2024',
    location: 'Kathmandu Valley Rim, Nepal',
    caption:
      'Sweeping green paddy terraces stepping down toward the city skyline beneath heavy monsoon clouds.',
    orientation: 'landscape',
    webpSrc: '/assets/optimized/terraces-md.webp',
    lightboxWebpSrc: '/assets/optimized/terraces-lg.webp',
    originalSrc: '/assets/aistudio/IMG_2514_3d6801b9.jpeg',
    alt: 'Wide landscape view of a young man overlooking green terraced rice fields and Kathmandu valley under dramatic clouds',
    featured: true,
  },
  {
    id: 'evening-ride',
    title: 'Two Riders, One Horizon',
    category: 'silhouettes',
    categoryLabel: 'Silhouettes',
    year: '2024',
    location: 'Pine Ridge, Nepal',
    caption:
      'High-contrast silhouette of two motorcycle riders pausing between pine trees and towering sunlit clouds.',
    orientation: 'landscape',
    webpSrc: '/assets/optimized/riders-md.webp',
    lightboxWebpSrc: '/assets/optimized/riders-md.webp',
    originalSrc: '/assets/aistudio/edit_d64f69c7.jpeg',
    alt: 'Black-and-white style silhouette of two riders on a motorcycle framed by pine trees and bright clouds',
  },
  {
    id: 'white-pavilion',
    title: 'Arches in Red & White',
    category: 'heritage',
    categoryLabel: 'Heritage',
    year: '2023',
    location: 'Kathmandu, Nepal',
    caption:
      'Curved white colonnade resting on a vivid terracotta-red plinth surrounded by blooming garden trees.',
    orientation: 'portrait',
    webpSrc: '/assets/optimized/pavilion-md.webp',
    lightboxWebpSrc: '/assets/optimized/pavilion-md.webp',
    originalSrc: '/assets/aistudio/IMG_20230711_114413_c62e6501.jpg',
    alt: 'Curved white architectural monument on a red base set on a green lawn against a clear blue sky',
  },
  {
    id: 'blue-hour-moon',
    title: 'Dusk Silhouette & Moon',
    category: 'silhouettes',
    categoryLabel: 'Silhouettes',
    year: '2026',
    location: 'Nepal',
    caption:
      'Minimalist twilight self-study balancing deep shadow against a cool gradient sky and a lone evening moon.',
    orientation: 'portrait',
    webpSrc: '/assets/optimized/moon-md.webp',
    lightboxWebpSrc: '/assets/optimized/moon-md.webp',
    originalSrc: '/assets/aistudio/IMG20260521192238-01_6b9ed93f.jpeg',
    alt: 'Moody silhouette portrait against a deep blue twilight sky with a small glowing moon behind the shoulder',
  },
  {
    id: 'golden-field',
    title: 'Last Warmth in the Meadow',
    category: 'landscapes',
    categoryLabel: 'Landscapes',
    year: '2022',
    location: 'Terai Plains, Nepal',
    caption:
      'Shallow-focus dusk frame catching the setting sun softly behind a dried wildflower stem over open fields.',
    orientation: 'portrait',
    webpSrc: '/assets/optimized/sunset-md.webp',
    lightboxWebpSrc: '/assets/optimized/sunset-md.webp',
    originalSrc: '/assets/aistudio/IMG20220510181140_3363e8b5.jpg',
    alt: 'Close-up silhouette of a wildflower stem against a soft pastel sunset over open fields',
  },
];
