// @ts-nocheck
'use client';


import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

const EASE = [0.16, 1, 0.3, 1] as const;

export default function AboutIntro() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref as React.RefObject<Element>, {
    once: true,
    margin: '-100px',
  });

  return (
    <section ref={ref} className="pt-10 md:pt-14 pb-32 md:pb-40 px-8 md:px-16">
      <div className="max-w-3xl">
        <motion.p
          className="text-white font-futura font-bold leading-tight"
          style={{ fontSize: 'clamp(1.25rem, 2vw, 2.25rem)' }}
          initial={{ opacity: 0, y: 40 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.1 }}
        >
          THYNK is a multidisciplinary creative and product design studio
          working across physical products, digital experiences, brands and
          emerging technology.
        </motion.p>

        <motion.p
          className="text-white/50 font-futura mt-6 leading-relaxed"
          style={{ fontSize: 'clamp(0.9rem, 1.2vw, 1.2rem)' }}
          initial={{ opacity: 0, y: 40 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.28 }}
        >
          From the first sketch to the final interaction, we turn ideas into
          things people can see, hold, use and experience.
        </motion.p>
      </div>
    </section>
  );
}
