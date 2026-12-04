// @ts-nocheck
'use client';

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

interface AboutVisualProps {
  src?: string;
  label?: string;
  caption?: string;
  height?: string;
  objectPosition?: string;
}

export default function AboutVisual({
  src,
  label = 'Physical Product — Perfume Bottle / Hero Image',
  caption,
  height = '70vh',
  objectPosition = 'center center',
}: AboutVisualProps) {
  const ref = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const scale = useTransform(scrollYProgress, [0, 0.55], [1.06, 1.0]);

  return (
    <div
      ref={ref}
      className="w-full overflow-hidden relative border-y border-white/10 bg-[#060608]"
      style={{ height }}
    >
      <motion.div className="w-full h-full relative" style={{ scale }}>
        {src ? (
          <img
            src={src}
            alt={label}
            loading="lazy"
            className="w-full h-full object-cover"
            style={{ objectPosition }}
          />
        ) : (
          <div className="w-full h-full bg-zinc-900 flex items-center justify-center">
            <p className="text-white/50 text-xs tracking-[0.3em] uppercase font-futura">
              {label}
            </p>
          </div>
        )}
      </motion.div>

      {/* Subtle top/bottom vignette + studio caption */}
      {src && (
        <>
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(to bottom, rgba(0,0,0,0.28) 0%, transparent 25%, transparent 65%, rgba(0,0,0,0.68) 100%)',
            }}
          />
          <div className="absolute bottom-6 left-8 md:left-16 right-8 flex items-center justify-between pointer-events-none">
            <span className="flex items-center gap-2.5 text-white/75 text-[10px] tracking-[0.3em] uppercase font-futura">
              <span className="w-1.5 h-1.5 rounded-full bg-thynkGreen" />
              <span>{caption || label}</span>
            </span>
          </div>
        </>
      )}
    </div>
  );
}
