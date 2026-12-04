// @ts-nocheck
'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

const EASE = [0.16, 1, 0.3, 1];

export default function LabSomeIdeas() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '0px' });

  return (
    <section ref={ref} className="bg-black px-8 md:px-16 py-24 md:py-40">

      {/* First block */}
      <motion.h2
        className="font-futura font-bold text-white leading-none"
        style={{ fontSize: 'clamp(2.5rem, 7vw, 9rem)' }}
        initial={{ opacity: 0, y: 40 }}
        animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
        transition={{ duration: 0.9, ease: EASE, delay: 0.1 }}
      >
        <span className="block">SOME IDEAS</span>
        <span className="block">STAY ON PAPER.</span>
      </motion.h2>

      {/* Generous whitespace */}
      <div className="mt-24" />

      {/* Second block */}
      <motion.h2
        className="font-futura font-bold text-white leading-none"
        style={{ fontSize: 'clamp(2.5rem, 7vw, 9rem)' }}
        initial={{ opacity: 0, y: 40 }}
        animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
        transition={{ duration: 0.9, ease: EASE, delay: 0.4 }}
      >
        <span className="block">SOME BECOME</span>
        <span className="block">SOMETHING MORE.</span>
      </motion.h2>

    </section>
  );
}
