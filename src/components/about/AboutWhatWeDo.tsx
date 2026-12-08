// @ts-nocheck
'use client';


import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

const EASE = [0.16, 1, 0.3, 1] as const;

const disciplines = [
  {
    title: 'PHYSICAL',
    items: ['Product Design', 'Perfume Bottles', 'Packaging', 'Objects'],
  },
  {
    title: 'DIGITAL',
    items: ['Digital Products', 'UX/UI', 'Websites', 'Applications'],
  },
  {
    title: 'BRAND',
    items: [
      'Identity',
      'Creative Direction',
      'Packaging Identity',
      'Product Storytelling',
    ],
  },
  {
    title: 'INTELLIGENCE',
    items: [
      'AI Experiences',
      'Conversational UX',
      'Intelligent Interfaces',
      'Emerging Technology',
    ],
  },
];

function DisciplineCol({
  title,
  items,
  delay,
  isLast,
  isFirst,
  inView,
}: {
  title: string;
  items: string[];
  delay: number;
  isLast: boolean;
  isFirst: boolean;
  inView: boolean;
}) {
  return (
    <motion.div
      className={`pt-10 pb-12 ${isFirst ? '' : 'md:pl-10'} ${isLast ? '' : 'md:pr-10 md:border-r border-white/10'} ${isLast ? '' : 'border-b md:border-b-0'}`}
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
      transition={{ duration: 0.9, ease: EASE, delay }}
    >
      <h3
        className="text-white font-futura font-bold mb-6 tracking-tight"
        style={{ fontSize: 'clamp(1.1rem, 1.5vw, 1.6rem)' }}
      >
        {title}
      </h3>
      <ul className="space-y-3">
        {items.map((item) => (
          <li
            key={item}
            className="text-white/50 font-futura text-sm tracking-wide"
          >
            {item}
          </li>
        ))}
      </ul>
    </motion.div>
  );
}

export default function AboutWhatWeDo() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref as React.RefObject<Element>, {
    once: true,
    margin: '-100px',
  });

  return (
    <section ref={ref} className="py-32 md:py-40 px-8 md:px-16">
      <motion.p
        className="text-white/50 text-xs tracking-[0.4em] uppercase font-futura mb-12 md:mb-16"
        initial={{ opacity: 0, y: 20 }}
        animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
        transition={{ duration: 0.9, ease: EASE, delay: 0.05 }}
      >
        What We Do
      </motion.p>

      <div className="grid grid-cols-1 md:grid-cols-4 border-t border-white/10">
        {disciplines.map((col, idx) => (
          <DisciplineCol
            key={col.title}
            title={col.title}
            items={col.items}
            delay={0.1 + idx * 0.1}
            isLast={idx === disciplines.length - 1}
            isFirst={idx === 0}
            inView={inView}
          />
        ))}
      </div>
    </section>
  );
}
