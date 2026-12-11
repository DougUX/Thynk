// @ts-nocheck
'use client';

/*
  SiteFooter — a big handwritten sign-off.
  ───────────────────────────────────────
  At the end of every page except home (which doesn't scroll) and contact
  (which is already the sign-off): the line "Let's make something beyond
  the obvious." writes itself in Indie Flower, a teal scribble marks the
  last words, and one continuous line runs across and closes into the
  brain mark, like a signature. Then the plain, useful bits: start a
  project, WhatsApp, email, back to top.
*/

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { motion, useInView } from 'framer-motion';
import Scribble from './lab/Scribble';
import { WHATSAPP_URL } from './WhatsApp';
import { T_LOGO_SRC } from './ThynkLogo';

const HIDDEN_ON = ['/', '/contact'];
const norm = (p) => (p || '/').replace(/\/+$/, '') || '/';

// The signature line, in a 0–100 × 0–20 box, scaled to pixels.
const SIGN = 'M0 12 C 10 6, 18 16, 28 11 S 44 4, 50 12 C 54 18, 62 18, 60 11 C 58 5, 50 8, 54 14 S 70 18, 80 12 S 92 7, 97 10';
function fit(d, w, h) {
  let i = 0;
  return d.replace(/-?\d*\.?\d+/g, (n) => String(Math.round(parseFloat(n) * (i++ % 2 === 0 ? w / 100 : h / 20) * 10) / 10));
}

function SignatureLine({ go }) {
  const box = useRef(null);
  const [size, setSize] = useState(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const set = () => setSize({ w: el.offsetWidth, h: el.offsetHeight });
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div className="flex items-center gap-3 md:gap-5 mt-10 md:mt-14" aria-hidden="true">
      <div ref={box} className="relative flex-1 h-10 md:h-14">
        {size && size.w > 0 && (
          <svg viewBox={`0 0 ${size.w} ${size.h}`} className="absolute inset-0 w-full h-full overflow-visible" fill="none">
            <motion.path
              d={fit(SIGN, size.w, size.h)}
              stroke="#FFFFFF"
              strokeWidth="1.5"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={go ? { pathLength: 1 } : {}}
              transition={{ duration: 2.2, ease: [0.45, 0, 0.25, 1], delay: 1.6 }}
            />
          </svg>
        )}
      </div>
      <motion.img
        src={T_LOGO_SRC}
        alt=""
        draggable={false}
        className="w-12 h-12 md:w-16 md:h-16 shrink-0"
        initial={{ opacity: 0, scale: 0.85, rotate: -8 }}
        animate={go ? { opacity: 1, scale: 1, rotate: 0 } : {}}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 3.6 }}
      />
    </div>
  );
}

export default function SiteFooter() {
  const pathname = usePathname();
  const ref = useRef(null);
  const go = useInView(ref, { once: true, margin: '0px 0px -20% 0px' });
  if (HIDDEN_ON.includes(norm(pathname))) return null;

  const link =
    'font-futura text-xs tracking-[0.25em] uppercase text-white/70 hover:text-thynkGreen transition-colors duration-300';

  return (
    <footer ref={ref} className="relative bg-black border-t border-white/10 px-8 md:px-16 pt-24 md:pt-36 pb-10">
      <motion.p
        className="font-hand text-white leading-[1.05]"
        style={{ fontSize: 'clamp(2.75rem, 8vw, 8.5rem)' }}
        initial={{ clipPath: 'inset(-20% 100% -20% 0%)' }}
        animate={go ? { clipPath: 'inset(-20% 0% -20% 0%)' } : {}}
        transition={{ duration: 1.6, ease: [0.45, 0, 0.25, 1], delay: 0.1 }}
      >
        Let&rsquo;s make something{' '}
        beyond the{' '}
        <span className="whitespace-nowrap">
          <Scribble kind="underline" delay={1.5} width={3}>
            obvious
          </Scribble>
          <span className="text-thynkRed">.</span>
        </span>
      </motion.p>

      <SignatureLine go={go} />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mt-16 md:mt-20">
        <Link
          href="/contact"
          className="w-fit inline-flex items-center px-8 py-4 border border-white/30 text-white font-futura text-xs tracking-[0.25em] uppercase transition-colors duration-300 hover:border-thynkGreen hover:text-thynkGreen"
        >
          Start a project →
        </Link>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-8 gap-y-4">
          <a href="mailto:doug@thynk.uk" className={link}>doug@thynk.uk</a>
          <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className={link}>WhatsApp</a>
          <Link href="/work" className={link}>Work</Link>
          <Link href="/studio" className={link}>Studio</Link>
          <Link href="/lab" className={link}>Lab</Link>
        </nav>
      </div>

      <div className="flex items-center justify-between gap-6 mt-16 pt-6 pr-16 md:pr-20 border-t border-white/10">
        <p className="font-futura text-[10px] tracking-[0.3em] uppercase text-white/50">© 2026 THYNK · London · International</p>
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="font-futura text-[10px] tracking-[0.3em] uppercase text-white/50 hover:text-thynkGreen transition-colors"
        >
          Back to top ↑
        </button>
      </div>
    </footer>
  );
}
