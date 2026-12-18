import {
  ArrowRight,
  ChevronRight,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import { CARE_GUIDE_ITEMS } from '../data/catalog';
import type { PageRoute } from '../utils/router';
import { RevealOnScroll } from './RevealOnScroll';

interface CareGuidePageProps {
  onNavigate: (route: PageRoute) => void;
}

export function CareGuidePage({ onNavigate }: CareGuidePageProps) {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 animate-fade-slide-up">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-2 text-xs text-[#1D0B3B]/65 mb-8"
      >
        <button
          type="button"
          onClick={() => onNavigate({ page: 'home' })}
          className="hover:text-[#7B5CFA] transition-colors cursor-pointer"
        >
          Home
        </button>
        <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
        <span className="font-semibold text-[#1D0B3B]">Clay Care Guide</span>
      </nav>

      <RevealOnScroll>
        <div className="max-w-3xl">
          <p className="text-xs tracking-[0.16em] uppercase font-bold text-[#7B5CFA] mb-1.5">
            Clay Care &amp; Longevity
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#1D0B3B] text-balance leading-[1.06]">
            Caring for Natural <span className="text-[#9277FF]">Earthenware</span>
          </h1>
          <p className="mt-4 text-base text-[#1D0B3B]/75 leading-relaxed">
            With simple water seasoning and gentle cleaning, hand-thrown terracotta and
            lead-free stoneware season gracefully across decades of daily kitchen rituals.
          </p>
        </div>
      </RevealOnScroll>

      {/* Step-by-step Care Cards */}
      <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
        {CARE_GUIDE_ITEMS.map((guide, index) => (
          <RevealOnScroll key={guide.id} delayMs={index * 70}>
            <div className="h-full rounded-2xl bg-[#F6F3FF] border border-[#E0D7FE] p-7 sm:p-8">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#7B5CFA] mb-3">
                <Sparkles className="w-3.5 h-3.5 text-[#7B5CFA]" />
                <span>Care Ritual 0{index + 1}</span>
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#1D0B3B]">
                {guide.title}
              </h2>
              <p className="mt-2 text-sm text-[#1D0B3B]/70">{guide.summary}</p>
              <ul className="mt-6 space-y-4 text-sm text-[#1D0B3B]/85 leading-relaxed">
                {guide.steps.map((step, idx) => (
                  <li key={idx} className="flex gap-3">
                    <span className="font-serif text-lg font-bold text-[#7B5CFA] tabular-nums shrink-0">
                      0{idx + 1}.
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>
          </RevealOnScroll>
        ))}
      </div>

      {/* Shipping & Breakage Guarantee Cards */}
      <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-[#1D0B3B] text-white p-7 sm:p-8">
          <div className="w-10 h-10 rounded-full bg-[#7B5CFA]/25 text-[#C6B8FF] flex items-center justify-center mb-4">
            <Truck className="w-5 h-5" />
          </div>
          <h3 className="font-serif text-2xl font-bold">
            Triple-Wall Honeycomb Safe Shipping
          </h3>
          <p className="mt-2.5 text-sm text-[#E0D7FE]/85 leading-relaxed">
            Every order ships within 48 hours in double-walled kraft cartons cushioned
            with zero-plastic die-cut honeycomb sleeves. Pan-India delivery is free on
            every order.
          </p>
        </div>

        <div className="rounded-2xl bg-[#3B1785] text-white p-7 sm:p-8">
          <div className="w-10 h-10 rounded-full bg-[#DCFCE7]/20 text-[#DCFCE7] flex items-center justify-center mb-4">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h3 className="font-serif text-2xl font-bold">
            100% Breakage Replacement Guarantee
          </h3>
          <p className="mt-2.5 text-sm text-[#E0D7FE]/85 leading-relaxed">
            If any jar, canister, or mug arrives chipped or cracked, share a quick photo
            within 48 hours of delivery and we dispatch a fresh replacement at zero extra
            cost.
          </p>
        </div>
      </div>

      {/* Connected Next Actions */}
      <div className="mt-12 rounded-2xl bg-[#F6F3FF] border border-[#E0D7FE] p-7 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
        <div>
          <h3 className="font-serif text-2xl font-bold text-[#1D0B3B]">
            Ready to bring hand-thrown clay home?
          </h3>
          <p className="mt-1 text-sm text-[#1D0B3B]/70">
            Explore breathable terracotta barnis, stoneware canisters, and tracked dispatch.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate({ page: 'shop', category: 'All' })}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1D0B3B] text-white text-xs font-semibold hover:bg-[#3B1785] transition-colors cursor-pointer"
          >
            <span>Shop All Vessels</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'track-orders' })}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-[#C6B8FF] bg-white text-[#1D0B3B] text-xs font-semibold hover:border-[#3B1785] transition-colors cursor-pointer"
          >
            <PackageCheck className="w-3.5 h-3.5 text-[#7B5CFA]" />
            <span>Track an Order</span>
          </button>
        </div>
      </div>
    </section>
  );
}
