import { ArrowRight, Check, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Product } from '../data/catalog';
import { buildRouteHash, type PageRoute } from '../utils/router';
import { formatINR } from '../utils/storeLogic';
import { RevealOnScroll } from './RevealOnScroll';
import { SafeImage } from './SafeImage';

interface FeaturedBundleBannerProps {
  onAddBundle: (products: Product[]) => void;
  onQuickView: (product: Product) => void;
  onNavigate?: (route: PageRoute) => void;
}

export function FeaturedBundleBanner({
  onAddBundle,
  onQuickView,
  onNavigate,
}: FeaturedBundleBannerProps) {
  const { products } = useStore();
  const bundleItems = products.slice(0, 3);
  const combinedTotal = bundleItems.reduce((sum, p) => sum + p.price, 0);
  const studioSetPrice = Math.max(0, combinedTotal - 380);

  return (
    <section
      id="featured-set"
      className="bg-[#1D0B3B] text-white py-14 sm:py-18 border-y border-[#3B1785]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealOnScroll>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-5 space-y-5">
              <p className="text-xs tracking-[0.18em] uppercase font-bold text-[#C6B8FF]">
                Curated Atelier Set · Limited Kiln Batch
              </p>
              <h2 className="font-serif text-3xl sm:text-5xl font-bold leading-[1.04] text-balance">
                The Everyday Kitchen Trio.
              </h2>
              <p className="text-sm sm:text-base text-[#E0D7FE]/85 leading-relaxed">
                Pair our bestselling Sundari Terracotta Barni, Neem-Ash Stoneware
                Canister, and Thumb-Rest Morning Mug into one cohesive kitchen shelf
                upgrade—packed in a single honeycomb gift crate.
              </p>

              <div className="flex flex-wrap items-baseline gap-3 pt-1">
                <span className="text-2xl font-bold text-white tabular-nums">
                  {formatINR(studioSetPrice)}
                </span>
                <span className="text-sm text-white/45 line-through tabular-nums">
                  {formatINR(combinedTotal)}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#DCFCE7] text-[#166534] text-xs font-bold">
                  Save ₹380 + Free Express Packing
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onAddBundle(bundleItems)}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#7B5CFA] text-white text-sm font-semibold hover:bg-[#9277FF] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add 3-Piece Set to Cart</span>
                </button>
                <a
                  href={buildRouteHash({ page: 'shop', category: 'All' })}
                  onClick={(e) => {
                    if (onNavigate) {
                      e.preventDefault();
                      onNavigate({ page: 'shop', category: 'All' });
                    }
                  }}
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full border border-white/25 text-sm font-semibold text-white hover:border-white transition-colors whitespace-nowrap"
                >
                  <span>Shop Individually</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>

              <div className="pt-2 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-[#E0D7FE]/80">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#DCFCE7]" />
                  Ships Packed Today
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#DCFCE7]" />
                  100% Breakage Replacement
                </span>
              </div>
            </div>

            {/* 3-Piece Editorial Bundle Grid */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {bundleItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onQuickView(item)}
                  className="group text-left rounded-xl overflow-hidden bg-[#2C1458] border border-white/10 hover:border-[#9277FF] transition-all cursor-pointer"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-[#3B1785]">
                    <div className="w-full h-full transition-transform duration-500 group-hover:scale-105">
                      <SafeImage
                        src={item.primaryImage}
                        alt={item.title}
                        className={`w-full h-full object-cover ${
                          item.primaryCropClass ?? 'object-center'
                        }`}
                      />
                    </div>
                  </div>
                  <div className="p-4">
                    <p className="text-[11px] font-semibold text-[#C6B8FF]">{item.category}</p>
                    <p className="mt-1 font-sans text-base font-bold text-white leading-snug line-clamp-2">
                      {item.title}
                    </p>
                    <p className="mt-2 text-xs font-bold text-white/90 tabular-nums">
                      {formatINR(item.price)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}
