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
      className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8"
    >
      <h2 className="font-serif text-2xl sm:text-3xl font-bold text-center text-[#1D0B3B] mb-5">
        {homepageSettings.exploreHeadingLead}{' '}
        <span className="text-[#9277FF]">{homepageSettings.exploreHeadingAccent}</span>
      </h2>

      <div className="flex items-start justify-start lg:justify-center gap-4 sm:gap-6 overflow-x-auto pb-1">
        {items.map((item) => {
          const { Icon } = item;
          return (
            <button
              key={`${item.label}-${item.route.page}`}
              type="button"
              onClick={() => onNavigate(item.route)}
              className="group flex flex-col items-center gap-2 w-18 sm:w-20 shrink-0 text-center cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#7B5CFA] rounded-xl"
            >
              <div className="relative w-16 h-16 sm:w-18 sm:h-18 rounded-full bg-[#EFEAFC] border border-[#E0D7FE] p-1 shadow-sm group-hover:scale-105 group-hover:border-[#7B5CFA] transition-all duration-200">
                <div className="w-full h-full rounded-full overflow-hidden">
                  <SafeImage
                    src={item.image}
                    alt={item.label}
                    className={`w-full h-full object-cover ${
                      item.cropClass ?? 'object-center'
                    }`}
                  />
                </div>
                {item.badge ? (
                  <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#3B1785] text-white text-[9px] font-bold px-2 py-0.5 shadow-sm leading-none">
                    {item.badge}
                  </span>
                ) : (
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-white border border-[#E0D7FE] text-[#3B1785] shadow-xs flex items-center justify-center group-hover:bg-[#3B1785] group-hover:text-white transition-colors"
                  >
                    <Icon className="w-2.5 h-2.5" />
                  </span>
                )}
              </div>
              <span className="text-[11px] sm:text-xs font-medium text-[#1D0B3B] leading-tight group-hover:text-[#7B5CFA] transition-colors">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
