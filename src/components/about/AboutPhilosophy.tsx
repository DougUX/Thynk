// @ts-nocheck
'use client';


import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

const EASE = [0.16, 1, 0.3, 1] as const;

export default function AboutPhilosophy() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref as React.RefObject<Element>, {
    once: true,
    margin: '-100px',
  });

  return (
    <section ref={ref} className="py-32 md:py-40 px-8 md:px-16">
      {/* Label */}
      <motion.p
        className="text-white/40 text-xs tracking-[0.4em] uppercase font-futura mb-12 md:mb-16"
        initial={{ opacity: 0, y: 20 }}
        animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
        transition={{ duration: 0.9, ease: EASE, delay: 0.05 }}
      >
        Our Philosophy
      </motion.p>

      {/* Headline beat 1 */}
      <div className="overflow-hidden">
        <motion.span
          className="text-white font-futura font-bold leading-[0.9] tracking-tight block"
          style={{ fontSize: 'clamp(2.5rem, 6vw, 7.5rem)' }}
          initial={{ opacity: 0, y: 50 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.1 }}
        >
          DESIGN ISN&rsquo;T
        </motion.span>
      </div>
      <div className="overflow-hidden">
        <motion.span
          className="text-white font-futura font-bold leading-[0.9] tracking-tight block"
          style={{ fontSize: 'clamp(2.5rem, 6vw, 7.5rem)' }}
          initial={{ opacity: 0, y: 50 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.24 }}
        >
          DECORATION.
        </motion.span>
      </div>

      {/* Headline beat 2 */}
      <div className="overflow-hidden mt-6 md:mt-8">
        <motion.span
          className="text-white font-futura font-bold leading-[0.9] tracking-tight block"
          style={{ fontSize: 'clamp(2.5rem, 6vw, 7.5rem)' }}
          initial={{ opacity: 0, y: 50 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.38 }}
        >
          IT&rsquo;S A DECISION.
        </motion.span>
      </div>

      {/* Body */}
      <motion.p
        className="text-white/50 font-futura mt-14 md:mt-20 leading-relaxed max-w-lg"
        style={{ fontSize: 'clamp(0.9rem, 1.1vw, 1.15rem)' }}
        initial={{ opacity: 0, y: 40 }}
        animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
        transition={{ duration: 0.9, ease: EASE, delay: 0.55 }}
      >
        Every detail influences how a product is understood, used and valued. We
        design with clarity, purpose and precision.
      </motion.p>

      <motion.p
        className="text-white/60 font-futura mt-8 leading-relaxed max-w-lg"
        style={{ fontSize: 'clamp(0.9rem, 1.1vw, 1.15rem)' }}
        initial={{ opacity: 0, y: 40 }}
        animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
        transition={{ duration: 0.9, ease: EASE, delay: 0.68 }}
      >
        The goal is simple: make the final result feel inevitable.
      </motion.p>
    </section>
  );
}
