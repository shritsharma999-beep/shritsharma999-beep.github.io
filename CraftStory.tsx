import { useEffect, useRef, useState } from 'react';
import { CRAFT_STORY_IMAGE } from '../data/catalog';
import { RevealOnScroll } from './RevealOnScroll';
import { SafeImage } from './SafeImage';

interface AnimatedStatProps {
  target: number;
  suffix: string;
  label: string;
  sublabel: string;
}

function AnimatedStat({ target, suffix, label, sublabel }: AnimatedStatProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [value, setValue] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setValue(target);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && !started) {
          setStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [started, target]);

  useEffect(() => {
    if (!started) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setValue(target);
      return;
    }
    let frame = 0;
    const duration = 900;
    const startTime = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [started, target]);

  return (
    <div ref={ref} className="pt-5 border-t border-[#E0D7FE]">
      <div className="font-serif text-3xl sm:text-4xl font-bold text-[#7B5CFA] tabular-nums">
        {value.toLocaleString('en-IN')}
        {suffix}
      </div>
      <p className="mt-1 text-sm font-bold text-[#1D0B3B]">{label}</p>
      <p className="mt-0.5 text-xs text-[#1D0B3B]/65">{sublabel}</p>
    </div>
  );
}

export function CraftStory() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [parallaxOffset, setParallaxOffset] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const el = sectionRef.current;
        if (el) {
          const rect = el.getBoundingClientRect();
          const viewportCenter = window.innerHeight / 2;
          const elementCenter = rect.top + rect.height / 2;
          const delta = (viewportCenter - elementCenter) * 0.045;
          setParallaxOffset(Math.max(-22, Math.min(22, delta)));
        }
        ticking = false;
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <section
      id="our-craft"
      ref={sectionRef}
      className="bg-[#F6F3FF] border-y border-[#E0D7FE] py-16 sm:py-24 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          {/* Parallax Portrait Frame */}
          <div className="lg:col-span-5">
            <div className="relative h-full min-h-[380px] sm:min-h-[460px] rounded-2xl overflow-hidden bg-white border border-[#E0D7FE] shadow-[0_20px_50px_-24px_rgba(29,11,59,0.22)]">
              <div
                style={{
                  transform: `translate3d(0, ${parallaxOffset}px, 0) scale(1.06)`,
                }}
                className="w-full h-full transition-transform duration-150 ease-out will-change-transform"
              >
                <SafeImage
                  src={CRAFT_STORY_IMAGE}
                  alt="Master potter shaping a raw terracotta jar on a wooden wheel in natural window light"
                  className="w-full h-full object-cover"
                />
              </div>
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#1D0B3B]/60 via-transparent to-transparent pointer-events-none"
              />
              <p className="absolute bottom-5 left-5 right-5 text-xs font-medium tracking-wide text-white/95">
                Third-generation wheel-throwing at our Jaipur studio
              </p>
            </div>
          </div>

          {/* Editorial Process & Animated Counters */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <RevealOnScroll>
              <p className="text-xs tracking-[0.16em] uppercase font-bold text-[#7B5CFA] mb-3">
                Our Craft &amp; Slow Process
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.75rem] font-bold leading-[1.12] text-[#1D0B3B] text-balance">
                Born from River Clay, <span className="text-[#9277FF]">Shaped Without Rush.</span>
              </h2>
              <p className="mt-5 text-base leading-relaxed text-[#1D0B3B]/75">
                Every vessel begins with mineral-rich alluvial clay wedged by hand to
                release trapped air. We throw each piece on slow flywheels, trim foot
                rings while leather-hard, and glaze only with tested lead-free wood-ash
                and mineral slips.
              </p>
            </RevealOnScroll>

            <div className="mt-8 space-y-5">
              <RevealOnScroll delayMs={80}>
                <div className="flex gap-4">
                  <span className="font-serif text-xl font-bold text-[#7B5CFA] tabular-nums shrink-0">
                    01.
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-[#1D0B3B]">
                      Natural Riverbed Clay Sourcing
                    </h3>
                    <p className="mt-1 text-sm text-[#1D0B3B]/70 leading-relaxed">
                      Sieved, sun-aged, and blended without synthetic plasticizers so raw
                      terracotta jars stay naturally breathable.
                    </p>
                  </div>
                </div>
              </RevealOnScroll>

              <RevealOnScroll delayMs={140}>
                <div className="flex gap-4">
                  <span className="font-serif text-xl font-bold text-[#7B5CFA] tabular-nums shrink-0">
                    02.
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-[#1D0B3B]">
                      Hand-Thrown Wheel &amp; Slow Drying
                    </h3>
                    <p className="mt-1 text-sm text-[#1D0B3B]/70 leading-relaxed">
                      Turned in small batches of 24 pieces and shade-cured for five days
                      to prevent hairline warping.
                    </p>
                  </div>
                </div>
              </RevealOnScroll>

              <RevealOnScroll delayMs={200}>
                <div className="flex gap-4">
                  <span className="font-serif text-xl font-bold text-[#7B5CFA] tabular-nums shrink-0">
                    03.
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-[#1D0B3B]">
                      Clean Kiln Firing &amp; Zero-Plastic Packing
                    </h3>
                    <p className="mt-1 text-sm text-[#1D0B3B]/70 leading-relaxed">
                      Fired cleanly at 1,050°C–1,220°C and cushioned in die-cut honeycomb
                      kraft sleeves for safe doorstep arrival.
                    </p>
                  </div>
                </div>
              </RevealOnScroll>
            </div>

            <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-6">
              <AnimatedStat
                target={100}
                suffix="%"
                label="Lead-Free Glazes"
                sublabel="Lab-tested food-safe finishes"
              />
              <AnimatedStat
                target={24}
                suffix=" pcs"
                label="Small-Batch Kiln Runs"
                sublabel="Never mass-molded in factories"
              />
              <AnimatedStat
                target={100}
                suffix="%"
                label="Eco-Safe Packaging"
                sublabel="Honeycomb paper & breakage cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
