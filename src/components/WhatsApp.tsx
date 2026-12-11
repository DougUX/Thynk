// @ts-nocheck
'use client';

import { useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { motion, useInView, useReducedMotion } from 'framer-motion';

// Doug's WhatsApp: +44 7397 392319 (dialled from the UK as 00447397392319).
export const WHATSAPP_NUMBER_DISPLAY = '+44 7397 392319';
export const WHATSAPP_URL =
  'https://wa.me/447397392319?text=' + encodeURIComponent('Hi Doug, I found THYNK and would like to talk about a project.');

/* The WhatsApp glyph (speech bubble with handset), single path, inherits currentColor. */
export function WhatsAppIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

/*
  Floating WhatsApp button: just the teal hand-drawn doodle, no box,
  bottom-right on every page; "chat with me" writes in beside it on hover.
  Hidden on /contact, which carries its own WhatsApp block.
*/
export function WhatsAppFloat() {
  const pathname = usePathname() || '';
  const [replay, setReplay] = useState(0);
  if (pathname.startsWith('/contact')) return null;

  return (
    <a
      href={WHATSAPP_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Message Doug on WhatsApp, ${WHATSAPP_NUMBER_DISPLAY}`}
      title="WhatsApp Doug"
      onMouseEnter={() => setReplay((n) => n + 1)}
      onFocus={() => setReplay((n) => n + 1)}
      className="group fixed z-40 right-3 bottom-3 sm:right-5 sm:bottom-5 md:right-7 md:bottom-7 flex items-center focus-visible:outline-none"
    >
      {/* Handwritten hint on hover (desktop) */}
      <span
        aria-hidden="true"
        className="hidden md:block pointer-events-none mr-1 font-hand text-[20px] leading-none text-white whitespace-nowrap opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 transition-[opacity,transform] duration-300 motion-reduce:transition-none [text-shadow:0_1px_6px_rgba(0,0,0,0.8)]"
      >
        chat with me
      </span>
      <span className="flex items-center justify-center w-16 h-16 rounded-full group-focus-visible:ring-2 group-focus-visible:ring-thynkGreen transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-6 group-active:scale-95 motion-reduce:transition-none">
        <WhatsAppDoodle
          className="w-14 h-14 drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]"
          replay={replay}
          backing
        />
      </span>
    </a>
  );
}

/*
  Hand-drawn WhatsApp doodle (after Doug's sketch): wobbly outer bubble,
  inner bubble and handset in teal line work that draw themselves in when
  they scroll into view, then the inner bubble washes with teal. Changing
  `replay` draws it again (the contact page does that on hover).
*/
const DOODLE = {
  outer:
    'M8 112 C 9 104, 13 98, 13 88 C 14 86, 12 84, 11 80 C 5 62, 6 40, 15 28 C 30 10, 50 5, 65 7 C 90 10, 110 30, 113 55 C 116 80, 100 105, 70 110 C 55 112, 43 109, 35 105 C 30 103, 20 108, 8 112 Z',
  inner:
    'M19 100 C 20 96, 23 90, 23 84 C 24 81, 21 78, 19 72 C 16 60, 15 50, 20 40 C 26 28, 34 22, 44 19 C 55 16, 66 14, 74 18 C 84 24, 92 28, 96 36 C 100 40, 102 50, 102 60 C 102 72, 97 85, 88 92 C 78 100, 66 102, 58 102 C 48 103, 40 99, 36 96 Q 30 97, 19 100 Z',
  handset:
    'M42 36 C 45 35, 46 37, 47 40 L 50 48 C 51 51, 48 52, 47 55 C 46 59, 49 63, 52 66 C 56 70, 60 72, 65 72 C 68 72, 70 66, 73 66 C 76 67, 80 70, 84 71 C 87 72, 88 74, 88 77 C 88 84, 82 87, 74 85 C 62 83, 52 76, 44 68 C 37 61, 32 54, 33 47 C 34 42, 37 37, 42 36 Z',
};

// `margin` is the in-view margin: the contact page waits until the doodle is
// a little way up the screen; fixed buttons near the bottom edge use 0px.
// `backing` fills the bubble black so the doodle reads over photos.
export function WhatsAppDoodle({ className = 'w-14 h-14', replay = 0, margin = '0px', backing = false }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin });
  const reduce = useReducedMotion();
  const show = inView || reduce;
  const draw = (delay, duration) =>
    reduce
      ? { initial: false, animate: { pathLength: 1, opacity: 1 } }
      : {
          initial: { pathLength: 0, opacity: 0 },
          animate: show ? { pathLength: 1, opacity: 1 } : {},
          transition: {
            pathLength: { duration, delay, ease: [0.45, 0, 0.25, 1] },
            opacity: { duration: 0.01, delay },
          },
        };

  return (
    <svg
      ref={ref}
      viewBox="0 0 120 120"
      fill="none"
      stroke="#03FFD1"
      strokeWidth="4.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 overflow-visible ${className}`}
    >
      <g key={replay}>
        {backing && <path d={DOODLE.outer} fill="#000" stroke="none" />}
        <motion.path
          d={DOODLE.inner}
          stroke="none"
          fill="#03FFD1"
          initial={reduce ? false : { opacity: 0 }}
          animate={show ? { opacity: 0.18 } : {}}
          transition={{ duration: 0.5, delay: reduce ? 0 : 1.9 }}
        />
        <motion.path d={DOODLE.outer} {...draw(0, 0.9)} />
        <motion.path d={DOODLE.inner} {...draw(0.6, 0.8)} />
        <motion.path d={DOODLE.handset} fill="#000" {...draw(1.2, 0.7)} />
      </g>
    </svg>
  );
}
