import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  Quote,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Utensils,
  Zap,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { REVIEWS, type Product } from '../data/catalog';
import type { PageRoute } from '../utils/router';
import {
  calculateDiscountPercent,
  calculateProductStock,
  formatINR,
} from '../utils/storeLogic';
import { SafeImage } from './SafeImage';

interface ProductDetailPageProps {
  product: Product;
  isWishlisted: boolean;
  onNavigate: (route: PageRoute) => void;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: Product, quantity: number, selectedColor?: string) => void;
  onBuyNow: (product: Product, quantity: number, selectedColor?: string) => void;
}

export function ProductDetailPage({
  product,
  isWishlisted,
  onNavigate,
  onToggleWishlist,
  onAddToCart,
  onBuyNow,
}: ProductDetailPageProps) {
  const { products, offers } = useStore();
  const [quantity, setQuantity] = useState(1);
  const [angleIndex, setAngleIndex] = useState<0 | 1>(0);
  const [angleDirection, setAngleDirection] = useState<'next' | 'prev'>('next');
  const [selectedFinish, setSelectedFinish] = useState<string>(
    product.finishes?.[0]?.name ?? product.material
  );
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [reviewIndex, setReviewIndex] = useState(0);
  const [reviewDirection, setReviewDirection] = useState<'next' | 'prev'>('next');

  const orderedReviews = [
    ...REVIEWS.filter((r) => r.purchasedItem === product.title),
    ...REVIEWS.filter((r) => r.purchasedItem !== product.title),
  ];

  useEffect(() => {
    setQuantity(1);
    setAngleIndex(0);
    setAngleDirection('next');
    setSelectedFinish(product.finishes?.[0]?.name ?? product.material);
    setAddedFeedback(false);
    setReviewIndex(0);
    setReviewDirection('next');
  }, [product]);

  const activeImage =
    angleIndex === 0 ? product.primaryImage : product.secondaryImage;
  const activeCrop =
    angleIndex === 0 ? product.primaryCropClass : product.secondaryCropClass;

  const relatedProducts = products.filter((p) => p.id !== product.id).slice(0, 3);
  const discountPercent = calculateDiscountPercent(
    product.originalPrice,
    product.price
  );
  const activeFinishObj = product.finishes?.find((f) => f.name === selectedFinish);
  const totalProductStock = calculateProductStock(product);
  const activeFinishStock =
    typeof activeFinishObj?.stock === 'number'
      ? activeFinishObj.stock
      : totalProductStock;
  const isOutOfStock = totalProductStock <= 0 || activeFinishStock <= 0;

  const activeOffer = offers.find(
    (o) =>
      o.active &&
      ((o.targetType === 'product' && o.targetId === product.id) ||
        (o.targetType === 'category' && o.targetId === product.category))
  );

  const handleSelectAngle = (nextAngle: 0 | 1) => {
    if (nextAngle === angleIndex) return;
    setAngleDirection(nextAngle > angleIndex ? 'next' : 'prev');
    setAngleIndex(nextAngle);
  };

  const handleAdd = () => {
    onAddToCart(product, quantity, selectedFinish);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1400);
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 animate-product-fade-slide">
      {/* Connected Breadcrumb Navigation */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-2 text-xs text-[#1D0B3B]/65 mb-8"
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
          onClick={() => onNavigate({ page: 'shop', category: 'All' })}
          className="hover:text-[#7B5CFA] transition-colors cursor-pointer"
        >
          Shop
        </button>
        <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
        <button
          type="button"
          onClick={() => onNavigate({ page: 'shop', category: product.category })}
          className="hover:text-[#7B5CFA] transition-colors cursor-pointer"
        >
          {product.category}
        </button>
        <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
        <span className="font-semibold text-[#1D0B3B] truncate max-w-[220px]">
          {product.title}
        </span>
      </nav>

      {/* Main Product Showcase Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Left Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-[#F6F3FF] border border-[#E0D7FE] shadow-sm">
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
                loading="eager"
                className={`w-full h-full object-cover transition-all duration-500 ${
                  activeCrop ?? 'object-center'
                }`}
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => handleSelectAngle(0)}
                aria-label="Show primary angle"
                className={`w-24 aspect-[4/3] rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                  angleIndex === 0
                    ? 'border-[#3B1785]'
                    : 'border-transparent opacity-65 hover:opacity-100'
                }`}
              >
                <SafeImage
                  src={product.primaryImage}
                  alt={`${product.title} angle 1`}
                  className={`w-full h-full object-cover ${
                    product.primaryCropClass ?? 'object-center'
                  }`}
                />
              </button>
              <button
                type="button"
                onClick={() => handleSelectAngle(1)}
                aria-label="Show alternate angle"
                className={`w-24 aspect-[4/3] rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                  angleIndex === 1
                    ? 'border-[#3B1785]'
                    : 'border-transparent opacity-65 hover:opacity-100'
                }`}
              >
                <SafeImage
                  src={product.secondaryImage}
                  alt={`${product.title} angle 2`}
                  className={`w-full h-full object-cover ${
                    product.secondaryCropClass ?? 'object-center'
                  }`}
                />
              </button>
            </div>

            <button
              type="button"
              onClick={() => onNavigate({ page: 'shop', category: product.category })}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D0B3B]/75 hover:text-[#7B5CFA] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to {product.category}</span>
            </button>
          </div>
        </div>

        {/* Right Details */}
        <div className="lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#7B5CFA] font-semibold">
            <span>{product.category}</span>
            <span aria-hidden="true">|</span>
            <span>{product.material}</span>
            <span aria-hidden="true">|</span>
            <span className="inline-flex items-center gap-1 text-[#1D0B3B]">
              <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
              <span>{product.rating.toFixed(1)}</span>
              <span className="text-[#1D0B3B]/55">({product.reviewCount} reviews)</span>
            </span>
          </div>

          <h1 className="mt-3 font-serif text-3xl sm:text-5xl font-bold text-[#1D0B3B] leading-[1.06]">
            {product.title}
          </h1>

          <div className="mt-4 flex flex-wrap items-center gap-3 tabular-nums">
            <span className="text-2xl font-bold text-[#1D0B3B]">
              {formatINR(product.price)}
            </span>
            {product.originalPrice && product.originalPrice > product.price && (
              <>
                <span className="text-sm text-[#1D0B3B]/45 line-through">
                  {formatINR(product.originalPrice)}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#DCFCE7] text-[#166534] text-xs font-bold">
                  {discountPercent}% OFF
                </span>
              </>
            )}
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                isOutOfStock
                  ? 'bg-[#FEE2E2] text-[#B91C1C]'
                  : 'bg-[#EFEAFC] text-[#3B1785]'
              }`}
            >
              {isOutOfStock ? 'Out of Stock' : `${activeFinishStock} in stock`}
            </span>
          </div>

          {activeOffer && (
            <div className="mt-3 px-3.5 py-2 rounded-xl bg-[#1D0B3B] text-white text-xs flex items-center justify-between gap-2">
              <span className="font-semibold text-[#D4F542]">
                {activeOffer.badgeText} · {activeOffer.title}
              </span>
              {activeOffer.promoCode && (
                <span className="px-2 py-0.5 rounded bg-white/15 font-mono text-[11px]">
                  Code: {activeOffer.promoCode}
                </span>
              )}
            </div>
          )}

          <p className="mt-5 text-base leading-relaxed text-[#1D0B3B]/80">
            {product.description}
          </p>

          {/* Interactive Finish Swatch Picker */}
          {product.finishes && product.finishes.length > 0 && (
            <div className="mt-6 pt-5 border-t border-[#E0D7FE]">
              <div className="flex items-center justify-between text-xs mb-2.5">
                <span className="uppercase tracking-[0.14em] text-[#1D0B3B]/60 font-semibold">
                  Clay / Glaze Finish
                </span>
                <span className="font-bold text-[#1D0B3B]">
                  {selectedFinish}
                  {typeof activeFinishObj?.stock === 'number' &&
                    ` (${activeFinishObj.stock} available)`}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                {product.finishes.map((finish) => {
                  const active = selectedFinish === finish.name;
                  return (
                    <button
                      key={finish.name}
                      type="button"
                      onClick={() => setSelectedFinish(finish.name)}
                      aria-label={finish.name}
                      aria-pressed={active}
                      className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-semibold transition-all cursor-pointer ${
                        active
                          ? 'border-[#3B1785] bg-[#F6F3FF] text-[#1D0B3B]'
                          : 'border-[#E0D7FE] text-[#1D0B3B]/75 hover:border-[#9277FF]'
                      }`}
                    >
                      <span
                        style={{ backgroundColor: finish.hex }}
                        className="w-3.5 h-3.5 rounded-full border border-[#1D0B3B]/20"
                      />
                      <span>{finish.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Vessel Specs */}
          <div className="mt-6 pt-5 border-t border-[#E0D7FE] grid grid-cols-2 gap-3.5 text-xs text-[#1D0B3B]/80">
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
                {product.microwaveSafe ? 'Microwave Safe' : 'Hand Wash Recommended'}
              </span>
            </div>
          </div>

          <div className="mt-5 p-4 rounded-xl bg-[#F6F3FF] border border-[#E0D7FE] text-xs text-[#1D0B3B]/80 leading-relaxed flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="font-bold text-[#1D0B3B]">Care Note: </span>
              {product.careNote}
            </div>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'care-guide' })}
              className="text-[#3B1785] font-bold hover:underline whitespace-nowrap shrink-0 text-left cursor-pointer"
            >
              Full Care Guide →
            </button>
          </div>

          {/* Purchase Actions */}
          <div className="mt-7 space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center rounded-full border border-[#C6B8FF] bg-[#F6F3FF] px-2 py-1">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-9 h-9 rounded-full flex items-center justify-center text-[#1D0B3B] hover:bg-white transition-colors cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-9 text-center text-sm font-bold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase quantity"
                  className="w-9 h-9 rounded-full flex items-center justify-center text-[#1D0B3B] hover:bg-white transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                disabled={isOutOfStock}
                onClick={handleAdd}
                className={`flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer disabled:opacity-45 ${
                  addedFeedback
                    ? 'bg-[#166534] text-white'
                    : 'bg-[#1D0B3B] text-white hover:bg-[#3B1785]'
                }`}
              >
                {isOutOfStock ? (
                  <span>Currently Out of Stock</span>
                ) : addedFeedback ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Added to Cart</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    <span>Add to Cart · {formatINR(product.price * quantity)}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                aria-pressed={isWishlisted}
                className={`w-12 h-12 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                  isWishlisted
                    ? 'bg-[#3B1785] text-white border-[#3B1785]'
                    : 'border-[#C6B8FF] text-[#1D0B3B] hover:border-[#3B1785] hover:text-[#3B1785]'
                }`}
              >
                <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
              </button>
            </div>

            <button
              type="button"
              disabled={isOutOfStock}
              onClick={() => onBuyNow(product, quantity, selectedFinish)}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-[#7B5CFA] text-white text-sm font-semibold hover:bg-[#3B1785] disabled:opacity-45 transition-colors cursor-pointer"
            >
              <Zap className="w-4 h-4" />
              <span>Buy Now &amp; Checkout</span>
            </button>
          </div>
        </div>
      </div>

      {/* Collector Product Reviews Fade-Slide Carousel */}
      <div className="mt-14 rounded-2xl bg-[#F6F3FF] border border-[#E0D7FE] p-6 sm:p-8 overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2 text-xs tracking-[0.16em] uppercase font-bold text-[#7B5CFA] mb-3">
              <Quote className="w-4 h-4 text-[#7B5CFA]" />
              <span>Collector Reviews ({product.reviewCount})</span>
            </div>

            <div
              key={`${product.id}-${orderedReviews[reviewIndex].id}`}
              className={
                reviewDirection === 'next'
                  ? 'animate-fade-slide-next'
                  : 'animate-fade-slide-prev'
              }
            >
              <blockquote className="font-serif text-xl sm:text-2xl leading-snug text-[#1D0B3B]">
                “{orderedReviews[reviewIndex].quote}”
              </blockquote>

              <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#1D0B3B]/70">
                <span className="font-bold text-[#1D0B3B]">
                  {orderedReviews[reviewIndex].author}
                </span>
                <span aria-hidden="true">·</span>
                <span>{orderedReviews[reviewIndex].location}</span>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-[#7B5CFA]">
                  Verified Collector
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0 self-start md:self-end">
            <button
              type="button"
              onClick={() => {
                setReviewDirection('prev');
                setReviewIndex(
                  (prev) => (prev - 1 + orderedReviews.length) % orderedReviews.length
                );
              }}
              aria-label="Previous product review"
              className="w-10 h-10 rounded-full border border-[#C6B8FF] bg-white flex items-center justify-center text-[#1D0B3B] hover:bg-[#1D0B3B] hover:text-white hover:border-[#1D0B3B] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-semibold tabular-nums text-[#1D0B3B]/70 px-1">
              {reviewIndex + 1} / {orderedReviews.length}
            </span>
            <button
              type="button"
              onClick={() => {
                setReviewDirection('next');
                setReviewIndex((prev) => (prev + 1) % orderedReviews.length);
              }}
              aria-label="Next product review"
              className="w-10 h-10 rounded-full border border-[#C6B8FF] bg-white flex items-center justify-center text-[#1D0B3B] hover:bg-[#1D0B3B] hover:text-white hover:border-[#1D0B3B] transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Connected Related Vessels Section */}
      <div className="mt-12 pt-10 border-t border-[#E0D7FE]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs tracking-[0.16em] uppercase font-bold text-[#7B5CFA]">
              Pairs Well With
            </p>
            <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-bold text-[#1D0B3B]">
              More from the Kiln
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'shop', category: 'All' })}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1D0B3B] hover:text-[#7B5CFA] transition-colors cursor-pointer"
          >
            <span>Browse All Vessels</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {relatedProducts.map((rel) => (
            <button
              key={rel.id}
              type="button"
              onClick={() => onNavigate({ page: 'product', productId: rel.id })}
              className="group text-left rounded-2xl bg-[#F6F3FF] border border-[#E0D7FE] p-4 hover:border-[#9277FF] transition-all cursor-pointer"
            >
              <div className="aspect-[4/3] rounded-xl overflow-hidden bg-white">
                <div className="w-full h-full transition-transform duration-500 group-hover:scale-105">
                  <SafeImage
                    src={rel.primaryImage}
                    alt={rel.title}
                    className={`w-full h-full object-cover ${
                      rel.primaryCropClass ?? 'object-center'
                    }`}
                  />
                </div>
              </div>
              <div className="pt-3 px-0.5">
                <p className="text-xs text-[#1D0B3B]/60">
                  {rel.category} · {rel.capacity}
                </p>
                <p className="mt-1 font-sans text-base font-bold text-[#1D0B3B] group-hover:text-[#3B1785] transition-colors">
                  {rel.title}
                </p>
                <p className="mt-1 text-sm font-bold text-[#1D0B3B] tabular-nums">
                  {formatINR(rel.price)}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
