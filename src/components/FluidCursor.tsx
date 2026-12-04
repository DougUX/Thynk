// @ts-nocheck
'use client';

import { memo, useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

const EXCLUDED = ['/work/velvora', '/work/valoire'];

const FluidCursor = memo(function FluidCursor() {
  const canvasRef = useRef(null);
  const pathname  = usePathname();
  const excluded  = EXCLUDED.some(p => pathname?.startsWith(p));

  useEffect(() => {
    if (excluded) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const particles = [];
    let hue = 180;
    let lx = 0, ly = 0;
    let rafId;

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x  += p.vx;
        p.y  += p.vy;
        p.vx *= 0.96;
        p.vy *= 0.96;
        p.life   -= p.decay;
        p.radius *= 0.99;

        if (p.life <= 0 || p.radius < 1) { particles.splice(i, 1); continue; }

        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius);
        g.addColorStop(0,   `hsla(${p.hue},     100%, 68%, ${p.life})`);
        g.addColorStop(0.5, `hsla(${p.hue + 30},100%, 52%, ${p.life * 0.5})`);
        g.addColorStop(1,   `hsla(${p.hue + 60},100%, 40%, 0)`);

        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(draw);
    }

    function onMove(e) {
      const dx    = e.clientX - lx;
      const dy    = e.clientY - ly;
      const speed = Math.hypot(dx, dy);
      if (speed < 0.5) { lx = e.clientX; ly = e.clientY; return; }

      const count = Math.min(Math.ceil(speed / 6), 5);
      for (let i = 0; i < count; i++) {
        particles.push({
          x:      e.clientX + (Math.random() - 0.5) * 8,
          y:      e.clientY + (Math.random() - 0.5) * 8,
          vx:     dx * 0.3  + (Math.random() - 0.5) * 3,
          vy:     dy * 0.3  + (Math.random() - 0.5) * 3,
          radius: Math.random() * 55 + 30,
          life:   0.85 + Math.random() * 0.15,
          decay:  0.009 + Math.random() * 0.008,
          hue,
        });
      }
      hue = (hue + 3) % 360;
      if (particles.length > 200) particles.splice(0, particles.length - 200);

      lx = e.clientX;
      ly = e.clientY;
    }

    window.addEventListener('mousemove', onMove, { passive: true });
    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('resize', resize);
    };
  }, [excluded]);

  if (excluded) return null;

  return (
    <canvas
      ref={canvasRef}
      style={{
        position:      'fixed',
        top:           0,
        left:          0,
        width:         '100vw',
        height:        '100vh',
        pointerEvents: 'none',
        zIndex:        9999,
      }}
    />
  );
});

export default FluidCursor;
