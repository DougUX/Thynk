// @ts-nocheck
'use client';

import { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { WIPE_HIDDEN, WIPE_SHOWN, wipeTransition, settleTransition } from '../scrollReveal';

interface TwoImageGridProps {
  labelA: string;
  labelB: string;
  srcA?: string;
  srcB?: string;
}

export default function TwoImageGrid({ labelA, labelB, srcA, srcB }: TwoImageGridProps) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -15% 0px' });
  const reduce = useReducedMotion();

  // Hard wipe up from the bottom; the second frame follows a beat later.
  const frame = (delay) => ({
    initial: reduce ? { opacity: 0 } : { clipPath: WIPE_HIDDEN },
    animate: inView ? (reduce ? { opacity: 1 } : { clipPath: WIPE_SHOWN }) : {},
    transition: reduce ? { duration: 0.6, delay } : wipeTransition(delay),
  });
  const settle = (delay) => ({
    initial: { scale: 1.15 },
    animate: inView ? { scale: 1 } : {},
    transition: settleTransition(delay),
  });

  return (
    <div ref={ref} className="flex flex-col md:flex-row gap-4 md:gap-6 px-8 md:px-16 py-4">
      {/* Image A */}
      <motion.div
        className="flex-1 aspect-[4/5] bg-[#08080a] border border-white/10 relative overflow-hidden"
        {...frame(0)}
      >
        {srcA ? (
          <motion.img src={srcA} alt={labelA} className="w-full h-full object-cover" {...settle(0)} />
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
        {...frame(0.18)}
      >
        {srcB ? (
          <motion.img src={srcB} alt={labelB} className="w-full h-full object-cover" {...settle(0.18)} />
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
