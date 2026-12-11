// @ts-nocheck
'use client';

/*
  Sketch → Product as a wipe you can drag: the pencil sketch sits over the
  finished render, and the teal handle wipes between them. When it scrolls
  into view the handle sweeps across once on its own so people know it moves.
  Horizontal drags move it; vertical swipes still scroll the page on phones.
*/

import { useRef, useState, useEffect } from 'react';
import { motion, useInView, animate, useMotionValue, useTransform } from 'framer-motion';

const EASE = [0.16, 1, 0.3, 1];

export default function LabSketchToProduct({
  leftImage,
  rightImage,
}: {
  leftImage?: { src: string; label: string } | null;
  rightImage?: { src: string; label: string } | null;
}) {
  const ref = useRef(null);
  const frameRef = useRef(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -25% 0px' });
  const pos = useMotionValue(100); // % of the frame showing the sketch
  const clip = useTransform(pos, (p) => `inset(0% ${100 - p}% 0% 0%)`);
  const left = useTransform(pos, (p) => `${p}%`);
  const [touched, setTouched] = useState(false);
  const dragging = useRef(false);
  const sweep = useRef(null);

  useEffect(() => {
    if (!inView || touched) return;
    sweep.current = animate(pos, [100, 12, 64], {
      duration: 2.6,
      ease: [0.65, 0, 0.35, 1],
      times: [0, 0.55, 1],
      delay: 0.5,
    });
    return () => sweep.current?.stop();
  }, [inView]);

  const setFrom = (e) => {
    const r = frameRef.current.getBoundingClientRect();
    const p = ((e.clientX - r.left) / r.width) * 100;
    pos.set(Math.max(0, Math.min(100, p)));
  };

  const onDown = (e) => {
    sweep.current?.stop();
    setTouched(true);
    dragging.current = true;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
    setFrom(e);
  };
  const onMove = (e) => {
    if (dragging.current) setFrom(e);
  };
  const onUp = () => {
    dragging.current = false;
  };
  const onKey = (e) => {
    const step = e.shiftKey ? 10 : 4;
    if (e.key === 'ArrowLeft') { pos.set(Math.max(0, pos.get() - step)); setTouched(true); e.preventDefault(); }
    if (e.key === 'ArrowRight') { pos.set(Math.min(100, pos.get() + step)); setTouched(true); e.preventDefault(); }
  };

  if (!leftImage?.src || !rightImage?.src) return null;

  return (
    <section ref={ref} className="bg-black px-8 md:px-16 py-24 md:py-40">
      <motion.div
        className="flex flex-wrap items-end justify-between gap-4 mb-8"
        initial={{ opacity: 0, y: 20 }}
        animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
        transition={{ duration: 0.7, ease: EASE }}
      >
        <p className="w-fit bg-thynkRed text-black px-2.5 py-1 text-[10px] tracking-[0.4em] uppercase font-futura">
          SKETCH → PRODUCT
        </p>
        <p className="font-hand text-thynkGreen text-[22px] md:text-[26px] leading-none -rotate-2" aria-hidden="true">
          drag the line, watch it become real
        </p>
      </motion.div>

      <motion.div
        ref={frameRef}
        role="slider"
        tabIndex={0}
        aria-label="Wipe between the sketch and the finished bottle"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pos.get())}
        onKeyDown={onKey}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        data-cursor="drag"
        className="relative w-full aspect-[4/5] sm:aspect-[2400/1339] overflow-hidden border border-white/10 bg-[#08080a] select-none cursor-ew-resize focus-visible:outline focus-visible:outline-1 focus-visible:outline-thynkGreen"
        style={{ touchAction: 'pan-y' }}
        initial={{ opacity: 0, y: 40 }}
        animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
        transition={{ duration: 0.9, ease: EASE, delay: 0.1 }}
      >
        <img
          src={rightImage.src}
          alt={rightImage.label}
          draggable={false}
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        />
        <motion.img
          src={leftImage.src}
          alt={leftImage.label}
          draggable={false}
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
          style={{ clipPath: clip }}
        />

        <span className="absolute top-4 left-4 bg-black text-white px-2 py-1 text-[10px] tracking-[0.3em] uppercase font-futura pointer-events-none">
          01 · Sketch
        </span>
        <span className="absolute top-4 right-4 bg-black text-white px-2 py-1 text-[10px] tracking-[0.3em] uppercase font-futura pointer-events-none">
          02 · Product
        </span>

        {/* Handle */}
        <motion.div className="absolute top-0 bottom-0 pointer-events-none" style={{ left }}>
          <span className="absolute top-0 bottom-0 -translate-x-1/2 w-[2px] bg-thynkGreen" />
          <span className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-11 h-11 md:w-14 md:h-14 bg-thynkGreen text-black flex items-center justify-center font-futura font-bold text-sm md:text-base">
            ↔
          </span>
        </motion.div>
      </motion.div>

      <motion.div
        className="flex justify-center mt-8"
        initial={{ opacity: 0, y: 20 }}
        animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
        transition={{ duration: 0.7, ease: EASE, delay: 0.36 }}
      >
        <p className="text-white/50 text-xs tracking-[0.4em] uppercase font-futura">
          SKETCH → FORM → PRODUCT
        </p>
      </motion.div>
    </section>
  );
}
