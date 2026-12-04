'use client';
import { useEffect, useRef } from 'react';

/*
  Water Ripple — fromanother.love style
  ─────────────────────────────────────
  Classic 2-buffer wave propagation on CPU at low resolution,
  scaled up with bilinear filtering via CSS.

  The heightmap is rendered as pixel brightness so wave crests
  appear as bright silver-white rings expanding outward from
  wherever the mouse disturbs the surface.
*/

const SIM_W = 384;
const SIM_H = 216;
const DAMPING = 0.982;        // slightly faster fade = cleaner water feel
const DISTURB_RADIUS = 3;     // tighter brush
const DISTURB_STRENGTH = 0.9; // reduced — more subtle ripple

export default function WaterRipple() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const simRef    = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const display = canvasRef.current!;
    const dCtx    = display.getContext('2d')!;

    // Offscreen sim canvas for rendering heightmap
    const sim     = document.createElement('canvas');
    sim.width     = SIM_W;
    sim.height    = SIM_H;
    const sCtx    = sim.getContext('2d')!;
    simRef.current = sim;

    // Two height buffers: cur ↔ prev
    let cur  = new Float32Array(SIM_W * SIM_H);
    let prev = new Float32Array(SIM_W * SIM_H);
    const imgData = sCtx.createImageData(SIM_W, SIM_H);

    // State
    let mx = -1, my = -1;   // mouse in sim coords
    let moving = false;
    let overText = false;   // true when cursor is over text/interactive element
    let pulseT = 0;         // oscillator for hover pulse
    let rafId  = 0;

    const resize = () => {
      display.width  = window.innerWidth;
      display.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    // Tags that count as "text or interactive"
    const TEXT_TAGS = new Set(['A','BUTTON','H1','H2','H3','H4','P','SPAN','LI','LABEL','NAV']);

    const onMove = (e: MouseEvent) => {
      mx = Math.round((e.clientX / window.innerWidth)  * SIM_W);
      my = Math.round((e.clientY / window.innerHeight) * SIM_H);
      moving = true;
      // Check what's under cursor
      const el = document.elementFromPoint(e.clientX, e.clientY);
      overText = !!(el && (TEXT_TAGS.has(el.tagName) || el.closest('a,button,[data-ripple]')));
    };
    const onLeave = () => { moving = false; overText = false; };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseleave', onLeave);

    // ── Drop: add energy at mouse position ─────────────────────────────
    const disturb = () => {
      if (mx < 0) return;

      // Normal movement ripple
      if (moving) {
        const strength = overText ? DISTURB_STRENGTH * 1.5 : DISTURB_STRENGTH;
        const r = overText ? DISTURB_RADIUS + 1 : DISTURB_RADIUS;
        for (let dy = -r; dy <= r; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist > r) continue;
            const px = mx + dx;
            const py = my + dy;
            if (px < 0 || py < 0 || px >= SIM_W || py >= SIM_H) continue;
            const falloff = 1 - dist / r;
            cur[py * SIM_W + px] += strength * falloff * falloff;
          }
        }
      }

      // Gentle continuous pulse when hovering over text/interactive elements
      if (overText) {
        pulseT += 0.06;
        const pulseStrength = Math.sin(pulseT) * 0.15 + 0.08; // very gentle breath
        const r = 3;
        for (let dy = -r; dy <= r; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist > r) continue;
            const px = mx + dx;
            const py = my + dy;
            if (px < 0 || py < 0 || px >= SIM_W || py >= SIM_H) continue;
            const falloff = 1 - dist / r;
            cur[py * SIM_W + px] += pulseStrength * falloff;
          }
        }
      } else {
        pulseT = 0; // reset phase when not hovering
      }
    };

    // ── Propagate wave equation ─────────────────────────────────────────
    const propagate = () => {
      for (let y = 1; y < SIM_H - 1; y++) {
        for (let x = 1; x < SIM_W - 1; x++) {
          const i = y * SIM_W + x;
          const next =
            (cur[i - SIM_W] +    // top
             cur[i + SIM_W] +    // bottom
             cur[i - 1]     +    // left
             cur[i + 1])    / 2  // right
            - prev[i];
          prev[i] = next * DAMPING;
        }
      }
      // Swap
      [cur, prev] = [prev, cur];

      // ── Kill border pixels so energy never sticks in corners ──────────
      for (let x = 0; x < SIM_W; x++) {
        cur[x] = 0;                          // top row
        cur[(SIM_H - 1) * SIM_W + x] = 0;   // bottom row
      }
      for (let y = 0; y < SIM_H; y++) {
        cur[y * SIM_W] = 0;                  // left col
        cur[y * SIM_W + (SIM_W - 1)] = 0;   // right col
      }
    };

    // ── Render heightmap → pixels ───────────────────────────────────────
    const render = () => {
      const d = imgData.data;
      for (let i = 0; i < SIM_W * SIM_H; i++) {
        const h = cur[i];

        // Map height to brightness — crests are bright white, troughs dark
        // Positive height = bright ring edge; uses absolute value for both
        const abs    = Math.abs(h);
        const bright = Math.min(abs * 90, 255);     // ring luminance
        const ring   = Math.min(abs * 180, 255);    // over-expose ring edge

        // Water-light colour: mostly white/silver with a very faint cool tint
        // Crests render as near-white rings (like caustics on clear water)
        // The mix-blend-mode:difference still distorts text underneath
        const t = ring / 255;                        // 0–1 intensity

        // Blend: white (255,255,255) mixed with a trace of THYNK green (#03FFD1)
        // At t=1 → rgb(220, 255, 248) — barely-tinted white
        // At t=0 → transparent
        const rCh = Math.round(t * 80);             // low red = distinctly green/teal
        const gCh = Math.round(t * 255);             // full green
        const bCh = Math.round(t * 200);             // blue keeps the cool water feel

        const px = i * 4;
        d[px]     = rCh;
        d[px + 1] = gCh;
        d[px + 2] = bCh;
        d[px + 3] = Math.min(bright * 1.2, 195);    // brighter than before but still translucent
      }
      sCtx.putImageData(imgData, 0, 0);

      // Scale up sim → display (browser does bilinear upscale automatically)
      dCtx.clearRect(0, 0, display.width, display.height);
      dCtx.drawImage(sim, 0, 0, display.width, display.height);
    };

    const frame = () => {
      disturb();
      propagate();
      render();
      rafId = requestAnimationFrame(frame);
    };

    frame();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      // z-20 places canvas ABOVE text so ripples visually cross through letters
      className="fixed inset-0 pointer-events-none z-20"
      style={{
        /*
          mix-blend-mode: difference
          ─────────────────────────
          On black background: green ring appears as green (black + green = green)
          On white text:       green ring inverts white → dark teal gap = water distortion
          This gives the illusion of text being displaced by the ripple
        */
        mixBlendMode: 'difference',
        imageRendering: 'auto',
      }}
      aria-hidden="true"
    />
  );
}
