import { Heart, ShoppingBag, Trash2, X } from 'lucide-react';
import type { Product } from '../data/catalog';
import { formatINR } from '../utils/storeLogic';
import { SafeImage } from './SafeImage';

interface WishlistDrawerProps {
  open: boolean;
  products: Product[];
  onClose: () => void;
  onRemoveWishlist: (productId: string) => void;
  onMoveToCart: (product: Product) => void;
  onOpenProduct?: (product: Product) => void;
}

export function WishlistDrawer({
  open,
  products,
  onClose,
  onRemoveWishlist,
  onMoveToCart,
  onOpenProduct,
}: WishlistDrawerProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Saved Wishlist"
      className="fixed inset-0 z-40 flex justify-end"
    >
      <div
        onClick={onClose}
        aria-hidden="true"
        className="animate-backdrop-fade absolute inset-0 bg-[#1D0B3B]/45 backdrop-blur-sm"
      />

      <aside className="animate-drawer-blur-right relative z-10 w-full max-w-md h-full bg-white shadow-2xl border-l border-[#E0D7FE] flex flex-col pb-24">
        <div className="px-6 py-5 border-b border-[#E0D7FE] flex items-center justify-between">
          <div>
            <h2 className="font-serif text-2xl font-bold text-[#1D0B3B]">
              Saved Pieces
            </h2>
            <p className="text-xs text-[#1D0B3B]/60 tabular-nums mt-0.5">
              {products.length} {products.length === 1 ? 'vessel' : 'vessels'} saved
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close saved pieces"
            className="w-10 h-10 rounded-full bg-[#F6F3FF] text-[#1D0B3B] border border-[#E0D7FE] flex items-center justify-center hover:bg-[#1D0B3B] hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {products.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-14 h-14 rounded-full bg-[#F6F3FF] text-[#7B5CFA] flex items-center justify-center mb-4">
                <Heart className="w-6 h-6" />
              </div>
              <p className="font-serif text-2xl font-bold text-[#1D0B3B]">
                No saved vessels yet
              </p>
              <p className="mt-2 text-sm text-[#1D0B3B]/65 max-w-xs">
                Tap the heart icon on any clay jar, canister, or mug to bookmark it
                for your home.
              </p>
            </div>
          ) : (
            products.map((product) => (
              <div
                key={product.id}
                className="flex gap-4 pb-5 border-b border-[#E0D7FE] last:border-none"
              >
                <button
                  type="button"
                  onClick={() => onOpenProduct?.(product)}
                  aria-label={`View ${product.title}`}
                  className="w-20 h-20 rounded-xl overflow-hidden bg-[#F6F3FF] border border-[#E0D7FE] shrink-0 cursor-pointer"
                >
                  <SafeImage
                    src={product.primaryImage}
                    alt={product.title}
                    className={`w-full h-full object-cover ${
                      product.primaryCropClass ?? 'object-center'
                    }`}
                  />
                </button>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-sans text-base font-bold text-[#1D0B3B] leading-snug">
                        <button
                          type="button"
                          onClick={() => onOpenProduct?.(product)}
                          className="text-left hover:text-[#7B5CFA] transition-colors cursor-pointer"
                        >
                          {product.title}
                        </button>
                      </h3>
                      <p className="text-xs text-[#1D0B3B]/65 tabular-nums mt-0.5">
                        {formatINR(product.price)} · {product.material}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveWishlist(product.id)}
                      aria-label={`Remove ${product.title} from saved pieces`}
                      className="p-1.5 text-[#1D0B3B]/45 hover:text-[#7B5CFA] transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onMoveToCart(product)}
                    className="mt-3 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#1D0B3B] text-white text-xs font-semibold hover:bg-[#3B1785] transition-colors cursor-pointer"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>Move to Cart</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </aside>
    </div>
  );
}
