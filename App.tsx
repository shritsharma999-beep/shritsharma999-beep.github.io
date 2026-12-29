import { useEffect, useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { AdminPage } from './components/AdminPage';
import { AllCategoriesCarousel } from './components/AllCategoriesCarousel';
import { AmazonBottomBar, type ActiveDockPanel } from './components/AmazonBottomBar';
import { BestsellersPage } from './components/BestsellersPage';
import { BuildYourBoxPage } from './components/BuildYourBoxPage';
import { CareGuidePage } from './components/CareGuidePage';
import { CartDrawer } from './components/CartDrawer';
import { CategoryInventoryShowcase } from './components/CategoryInventoryShowcase';
import { CategoryStrip } from './components/CategoryStrip';
import { CheckoutModal } from './components/CheckoutModal';
import { CustomerAccountModal } from './components/CustomerAccountModal';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { MarqueeStrip } from './components/MarqueeStrip';
import { OrderTrackingPage } from './components/OrderTrackingPage';
import { OurCraftPage } from './components/OurCraftPage';
import { ProductDetailPage } from './components/ProductDetailPage';
import { ProductShowcase } from './components/ProductShowcase';
import { QuickViewModal } from './components/QuickViewModal';
import { TrustStrip } from './components/TrustStrip';
import { WishlistDrawer } from './components/WishlistDrawer';
import { useStore } from './context/StoreContext';
import type { Product, ProductCategory } from './data/catalog';
import { buildRouteHash, parseHashRoute, type PageRoute } from './utils/router';
import {
  filterAndSortProducts,
  type CartItem,
  type CheckoutFormInput,
  type SortOption,
} from './utils/storeLogic';

const CART_STORAGE_KEY = 'mitti_atelier_cart_v1';
const WISHLIST_STORAGE_KEY = 'mitti_atelier_wishlist_v1';

interface StoredCartRow {
  productId: string;
  quantity: number;
  selectedColor?: string;
}

export default function App() {
  const {
    products,
    homepageSettings,
    placeOrder,
    customerOrders,
    customerOrderSyncError,
    isSyncingCustomerOrders,
    refreshCustomerOrders,
  } = useStore();

  const [route, setRoute] = useState<PageRoute>(() =>
    parseHashRoute(
      typeof window !== 'undefined' ? window.location.hash : '',
      typeof window !== 'undefined' ? window.location.pathname : ''
    )
  );

  const [cartRows, setCartRows] = useState<StoredCartRow[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved) as StoredCartRow[];
      return Array.isArray(parsed)
        ? parsed.filter((r) => r && typeof r.productId === 'string')
        : [];
    } catch {
      return [];
    }
  });

  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(WISHLIST_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [activeCategory, setActiveCategory] = useState<'All' | ProductCategory>(() =>
    route.page === 'shop' && route.category ? route.category : 'All'
  );
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyWishlist, setOnlyWishlist] = useState(false);

  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [activePanel, setActivePanel] = useState<ActiveDockPanel>('none');
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [accountModalOpen, setAccountModalOpen] = useState(false);

  const cartItems: CartItem[] = useMemo(() => {
    return cartRows
      .map((entry): CartItem | null => {
        const product = products.find((p) => p.id === entry.productId);
        return product
          ? {
              product,
              quantity: Math.max(1, entry.quantity),
              selectedColor: entry.selectedColor,
            }
          : null;
      })
      .filter((x): x is CartItem => x !== null);
  }, [cartRows, products]);

  const togglePanel = (target: Exclude<ActiveDockPanel, 'none'>) => {
    setQuickViewProduct(null);
    setCheckoutOpen(false);
    setAccountModalOpen(false);
    setActivePanel((prev) => (prev === target ? 'none' : target));
  };

  useEffect(() => {
    const syncFromLocation = () => {
      const next = parseHashRoute(window.location.hash, window.location.pathname);
      setActivePanel('none');
      setQuickViewProduct(null);
      setCheckoutOpen(false);
      setAccountModalOpen(false);
      setRoute(next);
      if (next.page === 'shop' && next.category) {
        setActiveCategory(next.category);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', syncFromLocation);
    window.addEventListener('popstate', syncFromLocation);
    return () => {
      window.removeEventListener('hashchange', syncFromLocation);
      window.removeEventListener('popstate', syncFromLocation);
    };
  }, []);

  const navigate = (nextRoute: PageRoute) => {
    const targetHash = buildRouteHash(nextRoute);
    setActivePanel('none');
    setQuickViewProduct(null);
    setCheckoutOpen(false);
    setAccountModalOpen(false);
    if (nextRoute.page === 'shop') {
      setOnlyWishlist(false);
      setActiveCategory(nextRoute.category ?? 'All');
    }
    setRoute(nextRoute);

    if (nextRoute.page !== 'admin' && window.location.pathname === '/admin') {
      window.history.pushState(null, '', `/${targetHash}`);
    } else if (nextRoute.page === 'admin' && window.location.pathname !== '/admin') {
      window.history.pushState(null, '', `/admin`);
    } else if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartRows));
    } catch {
      // Ignore storage quota issues
    }
  }, [cartRows]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {
      // Ignore storage quota issues
    }
  }, [wishlistIds]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setQuickViewProduct(null);
        setActivePanel('none');
        setCheckoutOpen(false);
        setAccountModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const filteredProducts = useMemo(
    () =>
      filterAndSortProducts(products, {
        category: activeCategory,
        searchQuery,
        sortBy,
        wishlistIds,
        onlyWishlist,
      }),
    [products, activeCategory, searchQuery, sortBy, wishlistIds, onlyWishlist]
  );

  const wishlistProducts = useMemo(
    () => products.filter((p) => wishlistIds.includes(p.id)),
    [products, wishlistIds]
  );

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const requestCheckout = () => {
    setActivePanel('none');
    setQuickViewProduct(null);
    setCheckoutOpen(true);
  };

  const selectedProduct = useMemo(() => {
    if (route.page !== 'product') return null;
    return products.find((p) => p.id === route.productId) ?? products[0] ?? null;
  }, [route, products]);

  const handleAddToCart = (
    product: Product,
    quantity = 1,
    openDrawer = true,
    selectedColor?: string
  ) => {
    const color =
      selectedColor ?? product.finishes?.[0]?.name ?? product.material;
    setCartRows((prev) => {
      const existing = prev.find(
        (item) =>
          item.productId === product.id &&
          (item.selectedColor ?? '') === (color ?? '')
      );
      if (existing) {
        return prev.map((item) =>
          item.productId === product.id &&
          (item.selectedColor ?? '') === (color ?? '')
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { productId: product.id, quantity, selectedColor: color }];
    });
    if (openDrawer) {
      setQuickViewProduct(null);
      setCheckoutOpen(false);
      setActivePanel('cart');
    }
  };

  const handleAddBundle = (bundleProducts: Product[]) => {
    setCartRows((prev) => {
      const next = [...prev];
      for (const product of bundleProducts) {
        const color = product.finishes?.[0]?.name ?? product.material;
        const idx = next.findIndex((entry) => entry.productId === product.id);
        if (idx >= 0) {
          next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
        } else {
          next.push({ productId: product.id, quantity: 1, selectedColor: color });
        }
      }
      return next;
    });
    setQuickViewProduct(null);
    setCheckoutOpen(false);
    setActivePanel('cart');
  };

  const handleBuyNow = (
    product: Product,
    quantity = 1,
    selectedColor?: string
  ) => {
    handleAddToCart(product, quantity, false, selectedColor);
    requestCheckout();
  };

  const handleUpdateQuantity = (
    productId: string,
    delta: number,
    selectedColor?: string
  ) => {
    setCartRows((prev) =>
      prev
        .map((item) => {
          const matchesColor =
            selectedColor === undefined || item.selectedColor === selectedColor;
          return item.productId === productId && matchesColor
            ? { ...item, quantity: item.quantity + delta }
            : item;
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (productId: string, selectedColor?: string) => {
    setCartRows((prev) =>
      prev.filter((item) => {
        if (item.productId !== productId) return true;
        if (selectedColor === undefined) return false;
        return item.selectedColor !== selectedColor;
      })
    );
  };

  const handleToggleWishlist = (productId: string) => {
    setWishlistIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const handleMoveWishlistToCart = (product: Product) => {
    handleToggleWishlist(product.id);
    handleAddToCart(product, 1, true);
  };

  const handleOrderCreated = async (
    customer: CheckoutFormInput,
    items: CartItem[]
  ) => {
    const order = await placeOrder(customer, items);
    setCartRows([]);
    return order;
  };

  if (route.page === 'admin') {
    return <AdminPage onNavigate={navigate} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#fbf6de] text-[#083c5c] pb-24">
      <Header
        searchQuery={searchQuery}
        onNavigate={navigate}
        onSearchChange={setSearchQuery}
        onOpenAccount={() => {
          setAccountModalOpen(true);
        }}
      />

      <main
        key={`${route.page}-${route.page === 'shop' ? activeCategory : route.page === 'product' ? route.productId : 'view'}`}
        className="flex-1 animate-page-enter"
      >
        {route.page === 'home' && (
          <>
            <Hero
              onNavigate={navigate}
              onAddToCart={(product) => handleAddToCart(product, 1, true)}
            />

            <TrustStrip />

            <CategoryStrip onNavigate={navigate} />

            <MarqueeStrip
              items={[
                'Handcrafted in small batches',
                'Textured pieces for thoughtful homes',
                '100% lead-free mineral glazes',
                'Breakage-free pan-India shipping',
              ]}
            />

            <AllCategoriesCarousel
              onNavigate={navigate}
              onAddToCart={(product, color) =>
                handleAddToCart(product, 1, true, color)
              }
              onQuickView={(product) => setQuickViewProduct(product)}
            />

            <MarqueeStrip
              items={[
                "Limited pieces — once they're gone, they're gone",
                'Wheel-thrown terracotta & stoneware',
                'Free delivery across India',
              ]}
            />

            <CategoryInventoryShowcase
              onNavigate={navigate}
              onAddToCart={(product, color) =>
                handleAddToCart(product, 1, true, color)
              }
            />
          </>
        )}

        {route.page === 'shop' && (
          <>
            <ProductShowcase
              products={filteredProducts}
              activeCategory={activeCategory}
              onCategoryChange={(cat) => {
                setActiveCategory(cat);
                const nextHash = buildRouteHash({ page: 'shop', category: cat });
                if (window.location.hash !== nextHash) {
                  window.location.hash = nextHash;
                }
              }}
              sortBy={sortBy}
              onSortChange={setSortBy}
              searchQuery={searchQuery}
              onClearSearch={() => setSearchQuery('')}
              wishlistIds={wishlistIds}
              onlyWishlist={onlyWishlist}
              onToggleWishlistFilter={() => setOnlyWishlist((prev) => !prev)}
              onToggleWishlist={handleToggleWishlist}
              onQuickView={(product) => setQuickViewProduct(product)}
              onOpenProduct={(product) =>
                navigate({ page: 'product', productId: product.id })
              }
              onAddToCart={(product, color) =>
                handleAddToCart(product, 1, true, color)
              }
              onBuyNow={(product, color) => handleBuyNow(product, 1, color)}
              showBreadcrumb
              onNavigate={navigate}
            />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
              <div className="rounded-[12px] bg-white shadow-[4px_4px_5px_0px_rgba(16,57,72,0.15)] p-7 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
                <div>
                  <p className="text-xs tracking-[0.16em] uppercase font-bold text-[#e1523c]">
                    {homepageSettings.promoBannerSubtitle}
                  </p>
                  <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-[#083c5c]">
                    {homepageSettings.promoBannerTitle}
                  </h2>
                </div>
                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'build-box' })}
                    className="inline-flex items-center gap-2 px-6 py-3 pravahya-btn-primary text-xs font-medium cursor-pointer"
                  >
                    <span>Build Your Own Box</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'care-guide' })}
                    className="px-5 py-3 pravahya-btn-outline text-xs font-medium cursor-pointer"
                  >
                    Clay Care Guide
                  </button>
                </div>
              </div>
            </div>
          </>
        )}

        {route.page === 'build-box' && (
          <BuildYourBoxPage
            onNavigate={navigate}
            onAddBundle={handleAddBundle}
            standalone
          />
        )}

        {route.page === 'product' && selectedProduct && (
          <ProductDetailPage
            product={selectedProduct}
            isWishlisted={wishlistIds.includes(selectedProduct.id)}
            onNavigate={navigate}
            onToggleWishlist={handleToggleWishlist}
            onAddToCart={(product, qty, color) =>
              handleAddToCart(product, qty, true, color)
            }
            onBuyNow={(product, qty, color) => handleBuyNow(product, qty, color)}
          />
        )}

        {route.page === 'bestsellers' && (
          <BestsellersPage
            wishlistIds={wishlistIds}
            onNavigate={navigate}
            onToggleWishlist={handleToggleWishlist}
            onQuickView={(product) => setQuickViewProduct(product)}
            onAddToCart={(product, color) =>
              handleAddToCart(product, 1, true, color)
            }
            onBuyNow={(product, color) => handleBuyNow(product, 1, color)}
            onAddBundle={handleAddBundle}
          />
        )}

        {route.page === 'our-craft' && <OurCraftPage onNavigate={navigate} />}

        {route.page === 'care-guide' && <CareGuidePage onNavigate={navigate} />}

        {route.page === 'track-orders' && (
          <OrderTrackingPage
            orders={customerOrders}
            isRefreshing={isSyncingCustomerOrders}
            refreshError={customerOrderSyncError}
            onNavigate={navigate}
            onRefreshOrders={refreshCustomerOrders}
          />
        )}
      </main>

      <Footer onNavigate={navigate} />

      <QuickViewModal
        product={quickViewProduct}
        isWishlisted={
          quickViewProduct ? wishlistIds.includes(quickViewProduct.id) : false
        }
        onClose={() => setQuickViewProduct(null)}
        onToggleWishlist={handleToggleWishlist}
        onAddToCart={(product, qty, color) =>
          handleAddToCart(product, qty, true, color)
        }
        onBuyNow={(product, qty, color) => handleBuyNow(product, qty, color)}
      />

      <CartDrawer
        open={activePanel === 'cart'}
        items={cartItems}
        onClose={() => setActivePanel('none')}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveCartItem}
        onAddQuickItem={(product) => handleAddToCart(product, 1, false)}
        onProceedToCheckout={requestCheckout}
        onShopNow={() => navigate({ page: 'shop', category: 'All' })}
        onOpenProduct={(product) => navigate({ page: 'product', productId: product.id })}
      />

      <WishlistDrawer
        open={activePanel === 'saved'}
        products={wishlistProducts}
        onClose={() => setActivePanel('none')}
        onRemoveWishlist={handleToggleWishlist}
        onMoveToCart={handleMoveWishlistToCart}
        onOpenProduct={(product) => navigate({ page: 'product', productId: product.id })}
      />

      <CheckoutModal
        open={checkoutOpen}
        items={cartItems}
        onClose={() => setCheckoutOpen(false)}
        onOrderCreated={handleOrderCreated}
        onOpenOrderTracker={() => navigate({ page: 'track-orders' })}
      />

      <CustomerAccountModal
        open={accountModalOpen}
        onClose={() => {
          setAccountModalOpen(false);
        }}
      />

      <AmazonBottomBar
        currentRoute={route}
        activePanel={activePanel}
        cartCount={cartCount}
        wishlistIds={wishlistIds}
        ordersCount={customerOrders.length}
        onNavigate={navigate}
        onToggleSaved={() => togglePanel('saved')}
        onToggleCart={() => togglePanel('cart')}
        onToggleBrowse={() => togglePanel('browse')}
        onCloseBrowse={() => setActivePanel((prev) => (prev === 'browse' ? 'none' : prev))}
        onAddToCart={(product) => handleAddToCart(product, 1, false)}
        onToggleWishlist={handleToggleWishlist}
      />
    </div>
  );
}
