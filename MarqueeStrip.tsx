const MARQUEE_ITEMS = [
  'Hand-Thrown Small Batches',
  '100% Lead-Free Glazes',
  'Triple-Wall Honeycomb Safe Shipping',
  'Live Packed Order Tracking',
  'Free Pan-India Delivery on Every Order',
  '100% Breakage Replacement Guarantee',
];

export function MarqueeStrip() {
  const repeated = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];

  return (
    <div
      aria-label="Atelier highlights"
      className="bg-[#B85D3B] text-[#F7F4EF] py-3 overflow-hidden border-b border-[#231F1D]/15 select-none"
    >
      <div className="animate-marquee items-center gap-8 text-xs sm:text-[13px] font-medium tracking-wide">
        {repeated.map((text, idx) => (
          <span key={idx} className="inline-flex items-center gap-8 whitespace-nowrap shrink-0">
            <span>{text}</span>
            <span aria-hidden="true" className="text-[#F7F4EF]/60">
              ✦
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
