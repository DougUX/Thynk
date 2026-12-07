// @ts-nocheck
'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

const EASE = [0.16, 1, 0.3, 1] as const;

// Four packaging studies that sit under the main "Physical Product & Luxury
// Packaging" visual: archetypes from haute parfumerie, reworked as THYNK
// explorations (no third-party marks).
const STUDIES = [
  {
    src: '/assets/studio/inspiration/crystal-crown-flacon.jpg',
    title: 'Cut Crystal & Crown Stopper',
    note: 'Heirloom flacon',
  },
  {
    src: '/assets/studio/inspiration/black-lacquer-box.jpg',
    title: 'Black Lacquer Presentation Box',
    note: 'Private collection',
  },
  {
    src: '/assets/studio/inspiration/travertine-cap-carton.jpg',
    title: 'Travertine Cap & Debossed Carton',
    note: 'Quiet luxury',
  },
  {
    src: '/assets/studio/inspiration/leather-coffret.jpg',
    title: 'Leather Coffret & Silk Lining',
    note: 'Ceremonial unboxing',
  },
];

export default function AboutPackagingStudies() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref as React.RefObject<Element>, {
    once: true,
    margin: '-100px',
  });

  return (
    <section ref={ref} className="pt-16 md:pt-20 pb-8 px-8 md:px-16">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8 md:mb-10">
        <span className="flex items-center gap-2.5 text-white/60 text-[10px] tracking-[0.3em] uppercase font-futura">
          <span className="w-1.5 h-1.5 bg-thynkRed" />
          <span>Packaging Studies</span>
        </span>
        <p className="text-white/50 text-sm font-futura max-w-md md:text-right leading-relaxed">
          Flacons, stoppers and presentation boxes inspired by the great
          perfume houses, reworked in our own hand.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        {STUDIES.map((s, i) => (
          <motion.figure
            key={s.src}
            className="group relative w-full overflow-hidden border border-white/10 bg-[#08080a]"
            style={{ aspectRatio: '4/5' }}
            initial={{ opacity: 0, y: 40 }}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.08 + i * 0.1 }}
          >
            <img
              src={s.src}
              alt={`${s.title}, luxury perfume packaging study`}
              loading="lazy"
              className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.035]"
            />
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(to top, rgba(0,0,0,0.78) 0%, transparent 42%)',
              }}
            />
            <figcaption className="absolute bottom-4 left-4 right-4 md:bottom-5 md:left-5 md:right-5">
              <span className="hidden md:block text-white/50 text-[10px] tracking-[0.3em] uppercase font-futura mb-1.5">
                {String(i + 1).padStart(2, '0')} · {s.note}
              </span>
              <span className="block text-white/90 text-[10px] md:text-xs tracking-[0.12em] md:tracking-[0.18em] uppercase font-futura leading-snug">
                {s.title}
              </span>
            </figcaption>
          </motion.figure>
        ))}
      </div>
    </section>
  );
}
