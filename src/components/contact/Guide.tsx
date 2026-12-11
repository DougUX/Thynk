// @ts-nocheck
'use client';

/*
  Handwritten guide for the contact form.

  A short note in Indie Flower (the same hand as the cursor labels) writes
  itself left to right, then a teal arrow draws itself towards the field the
  visitor should fill next. Decorative only: the real labels stay on the
  fields, so the notes are hidden from screen readers.
*/

import { motion, useReducedMotion } from 'framer-motion';

const EASE = [0.16, 1, 0.3, 1];

// Hand-drawn arrows: a slightly wobbly shaft plus an open head.
const ARROWS = {
  // From the note (top right) down-left into the field below.
  down: {
    box: '0 0 56 46',
    w: 56,
    h: 46,
    shaft: 'M52 6 C 40 5, 22 12, 13 38',
    head: 'M5 30 L 13 39 L 21 32',
  },
  // From the note on the right, back to the button on its left.
  left: {
    box: '0 0 58 30',
    w: 58,
    h: 30,
    shaft: 'M55 20 C 42 6, 24 26, 6 15',
    head: 'M14 7 L 5 15 L 14 22',
  },
  // From the note below, up to the button above.
  up: {
    box: '0 0 40 46',
    w: 40,
    h: 46,
    shaft: 'M30 43 C 16 34, 26 18, 18 5',
    head: 'M10 12 L 18 4 L 25 12',
  },
};

export function Arrow({ dir = 'down', delay = 0, className = '' }) {
  const reduce = useReducedMotion();
  const a = ARROWS[dir];
  const draw = (d) =>
    reduce
      ? {}
      : {
          initial: { pathLength: 0 },
          animate: { pathLength: 1 },
          transition: { duration: 0.45, delay: delay + d, ease: 'easeOut' },
        };
  return (
    <svg
      aria-hidden="true"
      viewBox={a.box}
      width={a.w}
      height={a.h}
      fill="none"
      stroke="#03FFD1"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`shrink-0 overflow-visible ${className}`}
    >
      <motion.path d={a.shaft} {...draw(0)} />
      <motion.path d={a.head} {...draw(0.4)} />
    </svg>
  );
}

/* The note itself: text that writes itself in, then its arrow. `id` changes
   when the wording changes (not on every keystroke), which replays the
   writing. */
export function Note({ id, children, dir = 'down', delay = 0, className = '', arrowClassName = '' }) {
  const reduce = useReducedMotion();
  const textAnim = reduce
    ? {}
    : {
        initial: { clipPath: 'inset(-20% 100% -20% 0)' },
        animate: { clipPath: 'inset(-20% 0% -20% 0)' },
        transition: { duration: 0.7, delay, ease: [0.45, 0, 0.25, 1] },
      };
  const text = (
    <motion.span
      key={id}
      {...textAnim}
      className="font-hand text-white text-[18px] sm:text-[20px] leading-tight whitespace-nowrap"
    >
      {children}
    </motion.span>
  );
  const arrow = <Arrow key={`${id}-arrow`} dir={dir} delay={reduce ? 0 : delay + 0.55} className={arrowClassName} />;

  return (
    <motion.div
      aria-hidden="true"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.2 } }}
      className={`pointer-events-none select-none flex ${
        dir === 'up' ? 'flex-col items-start' : dir === 'left' ? 'flex-row items-center' : 'flex-row items-start'
      } ${className}`}
    >
      {arrow}
      {text}
    </motion.div>
  );
}

/* A small hand-drawn tick for a field that's done. */
export function Tick({ className = '' }) {
  const reduce = useReducedMotion();
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 20"
      width="22"
      height="18"
      fill="none"
      stroke="#03FFD1"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`pointer-events-none ${className}`}
    >
      <motion.path
        d="M3 11 C 6 13, 8 15, 9 17 C 12 10, 16 5, 22 2"
        initial={reduce ? false : { pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.4, ease: EASE }}
      />
    </svg>
  );
}
