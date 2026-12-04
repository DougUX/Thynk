// @ts-nocheck
'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { motion, useInView } from 'framer-motion';

interface SeeMoreItem {
  slug: string;
  name: string;
  disciplines: string[];
  label: string;
  image?: string;
}

interface SeeMoreProjectsProps {
  projects: SeeMoreItem[];
}

function SeeMoreCard({ item, index }: { item: SeeMoreItem; index: number }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '0px' });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1], delay: index * 0.12 }}
    >
      <Link href={'/work/' + item.slug} className="block border-t border-white/10 py-8 group">
        {/* Image */}
        <div className="w-full h-[40vw] max-h-[50vh] bg-zinc-800 relative overflow-hidden">
          <motion.div
            className="w-full h-full"
            whileHover={{ scale: 1.03 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            {item.image ? (
              <img src={item.image} alt={item.label} loading="lazy" className="w-full h-full object-cover" />
            ) : (
              <div className="bg-zinc-800 w-full h-full relative" aria-hidden="true" />
            )}
          </motion.div>
        </div>

        {/* Name */}
        <p
          className="font-futura font-bold text-white mt-4 transition-colors group-hover:text-thynkGreen"
          style={{ fontSize: 'clamp(1.5rem, 3vw, 3.5rem)' }}
        >
          {item.name}
        </p>

        {/* Disciplines + arrow */}
        <div className="flex items-center gap-3 mt-2">
          <p className="text-white/60 text-xs tracking-[0.25em] uppercase font-futura">
            {item.disciplines.join(' / ')}
          </p>
          <span className="text-thynkGreen text-sm opacity-0 group-hover:opacity-100 transition-opacity">
            →
          </span>
        </div>
      </Link>
    </motion.div>
  );
}

export default function SeeMoreProjects({ projects }: SeeMoreProjectsProps) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '0px' });

  return (
    <section className="px-8 md:px-16 py-24 md:py-32 border-t border-white/10">
      <motion.p
        ref={ref}
        className="text-white/50 text-xs tracking-[0.3em] uppercase font-futura mb-12"
        initial={{ opacity: 0, y: 12 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        See More Projects
      </motion.p>

      <div>
        {projects.map((item, i) => (
          <SeeMoreCard key={item.slug} item={item} index={i} />
        ))}
      </div>
    </section>
  );
}
