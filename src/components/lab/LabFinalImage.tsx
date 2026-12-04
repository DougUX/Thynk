// @ts-nocheck
'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

const EASE = [0.16, 1, 0.3, 1];

export default function LabFinalImage({
  image,
}: {
  image?: { src: string; label: string } | null;
}) {
  const textRef = useRef(null);
  const textInView = useInView(textRef, { once: true, margin: '0px' });

  return (
    <section className="bg-black">
      {/* Full viewport visual */}
      <div
        className="w-full bg-[#060608] border-y border-white/10 relative overflow-hidden"
        style={{ height: '86vh' }}
      >
        {image?.src ? (
          <>
            <img
              src={image.src}
              alt={image.label}
              loading="lazy"
              className="w-full h-full object-cover object-center"
            />
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(to bottom, rgba(0,0,0,0.28) 0%, transparent 25%, transparent 65%, rgba(0,0,0,0.75) 100%)',
              }}
            />
            <p className="absolute bottom-8 left-8 md:left-16 flex items-center gap-2.5 text-white/75 text-[10px] tracking-[0.3em] uppercase font-futura">
              <span className="w-1.5 h-1.5 rounded-full bg-thynkGreen" />
              <span>{image.label}</span>
            </p>
          </>
        ) : (
          <div className="w-full h-full flex items-end p-8 md:p-16">
            <p className="text-white/50 text-[10px] tracking-[0.3em] uppercase font-futura">
              Lab — Work in progress
            </p>
          </div>
        )}
      </div>

      {/* Scroll-triggered text reveal beneath */}
      <div ref={textRef} className="px-8 md:px-16 py-24 md:py-40">
        <motion.h2
          className="font-futura font-bold text-white leading-none"
          style={{ fontSize: 'clamp(2rem, 6vw, 8rem)' }}
          initial={{ opacity: 0, y: 40 }}
          animate={textInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.1 }}
        >
          WHAT&apos;S NEXT?
        </motion.h2>

        <motion.p
          className="text-white/50 font-futura text-sm leading-relaxed mt-6 max-w-sm"
          initial={{ opacity: 0, y: 40 }}
          animate={textInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.24 }}
        >
          We don&apos;t always know.
          <br />
          That&apos;s what makes it interesting.
        </motion.p>
      </div>
    </section>
  );
}
