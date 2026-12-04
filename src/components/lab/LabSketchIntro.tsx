// @ts-nocheck
'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

const EASE = [0.16, 1, 0.3, 1];

export default function LabSketchIntro({
  image,
}: {
  image?: { src: string; label: string } | null;
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '0px' });

  return (
    <section ref={ref} className="bg-black px-8 md:px-16 py-24 md:py-40">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-24 items-center">
        {/* LEFT: Lab intro image */}
        <motion.div
          className="group order-2 md:order-1 w-full bg-[#08080a] border border-white/10 relative overflow-hidden"
          style={{ height: '70vh' }}
          initial={{ opacity: 0, y: 40 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.1 }}
        >
          {image?.src ? (
            <>
              <img
                src={image.src}
                alt={image.label}
                loading="lazy"
                className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(to top, rgba(0,0,0,0.65) 0%, transparent 40%)',
                }}
              />
              <p className="absolute bottom-6 left-6 flex items-center gap-2 text-white/75 text-[10px] tracking-[0.3em] uppercase font-futura">
                <span className="w-1.5 h-1.5 rounded-full bg-thynkGreen" />
                <span>{image.label}</span>
              </p>
            </>
          ) : (
            <div className="w-full h-full flex items-end p-6">
              <p className="text-white/50 text-[10px] tracking-[0.3em] uppercase font-futura">
                Sketch Intro — Designer sketching product on paper
              </p>
            </div>
          )}
        </motion.div>

        {/* RIGHT: Editorial text */}
        <div className="order-1 md:order-2 flex flex-col justify-center">
          <motion.h2
            className="font-futura font-bold text-white leading-none"
            style={{ fontSize: 'clamp(2rem, 4vw, 5rem)' }}
            initial={{ opacity: 0, y: 40 }}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.2 }}
          >
            <span className="block">SKETCH.</span>
            <span className="block">EXPLORE.</span>
            <span className="block">THYNK.</span>
          </motion.h2>

          <motion.p
            className="text-white/50 font-futura text-sm leading-relaxed mt-8 max-w-xs"
            initial={{ opacity: 0, y: 40 }}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.34 }}
          >
            Before the product, there is an idea.
            <br />
            Before the idea becomes clear, there are sketches,
            <br />
            questions and possibilities.
          </motion.p>
        </div>
      </div>
    </section>
  );
}
