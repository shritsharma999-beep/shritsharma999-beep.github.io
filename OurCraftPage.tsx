import { ArrowRight, ChevronRight } from 'lucide-react';
import type { PageRoute } from '../utils/router';
import { CraftStory } from './CraftStory';
import { TrustStrip } from './TrustStrip';

interface OurCraftPageProps {
  onNavigate: (route: PageRoute) => void;
}

export function OurCraftPage({ onNavigate }: OurCraftPageProps) {
  return (
    <div className="animate-fade-slide-up">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-6">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs text-[#1D0B3B]/65 mb-4"
        >
          <button
            type="button"
            onClick={() => onNavigate({ page: 'home' })}
            className="hover:text-[#7B5CFA] transition-colors cursor-pointer"
          >
            Home
          </button>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="font-semibold text-[#1D0B3B]">Our Craft</span>
        </nav>
      </div>

      <CraftStory />
      <TrustStrip />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="rounded-2xl bg-[#1D0B3B] text-white p-8 sm:p-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <p className="text-xs tracking-[0.16em] uppercase font-bold text-[#C6B8FF]">
              Small-Batch Kiln Firing
            </p>
            <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-bold">
              Explore pieces straight from this week’s kiln opening.
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'shop', category: 'All' })}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#7B5CFA] text-white text-xs font-semibold hover:bg-[#9277FF] transition-colors cursor-pointer"
            >
              <span>Shop This Kiln Batch</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'care-guide' })}
              className="px-5 py-3 rounded-full border border-white/25 text-xs font-semibold text-white hover:border-white transition-colors cursor-pointer"
            >
              Read Care Guide
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
