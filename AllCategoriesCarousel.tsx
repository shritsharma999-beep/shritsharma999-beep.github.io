import { useCallback, useEffect, useMemo, useState, type CSSProperties } from 'react';
import { ChevronLeft, ChevronRight, Eye, Star } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Product } from '../data/catalog';
import type { PageRoute } from '../utils/router';
import {
  calculateDiscountPercent,
  calculateProductStock,
  formatINR,
  shuffleProducts,
} from '../utils/storeLogic';
import { SafeImage } from './SafeImage';

interface AllCategoriesCarouselProps {
  onNavigate: (route: PageRoute) => void;
  onAddToCart: (product: Product, selectedColor?: string) => void;
  onQuickView: (product: Product) => void;
}

export function AllCategoriesCarousel({
  onNavigate,
  onAddToCart,
  onQuickView,
}: AllCategoriesCarouselProps) {
  const { products, offers } = useStore();
  const [shuffledOrderIds, setShuffledOrderIds] = useState<string[]>(() =>
    shuffleProducts(products).map((p) => p.id)
  );
  const [selectedFinishes, setSelectedFinishes] = useState<Record<string, string>>({});
  const [isPaused, setIsPaused] = useState(false);

  // Sync live product additions/removals while preserving shuffled browsing order
  useEffect(() => {
    setShuffledOrderIds((prev) => {
      const validIds = new Set(products.map((p) => p.id));
      const kept = prev.filter((id) => validIds.has(id));
      const existingSet = new Set(kept);
      const newlyAdded = products.filter((p) => !existingSet.has(p.id)).map((p) => p.id);
      return [...newlyAdded, ...kept];
    });
  }, [products]);

  const orderedProducts = useMemo(() => {
    const map = new Map(products.map((p) => [p.id, p]));
    const resolved = shuffledOrderIds
      .map((id) => map.get(id))
      .filter((p): p is Product => Boolean(p));
    return (resolved.length > 0 ? resolved : products).filter(
      (product) => product.category !== 'Clay Jars'
    );
  }, [products, shuffledOrderIds]);

  const count = Math.max(1, orderedProducts.length);
  const [trackIndex, setTrackIndex] = useState(count);
  const [enableTransition, setEnableTransition] = useState(true);

  const loopProducts = [
    ...orderedProducts,
    ...orderedProducts,
    ...orderedProducts,
  ];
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
    if (isPaused || orderedProducts.length <= 1) return;
    const timer = window.setInterval(() => {
      handleNext();
    }, 3800);
    return () => window.clearInterval(timer);
  }, [isPaused, handleNext, orderedProducts.length]);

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

  if (orderedProducts.length === 0) return null;

  const progressPercent = ((activeLogicalIndex + 1) / count) * 100;

  return (
    <section
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
      aria-label="Shuffled vessels from all categories"
      className="bg-[#fbf6de] py-10 sm:py-14 overflow-hidden animate-product-fade-slide"
    >
      <div className="max-w-[1440px] mx-auto px-2 sm:px-6 lg:px-8">
        <h2 className="font-serif text-[28px] sm:text-[42px] font-semibold text-center text-[#083c5c] mb-7 sm:mb-9 tracking-[0.015em]">
          Top <span className="text-[#e1523c]">picks</span>
        </h2>
        <div className="relative overflow-hidden">
          <div
            onTransitionEnd={normalizeBounds}
            style={
              {
                '--track-index': trackIndex,
                transform:
                  'translate3d(calc(var(--peek-w) - (var(--track-index) * var(--card-w))), 0, 0)',
              } as CSSProperties
            }
            className={`flex items-stretch w-full all-categories-track ${
              enableTransition
                ? 'transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]'
                : ''
            }`}
          >
            {loopProducts.map((product, idx) => {
              const discountPercent = calculateDiscountPercent(
                product.originalPrice,
                product.price
              );
              const totalStock = calculateProductStock(product);
              const outOfStock = totalStock <= 0;
              const activeFinish =
                selectedFinishes[product.id] ??
                product.finishes?.[0]?.name ??
                product.material;

              const matchingOffer = offers.find(
                (o) =>
                  o.active &&
                  ((o.targetType === 'product' && o.targetId === product.id) ||
                    (o.targetType === 'category' && o.targetId === product.category))
              );

              const relativeOffset = idx - trackIndex;
              const isFocusedCard = relativeOffset === 0 || relativeOffset === 1;

              return (
                <div
                  key={`${product.id}-${idx}`}
                  className={`flex-[0_0_var(--card-w)] shrink-0 px-2 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isFocusedCard
                      ? 'opacity-100 scale-100'
                      : 'opacity-80 scale-[0.985]'
                  }`}
                >
                  <article className="group h-full flex flex-col rounded-[6px] bg-white shadow-[4px_4px_5px_0px_rgba(16,57,72,0.15)] overflow-hidden transition-transform duration-300 hover:-translate-y-0.5">
                    <div className="relative aspect-[4/5] overflow-hidden bg-[#fbf6de]">
                      <button
                        type="button"
                        onClick={() =>
                          onNavigate({ page: 'product', productId: product.id })
                        }
                        aria-label={`View ${product.title}`}
                        className="w-full h-full block cursor-pointer"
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
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          onNavigate({ page: 'shop', category: product.category })
                        }
                        className="absolute top-2.5 left-2.5 px-3 py-1 rounded-full bg-[#fbf6de] text-[11px] font-medium text-[#e1523c] hover:bg-[#e1523c] hover:text-[#fcfcfc] transition-colors cursor-pointer"
                      >
                        {product.category}
                      </button>

                      {matchingOffer && (
                        <span className="absolute bottom-2 left-2 px-2.5 py-0.5 rounded-full bg-[#e1523c] text-[#fbf6de] text-[10px] font-semibold">
                          {matchingOffer.badgeText}
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => onQuickView(product)}
                        aria-label={`Quick view ${product.title}`}
                        className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-[#fbf6de]/95 text-[#083c5c] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 hover:bg-[#e1523c] hover:text-white cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="p-4 flex flex-col flex-1 items-center text-center">
                      <button
                        type="button"
                        onClick={() =>
                          onNavigate({ page: 'product', productId: product.id })
                        }
                        className="flex items-center justify-center gap-1 text-xs text-[#083c5c]/80 mb-1.5 hover:text-[#e1523c] transition-colors cursor-pointer"
                      >
                        <Star className="w-3.5 h-3.5 fill-[#e1523c] text-[#e1523c]" />
                        <span className="font-semibold tabular-nums">
                          {product.rating.toFixed(1)}
                        </span>
                        <span className="text-[#083c5c]/55">
                          ({product.reviewCount})
                        </span>
                      </button>

                      <h3 className="font-serif text-[16px] sm:text-[18px] font-semibold text-[#083c5c] leading-snug line-clamp-2 min-h-[2.6rem]">
                        <button
                          type="button"
                          onClick={() =>
                            onNavigate({ page: 'product', productId: product.id })
                          }
                          className="text-center hover:text-[#e1523c] transition-colors cursor-pointer"
                        >
                          {product.title}
                        </button>
                      </h3>

                      <div className="mt-2 flex flex-wrap items-center justify-center gap-2 tabular-nums">
                        {product.originalPrice && product.originalPrice > product.price && (
                          <span className="text-xs text-[#083c5c]/50 line-through">
                            {formatINR(product.originalPrice)}
                          </span>
                        )}
                        <span className="text-base font-semibold text-[#083c5c]">
                          {formatINR(product.price)}
                        </span>
                        {product.originalPrice && product.originalPrice > product.price && (
                          <span className="px-1.5 py-0.5 rounded-[3px] bg-[#e0523c]/12 text-[#e0523c] text-[11px] font-semibold">
                            -{discountPercent}%
                          </span>
                        )}
                      </div>

                      <div className="mt-auto pt-3.5 w-full space-y-2.5">
                        <select
                          aria-label={`Select finish for ${product.title}`}
                          value={activeFinish}
                          onChange={(e) =>
                            setSelectedFinishes((prev) => ({
                              ...prev,
                              [product.id]: e.target.value,
                            }))
                          }
                          className="w-full rounded-[2px] border border-[#083c5c]/20 bg-white px-3 py-1.5 text-xs text-[#083c5c] focus:outline-none focus:border-[#e1523c]"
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
                          disabled={outOfStock}
                          onClick={() => onAddToCart(product, activeFinish)}
                          className="w-full py-2.5 pravahya-btn-outline text-[12px] uppercase tracking-[0.08em] font-medium disabled:opacity-45 cursor-pointer"
                        >
                          {outOfStock ? 'Sold out' : 'Add to Cart'}
                        </button>
                      </div>
                    </div>
                  </article>
                </div>
              );
            })}
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-20 bg-gradient-to-r from-[#fbf6de] via-[#fbf6de]/60 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-16 sm:w-36 bg-gradient-to-l from-[#fbf6de] via-[#fbf6de]/80 to-transparent"
          />

          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous shuffled vessel"
            className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white text-[#083c5c] shadow-[2px_2px_6px_rgba(16,57,72,0.18)] flex items-center justify-center hover:bg-[#e1523c] hover:text-white transition-all cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next shuffled vessel"
            className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white text-[#083c5c] shadow-[2px_2px_6px_rgba(16,57,72,0.18)] flex items-center justify-center hover:bg-[#e1523c] hover:text-white transition-all cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => onNavigate({ page: 'shop', category: 'All' })}
            className="px-8 py-2.5 pravahya-btn-primary text-sm font-medium cursor-pointer"
          >
            Shop All Categories
          </button>
        </div>

        <div className="mt-5 max-w-4xl mx-auto px-4 flex items-center gap-4">
          <span className="text-xs font-medium text-[#083c5c]/75 tabular-nums shrink-0">
            {String(activeLogicalIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
          </span>
          <div className="flex-1 h-[2px] bg-[#083c5c]/15 rounded-full overflow-hidden">
            <div
              style={{ width: `${progressPercent}%` }}
              className="h-full bg-[#e1523c] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
