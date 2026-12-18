import { ChevronRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Product } from '../data/catalog';
import type { PageRoute } from '../utils/router';
import { FeaturedBundleBanner } from './FeaturedBundleBanner';
import { ProductShowcase } from './ProductShowcase';
import { ReviewsAndLookbook } from './ReviewsAndLookbook';

interface BestsellersPageProps {
  wishlistIds: string[];
  onNavigate: (route: PageRoute) => void;
  onToggleWishlist: (productId: string) => void;
  onQuickView: (product: Product) => void;
  onAddToCart: (product: Product, selectedColor?: string) => void;
  onBuyNow: (product: Product, selectedColor?: string) => void;
  onAddBundle: (products: Product[]) => void;
}

export function BestsellersPage({
  wishlistIds,
  onNavigate,
  onToggleWishlist,
  onQuickView,
  onAddToCart,
  onBuyNow,
  onAddBundle,
}: BestsellersPageProps) {
  const { products } = useStore();
  const bestsellers = products.filter(
    (p) =>
      p.highlight === 'Bestseller' ||
      p.highlight === 'Small Batch' ||
      p.highlight === 'Limited Run'
  ).slice(0, 6);

  return (
    <div className="animate-fade-slide-up">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-6">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs text-[#1D0B3B]/65 mb-4"
        >
          <button
            type="button"
            onClick={() => onNavigate({ page: 'home' })}
            className="hover:text-[#7B5CFA] transition-colors cursor-pointer"
          >
            Home
          </button>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="font-semibold text-[#1D0B3B]">Bestsellers &amp; Gift Sets</span>
        </nav>

        <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#1D0B3B]">
          Most-Loved Vessels &amp; <span className="text-[#9277FF]">Curated Sets</span>
        </h1>
        <p className="mt-3 text-base text-[#1D0B3B]/75 max-w-2xl">
          Collector favorites from our latest kiln opening, plus the Everyday Kitchen
          Trio bundled in a single honeycomb gift crate.
        </p>
      </div>

      <FeaturedBundleBanner
        onAddBundle={onAddBundle}
        onQuickView={(product) =>
          onNavigate({ page: 'product', productId: product.id })
        }
      />

      <ProductShowcase
        products={bestsellers}
        activeCategory="All"
        onCategoryChange={(cat) => onNavigate({ page: 'shop', category: cat })}
        sortBy="featured"
        onSortChange={() => onNavigate({ page: 'shop', category: 'All' })}
        searchQuery=""
        onClearSearch={() => {}}
        wishlistIds={wishlistIds}
        onlyWishlist={false}
        onToggleWishlistFilter={() => onNavigate({ page: 'shop', category: 'All' })}
        onToggleWishlist={onToggleWishlist}
        onQuickView={onQuickView}
        onOpenProduct={(product) =>
          onNavigate({ page: 'product', productId: product.id })
        }
        onAddToCart={onAddToCart}
        onBuyNow={onBuyNow}
        compactHeader
      />

      <ReviewsAndLookbook
        onQuickView={(product) =>
          onNavigate({ page: 'product', productId: product.id })
        }
      />
    </div>
  );
}
