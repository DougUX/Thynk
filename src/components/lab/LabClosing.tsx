// @ts-nocheck
'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import Link from 'next/link';

const EASE = [0.16, 1, 0.3, 1];

export default function LabClosing() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '0px' });

  return (
    <section
      ref={ref}
      className="bg-black px-8 md:px-16 py-32 md:py-56 min-h-screen flex flex-col justify-center"
    >

      {/* Massive stacked headline */}
      <motion.h2
        className="font-futura font-bold text-white leading-none"
        style={{ fontSize: 'clamp(2.5rem, 7vw, 9rem)' }}
        initial={{ opacity: 0, y: 40 }}
        animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
        transition={{ duration: 0.9, ease: EASE, delay: 0.1 }}
      >
        <span className="block">THYNK LAB</span>
        <span className="block">BEYOND THE</span>
        <span className="block">OBVIOUS.</span>
      </motion.h2>

      {/* CTAs */}
      <motion.div
        className="flex flex-col sm:flex-row gap-6 mt-16"
        initial={{ opacity: 0, y: 40 }}
        animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
        transition={{ duration: 0.9, ease: EASE, delay: 0.3 }}
      >
        <Link
          href="/work"
          className="inline-flex items-center px-8 py-4 border border-white/30 text-white font-futura text-xs tracking-[0.25em] uppercase transition-colors duration-300 hover:border-thynkGreen hover:text-thynkGreen"
        >
          EXPLORE OUR WORK →
        </Link>

        <Link
          href="/contact"
          className="inline-flex items-center px-8 py-4 border border-white/30 text-white font-futura text-xs tracking-[0.25em] uppercase transition-colors duration-300 hover:border-thynkGreen hover:text-thynkGreen"
        >
          START A PROJECT →
        </Link>
      </motion.div>

    </section>
  );
}
