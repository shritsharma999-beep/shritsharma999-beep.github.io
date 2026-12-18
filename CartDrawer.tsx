import {
  ArrowRight,
  Lock,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { STORE_CONFIG } from '../config/storeConfig';
import { useStore } from '../context/StoreContext';
import type { Product } from '../data/catalog';
import {
  buildWhatsAppOrderUrl,
  calculateCartSummary,
  formatINR,
  type CartItem,
} from '../utils/storeLogic';
import { SafeImage } from './SafeImage';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (productId: string, delta: number, selectedColor?: string) => void;
  onRemoveItem: (productId: string, selectedColor?: string) => void;
  onAddQuickItem: (product: Product) => void;
  onProceedToCheckout: () => void;
  onShopNow?: () => void;
  onOpenProduct?: (product: Product) => void;
}

export function CartDrawer({
  open,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onAddQuickItem,
  onProceedToCheckout,
  onShopNow,
  onOpenProduct,
}: CartDrawerProps) {
  const { products } = useStore();
  if (!open) return null;

  const summary = calculateCartSummary(items);

  const whatsappUrl = buildWhatsAppOrderUrl(
    STORE_CONFIG.whatsappNumber,
    STORE_CONFIG.brandName,
    items,
    summary
  );

  const upsells = products.filter(
    (p) => !items.some((item) => item.product.id === p.id)
  ).slice(0, 4);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Your Cart"
      className="fixed inset-0 z-40 flex justify-end"
    >
      <div
        onClick={onClose}
        aria-hidden="true"
        className="animate-backdrop-fade absolute inset-0 bg-[#1D0B3B]/45 backdrop-blur-sm"
      />

      <aside className="animate-drawer-blur-right relative z-10 w-full max-w-md h-full bg-white shadow-2xl border-l border-[#E0D7FE] flex flex-col pb-24">
        {/* Drawer Header matching Screenshot 7 */}
        <div className="px-5 py-4 border-b border-[#EFEAFC] flex items-center justify-between">
          <h2 className="font-serif text-2xl font-medium text-[#1D0B3B]">
            Your Cart
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close your cart"
            className="w-9 h-9 rounded-full text-[#1D0B3B] flex items-center justify-center hover:bg-[#F6F3FF] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4">
          {/* Empty State or Cart Items */}
          {items.length === 0 ? (
            <div className="py-6 text-center">
              <div className="w-16 h-16 rounded-full bg-[#EFEAFC] text-[#7B5CFA] flex items-center justify-center mx-auto mb-3">
                <ShoppingBag className="w-7 h-7" />
              </div>
              <p className="text-lg font-bold text-[#1D0B3B]">Your cart is empty</p>
              <p className="mt-1 text-xs text-[#1D0B3B]/65">
                Shop your favourite handcrafted clay &amp; stoneware now
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  if (onShopNow) onShopNow();
                }}
                className="mt-4 inline-flex items-center gap-2 px-7 py-2.5 rounded-full bg-[#1D0B3B] text-white text-xs font-semibold hover:bg-[#3B1785] transition-colors cursor-pointer"
              >
                <span>Shop now</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <div
                  key={`${item.product.id}-${item.selectedColor ?? 'default'}`}
                  className="flex gap-3 p-3 rounded-xl bg-[#F8F5FF] border border-[#E0D7FE]"
                >
                  <button
                    type="button"
                    onClick={() => onOpenProduct?.(item.product)}
                    aria-label={`View ${item.product.title}`}
                    className="w-16 h-16 rounded-lg overflow-hidden bg-white shrink-0 cursor-pointer"
                  >
                    <SafeImage
                      src={item.product.primaryImage}
                      alt={item.product.title}
                      className={`w-full h-full object-cover ${
                        item.product.primaryCropClass ?? 'object-center'
                      }`}
                    />
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-xs font-bold text-[#1D0B3B] leading-snug line-clamp-1">
                          <button
                            type="button"
                            onClick={() => onOpenProduct?.(item.product)}
                            className="text-left hover:text-[#7B5CFA] transition-colors cursor-pointer"
                          >
                            {item.product.title}
                          </button>
                        </h3>
                        <p className="text-[11px] text-[#1D0B3B]/60">
                          {item.selectedColor ? `${item.selectedColor} · ` : ''}
                          {item.product.capacity}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.product.id, item.selectedColor)}
                        aria-label={`Remove ${item.product.title}`}
                        className="p-1 text-[#1D0B3B]/45 hover:text-[#B85D3B] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between gap-2">
                      <div className="inline-flex items-center rounded-full border border-[#C6B8FF] bg-white px-1 py-0.5">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.product.id, -1, item.selectedColor)}
                          aria-label={`Decrease quantity of ${item.product.title}`}
                          className="w-6 h-6 rounded-full flex items-center justify-center hover:bg-[#F6F3FF]"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-6 text-center text-xs font-bold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.product.id, 1, item.selectedColor)}
                          aria-label={`Increase quantity of ${item.product.title}`}
                          className="w-6 h-6 rounded-full flex items-center justify-center hover:bg-[#F6F3FF]"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="text-xs font-bold text-[#1D0B3B] tabular-nums">
                        {formatINR(item.product.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* MUST-HAVE ESSENTIALS Upsell Strip matching Screenshot 7 */}
          {upsells.length > 0 && (
            <div className="pt-1">
              <div className="flex items-center gap-2 mb-2.5">
                <span className="w-1 h-4 rounded-full bg-[#7B5CFA]" />
                <p className="font-serif text-xs font-bold tracking-[0.14em] uppercase text-[#1D0B3B]">
                  Must-Have Essentials
                </p>
              </div>

              <div className="flex gap-2.5 overflow-x-auto pb-1.5">
                {upsells.map((up) => {
                  const discount = up.originalPrice
                    ? Math.round(
                        ((up.originalPrice - up.price) / up.originalPrice) * 100
                      )
                    : 15;
                  return (
                    <div
                      key={up.id}
                      className="w-32 shrink-0 rounded-xl border border-[#E0D7FE] bg-white p-2 flex flex-col justify-between relative"
                    >
                      <span className="absolute top-1.5 left-1.5 z-10 px-2 py-0.5 rounded-full bg-[#7B5CFA] text-white text-[9px] font-bold">
                        {discount}% OFF
                      </span>
                      <button
                        type="button"
                        onClick={() => onOpenProduct?.(up)}
                        aria-label={`View ${up.title}`}
                        className="aspect-[4/3] w-full rounded-lg overflow-hidden bg-[#F6F3FF] mb-1.5 cursor-pointer"
                      >
                        <SafeImage
                          src={up.primaryImage}
                          alt={up.title}
                          className={`w-full h-full object-cover ${
                            up.primaryCropClass ?? 'object-center'
                          }`}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenProduct?.(up)}
                        className="text-left text-[11px] font-bold text-[#1D0B3B] hover:text-[#7B5CFA] line-clamp-1 leading-tight cursor-pointer"
                      >
                        {up.title}
                      </button>
                      <div className="mt-1 flex items-baseline gap-1.5 tabular-nums">
                        <span className="text-xs font-bold text-[#1D0B3B]">
                          {formatINR(up.price)}
                        </span>
                        {up.originalPrice && (
                          <span className="text-[10px] text-[#1D0B3B]/45 line-through">
                            {formatINR(up.originalPrice)}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onAddQuickItem(up)}
                        className="mt-1.5 w-full py-1.5 rounded-full bg-[#7B5CFA] text-white text-[11px] font-bold hover:bg-[#5E3DE0] transition-colors cursor-pointer"
                      >
                        Add
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Checkout Footer (when items exist) + Bottom Trust Bar */}
        <div className="border-t border-[#E0D7FE] bg-[#F9F7FF]">
          {items.length > 0 && (
            <div className="p-4 space-y-3 border-b border-[#E0D7FE]">
              <div className="flex justify-between text-xs text-[#1D0B3B]/75">
                <span>Subtotal ({summary.itemCount} items)</span>
                <span data-testid="cart-subtotal" className="font-semibold tabular-nums">
                  {formatINR(summary.subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-xs text-[#1D0B3B]/75">
                <span>Delivery fee</span>
                <span className="font-semibold">Free</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-[#1D0B3B]">
                <span>Total</span>
                <span data-testid="cart-total" className="tabular-nums">
                  {formatINR(summary.total)}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2">
                <button
                  type="button"
                  onClick={onProceedToCheckout}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full bg-[#1D0B3B] text-white text-xs font-bold hover:bg-[#3B1785] transition-colors cursor-pointer"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-full border border-[#C6B8FF] bg-white text-[#1D0B3B] text-xs font-semibold hover:bg-[#EFEAFC] transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-[#15803D]" />
                  <span>Order via WhatsApp</span>
                </a>
              </div>
            </div>
          )}

          {/* Bottom Trust Strip matching Screenshot 7 */}
          <div className="px-4 py-2.5 flex items-center justify-between text-[10px] font-medium text-[#1D0B3B]/75">
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#7B5CFA]" />
              Lead-Free Certified
            </span>
            <span className="inline-flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-[#7B5CFA]" />
              Hand-Thrown Clay
            </span>
            <span className="inline-flex items-center gap-1">
              <Lock className="w-3.5 h-3.5 text-[#7B5CFA]" />
              Secure Checkout
            </span>
          </div>
        </div>
      </aside>
    </div>
  );
}
