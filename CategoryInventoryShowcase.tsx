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
      className="bg-[#fbf6de] py-10 sm:py-14"
    >
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12 sm:space-y-14">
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
              {/* Category Header + Explore Category CTA */}
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div className="flex items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className="w-8 h-8 rounded-full bg-white text-[#e1523c] shadow-[2px_2px_4px_rgba(16,57,72,0.12)] flex items-center justify-center shrink-0"
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <h2 className="font-serif text-[22px] sm:text-[32px] font-semibold text-[#083c5c]">
                    {cat.title}
                  </h2>
                  {categoryOffer && (
                    <span className="px-3 py-1 rounded-full bg-[#e1523c] text-[#fbf6de] text-[10px] font-semibold">
                      {categoryOffer.badgeText}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'shop', category: cat.id })}
                  className="inline-flex items-center gap-1.5 px-5 py-2 pravahya-btn-outline text-xs font-medium cursor-pointer"
                >
                  <span>Explore Category</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* 4-Item Grid (2x2 on mobile, 4-across on desktop) */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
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
                      className="group flex flex-col pravahya-card overflow-hidden transition-transform duration-300 hover:-translate-y-0.5"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          onNavigate({ page: 'product', productId: product.id })
                        }
                        aria-label={`View ${product.title}`}
                        className="relative aspect-[4/5] overflow-hidden bg-[#fbf6de] cursor-pointer"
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
                          <span className="absolute top-2.5 left-2.5 rounded-full bg-[#fbf6de] px-2.5 py-0.5 text-[11px] font-medium text-[#e1523c] shadow-xs">
                            Sale
                          </span>
                        )}
                      </button>

                      <div className="p-3 sm:p-4 flex flex-col flex-1 items-center text-center">
                        <button
                          type="button"
                          onClick={() =>
                            onNavigate({ page: 'product', productId: product.id })
                          }
                          className="flex items-center justify-center gap-1 text-[11px] text-[#083c5c]/75 mb-1 hover:text-[#e1523c] transition-colors cursor-pointer"
                        >
                          <Star className="w-3 h-3 fill-[#e1523c] text-[#e1523c]" />
                          <span className="tabular-nums font-medium">
                            {product.rating.toFixed(1)}
                          </span>
                          <span className="text-[#083c5c]/45">·</span>
                          <span className="truncate">{product.capacity}</span>
                        </button>

                        <h3 className="font-serif text-[14px] sm:text-[17px] font-semibold text-[#083c5c] leading-snug line-clamp-1 w-full">
                          <button
                            type="button"
                            onClick={() =>
                              onNavigate({ page: 'product', productId: product.id })
                            }
                            className="hover:text-[#e1523c] transition-colors cursor-pointer w-full truncate"
                          >
                            {product.title}
                          </button>
                        </h3>

                        <div className="mt-1.5 mb-3 flex flex-wrap items-center justify-center gap-1.5 tabular-nums">
                          {product.originalPrice && product.originalPrice > product.price && (
                            <span className="text-[11px] sm:text-xs line-through text-[#083c5c]/50">
                              {formatINR(product.originalPrice)}
                            </span>
                          )}
                          <span className="text-sm sm:text-base font-semibold text-[#083c5c]">
                            {formatINR(product.price)}
                          </span>
                          {discountPercent > 0 && (
                            <span className="px-1.5 py-0.5 rounded-[3px] bg-[#e0523c]/12 text-[#e0523c] text-[10px] font-semibold">
                              -{discountPercent}%
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          disabled={outOfStock}
                          onClick={() => handleAdd(product)}
                          className={`mt-auto w-full py-2 text-[11px] sm:text-[12px] uppercase tracking-[0.08em] font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-45 ${
                            justAdded
                              ? 'rounded-full bg-[#15803D] text-white'
                              : 'pravahya-btn-outline'
                          }`}
                        >
                          {outOfStock ? (
                            <span>Sold out</span>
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
                      </div>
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
