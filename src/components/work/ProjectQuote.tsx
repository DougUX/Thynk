// @ts-nocheck
'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

interface ProjectQuoteProps {
  quote: string;
}

export default function ProjectQuote({ quote }: ProjectQuoteProps) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '0px' });

  const lines = quote.split('\n');

  return (
    <section ref={ref} className="py-32 md:py-48 px-8 md:px-16 text-center">
      <div
        className="font-futura font-bold text-white tracking-tight leading-none"
        style={{ fontSize: 'clamp(2.5rem, 6vw, 8rem)' }}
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
                delay: i * 0.12,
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
