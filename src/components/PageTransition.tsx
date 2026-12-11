// @ts-nocheck
'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { motion, useAnimationControls } from 'framer-motion';
import { REVEAL_EASE, WIPE_HIDDEN, WIPE_SHOWN } from './scrollReveal';

/*
  PageTransition — the curtain between pages.
  ───────────────────────────────────────────
  Clicking an internal link no longer hard-cuts. A black panel wipes up
  from the bottom edge (the same shutter the image reveals use), the name
  of the page you're heading to rises through a mask with a red square
  marker, the route changes behind it, and the panel carries on upward to
  uncover the new page at the top.

  · Only same-site links to a different page are taken over. New tabs,
    modifier-clicks, downloads, mailto/tel/WhatsApp, hash jumps on the same
    page and browser back/forward all stay native.
  · Going home hands straight over to the intro loader, which sits above.
  · Visitors who prefer reduced motion get plain, instant navigation.
  · Other components can call window.__thynkNavigate(href) to use it.
*/

const COVER = 0.62;   // s, panel rising to cover
const UNCOVER = 0.78; // s, panel leaving through the top
const TEXT_DONE = 800; // ms until the label has fully risen (0.2 s delay + 0.6 s)
const HOLD_MIN = 140; // ms the label stays fully seen before uncovering
const MAX_WAIT = 5000; // ms before uncovering even if the route hasn't landed

const WIPE_GONE = 'inset(0% 0% 100% 0%)';
const norm = (p) => (p || '/').replace(/\/+$/, '') || '/';

function labelFor(path) {
  const parts = norm(path).split('/').filter(Boolean);
  if (!parts.length) return 'THYNK';
  return decodeURIComponent(parts[parts.length - 1]).replace(/[-_]+/g, ' ').toUpperCase();
}

/*
  The line: the single stroke from the intro film carries on between pages.
  It writes itself across the curtain as it rises, loops once, and lands
  just above the page name; as the curtain lifts, its tail chases the head
  off. Drawn in a 0–100 box and scaled to the screen in pixels, so the
  stroke stays round on any shape of screen.
*/
const LINE = 'M104 16 C 88 10, 78 30, 66 25 S 50 7, 46 21 C 43 32, 53 38, 56 30 C 59 22, 50 16, 44 26 S 30 50, 21 52 S 7 58, 5 68';
function fitLine(w, h) {
  let i = 0;
  return LINE.replace(/-?\d*\.?\d+/g, (n) => {
    const v = parseFloat(n) * (i++ % 2 === 0 ? w / 100 : h / 100);
    return String(Math.round(v * 10) / 10);
  });
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export default function PageTransition() {
  const router = useRouter();
  const pathname = usePathname();
  const panel = useAnimationControls();
  const text = useAnimationControls();
  const line = useAnimationControls();
  const [path, setPath] = useState(() => ({ d: fitLine(100, 100), w: 100, h: 100 }));
  const [label, setLabel] = useState('');
  const [active, setActive] = useState(false);
  const busy = useRef(false);
  const landed = useRef(null); // resolves when pathname changes

  // Resolve the pending navigation once the new route has rendered.
  useEffect(() => {
    if (landed.current) {
      const done = landed.current;
      landed.current = null;
      requestAnimationFrame(() => requestAnimationFrame(done));
    }
  }, [pathname]);

  const navigate = useCallback(
    async (href) => {
      const url = new URL(href, window.location.href);
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduce || busy.current) {
        if (!busy.current) router.push(url.pathname + url.search + url.hash);
        return;
      }
      busy.current = true;
      setActive(true);
      setLabel(labelFor(url.pathname));
      const w = window.innerWidth;
      const h = window.innerHeight;
      setPath({ d: fitLine(w, h), w, h });
      line.set({ pathLength: 0, pathOffset: 0, opacity: 1 });
      line.start({ pathLength: 1, transition: { duration: 1.05, ease: [0.45, 0, 0.2, 1], delay: 0.05 } });

      panel.set({ clipPath: WIPE_HIDDEN });
      text.set({ y: '110%' });
      const shown = performance.now();
      text.start({ y: '0%', transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.2 } });
      await panel.start({ clipPath: WIPE_SHOWN, transition: { duration: COVER, ease: REVEAL_EASE } });

      const arrived = new Promise((res) => { landed.current = res; });
      router.push(url.pathname + url.search + url.hash);
      await Promise.race([arrived, sleep(MAX_WAIT)]);
      landed.current = null;

      if (!url.hash) window.scrollTo({ top: 0, behavior: 'instant' });
      // Let the label finish rising and be read for a beat.
      const wait = shown + TEXT_DONE + HOLD_MIN - performance.now();
      if (wait > 0) await sleep(wait);

      window.dispatchEvent(new Event('thynk-page-reveal'));
      text.start({ y: '-110%', transition: { duration: 0.5, ease: REVEAL_EASE } });
      line.start({ pathOffset: 1, pathLength: 0, transition: { duration: 0.7, ease: [0.55, 0, 0.45, 1] } });
      await panel.start({ clipPath: WIPE_GONE, transition: { duration: UNCOVER, ease: REVEAL_EASE, delay: 0.08 } });
      setActive(false);
      busy.current = false;
    },
    [router, panel, text, line],
  );

  useEffect(() => {
    window.__thynkNavigate = navigate;

    const onClick = (e) => {
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest?.('a[href]');
      if (!a) return;
      if (a.target && a.target !== '_self') return;
      if (a.hasAttribute('download') || a.dataset.noTransition !== undefined) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (norm(url.pathname) === norm(window.location.pathname)) return; // same page / hash jump
      if (/\.[a-z0-9]{2,5}$/i.test(url.pathname)) return; // files, php endpoints
      e.preventDefault();
      navigate(url.href);
    };

    // Capture phase, so Next's <Link> sees defaultPrevented and stands aside,
    // while the link's own onClick (closing the menu drawer) still runs.
    document.addEventListener('click', onClick, true);
    return () => {
      document.removeEventListener('click', onClick, true);
      if (window.__thynkNavigate === navigate) delete window.__thynkNavigate;
    };
  }, [navigate]);

  return (
    <motion.div
      aria-hidden="true"
      className="fixed inset-0 z-[300] bg-black flex items-end pointer-events-none"
      style={{ visibility: active ? 'visible' : 'hidden', pointerEvents: active ? 'auto' : 'none' }}
      initial={{ clipPath: WIPE_HIDDEN }}
      animate={panel}
    >
      <svg
        className="absolute inset-0 w-full h-full overflow-visible"
        viewBox={`0 0 ${path.w} ${path.h}`}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Off-register red under the teal, like the cursor's marks. */}
        <motion.path d={path.d} stroke="#FF2D2D" strokeWidth="1.5" strokeOpacity="0.7" animate={line} initial={{ pathLength: 0 }} style={{ x: -3, y: 2 }} />
        <motion.path d={path.d} stroke="#03FFD1" strokeWidth="2" animate={line} initial={{ pathLength: 0 }} />
      </svg>
      <div className="relative w-full px-5 sm:px-8 md:px-14 pb-10 md:pb-14 flex items-end justify-between gap-6">
        <div className="overflow-hidden">
          <motion.p
            className="flex items-center gap-4 font-futura font-bold text-white leading-none tracking-tight"
            style={{ fontSize: 'clamp(2.5rem, 8vw, 8rem)' }}
            initial={{ y: '110%' }}
            animate={text}
          >
            <span className="inline-block w-[0.18em] h-[0.18em] bg-thynkRed shrink-0" />
            {label}
          </motion.p>
        </div>
        <span className="hidden sm:block font-futura text-[10px] tracking-[0.3em] uppercase text-white/50 pb-2">
          THYNK — London · International
        </span>
      </div>
    </motion.div>
  );
}

/*
  PageShell — wraps the page content so it rises gently into place while the
  curtain lifts off it: a layered, parallax hand-off instead of a flat cut.
  It only moves during that reveal; at rest it has no transform at all, so
  fixed and sticky elements inside pages behave exactly as before.
*/
export function PageShell({ children }) {
  const lift = useAnimationControls();
  useEffect(() => {
    const onReveal = () => {
      lift.set({ y: 90 });
      lift.start({ y: 0, transition: { duration: UNCOVER + 0.25, ease: [0.22, 1, 0.36, 1] } });
    };
    window.addEventListener('thynk-page-reveal', onReveal);
    return () => window.removeEventListener('thynk-page-reveal', onReveal);
  }, [lift]);
  return <motion.div animate={lift}>{children}</motion.div>;
}
