// @ts-nocheck
'use client';


import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

const EASE = [0.16, 1, 0.3, 1] as const;

export default function AboutExperience() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref as React.RefObject<Element>, {
    once: true,
    margin: '-100px',
  });

  return (
    <section ref={ref} className="py-32 md:py-40 px-8 md:px-16">
      {/* Label */}
      <motion.p
        className="w-fit bg-thynkRed text-black px-2.5 py-1 text-xs tracking-[0.4em] uppercase font-futura mb-12 md:mb-16"
        initial={{ opacity: 0, y: 20 }}
        animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
        transition={{ duration: 0.9, ease: EASE, delay: 0.05 }}
      >
        Experience
      </motion.p>

      {/* Large number statement */}
      <div className="overflow-hidden">
        <motion.span
          className="text-white font-futura font-bold leading-[0.88] tracking-tight block"
          style={{ fontSize: 'clamp(2.8rem, 8vw, 9.5rem)' }}
          initial={{ opacity: 0, y: 50 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.1 }}
        >
          25+ YEARS
        </motion.span>
      </div>
      <div className="overflow-hidden">
        <motion.span
          className="text-white font-futura font-bold leading-[0.88] tracking-tight block"
          style={{ fontSize: 'clamp(2.8rem, 8vw, 9.5rem)' }}
          initial={{ opacity: 0, y: 50 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.24 }}
        >
          OF DESIGNING
        </motion.span>
      </div>
      <div className="overflow-hidden">
        <motion.span
          className="text-white font-futura font-bold leading-[0.88] tracking-tight block"
          style={{ fontSize: 'clamp(2.8rem, 8vw, 9.5rem)' }}
          initial={{ opacity: 0, y: 50 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.38 }}
        >
          THROUGH CHANGE.
        </motion.span>
      </div>

      {/* Supporting paragraph */}
      <motion.p
        className="text-white/50 font-futura mt-14 md:mt-20 leading-relaxed max-w-lg"
        style={{ fontSize: 'clamp(0.9rem, 1.1vw, 1.15rem)' }}
        initial={{ opacity: 0, y: 40 }}
        animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
        transition={{ duration: 0.9, ease: EASE, delay: 0.55 }}
      >
        Our experience spans luxury, fragrance, packaging, technology and
        complex digital products across industries including aviation, maritime,
        telecommunications and enterprise technology.
      </motion.p>
    </section>
  );
}
