// @ts-nocheck
'use client';

/*
  GlassLens — a smooth-following glass sphere cursor effect.
  Inspired by viivid.webflow.io — uses backdrop-filter + CSS gradients
  to create a refractive glass magnifier that drifts over images and text.
  No external deps. Pure CSS + RAF.
*/

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

const EXCLUDED = ['/work/velvora', '/work/valoire'];

export default function GlassLens() {
  const lensRef = useRef(null);
  const pathname = usePathname();
  const excluded = EXCLUDED.some(p => pathname?.startsWith(p));

  useEffect(() => {
    if (excluded) return;
    const lens = lensRef.current;
    if (!lens) return;

    let tx = -400, ty = -400;   // target (real mouse)
    let cx = -400, cy = -400;   // current (lerped)
    let px = -400, py = -400;   // prev (for velocity)
    let rafId;
    let visible = false;

    const onMove = (e) => {
      if (!visible) {
        cx = e.clientX; cy = e.clientY;
        visible = true;
        lens.style.opacity = '1';
      }
      tx = e.clientX;
      ty = e.clientY;
    };

    const onLeave = () => {
      visible = false;
      lens.style.opacity = '0';
    };

    const tick = () => {
      // Smooth lerp — heavier for more glassy "weight"
      cx += (tx - cx) * 0.085;
      cy += (ty - cy) * 0.085;

      // Velocity-based squish: faster = slightly wider
      const vx  = cx - px;
      const vy  = cy - py;
      const spd = Math.sqrt(vx * vx + vy * vy);
      const sq  = Math.max(0, Math.min(0.12, spd * 0.005));
      const sx  = 1 + sq;
      const sy  = 1 - sq * 0.5;

      lens.style.left      = cx + 'px';
      lens.style.top       = cy + 'px';
      lens.style.transform = `translate(-50%, -50%) scale(${sx}, ${sy})`;

      px = cx; py = cy;
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', onLeave);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMove);
      document.documentElement.removeEventListener('mouseleave', onLeave);
    };
  }, [excluded]);

  if (excluded) return null;

  return (
    <>
      {/* Hidden SVG filter for edge chromatic fringe */}
      <svg
        width="0" height="0"
        aria-hidden="true"
        style={{ position: 'fixed', pointerEvents: 'none' }}
      >
        <defs>
          <filter id="lens-rgb" x="-10%" y="-10%" width="120%" height="120%">
            <feColorMatrix type="matrix"
              values="1 0 0 0 0.01
                      0 1 0 0 0
                      0 0 1 0 -0.01
                      0 0 0 1 0" />
          </filter>
        </defs>
      </svg>

      {/* Main glass sphere */}
      <div
        ref={lensRef}
        style={{
          position:      'fixed',
          top:           0,
          left:          0,
          width:         '200px',
          height:        '200px',
          borderRadius:  '50%',
          pointerEvents: 'none',
          zIndex:        9998,
          opacity:       0,
          willChange:    'transform, left, top',
          /* Glass refraction */
          backdropFilter:       'blur(1.5px) brightness(1.35) saturate(1.4) contrast(1.08)',
          WebkitBackdropFilter: 'blur(1.5px) brightness(1.35) saturate(1.4) contrast(1.08)',
          /* Glass surface — highlight at top-left, dark rim at bottom-right */
          background: `
            radial-gradient(circle at 38% 34%,
              rgba(255,255,255,0.22)  0%,
              rgba(255,255,255,0.06) 28%,
              rgba(0,0,0,0.01)       55%,
              rgba(0,0,0,0.18)      100%)
          `,
          /* Rim */
          border: '1px solid rgba(255,255,255,0.16)',
          /* Depth */
          boxShadow: [
            'inset 0 1px 0 rgba(255,255,255,0.28)',   /* top highlight */
            'inset 0 -2px 6px rgba(0,0,0,0.12)',       /* inner depth */
            'inset 2px 0 6px rgba(255,255,255,0.04)',  /* left glint */
            '0 12px 50px rgba(0,0,0,0.45)',             /* drop shadow */
            '0 2px 8px rgba(0,0,0,0.3)',                /* close shadow */
          ].join(', '),
        }}
      >
        {/* Secondary inner shine — tiny specular highlight */}
        <div style={{
          position:     'absolute',
          top:          '14%',
          left:         '20%',
          width:        '28%',
          height:       '16%',
          borderRadius: '50%',
          background:   'radial-gradient(ellipse, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0) 100%)',
          filter:       'blur(3px)',
          transform:    'rotate(-15deg)',
        }} />
      </div>
    </>
  );
}
