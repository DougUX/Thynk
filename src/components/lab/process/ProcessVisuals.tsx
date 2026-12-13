// @ts-nocheck
'use client';
import LoopVideo from '../../work/LoopVideo';

import { useRef, useEffect, useState } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { RevealImage, RevealText } from './Reveal';

const P = '/assets/lab/process';
const HERO = '/assets/studio/tidebloom-box-and-flacon.jpg';

// useReducedMotion() is null on the server; only trust it after mount so
// server and client render the same markup first.
function useReducedAfterMount() {
  const reduce = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted && !!reduce;
}

/* ─────────────────────────── 01 · STORY ─────────────────────────── */

const PALETTE = [
  { name: 'Tide black', color: '#05080a' },
  { name: 'Deep teal', color: '#0d4a4c' },
  { name: 'Sea mist', color: '#5fb8b3' },
  { name: 'Copper', color: '#b8673f' },
  { name: 'Gold leaf', color: '#c9a45c' },
];

export function StoryVisual() {
  return (
    <div>
      <RevealText>
        <blockquote
          className="font-futura text-white leading-[1.15] border-l-4 border-thynkRed pl-6 md:pl-8"
          style={{ fontSize: 'clamp(1.5rem, 3vw, 2.75rem)' }}
        >
          “At high tide, in the dark, one flower opens. It smells of salt, wet
          petals and warm copper.”
        </blockquote>
        <p className="mt-4 pl-7 md:pl-9 text-white/50 font-futura text-[10px] tracking-[0.3em] uppercase">
          The brief, written as a story
        </p>
      </RevealText>

      {/* Moodboard */}
      <div className="mt-14 grid grid-cols-2 gap-3 md:gap-5">
        <RevealImage
          src={`${P}/night-tide-poster.jpg`}
          video={`${P}/night-tide.mp4`}
          alt="Mist drifting over a dark sea at night under the stars"
          label="Ref 01 · Night tide"
          className="col-span-2 aspect-[16/9]"
        />
        <RevealImage
          src={`${P}/story-petal.jpg`}
          alt="Deep teal petals covered in water droplets around a copper centre"
          label="Ref 02 · Wet petal"
          className="aspect-[4/5]"
          delay={0.1}
        />
        <RevealImage
          src={`${P}/story-copper.jpg`}
          alt="Hammered copper and gold lotus petals"
          label="Ref 03 · Copper lotus"
          className="aspect-[4/5] md:mt-16"
          delay={0.2}
        />
        <RevealImage
          src={`${P}/story-rock.jpg`}
          alt="Wet black volcanic rock at the shoreline with teal mist"
          label="Ref 04 · Black stone"
          className="col-span-2 md:col-span-1 aspect-[16/9] md:aspect-[4/5] md:-mt-16"
          delay={0.1}
        />
        <RevealText className="col-span-2 md:col-span-1 flex flex-col justify-end" delay={0.2}>
          <p className="text-white/50 font-futura text-[10px] tracking-[0.4em] uppercase mb-4">
            Palette
          </p>
          <ul className="grid grid-cols-5 gap-1.5 md:gap-2">
            {PALETTE.map((c) => (
              <li key={c.name}>
                <span
                  className="block aspect-square border border-white/15"
                  style={{ background: c.color }}
                />
                <span className="block mt-2 text-white/55 font-futura text-[10px] leading-tight tracking-[0.1em] uppercase">
                  {c.name}
                </span>
              </li>
            ))}
          </ul>
        </RevealText>
      </div>
    </div>
  );
}

/* ─────────────────────────── 02 · BOTTLE ─────────────────────────── */

export function BottleVisual() {
  const ref = useRef(null);
  const reduce = useReducedAfterMount();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.75', 'end 0.35'] });
  // The finished render wipes across the sketch as you scroll.
  const split = useTransform(scrollYProgress, [0.1, 0.9], [100, 0], { clamp: true });
  const clip = useTransform(split, (v) => `inset(0% ${v}% 0% 0%)`);
  const line = useTransform(split, (v) => `${100 - v}%`);

  if (reduce) {
    return (
      <div>
        <div className="grid grid-cols-2 gap-3 md:gap-5">
          <RevealImage src={`${P}/bottle-sketch.jpg`} alt="Pencil sketch of the Tidebloom bottle" label="01 · Sketch" className="aspect-[4/5]" />
          <RevealImage src={`${P}/bottle-render.jpg`} alt="Finished Tidebloom bottle render" label="02 · Final form" className="aspect-[4/5]" />
        </div>
        <BottleNotes />
      </div>
    );
  }

  return (
    <div>
      <div
        ref={ref}
        className="relative aspect-[4/5] max-h-[85vh] mx-auto overflow-hidden bg-[#08080a] border border-white/10"
      >
        <img
          src={`${P}/bottle-sketch.jpg`}
          alt="Pencil sketch of the Tidebloom bottle"
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <motion.img
          src={`${P}/bottle-render.jpg`}
          alt="Finished Tidebloom bottle render"
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover"
          style={{ clipPath: clip }}
        />
        <motion.span
          aria-hidden="true"
          className="absolute top-0 bottom-0 w-[2px] bg-thynkRed"
          style={{ left: line }}
        />
        <span className="absolute left-0 bottom-0 bg-black text-white/75 font-futura text-[10px] tracking-[0.3em] uppercase px-3 py-2">
          Final form
        </span>
        <span className="absolute right-0 bottom-0 bg-black text-white/75 font-futura text-[10px] tracking-[0.3em] uppercase px-3 py-2">
          Sketch
        </span>
      </div>
      <p className="mt-4 text-white/50 font-futura text-[10px] tracking-[0.3em] uppercase">
        Keep scrolling: the sketch becomes the bottle
      </p>
      <BottleNotes />
    </div>
  );
}

function BottleNotes() {
  const notes = [
    ['Cap', 'The copper lotus from Ref 03, cast as layered metal petals.'],
    ['Glass', 'Faceted like the black stone, so light breaks on every edge.'],
    ['Juice', 'Deep teal, the colour of the tide at night.'],
  ];
  return (
    <ol className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-px bg-white/10 border border-white/10">
      {notes.map(([k, v], i) => (
        <li key={k} className="bg-black p-6">
          <p className="text-thynkRed font-futura font-bold text-xs tracking-[0.2em] tabular-nums">
            {String(i + 1).padStart(2, '0')}
          </p>
          <p className="mt-3 text-white font-futura text-sm tracking-[0.2em] uppercase">{k}</p>
          <p className="mt-2 text-white/60 font-futura text-sm leading-relaxed">{v}</p>
        </li>
      ))}
    </ol>
  );
}

/* ─────────────────────────── 03 · BOX ─────────────────────────── */

export function BoxVisual() {
  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-5 items-end">
        <RevealImage
          src={`${P}/box-dieline.jpg`}
          alt="Flat dieline of the Tidebloom gift box on a cutting mat"
          label="Flat · Dieline"
          className="md:col-span-7 aspect-[1440/1024]"
        />
        <RevealImage
          src={`${P}/box-final.jpg`}
          alt="The finished Tidebloom gift box with sculpted teal flowers and a gold phoenix"
          label="Folded · Final box"
          className="md:col-span-5 aspect-[4/5]"
          delay={0.15}
        />
      </div>
      <RevealText className="mt-6 flex items-center gap-4 text-white/50 font-futura text-[10px] tracking-[0.4em] uppercase">
        <span>Cut</span>
        <span className="h-px flex-1 bg-white/20" />
        <span>Fold</span>
        <span className="h-px flex-1 bg-white/20" />
        <span>Emboss</span>
        <span className="h-px flex-1 bg-white/20" />
        <span className="text-white">Finish</span>
      </RevealText>
    </div>
  );
}

/* ─────────────────────────── 04 · CONCEPT ─────────────────────────── */

export function ConceptVisual({ video }: { video?: string | null }) {
  const ref = useRef(null);
  const reduce = useReducedAfterMount();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const scale = useTransform(scrollYProgress, [0, 1], [1.12, 1]);

  return (
    <div>
      <div ref={ref} className="relative aspect-[16/9] overflow-hidden bg-[#08080a] border border-white/10">
        {video && !reduce ? (
          <LoopVideo
            src={video}
            poster={HERO}
            label="Tidebloom bottle and gift box film"
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (
          <motion.img
            src={HERO}
            alt="Tidebloom bottle and gift box together on a wet black stone, teal mist over dark water"
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover"
            style={reduce ? undefined : { scale }}
          />
        )}
        <span className="absolute left-0 bottom-0 bg-black text-white/75 font-futura text-[10px] tracking-[0.3em] uppercase px-3 py-2">
          Concept · Bottle + box
        </span>
      </div>
      <dl className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-px bg-white/10 border border-white/10">
        {[
          ['Name', 'Tidebloom'],
          ['Type', 'Eau de Parfum'],
          ['Notes', 'Salt, petal, copper'],
          ['Mood', 'Night tide'],
        ].map(([k, v]) => (
          <div key={k} className="bg-black p-5">
            <dt className="text-white/50 font-futura text-[10px] tracking-[0.4em] uppercase">{k}</dt>
            <dd className="mt-2 text-white font-futura text-sm md:text-base">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

const SERIF = { fontFamily: "'Cormorant Garamond', 'Times New Roman', Georgia, serif" };

/* ─────────────────────── 05 · BRAND LIBRARY ─────────────────────── */

/* The Tidebloom lotus mark, the same drawing that is foil-stamped on the
   blotters. */
function LotusMark({ className = '', color = '#c9a45c' }) {
  return (
    <svg viewBox="14 66 32 30" className={className} aria-hidden="true">
      <path
        fill={color}
        d="M30 70 C25 78 25 86 30 92 C35 86 35 78 30 70 Z M30 92 C22 90 17 84 16 78 C22 79 27 84 30 92 Z M30 92 C38 90 43 84 44 78 C38 79 33 84 30 92 Z"
      />
    </svg>
  );
}

const BRAND_COLOURS = [
  { name: 'Tide black', token: 'tide-black', hex: '#05080A', color: '#05080a', use: 'Backgrounds', flex: 4 },
  { name: 'Deep teal', token: 'deep-teal', hex: '#0D4A4C', color: '#0d4a4c', use: 'Surfaces, card', flex: 3 },
  { name: 'Sea mist', token: 'sea-mist', hex: '#5FB8B3', color: '#5fb8b3', use: 'Highlights', flex: 1.5 },
  { name: 'Copper', token: 'copper', hex: '#B8673F', color: '#b8673f', use: 'Warm accents', flex: 1 },
  { name: 'Gold leaf', token: 'gold-leaf', hex: '#C9A45C', color: '#c9a45c', use: 'Logo, actions', flex: 1.5 },
];

function LibraryLabel({ n, children }) {
  return (
    <p className="flex items-center gap-3 text-white/50 font-futura text-[10px] tracking-[0.4em] uppercase mb-4">
      <span className="text-thynkRed font-bold tracking-[0.2em] tabular-nums">{n}</span>
      {children}
      <span className="h-px flex-1 bg-white/15" />
    </p>
  );
}

export function BrandVisual() {
  return (
    <div>
      <p className="sr-only">
        The Tidebloom brand library: logo, colour tokens, typography and the interface components the website is built from.
      </p>

      {/* Logo */}
      <RevealText>
        <LibraryLabel n="A">Logo</LibraryLabel>
      </RevealText>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-5">
        <RevealText className="col-span-2 relative aspect-[16/9] bg-[#05080a] border border-white/10 flex flex-col items-center justify-center">
          {/* Clear-space guide: the lotus height on every side */}
          <div className="relative flex flex-col items-center px-[8%] py-[6%] border border-dashed border-thynkGreen/40">
            <LotusMark className="w-10 md:w-14" />
            <span
              className="mt-3 md:mt-4 text-white"
              style={{ ...SERIF, letterSpacing: '0.35em', fontSize: 'clamp(1.1rem, 2.6vw, 2.25rem)' }}
            >
              TIDEBLOOM
            </span>
          </div>
          <span className="absolute left-0 bottom-0 bg-black text-white/75 font-futura text-[10px] tracking-[0.3em] uppercase px-3 py-2">
            Primary · Clear space
          </span>
        </RevealText>
        <RevealText delay={0.1} className="relative aspect-square md:aspect-auto bg-[#0d4a4c] border border-white/10 flex items-center justify-center">
          <span className="text-[#c9a45c]" style={{ ...SERIF, letterSpacing: '0.35em', fontSize: 'clamp(0.85rem, 1.3vw, 1.1rem)' }}>
            TIDEBLOOM
          </span>
          <span className="absolute left-0 bottom-0 bg-black text-white/75 font-futura text-[10px] tracking-[0.3em] uppercase px-3 py-2">
            On teal
          </span>
        </RevealText>
        <RevealText delay={0.15} className="relative aspect-square md:hidden bg-[#c9a45c] border border-white/10 flex items-center justify-center">
          <LotusMark className="w-12" color="#05080a" />
          <span className="absolute left-0 bottom-0 bg-black text-white/75 font-futura text-[10px] tracking-[0.3em] uppercase px-3 py-2">
            Mark
          </span>
        </RevealText>
      </div>

      {/* Colour */}
      <RevealText className="mt-14">
        <LibraryLabel n="B">Colour tokens</LibraryLabel>
        <div className="flex h-20 md:h-28 border border-white/10">
          {BRAND_COLOURS.map((c) => (
            <span key={c.token} className="block h-full" style={{ background: c.color, flex: c.flex }} />
          ))}
        </div>
        <ul className="mt-px grid grid-cols-2 md:grid-cols-5 gap-px bg-white/10 border border-white/10">
          {BRAND_COLOURS.map((c) => (
            <li key={c.token} className="bg-black p-4">
              <span className="flex items-center gap-2">
                <span className="block w-3 h-3 border border-white/20" style={{ background: c.color }} />
                <span className="text-white font-futura text-xs tracking-[0.15em] uppercase">{c.name}</span>
              </span>
              <span className="block mt-2 text-white/60 font-mono text-[10px]">--{c.token}</span>
              <span className="block text-white/50 font-mono text-[10px]">{c.hex}</span>
              <span className="block mt-2 text-white/50 font-futura text-[10px] tracking-[0.2em] uppercase">{c.use}</span>
            </li>
          ))}
        </ul>
      </RevealText>

      {/* Type */}
      <RevealText className="mt-14">
        <LibraryLabel n="C">Typography</LibraryLabel>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-white/10 border border-white/10">
          <div className="bg-[#05080a] p-6 md:p-8">
            <p className="text-white/50 font-futura text-[10px] tracking-[0.3em] uppercase">Display · Serif</p>
            <p className="mt-4 text-white leading-none" style={{ ...SERIF, fontSize: 'clamp(4rem, 8vw, 7rem)' }}>Aa</p>
            <p className="mt-4 text-white/80 leading-tight" style={{ ...SERIF, fontSize: '1.5rem' }}>
              A flower that opens at high tide.
            </p>
          </div>
          <div className="bg-[#05080a] p-6 md:p-8">
            <p className="text-white/50 font-futura text-[10px] tracking-[0.3em] uppercase">Text · Sans</p>
            <p className="mt-4 text-white font-futura leading-none" style={{ fontSize: 'clamp(4rem, 8vw, 7rem)' }}>Aa</p>
            <ul className="mt-4 space-y-2 font-futura text-white/70">
              <li className="flex items-baseline justify-between gap-4 border-b border-white/10 pb-2">
                <span className="text-[#c9a45c] text-[10px] tracking-[0.4em] uppercase">Label</span>
                <span className="text-white/50 font-mono text-[10px]">11 / caps / 0.4em</span>
              </li>
              <li className="flex items-baseline justify-between gap-4 border-b border-white/10 pb-2">
                <span className="text-sm">Body copy</span>
                <span className="text-white/50 font-mono text-[10px]">16 / 1.6</span>
              </li>
              <li className="flex items-baseline justify-between gap-4">
                <span className="text-xs tracking-[0.3em] uppercase">Button</span>
                <span className="text-white/50 font-mono text-[10px]">12 / caps / 0.3em</span>
              </li>
            </ul>
          </div>
        </div>
      </RevealText>

      {/* Components */}
      <RevealText className="mt-14">
        <LibraryLabel n="D">Components</LibraryLabel>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-px bg-white/10 border border-white/10">
          <div className="md:col-span-3 bg-[#05080a] p-6 md:p-8 flex flex-col gap-8">
            {/* Nav */}
            <div>
              <p className="text-white/50 font-futura text-[10px] tracking-[0.3em] uppercase mb-3">Navigation</p>
              <div className="flex items-center justify-between border-y border-white/10 py-3">
                <span className="text-white" style={{ ...SERIF, letterSpacing: '0.35em', fontSize: '0.95rem' }}>TIDEBLOOM</span>
                <span className="hidden sm:flex gap-5 text-white/70 font-futura text-[10px] tracking-[0.25em] uppercase">
                  <span>Story</span>
                  <span>Fragrance</span>
                  <span>Boutique</span>
                </span>
              </div>
            </div>
            {/* Buttons */}
            <div>
              <p className="text-white/50 font-futura text-[10px] tracking-[0.3em] uppercase mb-3">Buttons</p>
              <div className="flex flex-wrap gap-3">
                <span className="inline-block bg-[#c9a45c] text-black font-futura text-[10px] tracking-[0.3em] uppercase px-5 py-3">
                  Add to bag
                </span>
                <span className="inline-block border border-[#c9a45c] text-[#c9a45c] font-futura text-[10px] tracking-[0.3em] uppercase px-5 py-3">
                  Discover
                </span>
                <span className="inline-block border border-white/20 text-white/60 font-futura text-[10px] tracking-[0.3em] uppercase px-5 py-3">
                  Sold out
                </span>
              </div>
            </div>
            {/* Notes chips */}
            <div>
              <p className="text-white/50 font-futura text-[10px] tracking-[0.3em] uppercase mb-3">Notes</p>
              <div className="flex flex-wrap gap-2">
                {['Salt', 'Petal', 'Copper'].map((n) => (
                  <span key={n} className="border border-[#5fb8b3]/50 text-[#5fb8b3] font-futura text-[10px] tracking-[0.3em] uppercase px-3 py-1.5">
                    {n}
                  </span>
                ))}
              </div>
            </div>
          </div>
          {/* Product card */}
          <div className="md:col-span-2 bg-[#05080a] p-6 md:p-8">
            <p className="text-white/50 font-futura text-[10px] tracking-[0.3em] uppercase mb-3">Product card</p>
            <div className="max-w-[260px] md:max-w-none bg-[#0d4a4c]/40 border border-white/10">
              <img src={`${P}/bottle-render.jpg`} alt="Tidebloom bottle render on the product card" loading="lazy" className="w-full aspect-[4/5] object-cover" />
              <div className="p-4">
                <p className="text-[#c9a45c] font-futura text-[10px] tracking-[0.4em] uppercase">Eau de Parfum</p>
                <p className="mt-1 text-white" style={{ ...SERIF, fontSize: '1.4rem' }}>Tidebloom</p>
                <p className="mt-1 text-white/60 font-futura text-xs">100 ml</p>
              </div>
            </div>
          </div>
        </div>
      </RevealText>

      <RevealText className="mt-12 grid grid-cols-3 gap-px bg-white/10 border border-white/10">
        {[
          ['Identity', 'Logo, colour, type'],
          ['Library', 'Tokens + components'],
          ['Handover', 'One source for every team'],
        ].map(([k, v]) => (
          <div key={k} className="bg-black p-4 sm:p-5">
            <p className="text-white/50 font-futura text-[10px] tracking-[0.2em] sm:tracking-[0.4em] uppercase">{k}</p>
            <p className="mt-2 text-white font-futura text-sm">{v}</p>
          </div>
        ))}
      </RevealText>
    </div>
  );
}

/* ─────────────────────────── 06 · WEBSITE ─────────────────────────── */

/*
  A small, real Tidebloom website built in HTML (no screenshot), sized in
  container units so it scales with its frame. The page inside the browser
  scrolls as you scroll past it.
*/
function MiniSite({ phone = false }) {
  return (
    <div className="bg-[#05080a] text-white" style={{ fontSize: phone ? '3.4cqw' : '1cqw' }}>
      {/* Nav */}
      <div className="flex items-center justify-between px-[4em] py-[1.6em] border-b border-white/10">
        <span style={{ ...SERIF, letterSpacing: '0.35em', fontSize: phone ? '1.3em' : '1.5em' }}>TIDEBLOOM</span>
        {phone ? (
          <span className="flex flex-col gap-[0.35em]" aria-hidden="true">
            <span className="block w-[1.6em] h-[0.12em] bg-white/80" />
            <span className="block w-[1.6em] h-[0.12em] bg-white/80" />
          </span>
        ) : (
          <span className="flex gap-[3em] text-white/70 uppercase" style={{ fontSize: '0.85em', letterSpacing: '0.25em' }}>
            <span>Story</span>
            <span>Fragrance</span>
            <span>Boutique</span>
          </span>
        )}
      </div>

      {/* Hero */}
      <div className={`relative ${phone ? 'aspect-[3/4]' : 'aspect-[16/8]'}`}>
        <img
          src={phone ? `${P}/bottle-render.jpg` : HERO}
          alt={phone ? "Tidebloom bottle render" : "Tidebloom bottle and gift box on a wet black stone"}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/30 to-transparent" />
        <div className={`absolute ${phone ? 'left-[4em] right-[4em] bottom-[3em]' : 'left-[4em] top-1/2 -translate-y-1/2 w-[38%]'}`}>
          <p className="text-[#c9a45c] uppercase" style={{ fontSize: '0.8em', letterSpacing: '0.4em' }}>
            Eau de Parfum
          </p>
          <p className="mt-[0.6em] leading-[1.05]" style={{ ...SERIF, fontSize: phone ? '2.4em' : '3.6em' }}>
            A flower that opens at high tide.
          </p>
          <span
            className="inline-block mt-[1.6em] border border-[#c9a45c] text-[#c9a45c] uppercase px-[1.8em] py-[0.9em]"
            style={{ fontSize: '0.8em', letterSpacing: '0.3em' }}
          >
            Discover
          </span>
        </div>
      </div>

      {/* Product */}
      <div className={`grid ${phone ? 'grid-cols-1' : 'grid-cols-2'} gap-[3em] px-[4em] py-[5em] items-center`}>
        <img
          src={phone ? `${P}/box-final.jpg` : `${P}/bottle-render.jpg`}
          alt={phone ? "Tidebloom gift box" : "Tidebloom bottle render"}
          className="w-full aspect-[4/5] object-cover"
        />
        <div>
          <p className="text-white/50 uppercase" style={{ fontSize: '0.8em', letterSpacing: '0.4em' }}>
            The fragrance
          </p>
          <p className="mt-[0.6em]" style={{ ...SERIF, fontSize: '2.6em' }}>Tidebloom</p>
          <p className="mt-[1em] text-white/60 leading-relaxed" style={{ fontSize: '1.05em' }}>
            Sea mist, wet petals and warm copper. Crystal flacon with a cast lotus cap.
          </p>
          <span
            className="inline-block mt-[2em] bg-[#c9a45c] text-black uppercase px-[1.8em] py-[0.9em]"
            style={{ fontSize: '0.8em', letterSpacing: '0.3em' }}
          >
            Add to bag · 100 ml
          </span>
        </div>
      </div>

      {/* Story strip */}
      <div className="px-[4em] pb-[5em]">
        <p className="text-white/50 uppercase mb-[1.5em]" style={{ fontSize: '0.8em', letterSpacing: '0.4em' }}>
          The story
        </p>
        <div className={`grid ${phone ? 'grid-cols-2' : 'grid-cols-4'} gap-[1em]`}>
          {['story-sea', 'story-petal', 'story-copper', 'story-rock'].map((f) => (
            <img key={f} src={`${P}/${f}.jpg`} alt={`Tidebloom story image: ${f.replace("story-", "")}`} className="w-full aspect-square object-cover" />
          ))}
        </div>
      </div>
    </div>
  );
}

export function WebsiteVisual() {
  const ref = useRef(null);
  const reduce = useReducedAfterMount();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.8', 'end 0.2'] });
  // Scroll each mini site exactly to its own end, measured on resize.
  const deskFrame = useRef(null);
  const deskPage = useRef(null);
  const mobFrame = useRef(null);
  const mobPage = useRef(null);
  const [max, setMax] = useState({ d: 0, m: 0 });
  useEffect(() => {
    const measure = () =>
      setMax({
        d: Math.max(0, (deskPage.current?.offsetHeight || 0) - (deskFrame.current?.offsetHeight || 0)),
        m: Math.max(0, (mobPage.current?.offsetHeight || 0) - (mobFrame.current?.offsetHeight || 0)),
      });
    measure();
    const ro = new ResizeObserver(measure);
    [deskFrame, deskPage, mobFrame, mobPage].forEach((r) => r.current && ro.observe(r.current));
    return () => ro.disconnect();
  }, []);
  const desk = useTransform(scrollYProgress, [0.15, 0.85], [0, -max.d], { clamp: true });
  const mob = useTransform(scrollYProgress, [0.2, 0.9], [0, -max.m], { clamp: true });

  return (
    <div ref={ref}>
      <p className="sr-only">The Tidebloom website shown in a desktop browser and on a phone.</p>
      <div className="relative md:pr-[14%] md:pb-[10%]">
        {/* Browser */}
        <RevealText>
          <div className="border border-white/20 bg-[#111] shadow-[0_40px_80px_rgba(0,0,0,0.6)]">
            <div className="flex items-center gap-2 px-3 py-2.5 border-b border-white/10" aria-hidden="true">
              <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
              <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
              <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
              <span className="ml-3 flex-1 max-w-xs bg-black/60 text-white/50 font-futura text-[10px] tracking-[0.15em] px-3 py-1">
                tidebloom.com
              </span>
            </div>
            <div ref={deskFrame} className="relative aspect-[16/10] overflow-hidden" style={{ containerType: 'inline-size' }}>
              <motion.div ref={deskPage} style={reduce ? undefined : { y: desk }} aria-hidden="true">
                <MiniSite />
              </motion.div>
            </div>
          </div>
        </RevealText>

        {/* Phone */}
        <RevealText
          delay={0.2}
          className="relative mt-10 mx-auto w-[58%] max-w-[260px] md:mt-0 md:absolute md:right-0 md:bottom-0 md:w-[26%] md:max-w-none"
        >
          <div className="rounded-[28px] border-[6px] border-[#1c1c1c] bg-black p-0 shadow-[0_30px_60px_rgba(0,0,0,0.7)] overflow-hidden">
            <div ref={mobFrame} className="relative aspect-[9/19] overflow-hidden" style={{ containerType: 'inline-size' }}>
              <motion.div ref={mobPage} style={reduce ? undefined : { y: mob }} aria-hidden="true">
                <MiniSite phone />
              </motion.div>
            </div>
          </div>
        </RevealText>
      </div>

      <RevealText className="mt-12 grid grid-cols-3 gap-px bg-white/10 border border-white/10">
        {[
          ['Design', 'Story-led layout'],
          ['Build', 'Desktop + phone'],
          ['Launch', 'Brand goes live'],
        ].map(([k, v]) => (
          <div key={k} className="bg-black p-5">
            <p className="text-white/50 font-futura text-[10px] tracking-[0.4em] uppercase">{k}</p>
            <p className="mt-2 text-white font-futura text-sm">{v}</p>
          </div>
        ))}
      </RevealText>
    </div>
  );
}

/* ─────────────────── 07 · EXHIBITION / 08 · RETAIL ─────────────────── */

export function SpaceVisual({
  wide,
  detail,
  specs,
  extra,
}: {
  wide: { src: string; alt: string; label: string };
  detail: { src: string; alt: string; label: string };
  specs: [string, string][];
  extra?: React.ReactNode;
}) {
  return (
    <div>
      <RevealImage src={wide.src} alt={wide.alt} label={wide.label} className="aspect-[16/9]" />
      <div className="mt-3 md:mt-5 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-5">
        <RevealImage
          src={detail.src}
          alt={detail.alt}
          label={detail.label}
          className="md:col-span-5 aspect-[4/5]"
          delay={0.1}
        />
        <RevealText className="md:col-span-7 flex flex-col justify-end" delay={0.15}>
          <ol className="list-none m-0 p-0 grid grid-cols-1 gap-px bg-white/10 border border-white/10">
            {specs.map(([k, v], i) => (
              <li key={k} className="bg-black p-5 md:p-6 flex gap-5">
                <span aria-hidden="true" className="text-thynkRed font-futura font-bold text-xs tracking-[0.2em] tabular-nums pt-0.5">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div>
                  <p className="text-white font-futura text-sm tracking-[0.2em] uppercase">{k}</p>
                  <p className="mt-2 text-white/60 font-futura text-sm leading-relaxed">{v}</p>
                </div>
              </li>
            ))}
          </ol>
        </RevealText>
      </div>
      {extra}
    </div>
  );
}

/* ─────────────────────────── 08 · CAMPAIGN ─────────────────────────── */

/* A banner ad built in HTML, sized in container units so the type scales
   with the frame. `layout` picks how image and copy share the space. */
function AdUnit({ size, ratio, layout, img, className = '' }) {
  const row = layout === 'row';
  return (
    <figure className={className}>
      <div
        className={`relative overflow-hidden bg-[#05080a] border border-white/15 ${row ? 'flex' : 'flex flex-col'}`}
        style={{ aspectRatio: ratio, containerType: 'size' }}
        aria-hidden="true"
      >
        <img
          src={img}
          alt=""
          loading="lazy"
          className={row ? 'h-full aspect-square object-cover' : 'w-full flex-1 min-h-0 object-cover'}
        />
        <div
          className={`flex ${row ? 'flex-1 items-center justify-between px-[3cqw]' : 'flex-col items-start px-[7cqw] py-[5cqh] gap-[2.5cqh]'}`}
        >
          <div>
            <p
              className="text-[#d2b06c]"
              style={{ ...SERIF, letterSpacing: '0.3em', fontSize: row ? '26cqh' : 'min(9cqw, 4.5cqh)' }}
            >
              TIDEBLOOM
            </p>
            <p
              className="text-white/80"
              style={{ ...SERIF, fontSize: row ? '17cqh' : 'min(6.5cqw, 3.2cqh)' }}
            >
              A flower that opens at high tide.
            </p>
          </div>
          <span
            className="border border-[#c9a45c] text-[#c9a45c] uppercase"
            style={{
              fontSize: row ? '12cqh' : 'min(4cqw, 2cqh)',
              letterSpacing: '0.25em',
              padding: row ? '6cqh 2cqw' : 'min(2.5cqw,1.2cqh) min(5cqw,2.5cqh)',
            }}
          >
            Discover
          </span>
        </div>
      </div>
      <figcaption className="mt-2 text-white/50 font-futura text-[10px] tracking-[0.3em] uppercase">
        {size}
      </figcaption>
    </figure>
  );
}

export function CampaignVisual() {
  return (
    <div>
      <RevealImage
        src={`${P}/campaign-hoarding.jpg`}
        alt="A Tidebloom billboard on a wet London street at night"
        label="Out of home · 48-sheet hoarding"
        className="aspect-[1440/816]"
      />

      <RevealText className="mt-10" delay={0.05}>
        <p className="text-white/50 font-futura text-[10px] tracking-[0.4em] uppercase mb-4">
          Digital banners · one campaign, every size
        </p>
        <p className="sr-only">
          Tidebloom banner ads in leaderboard, MPU, skyscraper and print sizes.
        </p>
        <AdUnit size="Leaderboard · 728 × 90" ratio="728 / 90" layout="row" img={`${P}/bottle-render.jpg`} />
        <div className="mt-5 grid grid-cols-12 gap-3 md:gap-5 items-start">
          <AdUnit
            size="Skyscraper · 160 × 600"
            ratio="160 / 600"
            layout="col"
            img={`${P}/bottle-render.jpg`}
            className="col-span-4 md:col-span-3"
          />
          <AdUnit
            size="MPU · 300 × 250"
            ratio="300 / 250"
            layout="col"
            img={`${P}/story-petal.jpg`}
            className="col-span-8 md:col-span-4"
          />
          <AdUnit
            size="Print · A4 magazine page"
            ratio="210 / 297"
            layout="col"
            img={`${P}/box-final.jpg`}
            className="col-span-12 md:col-span-5"
          />
        </div>
      </RevealText>
    </div>
  );
}

/* ─────────────────────────── 09 · LAUNCH ─────────────────────────── */

export function LaunchVisual() {
  const grid = ['story-sea', 'bottle-render', 'story-petal', 'box-final', 'story-copper', 'story-rock'];
  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-5 items-start">
        {/* Social grid on a phone */}
        <RevealText className="md:col-span-5">
          <div className="mx-auto w-[70%] md:w-full max-w-[320px] rounded-[28px] border-[6px] border-[#1c1c1c] bg-black overflow-hidden shadow-[0_30px_60px_rgba(0,0,0,0.7)]">
            <div className="relative aspect-[9/19] overflow-hidden bg-[#05080a]" style={{ containerType: 'inline-size' }} aria-hidden="true">
              <div style={{ fontSize: '3.4cqw' }} className="text-white">
                <div className="flex items-center gap-[1em] px-[1.2em] pt-[2.4em] pb-[1em]">
                  <img src={`${P}/story-petal.jpg`} alt="" className="w-[4.2em] h-[4.2em] rounded-full object-cover border border-[#c9a45c]" />
                  <div>
                    <p style={{ ...SERIF, letterSpacing: '0.25em', fontSize: '1.25em' }}>TIDEBLOOM</p>
                    <p className="text-white/50" style={{ fontSize: '0.85em' }}>Eau de Parfum · Launching now</p>
                  </div>
                </div>
                <img src={`${P}/tidebloom-film-poster.jpg`} alt="" className="w-full aspect-[4/5] object-cover" />
                <div className="px-[1.2em] py-[0.9em]">
                  <div className="flex gap-[1em] text-white/80" style={{ fontSize: '1.3em' }}>
                    <span>♡</span><span>◯</span><span>↗</span>
                  </div>
                  <p className="mt-[0.6em] text-white/80 leading-snug" style={{ fontSize: '0.95em' }}>
                    At high tide, in the dark, one flower opens. Tidebloom, out now.
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-[2px]">
                  {grid.map((f) => (
                    <img key={f} src={`${P}/${f}.jpg`} alt="" className="w-full aspect-square object-cover" />
                  ))}
                </div>
              </div>
            </div>
          </div>
          <p className="mt-3 text-center md:text-left text-white/50 font-futura text-[10px] tracking-[0.3em] uppercase">
            Social · Launch grid
          </p>
          <p className="sr-only">A social media grid of Tidebloom launch posts on a phone.</p>
        </RevealText>

        <RevealImage
          src={`${P}/launch-discovery.jpg`}
          alt="A teal Tidebloom discovery box holding five sample vials with copper lotus caps"
          label="Sampling · Discovery set"
          className="md:col-span-7 aspect-[4/5]"
          delay={0.1}
        />
      </div>

      <RevealText className="mt-12">
        <ol className="grid grid-cols-1 md:grid-cols-3 gap-px bg-white/10 border border-white/10">
          {[
            ['Tease', 'Mist, petals and stone on social, no bottle yet.'],
            ['Reveal', 'The film, the hoardings and the site go live on one day.'],
            ['Sample', 'Discovery sets and counter testers put the scent in hand.'],
          ].map(([k, v], i) => (
            <li key={k} className="bg-black p-6">
              <p className="text-thynkRed font-futura font-bold text-xs tracking-[0.2em] tabular-nums">
                {String(i + 1).padStart(2, '0')}
              </p>
              <p className="mt-3 text-white font-futura text-sm tracking-[0.2em] uppercase">{k}</p>
              <p className="mt-2 text-white/60 font-futura text-sm leading-relaxed">{v}</p>
            </li>
          ))}
        </ol>
      </RevealText>
    </div>
  );
}

/* Scent blotters: the printed strip artwork, front and back, drawn in SVG
   so the wordmark stays crisp. */
export function Blotters() {
  const strips = [
    { side: 'Front', back: false },
    { side: 'Back', back: true },
    { side: 'Front', back: false },
  ];
  return (
    <RevealText className="mt-10">
      <p className="text-white/50 font-futura text-[10px] tracking-[0.4em] uppercase mb-4">
        Blotters · scent strips, foil on deep teal card
      </p>
      <div className="flex items-end gap-4 md:gap-6 border border-white/10 bg-[#05080a] px-6 md:px-10 pt-10 pb-6 overflow-hidden">
        {strips.map((s, i) => (
          <figure key={i} className="flex-1 max-w-[80px]" style={{ transform: `rotate(${(i - 1) * 3}deg)` }}>
            <svg viewBox="0 0 60 300" className="w-full h-auto" role="img" aria-label={`Tidebloom blotter, ${s.side.toLowerCase()}`}>
              <path d="M0 40 L30 0 L60 40 V300 H0 Z" fill="#0d4a4c" />
              <path d="M4 42 L30 7 L56 42 V296 H4 Z" fill="none" stroke="#c9a45c" strokeWidth="0.6" />
              {s.back ? (
                <g fill="#c9a45c" fontFamily="'Times New Roman', Georgia, serif" textAnchor="middle">
                  <text x="30" y="120" fontSize="6" letterSpacing="1.5">SALT</text>
                  <text x="30" y="140" fontSize="6" letterSpacing="1.5">PETAL</text>
                  <text x="30" y="160" fontSize="6" letterSpacing="1.5">COPPER</text>
                  <line x1="22" y1="180" x2="38" y2="180" stroke="#c9a45c" strokeWidth="0.5" />
                  <text x="30" y="280" fontSize="4.5" letterSpacing="1.2">EAU DE PARFUM</text>
                </g>
              ) : (
                <g fill="#c9a45c">
                  {/* lotus mark */}
                  <path d="M30 70 C25 78 25 86 30 92 C35 86 35 78 30 70 Z M30 92 C22 90 17 84 16 78 C22 79 27 84 30 92 Z M30 92 C38 90 43 84 44 78 C38 79 33 84 30 92 Z" />
                  <text
                    x="30" y="200" fontSize="13" letterSpacing="4" textAnchor="middle"
                    fontFamily="'Times New Roman', Georgia, serif"
                    transform="rotate(-90 30 200)"
                  >
                    TIDEBLOOM
                  </text>
                </g>
              )}
            </svg>
            <figcaption className="mt-3 text-center text-white/50 font-futura text-[10px] tracking-[0.2em] uppercase">
              {s.side}
            </figcaption>
          </figure>
        ))}
        <div className="hidden md:flex flex-[2] self-stretch flex-col justify-center pl-4 text-white/60 font-futura text-sm leading-relaxed">
          <p className="text-white text-xs tracking-[0.25em] uppercase mb-3">Why blotters</p>
          <p>The first thing a customer holds. The strip carries the wordmark and the three notes, so the story leaves the counter with them.</p>
        </div>
      </div>
    </RevealText>
  );
}
