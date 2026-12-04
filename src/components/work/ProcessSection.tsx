// @ts-nocheck
'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

interface ProcessImage {
  label: string;
  size: 'sm' | 'md' | 'lg';
}

interface ProcessSectionProps {
  copy: string;
  images: ProcessImage[];
}

const sizeMap = {
  sm: 'h-48 md:h-56',
  md: 'h-56 md:h-72',
  lg: 'h-72 md:h-[26rem]',
};

export default function ProcessSection({ copy, images }: ProcessSectionProps) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '0px' });

  const paragraphs = copy.split('\n\n');

  return (
    <section ref={ref} className="py-24 md:py-32 px-8 md:px-16">
      {/* Label */}
      <motion.p
        className="text-white/50 text-xs tracking-[0.3em] uppercase font-futura"
        initial={{ opacity: 0, y: 16 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        CREATIVE PROCESS
      </motion.p>

      {/* Copy paragraphs */}
      <div className="max-w-2xl mt-4">
        {paragraphs.map((para, i) => (
          <motion.p
            key={i}
            className="text-white/60 text-sm leading-relaxed font-futura mt-4 first:mt-0"
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.1 + i * 0.1 }}
          >
            {para}
          </motion.p>
        ))}
      </div>

      {/* Image grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mt-12">
        {images.map((img, i) => {
          const isFirst = i === 0;
          const isLast = i === images.length - 1;
          const colSpan =
            isFirst || isLast ? 'col-span-2 md:col-span-2' : 'col-span-1';

          return (
            <motion.div
              key={i}
              className={`${colSpan} ${sizeMap[img.size]} bg-zinc-800 relative overflow-hidden`}
              initial={{ opacity: 0, y: 30 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{
                duration: 0.75,
                ease: [0.22, 1, 0.36, 1],
                delay: 0.25 + i * 0.08,
              }}
            >
              <div className="bg-zinc-800 w-full h-full relative">
                <p className="absolute inset-0 flex items-center justify-center text-white/50 text-[10px] tracking-widest uppercase p-4 text-center">
                  {img.label}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
