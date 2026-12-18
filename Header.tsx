import { Search, Sparkles, UserRound } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildRouteHash, type PageRoute } from '../utils/router';

interface HeaderProps {
  searchQuery: string;
  onNavigate: (route: PageRoute) => void;
  onSearchChange: (value: string) => void;
  onOpenAccount: () => void;
}

const DEFAULT_TOP_PILLS = [
  { lead: 'Trusted by', accent: '12,000+ homes' },
  { lead: '100% Breakage Cover', accent: 'pan-India delivery' },
];

export function Header({
  searchQuery,
  onNavigate,
  onSearchChange,
  onOpenAccount,
}: HeaderProps) {
  const { offers } = useStore();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNavigate({ page: 'shop', category: 'All' });
  };

  const activeOfferPills = offers
    .filter((o) => o.active)
    .map((o) => ({
      lead: o.badgeText || o.title,
      accent: o.promoCode ? `Code: ${o.promoCode}` : o.title,
    }));

  const combinedPills =
    activeOfferPills.length > 0
      ? [...activeOfferPills, ...DEFAULT_TOP_PILLS]
      : [
          { lead: 'Trusted by', accent: '12,000+ homes' },
          { lead: 'Free delivery', accent: 'on every order' },
          { lead: 'Free shipping', accent: 'above ₹499' },
          { lead: '10% off up to ₹150', accent: 'on all prepaid orders' },
          { lead: '100% Breakage Cover', accent: 'pan-India delivery' },
        ];

  const tickerItems = [...combinedPills, ...combinedPills];

  return (
    <div className="sticky top-0 z-40">
      {/* Top Deep Indigo Pill Marquee Bar */}
      <div className="bg-[#1D0B3B] text-white py-1.5 overflow-hidden border-b border-white/10">
        <div className="animate-marquee items-center gap-4 text-[11px] sm:text-xs">
          {tickerItems.map((item, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-4 whitespace-nowrap shrink-0"
            >
              <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full border border-white/20 bg-white/[0.06]">
                <span className="text-[#D4F542] font-semibold">{item.lead}</span>
                <span className="text-white/95">{item.accent}</span>
              </span>
              <Sparkles
                className="w-3 h-3 text-[#8BE9FD] shrink-0"
                aria-hidden="true"
              />
            </span>
          ))}
        </div>
      </div>

      {/* Storefront header with brand, search, and account action */}
      <header className="bg-white/95 backdrop-blur-md border-b border-[#EAE3FF] shadow-[0_2px_14px_-8px_rgba(29,11,59,0.12)]">
        <div className="max-w-[1400px] mx-auto px-3.5 sm:px-6 lg:px-8 h-[68px] sm:h-[76px] flex items-center justify-between gap-3">
          <a
            href={buildRouteHash({ page: 'home' })}
            onClick={(e) => {
              e.preventDefault();
              onNavigate({ page: 'home' });
            }}
            aria-label="Clay Vibes by Tavishi home"
            className="inline-flex flex-col items-center justify-center leading-none whitespace-nowrap shrink-0 py-1 pr-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#7B5CFA] rounded group"
          >
            <span className="relative inline-flex items-center leading-none">
              <span className="font-script text-[28px] sm:text-[35px] font-bold tracking-normal leading-[0.85] text-[#4E2511] drop-shadow-[0_1px_0_rgba(140,83,30,0.12)] group-hover:text-[#3B1785] transition-colors">
                Clay Vibes
              </span>
              <svg
                viewBox="0 0 34 26"
                fill="none"
                aria-hidden="true"
                className="w-5 h-4 sm:w-6 sm:h-[18px] -ml-1 -mt-1.5 text-[#8C531E] group-hover:text-[#7B5CFA] transition-colors shrink-0"
              >
                <path
                  d="M13.0 5.8C11.9 2.6 7.5 2.8 7.1 6.1C6.7 9.2 10.9 12.1 13.1 13.5C15.4 11.7 19.2 8.4 18.7 5.4C18.2 2.5 14.4 2.7 13.0 5.8Z"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M0.5 21.4C8.5 19.6 20.5 16.8 29.8 19.8C31.2 20.3 31.6 21.5 30.8 22.3"
                  stroke="#4E2511"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <span className="inline-flex items-center gap-1.5 mt-1 ml-5 sm:ml-6">
              <span className="w-3 sm:w-3.5 h-[1px] bg-[#9E642A]/75 shrink-0" aria-hidden="true" />
              <span className="font-crest text-[8.5px] sm:text-[9.5px] font-semibold uppercase tracking-[0.22em] text-[#8C531E]">
                BY TAVISHI
              </span>
              <span className="w-3 sm:w-3.5 h-[1px] bg-[#9E642A]/75 shrink-0" aria-hidden="true" />
            </span>
          </a>

          <form
            onSubmit={handleSearchSubmit}
            className="flex min-w-0 flex-1 items-center max-w-[210px] sm:max-w-xs md:max-w-sm rounded-full bg-[#F7F5FF] border border-[#DDD4FF] px-3.5 py-1.5 focus-within:border-[#7B5CFA] transition-colors"
          >
            <Search className="w-4 h-4 text-[#9277FF] shrink-0 mr-2" />
            <label htmlFor="header-search-input" className="sr-only">
              Search clay jars and mugs
            </label>
            <input
              id="header-search-input"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder='Search "Terracotta Barni"'
              className="w-full bg-transparent text-xs text-[#1D0B3B] placeholder:text-[#8E82B8] focus:outline-none"
            />
          </form>
          <button
            type="button"
            onClick={onOpenAccount}
            aria-label="Open saved delivery details"
            title="Saved delivery details"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#C6B8FF] bg-white text-xs font-semibold text-[#1D0B3B] transition-colors hover:bg-[#F6F3FF]"
          >
            <UserRound className="h-4 w-4 text-[#7B5CFA]" aria-hidden="true" />
          </button>
        </div>
      </header>
    </div>
  );
}
