import { useState } from 'react';
import { Star } from 'lucide-react';
import { PRODUCTS, type Product } from '../data/catalog';
import type { PageRoute } from '../utils/router';
import { formatINR } from '../utils/storeLogic';
import { SafeImage } from './SafeImage';

interface EssentialsSectionProps {
  onNavigate: (route: PageRoute) => void;
  onAddToCart: (product: Product) => void;
  onQuickView?: (product: Product) => void;
}

type EssentialTab = 'bestsellers' | 'founders' | 'value' | 'new';

const TABS: Array<{ id: EssentialTab; label: string }> = [
  { id: 'bestsellers', label: 'Bestsellers' },
  { id: 'founders', label: "Founders' Favourite" },
  { id: 'value', label: 'Value Pack' },
  { id: 'new', label: 'Newly Launched' },
];

export function EssentialsSection({
  onNavigate,
  onAddToCart,
  onQuickView,
}: EssentialsSectionProps) {
  const [activeTab, setActiveTab] = useState<EssentialTab>('bestsellers');
  const [slideDirection, setSlideDirection] = useState<'next' | 'prev'>('next');
  const [selectedFinishes, setSelectedFinishes] = useState<Record<string, string>>({});

  const visibleProducts = (() => {
    switch (activeTab) {
      case 'bestsellers':
        return PRODUCTS.slice(0, 4);
      case 'founders':
        return [PRODUCTS[1], PRODUCTS[2], PRODUCTS[5], PRODUCTS[9]];
      case 'value':
        return [PRODUCTS[0], PRODUCTS[4], PRODUCTS[8], PRODUCTS[9]];
      case 'new':
        return [PRODUCTS[5], PRODUCTS[3], PRODUCTS[6], PRODUCTS[7]];
    }
  })();

  const handleSelectTab = (nextTab: EssentialTab) => {
    if (nextTab === activeTab) return;
    const currentIdx = TABS.findIndex((t) => t.id === activeTab);
    const nextIdx = TABS.findIndex((t) => t.id === nextTab);
    setSlideDirection(nextIdx >= currentIdx ? 'next' : 'prev');
    setActiveTab(nextTab);
  };

  return (
    <section className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 overflow-hidden">
      <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#1D0B3B] mb-6">
        Artisanal Clay Essentials
      </h2>

      {/* 4 Pill Filter Tabs */}
      <div
        role="tablist"
        aria-label="Essentials filter tabs"
        className="flex items-center gap-3 overflow-x-auto pb-2 mb-8"
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              type="button"
              aria-selected={isActive}
              onClick={() => handleSelectTab(tab.id)}
              className={`px-6 py-2.5 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 border transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#3B1785] text-white border-[#3B1785] shadow-sm'
                  : 'bg-white text-[#1D0B3B] border-[#C6B8FF] hover:border-[#3B1785]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 4-Column Soft-Lavender Cards with Fade-Slide */}
      <div
        key={activeTab}
        className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 ${
          slideDirection === 'next' ? 'animate-fade-slide-next' : 'animate-fade-slide-prev'
        }`}
      >
        {visibleProducts.map((product) => {
          const discountPercent = product.originalPrice
            ? Math.round(
                ((product.originalPrice - product.price) / product.originalPrice) *
                  100
              )
            : 0;
          const activeFinish =
            selectedFinishes[product.id] ??
            product.finishes?.[0]?.name ??
            product.material;

          return (
            <article
              key={product.id}
              className="flex flex-col rounded-2xl bg-[#F6F3FF] border border-[#E6DFFF] p-3 transition-shadow hover:shadow-md"
            >
              <button
                type="button"
                onClick={() =>
                  onQuickView
                    ? onQuickView(product)
                    : onNavigate({ page: 'product', productId: product.id })
                }
                aria-label={`Review ${product.title}`}
                className="relative aspect-[4/3] rounded-xl overflow-hidden bg-white mb-3 cursor-pointer"
              >
                <SafeImage
                  src={product.primaryImage}
                  alt={product.title}
                  className={`w-full h-full object-cover hover:scale-105 transition-transform duration-500 ${
                    product.primaryCropClass ?? 'object-center'
                  }`}
                />
                {product.highlight && (
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-[#3B1785] text-white text-[10px] font-bold uppercase tracking-wide">
                    {product.highlight}
                  </span>
                )}
              </button>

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

              <h3 className="text-sm font-bold text-[#1D0B3B] leading-snug">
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

              <p className="mt-1 text-[11px] text-[#1D0B3B]/65 line-clamp-2">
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
          );
        })}
      </div>
    </section>
  );
}
