// @ts-nocheck
'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { motion, useAnimationControls } from 'framer-motion';
import { REVEAL_EASE, WIPE_HIDDEN, WIPE_SHOWN } from './scrollReveal';
import { BRAIN_PATHS } from './Cursor';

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

// Kept brisk: the whole cover → change → uncover runs in about 1 s, and a
// "quick" one (going back) in about half that, with no label or line.
const COVER = 0.4;    // s, panel rising to cover
const UNCOVER = 0.38; // s, panel leaving through the top
const TEXT_DONE = 480; // ms until the label has fully risen (0.08 s delay + 0.4 s)
const HOLD_MIN = 80; // ms the label and brain stay fully seen before uncovering
const QUICK_COVER = 0.22;
const QUICK_UNCOVER = 0.24;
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
  It writes itself in from the right as the curtain rises, draws the THYNK
  brain mark in line (teal over an off-register red, like the cursor), the
  mark fills white for a beat, then the line runs on down to the page name.
  As the curtain lifts, its tail chases the head off and the mark goes with
  it. Laid out in screen pixels so strokes stay round on any screen shape.
*/
function layoutLine(w, h) {
  const S = Math.round(Math.min(w * 0.34, h * 0.36, 300));
  const bx = Math.round(w / 2 - S / 2);
  const by = Math.round(h * 0.4 - S / 2);
  const P = (x, y) => `${Math.round(x)} ${Math.round(y)}`;
  // Enters at the top right, swings in to the brain's top-right lobe.
  const lead = `M${P(w + 20, h * 0.12)} C ${P(w * 0.82, h * 0.06)}, ${P(bx + S * 1.4, by - S * 0.2)}, ${P(bx + S * 0.84, by + S * 0.2)}`;
  // Leaves from the bottom-left lobe and runs down towards the label.
  const tail = `M${P(bx + S * 0.18, by + S * 0.84)} C ${P(bx - S * 0.2, by + S * 1.1)}, ${P(w * 0.2, h * 0.58)}, ${P(Math.max(24, w * 0.05), h * 0.66)}`;
  return { w, h, S, bx, by, lead, tail, sw: (2 * 512) / S };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export default function PageTransition() {
  const router = useRouter();
  const pathname = usePathname();
  const panel = useAnimationControls();
  const text = useAnimationControls();
  const lead = useAnimationControls();
  const brain = useAnimationControls();
  const fill = useAnimationControls();
  const tail = useAnimationControls();
  const [geo, setGeo] = useState(() => layoutLine(1600, 900));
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
    async (href, opts = {}) => {
      const quick = !!opts.quick;
      const url = new URL(href, window.location.href);
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduce || busy.current) {
        if (!busy.current) router.push(url.pathname + url.search + url.hash);
        return;
      }
      busy.current = true;
      setActive(true);
      setLabel(quick ? '' : labelFor(url.pathname));
      setGeo(layoutLine(window.innerWidth, window.innerHeight));
      [lead, brain, tail].forEach((c) => c.set({ pathLength: 0, pathOffset: 0 }));
      fill.set({ opacity: 0 });
      text.set({ y: '110%' });
      if (!quick) {
        lead.start({ pathLength: 1, transition: { duration: 0.14, ease: [0.5, 0, 0.75, 0], delay: 0.02 } });
        brain.start((i) => ({ pathLength: 1, transition: { duration: 0.3, ease: [0.3, 0, 0.3, 1], delay: 0.1 + i * 0.03 } }));
        fill.start({ opacity: 1, transition: { duration: 0.16, ease: 'easeOut', delay: 0.4 } });
        tail.start({ pathLength: 1, transition: { duration: 0.16, ease: [0.25, 1, 0.5, 1], delay: 0.4 } });
        text.start({ y: '0%', transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1], delay: 0.08 } });
      }

      panel.set({ clipPath: WIPE_HIDDEN });
      const shown = performance.now();
      await panel.start({ clipPath: WIPE_SHOWN, transition: { duration: quick ? QUICK_COVER : COVER, ease: REVEAL_EASE } });

      const arrived = new Promise((res) => { landed.current = res; });
      router.push(url.pathname + url.search + url.hash);
      await Promise.race([arrived, sleep(MAX_WAIT)]);
      landed.current = null;

      if (!url.hash) window.scrollTo({ top: 0, behavior: 'instant' });
      // Let the label finish rising and be read for a beat.
      const wait = quick ? 0 : shown + TEXT_DONE + HOLD_MIN - performance.now();
      if (wait > 0) await sleep(wait);

      window.dispatchEvent(new CustomEvent('thynk-page-reveal', { detail: { quick } }));
      text.start({ y: '-110%', transition: { duration: 0.3, ease: REVEAL_EASE } });
      const off = { pathOffset: 1, pathLength: 0, transition: { duration: 0.34, ease: [0.55, 0, 0.45, 1] } };
      lead.start(off);
      brain.start(off);
      tail.start(off);
      fill.start({ opacity: 0, transition: { duration: 0.2 } });
      await panel.start({ clipPath: WIPE_GONE, transition: { duration: quick ? QUICK_UNCOVER : UNCOVER, ease: REVEAL_EASE, delay: quick ? 0 : 0.04 } });
      setActive(false);
      busy.current = false;
    },
    [router, panel, text, lead, brain, fill, tail],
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
        viewBox={`0 0 ${geo.w} ${geo.h}`}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {[
          { stroke: '#FF2D2D', width: 1.5, op: 0.7, dx: -3, dy: 2 },
          { stroke: '#03FFD1', width: 2, op: 1, dx: 0, dy: 0 },
        ].map((l) => (
          <g key={l.stroke} stroke={l.stroke} strokeOpacity={l.op} transform={`translate(${l.dx} ${l.dy})`}>
            <motion.path d={geo.lead} strokeWidth={l.width} animate={lead} initial={{ pathLength: 0 }} />
            <motion.path d={geo.tail} strokeWidth={l.width} animate={tail} initial={{ pathLength: 0 }} />
            <g transform={`translate(${geo.bx} ${geo.by}) scale(${geo.S / 512})`}>
              {BRAIN_PATHS.map((d, i) => (
                <motion.path key={i} d={d} custom={i} strokeWidth={(l.width * 512) / geo.S} animate={brain} initial={{ pathLength: 0 }} />
              ))}
            </g>
          </g>
        ))}
        {/* The mark settles white for a beat, like the header logo. */}
        <motion.g
          transform={`translate(${geo.bx} ${geo.by}) scale(${geo.S / 512})`}
          fill="#FFFFFF"
          initial={{ opacity: 0 }}
          animate={fill}
        >
          {BRAIN_PATHS.map((d, i) => (
            <path key={i} d={d} />
          ))}
        </motion.g>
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
    const onReveal = (e) => {
      const quick = e?.detail?.quick;
      lift.set({ y: quick ? 40 : 70 });
      lift.start({ y: 0, transition: { duration: (quick ? QUICK_UNCOVER : UNCOVER) + 0.2, ease: [0.22, 1, 0.36, 1] } });
    };
    window.addEventListener('thynk-page-reveal', onReveal);
    return () => window.removeEventListener('thynk-page-reveal', onReveal);
  }, [lift]);
  return <motion.div animate={lift}>{children}</motion.div>;
}
