// @ts-nocheck
'use client';


import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

const EASE = [0.16, 1, 0.3, 1] as const;

export default function AboutRecognition() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref as React.RefObject<Element>, {
    once: true,
    margin: '-100px',
  });

  return (
    <section ref={ref} className="py-32 md:py-40 px-8 md:px-16">
      {/* Label */}
      <motion.p
        className="text-white/50 text-xs tracking-[0.4em] uppercase font-futura mb-12 md:mb-16"
        initial={{ opacity: 0, y: 20 }}
        animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
        transition={{ duration: 0.9, ease: EASE, delay: 0.05 }}
      >
        Recognition
      </motion.p>

      {/* Large statement */}
      <div className="overflow-hidden">
        <motion.span
          className="text-white font-futura font-bold leading-[0.9] tracking-tight block"
          style={{ fontSize: 'clamp(2.5rem, 5vw, 6.5rem)' }}
          initial={{ opacity: 0, y: 50 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.1 }}
        >
          RECOGNISED
        </motion.span>
      </div>
      <div className="overflow-hidden">
        <motion.span
          className="text-white font-futura font-bold leading-[0.9] tracking-tight block"
          style={{ fontSize: 'clamp(2.5rem, 5vw, 6.5rem)' }}
          initial={{ opacity: 0, y: 50 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.24 }}
        >
          FOR THE DETAILS.
        </motion.span>
      </div>

      {/* Body paragraphs */}
      <motion.p
        className="text-white/50 font-futura mt-14 md:mt-20 leading-relaxed max-w-lg"
        style={{ fontSize: 'clamp(0.9rem, 1.1vw, 1.15rem)' }}
        initial={{ opacity: 0, y: 40 }}
        animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
        transition={{ duration: 0.9, ease: EASE, delay: 0.42 }}
      >
        The experience behind THYNK includes two Luxury Packaging Awards in
        London for The Spirit of Dubai, recognising Luxury Packaging Design and
        Luxury Bag Design.
      </motion.p>

      <motion.p
        className="text-white/50 font-futura mt-6 leading-relaxed max-w-lg"
        style={{ fontSize: 'clamp(0.9rem, 1.1vw, 1.15rem)' }}
        initial={{ opacity: 0, y: 40 }}
        animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
        transition={{ duration: 0.9, ease: EASE, delay: 0.55 }}
      >
        Our work has also received recognition across digital product
        innovation, design leadership and systems thinking.
      </motion.p>
    </section>
  );
}
