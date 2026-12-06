// @ts-nocheck
'use client';

import { useRef } from 'react';
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'framer-motion';

/*
  BrandChemistry — full-width scrolling text ticker
  ──────────────────────────────────────────────────
  Large bold type scrolling continuously left.
  Alternates between filled and outlined (stroke) text
  for visual rhythm — same treatment as Produx's ticker.
  All in THYNK green #03FFD1.

  Scroll-reactive: the ticker drifts left on its own, speeds up while the
  page is scrolled, and runs the other way when you scroll back up.
  Static for visitors who prefer reduced motion.
*/

// Base drift: 50% of the track (one full loop) every 60s, as before.
const BASE_SPEED = 50 / 60; // % per second

// Wrap v into [min, max) so the loop is seamless.
const wrap = (min, max, v) => {
  const r = max - min;
  return ((((v - min) % r) + r) % r) + min;
};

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
  const reduce = useReducedMotion();

  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { damping: 50, stiffness: 400 });
  // px/s of scroll → extra speed multiplier (clamped so it never gets silly)
  const velocityFactor = useTransform(smoothVelocity, [-2500, 0, 2500], [-6, 0, 6], {
    clamp: true,
  });
  // A slight lean in the direction of travel while scrolling fast.
  const skewX = useTransform(smoothVelocity, [-2500, 2500], [7, -7], { clamp: true });
  const direction = useRef(1);
  const x = useTransform(baseX, (v) => `${wrap(-50, 0, v)}%`);

  useAnimationFrame((_, delta) => {
    if (reduce) return;
    const vf = velocityFactor.get();
    if (vf < 0) direction.current = -1;
    else if (vf > 0) direction.current = 1;
    const moveBy = direction.current * BASE_SPEED * (delta / 1000) * (1 + Math.abs(vf));
    baseX.set(baseX.get() - moveBy);
  });

  return (
    <div className="w-full overflow-hidden py-10 border-t border-b border-thynkGreen/20 bg-black">
      <motion.div
        className="flex items-center w-max will-change-transform"
        style={{ x: reduce ? 0 : x, skewX: reduce ? 0 : skewX }}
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
      </motion.div>
    </div>
  );
}
