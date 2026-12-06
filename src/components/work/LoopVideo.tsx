// @ts-nocheck
'use client';

import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

/* Muted, looping ambient clip. Starts only when it is on screen and the
   visitor has not asked for reduced motion; otherwise the poster stays. */
export default function LoopVideo({ src, poster, label, className = '' }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const v = ref.current;
    if (!v || reduce) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.15 }
    );
    io.observe(v);
    return () => io.disconnect();
  }, [reduce]);

  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="metadata"
      aria-label={label}
      className={className}
    />
  );
}
