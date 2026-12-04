// @ts-nocheck
'use client';

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

export default function LabLargeSketch({
  image,
}: {
  image?: { src: string; label: string } | null;
}) {
  const ref = useRef(null);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const scale = useTransform(scrollYProgress, [0, 1], [1.06, 1.0]);

  return (
    <section className="bg-black py-0">
      <div
        ref={ref}
        className="w-full overflow-hidden relative border-y border-white/10 bg-[#060608]"
        style={{ height: '80vh' }}
      >
        <motion.div className="w-full h-full relative" style={{ scale }}>
          {image?.src ? (
            <img
              src={image.src}
              alt={image.label}
              loading="lazy"
              className="w-full h-full object-cover object-center"
            />
          ) : (
            <div className="w-full h-full bg-zinc-900" />
          )}
        </motion.div>

        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(to bottom, rgba(0,0,0,0.25) 0%, transparent 25%, transparent 65%, rgba(0,0,0,0.7) 100%)',
          }}
        />
        <div className="absolute bottom-8 left-8 md:left-16 pointer-events-none">
          <p className="flex items-center gap-2.5 text-white/75 text-[10px] tracking-[0.3em] uppercase font-futura">
            <span className="w-1.5 h-1.5 rounded-full bg-thynkGreen" />
            <span>{image?.label || 'Form Study / 001'}</span>
          </p>
        </div>
      </div>
    </section>
  );
}
