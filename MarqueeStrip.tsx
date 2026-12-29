const MARQUEE_ITEMS = [
  'Hand-Thrown Small Batches',
  '100% Lead-Free Glazes',
  'Triple-Wall Honeycomb Safe Shipping',
  'Live Packed Order Tracking',
  'Free Pan-India Delivery on Every Order',
  '100% Breakage Replacement Guarantee',
];

interface MarqueeStripProps {
  items?: string[];
}

export function MarqueeStrip({ items }: MarqueeStripProps) {
  const source = items && items.length > 0 ? items : MARQUEE_ITEMS;
  const repeated = [...source, ...source, ...source];

  return (
    <div
      aria-label="Atelier highlights"
      className="bg-[#ee457d] text-[#fbf6de] py-2.5 overflow-hidden select-none"
    >
      <div className="animate-marquee items-center gap-8 text-xs sm:text-[13px] font-medium tracking-wide">
        {repeated.map((text, idx) => (
          <span key={idx} className="inline-flex items-center gap-8 whitespace-nowrap shrink-0">
            <span>{text}</span>
            <span aria-hidden="true" className="text-[#fbf6de]/75">
              •
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
