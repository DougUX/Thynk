// @ts-nocheck
'use client';

/*
  The Desk: the Lab archive as prints dropped on a cutting mat. When the
  desk scrolls into view the prints fall onto it at odd angles, with a few
  sticky notes among them. With a mouse you can pick any print up and move
  it (it comes to the top); a click opens it full screen. On phones the
  prints are scattered less and only tap to open, so the page still scrolls.
  "Tidy up" squares everything into rows; "Mess it up" throws it again.
*/

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useInView, useMotionValue, animate } from 'framer-motion';
import Scribble, { HandNote } from './Scribble';

const EASE = [0.16, 1, 0.3, 1];

const NOTES = [
  { t: 'too round?', c: 'teal' },
  { t: 'ask the glass people', c: 'white' },
  { t: 'v2 > v1', c: 'red' },
  { t: 'cap: heavier', c: 'teal' },
  { t: 'sleep on it', c: 'white' },
  { t: 'this one!!', c: 'red' },
];

// Small seeded random so the mess is the same on the server and the client.
function rand(seed) {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  // Rounded so server and browser maths agree to the last digit.
  return Math.round((x - Math.floor(x)) * 1000) / 1000;
}

function DeskItem({ k, shuffle, tidy, fine, z, onLift, children }) {
  // Each print falls when its own spot on the desk scrolls into view.
  const slot = useRef(null);
  const landed = useInView(slot, { once: true, margin: '0px 0px -12% 0px' });
  const dx = useMotionValue(0);
  const dy = useMotionValue(0);
  const moved = useRef(false);
  const s = k * 7 + shuffle * 131;
  const spread = fine ? 1 : 0.55;
  const r1 = (v) => Math.round(v * 10) / 10;
  const mess = {
    x: `${r1((rand(s + 1) - 0.5) * 44 * spread)}%`,
    y: `${r1((rand(s + 2) - 0.5) * 30 * spread)}%`,
    rotate: r1((rand(s + 3) - 0.5) * (rand(s + 4) > 0.85 ? 70 : 30) * spread),
  };
  const flat = { x: '0%', y: '0%', rotate: 0 };
  const above = { x: mess.x, y: -900, rotate: mess.rotate * 3, opacity: 0 };

  useEffect(() => {
    // Tidying or a fresh throw puts lifted prints back.
    animate(dx, 0, { type: 'spring', stiffness: 200, damping: 26 });
    animate(dy, 0, { type: 'spring', stiffness: 200, damping: 26 });
  }, [tidy, shuffle]);

  const target = !landed ? above : tidy ? flat : mess;

  return (
    <div ref={slot} className="relative" style={{ zIndex: z }}>
    <motion.div
      initial={above}
      animate={{ ...target, opacity: 1 }}
      transition={
        landed && !tidy && shuffle === 0
          ? { type: 'spring', stiffness: 90, damping: 11, mass: 1.1, delay: (k % 5) * 0.08, opacity: { duration: 0.15, delay: (k % 5) * 0.08 } }
          : { type: 'spring', stiffness: 140, damping: 16, delay: (k % 12) * 0.025 }
      }
    >
      <motion.div
        style={{ x: dx, y: dy, touchAction: fine ? 'none' : 'auto' }}
        drag={fine}
        dragMomentum
        dragElastic={0}
        dragTransition={{ power: 0.2, timeConstant: 180 }}
        whileHover={fine ? { scale: 1.04 } : undefined}
        whileDrag={{ scale: 1.08, rotate: 2, cursor: 'grabbing' }}
        onPointerDown={() => {
          moved.current = false;
          onLift();
        }}
        onDragStart={() => {
          moved.current = true;
        }}
        className={fine ? 'cursor-grab' : ''}
      >
        {children(() => moved.current)}
      </motion.div>
    </motion.div>
    </div>
  );
}

export default function LabSketchWall({
  images = [],
}: {
  images?: { src: string; label: string }[];
}) {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const deskRef = useRef(null);
  const [tidy, setTidy] = useState(false);
  const [shuffle, setShuffle] = useState(0);
  const [fine, setFine] = useState(true);
  const [zs, setZs] = useState({});
  const top = useRef(10);

  useEffect(() => {
    setFine(window.matchMedia('(pointer: fine)').matches);
  }, []);

  const lift = (k) => {
    top.current += 1;
    setZs((m) => ({ ...m, [k]: top.current }));
  };

  useEffect(() => {
    if (activeIdx === null) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setActiveIdx(null);
      if (e.key === 'ArrowRight') setActiveIdx((i) => (i === null ? null : (i + 1) % images.length));
      if (e.key === 'ArrowLeft')
        setActiveIdx((i) => (i === null ? null : (i - 1 + images.length) % images.length));
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [activeIdx, images.length]);

  if (!images || images.length === 0) return null;

  // Prints and sticky notes, shuffled together onto the desk.
  const items = [];
  let n = 0;
  images.forEach((img, i) => {
    items.push({ kind: 'print', img, i });
    if ((i + 1) % 6 === 3 && n < NOTES.length) items.push({ kind: 'note', note: NOTES[n++], i: -1 - n });
  });

  return (
    <section ref={deskRef} className="bg-black py-24 md:py-36 overflow-x-clip">
      {/* Header */}
      <div className="px-8 md:px-16 mb-14 md:mb-20">
        <p className="w-fit bg-thynkRed text-black px-2.5 py-1 text-[10px] tracking-[0.4em] uppercase font-futura mb-8">
          THE DESK
        </p>
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
          <div>
            <h2
              className="font-futura font-bold text-white leading-none"
              style={{ fontSize: 'clamp(2.5rem, 6vw, 7rem)' }}
            >
              <span className="block">EVERY EXPERIMENT<span className="text-thynkRed">.</span></span>
              <span className="block">
                <Scribble kind="underline" delay={0.6}>ROUGHLY</Scribble> IN ORDER<span className="text-thynkRed">.</span>
              </span>
            </h2>
            <HandNote className="mt-6 text-[22px] md:text-[28px] -rotate-2" delay={1.2}>
              {fine ? 'pick anything up and move it. click to look closer.' : 'tap any print to look closer.'}
            </HandNote>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setTidy(true)}
              aria-pressed={tidy}
              className={`px-5 py-3 border font-futura text-[11px] tracking-[0.25em] uppercase transition-colors duration-300 ${
                tidy ? 'border-thynkGreen text-thynkGreen' : 'border-white/30 text-white hover:border-thynkGreen hover:text-thynkGreen'
              }`}
            >
              [ Tidy up ]
            </button>
            <button
              type="button"
              onClick={() => {
                setTidy(false);
                setShuffle((v) => v + 1);
              }}
              className="px-5 py-3 border border-white/30 text-white hover:border-thynkGreen hover:text-thynkGreen font-futura text-[11px] tracking-[0.25em] uppercase transition-colors duration-300"
            >
              [ Mess it up ]
            </button>
            <span className="text-white/50 text-[10px] tracking-[0.3em] uppercase font-futura ml-2">
              {String(images.length).padStart(2, '0')} prints
            </span>
          </div>
        </div>
      </div>

      {/* The desk: a cutting mat with prints dropped on it */}
      <div
        className="relative mx-4 md:mx-10 px-4 md:px-10 py-14 md:py-20 border border-white/10 select-none"
        style={{
          background:
            'linear-gradient(rgba(3,255,209,0.05) 1px, transparent 1px) 0 0 / 40px 40px, linear-gradient(90deg, rgba(3,255,209,0.05) 1px, transparent 1px) 0 0 / 40px 40px, #050607',
        }}
      >
        {/* Ruler ticks along the top edge */}
        <div aria-hidden="true" className="absolute left-0 right-0 top-0 h-3 flex pointer-events-none">
          {Array.from({ length: 60 }).map((_, k) => (
            <span key={k} className="flex-1 border-l border-white/15" style={{ height: k % 5 === 0 ? 12 : 6 }} />
          ))}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-4 gap-y-8 md:gap-x-8 md:gap-y-12 items-start">
          {items.map((it, k) =>
            it.kind === 'print' ? (
              <DeskItem
                key={it.img.src}
                k={k}
                shuffle={shuffle}
                tidy={tidy}
                fine={fine}
                z={zs[k] || 0}
                onLift={() => lift(k)}
              >
                {(wasDragged) => (
                  <button
                    type="button"
                    onClick={() => {
                      if (!wasDragged()) setActiveIdx(it.i);
                    }}
                    data-cursor="expand"
                    className="group block w-full text-left bg-[#f4f2ee] p-1.5 pb-0 md:p-2 md:pb-0 shadow-[0_18px_40px_-12px_rgba(0,0,0,0.95)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-thynkGreen"
                  >
                    <img
                      src={it.img.src}
                      alt={it.img.label}
                      loading="lazy"
                      draggable={false}
                      className="w-full h-auto block pointer-events-none"
                    />
                    <span className="block font-hand text-black/75 text-[14px] md:text-[17px] leading-none py-2 truncate lowercase">
                      {it.img.label}
                    </span>
                  </button>
                )}
              </DeskItem>
            ) : (
              <DeskItem
                key={`note-${k}`}
                k={k}
                shuffle={shuffle}
                tidy={tidy}
                fine={fine}
                z={zs[k] || 0}
                onLift={() => lift(k)}
              >
                {() => (
                  <div
                    aria-hidden="true"
                    className={`aspect-square w-[78%] mx-auto flex items-center justify-center p-3 text-center font-hand leading-tight text-[20px] md:text-[26px] text-black shadow-[0_18px_40px_-12px_rgba(0,0,0,0.95)] ${
                      it.note.c === 'red' ? 'bg-thynkRed' : it.note.c === 'white' ? 'bg-white' : 'bg-thynkGreen'
                    }`}
                  >
                    {it.note.t}
                  </div>
                )}
              </DeskItem>
            )
          )}
        </div>
      </div>

      {/* Full-screen Lab Lightbox */}
      <AnimatePresence>
        {activeIdx !== null && images[activeIdx] && (
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setActiveIdx(null)}
            className="fixed inset-0 z-[150] bg-black/95 backdrop-blur-xl flex flex-col justify-between p-6 md:p-12"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex items-center justify-between gap-4"
            >
              <div>
                <p className="font-futura text-[10px] tracking-[0.3em] uppercase text-thynkGreen">
                  THYNK LAB · {String(activeIdx + 1).padStart(2, '0')} /{' '}
                  {String(images.length).padStart(2, '0')}
                </p>
                <p className="font-futura text-sm sm:text-base tracking-[0.14em] uppercase text-white mt-1">
                  {images[activeIdx].label}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveIdx(null)}
                aria-label="Close image"
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white text-lg"
              >
                ×
              </button>
            </div>

            <div
              onClick={(e) => e.stopPropagation()}
              className="relative flex-1 flex items-center justify-center my-6 min-h-0"
            >
              {images.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setActiveIdx((i) => (i === null ? null : (i - 1 + images.length) % images.length))
                  }
                  aria-label="Previous image"
                  className="absolute left-0 sm:left-2 z-10 w-11 h-11 rounded-full bg-black/60 hover:bg-white/15 border border-white/15 text-white flex items-center justify-center"
                >
                  ←
                </button>
              )}

              <motion.img
                key={images[activeIdx].src}
                src={images[activeIdx].src}
                alt={images[activeIdx].label}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, ease: EASE }}
                className="max-h-[75vh] max-w-[86vw] object-contain border border-white/10 shadow-2xl"
              />

              {images.length > 1 && (
                <button
                  type="button"
                  onClick={() => setActiveIdx((i) => (i === null ? null : (i + 1) % images.length))}
                  aria-label="Next image"
                  data-cursor="next"
                  className="absolute right-0 sm:right-2 z-10 w-11 h-11 rounded-full bg-black/60 hover:bg-white/15 border border-white/15 text-white flex items-center justify-center"
                >
                  →
                </button>
              )}
            </div>

            <div className="text-center font-futura text-[10px] tracking-[0.3em] uppercase text-white/50">
              Use ← / → keys or ESC to close
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
