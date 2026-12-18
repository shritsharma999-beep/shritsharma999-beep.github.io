export type ProductCategory = string;

export const DEFAULT_CATEGORY_IDS = [
  'Clay Jars',
  'Ceramic Jars',
  'Cups',
  'Home Decor',
] as const;

export interface ProductFinish {
  name: string;
  hex: string;
  stock?: number;
}

export interface Product {
  id: string;
  title: string;
  price: number;
  originalPrice?: number;
  stock?: number;
  inStock?: boolean;
  rating: number;
  reviewCount: number;
  finishes?: ProductFinish[];
  category: ProductCategory;
  dimensions: string;
  capacity: string;
  material: string;
  highlight?: 'Bestseller' | 'Small Batch' | 'Limited Run' | 'New Arrival';
  description: string;
  careNote: string;
  foodSafe: boolean;
  microwaveSafe: boolean;
  dishwasherSafe: boolean;
  primaryImage: string;
  primaryCropClass?: string;
  secondaryImage: string;
  secondaryCropClass?: string;
}

export interface CategoryTile {
  id: ProductCategory;
  title: string;
  subtitle: string;
  pieceCountLabel: string;
  image: string;
  cropClass?: string;
}

export interface ReviewItem {
  id: string;
  quote: string;
  author: string;
  location: string;
  purchasedItem: string;
}

export interface LookbookTile {
  id: string;
  title: string;
  roomLabel: string;
  productId: string;
  image: string;
  cropClass?: string;
}

export interface CareGuideItem {
  id: string;
  title: string;
  summary: string;
  steps: string[];
}

const IMG_HERO_ATELIER = '/src/assets/images/hero_clay_atelier_1797445434846.jpg';
const IMG_CLAY_JAR = '/src/assets/images/product_clay_jar_1797445436255.jpg';
const IMG_CERAMIC_JAR = '/src/assets/images/product_ceramic_jar_1797445436585.jpg';
const IMG_HANDMADE_MUG = '/src/assets/images/product_handmade_mug_1797445438006.jpg';
const IMG_HOME_DECOR = '/src/assets/images/product_home_decor_1797445438929.jpg';
const IMG_CRAFT_WHEEL = '/src/assets/images/craft_pottery_wheel_1797445439285.jpg';

export const HERO_FEATURE = {
  image: IMG_HERO_ATELIER,
  featuredProductId: 'terracotta-handi-jar',
  featuredLabel: 'Featured Piece · Sundari Terracotta Barni',
};

export const CRAFT_STORY_IMAGE = IMG_CRAFT_WHEEL;

export const CATEGORY_TILES: CategoryTile[] = [
  {
    id: 'Clay Jars',
    title: 'Clay Jars',
    subtitle: 'Breathable raw terracotta for grains, pickles & curd',
    pieceCountLabel: '4 Vessels',
    image: IMG_CLAY_JAR,
    cropClass: 'object-center',
  },
  {
    id: 'Ceramic Jars',
    title: 'Ceramic Jars',
    subtitle: 'Lead-free ash-glazed canisters with carved teak lids',
    pieceCountLabel: '4 Vessels',
    image: IMG_CERAMIC_JAR,
    cropClass: 'object-center',
  },
  {
    id: 'Cups',
    title: 'Handmade Cups & Mugs',
    subtitle: 'Thumb-rest stoneware mugs shaped for slow mornings',
    pieceCountLabel: '4 Editions',
    image: IMG_HANDMADE_MUG,
    cropClass: 'object-center',
  },
  {
    id: 'Home Decor',
    title: 'Home Decor',
    subtitle: 'Fluted bud vases, amphoras & pinched incense trays',
    pieceCountLabel: '4 Sculptural Forms',
    image: IMG_HOME_DECOR,
    cropClass: 'object-center',
  },
];

export const PRODUCTS: Product[] = [
  {
    id: 'terracotta-handi-jar',
    title: 'Sundari Domed Terracotta Barni',
    price: 1290,
    originalPrice: 1590,
    rating: 4.9,
    reviewCount: 184,
    finishes: [
      { name: 'Raw Terracotta', hex: '#B85D3B' },
      { name: 'Kiln Ochre', hex: '#C77E53' },
    ],
    category: 'Clay Jars',
    dimensions: '16 cm H × 15 cm Ø',
    capacity: '1,200 ml',
    material: 'Natural Terracotta',
    highlight: 'Bestseller',
    description:
      'Hand-thrown from iron-rich river clay and left unglazed so natural micro-pores keep spices, rock salt, and jaggery cool and dry throughout humid monsoons.',
    careNote: 'Soak in clean water for 2 hours before first use. Hand wash with warm water and soft coir brush—no harsh soap.',
    foodSafe: true,
    microwaveSafe: false,
    dishwasherSafe: false,
    primaryImage: IMG_CLAY_JAR,
    primaryCropClass: 'origin-center scale-100',
    secondaryImage: IMG_HERO_ATELIER,
    secondaryCropClass: 'origin-[18%_72%] scale-[2.1]',
  },
  {
    id: 'sage-ash-stoneware-canister',
    title: 'Neem-Ash Stoneware Canister',
    price: 1650,
    originalPrice: 1950,
    rating: 4.9,
    reviewCount: 129,
    finishes: [
      { name: 'Sage Ash', hex: '#6B7B6E' },
      { name: 'Oat Speckle', hex: '#D8CFC2' },
    ],
    category: 'Ceramic Jars',
    dimensions: '14.5 cm H × 13 cm Ø',
    capacity: '950 ml',
    material: 'Glazed Stoneware',
    highlight: 'Small Batch',
    description:
      'High-fired speckled stoneware dipped in muted sage-ash glaze with an exposed raw foot ring and a tight-fitting seasoned Burma teakwood lid.',
    careNote: 'Wipe the teak lid with a damp cloth and oil occasionally with beeswax. Ceramic base is dishwasher safe.',
    foodSafe: true,
    microwaveSafe: true,
    dishwasherSafe: true,
    primaryImage: IMG_CERAMIC_JAR,
    primaryCropClass: 'origin-center scale-100',
    secondaryImage: IMG_HERO_ATELIER,
    secondaryCropClass: 'origin-[56%_72%] scale-[2.2]',
  },
  {
    id: 'kiln-thumb-mug-duo',
    title: 'Alabaster & Rust Thumb-Rest Mug',
    price: 890,
    originalPrice: 1090,
    rating: 4.8,
    reviewCount: 246,
    finishes: [
      { name: 'Speckled Oat', hex: '#E6DEC8' },
      { name: 'Iron Rust', hex: '#9A4A2C' },
    ],
    category: 'Cups',
    dimensions: '9 cm H × 8.5 cm Ø',
    capacity: '320 ml',
    material: 'Glazed Stoneware',
    highlight: 'Bestseller',
    description:
      'Thrown with slightly thicker walls to hold warmth longer, finished with a tactile pinched thumb rest on the ear handle. Available in speckled oat and iron rust.',
    careNote: 'Safe for microwave reheating and top-rack dishwasher cleaning. Avoid extreme thermal shock.',
    foodSafe: true,
    microwaveSafe: true,
    dishwasherSafe: true,
    primaryImage: IMG_HANDMADE_MUG,
    primaryCropClass: 'object-center scale-100',
    secondaryImage: IMG_HANDMADE_MUG,
    secondaryCropClass: 'object-[22%_56%] origin-[22%_56%] scale-[1.5]',
  },
  {
    id: 'fluted-terracotta-vase',
    title: 'Kaveri Fluted Bud Vase',
    price: 1450,
    rating: 4.9,
    reviewCount: 78,
    finishes: [{ name: 'Matte Terracotta', hex: '#B85D3B' }],
    category: 'Home Decor',
    dimensions: '22 cm H × 14 cm Ø',
    capacity: 'Floral Vessel',
    material: 'Natural Terracotta',
    highlight: 'Limited Run',
    description:
      'Hand-carved vertical fluting catches shifting daylight across raw terracotta ridges. Waterproofed internally for fresh botanicals or left raw for dried pampas.',
    careNote: 'Rinse gently after fresh flowers and air dry completely on a breathable wooden coaster.',
    foodSafe: false,
    microwaveSafe: false,
    dishwasherSafe: false,
    primaryImage: IMG_HOME_DECOR,
    primaryCropClass: 'origin-[24%_52%] scale-[1.48]',
    secondaryImage: IMG_HOME_DECOR,
    secondaryCropClass: 'origin-center scale-100',
  },
  {
    id: 'heirloom-spice-trio-jar',
    title: 'Monsoon Grain & Pickle Jar',
    price: 1790,
    originalPrice: 2150,
    rating: 4.8,
    reviewCount: 94,
    finishes: [{ name: 'Fired Earth', hex: '#A95232' }],
    category: 'Clay Jars',
    dimensions: '21 cm H × 16 cm Ø',
    capacity: '2,000 ml',
    material: 'Natural Terracotta',
    highlight: 'Small Batch',
    description:
      'Deep-bellied heritage storage jar shaped for fermented pickles, dry lentils, or homemade curd setting, topped with a snug terracotta knob lid.',
    careNote: 'Rinse with lukewarm water and sun-dry thoroughly between batches.',
    foodSafe: true,
    microwaveSafe: false,
    dishwasherSafe: false,
    primaryImage: IMG_HERO_ATELIER,
    primaryCropClass: 'object-[14%_74%] origin-[48%_74%] scale-[1.48]',
    secondaryImage: IMG_CLAY_JAR,
    secondaryCropClass: 'origin-center scale-100',
  },
  {
    id: 'fluted-pantry-ceramic-jar',
    title: 'Ribbed Oat-Clay Coffee Canister',
    price: 1520,
    rating: 4.9,
    reviewCount: 63,
    finishes: [
      { name: 'Oatmeal Rib', hex: '#D6CCBD' },
      { name: 'Sage Mist', hex: '#6B7B6E' },
    ],
    category: 'Ceramic Jars',
    dimensions: '17 cm H × 11 cm Ø',
    capacity: '850 ml',
    material: 'Glazed Stoneware',
    highlight: 'New Arrival',
    description:
      'Cylindrical stoneware jar textured with fine comb-ribbing to lock out light and preserve freshly roasted coffee beans or loose Assam tea leaves.',
    careNote: 'Dishwasher-safe ceramic body; keep walnut-toned wooden lid dry.',
    foodSafe: true,
    microwaveSafe: true,
    dishwasherSafe: true,
    primaryImage: IMG_HERO_ATELIER,
    primaryCropClass: 'object-[46%_74%] origin-[50%_72%] scale-[1.35]',
    secondaryImage: IMG_CERAMIC_JAR,
    secondaryCropClass: 'origin-center scale-100',
  },
  {
    id: 'terracotta-rust-espresso-cup',
    title: 'Kiln-Rust Filter Kaapi Mug',
    price: 840,
    rating: 4.8,
    reviewCount: 112,
    finishes: [{ name: 'Kiln Rust', hex: '#944327' }],
    category: 'Cups',
    dimensions: '8.5 cm H × 8 cm Ø',
    capacity: '280 ml',
    material: 'Glazed Stoneware',
    description:
      'Fired in a reduction atmosphere for rich burnt-sienna iron flashes that make every single mug one-of-a-kind. Unsealed sand foot ring grounds each sip.',
    careNote: 'Microwave and dishwasher safe. Hand drying preserves the satin matte rim.',
    foodSafe: true,
    microwaveSafe: true,
    dishwasherSafe: true,
    primaryImage: IMG_HANDMADE_MUG,
    primaryCropClass: 'origin-[84%_56%] scale-[1.58]',
    secondaryImage: IMG_HERO_ATELIER,
    secondaryCropClass: 'origin-[80%_86%] scale-[2.4]',
  },
  {
    id: 'pinched-incense-ritual-dish',
    title: 'Pinched Stoneware Incense Dish',
    price: 720,
    rating: 4.7,
    reviewCount: 51,
    finishes: [{ name: 'Speckled Alabaster', hex: '#EAE3D5' }],
    category: 'Home Decor',
    dimensions: '13 cm Ø × 2.5 cm H',
    capacity: 'Incense Tray',
    material: 'Speckled Stoneware',
    highlight: 'Small Batch',
    description:
      'Organically hand-pinched catch tray with a central dhoop and stick aperture, finished in warm speckled alabaster glaze to collect ash effortlessly.',
    careNote: 'Tap out ash and wipe with a soft damp cloth after burning.',
    foodSafe: false,
    microwaveSafe: false,
    dishwasherSafe: true,
    primaryImage: IMG_HOME_DECOR,
    primaryCropClass: 'origin-[80%_78%] scale-[2.05]',
    secondaryImage: IMG_HOME_DECOR,
    secondaryCropClass: 'origin-center scale-100',
  },
  {
    id: 'raw-earthen-dahi-handi',
    title: 'Kumbhar Curd-Setting Clay Pot',
    price: 980,
    rating: 4.9,
    reviewCount: 168,
    finishes: [{ name: 'Burnished Clay', hex: '#A45030' }],
    category: 'Clay Jars',
    dimensions: '13 cm H × 15.5 cm Ø',
    capacity: '1,100 ml',
    material: 'Burnished Terracotta',
    description:
      'Traditional wide-mouth terracotta pot burnished with river pebbles for a gentle sheen. Draws excess whey naturally for thick, creamy homemade dahi.',
    careNote: 'Season with rice water overnight before initial use; clean with warm water and baking soda.',
    foodSafe: true,
    microwaveSafe: false,
    dishwasherSafe: false,
    primaryImage: IMG_CRAFT_WHEEL,
    primaryCropClass: 'origin-[66%_72%] scale-[1.75]',
    secondaryImage: IMG_CLAY_JAR,
    secondaryCropClass: 'origin-center scale-100',
  },
  {
    id: 'olive-grove-amphora-vessel',
    title: 'Handled Terracotta Olive Amphora',
    price: 2490,
    originalPrice: 2890,
    rating: 5.0,
    reviewCount: 37,
    finishes: [{ name: 'Desert Ochre', hex: '#B96B48' }],
    category: 'Ceramic Jars',
    dimensions: '34 cm H × 19 cm Ø',
    capacity: '4,200 ml',
    material: 'High-Fired Terracotta',
    highlight: 'Limited Run',
    description:
      'Statement double-handled entryway amphora or dry-pantry centerpiece crafted over two days on a slow kick-wheel and fired to warm desert ochre.',
    careNote: 'Dust with a dry linen cloth. Suitable for dry botanicals or sealed dry pantry grains.',
    foodSafe: true,
    microwaveSafe: false,
    dishwasherSafe: false,
    primaryImage: IMG_HERO_ATELIER,
    primaryCropClass: 'object-[92%_55%] origin-[58%_58%] scale-[1.18]',
    secondaryImage: IMG_CRAFT_WHEEL,
    secondaryCropClass: 'origin-[64%_68%] scale-[1.4]',
  },
  {
    id: 'ganga-ribbed-spice-martban',
    title: 'Ganga Ribbed Spice Martban',
    price: 1140,
    originalPrice: 1390,
    rating: 4.8,
    reviewCount: 92,
    finishes: [
      { name: 'Warm Terracotta', hex: '#B85D3B' },
      { name: 'Smoked Clay', hex: '#8A4E37' },
    ],
    category: 'Clay Jars',
    dimensions: '15 cm H × 12 cm Ø',
    capacity: '900 ml',
    material: 'Natural Terracotta',
    highlight: 'Small Batch',
    description:
      'Tapering stoneware-style terracotta spice martban shaped on a slow wheel for rock salt, whole cloves, and dry monsoon staples.',
    careNote: 'Rinse cleanly with warm water and dry completely in sunlight before refilling spices.',
    foodSafe: true,
    microwaveSafe: false,
    dishwasherSafe: false,
    primaryImage: IMG_HERO_ATELIER,
    primaryCropClass: 'object-[28%_72%] origin-[44%_68%] scale-[1.75]',
    secondaryImage: IMG_CLAY_JAR,
    secondaryCropClass: 'origin-center scale-100',
  },
  {
    id: 'linen-speckle-matcha-caddy',
    title: 'Linen-Speckle Tea & Dry Fruit Caddy',
    price: 1190,
    originalPrice: 1420,
    rating: 4.9,
    reviewCount: 84,
    finishes: [
      { name: 'Linen Speckle', hex: '#E4DCCE' },
      { name: 'Sage Mist', hex: '#6B7B6E' },
    ],
    category: 'Ceramic Jars',
    dimensions: '12.5 cm H × 11 cm Ø',
    capacity: '650 ml',
    material: 'Glazed Stoneware',
    highlight: 'New Arrival',
    description:
      'Compact matte stoneware countertop caddy with a seasoned hardwood lid tailored for loose tea leaves, roasted almonds, or saffron sugar.',
    careNote: 'Ceramic jar is top-rack dishwasher safe; wipe wooden lid with a dry cloth.',
    foodSafe: true,
    microwaveSafe: true,
    dishwasherSafe: true,
    primaryImage: IMG_HERO_ATELIER,
    primaryCropClass: 'object-[58%_76%] origin-[52%_72%] scale-[1.42]',
    secondaryImage: IMG_CERAMIC_JAR,
    secondaryCropClass: 'origin-center scale-100',
  },
  {
    id: 'sandstone-chai-kulhad-pair',
    title: 'Sandstone Glazed Chai Kulhad (Set of 2)',
    price: 760,
    originalPrice: 890,
    rating: 4.9,
    reviewCount: 158,
    finishes: [{ name: 'Sandstone Ivory', hex: '#E6DEC8' }],
    category: 'Cups',
    dimensions: '8.5 cm H × 7.5 cm Ø',
    capacity: '220 ml each',
    material: 'Speckled Stoneware',
    highlight: 'Bestseller',
    description:
      'Handleless tactile tea tumblers modeled on classic railway kulhads in high-fired speckled stoneware for ginger chai and sulaimani.',
    careNote: 'Safe for microwave heating and dishwasher cleaning.',
    foodSafe: true,
    microwaveSafe: true,
    dishwasherSafe: true,
    primaryImage: IMG_HERO_ATELIER,
    primaryCropClass: 'object-[86%_94%] origin-[76%_92%] scale-[2.15]',
    secondaryImage: IMG_HANDMADE_MUG,
    secondaryCropClass: 'origin-center scale-100',
  },
  {
    id: 'ash-oat-morning-latte-mug',
    title: 'Oatmeal Pebble Milk & Coffee Mug',
    price: 920,
    rating: 4.8,
    reviewCount: 134,
    finishes: [
      { name: 'Oatmeal Pebble', hex: '#D8CFC2' },
      { name: 'Terracotta Rim', hex: '#B85D3B' },
    ],
    category: 'Cups',
    dimensions: '9.5 cm H × 9 cm Ø',
    capacity: '360 ml',
    material: 'High-Fired Stoneware',
    description:
      'Generously proportioned morning coffee and warm turmeric milk mug with soft mineral speckling and a balanced D-curve handle.',
    careNote: 'Microwave and dishwasher friendly for everyday brewing.',
    foodSafe: true,
    microwaveSafe: true,
    dishwasherSafe: true,
    primaryImage: IMG_HANDMADE_MUG,
    primaryCropClass: 'object-[22%_56%] origin-[22%_56%] scale-[1.58]',
    secondaryImage: IMG_HERO_ATELIER,
    secondaryCropClass: 'object-[76%_88%] origin-[50%_80%] scale-[1.45]',
  },
  {
    id: 'sunlit-arch-tabletop-planter',
    title: 'Udaipur Raw Clay Pedestal Vessel',
    price: 1680,
    originalPrice: 1980,
    rating: 4.9,
    reviewCount: 61,
    finishes: [{ name: 'Desert Terracotta', hex: '#B85D3B' }],
    category: 'Home Decor',
    dimensions: '26 cm H × 16 cm Ø',
    capacity: 'Floral & Stems',
    material: 'Hand-Carved Terracotta',
    highlight: 'Small Batch',
    description:
      'Tall footed terracotta silhouette balanced for olive branches, eucalyptus stems, or sunlit console shelving.',
    careNote: 'Wipe dry with a soft cotton cloth; place on a cork or stone coaster.',
    foodSafe: false,
    microwaveSafe: false,
    dishwasherSafe: false,
    primaryImage: IMG_HOME_DECOR,
    primaryCropClass: 'origin-[60%_46%] scale-[1.55]',
    secondaryImage: IMG_CRAFT_WHEEL,
    secondaryCropClass: 'origin-center scale-100',
  },
  {
    id: 'wheel-carved-studio-urn',
    title: 'Jaipur Sculpted Entryway Clay Urn',
    price: 1890,
    rating: 4.9,
    reviewCount: 44,
    finishes: [{ name: 'Kiln Sienna', hex: '#A45030' }],
    category: 'Home Decor',
    dimensions: '29 cm H × 18 cm Ø',
    capacity: 'Statement Decor',
    material: 'Natural Terracotta',
    highlight: 'Limited Run',
    description:
      'Wheel-thrown foyer urn bearing subtle throwing rings left by the potter’s palms, finished in raw kiln-kissed clay.',
    careNote: 'Intended for dried botanicals or empty architectural styling.',
    foodSafe: false,
    microwaveSafe: false,
    dishwasherSafe: false,
    primaryImage: IMG_CRAFT_WHEEL,
    primaryCropClass: 'origin-[42%_66%] scale-[1.5]',
    secondaryImage: IMG_HOME_DECOR,
    secondaryCropClass: 'origin-center scale-100',
  },
];

export const REVIEWS: ReviewItem[] = [
  {
    id: 'rev-1',
    quote:
      'I switched my entire spice shelf to the Sundari Terracotta Barnis six months ago. Even in coastal Mumbai humidity, my rock salt and turmeric stay completely dry and aromatic.',
    author: 'Ananya Deshmukh',
    location: 'Mumbai',
    purchasedItem: 'Sundari Domed Terracotta Barni',
  },
  {
    id: 'rev-2',
    quote:
      'Every mug feels balanced in the palm—the little thumb rest is so thoughtful during morning filter coffee. The triple-layered honeycomb wrapping arrived without a scratch.',
    author: 'Raghavendra Iyer',
    location: 'Bengaluru',
    purchasedItem: 'Alabaster & Rust Thumb-Rest Mug',
  },
  {
    id: 'rev-3',
    quote:
      'We gifted twelve Neem-Ash Stoneware Canisters to architecture clients for Diwali. The teak lids fit with a soft hush and the speckled clay foot looks sculptural on open shelves.',
    author: 'Meera & Kabir Sethi',
    location: 'New Delhi',
    purchasedItem: 'Neem-Ash Stoneware Canister',
  },
  {
    id: 'rev-4',
    quote:
      'The Kaveri Fluted Vase catches late afternoon light against our lime-washed walls like a museum piece. You can genuinely feel the potter’s hands in the clay ridges.',
    author: 'Devika Nair',
    location: 'Kochi',
    purchasedItem: 'Kaveri Fluted Bud Vase',
  },
];

export const LOOKBOOK_TILES: LookbookTile[] = [
  {
    id: 'look-1',
    title: 'Sunlit Pantry Shelf',
    roomLabel: 'Pantry & Kitchen',
    productId: 'terracotta-handi-jar',
    image: IMG_CLAY_JAR,
    cropClass: 'object-center',
  },
  {
    id: 'look-2',
    title: 'Slow Coffee Corner',
    roomLabel: 'Morning Ritual',
    productId: 'kiln-thumb-mug-duo',
    image: IMG_HANDMADE_MUG,
    cropClass: 'object-center',
  },
  {
    id: 'look-3',
    title: 'Tea & Spice Counter',
    roomLabel: 'Countertop Calm',
    productId: 'sage-ash-stoneware-canister',
    image: IMG_CERAMIC_JAR,
    cropClass: 'object-center',
  },
  {
    id: 'look-4',
    title: 'Quiet Sanctuary Niche',
    roomLabel: 'Living Alcove',
    productId: 'fluted-terracotta-vase',
    image: IMG_HOME_DECOR,
    cropClass: 'object-center',
  },
];

export const CARE_GUIDE_ITEMS: CareGuideItem[] = [
  {
    id: 'care-terracotta',
    title: 'Seasoning Raw Terracotta',
    summary: 'Prepare unglazed clay jars so they breathe cleanly and last for decades.',
    steps: [
      'Submerge new terracotta jars in clean room-temperature water for 2 hours, then air dry completely in shade.',
      'Wash gently using warm water and a soft coir brush or mild baking soda—never liquid dish soap, which porous clay can absorb.',
      'Ensure jars dry upside-down in sunlight before sealing grains, spices, or jaggery inside.',
    ],
  },
  {
    id: 'care-stoneware',
    title: 'Glazed Stoneware & Teak Lids',
    summary: 'Preserve food-safe matte glazes and hand-turned wooden closures.',
    steps: [
      'Glazed mugs and ceramic jar bases are microwave and top-rack dishwasher safe for daily convenience.',
      'Avoid moving pieces directly from refrigerator chill into a hot oven or boiling water.',
      'Wipe seasoned teakwood lids with a dry cloth and condition every few months with a drop of food-grade mineral oil.',
    ],
  },
];
