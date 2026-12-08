// @ts-nocheck
'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

interface ProjectInformationProps {
  name: string;
  year: number;
  disciplines: string[];
  services: string[];
  industry: string;
  liveUrl?: string;
}

export default function ProjectInformation({
  name,
  year,
  disciplines,
  services,
  industry,
  liveUrl,
}: ProjectInformationProps) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '0px' });

  const cols = [
    { label: 'PROJECT', value: name },
    { label: 'YEAR', value: String(year) },
    { label: 'DISCIPLINE', value: disciplines[0] },
    {
      label: 'SERVICES + INDUSTRY',
      value: [...services, industry].join('\n'),
    },
  ];

  return (
    <section ref={ref} className="py-16 md:py-24 px-8 md:px-16">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-8 border-t border-white/10 pt-12">
        {cols.map((col, i) => (
          <motion.div
            key={col.label}
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1], delay: i * 0.08 }}
          >
            <p className="text-white/50 text-xs tracking-[0.3em] uppercase font-futura mb-3">
              {col.label}
            </p>
            <p className="text-white text-sm leading-relaxed font-futura whitespace-pre-line">
              {col.value}
            </p>
          </motion.div>
        ))}
      </div>
      {liveUrl && (
        <motion.a
          href={liveUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-no-transition
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1], delay: 0.35 }}
          className="group mt-12 flex items-center justify-between gap-6 border-y border-white/10 py-6 font-futura text-white hover:text-thynkGreen focus-visible:text-thynkGreen transition-colors duration-250"
        >
          <span className="text-white/50 text-xs tracking-[0.3em] uppercase">Live Site</span>
          <span className="text-sm md:text-base tracking-[0.15em] uppercase">
            {liveUrl.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}
            <span aria-hidden="true" className="ml-3 inline-block transition-transform duration-250 group-hover:translate-x-1 group-hover:-translate-y-1">↗</span>
          </span>
        </motion.a>
      )}
    </section>
  );
}
