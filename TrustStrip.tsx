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
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 border-b border-[#E0D7FE]"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {TRUST_PILLARS.map((pillar, index) => {
          const Icon = pillar.icon;
          return (
            <RevealOnScroll key={pillar.title} delayMs={index * 60}>
              <div className="flex flex-col">
                <div className="w-10 h-10 rounded-full bg-[#F6F3FF] border border-[#E0D7FE] text-[#7B5CFA] flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-serif text-xl font-bold text-[#1D0B3B]">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-sm text-[#1D0B3B]/70 leading-relaxed">
                  {pillar.description}
                </p>
              </div>
            </RevealOnScroll>
          );
        })}
      </div>
    </section>
  );
}
