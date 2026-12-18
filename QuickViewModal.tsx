import { useEffect, useState } from 'react';
import {
  Check,
  Heart,
  Minus,
  Plus,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Utensils,
  X,
  Zap,
} from 'lucide-react';
import type { Product } from '../data/catalog';
import { formatINR } from '../utils/storeLogic';
import { SafeImage } from './SafeImage';

interface QuickViewModalProps {
  product: Product | null;
  isWishlisted: boolean;
  onClose: () => void;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: Product, quantity: number, selectedColor?: string) => void;
  onBuyNow: (product: Product, quantity: number, selectedColor?: string) => void;
}

export function QuickViewModal({
  product,
  isWishlisted,
  onClose,
  onToggleWishlist,
  onAddToCart,
  onBuyNow,
}: QuickViewModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [angleIndex, setAngleIndex] = useState<0 | 1>(0);
  const [angleDirection, setAngleDirection] = useState<'next' | 'prev'>('next');
  const [selectedColor, setSelectedColor] = useState<string>('');

  useEffect(() => {
    setQuantity(1);
    setAngleIndex(0);
    setAngleDirection('next');
    setSelectedColor(product?.finishes?.[0]?.name ?? product?.material ?? '');
  }, [product]);

  if (!product) return null;

  const activeImage =
    angleIndex === 0 ? product.primaryImage : product.secondaryImage;
  const activeCrop =
    angleIndex === 0 ? product.primaryCropClass : product.secondaryCropClass;

  const handleSelectAngle = (nextAngle: 0 | 1) => {
    if (nextAngle === angleIndex) return;
    setAngleDirection(nextAngle > angleIndex ? 'next' : 'prev');
    setAngleIndex(nextAngle);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-view-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
    >
      <div
        onClick={onClose}
        aria-hidden="true"
        className="absolute inset-0 bg-[#1D0B3B]/55 backdrop-blur-sm animate-backdrop-fade"
      />

      <div className="relative z-10 w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white border border-[#E0D7FE] shadow-2xl animate-product-fade-slide">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product quick view"
          className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-[#F6F3FF] text-[#1D0B3B] border border-[#E0D7FE] flex items-center justify-center hover:bg-[#1D0B3B] hover:text-white transition-colors cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#7B5CFA]"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Gallery Column */}
          <div className="md:col-span-6 bg-[#F6F3FF] p-5 sm:p-6 flex flex-col justify-between gap-4">
            <div className="aspect-[4/3] rounded-xl overflow-hidden bg-white border border-[#E0D7FE]">
              <div
                key={`${product.id}-${angleIndex}`}
                className={`w-full h-full ${
                  angleDirection === 'next'
                    ? 'animate-fade-slide-next'
                    : 'animate-fade-slide-prev'
                }`}
              >
                <SafeImage
                  src={activeImage}
                  alt={product.title}
                  className={`w-full h-full object-cover transition-all duration-500 ${
                    activeCrop ?? 'object-center'
                  }`}
                />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => handleSelectAngle(0)}
                aria-label="Show primary angle"
                className={`w-20 aspect-[4/3] rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                  angleIndex === 0
                    ? 'border-[#3B1785]'
                    : 'border-transparent opacity-65 hover:opacity-100'
                }`}
              >
                <SafeImage
                  src={product.primaryImage}
                  alt={`${product.title} view 1`}
                  className={`w-full h-full object-cover ${
                    product.primaryCropClass ?? 'object-center'
                  }`}
                />
              </button>
              <button
                type="button"
                onClick={() => handleSelectAngle(1)}
                aria-label="Show secondary angle"
                className={`w-20 aspect-[4/3] rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                  angleIndex === 1
                    ? 'border-[#3B1785]'
                    : 'border-transparent opacity-65 hover:opacity-100'
                }`}
              >
                <SafeImage
                  src={product.secondaryImage}
                  alt={`${product.title} view 2`}
                  className={`w-full h-full object-cover ${
                    product.secondaryCropClass ?? 'object-center'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Product Details & Buy Module */}
          <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#7B5CFA] font-semibold">
                <span>{product.category}</span>
                <span aria-hidden="true">|</span>
                <span>{product.material}</span>
                <span aria-hidden="true">|</span>
                <span className="inline-flex items-center gap-1 text-[#1D0B3B]">
                  <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                  <span>{product.rating.toFixed(1)}</span>
                  <span className="text-[#1D0B3B]/55">({product.reviewCount})</span>
                </span>
              </div>

              <h2
                id="quick-view-title"
                className="mt-2 font-serif text-3xl font-bold text-[#1D0B3B] leading-tight pr-8"
              >
                {product.title}
              </h2>

              <div className="mt-2 flex items-baseline gap-2.5 tabular-nums">
                <span className="text-xl font-bold text-[#1D0B3B]">
                  {formatINR(product.price)}
                </span>
                {product.originalPrice && (
                  <span className="text-sm text-[#1D0B3B]/45 line-through">
                    {formatINR(product.originalPrice)}
                  </span>
                )}
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#1D0B3B]/75">
                {product.description}
              </p>

              <div className="mt-5 pt-5 border-t border-[#E0D7FE] grid grid-cols-2 gap-3 text-xs text-[#1D0B3B]/80">
                <div className="flex items-center gap-2">
                  <Ruler className="w-4 h-4 text-[#7B5CFA] shrink-0" />
                  <span>{product.dimensions}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#7B5CFA] shrink-0" />
                  <span>Capacity: {product.capacity}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Utensils className="w-4 h-4 text-[#166534] shrink-0" />
                  <span>{product.foodSafe ? '100% Food Safe' : 'Decorative Vessel'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#166534] shrink-0" />
                  <span>
                    {product.microwaveSafe ? 'Microwave Safe' : 'Hand Wash Only'}
                  </span>
                </div>
              </div>

              <div className="mt-4 p-3.5 rounded-xl bg-[#F6F3FF] border border-[#E0D7FE] text-xs text-[#1D0B3B]/75 leading-relaxed">
                <span className="font-bold text-[#1D0B3B]">Care Note: </span>
                {product.careNote}
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-[#E0D7FE] space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                {/* Quantity Stepper */}
                <div className="inline-flex items-center rounded-full border border-[#C6B8FF] bg-[#F6F3FF] px-2 py-1">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="w-8 h-8 rounded-full flex items-center justify-center text-[#1D0B3B] hover:bg-white transition-colors cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span
                    data-testid="quickview-quantity"
                    className="w-8 text-center text-sm font-bold tabular-nums"
                  >
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    aria-label="Increase quantity"
                    className="w-8 h-8 rounded-full flex items-center justify-center text-[#1D0B3B] hover:bg-white transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onAddToCart(product, quantity, selectedColor);
                    onClose();
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#1D0B3B] text-white text-sm font-semibold hover:bg-[#3B1785] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to Cart · {formatINR(product.price * quantity)}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleWishlist(product.id)}
                  aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                  aria-pressed={isWishlisted}
                  className={`w-11 h-11 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                    isWishlisted
                      ? 'bg-[#3B1785] text-white border-[#3B1785]'
                      : 'border-[#C6B8FF] text-[#1D0B3B] hover:border-[#3B1785] hover:text-[#3B1785]'
                  }`}
                >
                  {isWishlisted ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <Heart className="w-4 h-4" />
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  onBuyNow(product, quantity, selectedColor);
                  onClose();
                }}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-6 rounded-xl bg-[#7B5CFA] text-white text-sm font-semibold hover:bg-[#3B1785] transition-colors cursor-pointer"
              >
                <Zap className="w-4 h-4" />
                <span>Buy Now &amp; Checkout</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
