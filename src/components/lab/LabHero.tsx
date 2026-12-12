// @ts-nocheck
'use client';

/*
  Lab hero: the film behind, a one-line bottle that draws itself across the
  right-hand side, and a sketch pad on top. Visitors can draw on the hero:
  with a mouse, press and drag; on a phone, tap "Doodle" first (otherwise a
  finger on the hero would stop the page scrolling). "Rub it out" clears it.
*/

import { useRef, useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Scribble from './Scribble';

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

const INK = ['#FFFFFF', '#03FFD1', '#FF2D2D'];

export default function LabHero() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const drawing = useRef(null); // { x, y } while a stroke is live
  const [videoLoaded, setVideoLoaded] = useState(false);
  const [touchPad, setTouchPad] = useState(false); // coarse pointer device
  const [doodleOn, setDoodleOn] = useState(false); // touch: doodle mode
  const [inked, setInked] = useState(false);
  const [ink, setInk] = useState(0);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.play().catch(() => {});
  }, []);

  useEffect(() => {
    setTouchPad(!window.matchMedia('(pointer: fine)').matches);
  }, []);

  // Size the canvas to the hero at device pixel ratio, keeping what's drawn.
  useEffect(() => {
    const c = canvasRef.current;
    const s = sectionRef.current;
    if (!c || !s) return;
    const fit = () => {
      const r = s.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(r.width * dpr);
      const h = Math.round(r.height * dpr);
      if (c.width === w && c.height === h) return;
      let snap = null;
      if (c.width && c.height) {
        snap = document.createElement('canvas');
        snap.width = c.width;
        snap.height = c.height;
        snap.getContext('2d').drawImage(c, 0, 0);
      }
      c.width = w;
      c.height = h;
      c.style.width = `${r.width}px`;
      c.style.height = `${r.height}px`;
      const ctx = c.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (snap) ctx.drawImage(snap, 0, 0, snap.width / dpr, snap.height / dpr);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(s);
    return () => ro.disconnect();
  }, []);

  const point = (e) => {
    const r = canvasRef.current.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const canDraw = (e) => {
    if (e.target.closest && e.target.closest('a,button')) return false;
    if (e.pointerType === 'mouse') return e.button === 0;
    return doodleOn;
  };

  const onDown = (e) => {
    if (!canDraw(e)) return;
    const p = point(e);
    drawing.current = { ...p, w: 2.4 };
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
    const ctx = canvasRef.current.getContext('2d');
    ctx.fillStyle = INK[ink];
    ctx.beginPath();
    ctx.arc(p.x, p.y, 1.4, 0, Math.PI * 2);
    ctx.fill();
    if (!inked) setInked(true);
  };

  const onMove = (e) => {
    const last = drawing.current;
    if (!last) return;
    const p = point(e);
    const ctx = canvasRef.current.getContext('2d');
    const d = Math.hypot(p.x - last.x, p.y - last.y);
    // Faster strokes get a touch thinner, like a pencil skating.
    const w = last.w + (Math.max(1.2, 3.2 - d * 0.06) - last.w) * 0.35;
    ctx.strokeStyle = INK[ink];
    ctx.lineWidth = w;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(last.x, last.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    drawing.current = { ...p, w };
  };

  const onUp = () => {
    drawing.current = null;
  };

  const rubOut = useCallback(() => {
    const c = canvasRef.current;
    if (!c) return;
    c.getContext('2d').clearRect(0, 0, c.width, c.height);
    setInked(false);
  }, []);

  return (
    <section
      ref={sectionRef}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      className="relative min-h-screen flex flex-col justify-end px-8 md:px-16 pb-24 pt-40 overflow-hidden bg-black select-none"
      style={{ touchAction: doodleOn ? 'none' : 'auto' }}
    >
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

      {/* ── SKETCH PAD ── */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 z-[2] pointer-events-none"
      />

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
          <p className="text-white/60 font-futura text-sm md:text-base tracking-wide max-w-md leading-relaxed">
            <span className="block text-white font-bold uppercase tracking-[0.2em] text-[11px] md:text-xs mb-3">
              How it gets made<span className="text-thynkRed">.</span>
            </span>
            The thinking behind the work. Sketches, experiments and ideas still in progress,
            showing how a single pencil line becomes a finished product.
          </p>
          <p className="text-white/50 font-futura text-sm md:text-base tracking-wide max-w-md mt-3">
            Not everything starts with an answer.
            <span className="block">Sometimes it starts with a line.</span>
          </p>
        </motion.div>

        {/* Doodle prompt + controls */}
        <motion.div
          className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-3"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 1.6 }}
        >
          {touchPad ? (
            <button
              type="button"
              onClick={() => setDoodleOn((v) => !v)}
              aria-pressed={doodleOn}
              className={`pointer-events-auto inline-flex items-center gap-2 px-4 py-2.5 border font-futura text-[11px] tracking-[0.25em] uppercase transition-colors duration-300 ${
                doodleOn ? 'border-thynkGreen bg-thynkGreen text-black' : 'border-white/30 text-white'
              }`}
            >
              {doodleOn ? 'Done doodling' : 'Doodle'}
            </button>
          ) : null}

          <span className="flex items-center gap-2" aria-hidden="true">
            <span className="font-hand text-thynkRed text-[22px] leading-none">✎</span>
            <span className="font-hand text-thynkGreen text-[22px] leading-none">
              {touchPad
                ? doodleOn
                  ? 'go on, draw on the page'
                  : 'tap doodle, then draw anything'
                : 'go on, press and draw anything'}
            </span>
          </span>

          {/* Ink pots */}
          <span className="pointer-events-auto flex items-center gap-2">
            {INK.map((c, i) => (
              <button
                key={c}
                type="button"
                onClick={() => setInk(i)}
                aria-label={['White pencil', 'Teal pencil', 'Red pencil'][i]}
                aria-pressed={ink === i}
                className="w-6 h-6 flex items-center justify-center"
              >
                <span
                  className="block w-3.5 h-3.5 transition-transform duration-200"
                  style={{
                    background: c,
                    transform: ink === i ? 'scale(1.25) rotate(45deg)' : 'scale(0.85)',
                    outline: ink === i ? '1px solid rgba(255,255,255,0.6)' : 'none',
                    outlineOffset: 3,
                  }}
                />
              </button>
            ))}
          </span>

          <AnimatePresence>
            {inked && (
              <motion.button
                type="button"
                onClick={rubOut}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                className="pointer-events-auto font-hand text-white/80 hover:text-thynkGreen text-[22px] leading-none underline decoration-white/30 underline-offset-4"
              >
                rub it out
              </motion.button>
            )}
          </AnimatePresence>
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
