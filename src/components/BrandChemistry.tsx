'use client';

/*
  BrandChemistry — full-width scrolling text ticker
  ──────────────────────────────────────────────────
  Large bold type scrolling continuously left.
  Alternates between filled and outlined (stroke) text
  for visual rhythm — same treatment as Produx's ticker.
  All in THYNK green #03FFD1.
*/

const ITEMS = [
  { text: 'SCREEN',      outline: false },
  { text: 'FORM',        outline: true  },
  { text: 'INTELLIGENCE', outline: false },
  { text: 'SCREEN',      outline: true  },
  { text: 'FORM',        outline: false },
  { text: 'INTELLIGENCE', outline: true  },
];

// Star / dot separator between items
const Sep = () => (
  <span
    className="shrink-0 mx-8 md:mx-12 text-thynkGreen opacity-60 self-center"
    style={{ fontSize: 'clamp(1rem, 2vw, 1.6rem)', lineHeight: 1 }}
    aria-hidden="true"
  >
    ✦
  </span>
);

export default function BrandChemistry() {
  // Quadruple to guarantee seamless loop at any screen width
  const repeated = [...ITEMS, ...ITEMS, ...ITEMS, ...ITEMS];

  return (
    <div className="w-full overflow-hidden py-10 border-t border-b border-thynkGreen/20 bg-black">
      <div
        className="flex items-center w-max animate-marquee-slow"
        aria-hidden="true"
      >
        {repeated.map((item, i) => (
          <div key={i} className="flex items-center shrink-0">
            <span
              className="shrink-0 font-futura font-bold tracking-tight uppercase whitespace-nowrap"
              style={{
                fontSize: 'clamp(2.8rem, 6vw, 7rem)',
                lineHeight: 0.9,
                color: item.outline ? 'transparent' : '#03FFD1',
                WebkitTextStroke: item.outline ? '1.5px #03FFD1' : 'none',
              }}
            >
              {item.text}
            </span>
            <Sep />
          </div>
        ))}
      </div>
    </div>
  );
}
