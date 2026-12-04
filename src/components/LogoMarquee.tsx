'use client';

/*
  LogoMarquee — infinite horizontal scroll
  ─────────────────────────────────────────
  Duplicates the logo list so the strip loops
  seamlessly. Replace the placeholder <span>
  items with <Image> tags once real assets exist.
  Pauses on hover.
*/

const LOGOS = [
  'THE SPIRIT OF DUBAI',
  'AVIATION SECTOR',
  'MARITIME',
  'TELECOMS',
  'ENTERPRISE TECH',
  'LUXURY FRAGRANCE',
  'PACKAGING DESIGN',
  'DIGITAL PRODUCT',
];

export default function LogoMarquee() {
  // Duplicate for seamless loop
  const items = [...LOGOS, ...LOGOS];

  return (
    <div className="w-full overflow-hidden border-t border-b border-white/10 py-6 select-none">
      {/* Screen-reader version of the strip (the animated one is aria-hidden) */}
      <ul className="sr-only">
        {LOGOS.map((name) => <li key={name}>{name}</li>)}
      </ul>
      <div
        className="flex gap-16 w-max animate-marquee hover:[animation-play-state:paused]"
        aria-hidden="true"
      >
        {items.map((name, i) => (
          <div
            key={i}
            className="flex items-center gap-16 shrink-0"
          >
            {/* Logo placeholder — swap for <Image> when assets are ready */}
            <span className="text-white/50 text-[10px] tracking-[0.3em] uppercase font-futura whitespace-nowrap hover:text-white/90 transition-colors duration-300">
              {name}
            </span>
            {/* Dot separator */}
            <span className="w-1 h-1 rounded-full bg-thynkGreen opacity-40 shrink-0" />
          </div>
        ))}
      </div>
    </div>
  );
}
