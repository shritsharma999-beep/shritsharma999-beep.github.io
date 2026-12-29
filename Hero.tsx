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

function FourPointStar({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 0C12.9 7.2 16.8 11.1 24 12C16.8 12.9 12.9 16.8 12 24C11.1 16.8 7.2 12.9 0 12C7.2 11.1 11.1 7.2 12 0Z" />
    </svg>
  );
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
    <section id="top" className="bg-white">
      {/* Ultra-Compact Full-Width Rounded Auto-Sliding Banner */}
      <div className="max-w-[1400px] mx-auto px-3 sm:px-6 lg:px-8 pt-2 sm:pt-2.5">
        <div
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          className="relative rounded-2xl overflow-hidden border border-[#1D0B3B]/35 shadow-[0_12px_30px_-16px_rgba(29,11,59,0.28)] h-[175px] sm:h-[195px] lg:h-[210px]"
        >
          {/* Sliding Horizontal Flex Track */}
          <div
            className="flex h-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
            style={{ transform: `translateX(-${clampedIdx * 100}%)` }}
          >
            {slides.map((slide) => {
              const spotlightProduct =
                products.find((p) => p.id === slide.productId) ?? products[0];

              return (
                <div
                  key={slide.id}
                  className={`relative w-full h-full shrink-0 bg-gradient-to-r ${slide.gradient} text-white flex items-center`}
                >
                  {/* Crisp 4-Point Sparkle Stars */}
                  <FourPointStar className="absolute top-4 left-8 sm:left-12 w-5 h-5 sm:w-6 sm:h-6 text-white/90" />
                  <FourPointStar className="hidden sm:block absolute bottom-5 left-[44%] w-4 h-4 text-white/85" />
                  <FourPointStar className="hidden md:block absolute top-5 right-[27rem] lg:right-[29rem] w-5 h-5 text-white/90" />

                  <div className="relative z-10 w-full h-full grid grid-cols-12 items-center px-11 sm:px-14 lg:px-16 gap-3 sm:gap-4">
                    {/* Left Copy & White Serif CTA */}
                    <div className="col-span-8 md:col-span-7 flex flex-col items-start text-left">
                      <h1 className="font-serif text-[1.1rem] sm:text-2xl lg:text-[2rem] font-bold leading-[1.08] text-white tracking-tight">
                        <span className="block">{slide.headlineLine1}</span>
                        <span className="block">{slide.headlineLine2}</span>
                      </h1>

                      <p className="mt-1 text-[11px] sm:text-xs lg:text-sm font-medium text-white/95 line-clamp-1 max-w-lg">
                        {slide.subline}
                      </p>

                      <div className="mt-2.5 sm:mt-3 flex items-center justify-start gap-2">
                        <button
                          type="button"
                          onClick={() => onNavigate(slide.route)}
                          className={`px-4 sm:px-6 py-1.5 sm:py-2 rounded-xl bg-white ${slide.ctaTextColor} font-serif font-bold text-xs sm:text-base leading-none shadow-md hover:bg-[#F6F3FF] transition-colors cursor-pointer`}
                        >
                          <span>{slide.ctaLabel}</span>
                        </button>
                        {spotlightProduct && (
                          <button
                            type="button"
                            onClick={() => onAddToCart(spotlightProduct)}
                            className="hidden sm:inline-flex px-3.5 py-2 rounded-xl bg-white/15 backdrop-blur-sm border border-white/35 text-white text-xs sm:text-sm font-semibold leading-none hover:bg-white hover:text-[#1D0B3B] transition-colors cursor-pointer"
                          >
                            + ₹{spotlightProduct.price.toLocaleString('en-IN')}
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Right Multi-Image Pottery Showcase */}
                    <div className="col-span-4 md:col-span-5 flex items-center justify-end gap-2 h-full py-2.5 pr-1">
                      {slide.images.map((img, idx) => (
                        <button
                          key={`${slide.id}-img-${idx}`}
                          type="button"
                          onClick={() =>
                            onNavigate({
                              page: 'product',
                              productId: img.productId,
                            })
                          }
                          aria-label={`View ${img.alt}`}
                          className={`group relative overflow-hidden rounded-xl bg-white/15 backdrop-blur-sm border border-white/40 shadow-xl cursor-pointer transition-transform duration-300 hover:-translate-y-0.5 ${
                            idx === 0
                              ? 'w-full md:w-36 lg:w-44 h-full max-h-[128px] sm:max-h-[155px] lg:max-h-[172px]'
                              : idx === 1
                                ? 'hidden md:block w-24 lg:w-28 h-[86%] max-h-[150px]'
                                : 'hidden lg:block w-24 h-[76%] max-h-[135px]'
                          }`}
                        >
                          <SafeImage
                            src={img.src}
                            alt={img.alt}
                            loading="eager"
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                          {idx === 0 && slide.stamp && (
                            <span className="hidden sm:inline-block absolute top-1.5 left-1.5 px-2 py-0.5 rounded-full bg-white text-[#1D0B3B] text-[9px] font-bold uppercase tracking-wider shadow-sm">
                              {slide.stamp}
                            </span>
                          )}
                        </button>
                      ))}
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
            className="absolute left-2.5 sm:left-3.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white text-[#1D0B3B] shadow-md flex items-center justify-center hover:bg-[#F6F3FF] transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setSlideIdx((prev) => (prev + 1) % slides.length)}
            aria-label="Next hero slide"
            className="absolute right-2.5 sm:right-3.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white text-[#1D0B3B] shadow-md flex items-center justify-center hover:bg-[#F6F3FF] transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          {/* Bottom Translucent Capsule Pagination Dots */}
          <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[#1D0B3B]/25 backdrop-blur-sm">
            {slides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSlideIdx(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  idx === clampedIdx
                    ? 'w-5 bg-white'
                    : 'w-1.5 bg-white/55 hover:bg-white/85'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
