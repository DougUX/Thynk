// @ts-nocheck
'use client';


import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import Link from 'next/link';

const EASE = [0.16, 1, 0.3, 1] as const;

export default function AboutClosing() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref as React.RefObject<Element>, {
    once: true,
    margin: '-100px',
  });

  return (
    <section ref={ref} className="py-32 md:py-40 px-8 md:px-16">
      {/* Main headline: AN IDEA / CAN BECOME / ANYTHING. */}
      <div className="overflow-hidden">
        <motion.span
          className="text-white font-futura font-bold leading-[0.88] tracking-tight block"
          style={{ fontSize: 'clamp(3rem, 9vw, 10.5rem)' }}
          initial={{ opacity: 0, y: 60 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 60 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.05 }}
        >
          AN IDEA
        </motion.span>
      </div>
      <div className="overflow-hidden">
        <motion.span
          className="text-white font-futura font-bold leading-[0.88] tracking-tight block"
          style={{ fontSize: 'clamp(3rem, 9vw, 10.5rem)' }}
          initial={{ opacity: 0, y: 60 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 60 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.21 }}
        >
          CAN BECOME
        </motion.span>
      </div>
      <div className="overflow-hidden">
        <motion.span
          className="text-white font-futura font-bold leading-[0.88] tracking-tight block"
          style={{ fontSize: 'clamp(3rem, 9vw, 10.5rem)' }}
          initial={{ opacity: 0, y: 60 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 60 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.37 }}
        >
          ANYTHING.
        </motion.span>
      </div>

      {/* List lines */}
      <div className="mt-10 md:mt-14">
        {['A PRODUCT.', 'A PACKAGE.', 'A BRAND.', 'AN INTERFACE.', 'AN EXPERIENCE.'].map(
          (line, idx) => (
            <div key={line} className="overflow-hidden">
              <motion.span
                className="text-white/70 font-futura font-bold leading-[0.95] tracking-tight block"
                style={{ fontSize: 'clamp(2rem, 5.5vw, 6.5rem)' }}
                initial={{ opacity: 0, y: 40 }}
                animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
                transition={{ duration: 0.9, ease: EASE, delay: 0.55 + idx * 0.1 }}
              >
                {line}
              </motion.span>
            </div>
          )
        )}
      </div>

      {/* Final statement */}
      <div className="mt-14 md:mt-20">
        <div className="overflow-hidden">
          <motion.span
            className="text-white font-futura font-bold leading-[0.88] tracking-tight block"
            style={{ fontSize: 'clamp(3rem, 9vw, 10.5rem)' }}
            initial={{ opacity: 0, y: 50 }}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
            transition={{ duration: 0.9, ease: EASE, delay: 1.1 }}
          >
            WHAT COULD
          </motion.span>
        </div>
        <div className="overflow-hidden">
          <motion.span
            className="text-white font-futura font-bold leading-[0.88] tracking-tight block"
            style={{ fontSize: 'clamp(3rem, 9vw, 10.5rem)' }}
            initial={{ opacity: 0, y: 50 }}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
            transition={{ duration: 0.9, ease: EASE, delay: 1.25 }}
          >
            YOURS BECOME?
          </motion.span>
        </div>
      </div>

      {/* CTA */}
      <motion.div
        className="mt-16 md:mt-24"
        initial={{ opacity: 0, y: 30 }}
        animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
        transition={{ duration: 0.9, ease: EASE, delay: 1.45 }}
      >
        <Link
          href="/contact"
          className="inline-flex items-center gap-3 border border-white/30 text-white font-futura tracking-[0.2em] text-sm uppercase px-8 py-4 transition-all duration-300 hover:border-thynkGreen hover:text-thynkGreen"
        >
          Start a Project
          <span className="text-base leading-none">&rarr;</span>
        </Link>
      </motion.div>
    </section>
  );
}
