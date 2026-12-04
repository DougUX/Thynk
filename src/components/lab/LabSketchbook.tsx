// @ts-nocheck
'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

const EASE = [0.16, 1, 0.3, 1];

const SLOT_LAYOUT = [
  { colSpan: 'md:col-span-2', aspect: 'aspect-[16/10]', title: 'BOTTLE STUDIES' },
  { colSpan: 'md:col-span-1', aspect: 'aspect-[4/5]', title: 'PACKAGING STUDIES' },
  { colSpan: 'md:col-span-1', aspect: 'aspect-[4/5]', title: 'PRODUCT STUDIES' },
  { colSpan: 'md:col-span-1', aspect: 'aspect-[4/5]', title: 'FORM EXPLORATION' },
  { colSpan: 'md:col-span-2', aspect: 'aspect-[16/10]', title: 'EXPERIMENTS' },
];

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
    <section ref={ref} className="bg-black px-8 md:px-16 py-24 md:py-40">
      {/* Section label */}
      <motion.p
        className="flex items-center gap-2.5 text-white/50 text-[10px] tracking-[0.4em] uppercase font-futura mb-12"
        initial={{ opacity: 0, y: 20 }}
        animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
        transition={{ duration: 0.7, ease: EASE, delay: 0 }}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-thynkGreen" />
        <span>SKETCHBOOK</span>
      </motion.p>

      {/* Mixed editorial grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
        {displayItems.map((img, i) => {
          const layout = SLOT_LAYOUT[i % SLOT_LAYOUT.length];
          return (
            <motion.div
              key={img.src}
              className={`group ${layout.colSpan} flex flex-col`}
              initial={{ opacity: 0, y: 40 }}
              animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
              transition={{ duration: 0.9, ease: EASE, delay: 0.08 + i * 0.08 }}
            >
              <div
                className={`w-full ${layout.aspect} bg-[#08080a] border border-white/10 overflow-hidden relative`}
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
                  <p className="text-white/40 font-futura text-[10px] tracking-[0.25em] uppercase mt-1">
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
