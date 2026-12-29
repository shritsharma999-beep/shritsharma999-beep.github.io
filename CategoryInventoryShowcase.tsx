import { useState, type ComponentType } from 'react';
import {
  ArrowRight,
  Check,
  Coffee,
  Flame,
  Flower2,
  Layers,
  ShoppingBag,
  Sparkles,
  Star,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Product } from '../data/catalog';
import type { PageRoute } from '../utils/router';
import {
  calculateDiscountPercent,
  calculateProductStock,
  formatINR,
} from '../utils/storeLogic';
import { SafeImage } from './SafeImage';

interface CategoryInventoryShowcaseProps {
  onNavigate: (route: PageRoute) => void;
  onAddToCart: (product: Product, selectedColor?: string) => void;
}

function getCategoryIcon(catId: string): ComponentType<{ className?: string }> {
  const lower = catId.toLowerCase();
  if (lower.includes('clay')) return Flame;
  if (lower.includes('ceramic')) return Layers;
  if (lower.includes('cup') || lower.includes('mug')) return Coffee;
  if (lower.includes('decor') || lower.includes('vase')) return Flower2;
  return Sparkles;
}

export function CategoryInventoryShowcase({
  onNavigate,
  onAddToCart,
}: CategoryInventoryShowcaseProps) {
  const { categories, products, offers } = useStore();
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);

  const handleAdd = (product: Product) => {
    setRecentlyAddedId(product.id);
    onAddToCart(product, product.finishes?.[0]?.name);
    window.setTimeout(() => {
      setRecentlyAddedId((prev) => (prev === product.id ? null : prev));
    }, 1100);
  };

  return (
    <section
      aria-label="Category inventory showcase"
      className="bg-white py-6 sm:py-8 border-t border-[#ECE4FF]"
    >
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
        {categories.map((cat) => {
          if (cat.id === 'Clay Jars') return null;

          const categoryItems = products
            .filter((product) => product.category === cat.id)
            .slice(0, 4);

          if (categoryItems.length === 0) return null;

          const Icon = getCategoryIcon(cat.id);
          const categoryOffer = offers.find(
            (o) =>
              o.active &&
              o.targetType === 'category' &&
              o.targetId === cat.id
          );

          return (
            <div key={cat.id} className="animate-product-fade-slide">
              {/* Category Header + Compatible Icon + Explore Category Redirect */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 mb-3 sm:mb-3.5">
                <div className="flex items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className="w-8 h-8 rounded-xl bg-[#EFEAFC] border border-[#E0D7FE] text-[#3B1785] flex items-center justify-center shrink-0"
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <h2 className="font-serif text-lg sm:text-2xl font-bold text-[#1D0B3B]">
                    {cat.title}
                  </h2>
                  {categoryOffer && (
                    <span className="px-2.5 py-0.5 rounded-full bg-[#DCFCE7] text-[#15803D] text-[10px] font-bold">
                      {categoryOffer.badgeText}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'shop', category: cat.id })}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-[#4A23A6] bg-white text-[#4A23A6] text-xs font-semibold hover:bg-[#4A23A6] hover:text-white transition-colors cursor-pointer"
                >
                  <span>Explore Category</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Compact 4-Item Grid (2x2 on mobile, 4-across on desktop) */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                {categoryItems.map((product) => {
                  const discountPercent = calculateDiscountPercent(
                    product.originalPrice,
                    product.price
                  );
                  const outOfStock = calculateProductStock(product) <= 0;
                  const justAdded = recentlyAddedId === product.id;

                  return (
                    <article
                      key={product.id}
                      className="group flex flex-col rounded-2xl bg-[#F6F3FF] border border-[#E0D7FE] p-2.5 sm:p-3 transition-all duration-300 hover:border-[#9277FF] hover:shadow-[0_12px_28px_-14px_rgba(59,23,133,0.22)]"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          onNavigate({ page: 'product', productId: product.id })
                        }
                        aria-label={`View ${product.title}`}
                        className="relative aspect-[4/3] rounded-xl overflow-hidden bg-white mb-2 cursor-pointer"
                      >
                        <div className="w-full h-full group-hover:scale-105 transition-transform duration-500">
                          <SafeImage
                            src={product.primaryImage}
                            alt={product.title}
                            className={`w-full h-full object-cover ${
                              product.primaryCropClass ?? 'object-center'
                            }`}
                          />
                        </div>

                        {discountPercent > 0 && (
                          <span className="absolute top-2 left-2 rounded-full bg-[#DCFCE7] px-2 py-0.5 text-[10px] font-bold text-[#15803D] shadow-xs">
                            {discountPercent}% OFF
                          </span>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          onNavigate({ page: 'product', productId: product.id })
                        }
                        className="flex items-center justify-between gap-1 text-[11px] text-[#1D0B3B]/70 mb-0.5 text-left hover:text-[#7B5CFA] transition-colors cursor-pointer"
                      >
                        <span className="truncate">{product.capacity}</span>
                        <span className="inline-flex items-center gap-0.5 shrink-0 font-semibold text-[#1D0B3B]">
                          <Star className="w-3 h-3 fill-[#1D0B3B] text-[#1D0B3B]" />
                          <span className="tabular-nums">
                            {product.rating.toFixed(1)}
                          </span>
                        </span>
                      </button>

                      <h3 className="text-xs sm:text-sm font-bold text-[#1D0B3B] leading-snug line-clamp-1">
                        <button
                          type="button"
                          onClick={() =>
                            onNavigate({ page: 'product', productId: product.id })
                          }
                          className="text-left hover:text-[#7B5CFA] transition-colors cursor-pointer w-full truncate"
                        >
                          {product.title}
                        </button>
                      </h3>

                      <div className="mt-1 mb-2.5 flex items-baseline gap-1.5 tabular-nums">
                        <span className="text-sm sm:text-base font-bold text-[#1D0B3B]">
                          {formatINR(product.price)}
                        </span>
                        {product.originalPrice && product.originalPrice > product.price && (
                          <span className="text-[11px] sm:text-xs line-through text-[#9277FF]/75">
                            {formatINR(product.originalPrice)}
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        disabled={outOfStock}
                        onClick={() => handleAdd(product)}
                        className={`mt-auto w-full py-1.5 sm:py-2 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-45 ${
                          justAdded
                            ? 'bg-[#15803D] text-white'
                            : 'bg-[#1D0B3B] text-white hover:bg-[#3B1785]'
                        }`}
                      >
                        {outOfStock ? (
                          <span>Out of Stock</span>
                        ) : justAdded ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Added</span>
                          </>
                        ) : (
                          <>
                            <ShoppingBag className="w-3.5 h-3.5" />
                            <span>Add to Cart</span>
                          </>
                        )}
                      </button>
                    </article>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
