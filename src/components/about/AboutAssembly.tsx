// @ts-nocheck
'use client';

import { useMemo, useRef } from 'react';
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useMotionValueEvent,
} from 'framer-motion';

/*
  AboutAssembly — "piece by piece" scroll scene on the Studio page.
  ─────────────────────────────────────────────────────────────────
  A pinned scene (the section is tall, the stage is sticky). As you
  scroll, the Tidebloom box & flacon photograph comes together from
  24 pieces scattered in space, each tumbling in on its own timing,
  until the seams close and it reads as one object. Then the finished
  frame opens out to full bleed while the headline lands.

  Scroll progress (0 → 1 across the section):
    0.00–0.58  pieces fly in and lock into place, counter 00 → 24
    0.52–0.64  seams close (the grid lines fade out)
    0.62–0.92  frame expands to fill the screen, headline + caption in
  Everything is driven by one spring-smoothed progress value, so it
  glides with the site's eased wheel scroll and runs both ways.
*/

const SRC = '/assets/studio/tidebloom-box-and-flacon.jpg';
const COLS = 6;
const ROWS = 4;
const ASPECT = 1920 / 1088; // the photograph's own ratio, so pieces never stretch

// Small deterministic PRNG so the scatter is the same on server and client.
function seeded(i) {
  let x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function Piece({ c, r, progress, seam }) {
  const i = r * COLS + c;
  const a = seeded(i + 1);
  const b = seeded(i + 41);
  const d = seeded(i + 97);

  // Fly outward from the centre of the frame, further at the edges.
  const ux = (c + 0.5) / COLS - 0.5;
  const uy = (r + 0.5) / ROWS - 0.5;
  const startX = ux * (150 + a * 90) + (b - 0.5) * 30; // vw
  const startY = uy * (130 + b * 80) + (a - 0.5) * 40; // vh
  const startRot = (d - 0.5) * 80;
  const startRX = (a - 0.5) * 110;
  const startRY = (b - 0.5) * 110;
  const startZ = -300 + d * 700;

  // Each piece has its own window inside 0–0.58 (same formula drives the counter).
  const t0 = a * 0.22;
  const t1 = Math.min(t0 + 0.3 + d * 0.06, 0.58);

  const local = useTransform(progress, [t0, t1], [0, 1], { clamp: true });
  // Ease-out: arrives fast, settles softly.
  const e = useTransform(local, (v) => 1 - Math.pow(1 - v, 3));
  const x = useTransform(e, (v) => `${(1 - v) * startX}vw`);
  const y = useTransform(e, (v) => `${(1 - v) * startY}vh`);
  const rotate = useTransform(e, (v) => (1 - v) * startRot);
  const rotateX = useTransform(e, (v) => (1 - v) * startRX);
  const rotateY = useTransform(e, (v) => (1 - v) * startRY);
  const z = useTransform(e, (v) => (1 - v) * startZ);
  const opacity = useTransform(local, [0, 0.2], [0.35, 1]);
  // Scaled up a hair when docked so neighbouring pieces overlap: no hairline gaps.
  const scale = useTransform(e, (v) => 0.55 + v * 0.455);

  return (
    <motion.div
      className="absolute"
      style={{
        left: `${(c / COLS) * 100}%`,
        top: `${(r / ROWS) * 100}%`,
        width: `${100 / COLS}%`,
        height: `${100 / ROWS}%`,
        backgroundImage: `url(${SRC})`,
        backgroundSize: `${COLS * 100}% ${ROWS * 100}%`,
        backgroundPosition: `${(c / (COLS - 1)) * 100}% ${(r / (ROWS - 1)) * 100}%`,
        x,
        y,
        z,
        rotate,
        rotateX,
        rotateY,
        scale,
        opacity,
        willChange: 'transform',
      }}
    >
      {/* Seam line: visible while assembling, fades as the object fuses. */}
      <motion.span
        aria-hidden="true"
        className="absolute inset-0 border border-white/20"
        style={{ opacity: seam }}
      />
    </motion.div>
  );
}

export default function AboutAssembly() {
  const ref = useRef(null);
  const countRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 32, mass: 0.6 });

  const pieces = useMemo(() => {
    const out = [];
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) out.push({ c, r });
    return out;
  }, []);

  const seam = useTransform(progress, [0.5, 0.64], [1, 0]);

  // Expand: the frame grows from its framed size to cover the viewport.
  // The stage is sized to fit; cover-scale is computed from the viewport.
  const expand = useTransform(progress, [0.62, 0.9], [0, 1], { clamp: true });
  const expandE = useTransform(expand, (v) => (v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2));
  const stageScale = useTransform(expandE, (v) => {
    if (typeof window === 'undefined') return 1;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const w = Math.min(vw * 0.78, vh * 0.62 * ASPECT);
    const h = w / ASPECT;
    const cover = Math.max(vw / w, vh / h) * 1.02;
    return 1 + (cover - 1) * v;
  });
  const shade = useTransform(expand, [0.2, 1], [0, 0.55]);

  const introOpacity = useTransform(progress, [0, 0.08, 0.5, 0.6], [1, 1, 1, 0]);
  const headY = useTransform(progress, [0.72, 0.9], ['110%', '0%']);
  const headY2 = useTransform(progress, [0.76, 0.94], ['110%', '0%']);
  const capOpacity = useTransform(progress, [0.86, 0.96], [0, 1]);
  const hintOpacity = useTransform(progress, [0, 0.06], [1, 0]);

  // Piece counter, written straight to the DOM (no re-render per frame).
  useMotionValueEvent(progress, 'change', (v) => {
    if (!countRef.current) return;
    let n = 0;
    for (let i = 0; i < COLS * ROWS; i++) {
      const a = seeded(i + 1);
      const d = seeded(i + 97);
      const t0 = a * 0.22;
      const t1 = Math.min(t0 + 0.3 + d * 0.06, 0.58);
      if (v >= t1 - 0.005) n++;
    }
    countRef.current.textContent = String(n).padStart(2, '0');
  });

  return (
    <section ref={ref} className="relative h-[300vh] md:h-[340vh] bg-black" aria-label="Tidebloom, assembled piece by piece">
      <div className="sticky top-0 h-[100dvh] w-full overflow-hidden">
        {/* Intro labels, left and right */}
        <motion.div
          className="absolute top-[7.5rem] md:top-28 left-6 md:left-16 right-6 md:right-16 z-20 flex items-start justify-between pointer-events-none"
          style={{ opacity: introOpacity }}
        >
          <span className="inline-flex items-center bg-thynkRed text-black text-[10px] tracking-[0.3em] uppercase font-futura font-bold px-2.5 py-1.5">
            Assembly
          </span>
          <span className="text-white/60 text-[10px] tracking-[0.3em] uppercase font-futura tabular-nums text-right">
            Pieces <span ref={countRef} className="text-white">00</span>/{COLS * ROWS}
          </span>
        </motion.div>

        {/* Stage */}
        <div className="absolute inset-0 flex items-center justify-center" style={{ perspective: '1400px' }}>
          <motion.div
            className="relative"
            style={{
              width: `min(78vw, calc(62dvh * ${ASPECT}))`,
              aspectRatio: `${ASPECT}`,
              transformStyle: 'preserve-3d',
              scale: stageScale,
            }}
          >
            {pieces.map((p) => (
              <Piece key={`${p.c}-${p.r}`} c={p.c} r={p.r} progress={progress} seam={seam} />
            ))}
            <motion.div className="absolute inset-0 bg-black pointer-events-none" style={{ opacity: shade }} />
          </motion.div>
        </div>

        {/* Scroll hint */}
        <motion.p
          className="absolute bottom-10 left-1/2 -translate-x-1/2 z-20 text-white/50 text-[10px] tracking-[0.3em] uppercase font-futura pointer-events-none"
          style={{ opacity: hintOpacity }}
        >
          Scroll to assemble
        </motion.p>

        {/* Headline over the full-bleed frame */}
        <div className="absolute inset-x-6 md:inset-x-16 bottom-16 md:bottom-20 z-20 pointer-events-none">
          <h2 className="font-futura font-bold uppercase leading-[0.92] tracking-tight text-white text-[13vw] md:text-[7vw]">
            <span className="block overflow-hidden">
              <motion.span className="block" style={{ y: headY }}>Every piece,</motion.span>
            </span>
            <span className="block overflow-hidden">
              <motion.span className="block" style={{ y: headY2 }}>
                considered<span className="text-thynkRed">.</span>
              </motion.span>
            </span>
          </h2>
          <motion.p
            className="mt-5 flex items-center gap-2.5 text-white/75 text-[10px] tracking-[0.3em] uppercase font-futura"
            style={{ opacity: capOpacity }}
          >
            <span className="w-1.5 h-1.5 bg-thynkRed" />
            <span>Tidebloom — Box &amp; Flacon · Physical Product &amp; Luxury Packaging</span>
          </motion.p>
        </div>
      </div>
    </section>
  );
}
