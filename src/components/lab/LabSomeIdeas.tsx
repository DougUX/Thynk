// @ts-nocheck
'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import Scribble, { HandNote } from './Scribble';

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
        <span className="block">
          STAY ON <span className="whitespace-nowrap"><Scribble kind="strike" color="#FF2D2D" width={4} delay={1}>PAPER</Scribble><span className="text-thynkRed">.</span></span>
          <HandNote className="ml-3 align-middle text-[22px] md:text-[34px] rotate-[-6deg]" delay={1.8}>
            in a drawer
          </HandNote>
        </span>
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
        <span className="block">
          SOMETHING <span className="whitespace-nowrap"><Scribble kind="circle" delay={1.1} width={3}>MORE</Scribble><span className="text-thynkRed">.</span></span>
        </span>
      </motion.h2>

    </section>
  );
}
