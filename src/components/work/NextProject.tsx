// @ts-nocheck
'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { motion, useInView } from 'framer-motion';
import StartProject from './StartProject';

interface NextProjectProps {
  slug: string;
  name: string;
  label: string;
  image?: string;
}

export default function NextProject({ slug, name, label, image }: NextProjectProps) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '0px' });

  return (
    <>
    <StartProject />
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
    >
      <Link
        href={'/work/' + slug}
        className="relative h-[60vh] overflow-hidden block group cursor-pointer"
      >
        {/* Background with hover scale */}
        <motion.div
          className="absolute inset-0 bg-zinc-900 w-full h-full"
          whileHover={{ scale: 1.03 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          {image ? (
            <img src={image} alt={label} loading="lazy" className="w-full h-full object-cover" />
          ) : (
            <div className="bg-zinc-900 w-full h-full relative" aria-hidden="true" />
          )}
        </motion.div>

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent pointer-events-none" />

        {/* Content */}
        <div className="absolute bottom-0 left-0 px-8 md:px-16 pb-12">
          <p className="text-white/70 text-xs tracking-[0.3em] uppercase font-futura mb-2">
            Next Project <span aria-hidden="true">→</span>
          </p>
          <p
            className="font-futura font-bold text-white leading-none"
            style={{ fontSize: 'clamp(2rem, 5vw, 6rem)' }}
          >
            {name}
          </p>
        </div>
      </Link>
    </motion.div>
    </>
  );
}
