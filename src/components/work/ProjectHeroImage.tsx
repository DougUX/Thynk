// @ts-nocheck
'use client';

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import LoopVideo from './LoopVideo';

interface ProjectHeroImageProps {
  label: string;
  src?: string;
  height?: string;
  video?: string;
}

export default function ProjectHeroImage({ label, src, height = '85vh', video }: ProjectHeroImageProps) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  });

  const scale = useTransform(scrollYProgress, [0, 1], [1.04, 1.0]);

  return (
    <div
      ref={ref}
      className="w-full overflow-hidden relative bg-[#060608]"
      style={{ height }}
    >
      <motion.div className="w-full h-full flex items-center justify-center" style={{ scale }}>
        {video ? (
          <LoopVideo
            src={video}
            poster={src}
            label={label}
            className="w-full h-full object-contain md:object-cover bg-[#060608]"
          />
        ) : src ? (
          <img
            src={src}
            alt={label}
            className="w-full h-full object-contain md:object-cover bg-[#060608]"
          />
        ) : (
          <div className="bg-zinc-900 w-full h-full relative">
            <p className="absolute inset-0 flex items-center justify-center text-white/50 text-[10px] tracking-widest uppercase p-4 text-center">
              {label}
            </p>
          </div>
        )}
      </motion.div>
    </div>
  );
}
