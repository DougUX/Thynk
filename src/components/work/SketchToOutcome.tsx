// @ts-nocheck
'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

interface SketchToOutcomeProps {
  sketchLabel: string;
  outcomeLabel: string;
}

export default function SketchToOutcome({ sketchLabel, outcomeLabel }: SketchToOutcomeProps) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '0px' });

  return (
    <section ref={ref} className="py-24 md:py-32 px-8 md:px-16">
      {/* Label */}
      <motion.p
        className="w-fit bg-thynkRed text-black px-2.5 py-1 text-xs tracking-[0.3em] uppercase font-futura mb-8"
        initial={{ opacity: 0, y: 16 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        SKETCH → PRODUCT
      </motion.p>

      <div className="flex flex-col md:flex-row gap-4 md:gap-8 items-start">
        {/* Left — First Thought */}
        <motion.div
          className="flex-1"
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
        >
          <div className="aspect-[4/5] bg-zinc-800 relative overflow-hidden">
            <div className="bg-zinc-800 w-full h-full relative">
              <p className="absolute inset-0 flex items-center justify-center text-white/50 text-[10px] tracking-widest uppercase p-4 text-center">
                {sketchLabel}
              </p>
            </div>
          </div>
          <p className="text-white/50 text-xs tracking-[0.25em] uppercase font-futura mt-3">FIRST THOUGHT</p>
        </motion.div>

        {/* Arrow — desktop only */}
        <motion.span
          className="text-white/50 text-2xl self-center px-4 hidden md:block"
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1], delay: 0.25 }}
        >
          →
        </motion.span>

        {/* Right — Final Form */}
        <motion.div
          className="flex-1"
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
        >
          <div className="aspect-[4/5] bg-zinc-700 relative overflow-hidden">
            <div className="bg-zinc-700 w-full h-full relative">
              <p className="absolute inset-0 flex items-center justify-center text-white/50 text-[10px] tracking-widest uppercase p-4 text-center">
                {outcomeLabel}
              </p>
            </div>
          </div>
          <p className="text-white/50 text-xs tracking-[0.25em] uppercase font-futura mt-3">FINAL FORM</p>
        </motion.div>
      </div>
    </section>
  );
}
