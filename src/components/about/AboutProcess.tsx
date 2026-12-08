// @ts-nocheck
'use client';


import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

const EASE = [0.16, 1, 0.3, 1] as const;

const steps = [
  'THYNK',
  'IDEA',
  'EXPLORE',
  'DESIGN',
  'REFINE',
  'MAKE',
  'EXPERIENCE',
];

function Step({
  step,
  idx,
  inView,
  isLast,
}: {
  step: string;
  idx: number;
  inView: boolean;
  isLast: boolean;
}) {
  return (
    <motion.div
      className={`flex lg:flex-col items-center lg:items-start pt-6 pb-6 md:pt-8 md:pb-8 lg:pb-0 lg:pt-10 gap-4 lg:gap-0 lg:flex-1 lg:min-w-0
        ${!isLast ? 'border-b lg:border-b-0 lg:border-r border-white/10' : ''}
        ${idx > 0 ? 'lg:pl-6 xl:pl-8' : ''}
        ${!isLast ? 'lg:pr-6 xl:pr-8' : ''}
      `}
      initial={{ opacity: 0, y: 30 }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
      transition={{ duration: 0.9, ease: EASE, delay: 0.1 + idx * 0.08 }}
    >
      <span className="text-white/50 font-futura text-[0.65rem] tracking-[0.3em] lg:mb-4 w-6 lg:w-auto shrink-0">
        {String(idx + 1).padStart(2, '0')}
      </span>
      <span
        className="text-white font-futura font-bold tracking-tight leading-tight"
        style={{ fontSize: 'clamp(0.95rem, 1.3vw, 1.4rem)' }}
      >
        {step}
      </span>
    </motion.div>
  );
}

export default function AboutProcess() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref as React.RefObject<Element>, {
    once: true,
    margin: '-100px',
  });

  return (
    <section ref={ref} className="py-32 md:py-40 px-8 md:px-16">
      {/* Label */}
      <motion.p
        className="text-white/50 text-xs tracking-[0.4em] uppercase font-futura mb-12 md:mb-16"
        initial={{ opacity: 0, y: 20 }}
        animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
        transition={{ duration: 0.9, ease: EASE, delay: 0.05 }}
      >
        Process
      </motion.p>

      {/* Step sequence */}
      <div className="flex flex-col lg:flex-row lg:items-stretch border-t border-white/10">
        {steps.map((step, idx) => (
          <Step
            key={step}
            step={step}
            idx={idx}
            inView={inView}
            isLast={idx === steps.length - 1}
          />
        ))}
      </div>

      {/* Supporting line */}
      <motion.p
        className="text-white/50 font-futura mt-10 text-xs tracking-[0.25em] uppercase"
        initial={{ opacity: 0, y: 20 }}
        animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
        transition={{ duration: 0.9, ease: EASE, delay: 0.7 }}
      >
        From first thought to final experience.
      </motion.p>
    </section>
  );
}
