// @ts-nocheck
'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import {
  motion,
  AnimatePresence,
  useScroll,
  useSpring,
  useTransform,
  useInView,
  useMotionValue,
} from 'framer-motion';
import Link from 'next/link';
import type { Project } from '../../data/projects';

const EASE = [0.16, 1, 0.3, 1];

const FILTERS = [
  { id: 'all', label: 'All Work' },
  { id: 'physical', label: 'Fragrance & Objects' },
  { id: 'packaging', label: 'Packaging' },
  { id: 'other', label: 'Digital & Brand' },
];

/* ─── Full-screen Lightbox for inspecting high-res bottle photography ────── */

function ProductLightbox({ project, projects, onClose, onSelect }) {
  const [showSecondary, setShowSecondary] = useState(false);

  useEffect(() => {
    setShowSecondary(false);
  }, [project?.slug]);

  useEffect(() => {
    if (!project) return;
    const visualProjects = projects.filter((p) => p.image);
    const idx = visualProjects.findIndex((p) => p.slug === project.slug);

    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && visualProjects.length > 1) {
        onSelect(visualProjects[(idx + 1) % visualProjects.length]);
      }
      if (e.key === 'ArrowLeft' && visualProjects.length > 1) {
        onSelect(visualProjects[(idx - 1 + visualProjects.length) % visualProjects.length]);
      }
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [project, projects, onClose, onSelect]);

  const visualProjects = projects.filter((p) => p.image);
  const currentIdx = project ? visualProjects.findIndex((p) => p.slug === project.slug) : -1;

  const goPrev = (e) => {
    e.stopPropagation();
    if (visualProjects.length < 2) return;
    onSelect(visualProjects[(currentIdx - 1 + visualProjects.length) % visualProjects.length]);
  };

  const goNext = (e) => {
    e.stopPropagation();
    if (visualProjects.length < 2) return;
    onSelect(visualProjects[(currentIdx + 1) % visualProjects.length]);
  };

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`${project.name} gallery`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3, ease: EASE }}
          onClick={onClose}
          className="fixed inset-0 z-[150] bg-black/95 backdrop-blur-xl flex flex-col justify-between p-5 sm:p-8 md:p-12"
        >
          {/* Top bar */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex items-center justify-between gap-4"
          >
            <div>
              <p className="font-futura text-[10px] tracking-[0.3em] uppercase text-thynkGreen">
                {project.industry} · {project.year}
              </p>
              <h3 className="font-futura text-xl sm:text-2xl font-bold tracking-tight uppercase text-white mt-1">
                {project.name}
              </h3>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href={project.externalUrl || `/work/${project.slug}`}
                onClick={onClose}
                className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-thynkGreen/60 text-thynkGreen hover:bg-thynkGreen hover:text-black font-futura text-[10px] tracking-[0.25em] uppercase transition-all duration-300"
              >
                <span>Open Case Study</span>
                <span>→</span>
              </Link>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close preview"
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white text-lg transition-colors"
              >
                ×
              </button>
            </div>
          </div>

          {/* Center image stage */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex-1 flex items-center justify-center my-6 min-h-0"
          >
            {visualProjects.length > 1 && (
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous project"
                className="absolute left-0 sm:left-2 z-10 w-11 h-11 rounded-full bg-black/60 hover:bg-white/15 border border-white/15 text-white flex items-center justify-center transition-colors"
              >
                ←
              </button>
            )}

            <motion.img
              key={`${project.slug}-${showSecondary ? 'b' : 'a'}`}
              src={showSecondary && project.secondaryImage ? project.secondaryImage : project.image}
              alt={project.name}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35, ease: EASE }}
              className="max-h-[68vh] max-w-[84vw] object-contain border border-white/10 shadow-2xl"
            />

            {visualProjects.length > 1 && (
              <button
                type="button"
                onClick={goNext}
                aria-label="Next project"
                className="absolute right-0 sm:right-2 z-10 w-11 h-11 rounded-full bg-black/60 hover:bg-white/15 border border-white/15 text-white flex items-center justify-center transition-colors"
              >
                →
              </button>
            )}
          </div>

          {/* Bottom bar: caption + closed/open toggle */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-white/10 pt-5"
          >
            <p className="text-white/60 text-xs sm:text-sm max-w-2xl leading-relaxed">
              {project.tagline}
            </p>

            {project.secondaryImage && (
              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => setShowSecondary(false)}
                  className={`px-4 py-2 rounded-full font-futura text-[10px] tracking-[0.25em] uppercase border transition-all ${
                    !showSecondary
                      ? 'border-thynkGreen bg-thynkGreen/15 text-thynkGreen'
                      : 'border-white/15 text-white/60 hover:text-white'
                  }`}
                >
                  Primary View
                </button>
                <button
                  type="button"
                  onClick={() => setShowSecondary(true)}
                  className={`px-4 py-2 rounded-full font-futura text-[10px] tracking-[0.25em] uppercase border transition-all ${
                    showSecondary
                      ? 'border-thynkGreen bg-thynkGreen/15 text-thynkGreen'
                      : 'border-white/15 text-white/60 hover:text-white'
                  }`}
                >
                  {project.hoverLabel || 'Alternate View'}
                </button>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ─── Scatter physics ─────────────────────────────────────────────────────
   Every card drops into its slot under gravity (fast fall, two small bounces,
   a little spin that rights itself on impact) and lands loose: tilted and
   knocked left or right of the grid like letters thrown on a table, and stay
   that way: scrolling keeps throwing new cards onto the pile, each one tossed
   in from the left or right. Hovering or focusing a card snaps it straight. "Tidy up" straightens them all;
   "Drop again" re-throws the pile. Phones get smaller angles and offsets so
   the column stays easy to read and tap. */

function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0;
}

function rng(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function scatterFor(slug, throwId, index, compact, wide) {
  const r = rng(hashSeed(`${slug}:${throwId}`));
  const side = (index % 2 === 0 ? -1 : 1) * (r() < 0.3 ? -1 : 1);
  // A few cards land almost upside down.
  const flip = r() < (compact ? 0.1 : 0.16);
  const rot = flip
    ? side * (95 + r() * 75)
    : side * (12 + r() * (wide ? 28 : 45));
  return {
    rot,
    // tx: where across the whole page the card lands (0 = left edge,
    // 1 = right edge), regardless of its grid column.
    tx: r(),
    // ty: how far up/down it lands, in card heights: cards from different
    // rows pile on top of each other, several deep, like dropped books.
    ty: -1.4 + r() * 2.9,
    fromX: -side * ((compact ? 60 : 180) + r() * (compact ? 140 : 320)),
    spin: -side * (30 + r() * 60),
    z: 1 + Math.floor(r() * 20),
    delay: r() * (compact ? 0.15 : 0.25),
  };
}

const DROP = 520; // px above the slot that a card falls from
const smooth = (t) => t * t * (3 - 2 * t);

function useCompact() {
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px), (pointer: coarse)');
    const on = () => setCompact(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return compact;
}


/* Shake the phone to throw the pile again. iOS asks permission for motion
   sensors (only from a tap), Android just works. */
function useShake(onShake, enabled) {
  const [state, setState] = useState('idle'); // idle | needs-permission | on | denied | unsupported
  const cb = useRef(onShake);
  cb.current = onShake;
  // -1 (phone tipped left) … 1 (tipped right): the pile slides that way.
  const lean = useMotionValue(0);

  useEffect(() => {
    if (!enabled) return;
    if (typeof window === 'undefined' || !('DeviceMotionEvent' in window)) {
      setState('unsupported');
      return;
    }
    if (typeof DeviceMotionEvent.requestPermission === 'function') setState('needs-permission');
    else setState('on');
  }, [enabled]);

  useEffect(() => {
    if (state !== 'on') return;
    // Count strong jolts (beyond gravity) and fire on 2 within 700 ms.
    // Comparing consecutive samples misses real shakes: at 60 Hz each step is small.
    let hits = [];
    let lastShake = 0;
    const onMotion = (e) => {
      let m = null;
      const a = e.acceleration;
      if (a && a.x != null) m = Math.hypot(a.x, a.y, a.z);
      else {
        const g = e.accelerationIncludingGravity;
        if (g && g.x != null) m = Math.abs(Math.hypot(g.x, g.y, g.z) - 9.81);
      }
      if (m == null) return;
      const now = Date.now();
      if (m > 11) {
        hits = hits.filter((t) => now - t < 700);
        if (!hits.length || now - hits[hits.length - 1] > 120) hits.push(now);
        if (hits.length >= 2 && now - lastShake > 1200) {
          lastShake = now;
          hits = [];
          if (navigator.vibrate) navigator.vibrate(40);
          cb.current();
        }
      }
    };
    // Tilt: left/right roll of the phone, whichever way up the screen is.
    const onTilt = (e) => {
      if (e.gamma == null) return;
      const angle = (screen.orientation && screen.orientation.angle) ?? window.orientation ?? 0;
      let t = e.gamma;
      if (angle === 90) t = -e.beta;
      else if (angle === -90 || angle === 270) t = e.beta;
      const dead = 5;
      const v = Math.abs(t) < dead ? 0 : (t - Math.sign(t) * dead) / 30;
      lean.set(Math.max(-1, Math.min(1, v)));
    };
    window.addEventListener('devicemotion', onMotion);
    window.addEventListener('deviceorientation', onTilt);
    return () => {
      window.removeEventListener('devicemotion', onMotion);
      window.removeEventListener('deviceorientation', onTilt);
      lean.set(0);
    };
  }, [state, lean]);

  const ask = async () => {
    try {
      // Ask for both sensors in the same tap (iOS forgets the tap after an await).
      const asks = [DeviceMotionEvent.requestPermission()];
      if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function')
        asks.push(DeviceOrientationEvent.requestPermission().catch(() => 'denied'));
      const [r] = await Promise.all(asks);
      setState(r === 'granted' ? 'on' : 'denied');
    } catch {
      // No usable tap (e.g. it was a scroll): keep waiting for a real tap.
    }
  };

  // The first tap anywhere on the page asks too, so nobody has to find the
  // button (cards can land on top of it).
  const askRef = useRef(ask);
  askRef.current = ask;
  useEffect(() => {
    if (state !== 'needs-permission') return;
    const onTap = () => askRef.current();
    window.addEventListener('touchend', onTap, { passive: true });
    window.addEventListener('click', onTap);
    return () => {
      window.removeEventListener('touchend', onTap);
      window.removeEventListener('click', onTap);
    };
  }, [state]);
  return { state, ask, lean };
}

/* ─── Editorial Product Card (dual-image / video hover reveal + zoom) ───── */

function ProjectCard({ project, index, onQuickView, throwId, tidy, compact, lean, calm = false }) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const vidRef = useRef(null);
  const slotRef = useRef(null);

  const isLandscape = project.orientation === 'landscape';
  const colSpanClass = isLandscape ? 'col-span-1 md:col-span-2' : 'col-span-1';
  const aspectClass = isLandscape ? 'aspect-[16/10]' : 'aspect-[4/5]';

  const sc = useMemo(
    () => scatterFor(project.slug, throwId, index, compact, isLandscape && !compact),
    [project.slug, throwId, index, compact, isLandscape]
  );

  // 0 = as thrown, 1 = straight (hover, keyboard focus or Tidy up).
  const held = useSpring(0, { stiffness: 320, damping: 26 });
  const tidied = useSpring(0, { stiffness: 120, damping: 22 });
  const lift = useSpring(1, { stiffness: 380, damping: 28 });

  useEffect(() => {
    held.set(hovered || focused ? 1 : 0);
    tidied.set(tidy ? 1 : 0);
    lift.set(hovered && !compact ? 1.035 : 1);
  }, [hovered, focused, tidy, compact, held, tidied, lift]);

  // Cards stay loose through the lower half of the screen and are pulled
  // straight as they rise towards the top, so you scroll through a pile
  // that tidies itself just before it leaves.
  const { scrollYProgress } = useScroll({ target: slotRef, offset: ['start end', 'start 0.12'] });
  const scrolled = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.5 });
  // Measure the slot inside the grid so a card can land anywhere across it.
  const [box, setBox] = useState({ w: 300, h: 400, left: 0, top: 999, cw: 1200 });
  useEffect(() => {
    const el = slotRef.current;
    const grid = el?.parentElement;
    if (!el || !grid) return;
    const measure = () =>
      setBox({
        w: el.offsetWidth,
        h: el.offsetHeight,
        left: el.offsetLeft,
        top: el.offsetTop,
        cw: grid.clientWidth,
      });
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    ro.observe(grid);
    return () => ro.disconnect();
  }, []);
  // First-row cards only fall downwards so they never cover the filters.
  const firstRow = box.top < box.h * 0.5;
  const dxMv = useMotionValue(0);
  const dyMv = useMotionValue(0);
  useEffect(() => {
    dxMv.set(sc.tx * Math.max(0, box.cw - box.w) - box.left);
    dyMv.set((firstRow ? Math.abs(sc.ty) * 0.5 : sc.ty) * box.h);
  }, [box, sc, firstRow, dxMv, dyMv]);

  // Position only returns to the grid on scroll or Tidy up. Hover just
  // rights the card where it lies, so it never slides out from under the
  // pointer (which made cards twitch between hovered and not).
  const settle = (s, t) =>
    Math.max(smooth(Math.min(1, Math.max(0, (s - 0.68) / 0.32))), t);
  const away = useTransform([scrolled, tidied], ([s, t]) => 1 - settle(s, t));
  const tilt = useTransform([scrolled, tidied, held], ([s, t, h]) => 1 - Math.max(settle(s, t), h));
  // Tilting the phone tips the pile: each card slides towards the low edge
  // (never past it) and leans, heavier ones lagging behind.
  const zeroLean = useMotionValue(0);
  const tipped = useSpring(lean || zeroLean, {
    stiffness: 40 + sc.z * 2,
    damping: 9 + (sc.z % 5),
    mass: 1 + (sc.z % 3) * 0.3,
  });
  const boxRef = useRef(box);
  boxRef.current = box;
  const weight = 0.55 + ((sc.z * 37) % 45) / 100;
  const x = useTransform([away, dxMv, tipped], ([l, d, g]) => {
    const base = d * l;
    const b = boxRef.current;
    const room = g > 0 ? Math.max(0, b.cw - b.w - b.left - base) : Math.max(0, b.left + base);
    return base + g * room * weight;
  });
  const y = useTransform([away, dyMv], ([l, d]) => d * l);
  const rotate = useTransform([tilt, tipped], ([l, g]) => sc.rot * l + g * 22 * weight);

  const inView = useInView(slotRef, { once: true, margin: '0px 0px -6% 0px' });
  const dropDelay = sc.delay + (index < 8 ? index * 0.09 : 0);
  const wobble = -Math.sign(sc.rot || 1) * 2.5;

  // Small grace period on leave so brushing past an edge doesn't flicker.
  const leaveTimer = useRef(null);
  useEffect(() => () => clearTimeout(leaveTimer.current), []);

  const handleEnter = () => {
    clearTimeout(leaveTimer.current);
    setHovered(true);
    const v = vidRef.current;
    if (v) {
      v.play().then(() => setVideoReady(true)).catch(() => {});
    }
  };

  const handleLeave = () => {
    clearTimeout(leaveTimer.current);
    leaveTimer.current = setTimeout(() => setHovered(false), 160);
    const v = vidRef.current;
    if (v) {
      v.pause();
    }
  };

  const num = String(index + 1).padStart(2, '0');

  const content = (
    <>
      {/* Visual Frame */}
      <div
        className={`relative w-full ${aspectClass} overflow-hidden bg-[#08080a] border border-white/10 group-hover:border-thynkGreen/60 transition-colors duration-500`}
      >
        <Link
          href={project.externalUrl || `/work/${project.slug}`}
          target={project.externalUrl ? '_blank' : undefined}
          rel={project.externalUrl ? 'noopener noreferrer' : undefined}
          data-cursor="view"
          className="block w-full h-full relative"
        >
          {/* Primary Image — NEVER disappears unless secondary media is active */}
          {project.image && (
            <img
              src={project.image}
              alt={project.name}
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.035]"
            />
          )}

          {/* Secondary Paired Image (e.g., Gold Edition / Hinged Cap Open / Cap Lifted) */}
          {project.secondaryImage && (
            <img
              src={project.secondaryImage}
              alt={`${project.name} — ${project.hoverLabel || 'alternate view'}`}
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover object-center transition-all duration-700 ease-out"
              style={{
                opacity: hovered ? 1 : 0,
                transform: hovered ? 'scale(1.035)' : 'scale(1)',
              }}
            />
          )}

          {/* Hover Video Preview (for VELVORA / VALOIRE) */}
          {project.video && (
            <video
              ref={vidRef}
              src={project.video}
              muted
              loop
              playsInline
              preload="metadata"
              className="absolute inset-0 w-full h-full object-cover transition-opacity duration-500"
              style={{ opacity: hovered && videoReady ? 1 : 0 }}
            />
          )}

          {/* Subtle bottom vignette for crisp badge readability */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(to top, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0.08) 38%, transparent 100%)',
            }}
          />

          {/* Top-left micro-badge for dual-view or film projects */}
          {(project.secondaryImage || project.video) && (
            <span
              className={`hidden md:inline-block absolute top-3 left-3 px-3 py-1.5 rounded-full backdrop-blur-md border font-futura text-[10px] tracking-[0.25em] uppercase transition-all duration-300 ${
                hovered
                  ? 'bg-black/75 border-thynkGreen/70 text-thynkGreen'
                  : 'bg-black/50 border-white/15 text-white/75'
              }`}
            >
              {project.video
                ? hovered
                  ? 'PLAYING FILM'
                  : 'FILM'
                : hovered
                ? project.hoverLabel || 'ALTERNATE VIEW'
                : (
                  <>
                    2 VIEWS<span className="[@media(hover:none)]:hidden"> · HOVER</span>
                  </>
                )}
            </span>
          )}

          {/* Bottom-left View Case Pill */}
          <div className="hidden md:flex absolute bottom-4 left-4 items-center gap-2 px-4 py-2 rounded-full bg-black/55 backdrop-blur-md border border-white/15 text-white font-futura text-[10px] tracking-[0.25em] uppercase transition-all duration-300 group-hover:border-thynkGreen/65 group-hover:text-thynkGreen">
            <span>View Case</span>
            <span className="transition-transform duration-300 group-hover:translate-x-0.5">→</span>
          </div>
        </Link>

        {/* Top-right Quick-Zoom Lightbox Button */}
        {project.image && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onQuickView(project);
            }}
            aria-label={`Inspect ${project.name} full screen`}
            data-cursor="expand"
            title="Inspect full screen"
            className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-black/55 hover:bg-black/85 backdrop-blur-md border border-white/15 hover:border-thynkGreen/70 text-white/80 hover:text-thynkGreen flex items-center justify-center text-xs transition-all duration-300"
          >
            ⤢
          </button>
        )}
      </div>

      {/* Metadata Strip: hidden in the pile on desktop until hover / focus.
          Phones have no hover, and a tidied pile is for finding things, so
          the names always show there. */}
      <div
        className="mt-3 md:mt-4 flex items-start justify-between gap-4 transition-all duration-300 ease-out"
        style={{
          opacity: calm || hovered || focused || compact || tidy ? 1 : 0,
          transform: calm || hovered || focused || compact || tidy ? 'translateY(0)' : 'translateY(-6px)',
        }}
      >
        <div className="min-w-0">
          <div className="flex items-baseline gap-3">
            <span className="font-futura text-[10px] tracking-[0.25em] text-white/50">{num}</span>
            <Link
              href={project.externalUrl || `/work/${project.slug}`}
              className="font-futura font-bold text-xs sm:text-sm md:text-base tracking-[0.08em] uppercase text-white group-hover:text-thynkGreen transition-colors duration-300 truncate"
            >
              {project.name}
            </Link>
          </div>
          <p className="mt-1 font-futura text-[10px] tracking-[0.2em] uppercase text-white/50 truncate">
            {project.subtitle || project.disciplines.slice(0, 2).join(' · ')}
          </p>
        </div>

        <span className="font-futura text-[11px] tracking-[0.25em] text-white/50 flex-shrink-0 pt-0.5">
          {project.year}
        </span>
      </div>
    </>
  );

  // Gallery: a calm, straight grid. Same card, no throw, names always shown.
  if (calm) {
    return (
      <motion.article
        ref={slotRef}
        className={`relative ${colSpanClass} group flex flex-col`}
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '0px 0px -8% 0px' }}
        transition={{ duration: 0.7, ease: EASE, delay: (index % 3) * 0.06 }}
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
      >
        {content}
      </motion.article>
    );
  }

  return (
    <article
      ref={slotRef}
      className={`relative ${colSpanClass}`}
      style={{ zIndex: hovered || focused ? 40 : sc.z }}
    >
      {/* Drop layer: gravity fall, bounce, spin rights itself on impact */}
      <motion.div
        initial={{ x: sc.fromX, y: -DROP, rotate: sc.spin, opacity: 0 }}
        animate={
          inView
            ? {
                x: [sc.fromX, 0, 0, 0, 0, 0],
                y: [-DROP, 0, -26, 0, -7, 0],
                rotate: [sc.spin, 0, wobble, 0, -wobble * 0.4, 0],
                opacity: 1,
              }
            : undefined
        }
        transition={{
          x: {
            duration: 1.1,
            delay: dropDelay,
            times: [0, 0.5, 0.66, 0.8, 0.9, 1],
            ease: ['easeOut', 'linear', 'linear', 'linear', 'linear'],
          },
          y: {
            duration: 1.1,
            delay: dropDelay,
            times: [0, 0.5, 0.66, 0.8, 0.9, 1],
            ease: ['easeIn', 'easeOut', 'easeIn', 'easeOut', 'easeIn'],
          },
          rotate: {
            duration: 1.1,
            delay: dropDelay,
            times: [0, 0.5, 0.66, 0.8, 0.9, 1],
            ease: ['easeIn', 'easeOut', 'easeIn', 'easeOut', 'easeIn'],
          },
          opacity: { duration: 0.22, delay: dropDelay },
        }}
      >
      {/* Scatter layer: loose tilt that scroll / hover straightens */}
      <motion.div
        style={{ x, y, rotate, scale: lift }}
        className="group flex flex-col will-change-transform"
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
        onFocusCapture={() => setFocused(true)}
        onBlurCapture={() => setFocused(false)}
      >
      {content}
      </motion.div>
      </motion.div>
    </article>
  );
}

/* ─── Calm Editorial Index View (LIST mode — natural scroll + hover preview) ─ */

function IndexListView({ projects, onQuickView }) {
  const [hoveredProject, setHoveredProject] = useState(
    projects.find((p) => p.image) || projects[0] || null
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
      <div className="lg:col-span-7 border-t border-white/10">
        {projects.map((p, i) => {
          const isActive = hoveredProject?.slug === p.slug;
          return (
            <Link
              key={p.slug}
              href={p.externalUrl || `/work/${p.slug}`}
              onMouseEnter={() => setHoveredProject(p)}
              className="group flex items-center justify-between gap-6 py-6 border-b border-white/10 hover:border-thynkGreen/50 transition-colors duration-300"
            >
              <div className="flex items-baseline gap-5 min-w-0">
                <span className="font-futura text-[11px] tracking-[0.25em] text-white/50">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0">
                  <h3
                    className={`font-futura font-bold text-xl sm:text-2xl tracking-tight uppercase transition-colors duration-300 ${
                      isActive ? 'text-thynkGreen' : 'text-white group-hover:text-thynkGreen'
                    }`}
                  >
                    {p.name}
                  </h3>
                  <p className="font-futura text-[11px] tracking-[0.2em] uppercase text-white/50 mt-1 truncate">
                    {p.subtitle || p.disciplines.slice(0, 2).join(' · ')}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-6 flex-shrink-0">
                <span className="hidden sm:inline font-futura text-[11px] tracking-[0.25em] text-white/50">
                  {p.year}
                </span>
                <span className="text-white/50 group-hover:text-thynkGreen group-hover:translate-x-1 transition-all duration-300">
                  →
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Sticky Preview Panel on Desktop */}
      <div className="hidden lg:block lg:col-span-5 sticky top-32">
        <AnimatePresence mode="wait">
          {hoveredProject && (
            <motion.div
              key={hoveredProject.slug}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: EASE }}
              className="border border-white/10 bg-[#08080a] overflow-hidden"
            >
              <div className="relative aspect-[4/5] w-full bg-[#060608] overflow-hidden">
                {hoveredProject.image ? (
                  <img
                    src={hoveredProject.image}
                    alt={hoveredProject.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-10 text-center">
                    <span className="font-futura text-[10px] tracking-[0.3em] uppercase text-thynkGreen/70 mb-3">
                      {hoveredProject.industry}
                    </span>
                    <span className="font-futura font-bold text-3xl tracking-tight uppercase text-white/90">
                      {hoveredProject.name}
                    </span>
                  </div>
                )}

                {hoveredProject.image && (
                  <button
                    type="button"
                    onClick={() => onQuickView(hoveredProject)}
                    data-cursor="expand"
                    className="absolute top-4 right-4 px-3.5 py-1.5 rounded-full bg-black/65 backdrop-blur-md border border-white/15 hover:border-thynkGreen text-white hover:text-thynkGreen font-futura text-[10px] tracking-[0.2em] uppercase transition-colors"
                  >
                    Inspect ⤢
                  </button>
                )}
              </div>

              <div className="p-6">
                <p className="text-white/60 text-xs leading-relaxed">{hoveredProject.tagline}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ─── Main WorkGrid Component ───────────────────────────────────────────── */

export default function WorkGrid({ projects }: { projects: Project[] }) {
  const [activeFilter, setActiveFilter] = useState('all');
  // Gallery (default, straight grid) / List / Pile (the scattered throw).
  // Remembered for the visit, so coming back from a case study lands on the
  // view the visitor chose.
  const [viewMode, setViewModeState] = useState<'gallery' | 'pile' | 'list'>('gallery');
  useEffect(() => {
    try {
      const v = sessionStorage.getItem('thynk-work-view');
      if (v === 'list') setViewModeState(v);
    } catch (e) {}
  }, []);
  const setViewMode = (m) => {
    setViewModeState(m);
    // Only List is remembered: the fun pile never becomes the default view.
    try { sessionStorage.setItem('thynk-work-view', m === 'list' ? 'list' : 'gallery'); } catch (e) {}
  };
  const [lightboxProject, setLightboxProject] = useState<Project | null>(null);
  const [throwId, setThrowId] = useState(0);
  const [tidy, setTidy] = useState(false);
  const compact = useCompact();
  const rethrow = () => {
    setTidy(false);
    setThrowId((n) => n + 1);
  };
  const shake = useShake(rethrow, compact && viewMode === 'pile');

  const filtered = useMemo(() => {
    if (activeFilter === 'all') return projects;
    if (activeFilter === 'physical') return projects.filter((p) => p.type === 'physical');
    if (activeFilter === 'packaging')
      return projects.filter(
        (p) => p.type === 'packaging' || p.disciplines.some((d) => d.includes('PACKAGING'))
      );
    return projects.filter((p) => ['digital', 'brand', 'ai', 'experience'].includes(p.type));
  }, [projects, activeFilter]);

  const visualProjects = useMemo(() => filtered.filter((p) => p.image || p.video), [filtered]);
  const archiveProjects = useMemo(() => filtered.filter((p) => !p.image && !p.video), [filtered]);

  return (
    <div className="bg-black text-white min-h-screen overflow-x-clip">
      {/* Lightbox modal */}
      <ProductLightbox
        project={lightboxProject}
        projects={projects}
        onClose={() => setLightboxProject(null)}
        onSelect={(p) => setLightboxProject(p)}
      />

      <div className="px-4 min-[360px]:px-5 sm:px-8 md:px-14 pt-32 md:pt-40 pb-28">
        {/* ── Header ── */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-10 pb-12 border-b border-white/10">
          <div>
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: EASE }}
              className="flex items-center gap-2.5 font-futura text-[11px] tracking-[0.3em] uppercase text-white/50 mb-5"
            >
              <span className="w-1.5 h-1.5 bg-thynkRed" />
              <span>Selected Portfolio · {String(filtered.length).padStart(2, '0')} Projects</span>
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.08, ease: EASE }}
              className="font-futura font-bold text-5xl sm:text-6xl md:text-8xl tracking-tight uppercase leading-[0.9] text-white"
            >
              WORK<span className="text-thynkRed">.</span>
            </motion.h1>
          </div>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.16, ease: EASE }}
            className="text-white/50 text-sm md:text-base max-w-md leading-relaxed"
          >
            Sculptural fragrance flacons, haute-parfumerie packaging, industrial concepts, and
            digital platforms crafted with material precision.
          </motion.p>
        </div>

        {/* ── Filter Bar + View Switcher ── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 py-8 mb-8">
          <div className="flex items-center gap-2 flex-wrap">
            {FILTERS.map((f) => {
              const active = activeFilter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setActiveFilter(f.id)}
                  className={`px-4 py-2 rounded-full font-futura text-[10px] tracking-[0.25em] uppercase border transition-all duration-300 ${
                    active
                      ? 'border-thynkGreen bg-thynkGreen/15 text-thynkGreen'
                      : 'border-white/15 text-white/55 hover:border-white/35 hover:text-white'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            {viewMode === 'pile' && (
              <button
                type="button"
                onClick={() => {
                  if (tidy) {
                    setTidy(false);
                    setThrowId((n) => n + 1);
                  } else {
                    setTidy(true);
                  }
                }}
                className="mr-2 px-4 py-2 rounded-full font-futura text-[10px] tracking-[0.25em] uppercase border border-white/15 text-white/70 hover:border-thynkGreen hover:text-thynkGreen transition-all duration-300"
              >
                {tidy ? 'Drop again ↓' : 'Tidy up'}
              </button>
            )}
            {(['gallery', 'list'] as const).map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={viewMode === m}
                onClick={() => setViewMode(m)}
                className={`px-4 py-2 rounded-full font-futura text-[10px] tracking-[0.25em] uppercase border transition-all duration-300 ${
                  viewMode === m
                    ? 'border-white/40 bg-white/10 text-white'
                    : 'border-white/10 text-white/50 hover:text-white/80'
                }`}
              >
                {m === 'gallery' ? 'Gallery' : 'List'}
              </button>
            ))}
            {/* The scattered pile, just for fun. Never the default. */}
            <button
              type="button"
              aria-pressed={viewMode === 'pile'}
              onClick={() => {
                if (viewMode === 'pile') return setViewMode('gallery');
                setTidy(false);
                setThrowId((n) => n + 1);
                setViewMode('pile');
              }}
              className={`ml-3 pl-4 border-l border-white/15 font-hand text-[20px] leading-none transition-colors duration-300 ${
                viewMode === 'pile' ? 'text-thynkGreen' : 'text-white/70 hover:text-thynkGreen'
              }`}
            >
              {viewMode === 'pile' ? 'back to normal' : 'have some fun ✦'}
            </button>
          </div>
        </div>

        {/* ── Main Content ── */}
        {viewMode === 'list' ? (
          <IndexListView projects={filtered} onQuickView={setLightboxProject} />
        ) : (
          <>
            {/* Photography & Film Showcase Grid */}
            {visualProjects.length > 0 && (
              <div className="pt-2">
                {viewMode === 'pile' && (<>
                <p
                  aria-hidden="true"
                  className={`font-hand text-lg md:text-xl text-white/70 mb-6 md:mb-10 -rotate-2 transition-opacity duration-500 ${
                    tidy ? 'opacity-0' : 'opacity-100'
                  }`}
                >
                  <span className="[@media(hover:none)]:hidden">scroll and they straighten up, or hover one. Looking for one? go back to normal</span>
                  <span className="hidden [@media(hover:none)]:inline">scroll and they straighten up, tap any to open, or go back to normal</span>
                  <span className="text-thynkGreen"> ↓</span>
                </p>
                {compact && shake.state === 'denied' && (
                  <p className="font-hand text-base text-white/60 -mt-3 mb-6">
                    motion is switched off for this browser, tap Drop again instead
                  </p>
                )}
                {compact && (shake.state === 'on' || shake.state === 'needs-permission') && (
                  <button
                    type="button"
                    onClick={() => (shake.state === 'needs-permission' ? shake.ask() : rethrow())}
                    className="relative z-[45] font-hand text-lg text-thynkGreen -mt-3 mb-6 rotate-1 inline-flex items-center gap-2"
                  >
                    <span aria-hidden="true">〰</span>
                    {shake.state === 'needs-permission'
                      ? 'tap here, then tilt or shake your phone'
                      : 'tilt or shake your phone'}
                  </button>
                )}
                </>)}
                <div
                  className={
                    viewMode === 'pile'
                      ? 'relative grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 2xl:grid-cols-8 gap-x-4 md:gap-x-6 gap-y-12 md:gap-y-16 items-start'
                      : 'relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 grid-flow-row-dense gap-x-5 md:gap-x-6 gap-y-12 md:gap-y-14 items-start'
                  }
                >
                  {visualProjects.map((project, idx) => (
                    <ProjectCard
                      key={viewMode === 'pile' ? `${project.slug}-${throwId}` : project.slug}
                      calm={viewMode !== 'pile'}
                      project={project}
                      index={idx}
                      onQuickView={setLightboxProject}
                      throwId={throwId}
                      tidy={tidy}
                      compact={compact}
                      lean={shake.lean}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Studio Case Studies (non-photo digital / brand archive — clean editorial rows, zero grey placeholder boxes) */}
            {archiveProjects.length > 0 && (
              <div className={visualProjects.length > 0 ? 'mt-28 pt-16 border-t border-white/10' : ''}>
                <div className="flex items-baseline justify-between gap-4 mb-10">
                  <p className="flex items-center gap-2.5 font-futura text-[11px] tracking-[0.3em] uppercase text-white/50">
                    <span className="w-1.5 h-1.5 rounded-full bg-white/60" />
                    <span>Digital, Brand & AI Archive</span>
                  </p>
                  <span className="shrink-0 font-futura text-[11px] tracking-[0.25em] text-white/50">
                    {String(archiveProjects.length).padStart(2, '0')} CASES
                  </span>
                </div>

                <div className="border-t border-white/10">
                  {archiveProjects.map((p, idx) => (
                    <Link
                      key={p.slug}
                      href={p.externalUrl || `/work/${p.slug}`}
                      className="group flex flex-col md:flex-row md:items-center justify-between gap-4 py-7 border-b border-white/10 hover:border-thynkGreen/50 transition-colors duration-300"
                    >
                      <div className="flex items-baseline gap-5">
                        <span className="font-futura text-[11px] tracking-[0.25em] text-white/50">
                          {String(visualProjects.length + idx + 1).padStart(2, '0')}
                        </span>
                        <div>
                          <h3 className="font-futura font-bold text-xl sm:text-2xl tracking-wide uppercase text-white group-hover:text-thynkGreen transition-colors duration-300">
                            {p.name}
                          </h3>
                          <p className="text-white/50 text-xs sm:text-sm mt-1 max-w-xl">
                            {p.tagline}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-6 pl-10 md:pl-0 flex-shrink-0">
                        <span className="font-futura text-[10px] tracking-[0.25em] uppercase text-white/50">
                          {p.industry}
                        </span>
                        <span className="font-futura text-[11px] tracking-[0.25em] text-white/50">
                          {p.year}
                        </span>
                        <span className="text-white/50 group-hover:text-thynkGreen group-hover:translate-x-1 transition-all duration-300">
                          →
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {/* ── Bottom CTA ── */}
        <div className="mt-28 pt-14 border-t border-white/10 flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div>
            <p className="font-futura text-[10px] tracking-[0.3em] uppercase text-thynkGreen mb-3">
              Bespoke Commissions
            </p>
            <h2 className="font-futura text-3xl sm:text-4xl md:text-5xl tracking-tight text-white max-w-xl">
              Commission a signature bottle, brand, or product.
            </h2>
          </div>

          <Link
            href="/contact"
            className="inline-flex items-center gap-3 self-start md:self-end px-7 py-3.5 rounded-full border border-thynkGreen text-thynkGreen hover:bg-thynkGreen hover:text-black font-futura text-xs tracking-[0.25em] uppercase transition-all duration-300"
          >
            <span>Start a Project</span>
            <span>→</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
