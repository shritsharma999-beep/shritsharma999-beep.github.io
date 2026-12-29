import { Gift, PackageCheck, ShieldCheck, Sparkles } from 'lucide-react';
import { RevealOnScroll } from './RevealOnScroll';

const TRUST_PILLARS = [
  {
    icon: PackageCheck,
    title: 'Breakage-Free Packaging',
    description:
      'Double-walled kraft boxes with honeycomb paper sleeves. Free instant replacement if anything chips in transit.',
  },
  {
    icon: ShieldCheck,
    title: 'Food-Safe Glazes',
    description:
      '100% lead-free, cadmium-free mineral glazes and pure unglazed clay safe for daily cooking and pantry storage.',
  },
  {
    icon: Sparkles,
    title: 'Handmade Uniqueness',
    description:
      'Subtle wheel ridges and kiln-flame freckles ensure no two jars or mugs in your kitchen are identical.',
  },
  {
    icon: Gift,
    title: 'Custom & Bulk Gifting',
    description:
      'Curated linen-wrapped gift sets for weddings, housewarmings, and hospitality studios.',
  },
];

export function TrustStrip() {
  return (
    <section
      aria-label="Why choose Clay Vibes Tavishi"
      className="bg-[#fbf6de] border-b border-[#083c5c]/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-8">
          {TRUST_PILLARS.map((pillar, index) => {
            const Icon = pillar.icon;
            return (
              <RevealOnScroll key={pillar.title} delayMs={index * 60}>
                <div className="flex items-start gap-3 sm:gap-3.5">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white text-[#083c5c] shadow-[2px_2px_4px_0px_rgba(16,57,72,0.12)] flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  <div>
                    <h3 className="font-serif text-[14px] sm:text-[16px] font-medium text-[#083c5c] leading-snug">
                      {pillar.title}
                    </h3>
                    <p className="mt-0.5 text-[11px] sm:text-xs text-[#083c5c]/75 leading-relaxed line-clamp-2">
                      {pillar.description}
                    </p>
                  </div>
                </div>
              </RevealOnScroll>
            );
          })}
        </div>
      </div>
    </section>
  );
}
