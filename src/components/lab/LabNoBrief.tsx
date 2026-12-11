// @ts-nocheck
'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import Scribble, { HandNote } from './Scribble';

const EASE = [0.16, 1, 0.3, 1];

export default function LabNoBrief() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '0px' });

  return (
    <section ref={ref} className="bg-black px-8 md:px-16 py-24 md:py-40">

      <motion.h2
        className="font-futura font-bold text-white leading-none"
        style={{ fontSize: 'clamp(2.5rem, 7vw, 9rem)' }}
        initial={{ opacity: 0, y: 40 }}
        animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
        transition={{ duration: 0.9, ease: EASE, delay: 0.1 }}
      >
        <span className="block">
          NO <span className="whitespace-nowrap"><Scribble kind="strike" color="#FF2D2D" width={4} delay={0.9}>BRIEF</Scribble><span className="text-thynkRed">.</span></span>
        </span>
        <span className="block">
          JUST <span className="whitespace-nowrap"><Scribble kind="double" delay={1.5}>CURIOSITY</Scribble><span className="text-thynkRed">.</span></span>
        </span>
      </motion.h2>

      <HandNote className="mt-10 text-[22px] md:text-[28px] rotate-1" delay={2.1}>
        no client, no deadline, no rules
      </HandNote>

      <motion.p
        className="text-white/50 font-futura text-sm leading-relaxed mt-8 max-w-md"
        initial={{ opacity: 0, y: 40 }}
        animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
        transition={{ duration: 0.9, ease: EASE, delay: 0.26 }}
      >
        The freedom to sketch, question, experiment
        <br />
        and see where an idea goes.
      </motion.p>

    </section>
  );
}
