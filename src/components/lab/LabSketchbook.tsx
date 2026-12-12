// @ts-nocheck
'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

const EASE = [0.16, 1, 0.3, 1];

// Pinned up on the studio wall: each print hangs at its own slight angle
// under a strip of tape, with a handwritten note, and straightens when you
// look at it.
const SLOT_LAYOUT = [
  { colSpan: 'md:col-span-2', aspect: 'aspect-[16/10]', title: 'BOTTLE STUDIES', tilt: -2.2, tape: 'teal', note: 'shoulders!' },
  { colSpan: 'md:col-span-1', aspect: 'aspect-[4/5]', title: 'PACKAGING STUDIES', tilt: 2.6, tape: 'red', note: 'lid too tall?' },
  { colSpan: 'md:col-span-1', aspect: 'aspect-[4/5]', title: 'PRODUCT STUDIES', tilt: -1.6, tape: 'white', note: 'keep this one' },
  { colSpan: 'md:col-span-1', aspect: 'aspect-[4/5]', title: 'FORM EXPLORATION', tilt: 3, tape: 'teal', note: 'softer…' },
  { colSpan: 'md:col-span-2', aspect: 'aspect-[16/10]', title: 'EXPERIMENTS', tilt: 1.4, tape: 'red', note: 'all of them?' },
];

const TAPE = {
  teal: 'rgba(3,255,209,0.55)',
  red: 'rgba(255,45,45,0.6)',
  white: 'rgba(255,255,255,0.45)',
};

export default function LabSketchbook({
  images = [],
}: {
  images?: { src: string; label: string }[];
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '0px' });

  const displayItems = images.slice(0, 5);
  if (displayItems.length === 0) return null;

  return (
    <section ref={ref} className="bg-black px-8 md:px-16 py-24 md:py-40 overflow-x-clip">
      {/* Section label */}
      <motion.p
        className="flex items-center gap-2.5 text-white/50 text-[10px] tracking-[0.4em] uppercase font-futura mb-12"
        initial={{ opacity: 0, y: 20 }}
        animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
        transition={{ duration: 0.7, ease: EASE, delay: 0 }}
      >
        <span className="w-1.5 h-1.5 bg-thynkRed" />
        <span>SKETCHBOOK</span>
      </motion.p>

      {/* Mixed editorial grid, pinned up */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-12">
        {displayItems.map((img, i) => {
          const layout = SLOT_LAYOUT[i % SLOT_LAYOUT.length];
          return (
            <motion.div
              key={img.src}
              className={`group ${layout.colSpan} flex flex-col relative`}
              style={{ transformOrigin: '50% 0%' }}
              initial={{ opacity: 0, y: -60, rotate: layout.tilt * 4 }}
              animate={inView ? { opacity: 1, y: 0, rotate: layout.tilt } : { opacity: 0, y: -60, rotate: layout.tilt * 4 }}
              whileHover={{ rotate: 0, y: -6, transition: { type: 'spring', stiffness: 260, damping: 18 } }}
              transition={{ type: 'spring', stiffness: 120, damping: 9, mass: 0.9, delay: 0.08 + i * 0.12 }}
            >
              {/* Tape */}
              <span
                aria-hidden="true"
                className="absolute z-10 left-1/2 -top-3 w-24 h-6 -translate-x-1/2"
                style={{
                  background: TAPE[layout.tape],
                  transform: `translateX(-50%) rotate(${-layout.tilt * 1.6}deg)`,
                  mixBlendMode: 'screen',
                }}
              />
              {/* Handwritten note on the print */}
              <span
                aria-hidden="true"
                className="absolute z-10 right-3 top-4 font-hand text-[20px] md:text-[24px] leading-none text-thynkRed px-2 py-0.5 bg-white/90 shadow-lg"
                style={{ transform: `rotate(${layout.tilt * 2}deg)` }}
              >
                {layout.note}
              </span>
              <div
                className={`w-full ${layout.aspect} bg-[#08080a] border border-white/10 overflow-hidden relative shadow-[0_24px_50px_-20px_rgba(0,0,0,0.9)]`}
              >
                <img
                  src={img.src}
                  alt={img.label}
                  loading="lazy"
                  className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                />
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      'linear-gradient(to top, rgba(0,0,0,0.45) 0%, transparent 35%)',
                  }}
                />
              </div>
              <div className="mt-3.5 flex items-baseline justify-between gap-4">
                <div>
                  <p className="text-white font-futura text-xs tracking-[0.25em] uppercase">
                    {layout.title}
                  </p>
                  <p className="text-white/50 font-futura text-[10px] tracking-[0.25em] uppercase mt-1">
                    {img.label}
                  </p>
                </div>
                <span className="text-white/50 font-futura text-[10px] tracking-[0.25em]">
                  {String(i + 1).padStart(2, '0')}
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
