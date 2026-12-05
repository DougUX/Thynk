// @ts-nocheck
'use client';

import { useRef, useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const EASE = [0.16, 1, 0.3, 1];

export default function LabHero() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoLoaded, setVideoLoaded] = useState(false);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.play().catch(() => {}); // autoplay with mute fallback
  }, []);

  return (
    <section className="relative min-h-screen flex flex-col justify-end px-8 md:px-16 pb-24 pt-40 overflow-hidden bg-black">

      {/* ── VIDEO BACKGROUND ── */}
      <div className="absolute inset-0 z-0">
        <video
          ref={videoRef}
          src="/assets/lab/hero.mp4"
          autoPlay
          muted
          loop
          playsInline
          onCanPlayThrough={() => setVideoLoaded(true)}
          className="w-full h-full object-cover"
          style={{
            opacity: videoLoaded ? 1 : 0,
            transition: 'opacity 1.2s ease',
          }}
        />
        {/* Dark overlay so text stays readable */}
        <div className="absolute inset-0 bg-black/55" />
        {/* Subtle bottom gradient for text contrast */}
        <div className="absolute bottom-0 left-0 right-0 h-2/3 bg-gradient-to-t from-black/80 to-transparent" />
      </div>

      {/* ── CONTENT ── */}
      <div className="relative z-10">
        {/* Tiny accent label */}
        <motion.p
          className="w-fit bg-thynkRed text-black px-2.5 py-1 text-[10px] tracking-[0.4em] uppercase font-futura mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE, delay: 0.1 }}
        >
          THYNK LAB
        </motion.p>

        {/* Massive staggered headline */}
        <h1
          className="font-futura font-bold text-white leading-none"
          style={{ fontSize: 'clamp(3rem, 9vw, 10rem)' }}
        >
          <div className="overflow-hidden">
            <motion.span
              className="block"
              initial={{ opacity: 0, y: 80 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: EASE, delay: 0.2 }}
            >
              WHERE IDEAS
            </motion.span>
          </div>
          <div className="overflow-hidden">
            <motion.span
              className="block"
              initial={{ opacity: 0, y: 80 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: EASE, delay: 0.35 }}
            >
              BEGIN<span className="text-thynkRed">.</span>
            </motion.span>
          </div>
        </h1>

        {/* Supporting copy */}
        <motion.div
          className="mt-10"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.55 }}
        >
          <p className="text-white/60 font-futura text-sm md:text-base tracking-wide max-w-md">
            A space for sketches, experiments and ideas in progress.
          </p>
          <p className="text-white/40 font-futura text-sm md:text-base tracking-wide max-w-md mt-3">
            Not everything starts with an answer.
            <span className="block">Sometimes it starts with a line.</span>
          </p>
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 hidden md:flex flex-col items-center gap-2 z-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4, duration: 1 }}
      >
        <span className="text-[10px] tracking-[0.3em] uppercase text-white/50">Scroll</span>
        <div className="w-px h-10 bg-gradient-to-b from-white/30 to-transparent animate-pulse" />
      </motion.div>
    </section>
  );
}
