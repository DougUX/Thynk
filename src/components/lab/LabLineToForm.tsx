// @ts-nocheck
'use client';

import { useRef, useState, useEffect } from 'react';
import { motion, useInView, AnimatePresence } from 'framer-motion';

const EASE = [0.16, 1, 0.3, 1];

export interface LineToFormStep {
  step: string;
  title: string;
  description: string;
  src?: string | null;
}

const DEFAULT_STEPS: LineToFormStep[] = [
  {
    step: '01',
    title: 'Rough Pencil Sketch',
    description:
      'Loose graphite lines establish the broad silhouette and rounded shoulders.',
  },
  {
    step: '02',
    title: 'Developed Product Drawing',
    description:
      'Shaded elevations define the shoulder band, thick base and knurled cap.',
  },
  {
    step: '03',
    title: 'CAD Model',
    description:
      'A teal wireframe traces the curves of the digitally modelled bottle.',
  },
  {
    step: '04',
    title: 'Finished Product Render',
    description:
      'Amber fragrance, thick clear glass and brushed silver show the intended finish.',
  },
  {
    step: '05',
    title: '3D Print Output',
    description:
      'A visualisation of the charcoal prototype on the build plate, with visible layer lines and a separate cap.',
  },
  {
    step: '06',
    title: 'Design Process Overview',
    description:
      'A single board brings together the sketches, CAD model, prototype and finish studies.',
  },
  {
    step: '07',
    title: 'Alternative Form Study',
    description:
      'An early crescent-bottle sketch explores how two curved volumes fit together.',
  },
];

export default function LabLineToForm({
  steps = DEFAULT_STEPS,
}: {
  steps?: LineToFormStep[];
}) {
  const sectionRef = useRef(null);
  const railRef = useRef(null);
  const inView = useInView(sectionRef, { once: true, margin: '0px' });
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  const items = steps && steps.length > 0 ? steps : DEFAULT_STEPS;

  const scrollRail = (dir: -1 | 1) => {
    const el = railRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 440, behavior: 'smooth' });
  };

  useEffect(() => {
    if (activeIdx === null) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setActiveIdx(null);
      if (e.key === 'ArrowRight') setActiveIdx((i) => (i === null ? null : (i + 1) % items.length));
      if (e.key === 'ArrowLeft')
        setActiveIdx((i) => (i === null ? null : (i - 1 + items.length) % items.length));
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [activeIdx, items.length]);

  return (
    <section ref={sectionRef} className="bg-black px-8 md:px-16 py-24 md:py-40">
      {/* Header + Scroll Rail Controls */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-14">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.08 }}
        >
          <p className="flex items-center gap-2.5 text-thynkGreen text-[10px] tracking-[0.4em] uppercase font-futura mb-5">
            <span className="w-1.5 h-1.5 bg-thynkRed" />
            <span>Design Progression · 01 — 07</span>
          </p>
          <h2
            className="font-futura font-bold text-white leading-none"
            style={{ fontSize: 'clamp(2.2rem, 5vw, 6rem)' }}
          >
            <span className="block">FROM A LINE</span>
            <span className="block">
              TO A FORM<span className="text-thynkRed">.</span>
            </span>
          </h2>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.8, ease: EASE, delay: 0.2 }}
          className="flex items-center gap-3 self-start md:self-end"
        >
          <button
            type="button"
            onClick={() => scrollRail(-1)}
            aria-label="Scroll steps left"
            className="w-11 h-11 rounded-full border border-white/15 hover:border-thynkGreen text-white/75 hover:text-thynkGreen flex items-center justify-center transition-colors duration-300"
          >
            ←
          </button>
          <button
            type="button"
            onClick={() => scrollRail(1)}
            aria-label="Scroll steps right"
            className="w-11 h-11 rounded-full border border-white/15 hover:border-thynkGreen text-white/75 hover:text-thynkGreen flex items-center justify-center transition-colors duration-300"
          >
            →
          </button>
        </motion.div>
      </div>

      {/* 7-Step Horizontal Progression Rail */}
      <motion.div
        ref={railRef}
        className="flex gap-6 overflow-x-auto pb-6 -mx-8 md:-mx-16 px-8 md:px-16 snap-x snap-mandatory"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        initial={{ opacity: 0, y: 36 }}
        animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 36 }}
        transition={{ duration: 0.9, ease: EASE, delay: 0.2 }}
      >
        {items.map((item, i) => (
          <article
            key={item.step}
            className="group w-[82vw] sm:w-[390px] md:w-[430px] shrink-0 snap-start flex flex-col"
          >
            {/* Image Stage */}
            <button
              type="button"
              onClick={() => item.src && setActiveIdx(i)}
              data-cursor={item.src ? 'expand' : undefined}
              disabled={!item.src}
              className="relative w-full aspect-[4/3] bg-[#08080a] border border-white/10 group-hover:border-thynkGreen/50 focus-visible:border-thynkGreen overflow-hidden transition-colors duration-300 text-left focus-visible:outline-none"
            >
              {item.src ? (
                <img
                  src={item.src}
                  alt={`${item.step} · ${item.title}`}
                  loading="lazy"
                  className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center p-6">
                  <span className="font-futura text-[10px] tracking-[0.3em] uppercase text-white/50">
                    {item.step} · {item.title}
                  </span>
                </div>
              )}

              {/* Subtle bottom vignette */}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(to top, rgba(0,0,0,0.52) 0%, transparent 40%)',
                }}
              />

              {/* Step badge top-left */}
              <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-black/65 backdrop-blur-md border border-white/15 font-futura text-[10px] tracking-[0.25em] text-thynkGreen">
                {item.step}
              </span>

              {/* Inspect icon top-right */}
              {item.src && (
                <span className="absolute top-4 right-4 w-8 h-8 rounded-full bg-black/60 backdrop-blur-md border border-white/15 group-hover:border-thynkGreen/65 text-white/75 group-hover:text-thynkGreen flex items-center justify-center text-xs transition-colors">
                  ⤢
                </span>
              )}
            </button>

            {/* Progress Connector Bar */}
            <div className="mt-5 flex items-center gap-3">
              <span className="w-1.5 h-1.5 rounded-full bg-thynkGreen flex-shrink-0" />
              <span className="h-px flex-1 bg-white/15 group-hover:bg-thynkGreen/50 transition-colors duration-300" />
            </div>

            {/* Step Title & Description */}
            <div className="mt-4 pr-2">
              <h3 className="font-futura font-bold text-sm md:text-base tracking-[0.14em] uppercase text-white group-hover:text-thynkGreen transition-colors duration-300">
                <span className="text-thynkRed mr-2">{item.step} ·</span>
                {item.title}
              </h3>
              <p className="mt-2 font-futura text-xs md:text-sm text-white/50 leading-relaxed">
                {item.description}
              </p>
            </div>
          </article>
        ))}
      </motion.div>

      {/* Supporting editorial line */}
      <motion.p
        className="text-white/50 font-futura text-sm leading-relaxed mt-10 max-w-md"
        initial={{ opacity: 0, y: 24 }}
        animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
        transition={{ duration: 0.9, ease: EASE, delay: 0.32 }}
      >
        Pencil on paper. A shape. A proportion. A digital model. A physical prototype.
        <br />
        Every stage makes the next decision inevitable.
      </motion.p>

      {/* Full-Screen Step Lightbox */}
      <AnimatePresence>
        {activeIdx !== null && items[activeIdx] && (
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
                  FROM A LINE TO A FORM · STEP {items[activeIdx].step} / 07
                </p>
                <h3 className="font-futura font-bold text-lg sm:text-2xl tracking-wide uppercase text-white mt-1">
                  {items[activeIdx].title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveIdx(null)}
                aria-label="Close lightbox"
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white text-lg"
              >
                ×
              </button>
            </div>

            <div
              onClick={(e) => e.stopPropagation()}
              className="relative flex-1 flex items-center justify-center my-6 min-h-0"
            >
              <button
                type="button"
                onClick={() =>
                  setActiveIdx((i) => (i === null ? null : (i - 1 + items.length) % items.length))
                }
                aria-label="Previous step"
                className="absolute left-0 sm:left-2 z-10 w-11 h-11 rounded-full bg-black/60 hover:bg-white/15 border border-white/15 text-white flex items-center justify-center"
              >
                ←
              </button>

              {items[activeIdx].src && (
                <motion.img
                  key={items[activeIdx].src}
                  src={items[activeIdx].src}
                  alt={items[activeIdx].title}
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, ease: EASE }}
                  className="max-h-[70vh] max-w-[85vw] object-contain border border-white/10 shadow-2xl"
                />
              )}

              <button
                type="button"
                onClick={() => setActiveIdx((i) => (i === null ? null : (i + 1) % items.length))}
                aria-label="Next step"
                className="absolute right-0 sm:right-2 z-10 w-11 h-11 rounded-full bg-black/60 hover:bg-white/15 border border-white/15 text-white flex items-center justify-center"
              >
                →
              </button>
            </div>

            <div
              onClick={(e) => e.stopPropagation()}
              className="border-t border-white/10 pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <p className="font-futura text-xs sm:text-sm text-white/65 max-w-2xl leading-relaxed">
                {items[activeIdx].description}
              </p>
              <span className="font-futura text-[10px] tracking-[0.3em] uppercase text-white/50 flex-shrink-0">
                ← / → Steps · ESC to close
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
