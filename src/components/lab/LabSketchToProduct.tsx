// @ts-nocheck
'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

const EASE = [0.16, 1, 0.3, 1];

export default function LabSketchToProduct({
  leftImage,
  rightImage,
}: {
  leftImage?: { src: string; label: string } | null;
  rightImage?: { src: string; label: string } | null;
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '0px' });

  return (
    <section ref={ref} className="bg-black px-8 md:px-16 py-24 md:py-40">
      {/* Tiny accent label */}
      <motion.p
        className="w-fit bg-thynkRed text-black px-2.5 py-1 text-[10px] tracking-[0.4em] uppercase font-futura mb-8"
        initial={{ opacity: 0, y: 20 }}
        animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
        transition={{ duration: 0.7, ease: EASE, delay: 0 }}
      >
        SKETCH → PRODUCT
      </motion.p>

      {/* Two-column split */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        {/* LEFT: Early concept / sketch */}
        <motion.div
          className="group w-full bg-[#08080a] border border-white/10 relative overflow-hidden"
          style={{ height: '62vh' }}
          initial={{ opacity: 0, y: 40 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.12 }}
        >
          {leftImage?.src ? (
            <>
              <img
                src={leftImage.src}
                alt={leftImage.label}
                loading="lazy"
                className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(to top, rgba(0,0,0,0.68) 0%, transparent 40%)',
                }}
              />
              <p className="absolute bottom-6 left-6 text-white/80 text-[10px] tracking-[0.3em] uppercase font-futura">
                01 · {leftImage.label}
              </p>
            </>
          ) : (
            <div className="w-full h-full flex items-end p-6">
              <p className="text-white/50 text-[10px] tracking-[0.3em] uppercase font-futura">
                Early concept study
              </p>
            </div>
          )}
        </motion.div>

        {/* RIGHT: Refined form / outcome */}
        <motion.div
          className="group w-full bg-[#08080a] border border-white/10 relative overflow-hidden"
          style={{ height: '62vh' }}
          initial={{ opacity: 0, y: 40 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.24 }}
        >
          {rightImage?.src ? (
            <>
              <img
                src={rightImage.src}
                alt={rightImage.label}
                loading="lazy"
                className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(to top, rgba(0,0,0,0.68) 0%, transparent 40%)',
                }}
              />
              <p className="absolute bottom-6 left-6 text-white/80 text-[10px] tracking-[0.3em] uppercase font-futura">
                02 · {rightImage.label}
              </p>
            </>
          ) : (
            <div className="w-full h-full flex items-end p-6">
              <p className="text-white/50 text-[10px] tracking-[0.3em] uppercase font-futura">
                Finished product render
              </p>
            </div>
          )}
        </motion.div>
      </div>

      {/* Centred progression label */}
      <motion.div
        className="flex justify-center mt-8"
        initial={{ opacity: 0, y: 20 }}
        animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
        transition={{ duration: 0.7, ease: EASE, delay: 0.36 }}
      >
        <p className="text-white/50 text-xs tracking-[0.4em] uppercase font-futura">
          SKETCH → FORM → PRODUCT
        </p>
      </motion.div>
    </section>
  );
}
