import { useState } from 'react';
import {
  ArrowUpDown,
  Check,
  ChevronRight,
  Eye,
  Heart,
  ShoppingBag,
  Star,
  X,
  Zap,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Product, ProductCategory } from '../data/catalog';
import type { PageRoute } from '../utils/router';
import {
  calculateDiscountPercent,
  calculateProductStock,
  formatINR,
  type SortOption,
} from '../utils/storeLogic';
import { RevealOnScroll } from './RevealOnScroll';
import { SafeImage } from './SafeImage';

interface ProductShowcaseProps {
  products: Product[];
  activeCategory: 'All' | ProductCategory;
  onCategoryChange: (cat: 'All' | ProductCategory) => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  searchQuery: string;
  onClearSearch: () => void;
  wishlistIds: string[];
  onlyWishlist: boolean;
  onToggleWishlistFilter: () => void;
  onToggleWishlist: (productId: string) => void;
  onQuickView: (product: Product) => void;
  onOpenProduct?: (product: Product) => void;
  onAddToCart: (product: Product, selectedColor?: string) => void;
  onBuyNow: (product: Product, selectedColor?: string) => void;
  showBreadcrumb?: boolean;
  compactHeader?: boolean;
  onNavigate?: (route: PageRoute) => void;
}

export function ProductShowcase({
  products,
  activeCategory,
  onCategoryChange,
  sortBy,
  onSortChange,
  searchQuery,
  onClearSearch,
  wishlistIds,
  onlyWishlist,
  onToggleWishlistFilter,
  onToggleWishlist,
  onQuickView,
  onOpenProduct,
  onAddToCart,
  onBuyNow,
  showBreadcrumb = false,
  compactHeader = false,
  onNavigate,
}: ProductShowcaseProps) {
  const { categories: storeCategories } = useStore();
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);
  const [selectedFinishes, setSelectedFinishes] = useState<Record<string, string>>({});

  const categoriesList: Array<'All' | ProductCategory> = [
    'All',
    ...storeCategories.map((c) => c.id),
  ];

  const handleCardAdd = (product: Product) => {
    const color =
      selectedFinishes[product.id] ?? product.finishes?.[0]?.name ?? product.material;
    setRecentlyAddedId(product.id);
    onAddToCart(product, color);
    window.setTimeout(() => {
      setRecentlyAddedId((prev) => (prev === product.id ? null : prev));
    }, 1200);
  };

  return (
    <section
      id="shop"
      className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 ${
        compactHeader ? 'py-12 sm:py-14' : 'py-10 sm:py-14'
      }`}
    >
      {showBreadcrumb && onNavigate && (
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs text-[#1D0B3B]/65 mb-6"
        >
          <button
            type="button"
            onClick={() => onNavigate({ page: 'home' })}
            className="hover:text-[#7B5CFA] transition-colors cursor-pointer"
          >
            Home
          </button>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          <button
            type="button"
            onClick={() => onCategoryChange('All')}
            className={`transition-colors cursor-pointer ${
              activeCategory === 'All'
                ? 'font-semibold text-[#1D0B3B]'
                : 'hover:text-[#7B5CFA]'
            }`}
          >
            Shop
          </button>
          {activeCategory !== 'All' && (
            <>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="font-semibold text-[#1D0B3B]">{activeCategory}</span>
            </>
          )}
        </nav>
      )}

      {!compactHeader && (
        <RevealOnScroll>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-7">
            <div>
              <p className="text-xs tracking-[0.16em] uppercase font-bold text-[#7B5CFA] mb-1.5">
                Shop Clay Vibes Tavishi
              </p>
              {showBreadcrumb ? (
                <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#1D0B3B] text-balance">
                  Handcrafted Vessels &amp; <span className="text-[#9277FF]">Tableware</span>
                </h1>
              ) : (
                <h2 className="font-serif text-3xl sm:text-5xl font-bold text-[#1D0B3B] text-balance">
                  Handcrafted Vessels &amp; <span className="text-[#9277FF]">Tableware</span>
                </h2>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {searchQuery.trim() && (
                <button
                  type="button"
                  onClick={onClearSearch}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F6F3FF] border border-[#C6B8FF] text-xs font-semibold text-[#1D0B3B] hover:border-[#3B1785] transition-colors cursor-pointer"
                >
                  <span>Search: “{searchQuery.trim()}”</span>
                  <X className="w-3.5 h-3.5" />
                </button>
              )}

              <button
                type="button"
                onClick={onToggleWishlistFilter}
                aria-pressed={onlyWishlist}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  onlyWishlist
                    ? 'bg-[#3B1785] text-white border-[#3B1785]'
                    : 'bg-[#F6F3FF] text-[#1D0B3B] border-[#C6B8FF] hover:border-[#3B1785]'
                }`}
              >
                <Heart className={`w-3.5 h-3.5 ${onlyWishlist ? 'fill-current' : ''}`} />
                <span>Saved ({wishlistIds.length})</span>
              </button>

              <div className="relative inline-flex items-center">
                <ArrowUpDown
                  aria-hidden="true"
                  className="w-3.5 h-3.5 text-[#3B1785] absolute left-3.5 pointer-events-none"
                />
                <label htmlFor="product-sort-select" className="sr-only">
                  Sort products
                </label>
                <select
                  id="product-sort-select"
                  value={sortBy}
                  onChange={(e) => onSortChange(e.target.value as SortOption)}
                  className="pl-9 pr-8 py-2 rounded-full bg-[#F6F3FF] text-xs font-semibold text-[#1D0B3B] border border-[#C6B8FF] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7B5CFA] cursor-pointer"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>
            </div>
          </div>
        </RevealOnScroll>
      )}

      {/* Rounded Category Pill Filter Buttons */}
      <div
        role="tablist"
        aria-label="Filter products by category"
        className="flex items-center gap-2.5 sm:gap-3 overflow-x-auto py-2 mb-8"
      >
        {categoriesList.map((category) => {
          const active = activeCategory === category;
          return (
            <button
              key={category}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => onCategoryChange(category)}
              className={`inline-flex items-center justify-center px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 border transition-all duration-200 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B5CFA] ${
                active
                  ? 'bg-[#3B1785] text-white border-[#3B1785] shadow-[0_8px_18px_-6px_rgba(59,23,133,0.45)]'
                  : 'bg-[#F6F3FF] text-[#1D0B3B] border-[#C6B8FF] hover:border-[#3B1785] hover:bg-[#EFEAFC]'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Product Grid or Clean Empty State */}
      {products.length === 0 ? (
        <div className="rounded-2xl bg-[#F6F3FF] border border-[#E0D7FE] p-12 text-center">
          <p className="font-serif text-2xl font-bold text-[#1D0B3B] mb-2">
            No vessels match your current selection
          </p>
          <p className="text-sm text-[#1D0B3B]/65 mb-6">
            Try clearing your search filter or switching back to all handcrafted pieces.
          </p>
          <button
            type="button"
            onClick={() => {
              onCategoryChange('All');
              onClearSearch();
              if (onlyWishlist) onToggleWishlistFilter();
            }}
            className="px-6 py-2.5 rounded-full bg-[#1D0B3B] text-white text-xs font-semibold hover:bg-[#3B1785] transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div
          key={`${activeCategory}-${sortBy}-${onlyWishlist}-${searchQuery.trim()}`}
          data-testid="product-grid"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-8 animate-product-fade-slide"
        >
          {products.map((product, index) => {
            const isWishlisted = wishlistIds.includes(product.id);
            const justAdded = recentlyAddedId === product.id;
            const activeFinishName =
              selectedFinishes[product.id] ?? product.finishes?.[0]?.name ?? product.material;
            const discountPercent = calculateDiscountPercent(
              product.originalPrice,
              product.price
            );
            const outOfStock = calculateProductStock(product) <= 0;

            return (
              <RevealOnScroll key={product.id} delayMs={(index % 3) * 50}>
                <article className="group flex flex-col h-full rounded-2xl bg-[#F6F3FF] border border-[#E0D7FE] p-4 transition-all duration-300 hover:border-[#9277FF] hover:shadow-[0_14px_32px_-16px_rgba(29,11,59,0.2)]">
                  {/* Image Container */}
                  <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-white">
                    <button
                      type="button"
                      onClick={() =>
                        onOpenProduct ? onOpenProduct(product) : onQuickView(product)
                      }
                      aria-label={`View ${product.title}`}
                      className="block w-full h-full text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#7B5CFA] cursor-pointer"
                    >
                      <div className="w-full h-full transition-all duration-700 ease-out group-hover:opacity-0 group-hover:scale-105">
                        <SafeImage
                          src={product.primaryImage}
                          alt={product.title}
                          className={`w-full h-full object-cover ${
                            product.primaryCropClass ?? 'object-center'
                          }`}
                        />
                      </div>
                      <div className="absolute inset-0 w-full h-full opacity-0 transition-all duration-700 ease-out group-hover:opacity-100 group-hover:scale-105">
                        <SafeImage
                          src={product.secondaryImage}
                          alt={`${product.title} alternate view`}
                          className={`w-full h-full object-cover ${
                            product.secondaryCropClass ?? 'object-center'
                          }`}
                        />
                      </div>
                    </button>

                    {discountPercent > 0 && (
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#DCFCE7] text-[#166534] text-[11px] font-bold">
                        {discountPercent}% OFF
                      </span>
                    )}

                    {/* Top Right Actions: Quick View & Wishlist */}
                    <div className="absolute top-3 right-3 flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onQuickView(product)}
                        aria-label={`Inspect ${product.title}`}
                        className="w-9 h-9 rounded-full bg-white/95 backdrop-blur-sm text-[#1D0B3B] border border-[#E0D7FE] flex items-center justify-center hover:bg-[#3B1785] hover:text-white transition-colors cursor-pointer"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleWishlist(product.id)}
                        aria-label={
                          isWishlisted
                            ? `Remove ${product.title} from wishlist`
                            : `Save ${product.title} to wishlist`
                        }
                        aria-pressed={isWishlisted}
                        className={`w-9 h-9 rounded-full backdrop-blur-sm border flex items-center justify-center transition-all duration-200 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#7B5CFA] ${
                          isWishlisted
                            ? 'bg-[#3B1785] text-white border-[#3B1785]'
                            : 'bg-white/95 text-[#1D0B3B] border-[#E0D7FE] hover:text-[#7B5CFA]'
                        }`}
                      >
                        <Heart
                          className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`}
                        />
                      </button>
                    </div>
                  </div>

                  {/* Product Merchandising Details */}
                  <div className="pt-4 px-0.5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs text-[#1D0B3B]/65">
                        <div className="flex items-center gap-1.5 truncate">
                          <span>{product.material}</span>
                          <span aria-hidden="true">|</span>
                          <span>{product.capacity}</span>
                          {product.highlight && (
                            <>
                              <span aria-hidden="true">|</span>
                              <span className="font-semibold text-[#7B5CFA]">
                                {product.highlight}
                              </span>
                            </>
                          )}
                        </div>

                        <span className="inline-flex items-center gap-1 text-[#1D0B3B] font-semibold tabular-nums shrink-0">
                          <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                          <span>{product.rating.toFixed(1)}</span>
                          <span className="text-[#1D0B3B]/50">
                            ({product.reviewCount})
                          </span>
                        </span>
                      </div>

                      <h3 className="mt-1.5 font-sans text-lg font-bold text-[#1D0B3B] leading-snug">
                        <button
                          type="button"
                          onClick={() =>
                            onOpenProduct ? onOpenProduct(product) : onQuickView(product)
                          }
                          className="text-left hover:text-[#3B1785] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#7B5CFA] rounded cursor-pointer"
                        >
                          {product.title}
                        </button>
                      </h3>

                      {/* Price & Finish Swatches Row */}
                      <div className="mt-2.5 flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-baseline gap-2 tabular-nums">
                          <span className="text-base font-bold text-[#1D0B3B]">
                            {formatINR(product.price)}
                          </span>
                          {product.originalPrice && (
                            <span className="text-xs text-[#1D0B3B]/45 line-through">
                              {formatINR(product.originalPrice)}
                            </span>
                          )}
                        </div>

                        {product.finishes && product.finishes.length > 0 && (
                          <div className="flex items-center gap-2 min-w-0">
                            {activeFinishName && (
                              <span
                                data-testid={`active-finish-${product.id}`}
                                className="text-[11px] font-medium text-[#1D0B3B]/70 truncate max-w-[105px]"
                              >
                                {activeFinishName}
                              </span>
                            )}
                            <div
                              className="flex items-center gap-1.5 shrink-0"
                              role="group"
                              aria-label={`Select glaze or clay finish for ${product.title}`}
                            >
                              {product.finishes.map((finish) => {
                                const isActive = activeFinishName === finish.name;
                                return (
                                  <button
                                    key={finish.name}
                                    type="button"
                                    onClick={() =>
                                      setSelectedFinishes((prev) => ({
                                        ...prev,
                                        [product.id]: finish.name,
                                      }))
                                    }
                                    title={finish.name}
                                    aria-label={finish.name}
                                    aria-pressed={isActive}
                                    style={{ backgroundColor: finish.hex }}
                                    className={`w-4 h-4 rounded-full border transition-all cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#7B5CFA] ${
                                      isActive
                                        ? 'border-[#1D0B3B] ring-2 ring-[#7B5CFA] ring-offset-1 ring-offset-[#F6F3FF] scale-110'
                                        : 'border-[#1D0B3B]/25 hover:scale-110'
                                    }`}
                                  />
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Conversion CTAs */}
                    <div className="mt-4 pt-3 border-t border-[#E0D7FE] flex items-center gap-2">
                      <button
                        type="button"
                        disabled={outOfStock}
                        onClick={() => handleCardAdd(product)}
                        className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer disabled:opacity-45 ${
                          justAdded
                            ? 'bg-[#166534] text-white'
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

                      <button
                        type="button"
                        disabled={outOfStock}
                        onClick={() => onBuyNow(product, activeFinishName)}
                        className="inline-flex items-center justify-center gap-1 py-2.5 px-4 rounded-xl border border-[#C6B8FF] bg-white text-[#1D0B3B] text-xs font-semibold hover:border-[#3B1785] hover:bg-[#EFEAFC] disabled:opacity-45 transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <Zap className="w-3.5 h-3.5 text-[#7B5CFA]" />
                        <span>Buy Now</span>
                      </button>
                    </div>
                  </div>
                </article>
              </RevealOnScroll>
            );
          })}
        </div>
      )}
    </section>
  );
}
