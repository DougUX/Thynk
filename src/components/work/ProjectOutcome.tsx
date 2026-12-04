// @ts-nocheck
'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

interface ProjectOutcomeProps {
  outcome: string;
}

export default function ProjectOutcome({ outcome }: ProjectOutcomeProps) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '0px' });

  return (
    <section ref={ref} className="py-24 md:py-32 px-8 md:px-16 border-t border-white/10">
      <motion.p
        className="text-white/50 text-xs tracking-[0.3em] uppercase font-futura"
        initial={{ opacity: 0, y: 16 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        THE OUTCOME
      </motion.p>

      <motion.p
        className="text-white max-w-3xl leading-relaxed mt-6 font-futura"
        style={{ fontSize: 'clamp(1.3rem, 2.5vw, 2.2rem)' }}
        initial={{ opacity: 0, y: 24 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.12 }}
      >
        {outcome}
      </motion.p>
    </section>
  );
}
