// @ts-nocheck
'use client';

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
          src={`${P}/story-sea.jpg`}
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
          <video
            src={video}
            poster={HERO}
            autoPlay
            muted
            loop
            playsInline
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

/* ─────────────────────────── 05 · WEBSITE ─────────────────────────── */

const SERIF = { fontFamily: "'Cormorant Garamond', 'Times New Roman', Georgia, serif" };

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
          alt=""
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
          alt=""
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
            <img key={f} src={`${P}/${f}.jpg`} alt="" className="w-full aspect-square object-cover" />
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
