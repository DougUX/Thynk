// @ts-nocheck
'use client';

/*
  Lab hero: the film behind and a one-line bottle that draws itself across
  the right-hand side. (The draw-on-the-hero sketch pad was removed on
  2026-12-12: it competed with the headline and needed a mode on phones.)
*/

import { useRef, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Scribble from './Scribble';
import { SendIdeaButton } from './LabDrawIdea';

const EASE = [0.16, 1, 0.3, 1];

// One continuous line: a base mark, around the pebble body, up the cap and
// off with a flourish. viewBox 0 0 420 360.
const BOTTLE =
  'M18 318 C 70 312, 120 322, 160 316 ' +
  'C 110 314, 52 296, 50 246 C 48 190, 120 160, 208 158 ' +
  'C 300 156, 372 186, 372 244 C 372 298, 304 318, 214 318 ' +
  'C 130 318, 86 292, 92 248 C 98 206, 160 190, 214 190 ' +
  'C 270 190, 330 206, 330 246 C 330 282, 280 296, 214 294 ' +
  'M 186 158 L 184 64 C 184 52, 236 50, 238 62 L 240 158 ' +
  'M 186 82 C 204 88, 222 88, 238 82 ' +
  'M 300 318 C 340 320, 380 314, 404 318';

export default function LabHero() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoLoaded, setVideoLoaded] = useState(false);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.play().catch(() => {});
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
          style={{ opacity: videoLoaded ? 1 : 0, transition: 'opacity 1.2s ease' }}
        />
        <div className="absolute inset-0 bg-black/65" />
        <div className="absolute bottom-0 left-0 right-0 h-2/3 bg-gradient-to-t from-black/80 to-transparent" />
        {/* Sketch-paper grid, very faint */}
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
      </div>

      {/* ── ONE-LINE BOTTLE ── */}
      <svg
        aria-hidden="true"
        viewBox="0 0 420 360"
        fill="none"
        className="absolute z-[1] pointer-events-none right-[-18%] top-[9%] w-[88vw] opacity-45 sm:opacity-80 sm:right-[2%] sm:top-[12%] sm:w-[52vw] lg:w-[40vw] max-w-[640px]"
      >
        <motion.path
          d={BOTTLE}
          stroke="#03FFD1"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 4.2, ease: [0.45, 0.05, 0.3, 1], delay: 0.6 }}
        />
        {/* Red registration dot where the line lifts off */}
        <motion.circle
          cx="404"
          cy="318"
          r="4"
          fill="#FF2D2D"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 4.8, type: 'spring', stiffness: 500, damping: 14 }}
        />
      </svg>

      {/* ── CONTENT ── */}
      <div className="relative z-10 pointer-events-none">
        <motion.p
          className="w-fit bg-thynkRed text-black px-2.5 py-1 text-[10px] tracking-[0.4em] uppercase font-futura mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE, delay: 0.1 }}
        >
          THYNK LAB
        </motion.p>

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
          <div className="overflow-hidden pb-[0.25em] -mb-[0.13em]">
            <motion.span
              className="block"
              initial={{ opacity: 0, y: 80 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: EASE, delay: 0.35 }}
            >
              <span className="whitespace-nowrap"><Scribble kind="underline" color="#FF2D2D" width={5} delay={1.3} immediate>BEGIN</Scribble><span className="text-thynkRed">.</span></span>
            </motion.span>
          </div>
        </h1>

        <motion.div
          className="mt-10"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.55 }}
        >
          <p className="text-white/60 font-futura text-sm md:text-base tracking-wide max-w-md">
            A space for sketches, experiments and ideas in progress.
          </p>
          <p className="text-white/50 font-futura text-sm md:text-base tracking-wide max-w-md mt-3">
            Not everything starts with an answer.
            <span className="block">Sometimes it starts with a line.</span>
          </p>
        </motion.div>

        {/* Got an idea? Send it: opens the drawing pad */}
        <motion.div
          className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-3 pointer-events-auto w-fit"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE, delay: 0.8 }}
        >
          <SendIdeaButton />
          <span className="font-hand text-thynkGreen text-[22px] leading-none -rotate-2">
            got an idea? draw it, send it
          </span>
        </motion.div>

      </div>

      {/* Scroll indicator */}
      <motion.div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 hidden md:flex flex-col items-center gap-2 z-10 pointer-events-none"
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
