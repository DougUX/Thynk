// @ts-nocheck
'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

interface TwoImageGridProps {
  labelA: string;
  labelB: string;
  srcA?: string;
  srcB?: string;
}

export default function TwoImageGrid({ labelA, labelB, srcA, srcB }: TwoImageGridProps) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '0px' });

  return (
    <div ref={ref} className="flex flex-col md:flex-row gap-4 md:gap-6 px-8 md:px-16 py-4">
      {/* Image A */}
      <motion.div
        className="flex-1 aspect-[4/5] bg-[#08080a] border border-white/10 relative overflow-hidden"
        initial={{ opacity: 0, y: 40 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      >
        {srcA ? (
          <img src={srcA} alt={labelA} className="w-full h-full object-cover" />
        ) : (
          <div className="bg-zinc-900 w-full h-full relative">
            <p className="absolute inset-0 flex items-center justify-center text-white/50 text-[10px] tracking-widest uppercase p-4 text-center">
              {labelA}
            </p>
          </div>
        )}
      </motion.div>

      {/* Image B */}
      <motion.div
        className="flex-1 aspect-[4/5] bg-[#08080a] border border-white/10 relative overflow-hidden md:mt-20"
        initial={{ opacity: 0, y: 60 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
      >
        {srcB ? (
          <img src={srcB} alt={labelB} className="w-full h-full object-cover" />
        ) : (
          <div className="bg-zinc-900 w-full h-full relative">
            <p className="absolute inset-0 flex items-center justify-center text-white/50 text-[10px] tracking-widest uppercase p-4 text-center">
              {labelB}
            </p>
          </div>
        )}
      </motion.div>
    </div>
  );
}
