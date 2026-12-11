// @ts-nocheck
'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const EASE = [0.16, 1, 0.3, 1];

export default function LabSketchWall({
  images = [],
}: {
  images?: { src: string; label: string }[];
}) {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  useEffect(() => {
    if (activeIdx === null) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setActiveIdx(null);
      if (e.key === 'ArrowRight') setActiveIdx((i) => (i === null ? null : (i + 1) % images.length));
      if (e.key === 'ArrowLeft')
        setActiveIdx((i) => (i === null ? null : (i - 1 + images.length) % images.length));
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [activeIdx, images.length]);

  if (!images || images.length === 0) return null;

  return (
    <section className="bg-black px-8 md:px-16 py-24 md:py-36">
      {/* Header */}
      <div className="flex items-baseline justify-between gap-4 mb-12 border-b border-white/10 pb-6">
        <p className="flex items-center gap-2.5 text-white/50 text-[10px] tracking-[0.4em] uppercase font-futura">
          <span className="w-1.5 h-1.5 bg-thynkRed" />
          <span>LAB ARCHIVE · ALL EXPERIMENTS</span>
        </p>
        <span className="text-white/50 text-[10px] tracking-[0.3em] uppercase font-futura">
          {String(images.length).padStart(2, '0')} IMAGES · CLICK TO INSPECT
        </span>
      </div>

      {/* Responsive masonry columns — showcases EVERY image in ThYnk-Lab-Images cleanly */}
      <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 md:gap-6 space-y-5 md:space-y-6">
        {images.map((img, i) => (
          <motion.button
            key={img.src}
            type="button"
            onClick={() => setActiveIdx(i)}
            data-cursor="expand"
            initial={{ opacity: 0, y: 32 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.7, ease: EASE }}
            className="group block w-full break-inside-avoid text-left bg-[#08080a] border border-white/10 hover:border-thynkGreen/50 overflow-hidden transition-colors duration-300 focus-visible:outline-none"
          >
            <div className="relative w-full overflow-hidden bg-[#060608]">
              <img
                src={img.src}
                alt={img.label}
                loading="lazy"
                className="w-full h-auto block transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
              <div
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-between p-4"
                style={{
                  background:
                    'linear-gradient(to top, rgba(0,0,0,0.78) 0%, transparent 55%)',
                }}
              >
                <span className="font-futura text-[10px] tracking-[0.25em] uppercase text-white/90 truncate pr-4">
                  {img.label}
                </span>
                <span className="font-futura text-[10px] tracking-[0.2em] text-thynkGreen flex-shrink-0">
                  ⤢
                </span>
              </div>
            </div>
          </motion.button>
        ))}
      </div>

      {/* Full-screen Lab Lightbox */}
      <AnimatePresence>
        {activeIdx !== null && images[activeIdx] && (
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setActiveIdx(null)}
            className="fixed inset-0 z-[150] bg-black/95 backdrop-blur-xl flex flex-col justify-between p-6 md:p-12"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex items-center justify-between gap-4"
            >
              <div>
                <p className="font-futura text-[10px] tracking-[0.3em] uppercase text-thynkGreen">
                  THYNK LAB · {String(activeIdx + 1).padStart(2, '0')} /{' '}
                  {String(images.length).padStart(2, '0')}
                </p>
                <p className="font-futura text-sm sm:text-base tracking-[0.14em] uppercase text-white mt-1">
                  {images[activeIdx].label}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveIdx(null)}
                aria-label="Close image"
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white text-lg"
              >
                ×
              </button>
            </div>

            <div
              onClick={(e) => e.stopPropagation()}
              className="relative flex-1 flex items-center justify-center my-6 min-h-0"
            >
              {images.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setActiveIdx((i) => (i === null ? null : (i - 1 + images.length) % images.length))
                  }
                  aria-label="Previous image"
                  className="absolute left-0 sm:left-2 z-10 w-11 h-11 rounded-full bg-black/60 hover:bg-white/15 border border-white/15 text-white flex items-center justify-center"
                >
                  ←
                </button>
              )}

              <motion.img
                key={images[activeIdx].src}
                src={images[activeIdx].src}
                alt={images[activeIdx].label}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, ease: EASE }}
                className="max-h-[75vh] max-w-[86vw] object-contain border border-white/10 shadow-2xl"
              />

              {images.length > 1 && (
                <button
                  type="button"
                  onClick={() => setActiveIdx((i) => (i === null ? null : (i + 1) % images.length))}
                  aria-label="Next image"
                  data-cursor="next"
                  className="absolute right-0 sm:right-2 z-10 w-11 h-11 rounded-full bg-black/60 hover:bg-white/15 border border-white/15 text-white flex items-center justify-center"
                >
                  →
                </button>
              )}
            </div>

            <div className="text-center font-futura text-[10px] tracking-[0.3em] uppercase text-white/50">
              Use ← / → keys or ESC to close
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
