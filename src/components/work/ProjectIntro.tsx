// @ts-nocheck
'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

interface ProjectIntroProps {
  directionTitle: string;
  directionCopy: string;
}

export default function ProjectIntro({ directionTitle, directionCopy }: ProjectIntroProps) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '0px' });

  return (
    <section ref={ref} className="py-24 md:py-32 px-8 md:px-16">
      <motion.p
        className="text-white/50 text-xs tracking-[0.3em] uppercase font-futura"
        initial={{ opacity: 0, y: 16 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        DESIGN DIRECTION
      </motion.p>

      <motion.h2
        className="font-futura font-bold text-white mt-4 leading-tight"
        style={{ fontSize: 'clamp(2rem, 4vw, 5rem)' }}
        initial={{ opacity: 0, y: 24 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
      >
        {directionTitle}
      </motion.h2>

      <motion.p
        className="text-white/60 max-w-xl text-sm md:text-base leading-relaxed mt-6 font-futura"
        initial={{ opacity: 0, y: 20 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
      >
        {directionCopy}
      </motion.p>
    </section>
  );
}
