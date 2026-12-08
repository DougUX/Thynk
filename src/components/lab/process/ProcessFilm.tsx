// @ts-nocheck
'use client';

import { useRef, useEffect } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { WIPE_HIDDEN, WIPE_SHOWN, wipeTransition } from '../../scrollReveal';

const SRC = '/assets/lab/process/tidebloom-film.mp4';
const POSTER = '/assets/lab/process/tidebloom-film-poster.jpg';

/*
  Full-screen Tidebloom film between the Bottle and Box chapters. It wipes
  up into view and only plays while on screen. With Reduce Motion it stays
  still on the poster, with controls so it can still be played by choice.
*/
export default function ProcessFilm() {
  const ref = useRef(null);
  const video = useRef(null);
  const seen = useInView(ref, { once: true, margin: '0px 0px -15% 0px' });
  const onScreen = useInView(ref, { margin: '0px' });
  const reduce = useReducedMotion();

  useEffect(() => {
    const v = video.current;
    if (!v || reduce) return;
    if (onScreen) v.play().catch(() => {});
    else v.pause();
  }, [onScreen, reduce]);

  return (
    <section ref={ref} aria-label="Tidebloom film" className="relative bg-black">
      <motion.div
        className="relative w-full h-[100svh] min-h-[420px] overflow-hidden"
        initial={{ clipPath: WIPE_HIDDEN }}
        animate={seen ? { clipPath: WIPE_SHOWN } : {}}
        transition={reduce ? { duration: 0 } : wipeTransition(0)}
      >
        <video
          ref={video}
          src={SRC}
          poster={POSTER}
          muted
          loop
          playsInline
          preload="metadata"
          controls={!!reduce}
          className="absolute inset-0 w-full h-full object-cover"
          aria-label="Tidebloom bottle and gift box on a wet black stone as teal mist rolls over dark water"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/70 to-transparent" />
        <div className="pointer-events-none absolute left-8 md:left-16 bottom-8 md:bottom-12 flex items-center gap-4">
          <span className="bg-thynkRed text-black font-futura text-[10px] tracking-[0.4em] uppercase px-2.5 py-1">
            Film
          </span>
          <span className="hidden sm:inline text-white/75 font-futura text-[10px] tracking-[0.3em] uppercase">
            Tidebloom · Bottle and box, in motion
          </span>
        </div>
      </motion.div>
    </section>
  );
}
