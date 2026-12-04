// @ts-nocheck
'use client';

import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { usePathname } from 'next/navigation';

const EXCLUDED = ['/work/velvora', '/work/valoire'];
const SIZE  = 220;   // total lens diameter px
const RING  = 3;     // chromatic ring thickness px

export default function LensBlur() {
  const pathname  = usePathname();
  const [visible, setVisible] = useState(false);

  const rawX  = useMotionValue(-600);
  const rawY  = useMotionValue(-600);

  // Snappy spring — feels like a physical glass disc
  const lensX = useSpring(rawX, { stiffness: 165, damping: 23, mass: 0.55 });
  const lensY = useSpring(rawY, { stiffness: 165, damping: 23, mass: 0.55 });

  const isExcluded = EXCLUDED.some(
    (p) => pathname === p || pathname.startsWith(p + '/')
  );

  useEffect(() => {
    if (isExcluded) return;

    const onMove = (e: MouseEvent) => {
      rawX.set(e.clientX);
      rawY.set(e.clientY);
      if (!visible) setVisible(true);
    };
    const onLeave = () => setVisible(false);
    const onEnter = () => setVisible(true);

    window.addEventListener('mousemove', onMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', onLeave);
    document.documentElement.addEventListener('mouseenter', onEnter);
    return () => {
      window.removeEventListener('mousemove', onMove);
      document.documentElement.removeEventListener('mouseleave', onLeave);
      document.documentElement.removeEventListener('mouseenter', onEnter);
    };
  }, [isExcluded, visible]);

  if (isExcluded) return null;

  const fadeAnim = {
    animate: { opacity: visible ? 1 : 0, scale: visible ? 1 : 0.72 },
    transition: {
      opacity: { duration: 0.32, ease: 'easeOut' },
      scale:   { duration: 0.42, ease: [0.16, 1, 0.3, 1] },
    },
  };

  return (
    <>
      {/* ── LAYER 1: Chromatic aberration ring (full SIZE) ──────────────── */}
      {/* Warm orange-red at top, cool blue-indigo at bottom-left            */}
      <motion.div
        aria-hidden="true"
        style={{
          position:      'fixed',
          top:           lensY,
          left:          lensX,
          x:             '-50%',
          y:             '-50%',
          width:         SIZE,
          height:        SIZE,
          borderRadius:  '50%',
          pointerEvents: 'none',
          zIndex:        9991,

          // Conic gradient: warm top → transparent right/bottom → cool left
          background: `conic-gradient(
            from 345deg,
            rgba(255, 130, 50,  0.88),
            rgba(255,  70, 50,  0.82) 20deg,
            rgba(180,  30, 220, 0.35) 50deg,
            rgba( 30,  80, 255, 0.10) 90deg,
            rgba( 10, 110, 255, 0.08) 140deg,
            rgba( 30, 130, 255, 0.72) 195deg,
            rgba( 60,  60, 255, 0.85) 230deg,
            rgba(140,  20, 200, 0.75) 270deg,
            rgba(230,  30, 160, 0.45) 310deg,
            rgba(255, 130, 50,  0.88) 360deg
          )`,

          // Drop shadow to ground the lens
          boxShadow: '0 12px 48px rgba(0,0,0,0.35), 0 2px 10px rgba(0,0,0,0.2)',
        }}
        {...fadeAnim}
      />

      {/* ── LAYER 2: Clear glass interior (SIZE - ring*2) ───────────────── */}
      <motion.div
        aria-hidden="true"
        style={{
          position:      'fixed',
          top:           lensY,
          left:          lensX,
          x:             '-50%',
          y:             '-50%',
          width:         SIZE - RING * 2,
          height:        SIZE - RING * 2,
          borderRadius:  '50%',
          pointerEvents: 'none',
          zIndex:        9992,

          // Clear glass — brightens, saturates and very slightly contrasts
          // what's behind; negligible blur (0.3px just for the glass texture)
          backdropFilter:         'brightness(1.32) contrast(1.08) saturate(1.45) blur(0.3px)',
          WebkitBackdropFilter:   'brightness(1.32) contrast(1.08) saturate(1.45) blur(0.3px)',

          // Glass surface: soft white highlight at upper-left, mimicking
          // the curved convex surface of a physical glass lens
          background: `radial-gradient(
            circle at 30% 26%,
            rgba(255,255,255,0.22) 0%,
            rgba(255,255,255,0.08) 28%,
            rgba(255,255,255,0.02) 52%,
            transparent 68%
          )`,

          // Inner depth — slight rim shadow and top highlight
          boxShadow: `
            inset 0  2px 14px rgba(255,255,255,0.18),
            inset 0 -3px  8px rgba(0,0,0,0.12)
          `,
        }}
        {...fadeAnim}
      />
    </>
  );
}
