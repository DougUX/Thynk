// @ts-nocheck
'use client';

import { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import LoopVideo from './LoopVideo';
import { WIPE_HIDDEN, WIPE_SHOWN, wipeTransition, settleTransition } from '../scrollReveal';

interface FullWidthMediaProps {
  label: string;
  src?: string;
  height?: string;
  video?: string;
}

export default function FullWidthMedia({ label, src, height = '80vh', video }: FullWidthMediaProps) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -15% 0px' });
  const reduce = useReducedMotion();

  return (
    <motion.div
      ref={ref}
      className="w-full bg-[#070709] relative overflow-hidden flex items-center justify-center"
      style={{ height }}
      initial={{ clipPath: WIPE_HIDDEN }}
      animate={inView ? { clipPath: WIPE_SHOWN } : {}}
      transition={reduce ? { duration: 0 } : wipeTransition()}
    >
      {video ? (
        <LoopVideo src={video} poster={src} label={label} className="w-full h-full object-contain bg-[#070709]" />
      ) : src ? (
        <motion.img
          src={src}
          alt={label}
          className="w-full h-full object-contain bg-[#070709]"
          initial={{ scale: 1.12 }}
          animate={inView ? { scale: 1 } : {}}
          transition={settleTransition()}
        />
      ) : (
        <p className="absolute inset-0 flex items-center justify-center text-white/50 text-[10px] tracking-widest uppercase p-4 text-center">
          {label}
        </p>
      )}
    </motion.div>
  );
}
