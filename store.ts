import type { PageRoute } from '../utils/router';

export interface StoreOffer {
  id: string;
  title: string;
  badgeText: string;
  description: string;
  discountPercent: number;
  promoCode?: string;
  targetType: 'all' | 'category' | 'product';
  targetId?: string;
  active: boolean;
  createdAt: string;
}

export interface HeroSlideImage {
  src: string;
  alt: string;
  productId: string;
}

export interface HeroSlideConfig {
  id: string;
  headlineLine1: string;
  headlineLine2: string;
  subline: string;
  stamp: string;
  ctaLabel: string;
  ctaTextColor: string;
  route: PageRoute;
  productId: string;
  gradient: string;
  images: HeroSlideImage[];
}

export interface HomepageSettings {
  heroSlides: HeroSlideConfig[];
  exploreHeadingLead: string;
  exploreHeadingAccent: string;
  promoBannerTitle: string;
  promoBannerSubtitle: string;
  promoBannerImage: string;
  featuredProductIds: string[];
}

export type AdminTabId =
  | 'orders'
  | 'inventory'
  | 'categories'
  | 'offers'
  | 'homepage';

const IMG_HERO_ATELIER = '/src/assets/images/hero_clay_atelier_1797445434846.jpg';
const IMG_CLAY_JAR = '/src/assets/images/product_clay_jar_1797445436255.jpg';
const IMG_CERAMIC_JAR = '/src/assets/images/product_ceramic_jar_1797445436585.jpg';
const IMG_HANDMADE_MUG = '/src/assets/images/product_handmade_mug_1797445438006.jpg';
const IMG_HOME_DECOR = '/src/assets/images/product_home_decor_1797445438929.jpg';
const IMG_CRAFT_WHEEL = '/src/assets/images/craft_pottery_wheel_1797445439285.jpg';

export const HERO_GRADIENT_PRESETS: Array<{
  label: string;
  gradient: string;
  ctaTextColor: string;
}> = [
  {
    label: 'Royal Periwinkle',
    gradient: 'from-[#736BFF] via-[#857EFF] to-[#9E97FF]',
    ctaTextColor: 'text-[#6F63F6]',
  },
  {
    label: 'Rose Terracotta',
    gradient: 'from-[#974C6A] via-[#B46883] to-[#D692A6]',
    ctaTextColor: 'text-[#8C4563]',
  },
  {
    label: 'Deep Plum Atelier',
    gradient: 'from-[#2A105E] via-[#4B22A3] to-[#7B5CFA]',
    ctaTextColor: 'text-[#4B22A3]',
  },
  {
    label: 'Kiln Ochre Earth',
    gradient: 'from-[#8F3E25] via-[#B85D3B] to-[#D68462]',
    ctaTextColor: 'text-[#9B482B]',
  },
];

export const DEFAULT_OFFERS: StoreOffer[] = [
  {
    id: 'offer-prepaid-10',
    title: '10% Off Prepaid Kiln Orders',
    badgeText: '10% OFF UP TO ₹150',
    description: 'Enjoy 10% instant savings on all prepaid stoneware & terracotta orders.',
    discountPercent: 10,
    promoCode: 'KILN10',
    targetType: 'all',
    active: true,
    createdAt: '2026-12-01T10:00:00.000Z',
  },
  {
    id: 'offer-free-shipping',
    title: 'Free Safe-Packaging Delivery',
    badgeText: 'FREE DELIVERY',
    description: 'Complimentary pan-India delivery on every order.',
    discountPercent: 0,
    targetType: 'all',
    active: true,
    createdAt: '2026-12-02T10:00:00.000Z',
  },
];

export const DEFAULT_HOMEPAGE_SETTINGS: HomepageSettings = {
  exploreHeadingLead: 'Explore',
  exploreHeadingAccent: 'Clay Craft',
  promoBannerTitle: 'Build Your Own 3-Vessel Honeycomb Gift Box',
  promoBannerSubtitle: 'Bundle & Save',
  promoBannerImage: IMG_HERO_ATELIER,
  featuredProductIds: [
    'terracotta-handi-jar',
    'sage-ash-stoneware-canister',
    'kiln-thumb-mug-duo',
    'fluted-terracotta-vase',
  ],
  heroSlides: [
    {
      id: 'slide-1',
      headlineLine1: 'Everyday Clay Care.',
      headlineLine2: 'Extraordinary Craft.',
      subline: 'Meet the kiln-fired art behind purer & calmer kitchen rituals!',
      stamp: 'New Launch',
      ctaLabel: 'Shop Now',
      ctaTextColor: 'text-[#6F63F6]',
      route: { page: 'shop', category: 'Clay Jars' },
      productId: 'terracotta-handi-jar',
      gradient: 'from-[#736BFF] via-[#857EFF] to-[#9E97FF]',
      images: [
        { src: IMG_CLAY_JAR, alt: 'Sundari Domed Terracotta Barni', productId: 'terracotta-handi-jar' },
        { src: IMG_CERAMIC_JAR, alt: 'Neem-Ash Stoneware Canister', productId: 'sage-ash-stoneware-canister' },
        { src: IMG_HERO_ATELIER, alt: 'Clay Vibes Tavishi Studio Shelf', productId: 'heirloom-spice-trio-jar' },
      ],
    },
    {
      id: 'slide-2',
      headlineLine1: 'Breathable River Clay.',
      headlineLine2: 'Zero Glaze Toxins.',
      subline: 'Lead-free stoneware & terracotta jars topped with seasoned Burma teak.',
      stamp: 'Bestseller',
      ctaLabel: 'Shop Jars',
      ctaTextColor: 'text-[#8C4563]',
      route: { page: 'shop', category: 'Ceramic Jars' },
      productId: 'sage-ash-stoneware-canister',
      gradient: 'from-[#974C6A] via-[#B46883] to-[#D692A6]',
      images: [
        { src: IMG_CERAMIC_JAR, alt: 'Neem-Ash Stoneware Canister', productId: 'sage-ash-stoneware-canister' },
        { src: IMG_CLAY_JAR, alt: 'Terracotta Spice Jar', productId: 'terracotta-handi-jar' },
        { src: IMG_CRAFT_WHEEL, alt: 'Wheel-thrown clay pottery', productId: 'terracotta-handi-jar' },
      ],
    },
    {
      id: 'slide-3',
      headlineLine1: 'Pick Any 3 Vessels.',
      headlineLine2: 'Curated at ₹2,999.',
      subline: 'Build your signature handmade stoneware & clay crate today!',
      stamp: 'Value Box',
      ctaLabel: 'Build Your Box',
      ctaTextColor: 'text-[#4B22A3]',
      route: { page: 'build-box' },
      productId: 'kiln-thumb-mug-duo',
      gradient: 'from-[#2A105E] via-[#4B22A3] to-[#7B5CFA]',
      images: [
        { src: IMG_HANDMADE_MUG, alt: 'Alabaster & Rust Thumb-Rest Mug', productId: 'kiln-thumb-mug-duo' },
        { src: IMG_CLAY_JAR, alt: 'Sundari Terracotta Barni', productId: 'terracotta-handi-jar' },
        { src: IMG_HOME_DECOR, alt: 'Kaveri Fluted Bud Vase', productId: 'fluted-terracotta-vase' },
      ],
    },
    {
      id: 'slide-4',
      headlineLine1: 'Sculptural Earth.',
      headlineLine2: 'Timeless Interiors.',
      subline: 'Fluted terracotta vases & organic tabletop accents shaped by hand.',
      stamp: 'Small Batch',
      ctaLabel: 'Explore Decor',
      ctaTextColor: 'text-[#9B482B]',
      route: { page: 'shop', category: 'Home Decor' },
      productId: 'fluted-terracotta-vase',
      gradient: 'from-[#8F3E25] via-[#B85D3B] to-[#D68462]',
      images: [
        { src: IMG_HOME_DECOR, alt: 'Kaveri Fluted Bud Vase', productId: 'fluted-terracotta-vase' },
        { src: IMG_HANDMADE_MUG, alt: 'Handmade Stoneware Mugs', productId: 'kiln-thumb-mug-duo' },
        { src: IMG_HERO_ATELIER, alt: 'Artisan Studio Collection', productId: 'fluted-terracotta-vase' },
      ],
    },
  ],
};
