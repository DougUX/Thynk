// @ts-nocheck
'use client';

import { memo, useEffect } from 'react';

const LERP = 0.13;

/* memo prevents any re-renders after mount — position is CSS-var driven */
const LensEffect = memo(function LensEffect() {
  useEffect(() => {
    if ('ontouchstart' in window) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const root = document.documentElement;

    /* All animated values live on :root CSS vars.
       React cannot reset them because they are not in any JSX style prop. */
    let lx = -300, ly = -300;   // lerped position (starts off-screen)
    let tx = -300, ty = -300;   // target (raw mouse)
    let opacity = 0, tOpa = 0;
    let ready = false;
    let rafId;

    const tick = () => {
      lx += (tx - lx) * LERP;
      ly += (ty - ly) * LERP;
      opacity += (tOpa - opacity) * 0.08;

      root.style.setProperty('--lens-x', lx.toFixed(1) + 'px');
      root.style.setProperty('--lens-y', ly.toFixed(1) + 'px');
      root.style.setProperty('--lens-o', Math.max(0, Math.min(1, opacity)).toFixed(3));

      rafId = requestAnimationFrame(tick);
    };

    const onMove = (e) => {
      tx = e.clientX;
      ty = e.clientY;
      if (!ready) {
        /* Snap on first move so lens appears instantly at cursor */
        lx = tx; ly = ty;
        ready = true;
      }
      tOpa = 1;
    };

    const onLeave = () => { tOpa = 0; };
    const onEnter = () => { if (ready) tOpa = 1; };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', onLeave);
    document.documentElement.addEventListener('mouseenter', onEnter);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMove);
      document.documentElement.removeEventListener('mouseleave', onLeave);
      document.documentElement.removeEventListener('mouseenter', onEnter);
    };
  }, []);

  /* Only fixed/non-animated styles in JSX — React can freely re-render
     this without ever touching left/top/opacity/width/height              */
  return (
    <div
      id="lens-disc"
      style={{
        position:             'fixed',
        borderRadius:         '50%',
        transform:            'translate(-50%,-50%)',
        pointerEvents:        'none',
        zIndex:               99999,
        backdropFilter:       'blur(14px) saturate(1.8) brightness(1.06)',
        WebkitBackdropFilter: 'blur(14px) saturate(1.8) brightness(1.06)',
        background:           'rgba(255,255,255,0.042)',
        border:               '2px solid rgba(255,255,255,0.40)',
        boxShadow: [
          'inset 0  2px 18px rgba(255,255,255,0.15)',
          'inset 0 -2px  8px rgba(0,0,0,0.08)',
          '0 10px 40px rgba(0,0,0,0.30)',
        ].join(','),
      }}
    />
  );
});

export default LensEffect;
