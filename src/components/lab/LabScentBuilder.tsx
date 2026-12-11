// @ts-nocheck
'use client';

/*
  LabScentBuilder — build a scent.
  ────────────────────────────────
  Visitors drag notes into a line-drawn flask (mouse or pen), or tap them
  (phones, keyboard). Each note pours in as a coloured layer: the first is
  the base at the bottom, the next the heart, the last the top. With one
  note or more the flask gives back a name, a mood and a colour, and a
  "Start a project like this" link that carries the scent to the contact
  form, so the play turns into a brief.
*/

import { useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import Link from 'next/link';
import Scribble, { HandNote } from './Scribble';

const EASE = [0.22, 1, 0.36, 1];
const MAX = 3;

const NOTES = [
  { id: 'bergamot', name: 'Bergamot', family: 'Fresh', color: '#F4D35E', word: 'Lumen', mood: 'bright' },
  { id: 'neroli', name: 'Neroli', family: 'Fresh', color: '#FFE8A3', word: 'Aube', mood: 'sunlit' },
  { id: 'seasalt', name: 'Sea salt', family: 'Fresh', color: '#7FE3D6', word: 'Marée', mood: 'airy' },
  { id: 'pepper', name: 'Pink pepper', family: 'Spice', color: '#FF7A8A', word: 'Étincelle', mood: 'sparkling' },
  { id: 'saffron', name: 'Saffron', family: 'Spice', color: '#E8A33C', word: 'Safran', mood: 'golden' },
  { id: 'rose', name: 'Rose', family: 'Floral', color: '#E8576E', word: 'Velours', mood: 'romantic' },
  { id: 'jasmine', name: 'Jasmine', family: 'Floral', color: '#F8F1D8', word: 'Étoile', mood: 'luminous' },
  { id: 'iris', name: 'Iris', family: 'Floral', color: '#9C8FE0', word: 'Poudre', mood: 'powdery' },
  { id: 'fig', name: 'Fig leaf', family: 'Green', color: '#7DBA6A', word: 'Jardin', mood: 'green' },
  { id: 'amber', name: 'Amber', family: 'Warm', color: '#D98E2B', word: 'Ambre', mood: 'warm' },
  { id: 'vanilla', name: 'Vanilla', family: 'Warm', color: '#F1D9A8', word: 'Douceur', mood: 'soft' },
  { id: 'oud', name: 'Oud', family: 'Wood', color: '#8A5232', word: 'Nuit', mood: 'smoky' },
  { id: 'cedar', name: 'Cedar', family: 'Wood', color: '#B38A5E', word: 'Forêt', mood: 'grounded' },
  { id: 'musk', name: 'White musk', family: 'Skin', color: '#E6E1EA', word: 'Peau', mood: 'intimate' },
];

const SCENES = {
  bergamot: 'a terrace in Amalfi, just after breakfast',
  neroli: 'white shirts drying in the sun',
  seasalt: 'the first swim of the summer',
  pepper: 'the moment the lights go up',
  saffron: 'a spice market at golden hour',
  rose: 'a love letter, sealed in wax',
  jasmine: 'a garden at midnight',
  iris: 'a silk scarf in a vintage drawer',
  fig: 'shade under a fig tree',
  amber: 'a fire in a stone room',
  vanilla: 'a cashmere jumper on a cold day',
  oud: 'a late night in an old library',
  cedar: 'a walk through a pine forest',
  musk: 'clean skin, warm sheets',
};

const LAYER = ['Base', 'Heart', 'Top'];
const vowel = (w) => /^[aeiouéèêàâîôûh]/i.test(w);

function blend(cols) {
  const rgb = cols.map((h) => {
    const n = parseInt(h.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  });
  const m = [0, 1, 2].map((i) => Math.round(rgb.reduce((a, c) => a + c[i], 0) / rgb.length));
  return '#' + m.map((v) => v.toString(16).padStart(2, '0')).join('');
}

function describe(layers) {
  if (!layers.length) return null;
  const top = layers[layers.length - 1];
  const base = layers[0];
  const name = layers.length === 1 ? top.word : `${top.word} ${vowel(base.word) ? "d'" : 'de '}${base.word}`;
  const moods = [...new Set(layers.slice().reverse().map((n) => n.mood))];
  const mood =
    moods.length === 1
      ? moods[0]
      : moods.slice(0, -1).join(', ') + ' and ' + moods[moods.length - 1];
  return {
    name: name.replace("d' ", "d'"),
    mood: mood.charAt(0).toUpperCase() + mood.slice(1),
    scene: SCENES[(layers[1] || base).id],
    color: blend(layers.map((n) => n.color)),
  };
}

// Flask geometry (viewBox 0 0 200 300)
const BODY = 'M40 92 Q40 68 70 68 L130 68 Q160 68 160 92 L160 268 Q160 290 138 290 L62 290 Q40 290 40 268 Z';
const FLOOR = 289;
const LAYER_H = 62;

function Flask({ layers, result, over, flaskRef, seen }) {
  const draw = (delay) => ({
    initial: { pathLength: 0 },
    animate: seen ? { pathLength: 1 } : {},
    transition: { duration: 1.4, ease: [0.45, 0, 0.25, 1], delay },
  });
  const surface = FLOOR - layers.length * LAYER_H;
  return (
    <div ref={flaskRef} className="relative w-full max-w-[340px] mx-auto aspect-[2/3]">
      <svg viewBox="0 0 200 300" className="w-full h-full overflow-visible" aria-hidden="true">
        <defs>
          <clipPath id="thynk-flask-body">
            <path d={BODY} />
          </clipPath>
        </defs>

        {/* Liquid layers */}
        <g clipPath="url(#thynk-flask-body)">
          <AnimatePresence>
            {layers.map((n, i) => (
              <motion.rect
                key={n.id + i}
                x="38"
                width="124"
                y={FLOOR - (i + 1) * LAYER_H}
                height={LAYER_H + 2}
                fill={n.color}
                fillOpacity="0.85"
                style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}
                initial={{ scaleY: 0 }}
                animate={{ scaleY: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.3 } }}
                transition={{ duration: 0.9, ease: EASE, delay: 0.35 }}
              />
            ))}
          </AnimatePresence>
          {layers.length > 0 && (
            <motion.line
              x1="38"
              x2="162"
              stroke="#fff"
              strokeWidth="1.5"
              initial={false}
              animate={{ y1: surface, y2: surface }}
              transition={{ duration: 0.9, ease: EASE, delay: 0.35 }}
            />
          )}
        </g>

        {/* Layer names, written on the glass. */}
        {layers.map((n, i) => (
          <motion.text
            key={'t' + n.id + i}
            className="max-sm:hidden"
            x="100"
            y={FLOOR - (i + 0.5) * LAYER_H + 4}
            textAnchor="middle"
            fill="#fff"
            stroke="#000"
            strokeWidth="3"
            strokeOpacity="0.55"
            strokeLinejoin="round"
            style={{ paintOrder: 'stroke', fontFamily: 'Futura, Jost, sans-serif', fontSize: 9, letterSpacing: '0.12em', textTransform: 'uppercase' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 1 }}
          >
            {LAYER[i]} · {n.name}
          </motion.text>
        ))}

        {/* A drop falls from the neck for each pour. */}
        <AnimatePresence>
          {layers.length > 0 && (
            <motion.circle
              key={layers.length}
              cx="100"
              r="4"
              fill={layers[layers.length - 1].color}
              initial={{ cy: 50, opacity: 1 }}
              animate={{ cy: surface + 4, opacity: [1, 1, 0] }}
              transition={{ duration: 0.45, ease: 'easeIn' }}
            />
          )}
        </AnimatePresence>

        {/* The line-drawn flask */}
        <g fill="none" stroke={over ? '#03FFD1' : '#fff'} strokeWidth="2" strokeLinejoin="round" style={{ transition: 'stroke 200ms' }}>
          <motion.path d={BODY} {...draw(0)} />
          <motion.path d="M86 68 L86 46 L114 46 L114 68" {...draw(0.9)} />
          <motion.path d="M76 46 L76 14 Q76 8 82 8 L118 8 Q124 8 124 14 L124 46 Z" {...draw(1.2)} />
        </g>

        {/* Done: a second line in the scent's colour, off register. */}
        {result && layers.length === MAX && (
          <motion.path
            d={BODY}
            fill="none"
            stroke={result.color}
            strokeWidth="2"
            initial={{ pathLength: 0, x: 0, y: 0 }}
            animate={{ pathLength: 1, x: 5, y: -4 }}
            transition={{ duration: 1.2, ease: EASE, delay: 0.6 }}
          />
        )}
      </svg>

    </div>
  );
}

export default function LabScentBuilder() {
  const ref = useRef(null);
  const flaskRef = useRef(null);
  const seen = useInView(ref, { once: true, margin: '0px 0px -20% 0px' });
  const [layers, setLayers] = useState([]);
  const [ghost, setGhost] = useState(null);
  const [over, setOver] = useState(false);
  const drag = useRef(null);

  const result = useMemo(() => describe(layers), [layers]);
  const full = layers.length >= MAX;

  const add = (note) => {
    setLayers((l) => {
      if (l.length >= MAX || l.some((n) => n.id === note.id)) return l;
      const next = [...l, note];
      // On a phone the flask sits under the notes: bring it into view
      // once it's full, so the visitor sees what they made.
      if (next.length === MAX && window.innerWidth < 1024) {
        setTimeout(() => flaskRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 250);
      }
      return next;
    });
  };

  const overFlask = (x, y) => {
    const r = flaskRef.current?.getBoundingClientRect();
    return r && x > r.left - 20 && x < r.right + 20 && y > r.top - 20 && y < r.bottom + 20;
  };

  const onDown = (note) => (e) => {
    if (e.pointerType === 'touch' || e.button !== 0) return;
    drag.current = { note, x0: e.clientX, y0: e.clientY, moved: false };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onMove = (e) => {
    const d = drag.current;
    if (!d) return;
    if (!d.moved && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 6) d.moved = true;
    if (d.moved) {
      setGhost({ note: d.note, x: e.clientX, y: e.clientY });
      setOver(!!overFlask(e.clientX, e.clientY));
    }
  };
  const onUp = (e) => {
    const d = drag.current;
    drag.current = null;
    setGhost(null);
    setOver(false);
    if (d?.moved && overFlask(e.clientX, e.clientY)) add(d.note);
  };
  // A click that was really a drag shouldn't add the note twice.
  const onClick = (note) => (e) => {
    if (e.detail !== 0 && drag.lastMoved) return;
    add(note);
  };

  const brief = result
    ? `/contact/?scent=${encodeURIComponent(result.name)}&notes=${encodeURIComponent(layers.map((n) => n.name).join(', '))}`
    : '/contact/';

  return (
    <section ref={ref} className="relative bg-black px-8 md:px-16 py-24 md:py-40 overflow-hidden" aria-label="Build a scent">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14 md:mb-20">
        <div>
          <p className="w-fit bg-thynkRed text-black px-2.5 py-1 text-[10px] tracking-[0.4em] uppercase font-futura mb-8">
            Play
          </p>
          <h2 className="font-futura font-bold text-white leading-none" style={{ fontSize: 'clamp(2.5rem, 7vw, 9rem)' }}>
            <span className="block">BUILD A</span>
            <span className="block whitespace-nowrap">
              <Scribble kind="underline" delay={0.8} width={3}>SCENT</Scribble>
              <span className="text-thynkRed">.</span>
              <HandNote className="ml-3 align-middle text-[22px] md:text-[32px] rotate-[-5deg]" delay={1.5}>
                <span className="hidden md:inline">drag notes into the flask</span>
                <span className="md:hidden">tap three notes</span>
              </HandNote>
            </span>
          </h2>
        </div>
        <p className="font-futura text-white/60 text-sm leading-relaxed max-w-sm">
          Every fragrance we design starts as a feeling. Pick three notes, base to top, and we&rsquo;ll name it.
        </p>
      </div>

      <div className="grid grid-cols-5 lg:grid-cols-12 gap-x-6 gap-y-10 lg:gap-10 items-start">
        {/* Notes */}
        <div className="col-span-5 lg:col-span-5">
          <p className="font-futura text-[10px] tracking-[0.3em] uppercase text-white/50 mb-5">
            {full ? 'Flask full' : `Note ${layers.length + 1} of ${MAX} · ${LAYER[layers.length].toLowerCase()}`}
          </p>
          <ul className="flex flex-wrap gap-2 md:gap-2.5">
            {NOTES.map((n) => {
              const used = layers.some((l) => l.id === n.id);
              return (
                <li key={n.id}>
                  <button
                    type="button"
                    data-cursor="drag"
                    disabled={used || full}
                    onPointerDown={onDown(n)}
                    onPointerMove={onMove}
                    onPointerUp={(e) => {
                      drag.lastMoved = !!drag.current?.moved;
                      onUp(e);
                    }}
                    onPointerCancel={onUp}
                    onClick={onClick(n)}
                    className="group inline-flex items-center gap-2 md:gap-2.5 pl-2 md:pl-2.5 pr-3 md:pr-4 py-2 md:py-2.5 border border-white/25 text-white font-futura text-xs tracking-[0.15em] uppercase select-none transition-colors duration-200 hover:border-thynkGreen hover:text-thynkGreen disabled:opacity-30 disabled:hover:border-white/25 disabled:hover:text-white focus-visible:outline-none focus-visible:border-thynkGreen"
                    style={{ touchAction: 'manipulation' }}
                  >
                    <span className="w-3 h-3 shrink-0" style={{ background: n.color }} />
                    {n.name}
                    <span className="hidden md:inline text-white/50 text-[10px] tracking-[0.2em] group-hover:text-thynkGreen/70">{n.family}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          {layers.length > 0 && (
            <button
              type="button"
              onClick={() => setLayers([])}
              className="mt-8 font-futura text-xs tracking-[0.25em] uppercase text-white/60 hover:text-thynkGreen transition-colors"
            >
              [ Empty the flask ]
            </button>
          )}
        </div>

        {/* Flask */}
        <div className="col-span-2 lg:col-span-3 relative">
          <Flask layers={layers} result={result} over={over} flaskRef={flaskRef} seen={seen} />
        </div>

        {/* Result */}
        <div className="col-span-3 lg:col-span-4 min-h-[260px]" aria-live="polite">
          <AnimatePresence mode="wait">
            {result ? (
              <motion.div
                key={result.name}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.5, ease: EASE }}
              >
                <p className="font-futura text-[10px] tracking-[0.3em] uppercase text-white/50">We&rsquo;d call it</p>
                <p className="font-futura font-bold text-white uppercase leading-[0.95] mt-3" style={{ fontSize: 'clamp(1.6rem, 3.6vw, 3.75rem)' }}>
                  {result.name}
                  <span className="text-thynkRed">.</span>
                </p>
                <div className="flex items-center gap-3 mt-6">
                  <span className="w-8 h-8 shrink-0" style={{ background: result.color }} />
                  <span className="font-futura text-xs tracking-[0.2em] uppercase text-white/70">{result.color}</span>
                </div>
                <p className="font-futura text-white/80 text-base mt-6">{result.mood}.</p>
                <p className="font-hand text-thynkGreen text-[22px] leading-snug mt-2 -rotate-1">smells like {result.scene}</p>
                <Link
                  href={brief}
                  className="inline-flex items-center mt-8 md:mt-10 px-5 md:px-8 py-4 border border-white/30 text-white font-futura text-xs tracking-[0.25em] uppercase transition-colors duration-300 hover:border-thynkGreen hover:text-thynkGreen"
                >
                  Start a project like this →
                </Link>
              </motion.div>
            ) : (
              <motion.p
                key="empty"
                className="font-hand text-white/50 text-[24px] leading-snug rotate-[-2deg]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                the flask is empty… for now
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* The note being dragged */}
      {ghost && (
        <div
          className="fixed left-0 top-0 z-[500] pointer-events-none inline-flex items-center gap-2.5 pl-2.5 pr-4 py-2.5 border border-thynkGreen bg-black text-thynkGreen font-futura text-xs tracking-[0.15em] uppercase rotate-[-4deg]"
          style={{ transform: `translate3d(${ghost.x - 30}px, ${ghost.y - 18}px, 0) rotate(-4deg)` }}
        >
          <span className="w-3 h-3" style={{ background: ghost.note.color }} />
          {ghost.note.name}
        </div>
      )}
    </section>
  );
}
