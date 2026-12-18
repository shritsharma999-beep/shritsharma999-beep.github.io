import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Heart,
  Menu,
  PackageCheck,
  Plus,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Product, ProductCategory } from '../data/catalog';
import type { PageRoute } from '../utils/router';
import { SafeImage } from './SafeImage';

export type ActiveDockPanel = 'none' | 'saved' | 'cart' | 'browse';

interface AmazonBottomBarProps {
  currentRoute: PageRoute;
  activePanel: ActiveDockPanel;
  cartCount: number;
  wishlistIds: string[];
  ordersCount: number;
  onNavigate: (route: PageRoute) => void;
  onToggleSaved: () => void;
  onToggleCart: () => void;
  onToggleBrowse: () => void;
  onCloseBrowse: () => void;
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
}

type DockSlot = 'home' | 'saved' | 'cart' | 'track' | 'browse';

function AmazonHomeIcon({ active }: { active: boolean }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      className={`w-6 h-6 transition-transform duration-200 ${active ? 'scale-110' : ''}`}
      aria-hidden="true"
    >
      <path
        d="M5 11.5L14 4L23 11.5V21C23 22.1 22.1 23 21 23H7C5.9 23 5 22.1 5 21V11.5Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M11 23V15.5C11 14.95 11.45 14.5 12 14.5H16C16.55 14.5 17 14.95 17 15.5V23"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path
        d="M5.5 25.5C9.5 27.6 18.5 27.6 22.5 25.5"
        stroke={active ? '#7B5CFA' : 'currentColor'}
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function AmazonCartIcon({ count, active }: { count: number; active: boolean }) {
  return (
    <div
      className={`relative w-7 h-6 flex items-center justify-center transition-transform duration-200 ${
        active ? 'scale-110' : ''
      }`}
    >
      <svg viewBox="0 0 30 26" fill="none" className="w-7 h-6" aria-hidden="true">
        <path
          d="M2 3H6.2L9.2 17.5H23.2L26.5 7.5H8"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="11" cy="22.5" r="2" fill="currentColor" />
        <circle cx="21.5" cy="22.5" r="2" fill="currentColor" />
      </svg>
      <span
        data-testid="cart-count-badge"
        className="absolute -top-1 left-1/2 -translate-x-1/4 min-w-[16px] h-[16px] px-1 rounded-full bg-[#1D0B3B] text-white text-[10px] font-extrabold tabular-nums flex items-center justify-center shadow-sm"
      >
        {count}
      </span>
    </div>
  );
}

export function AmazonBottomBar({
  currentRoute,
  activePanel,
  cartCount,
  wishlistIds,
  ordersCount,
  onNavigate,
  onToggleSaved,
  onToggleCart,
  onToggleBrowse,
  onCloseBrowse,
  onAddToCart,
  onToggleWishlist,
}: AmazonBottomBarProps) {
  const { categories: storeCategories, products: storeProducts } = useStore();
  const [selectedCat, setSelectedCat] = useState<'All' | ProductCategory>('All');
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const [animatingTabKey, setAnimatingTabKey] = useState(0);
  const [isSliding, setIsSliding] = useState(false);

  const allCategoryTabs: Array<'All' | ProductCategory> = useMemo(
    () => ['All', ...storeCategories.map((c) => c.id)],
    [storeCategories]
  );

  const browseOpen = activePanel === 'browse';

  const activeSlot: DockSlot = useMemo(() => {
    if (activePanel === 'saved') return 'saved';
    if (activePanel === 'cart') return 'cart';
    if (activePanel === 'browse') return 'browse';
    if (currentRoute.page === 'track-orders') return 'track';
    if (currentRoute.page === 'home') return 'home';
    return 'browse';
  }, [activePanel, currentRoute.page]);

  useEffect(() => {
    setIsSliding(true);
    const t = window.setTimeout(() => setIsSliding(false), 180);
    return () => window.clearTimeout(t);
  }, [activeSlot]);

  useEffect(() => {
    if (!browseOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseBrowse();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [browseOpen, onCloseBrowse]);

  const activeIndex: Record<DockSlot, number> = {
    home: 0,
    saved: 1,
    cart: 2,
    track: 3,
    browse: 4,
  };

  const categorizedGroups = useMemo(() => {
    const categoriesToShow: ProductCategory[] =
      selectedCat === 'All'
        ? storeCategories.map((c) => c.id)
        : [selectedCat];

    return categoriesToShow.map((cat) => {
      const meta = storeCategories.find((t) => t.id === cat);
      return {
        category: cat,
        title: meta?.title ?? cat,
        subtitle: meta?.subtitle ?? '',
        items: storeProducts.filter((p) => p.category === cat),
      };
    });
  }, [selectedCat, storeCategories, storeProducts]);

  const handleSelectCat = (cat: 'All' | ProductCategory) => {
    setSelectedCat(cat);
    setAnimatingTabKey((k) => k + 1);
  };

  const handleQuickAdd = (product: Product) => {
    onAddToCart(product);
    setJustAddedId(product.id);
    window.setTimeout(() => setJustAddedId(null), 1100);
  };

  const goAndClose = (route: PageRoute) => {
    onCloseBrowse();
    onNavigate(route);
  };

  return (
    <>
      {/* Hidden-Until-Triggered Full-Screen Categorized All-Inventory View (Fast Slide + Motion Blur) */}
      {browseOpen && (
        <div
          className="animate-drawer-blur-up fixed inset-0 z-40 flex flex-col bg-white overflow-hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Categorized clay inventory browser"
        >
          {/* Header */}
          <div className="px-5 sm:px-8 lg:px-10 py-4 border-b border-[#EFEAFC] bg-gradient-to-r from-[#F8F5FF] via-white to-[#F6F3FF] flex items-center justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#7B5CFA]">
                Clay Vibes Tavishi · Complete Catalogue
              </p>
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#1D0B3B]">
                All Categories &amp; Handcrafted Inventory
              </h2>
            </div>
          </div>

          {/* Rounded Category Filter Strip */}
          <div className="px-5 sm:px-8 lg:px-10 py-3 border-b border-[#EFEAFC] bg-white">
            <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
              {allCategoryTabs.map((cat) => {
                const active = selectedCat === cat;
                const catMeta = storeCategories.find((c) => c.id === cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleSelectCat(cat)}
                    className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-200 cursor-pointer ${
                      active
                        ? 'bg-[#1D0B3B] text-white shadow-md scale-[1.02]'
                        : 'bg-[#F6F3FF] text-[#1D0B3B] border border-[#E0D7FE] hover:border-[#7B5CFA]'
                    }`}
                  >
                    {cat === 'All'
                      ? `All Categories (${storeProducts.length})`
                      : catMeta?.title ?? cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Categorized Inventory List (Motion-Blur Tab Slide Transition) */}
          <div
            key={`${selectedCat}-${animatingTabKey}`}
            className="animate-tab-blur-slide flex-1 overflow-y-auto px-5 sm:px-8 lg:px-10 py-6 pb-28 space-y-7 bg-[#FCFBFF]"
          >
              {categorizedGroups.map((group) => (
                <section key={group.category} aria-label={group.title}>
                  <div className="flex items-end justify-between gap-4 mb-3">
                    <div>
                      <h3 className="font-serif text-lg sm:text-xl font-bold text-[#1D0B3B]">
                        {group.title}{' '}
                        <span className="text-sm font-sans font-semibold text-[#7B5CFA]">
                          ({group.items.length})
                        </span>
                      </h3>
                      <p className="text-xs text-[#6B5D99]">{group.subtitle}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        goAndClose({ page: 'shop', category: group.category })
                      }
                      className="text-xs font-bold text-[#7B5CFA] hover:text-[#1D0B3B] whitespace-nowrap cursor-pointer"
                    >
                      Open Page →
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                    {group.items.map((product) => {
                      const isSaved = wishlistIds.includes(product.id);
                      const isJustAdded = justAddedId === product.id;
                      const discountPct =
                        product.originalPrice && product.originalPrice > product.price
                          ? Math.round(
                              ((product.originalPrice - product.price) /
                                product.originalPrice) *
                                100
                            )
                          : 0;

                      return (
                        <article
                          key={product.id}
                          className="group rounded-2xl bg-white border border-[#E6DFFF] p-3 flex gap-3 items-center shadow-xs hover:border-[#7B5CFA] hover:shadow-md transition-all"
                        >
                          <button
                            type="button"
                            onClick={() =>
                              goAndClose({ page: 'product', productId: product.id })
                            }
                            className="relative w-20 h-20 rounded-xl overflow-hidden bg-[#F6F3FF] shrink-0 cursor-pointer"
                          >
                            <div className="w-full h-full group-hover:scale-105 transition-transform duration-300">
                              <SafeImage
                                src={product.primaryImage}
                                alt={product.title}
                                className={`w-full h-full object-cover ${
                                  product.primaryCropClass ?? 'object-center'
                                }`}
                              />
                            </div>
                            {discountPct > 0 && (
                              <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded-full bg-[#DCFCE7] text-[#166534] text-[9px] font-bold">
                                {discountPct}% OFF
                              </span>
                            )}
                          </button>

                          <div className="flex-1 min-w-0">
                            <button
                              type="button"
                              onClick={() =>
                                goAndClose({ page: 'product', productId: product.id })
                              }
                              className="text-left text-xs font-bold text-[#1D0B3B] hover:text-[#7B5CFA] line-clamp-1 cursor-pointer"
                            >
                              {product.title}
                            </button>
                            <p className="text-[11px] text-[#6B5D99] line-clamp-1">
                              {product.material} · {product.capacity}
                            </p>

                            <div className="mt-1 flex items-baseline gap-1.5">
                              <span className="text-sm font-bold text-[#1D0B3B] tabular-nums">
                                ₹{product.price.toLocaleString('en-IN')}
                              </span>
                              {product.originalPrice && (
                                <span className="text-[11px] text-[#9E93C7] line-through tabular-nums">
                                  ₹{product.originalPrice.toLocaleString('en-IN')}
                                </span>
                              )}
                            </div>

                            <div className="mt-2 flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleQuickAdd(product)}
                                className={`flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-bold transition-colors cursor-pointer ${
                                  isJustAdded
                                    ? 'bg-[#15803D] text-white'
                                    : 'bg-[#1D0B3B] text-white hover:bg-[#7B5CFA]'
                                }`}
                              >
                                {isJustAdded ? (
                                  <>
                                    <Check className="w-3 h-3" />
                                    <span>Added</span>
                                  </>
                                ) : (
                                  <>
                                    <Plus className="w-3 h-3" />
                                    <span>Add Cart</span>
                                  </>
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => onToggleWishlist(product.id)}
                                aria-label={
                                  isSaved
                                    ? `Remove ${product.title} from saved pieces`
                                    : `Save ${product.title}`
                                }
                                className={`w-7 h-7 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                                  isSaved
                                    ? 'bg-[#FFF1EC] border-[#B85D3B] text-[#B85D3B]'
                                    : 'bg-[#F6F3FF] border-[#E0D7FE] text-[#1D0B3B] hover:border-[#7B5CFA]'
                                }`}
                              >
                                <Heart
                                  className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`}
                                />
                              </button>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
        </div>
      )}

      {/* Main Sticky Amazon-Style Bottom Functions Bar (Always Above Drawers) */}
      <nav
        aria-label="Amazon style quick functions bar"
        className="fixed bottom-2.5 sm:bottom-3.5 left-1/2 -translate-x-1/2 z-[60] w-[calc(100%-1.25rem)] max-w-[660px]"
      >
        <div className="relative rounded-2xl bg-white/95 backdrop-blur-xl border border-[#DDD4FF] shadow-[0_14px_40px_-10px_rgba(29,11,59,0.3)] px-2 py-2 overflow-hidden">
          {/* Fast Sliding Pill Indicator with Motion Blur Trail */}
          <div
            aria-hidden="true"
            className={`absolute top-1.5 bottom-1.5 left-2 w-[calc((100%-1rem)/5)] rounded-xl bg-[#F4F0FF] border border-[#E0D7FE]/70 transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] pointer-events-none ${
              isSliding ? 'blur-[1.5px] scale-x-105 opacity-90' : 'blur-0 scale-x-100 opacity-100'
            }`}
            style={{
              transform: `translateX(${activeIndex[activeSlot] * 100}%)`,
            }}
          />

          <div className="relative z-10 grid grid-cols-5 items-center">
            {/* 1. Home */}
            <button
              type="button"
              onClick={() => goAndClose({ page: 'home' })}
              aria-label="Home storefront"
              aria-pressed={activeSlot === 'home'}
              className={`flex flex-col items-center justify-center gap-0.5 py-1 rounded-xl transition-all duration-150 cursor-pointer active:scale-95 ${
                activeSlot === 'home'
                  ? 'text-[#1D0B3B] font-bold'
                  : 'text-[#3D2E60] hover:text-[#1D0B3B]'
              }`}
            >
              <AmazonHomeIcon active={activeSlot === 'home'} />
              <span className="text-[11px] leading-tight">Home</span>
            </button>

            {/* 2. Saved Pieces */}
            <button
              type="button"
              onClick={onToggleSaved}
              aria-label={`Saved pieces (${wishlistIds.length})`}
              aria-pressed={activeSlot === 'saved'}
              className={`relative flex flex-col items-center justify-center gap-0.5 py-1 rounded-xl transition-all duration-150 cursor-pointer active:scale-95 ${
                activeSlot === 'saved'
                  ? 'text-[#7B5CFA] font-bold'
                  : 'text-[#3D2E60] hover:text-[#1D0B3B]'
              }`}
            >
              <div className="relative">
                <Heart
                  className={`w-5 h-5 transition-transform duration-200 ${
                    activeSlot === 'saved' ? 'scale-110 fill-current text-[#7B5CFA]' : wishlistIds.length > 0 ? 'text-[#B85D3B]' : ''
                  }`}
                />
                {wishlistIds.length > 0 && (
                  <span className="absolute -top-1.5 -right-2 min-w-[16px] h-[16px] px-1 rounded-full bg-[#B85D3B] text-white text-[10px] font-bold tabular-nums flex items-center justify-center">
                    {wishlistIds.length}
                  </span>
                )}
              </div>
              <span className="text-[11px] leading-tight">Saved</span>
            </button>

            {/* 3. Cart */}
            <button
              type="button"
              onClick={onToggleCart}
              aria-label={`Open cart (${cartCount} items)`}
              aria-pressed={activeSlot === 'cart'}
              className={`flex flex-col items-center justify-center gap-0.5 py-1 rounded-xl transition-all duration-150 cursor-pointer active:scale-95 ${
                activeSlot === 'cart'
                  ? 'text-[#7B5CFA] font-bold'
                  : 'text-[#1D0B3B] font-semibold hover:text-[#7B5CFA]'
              }`}
            >
              <AmazonCartIcon count={cartCount} active={activeSlot === 'cart'} />
              <span className="text-[11px] leading-tight">Cart</span>
            </button>

            {/* 4. Your Orders */}
            <button
              type="button"
              onClick={() => goAndClose({ page: 'track-orders' })}
              aria-label={`Your orders (${ordersCount} total)`}
              aria-pressed={activeSlot === 'track'}
              className={`relative flex flex-col items-center justify-center gap-0.5 py-1 rounded-xl transition-all duration-150 cursor-pointer active:scale-95 ${
                activeSlot === 'track'
                  ? 'text-[#7B5CFA] font-bold'
                  : 'text-[#3D2E60] hover:text-[#1D0B3B]'
              }`}
            >
              <div className="relative">
                {ordersCount > 0 ? (
                  <PackageCheck className="w-5 h-5 text-[#7B5CFA]" />
                ) : (
                  <UserCheck className="w-5 h-5" />
                )}
                {ordersCount > 0 && (
                  <span
                    data-testid="orders-count-badge"
                    className="absolute -top-1.5 -right-2 min-w-[16px] h-[16px] px-1 rounded-full bg-[#7B5CFA] text-white text-[10px] font-bold tabular-nums flex items-center justify-center"
                  >
                    {ordersCount}
                  </span>
                )}
              </div>
              <span className="text-[11px] leading-tight">Orders</span>
            </button>

            {/* 5. Browse All Categorized Inventory */}
            <button
              type="button"
              onClick={onToggleBrowse}
              aria-expanded={browseOpen}
              aria-label="Browse all categorized inventory"
              aria-pressed={browseOpen}
              className={`relative flex flex-col items-center justify-center gap-0.5 py-1 rounded-xl transition-all duration-150 cursor-pointer active:scale-95 ${
                browseOpen
                  ? 'text-[#7B5CFA] font-bold'
                  : 'text-[#3D2E60] hover:text-[#1D0B3B]'
              }`}
            >
              <div className="relative">
                {browseOpen ? (
                  <X className="w-5 h-5 text-[#7B5CFA]" />
                ) : (
                  <Menu className="w-5 h-5" />
                )}
                <Sparkles className="w-2.5 h-2.5 text-[#7B5CFA] absolute -top-1 -right-1.5" />
              </div>
              <span className="text-[11px] leading-tight">Browse</span>
            </button>
          </div>
        </div>
      </nav>
    </>
  );
}
