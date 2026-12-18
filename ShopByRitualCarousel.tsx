import { useCallback, useEffect, useState, type CSSProperties } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, Eye, Star } from 'lucide-react';
import { PRODUCTS, type Product, type ProductCategory } from '../data/catalog';
import type { PageRoute } from '../utils/router';
import { formatINR } from '../utils/storeLogic';
import { SafeImage } from './SafeImage';

interface ShopByRitualCarouselProps {
  onNavigate: (route: PageRoute) => void;
  onAddToCart: (product: Product) => void;
  onQuickView?: (product: Product) => void;
}

const RITUAL_OPTIONS: Array<{
  id: string;
  label: string;
  category: ProductCategory;
  productIds: string[];
}> = [
  {
    id: 'spices',
    label: 'Spice & Grain Storage',
    category: 'Clay Jars',
    productIds: [
      'terracotta-handi-jar',
      'heirloom-spice-trio-jar',
      'raw-earthen-dahi-handi',
      'sage-ash-stoneware-canister',
      'fluted-pantry-ceramic-jar',
      'olive-grove-amphora-vessel',
    ],
  },
  {
    id: 'pantry',
    label: 'Coffee & Pantry Shelf',
    category: 'Ceramic Jars',
    productIds: [
      'sage-ash-stoneware-canister',
      'fluted-pantry-ceramic-jar',
      'olive-grove-amphora-vessel',
      'terracotta-handi-jar',
      'heirloom-spice-trio-jar',
      'kiln-thumb-mug-duo',
    ],
  },
  {
    id: 'mornings',
    label: 'Morning Chai & Kaapi',
    category: 'Cups',
    productIds: [
      'kiln-thumb-mug-duo',
      'terracotta-rust-espresso-cup',
      'fluted-pantry-ceramic-jar',
      'pinched-incense-ritual-dish',
      'sage-ash-stoneware-canister',
      'raw-earthen-dahi-handi',
    ],
  },
  {
    id: 'decor',
    label: 'Tabletop & Calm Alcoves',
    category: 'Home Decor',
    productIds: [
      'fluted-terracotta-vase',
      'pinched-incense-ritual-dish',
      'olive-grove-amphora-vessel',
      'sage-ash-stoneware-canister',
      'terracotta-handi-jar',
      'kiln-thumb-mug-duo',
    ],
  },
];

export function ShopByRitualCarousel({
  onNavigate,
  onAddToCart,
  onQuickView,
}: ShopByRitualCarouselProps) {
  const [ritualId, setRitualId] = useState(RITUAL_OPTIONS[0].id);
  const [selectedFinishes, setSelectedFinishes] = useState<Record<string, string>>({});
  const [isPaused, setIsPaused] = useState(false);

  const activeRitual =
    RITUAL_OPTIONS.find((r) => r.id === ritualId) ?? RITUAL_OPTIONS[0];
  const ritualProducts = activeRitual.productIds
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));

  const count = ritualProducts.length;
  const [trackIndex, setTrackIndex] = useState(count);
  const [enableTransition, setEnableTransition] = useState(true);

  const loopProducts = [...ritualProducts, ...ritualProducts, ...ritualProducts];
  const activeLogicalIndex = ((trackIndex % count) + count) % count;

  const handleNext = useCallback(() => {
    setEnableTransition(true);
    setTrackIndex((prev) => prev + 1);
  }, []);

  const handlePrev = useCallback(() => {
    setEnableTransition(true);
    setTrackIndex((prev) => prev - 1);
  }, []);

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      handleNext();
    }, 4200);
    return () => window.clearInterval(timer);
  }, [isPaused, handleNext, ritualId]);

  // Normalize infinite loop bounds invisibly after transition or immediately if reduced motion
  const normalizeBounds = useCallback(() => {
    if (trackIndex >= count * 2) {
      setEnableTransition(false);
      setTrackIndex(trackIndex - count);
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => setEnableTransition(true));
      });
    } else if (trackIndex < count) {
      setEnableTransition(false);
      setTrackIndex(trackIndex + count);
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => setEnableTransition(true));
      });
    }
  }, [trackIndex, count]);

  useEffect(() => {
    if (trackIndex >= count * 2 || trackIndex < count) {
      const safety = window.setTimeout(normalizeBounds, 540);
      return () => window.clearTimeout(safety);
    }
  }, [trackIndex, count, normalizeBounds]);

  const progressPercent = ((activeLogicalIndex + 1) / count) * 100;

  return (
    <section
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
      className="bg-[#F8F5FF] py-14 sm:py-16 border-y border-[#ECE4FF] overflow-hidden"
    >
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Control Column */}
          <div className="lg:col-span-3 pt-4">
            <h2 className="font-serif text-4xl sm:text-[2.65rem] font-bold leading-[1.06] text-[#1D0B3B]">
              Shop by <br />
              <span className="text-[#9277FF]">Ritual</span>
            </h2>
            <p className="mt-2.5 text-sm text-[#1D0B3B]/75">
              Find what works for your home
            </p>

            {/* Pill Dropdown */}
            <div className="mt-5 relative max-w-[230px]">
              <label htmlFor="ritual-concern-select" className="sr-only">
                Choose clay ritual
              </label>
              <select
                id="ritual-concern-select"
                value={ritualId}
                onChange={(e) => {
                  const nextId = e.target.value;
                  const nextRitual =
                    RITUAL_OPTIONS.find((r) => r.id === nextId) ?? RITUAL_OPTIONS[0];
                  setEnableTransition(false);
                  setRitualId(nextId);
                  setTrackIndex(nextRitual.productIds.length);
                  window.requestAnimationFrame(() => setEnableTransition(true));
                }}
                className="w-full appearance-none rounded-full bg-white border border-[#C6B8FF] pl-4 pr-10 py-2.5 text-xs font-medium text-[#1D0B3B] focus:outline-none focus:border-[#7B5CFA] cursor-pointer"
              >
                {RITUAL_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                aria-hidden="true"
                className="w-4 h-4 text-[#7B5CFA] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              />
            </div>

            {/* Circular Arrow Controls */}
            <div className="mt-5 flex items-center gap-3">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous ritual product"
                className="w-10 h-10 rounded-full bg-white border border-[#DFD6FE] text-[#1D0B3B] flex items-center justify-center hover:border-[#7B5CFA] hover:text-[#7B5CFA] hover:scale-105 transition-all cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next ritual product"
                className="w-10 h-10 rounded-full bg-white border border-[#DFD6FE] text-[#1D0B3B] flex items-center justify-center hover:border-[#7B5CFA] hover:text-[#7B5CFA] hover:scale-105 transition-all cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right Sliding Product Strip with Peek & Soft Edge Fades */}
          <div className="lg:col-span-9">
            <div
              key={ritualId}
              className="relative overflow-hidden animate-fade-slide-next"
            >
              <div
                onTransitionEnd={normalizeBounds}
                style={
                  {
                    '--track-index': trackIndex,
                    transform:
                      'translate3d(calc(var(--peek-w) - (var(--track-index) * var(--card-w))), 0, 0)',
                  } as CSSProperties
                }
                className={`flex items-stretch w-full ritual-carousel-track ${
                  enableTransition
                    ? 'transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]'
                    : ''
                }`}
              >
                {loopProducts.map((product, idx) => {
                  const discountPercent = product.originalPrice
                    ? Math.round(
                        ((product.originalPrice - product.price) /
                          product.originalPrice) *
                          100
                      )
                    : 0;
                  const activeFinish =
                    selectedFinishes[product.id] ??
                    product.finishes?.[0]?.name ??
                    product.material;

                  return (
                    <div
                      key={`${product.id}-${idx}`}
                      className="flex-[0_0_var(--card-w)] shrink-0 px-2"
                    >
                      <article className="group h-full flex flex-col rounded-2xl bg-white border border-[#DFD6FE] p-3.5 shadow-[0_6px_22px_-14px_rgba(29,11,59,0.18)] transition-all duration-300 hover:border-[#B6A1FF] hover:shadow-[0_12px_28px_-14px_rgba(59,23,133,0.22)]">
                        <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-[#F9F7FF] mb-3">
                          <button
                            type="button"
                            onClick={() =>
                              onQuickView
                                ? onQuickView(product)
                                : onNavigate({ page: 'product', productId: product.id })
                            }
                            aria-label={`Review ${product.title}`}
                            className="w-full h-full block cursor-pointer"
                          >
                            <SafeImage
                              src={product.primaryImage}
                              alt={product.title}
                              className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ${
                                product.primaryCropClass ?? 'object-center'
                              }`}
                            />
                          </button>

                          {onQuickView && (
                            <button
                              type="button"
                              onClick={() => onQuickView(product)}
                              aria-label={`Quick inspect ${product.title}`}
                              className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm border border-[#DFD6FE] text-[#1D0B3B] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 hover:bg-[#3B1785] hover:text-white cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            onQuickView
                              ? onQuickView(product)
                              : onNavigate({ page: 'product', productId: product.id })
                          }
                          className="flex items-center gap-1 text-xs text-[#1D0B3B] mb-1 w-fit hover:text-[#7B5CFA] transition-colors cursor-pointer"
                        >
                          <Star className="w-3.5 h-3.5 fill-[#1D0B3B] text-[#1D0B3B]" />
                          <span className="font-semibold tabular-nums">
                            {product.rating.toFixed(2)}
                          </span>
                          <span className="text-[#1D0B3B]/60">
                            ({product.reviewCount} reviews)
                          </span>
                        </button>

                        <h3 className="text-sm font-bold text-[#1D0B3B] leading-snug line-clamp-2 min-h-[2.45rem]">
                          <button
                            type="button"
                            onClick={() =>
                              onNavigate({ page: 'product', productId: product.id })
                            }
                            className="text-left hover:text-[#7B5CFA] transition-colors cursor-pointer"
                          >
                            {product.title}
                          </button>
                        </h3>

                        <p className="mt-1 text-[11px] text-[#1D0B3B]/65 line-clamp-2 min-h-[2rem]">
                          {product.material} | {product.capacity} | {product.dimensions}
                        </p>

                        <div className="mt-2.5 flex items-center gap-2 tabular-nums">
                          <span className="text-base font-bold text-[#1D0B3B]">
                            {formatINR(product.price)}
                          </span>
                          {product.originalPrice && (
                            <>
                              <span className="text-xs text-[#9277FF]/70 line-through">
                                {formatINR(product.originalPrice)}
                              </span>
                              <span className="px-2 py-0.5 rounded-full bg-[#DCFCE7] text-[#15803D] text-[10px] font-bold">
                                {discountPercent}% OFF
                              </span>
                            </>
                          )}
                        </div>

                        <div className="mt-auto pt-3 space-y-2.5">
                          <select
                            aria-label={`Select finish for ${product.title}`}
                            value={activeFinish}
                            onChange={(e) =>
                              setSelectedFinishes((prev) => ({
                                ...prev,
                                [product.id]: e.target.value,
                              }))
                            }
                            className="w-full rounded-xl border border-[#C6B8FF] bg-white px-3 py-2 text-xs text-[#1D0B3B] focus:outline-none focus:border-[#7B5CFA]"
                          >
                            {(product.finishes && product.finishes.length > 0
                              ? product.finishes.map((f) => f.name)
                              : [product.material]
                            ).map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>

                          <button
                            type="button"
                            onClick={() => onAddToCart(product)}
                            className="w-full py-2.5 rounded-full bg-[#1D0B3B] text-white text-xs font-semibold hover:bg-[#3B1785] transition-colors cursor-pointer"
                          >
                            Add to Cart
                          </button>
                        </div>
                      </article>
                    </div>
                  );
                })}
              </div>

              {/* Soft Edge Fades matching reference strip */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-14 bg-gradient-to-r from-[#F8F5FF] via-[#F8F5FF]/55 to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 w-20 sm:w-32 bg-gradient-to-l from-[#F8F5FF] via-[#F8F5FF]/80 to-transparent"
              />
            </div>

            <div className="mt-7 flex justify-center">
              <button
                type="button"
                onClick={() =>
                  onNavigate({ page: 'shop', category: activeRitual.category })
                }
                className="px-7 py-2.5 rounded-full border border-[#4A23A6] bg-white text-[#4A23A6] text-xs font-semibold hover:bg-[#4A23A6] hover:text-white transition-colors cursor-pointer"
              >
                View Collection
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Progress Indicator */}
        <div className="mt-8 flex items-center gap-4">
          <span className="text-xs font-medium text-[#1D0B3B]/75 tabular-nums shrink-0">
            0{activeLogicalIndex + 1} / 0{count}
          </span>
          <div className="flex-1 h-[2px] bg-[#DFD6FE] rounded-full overflow-hidden">
            <div
              style={{ width: `${progressPercent}%` }}
              className="h-full bg-[#3B1785] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
