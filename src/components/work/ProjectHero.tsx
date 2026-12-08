// @ts-nocheck
'use client';

import { motion } from 'framer-motion';

interface ProjectHeroProps {
  name: string;
  tagline: string;
  disciplines: string[];
  year: number;
}

export default function ProjectHero({ name, tagline, disciplines, year }: ProjectHeroProps) {
  return (
    <section className="min-h-[70vh] flex flex-col justify-end px-8 md:px-16 pb-16 pt-32">
      {/* VIEW label */}
      <motion.p
        className="w-fit bg-thynkRed text-black px-2.5 py-1 text-[10px] tracking-[0.3em] uppercase font-futura mb-6"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1], delay: 0.05 }}
      >
        VIEW
      </motion.p>

      {/* Project name */}
      <motion.h1
        className="font-futura font-bold text-white leading-none"
        style={{ fontSize: 'clamp(3rem, 8vw, 9rem)' }}
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
      >
        {name}
      </motion.h1>

      {/* Tagline */}
      <motion.p
        className="text-white/60 max-w-2xl text-base md:text-lg mt-8 font-futura leading-relaxed"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.4 }}
      >
        {tagline}
      </motion.p>

      {/* Disciplines row */}
      <motion.p
        className="text-white/50 text-xs tracking-[0.25em] uppercase font-futura mt-6"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.6 }}
      >
        {disciplines.join(' / ')}
      </motion.p>
    </section>
  );
}
