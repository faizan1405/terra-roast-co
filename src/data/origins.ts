export interface OriginCoffee {
  id: string;
  number: string;
  name: string;
  region: string;
  elevation: string;
  process: string;
  roastLevel: string;
  price: number;
  weight: string;
  accent: string;
  image: string;
  description: string;
  notes: string[];
  metrics: {
    acidity: number;
    sweetness: number;
    body: number;
    finish: number;
  };
}

export const ORIGINS: OriginCoffee[] = [
  {
    id: 'ethiopia',
    number: '01',
    name: 'ETHIOPIA YIRGACHEFFE',
    region: 'Gedeb District, Southern Ethiopia',
    elevation: '2,100m',
    process: 'Washed Heirloom',
    roastLevel: 'Light-Medium',
    price: 24,
    weight: '340g / 12 oz',
    accent: '#D99B26',
    image: '/assets/bag-ethiopia-cutout.png',
    description:
      'Grown on volcanic highland ridges and washed in cold mountain streams. Expect luminous blood-orange aromatics, jasmine blossom, and a crisp dark-cacao finish.',
    notes: ['Blood Orange', 'Jasmine', 'Dark Cacao'],
    metrics: { acidity: 90, sweetness: 82, body: 68, finish: 88 },
  },
  {
    id: 'colombia',
    number: '02',
    name: 'COLOMBIA PINK BOURBON',
    region: 'Huila Valley, Colombia',
    elevation: '1,850m',
    process: 'Honey Anaerobic',
    roastLevel: 'Medium',
    price: 26,
    weight: '340g / 12 oz',
    accent: '#C84B31',
    image: '/assets/bag-colombia-cutout.png',
    description:
      'A rare Pink Bourbon micro-lot fermented for 48 hours to unlock vibrant red-currant sweetness, wild hibiscus acidity, and syrupy panela warmth.',
    notes: ['Red Currant', 'Wild Hibiscus', 'Panela'],
    metrics: { acidity: 84, sweetness: 94, body: 78, finish: 90 },
  },
  {
    id: 'guatemala',
    number: '03',
    name: 'GUATEMALA ANTIGUA',
    region: 'Volcán de Agua, Antigua',
    elevation: '1,650m',
    process: 'Fully Washed Bourbon',
    roastLevel: 'Medium-Dark',
    price: 22,
    weight: '340g / 12 oz',
    accent: '#A86B43',
    image: '/assets/bag-guatemala-cutout.png',
    description:
      'Cultivated in mineral-rich pumice soil. Deep, velvety structure built for espresso and milk drinks—layered with dark chocolate, toasted hazelnut, and molasses.',
    notes: ['Dark Chocolate', 'Toasted Hazelnut', 'Molasses'],
    metrics: { acidity: 58, sweetness: 86, body: 95, finish: 92 },
  },
];

export const GRIND_OPTIONS = ['Whole Bean', 'Espresso', 'Pour-Over'] as const;
export type GrindOption = (typeof GRIND_OPTIONS)[number];

export interface GrindDetail {
  id: GrindOption;
  textureLabel: string;
  particleSize: string;
  brewMethod: string;
  recipe: string;
  description: string;
}

export const GRIND_DETAILS: Record<GrindOption, GrindDetail> = {
  'Whole Bean': {
    id: 'Whole Bean',
    textureLabel: 'Intact Roasted Seed',
    particleSize: 'Peak Aroma Lock',
    brewMethod: 'All Methods (Grind Fresh)',
    recipe: 'Grind 60s before brewing',
    description: 'Sealed whole within 120 minutes of roasting for maximum volatile aromatics and shelf longevity.',
  },
  Espresso: {
    id: 'Espresso',
    textureLabel: 'Fine Velvet Powder',
    particleSize: '250–350 µm',
    brewMethod: '9-Bar Espresso / Moka',
    recipe: '18g dose → 36g yield @ 93°C (28s)',
    description: 'Precision burr-ground for dense tiger-stripe crema, syrupy body, and balanced sweet extraction.',
  },
  'Pour-Over': {
    id: 'Pour-Over',
    textureLabel: 'Medium-Coarse Sea Salt',
    particleSize: '650–800 µm',
    brewMethod: 'V60 / Chemex / Kalita',
    recipe: '16g dose → 260ml @ 94°C (2:45)',
    description: 'Uniform medium-coarse particles calibrated for clean drawdown, floral clarity, and bright fruit notes.',
  },
};
