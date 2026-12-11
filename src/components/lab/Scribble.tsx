// @ts-nocheck
'use client';

/*
  Hand-drawn marks for the Lab's big lines: an underline, a circle, a
  crossing-out or a squiggle that draws itself over a word when it scrolls
  into view, like a designer marking up their own headline. Decorative, so
  hidden from screen readers. The SVG stretches to the word
  (preserveAspectRatio none) while the stroke keeps its width.
*/

import { useRef, useState, useEffect } from 'react';
import { motion, useInView } from 'framer-motion';

const MARKS = {
  underline: {
    inset: { left: '-2%', right: '-3%', top: '78%', bottom: '-22%' },
    paths: ['M2 9 C 22 15, 48 4, 70 10 S 92 12, 99 6'],
  },
  double: {
    inset: { left: '-2%', right: '-2%', top: '80%', bottom: '-30%' },
    paths: ['M2 6 C 30 10, 65 2, 98 7', 'M6 15 C 35 18, 70 11, 94 15'],
  },
  strike: {
    inset: { left: '-3%', right: '-3%', top: '30%', bottom: '28%' },
    paths: ['M1 12 C 25 6, 55 15, 99 7', 'M3 15 C 35 9, 70 17, 97 10'],
  },
  circle: {
    inset: { left: '-9%', right: '-7%', top: '-16%', bottom: '-14%' },
    paths: ['M62 3 C 30 0, 3 5, 2 10 C 1 17, 38 20, 66 18 C 92 16, 100 10, 92 5 C 82 1, 58 0, 40 4'],
  },
  squiggle: {
    inset: { left: '0%', right: '0%', top: '84%', bottom: '-30%' },
    paths: ['M1 10 Q 6 2, 11 10 T 21 10 T 31 10 T 41 10 T 51 10 T 61 10 T 71 10 T 81 10 T 91 10 T 99 8'],
  },
};

// Scale a path drawn in the 100 x 20 box to the word's real size, so the
// stroke stays round and even (stretching the SVG would squash it, and
// non-scaling strokes break the draw-on dash maths).
function fitPath(d, w, h) {
  let i = 0;
  return d.replace(/-?\d*\.?\d+/g, (n) => {
    const v = parseFloat(n) * (i++ % 2 === 0 ? w / 100 : h / 20);
    return String(Math.round(v * 10) / 10);
  });
}

export default function Scribble({
  children,
  kind = 'underline',
  color = '#03FFD1',
  delay = 0.4,
  width = 3,
  className = '',
  immediate = false,
}) {
  const ref = useRef(null);
  const boxRef = useRef(null);
  const seen = useInView(ref, { once: true, margin: '0px 0px -15% 0px' });
  const inView = immediate || seen;
  const m = MARKS[kind] || MARKS.underline;
  const [size, setSize] = useState(null);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const fit = () => setSize({ w: el.offsetWidth, h: el.offsetHeight });
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <span ref={ref} className={`relative inline-block ${className}`}>
      {children}
      <span ref={boxRef} aria-hidden="true" className="absolute pointer-events-none" style={m.inset}>
      {size && size.w > 0 && (
      <svg
        viewBox={`0 0 ${size.w} ${size.h}`}
        fill="none"
        className="block w-full h-full overflow-visible"
      >
        {m.paths.map((d0, i) => {
          const d = fitPath(d0, size.w, size.h);
          return (
          <motion.path
            key={i}
            d={d}
            stroke={color}
            strokeWidth={width}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={inView ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
            transition={{
              pathLength: { duration: kind === 'circle' ? 0.9 : 0.6, delay: delay + i * 0.35, ease: [0.45, 0, 0.25, 1] },
              opacity: { duration: 0.01, delay: delay + i * 0.35 },
            }}
          />
          );
        })}
      </svg>
      )}
      </span>
    </span>
  );
}

/* A short handwritten aside that writes itself in, left to right. */
export function HandNote({ children, className = '', delay = 0.8, color = 'text-thynkGreen' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -15% 0px' });
  return (
    <motion.span
      ref={ref}
      aria-hidden="true"
      className={`inline-block font-hand ${color} leading-tight ${className}`}
      initial={{ clipPath: 'inset(-30% 100% -30% 0)' }}
      animate={inView ? { clipPath: 'inset(-30% 0% -30% 0)' } : {}}
      transition={{ duration: 0.9, delay, ease: [0.45, 0, 0.25, 1] }}
    >
      {children}
    </motion.span>
  );
}
