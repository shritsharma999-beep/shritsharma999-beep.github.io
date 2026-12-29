import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Product } from '../data/catalog';
import type { PageRoute } from '../utils/router';
import { SafeImage } from './SafeImage';

interface HeroProps {
  onNavigate: (route: PageRoute) => void;
  onAddToCart: (product: Product) => void;
}

export function Hero({ onNavigate, onAddToCart }: HeroProps) {
  const { homepageSettings, products } = useStore();
  const slides = homepageSettings.heroSlides;
  const [slideIdx, setSlideIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const safeSlideCount = Math.max(1, slides.length);
  const clampedIdx = slideIdx % safeSlideCount;

  useEffect(() => {
    if (isPaused || slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % slides.length);
    }, 3800);
    return () => window.clearInterval(timer);
  }, [isPaused, slides.length]);

  if (slides.length === 0) return null;

  return (
    <section id="top" className="bg-[#fbf6de]">
      {/* Full-Width Editorial Ceramic Carousel Banner (Pravahya style) */}
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 pt-3 sm:pt-4">
        <div
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          className="relative rounded-[12px] overflow-hidden shadow-[4px_4px_10px_0px_rgba(16,57,72,0.16)] h-[240px] sm:h-[340px] lg:h-[420px]"
        >
          {/* Sliding Horizontal Flex Track */}
          <div
            className="flex h-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
            style={{ transform: `translateX(-${clampedIdx * 100}%)` }}
          >
            {slides.map((slide) => {
              const spotlightProduct =
                products.find((p) => p.id === slide.productId) ?? products[0];
              const bgImg = slide.images[0]?.src ?? spotlightProduct?.primaryImage;

              return (
                <div
                  key={slide.id}
                  className="relative w-full h-full shrink-0 bg-[#083c5c] text-[#fbf6de] flex items-center justify-center overflow-hidden"
                >
                  {/* Full-bleed lifestyle background image */}
                  {bgImg && (
                    <SafeImage
                      src={bgImg}
                      alt={slide.headlineLine1}
                      loading="eager"
                      className="absolute inset-0 w-full h-full object-cover object-center scale-[1.02]"
                    />
                  )}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#083c5c]/70 via-[#083c5c]/35 to-[#083c5c]/20"
                  />

                  <div className="relative z-10 max-w-2xl mx-auto px-10 sm:px-14 text-center flex flex-col items-center">
                    <h1 className="font-serif text-[1.75rem] sm:text-[2.6rem] lg:text-[3.2rem] font-semibold leading-[1.08] text-[#fbf6de] tracking-[0.015em] drop-shadow-sm">
                      <span className="block">{slide.headlineLine1}</span>
                      <span className="block">{slide.headlineLine2}</span>
                    </h1>

                    <p className="mt-2.5 text-xs sm:text-sm lg:text-base font-normal text-[#fbf6de]/90 line-clamp-2 max-w-lg drop-shadow-xs">
                      {slide.subline}
                    </p>

                    <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => onNavigate(slide.route)}
                        className="inline-flex items-center gap-2.5 pl-2 pr-6 py-1.5 sm:py-2 rounded-full bg-[#fbf6de] text-[#083c5c] font-medium text-xs sm:text-sm shadow-[4px_4px_5px_0px_rgba(16,57,72,0.25)] hover:bg-white transition-all cursor-pointer"
                      >
                        <span className="w-7 h-7 rounded-full bg-[#e1523c] text-[#fbf6de] font-serif font-bold text-sm flex items-center justify-center shrink-0">
                          C
                        </span>
                        <span>{slide.ctaLabel}</span>
                      </button>
                      {spotlightProduct && (
                        <button
                          type="button"
                          onClick={() => onAddToCart(spotlightProduct)}
                          className="hidden sm:inline-flex px-5 py-2.5 rounded-full bg-[#e1523c] text-[#fcfcfc] text-xs sm:text-sm font-medium shadow-[4px_4px_5px_0px_rgba(16,57,72,0.2)] hover:bg-[#c94430] transition-colors cursor-pointer"
                        >
                          Add + ₹{spotlightProduct.price.toLocaleString('en-IN')}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Left / Right Circular Carousel Controls */}
          <button
            type="button"
            onClick={() =>
              setSlideIdx((prev) => (prev - 1 + slides.length) % slides.length)
            }
            aria-label="Previous hero slide"
            className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-[#fbf6de]/95 text-[#083c5c] shadow-md flex items-center justify-center hover:bg-white transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setSlideIdx((prev) => (prev + 1) % slides.length)}
            aria-label="Next hero slide"
            className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-[#fbf6de]/95 text-[#083c5c] shadow-md flex items-center justify-center hover:bg-white transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          {/* Bottom White Dot Pagination */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
            {slides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSlideIdx(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  idx === clampedIdx
                    ? 'w-6 bg-[#fbf6de]'
                    : 'w-2 bg-[#fbf6de]/50 hover:bg-[#fbf6de]/85'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
