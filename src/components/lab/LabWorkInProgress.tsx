// @ts-nocheck
'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import Scribble, { HandNote } from './Scribble';

const EASE = [0.16, 1, 0.3, 1];

export default function LabWorkInProgress() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '0px' });

  return (
    <section ref={ref} className="bg-black px-8 md:px-16 py-24 md:py-40">

      <motion.h2
        className="font-futura font-bold text-white leading-none"
        style={{ fontSize: 'clamp(3rem, 8vw, 10rem)' }}
        initial={{ opacity: 0, y: 40 }}
        animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
        transition={{ duration: 0.9, ease: EASE, delay: 0.1 }}
      >
        <span className="block">WORK</span>
        <span className="block">
          IN <span className="whitespace-nowrap"><Scribble kind="squiggle" color="#FF2D2D" delay={0.9}>PROGRESS</Scribble><span className="text-thynkRed">.</span></span>
        </span>
      </motion.h2>

      <HandNote className="mt-8 text-[22px] md:text-[28px] -rotate-2" delay={1.4}>
        (this whole page, honestly)
      </HandNote>

      <motion.p
        className="text-white/50 font-futura text-sm leading-relaxed mt-8 max-w-lg"
        initial={{ opacity: 0, y: 40 }}
        animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
        transition={{ duration: 0.9, ease: EASE, delay: 0.26 }}
      >
        Not everything here is finished. That&apos;s the point.
        <br />
        These are thoughts being tested, forms being explored
        <br />
        and ideas finding their direction.
      </motion.p>

    </section>
  );
}
