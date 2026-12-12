// @ts-nocheck
'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { motion, useInView, useReducedMotion } from 'framer-motion';

const EASE = [0.16, 1, 0.3, 1];

const STEPS = [
  { title: 'Story', src: '/assets/lab/process/story-petal.jpg' },
  { title: 'Bottle', src: '/assets/lab/process/bottle-sketch.jpg' },
  { title: 'Box', src: '/assets/lab/process/box-dieline.jpg' },
  { title: 'Concept', src: '/assets/lab/process/box-final.jpg' },
  { title: 'Brand library', palette: ['#05080a', '#0d4a4c', '#5fb8b3', '#b8673f', '#c9a45c'] },
  { title: 'Website', src: '/assets/lab/process/bottle-render.jpg' },
];

/* The way into Our Process from the Lab page. */
export default function LabProcessEntry() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });
  const reduce = useReducedMotion();
  const t = (delay) => (reduce ? { duration: 0 } : { duration: 0.9, ease: EASE, delay });

  return (
    <section ref={ref} className="bg-black px-8 md:px-16 py-20 md:py-28">
      <Link
        href="/lab/my-process"
        data-cursor="view"
        className="group block border border-white/15 hover:border-thynkGreen transition-colors duration-400"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <motion.div
            className="lg:col-span-5 p-8 md:p-12 flex flex-col justify-between gap-10"
            initial={{ opacity: 0, y: 30 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={t(0.05)}
          >
            <div>
              <p className="w-fit bg-thynkRed text-black px-2.5 py-1 text-[10px] tracking-[0.4em] uppercase font-futura mb-8">
                Our Process
              </p>
              <h2
                className="font-futura font-bold text-white leading-none"
                style={{ fontSize: 'clamp(2rem, 4vw, 4.5rem)' }}
              >
                <span className="block">FROM A STORY</span>
                <span className="block">
                  TO A LAUNCH<span className="text-thynkRed">.</span>
                </span>
              </h2>
              <p className="mt-6 max-w-md text-white/65 font-futura text-sm md:text-base leading-relaxed">
                One product followed end to end: the story, the bottle, the box,
                the brand library, the website, the stand, the shop and the campaign that launches it.
              </p>
            </div>
            <span className="inline-flex items-center gap-3 text-white group-hover:text-thynkGreen font-futura text-xs tracking-[0.25em] uppercase transition-colors duration-300">
              Follow the process
              <span className="transition-transform duration-300 group-hover:translate-x-1.5">→</span>
            </span>
          </motion.div>

          <ol className="lg:col-span-7 grid grid-cols-3 sm:grid-cols-6 border-t lg:border-t-0 lg:border-l border-white/15 group-hover:border-thynkGreen transition-colors duration-400">
            {STEPS.map((s, i) => (
              <motion.li
                key={s.title}
                className="relative aspect-[3/4] sm:aspect-[1/2] lg:aspect-auto lg:min-h-[420px] overflow-hidden border-r last:border-r-0 border-white/10"
                initial={{ clipPath: 'inset(100% 0% 0% 0%)' }}
                animate={inView ? { clipPath: 'inset(0% 0% 0% 0%)' } : {}}
                transition={reduce ? { duration: 0 } : { duration: 1, ease: [0.76, 0, 0.24, 1], delay: 0.1 + i * 0.08 }}
              >
                {s.palette ? (
                  // Brand library: the Tidebloom colour tokens as stacked swatches
                  <div className="absolute inset-0 flex flex-col opacity-75 group-hover:opacity-100 transition-opacity duration-500">
                    {s.palette.map((c) => (
                      <span key={c} className="block flex-1" style={{ background: c }} />
                    ))}
                  </div>
                ) : (
                  <img
                    src={s.src}
                    alt={s.title}
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover opacity-75 group-hover:opacity-100 transition-opacity duration-500"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
                <div className="absolute left-0 right-0 bottom-0 p-1.5 md:p-4">
                  <p className="text-thynkRed font-futura font-bold text-[10px] tracking-[0.2em] tabular-nums">
                    {String(i + 1).padStart(2, '0')}
                  </p>
                  <p className="mt-1 text-white font-futura text-[10px] md:text-xs tracking-normal md:tracking-[0.2em] uppercase">
                    {s.title}
                  </p>
                </div>
              </motion.li>
            ))}
          </ol>
        </div>
      </Link>
    </section>
  );
}
