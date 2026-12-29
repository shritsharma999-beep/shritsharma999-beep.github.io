import type { ComponentType } from 'react';
import {
  Award,
  Coffee,
  Flame,
  Flower2,
  Gift,
  Layers,
  LayoutGrid,
  Sparkles,
  Utensils,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { PageRoute } from '../utils/router';
import { SafeImage } from './SafeImage';

interface CategoryStripProps {
  onNavigate: (route: PageRoute) => void;
}

interface ExploreBubble {
  label: string;
  image: string;
  cropClass?: string;
  route: PageRoute;
  badge?: string;
  Icon: ComponentType<{ className?: string }>;
}

function resolveCategoryIcon(catId: string): ComponentType<{ className?: string }> {
  const lower = catId.toLowerCase();
  if (lower.includes('clay')) return Flame;
  if (lower.includes('ceramic')) return Layers;
  if (lower.includes('cup') || lower.includes('mug')) return Coffee;
  if (lower.includes('decor') || lower.includes('vase')) return Flower2;
  return Sparkles;
}

export function CategoryStrip({ onNavigate }: CategoryStripProps) {
  const { categories, products, homepageSettings } = useStore();
  const fallbackImg = products[0]?.primaryImage ?? '/src/assets/images/product_clay_jar_1797445436255.jpg';

  const quickShortcuts: ExploreBubble[] = [
    {
      label: 'Build Your Box',
      image: products[0]?.primaryImage ?? fallbackImg,
      cropClass: products[0]?.primaryCropClass,
      route: { page: 'build-box' },
      badge: '3@₹2,999',
      Icon: Gift,
    },
    {
      label: 'Bestsellers',
      image: products[2]?.primaryImage ?? fallbackImg,
      cropClass: products[2]?.primaryCropClass,
      route: { page: 'bestsellers' },
      Icon: Award,
    },
  ];

  const dynamicCategoryBubbles: ExploreBubble[] = categories
    .filter((cat) => cat.id !== 'Clay Jars')
    .map((cat) => ({
      label: cat.title,
      image: cat.image || fallbackImg,
      cropClass: cat.cropClass,
      route: { page: 'shop', category: cat.id },
      Icon: resolveCategoryIcon(cat.id),
    }));

  const curatedProductShortcuts: ExploreBubble[] = [
    {
      label: 'Curd Pots',
      image:
        products.find((p) => p.id === 'raw-earthen-dahi-handi')?.primaryImage ??
        fallbackImg,
      route: { page: 'product', productId: 'raw-earthen-dahi-handi' },
      Icon: Utensils,
    },
    {
      label: 'Spice Barnis',
      image:
        products.find((p) => p.id === 'heirloom-spice-trio-jar')?.primaryImage ??
        fallbackImg,
      route: { page: 'product', productId: 'heirloom-spice-trio-jar' },
      Icon: Flame,
    },
    {
      label: 'Incense Trays',
      image:
        products.find((p) => p.id === 'pinched-incense-ritual-dish')?.primaryImage ??
        fallbackImg,
      route: { page: 'product', productId: 'pinched-incense-ritual-dish' },
      Icon: Sparkles,
    },
    {
      label: 'All Vessels',
      image: products[5]?.primaryImage ?? fallbackImg,
      route: { page: 'shop', category: 'All' },
      Icon: LayoutGrid,
    },
  ];

  const items: ExploreBubble[] = [
    ...quickShortcuts,
    ...dynamicCategoryBubbles,
    ...curatedProductShortcuts,
  ];

  return (
    <section
      id="collections"
      className="bg-[#fbf6de] max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12"
    >
      <h2 className="font-serif text-[28px] sm:text-[42px] font-semibold text-center text-[#083c5c] mb-6 sm:mb-8 tracking-[0.015em]">
        {homepageSettings.exploreHeadingLead}{' '}
        <span className="text-[#e1523c]">{homepageSettings.exploreHeadingAccent}</span>
      </h2>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
        {items.slice(0, 8).map((item) => {
          const { Icon } = item;
          return (
            <button
              key={`${item.label}-${item.route.page}`}
              type="button"
              onClick={() => onNavigate(item.route)}
              className="group relative flex flex-col rounded-[12px] overflow-hidden bg-white shadow-[4px_4px_5px_0px_rgba(16,57,72,0.15)] text-center cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#e1523c] transition-transform duration-300 hover:-translate-y-0.5"
            >
              <div className="relative w-full aspect-[4/3] overflow-hidden bg-[#fbf6de]">
                <SafeImage
                  src={item.image}
                  alt={item.label}
                  className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${
                    item.cropClass ?? 'object-center'
                  }`}
                />
                {item.badge && (
                  <span className="absolute top-2.5 left-2.5 rounded-full bg-[#fbf6de] text-[#e1523c] text-[10px] font-semibold px-2.5 py-1 shadow-xs leading-none">
                    {item.badge}
                  </span>
                )}
              </div>
              <div className="px-3 py-3 flex items-center justify-center gap-1.5 bg-white">
                <Icon className="w-3.5 h-3.5 text-[#e1523c] shrink-0" />
                <span className="font-serif text-sm sm:text-base font-semibold text-[#083c5c] leading-tight group-hover:text-[#e1523c] transition-colors truncate">
                  {item.label}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
