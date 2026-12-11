// @ts-nocheck
'use client';

import { useEffect, useRef } from 'react';

/* Muted, looping ambient clip that only loads and plays when it is near the
   screen, and pauses when it leaves, so below-the-fold films don't eat the
   first page load on a phone. Until then the poster (if any) shows. */
export default function LoopVideo({ src, poster, label, className = '', style, hidden = false }) {
  const ref = useRef(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (!v.getAttribute('src')) v.setAttribute('src', src);
          v.play().catch(() => {});
        } else v.pause();
      },
      { rootMargin: '200px 0px', threshold: 0.01 }
    );
    io.observe(v);
    return () => io.disconnect();
  }, [src]);

  return (
    <video
      ref={ref}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      aria-label={hidden ? undefined : label}
      aria-hidden={hidden || undefined}
      className={className}
      style={style}
    />
  );
}
