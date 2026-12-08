// @ts-nocheck
'use client';

import { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { REVEAL_EASE } from '../../scrollReveal';

export const CHAPTERS = [
  { id: 'story', title: 'Story' },
  { id: 'bottle', title: 'Bottle' },
  { id: 'box', title: 'Box' },
  { id: 'concept', title: 'Concept' },
  { id: 'brand', title: 'Brand library' },
  { id: 'website', title: 'Website' },
  { id: 'exhibition', title: 'Exhibition' },
  { id: 'retail', title: 'Retail' },
  { id: 'campaign', title: 'Campaign' },
  { id: 'launch', title: 'Launch' },
];

/*
  One chapter of Our Process. On desktop the left column (number, title,
  copy and the 01/05 counter) stays pinned while the visuals scroll past
  on the right. Each chapter opens with a shutter: a rule draws across the
  top and the red number block wipes in from the left.
*/
export default function ProcessChapter({
  index,
  kicker,
  intro,
  children,
}: {
  index: number;
  kicker: string;
  intro: React.ReactNode;
  children: React.ReactNode;
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -20% 0px' });
  const reduce = useReducedMotion();
  const ch = CHAPTERS[index];
  const num = String(index + 1).padStart(2, '0');
  const total = String(CHAPTERS.length).padStart(2, '0');
  const t = (delay = 0, duration = 0.9) =>
    reduce ? { duration: 0 } : { duration, ease: REVEAL_EASE, delay };

  return (
    <section
      ref={ref}
      id={ch.id}
      aria-labelledby={`${ch.id}-title`}
      className="relative bg-black px-8 md:px-16 pt-20 md:pt-28 pb-24 md:pb-40 scroll-mt-20"
    >
      {/* Opening rule */}
      <motion.div
        aria-hidden="true"
        className="absolute top-0 left-8 right-8 md:left-16 md:right-16 h-px bg-white/20 origin-left"
        initial={{ scaleX: 0 }}
        animate={inView ? { scaleX: 1 } : {}}
        transition={t(0, 1.1)}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
        {/* Pinned chapter column */}
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-32">
            <motion.p
              className="w-fit bg-thynkRed text-black font-futura font-bold text-[10px] tracking-[0.4em] uppercase px-2.5 py-1 tabular-nums"
              initial={{ clipPath: 'inset(0% 100% 0% 0%)' }}
              animate={inView ? { clipPath: 'inset(0% 0% 0% 0%)' } : {}}
              transition={t(0.15, 0.7)}
            >
              Chapter {num} / {total}
            </motion.p>

            <div className="overflow-hidden mt-6">
              <motion.h2
                id={`${ch.id}-title`}
                className="font-futura font-bold text-white leading-[0.9] uppercase"
                style={{ fontSize: 'clamp(2.75rem, 4.4vw, 5.5rem)' }}
                initial={{ y: '105%' }}
                animate={inView ? { y: '0%' } : {}}
                transition={t(0.25, 1)}
              >
                {ch.title}
                <span className="text-thynkRed">.</span>
              </motion.h2>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={t(0.4)}
            >
              <p className="mt-6 text-thynkGreen font-futura text-[10px] tracking-[0.4em] uppercase">
                {kicker}
              </p>
              <div className="mt-5 max-w-md text-white/65 font-futura text-sm md:text-base leading-relaxed space-y-4">
                {intro}
              </div>

              {/* Progress counter: one segment per chapter */}
              <div className="mt-10 flex items-center gap-3" aria-hidden="true">
                <span className="whitespace-nowrap font-futura font-bold text-white text-xs tracking-[0.2em] tabular-nums">
                  {num}
                  <span className="text-white/50"> / {total}</span>
                </span>
                <span className="flex gap-1">
                  {CHAPTERS.map((c, i) => (
                    <span
                      key={c.id}
                      className={`block h-[3px] w-4 sm:w-6 ${
                        i < index ? 'bg-white/50' : i === index ? 'bg-thynkRed' : 'bg-white/15'
                      }`}
                    />
                  ))}
                </span>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Visuals */}
        <div className="lg:col-span-8">{children}</div>
      </div>
    </section>
  );
}
