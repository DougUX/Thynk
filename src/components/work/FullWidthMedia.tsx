// @ts-nocheck
'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

interface FullWidthMediaProps {
  label: string;
  src?: string;
  height?: string;
}

export default function FullWidthMedia({ label, src, height = '80vh' }: FullWidthMediaProps) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '0px' });

  return (
    <motion.div
      ref={ref}
      className="w-full bg-[#070709] relative overflow-hidden flex items-center justify-center"
      style={{ height }}
      initial={{ opacity: 0, y: 30 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
    >
      {src ? (
        <img src={src} alt={label} className="w-full h-full object-contain bg-[#070709]" />
      ) : (
        <p className="absolute inset-0 flex items-center justify-center text-white/50 text-[10px] tracking-widest uppercase p-4 text-center">
          {label}
        </p>
      )}
    </motion.div>
  );
}
