// @ts-nocheck
'use client';
import { useRouter } from 'next/navigation';
import { motion, useReducedMotion } from 'framer-motion';

/*
  Handwritten back link: a small teal arrow that draws itself, then a note in
  Indie Flower (the same hand as the cursor labels and the contact guide).
  Kept quiet on purpose: soft white text, teal only on hover/focus.

  The note names where it goes: "go back to Work page" when the link has a
  known destination, "go back to previous page" when it uses history.
*/

const PAGE_NAMES = {
  '/': 'Home',
  '/work': 'Work',
  '/lab': 'Lab',
  '/studio': 'Studio',
  '/contact': 'Contact',
};

function labelFor(href) {
  if (!href) return 'go back to previous page';
  const path = href.replace(/\/+$/, '') || '/';
  const name = PAGE_NAMES[path];
  return name ? `go back to ${name} page` : 'go back to previous page';
}

export default function BackButton({ href }: { href?: string }) {
  const router = useRouter();
  const reduce = useReducedMotion();
  const label = labelFor(href);

  const handleClick = () => {
    if (href) {
      if (window.__thynkNavigate) window.__thynkNavigate(href, { quick: true });
      else router.push(href);
    } else {
      router.back();
    }
  };

  const draw = (delay) =>
    reduce
      ? {}
      : {
          initial: { pathLength: 0 },
          animate: { pathLength: 1 },
          transition: { duration: 0.5, delay, ease: 'easeOut' },
        };

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      className="fixed left-6 md:left-16 z-40 flex items-center gap-2 group text-white/60 hover:text-thynkGreen focus-visible:text-thynkGreen focus-visible:outline-none transition-colors duration-300"
      style={{ top: '80px' }}
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
      aria-label={label}
    >
      {/* Hand-drawn arrow: wobbly shaft + open head, pointing left */}
      <svg
        aria-hidden="true"
        width="30"
        height="16"
        viewBox="0 0 30 16"
        fill="none"
        className="shrink-0 text-thynkGreen/70 group-hover:text-thynkGreen transition-[transform,color] duration-300 group-hover:-translate-x-1"
      >
        <motion.path
          d="M28 9 C 21 5, 13 12, 3 8.5"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          {...draw(0.45)}
        />
        <motion.path
          d="M8.5 3.5 L 2.5 8.5 L 9 12.5"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          {...draw(0.85)}
        />
      </svg>

      <span aria-hidden="true" className="font-hand text-[17px] leading-none whitespace-nowrap">
        {label}
      </span>
    </motion.button>
  );
}
