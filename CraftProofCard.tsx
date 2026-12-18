import { CheckCircle2 } from 'lucide-react';
import { STORE_CONFIG } from '../config/storeConfig';
import { CRAFT_STORY_IMAGE } from '../data/catalog';
import { SafeImage } from './SafeImage';

const PURPLE_TICKER_ITEMS = [
  { bold: 'Pay in 3.', light: 'No extra cost.' },
  { bold: '100% Lead-Free Glazes', light: '' },
  { bold: 'Honeycomb Safe Packing', light: '' },
  { bold: 'Live Packed Tracking', light: '' },
  { bold: '100% Breakage Replacement', light: '' },
];

export function CraftProofCard() {
  const repeated = [...PURPLE_TICKER_ITEMS, ...PURPLE_TICKER_ITEMS];

  return (
    <section className="bg-white">
      {/* Dark Violet Marquee Strip matching Screenshot 3 */}
      <div className="bg-[#3B1785] text-white py-2.5 overflow-hidden">
        <div className="animate-marquee items-center gap-8 text-xs sm:text-sm">
          {repeated.map((item, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-8 whitespace-nowrap shrink-0"
            >
              <span>
                <strong className="font-semibold">{item.bold}</strong>{' '}
                {item.light && (
                  <span className="text-[#D4C8FF] font-normal">{item.light}</span>
                )}
              </span>
              <span aria-hidden="true" className="text-[#9277FF]">
                •
              </span>
            </span>
          ))}
        </div>
      </div>

      {/* Clinically Proven / Craft Proof Split Card matching Screenshot 3 */}
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="rounded-2xl border border-[#E0D7FE] bg-white shadow-[0_12px_36px_-22px_rgba(29,11,59,0.2)] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left Studio Portrait */}
          <div className="lg:col-span-6 relative min-h-[320px] sm:min-h-[420px] bg-[#EFEAFC]">
            <SafeImage
              src={CRAFT_STORY_IMAGE}
              alt="Master potter shaping clay jars on a wooden flywheel at Clay Vibes Tavishi studio"
              className="w-full h-full object-cover"
            />
            <div className="absolute top-5 left-5 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-white/95 text-[#1D0B3B] text-[11px] font-bold tracking-wider uppercase shadow-sm">
              <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
              <span>Kiln Tested &amp; Lead-Free</span>
            </div>
          </div>

          {/* Right Editorial Testimonial & 4-Stat Grid */}
          <div className="lg:col-span-6 p-7 sm:p-10 lg:p-12 flex flex-col justify-center">
            <h2 className="font-serif text-3xl sm:text-[2.6rem] font-bold leading-[1.1] text-[#1D0B3B]">
              Crafted cleanly.{' '}
              <span className="text-[#9277FF]">Traditionally trusted.</span>
            </h2>

            <blockquote className="mt-6 pl-4 border-l-2 border-[#7B5CFA] text-sm sm:text-base text-[#1D0B3B]/80 leading-relaxed">
              “Every {STORE_CONFIG.brandName} vessel is hand-thrown from mineral-rich river
              clay and fired with tested wood-ash glazes—designed to keep spices, curd,
              and morning rituals pure.”
            </blockquote>

            <div className="mt-5 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#7B5CFA] text-white text-xs font-bold flex items-center justify-center shrink-0">
                TS
              </div>
              <div>
                <p className="text-sm font-bold text-[#1D0B3B]">Tavishi Sharma</p>
                <p className="text-xs text-[#1D0B3B]/60">
                  Founder &amp; Master Potter · {STORE_CONFIG.brandOrigin}
                </p>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-[#EFEAFC] grid grid-cols-2 sm:grid-cols-4 gap-5">
              <div>
                <p className="text-xl font-bold text-[#3B1785]">100%</p>
                <p className="mt-0.5 text-[11px] text-[#1D0B3B]/65">
                  Lead-Free Glazes
                </p>
              </div>
              <div>
                <p className="text-xl font-bold text-[#3B1785]">12K+</p>
                <p className="mt-0.5 text-[11px] text-[#1D0B3B]/65">
                  Satisfied Homes
                </p>
              </div>
              <div>
                <p className="text-xl font-bold text-[#3B1785]">24 pcs</p>
                <p className="mt-0.5 text-[11px] text-[#1D0B3B]/65">
                  Small-Batch Kiln Runs
                </p>
              </div>
              <div>
                <p className="text-xl font-bold text-[#3B1785]">0%</p>
                <p className="mt-0.5 text-[11px] text-[#1D0B3B]/65">
                  Plastic in Packing
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
