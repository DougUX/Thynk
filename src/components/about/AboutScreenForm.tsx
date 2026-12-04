// @ts-nocheck
'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

const EASE = [0.16, 1, 0.3, 1] as const;

export default function AboutScreenForm() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref as React.RefObject<Element>, {
    once: true,
    margin: '-100px',
  });

  return (
    <section ref={ref} className="py-32 md:py-40 px-8 md:px-16">
      {/* Two column studio photography split */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        <motion.div
          className="group w-full bg-[#08080a] border border-white/10 relative overflow-hidden"
          style={{ aspectRatio: '4/3' }}
          initial={{ opacity: 0, y: 40 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.1 }}
        >
          <img
            src="/assets/work/lumora-gold.jpg"
            alt="LUMORA — Physical Object & Sculptural Form"
            loading="lazy"
            className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.035]"
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(to top, rgba(0,0,0,0.72) 0%, transparent 45%)',
            }}
          />
          <div className="absolute bottom-6 left-6 flex items-center gap-2.5">
            <span className="w-1.5 h-1.5 rounded-full bg-thynkGreen" />
            <span className="text-white/80 text-[10px] tracking-[0.3em] uppercase font-futura">
              Form · Physical Object
            </span>
          </div>
        </motion.div>

        <motion.div
          className="group w-full bg-[#08080a] border border-white/10 relative overflow-hidden"
          style={{ aspectRatio: '4/3' }}
          initial={{ opacity: 0, y: 40 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.22 }}
        >
          <img
            src="/assets/work/mclaren-w1.jpg"
            alt="McLAREN W1 — Design Direction & Industrial Systems"
            loading="lazy"
            className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.035]"
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(to top, rgba(0,0,0,0.72) 0%, transparent 45%)',
            }}
          />
          <div className="absolute bottom-6 left-6 flex items-center gap-2.5">
            <span className="w-1.5 h-1.5 rounded-full bg-thynkGreen" />
            <span className="text-white/80 text-[10px] tracking-[0.3em] uppercase font-futura">
              Systems · Design Direction
            </span>
          </div>
        </motion.div>
      </div>

      {/* Copy block */}
      <div className="mt-24 md:mt-32 max-w-2xl">
        <div className="overflow-hidden">
          <motion.span
            className="text-white font-futura font-bold leading-[0.9] tracking-tight block"
            style={{ fontSize: 'clamp(2.5rem, 6vw, 7rem)' }}
            initial={{ opacity: 0, y: 40 }}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.15 }}
          >
            DIFFERENT MEDIUMS.
          </motion.span>
        </div>

        <div className="overflow-hidden mt-1">
          <motion.span
            className="text-white font-futura font-bold leading-[0.9] tracking-tight block"
            style={{ fontSize: 'clamp(2.5rem, 6vw, 7rem)' }}
            initial={{ opacity: 0, y: 40 }}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.27 }}
          >
            SAME THINKING.
          </motion.span>
        </div>

        <motion.p
          className="text-white/50 font-futura mt-10 leading-relaxed max-w-md"
          style={{ fontSize: 'clamp(0.9rem, 1.1vw, 1.15rem)' }}
          initial={{ opacity: 0, y: 40 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.4 }}
        >
          We don&apos;t define design by where it lives. We start with the idea
          and determine what it needs to become.
        </motion.p>
      </div>
    </section>
  );
}
