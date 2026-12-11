// @ts-nocheck
'use client';

/*
  ScentNotes — the scent, as we imagined it.
  ─────────────────────────────────────────
  Top, heart and base notes laid out like the scent unfolds on skin. Each
  row writes itself in as it scrolls into view, with a line in the scent's
  colour that turns into a moving wave while that layer is "playing".

  Sound is off until the visitor taps [ Sound ]. Then a soft generated
  soundtrack (src/lib/scentSound.ts) plays in the scent's key: the top notes
  are high glassy bells, the heart a warm chord, the base a low drone, and
  each fades up as its row comes into view. Like a real perfume, the top
  fades as you move on, the heart lingers and the base stays longest.
  Leaving the section fades it all out; coming back brings it in again.
*/

import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useScroll, useTransform } from 'framer-motion';
import { createScentSound } from '../../lib/scentSound';

const EASE = [0.22, 1, 0.36, 1];

const ROWS = [
  { key: 'top', n: '01', title: 'Top notes', when: 'The first few minutes', rest: 0.12 },
  { key: 'heart', n: '02', title: 'Heart notes', when: 'The next few hours', rest: 0.3 },
  { key: 'base', n: '03', title: 'Base notes', when: 'What stays on the skin', rest: 0.55 },
];

// One wave period is 100 units; the path is two periods so it can loop.
const WAVE = (() => {
  let d = 'M0 12';
  for (let x = 0; x < 200; x += 25) {
    const up = (x / 25) % 2 === 0;
    d += ` Q ${x + 12.5} ${up ? 0 : 24} ${x + 25} 12`;
  }
  return d;
})();

function NoteRow({ row, notes, color, index, playing, onView }) {
  const ref = useRef(null);
  const inView = useInView(ref, { margin: '-30% 0px -30% 0px' });
  const seen = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });
  useEffect(() => onView(row.key, inView), [inView]);
  const live = playing && inView;

  return (
    <div ref={ref} className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 py-10 md:py-14 border-t border-white/10">
      <div className="md:col-span-4 flex md:flex-col gap-4 md:gap-3 items-baseline md:items-start">
        <span className="w-fit bg-thynkRed text-black font-futura font-bold text-[10px] tracking-[0.4em] uppercase px-2.5 py-1 tabular-nums">
          {row.n}
        </span>
        <p className="font-futura text-xs tracking-[0.3em] uppercase text-white whitespace-nowrap">{row.title}</p>
        <p className="font-hand text-white/60 text-[20px] leading-none -rotate-1">{row.when}</p>
      </div>

      <div className="md:col-span-8">
        <motion.p
          className="font-futura font-bold text-white leading-[0.95] tracking-tight uppercase"
          style={{ fontSize: 'clamp(2rem, 5.2vw, 5.5rem)' }}
          initial={{ clipPath: 'inset(-10% 100% -10% 0%)' }}
          animate={seen ? { clipPath: 'inset(-10% 0% -10% 0%)' } : {}}
          transition={{ duration: 1.1, ease: [0.45, 0, 0.25, 1], delay: 0.1 + index * 0.05 }}
        >
          {notes.map((n, i) => (
            <span key={n} className="block">
              {n}
              {i === notes.length - 1 && <span className="text-thynkRed">.</span>}
            </span>
          ))}
        </motion.p>

        {/* The line: drawn in, then a wave while this layer plays. */}
        <motion.div
          className="mt-8 h-6 overflow-hidden origin-left"
          initial={{ scaleX: 0 }}
          animate={seen ? { scaleX: 1 } : {}}
          transition={{ duration: 1.2, ease: EASE, delay: 0.35 }}
          aria-hidden="true"
        >
          <div className="h-full transition-transform duration-700" style={{ transform: `scaleY(${live ? 1 : 0.06})` }}>
            <div
              className="h-full w-[200%] flex"
              style={{
                animation: `thynk-wave ${2.4 + index * 1.2}s linear infinite`,
                animationPlayState: live ? 'running' : 'paused',
              }}
            >
              {[0, 1].map((k) => (
                <svg key={k} viewBox="0 0 200 24" preserveAspectRatio="none" className="h-full w-1/2 shrink-0">
                  <path d={WAVE} fill="none" stroke={color} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
                </svg>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default function ScentNotes({ scent, name }) {
  const ref = useRef(null);
  const sound = useRef(null);
  const views = useRef({ top: false, heart: false, base: false });
  const reached = useRef({ top: false, heart: false, base: false });
  const [on, setOn] = useState(false);
  const inSection = useInView(ref, { margin: '-15% 0px -15% 0px' });

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const glowY = useTransform(scrollYProgress, [0, 1], ['-20%', '40%']);
  const glowScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.7, 1.1, 0.8]);

  const mixLayers = () => {
    const s = sound.current;
    if (!s) return;
    ROWS.forEach((r) => {
      const v = views.current[r.key] ? 1 : reached.current[r.key] ? r.rest : 0;
      s.setLayer(r.key, v);
    });
    // Before any row is in view, a quiet bed so the tap is answered.
    if (!ROWS.some((r) => reached.current[r.key])) s.setLayer('base', 0.4);
  };

  const onView = (key, v) => {
    views.current[key] = v;
    if (v) reached.current[key] = true;
    mixLayers();
  };

  useEffect(() => {
    const s = sound.current;
    if (!s || !on) return;
    if (inSection) s.start();
    else s.stop();
  }, [inSection, on]);

  useEffect(() => () => sound.current?.dispose(), []);

  const toggle = async () => {
    if (on) {
      sound.current?.stop();
      setOn(false);
      return;
    }
    if (!sound.current) sound.current = createScentSound(scent.root, scent.minor);
    if (!sound.current) return;
    mixLayers();
    await sound.current.start();
    setOn(true);
  };

  return (
    <section ref={ref} className="relative overflow-hidden px-8 md:px-16 py-24 md:py-36" aria-label={`${name} scent notes`}>
      {/* A soft glow in the scent's colour drifting behind the notes. */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-20vw] top-0 w-[80vw] h-[80vw] max-w-[1100px] max-h-[1100px] rounded-full"
        style={{
          y: glowY,
          scale: glowScale,
          background: `radial-gradient(closest-side, ${scent.color}40, ${scent.color}12 55%, transparent 75%)`,
        }}
      />

      <div className="relative">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-14 md:mb-20">
          <div>
            <p className="w-fit bg-thynkRed text-black px-2.5 py-1 text-[10px] tracking-[0.4em] uppercase font-futura mb-6">
              The scent
            </p>
            <h2 className="font-futura font-bold text-white leading-tight" style={{ fontSize: 'clamp(2rem, 4vw, 5rem)' }}>
              AS WE IMAGINED IT<span className="text-thynkRed">.</span>
            </h2>
            <p className="font-hand text-white/70 text-[22px] md:text-[26px] leading-snug mt-4 max-w-xl -rotate-1">
              {scent.mood}
            </p>
          </div>

          <div className="flex items-center gap-4 self-start md:self-end">
            <span className="font-hand text-thynkGreen text-[20px] leading-none rotate-[-4deg] whitespace-nowrap">
              {on ? 'scroll to hear it change' : 'listen to it'}
            </span>
            <button
              type="button"
              onClick={toggle}
              aria-pressed={on}
              className="inline-flex items-center gap-3 px-5 py-3 border border-white/30 text-white font-futura text-xs tracking-[0.25em] uppercase transition-colors duration-300 hover:border-thynkGreen hover:text-thynkGreen focus-visible:outline-none focus-visible:border-thynkGreen"
            >
              <span aria-hidden="true" className="flex items-end gap-[3px] h-3">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="w-[2px] bg-current"
                    style={{
                      height: on ? '100%' : '25%',
                      animation: on ? `thynk-eq ${0.7 + i * 0.25}s ease-in-out ${i * 0.1}s infinite alternate` : 'none',
                      transformOrigin: 'bottom',
                    }}
                  />
                ))}
              </span>
              {on ? '[ Sound on ]' : '[ Sound off ]'}
            </button>
          </div>
        </div>

        {ROWS.map((row, i) => (
          <NoteRow
            key={row.key}
            row={row}
            notes={scent[row.key]}
            color={scent.color}
            index={i}
            playing={on}
            onView={onView}
          />
        ))}
      </div>
    </section>
  );
}
