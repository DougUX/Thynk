// @ts-nocheck
'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

interface LargeStatementProps {
  text: string;
}

export default function LargeStatement({ text }: LargeStatementProps) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '0px' });

  const lines = text.split('\n');

  return (
    <section ref={ref} className="py-24 md:py-40 px-8 md:px-16">
      <div
        className="font-futura font-bold text-white tracking-tight leading-none"
        style={{ fontSize: 'clamp(3rem, 8vw, 10rem)' }}
      >
        {lines.map((line, i) => (
          <div key={i} className="overflow-hidden">
            <motion.span
              className="block"
              initial={{ y: '110%' }}
              animate={inView ? { y: '0%' } : {}}
              transition={{
                duration: 0.85,
                ease: [0.22, 1, 0.36, 1],
                delay: i * 0.15,
              }}
            >
              {line}
            </motion.span>
          </div>
        ))}
      </div>
    </section>
  );
}
