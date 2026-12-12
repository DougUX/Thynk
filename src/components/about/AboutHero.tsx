// @ts-nocheck
'use client';


import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

const EASE = [0.16, 1, 0.3, 1] as const;

export default function AboutHero() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref as React.RefObject<Element>, {
    once: true,
    margin: '-100px',
  });

  return (
    <section
      ref={ref}
      className="min-h-[100svh] flex flex-col justify-end px-8 md:px-16 pb-24 md:pb-32 pt-40"
    >
      {/* Label */}
      <motion.p
        className="w-fit bg-thynkRed text-black px-2.5 py-1 text-xs tracking-[0.4em] uppercase font-futura mb-10 md:mb-14"
        initial={{ opacity: 0, y: 20 }}
        animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
        transition={{ duration: 0.9, ease: EASE, delay: 0.1 }}
      >
        About THYNK
      </motion.p>

      <h1 aria-label="Ideas to products. End to end.">
      {/* Line 1 */}
      <span className="block overflow-hidden" aria-hidden="true">
        <motion.span
          className="text-white font-futura font-bold leading-[0.88] tracking-tight block"
          style={{ fontSize: 'clamp(3.5rem, 10vw, 11rem)' }}
          initial={{ opacity: 0, y: 60 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 60 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.2 }}
        >
          IDEAS TO
        </motion.span>
      </span>

      {/* Line 2 */}
      <span className="block overflow-hidden" aria-hidden="true">
        <motion.span
          className="text-white font-futura font-bold leading-[0.88] tracking-tight block"
          style={{ fontSize: 'clamp(3.5rem, 10vw, 11rem)' }}
          initial={{ opacity: 0, y: 60 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 60 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.35 }}
        >
          PRODUCTS<span className="text-thynkRed">.</span>
        </motion.span>
      </span>

      {/* Line 3 — subdued second beat */}
      <span className="block overflow-hidden mt-2" aria-hidden="true">
        <motion.span
          className="text-white/60 font-futura font-bold leading-[0.88] tracking-tight block"
          style={{ fontSize: 'clamp(2.5rem, 7vw, 8rem)' }}
          initial={{ opacity: 0, y: 40 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.55 }}
        >
          END TO END.
        </motion.span>
      </span>
      </h1>

      <motion.p
        className="mt-10 md:mt-14 max-w-md text-white/60 font-futura text-sm md:text-base tracking-wide leading-relaxed"
        initial={{ opacity: 0, y: 30 }}
        animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
        transition={{ duration: 0.9, ease: EASE, delay: 0.7 }}
      >
        <span className="block text-white font-bold uppercase tracking-[0.2em] text-[11px] md:text-xs mb-3">
          Who makes it<span className="text-thynkRed">.</span>
        </span>
        The studio behind the work. THYNK is a London design studio that takes an idea from
        first sketch to finished product: bottles, packaging, brands and digital. Here is what
        we do, how we work, and the awards along the way.
      </motion.p>
    </section>
  );
}
