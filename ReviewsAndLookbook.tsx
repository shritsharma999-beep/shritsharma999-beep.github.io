import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  LOOKBOOK_TILES,
  REVIEWS,
  type Product,
} from '../data/catalog';
import { RevealOnScroll } from './RevealOnScroll';
import { SafeImage } from './SafeImage';

interface ReviewsAndLookbookProps {
  onQuickView: (product: Product) => void;
}

export function ReviewsAndLookbook({ onQuickView }: ReviewsAndLookbookProps) {
  const { products } = useStore();
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<'next' | 'prev'>('next');
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setDirection('next');
      setActiveIndex((prev) => (prev + 1) % REVIEWS.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [paused]);

  const currentReview = REVIEWS[activeIndex];
  const matchedProduct = products.find(
    (p) => p.title === currentReview.purchasedItem
  );

  const handleLookbookClick = (productId: string) => {
    const found = products.find((p) => p.id === productId);
    if (found) onQuickView(found);
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      {/* Customer Testimonials */}
      <RevealOnScroll>
        <div
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          className="rounded-2xl bg-[#F6F3FF] border border-[#E0D7FE] p-7 sm:p-11 mb-14 overflow-hidden"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-3xl">
              <div className="flex items-center gap-2 text-xs tracking-[0.16em] uppercase font-bold text-[#7B5CFA] mb-3.5">
                <Quote className="w-4 h-4 text-[#7B5CFA]" />
                <span>Notes from Collectors</span>
              </div>

              <div
                key={currentReview.id}
                className={
                  direction === 'next'
                    ? 'animate-fade-slide-next'
                    : 'animate-fade-slide-prev'
                }
              >
                <blockquote className="font-serif text-2xl sm:text-3xl leading-snug text-[#1D0B3B]">
                  “{currentReview.quote}”
                </blockquote>

                <div className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#1D0B3B]/70">
                  <span className="font-bold text-[#1D0B3B]">
                    {currentReview.author}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{currentReview.location}</span>
                  <span aria-hidden="true">·</span>
                  {matchedProduct ? (
                    <button
                      type="button"
                      onClick={() => onQuickView(matchedProduct)}
                      className="font-semibold text-[#7B5CFA] hover:underline underline-offset-4 cursor-pointer"
                    >
                      {currentReview.purchasedItem}
                    </button>
                  ) : (
                    <span className="font-semibold text-[#7B5CFA]">
                      {currentReview.purchasedItem}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0 self-start md:self-end">
              <button
                type="button"
                onClick={() => {
                  setDirection('prev');
                  setActiveIndex((prev) => (prev - 1 + REVIEWS.length) % REVIEWS.length);
                }}
                aria-label="Previous customer review"
                className="w-10 h-10 rounded-full border border-[#C6B8FF] bg-white flex items-center justify-center text-[#1D0B3B] hover:bg-[#1D0B3B] hover:text-white hover:border-[#1D0B3B] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs font-semibold tabular-nums text-[#1D0B3B]/70 px-1">
                {activeIndex + 1} / {REVIEWS.length}
              </span>
              <button
                type="button"
                onClick={() => {
                  setDirection('next');
                  setActiveIndex((prev) => (prev + 1) % REVIEWS.length);
                }}
                aria-label="Next customer review"
                className="w-10 h-10 rounded-full border border-[#C6B8FF] bg-white flex items-center justify-center text-[#1D0B3B] hover:bg-[#1D0B3B] hover:text-white hover:border-[#1D0B3B] transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </RevealOnScroll>

      {/* 4-Column Lookbook Gallery */}
      <RevealOnScroll>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs tracking-[0.16em] uppercase font-bold text-[#7B5CFA] mb-1.5">
              Community Lookbook
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#1D0B3B] text-balance">
              Styled in Your <span className="text-[#9277FF]">Homes</span>
            </h2>
          </div>
          <p className="text-sm text-[#1D0B3B]/65">
            Select any vignette to inspect the featured vessel.
          </p>
        </div>
      </RevealOnScroll>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {LOOKBOOK_TILES.map((tile, index) => (
          <RevealOnScroll key={tile.id} delayMs={index * 65}>
            <button
              type="button"
              onClick={() => handleLookbookClick(tile.productId)}
              className="group relative w-full aspect-[3/4] rounded-2xl overflow-hidden bg-[#F6F3FF] border border-[#E0D7FE] text-left cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#7B5CFA]"
            >
              <SafeImage
                src={tile.image}
                alt={`${tile.title} — ${tile.roomLabel}`}
                className={`w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 ${
                  tile.cropClass ?? 'object-center'
                }`}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#1D0B3B]/85 via-[#1D0B3B]/20 to-transparent opacity-85 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-300"
              />
              <div className="absolute inset-x-4 bottom-4 text-white sm:translate-y-2 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 transition-all duration-300">
                <p className="text-xs text-[#E0D7FE]">{tile.roomLabel}</p>
                <p className="font-serif text-xl font-semibold">{tile.title}</p>
                <p className="mt-1 text-xs underline underline-offset-4">
                  View Featured Piece
                </p>
              </div>
            </button>
          </RevealOnScroll>
        ))}
      </div>
    </section>
  );
}
