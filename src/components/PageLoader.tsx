// @ts-nocheck
'use client';

import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

/* ───────────────────────────────────────────────────────────────────────────
   PageLoader — the home-page intro film
   ───────────────────────────────────────────────────────────────────────────
   Doug's line-art films draw a head, a brain, the T, then the THYNK brain
   mark, which shrinks and glides to the top-left corner on its own. While
   that glide plays, the film itself is scaled and moved in step with it so
   the mark lands exactly on the header logo, at the header logo's size.
   The header then appears underneath and the film fades away: no jump, no
   separate logo flying across the screen.

   If the film can't play (no autoplay, error, very slow network) a static
   mark + wordmark shows instead and docks into the header.
   ─────────────────────────────────────────────────────────────────────────── */

const LOGO_SRC = '/assets/brand/thynkbrain.svg';

// Where the brain mark's ink sits inside thynkbrain.svg's square box.
const SVG_INK = { x0: 0.054, y0: 0.078, x1: 0.947, y1: 0.936 };

/* Each film: its aspect, where its mark comes to rest (fractions of the
   frame, measured from the last frame) and how far its own glide has got at
   each moment (measured from the mark's width), so ours moves in step. */
const FILMS = {
  desktop: {
    src: '/Thynk-Lab-Videos/introdesktop.mp4',
    aspect: 16 / 9,
    mark: { x0: 0.0526, y0: 0.075, x1: 0.225, y1: 0.3731 },
    glide: [
      [9.0, 0], [9.125, 0.03], [9.25, 0.076], [9.375, 0.138], [9.5, 0.222],
      [9.625, 0.33], [9.75, 0.44], [9.875, 0.573], [10.0, 0.7], [10.125, 0.818],
      [10.25, 0.91], [10.375, 0.97], [10.5, 0.996], [10.6, 1],
    ],
  },
  mobile: {
    src: '/Thynk-Lab-Videos/intromobile.mp4',
    aspect: 9 / 16,
    mark: { x0: 0.0889, y0: 0.0542, x1: 0.3315, y1: 0.1979 },
    glide: [
      [8.8, 0], [8.875, 0.013], [9.0, 0.044], [9.125, 0.108], [9.25, 0.193],
      [9.375, 0.294], [9.5, 0.405], [9.625, 0.513], [9.75, 0.614], [9.875, 0.706],
      [10.0, 0.785], [10.125, 0.851], [10.25, 0.905], [10.375, 0.949], [10.5, 0.981],
      [10.625, 0.997], [10.75, 1],
    ],
  },
};

/* The full film plays (at double speed until the glide) on the first home
   view of a visit. After that (logo
   clicks, back, reload in the same tab) it starts just before the glide, so
   the mark still draws its way into the header but the wait is ~2 s. */
const SEEN_KEY = 'thynk-intro-seen';
const SHORT_LEAD = 0.6; // s of film shown before the glide starts on a short run
// First view of a visit: the drawing (head, brain, T) runs at double speed and
// eases back to normal just before the glide, so the whole film takes about
// 6 s instead of 11 s and the landing glide still matches the header.
const FIRST_RATE = 2;
const RATE_BACK_AT = 0.4; // s before the glide when the film returns to 1x

const OBJECT_POS_X = 0.25; // keep the left of the frame (where the mark lands) when the sides are cropped
const FADE_S = 0.45;
const DOCK_EASE = [0.22, 1, 0.36, 1];
const DOCK_S = 0.65;

function glideAt(film, t) {
  const g = film.glide;
  if (t <= g[0][0]) return 0;
  for (let i = 1; i < g.length; i++) {
    if (t <= g[i][0]) {
      const [t0, p0] = g[i - 1];
      const [t1, p1] = g[i];
      return p0 + ((t - t0) / (t1 - t0)) * (p1 - p0);
    }
  }
  return 1;
}

/* The transform that puts the film's resting mark exactly on the header mark. */
function landingTransform(film) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  let renderW, renderH, offX = 0, offY = 0;
  if (film.aspect > vw / vh) {
    renderH = vh;
    renderW = vh * film.aspect;
    offX = (vw - renderW) * OBJECT_POS_X;
  } else {
    renderW = vw;
    renderH = vw / film.aspect;
    offY = (vh - renderH) / 2;
  }
  const m = film.mark;
  const L = {
    x: offX + m.x0 * renderW,
    y: offY + m.y0 * renderH,
    w: (m.x1 - m.x0) * renderW,
    h: (m.y1 - m.y0) * renderH,
  };

  const el = document.querySelector('[data-header-mark="true"]');
  const r = el ? el.getBoundingClientRect() : { left: 20, top: 20, width: 40, height: 40 };
  const H = {
    x: r.left + SVG_INK.x0 * r.width,
    y: r.top + SVG_INK.y0 * r.height,
    w: (SVG_INK.x1 - SVG_INK.x0) * r.width,
    h: (SVG_INK.y1 - SVG_INK.y0) * r.height,
  };

  const s = Math.sqrt((H.w / L.w) * (H.h / L.h));
  return {
    s,
    tx: H.x + H.w / 2 - s * (L.x + L.w / 2),
    ty: H.y + H.h / 2 - s * (L.y + L.h / 2),
  };
}

function StaticMark({ className = '' }) {
  return (
    <span className={`relative inline-block select-none ${className}`}>
      <img
        src={LOGO_SRC}
        alt="THYNK"
        draggable={false}
        className="pointer-events-none absolute inset-0 w-full h-full object-contain"
      />
    </span>
  );
}

const WORDMARK_STYLE = {
  fontFamily: "'Syncopate', sans-serif",
  fontWeight: 700,
  color: '#FFFFFF',
  textTransform: 'uppercase',
  letterSpacing: '0.2em',
  fontSize: 'clamp(16px, 2.2vw, 24px)',
  lineHeight: 1,
  whiteSpace: 'nowrap',
};

export default function PageLoader() {
  // 'playing' | 'landed' | 'fallback' | 'dock' | 'fading' | 'done'
  const [phase, setPhase] = useState('playing');
  const [dockGeom, setDockGeom] = useState(null);

  const videoRef = useRef(null);
  const filmRef = useRef(FILMS.desktop);
  const landingRef = useRef(null);
  const staticMarkRef = useRef(null);
  const wordmarkRef = useRef(null);
  const pageReadyRef = useRef(false);
  const landedRef = useRef(false);
  const finishingRef = useRef(false);
  const mountedRef = useRef(true);
  const phaseRef = useRef('playing');
  phaseRef.current = phase;

  const revealHeader = () => {
    window.__thynkLoaderDone = true;
    window.dispatchEvent(new Event('thynk-loader-reveal-header'));
  };

  /* Film landed + page ready: show the header under the film, fade out. */
  const finishFilm = () => {
    if (finishingRef.current || !mountedRef.current) return;
    finishingRef.current = true;
    revealHeader();
    setPhase('fading');
    setTimeout(() => mountedRef.current && setPhase('done'), FADE_S * 1000 + 60);
  };

  const maybeFinish = () => {
    if (!pageReadyRef.current || !landedRef.current) return;
    if (phaseRef.current === 'fallback') startDock();
    else finishFilm();
  };

  /* Fallback only: the static mark + wordmark glide into the header. */
  const startDock = () => {
    if (finishingRef.current || !mountedRef.current) return;
    finishingRef.current = true;
    const rect = (el, fb) => {
      if (!el) return fb;
      const r = el.getBoundingClientRect();
      return { left: r.left, top: r.top, width: r.width, height: r.height };
    };
    const fb = { left: 20, top: 20, width: 40, height: 40 };
    setDockGeom({
      startMark: rect(staticMarkRef.current, fb),
      targetMark: rect(document.querySelector('[data-header-mark="true"]'), fb),
      startText: rect(wordmarkRef.current, fb),
      targetText: rect(document.querySelector('[data-header-wordmark="true"]'), fb),
    });
    setPhase('dock');
    setTimeout(() => mountedRef.current && revealHeader(), DOCK_S * 1000 - 130);
    setTimeout(() => mountedRef.current && setPhase('done'), DOCK_S * 1000 + 40);
  };

  const triggerFallback = () => {
    if (finishingRef.current || phaseRef.current === 'fallback') return;
    setPhase('fallback');
    setTimeout(() => {
      landedRef.current = true;
      maybeFinish();
    }, 900);
  };

  /* Page readiness + film setup */
  useEffect(() => {
    mountedRef.current = true;
    window.__thynkLoaderDone = false;
    window.dispatchEvent(new Event('thynk-loader-start'));

    let loadDone = document.readyState === 'complete';
    let fontsDone = !document.fonts;
    const markReady = () => {
      if (loadDone && fontsDone && !pageReadyRef.current) {
        pageReadyRef.current = true;
        maybeFinish();
      }
    };
    const onLoad = () => { loadDone = true; markReady(); };
    if (!loadDone) window.addEventListener('load', onLoad);
    document.fonts?.ready?.then(() => { fontsDone = true; markReady(); });
    // Slow third-party resources never trap the intro.
    const readyCap = setTimeout(() => { loadDone = true; fontsDone = true; markReady(); }, 2600);

    const v = videoRef.current;
    const isPortrait = window.matchMedia('(max-aspect-ratio: 1/1)').matches;
    const film = isPortrait ? FILMS.mobile : FILMS.desktop;
    filmRef.current = film;

    let raf = 0;
    let fallbackTimer = null;

    if (v) {
      v.src = film.src;
      v.style.objectPosition = `${OBJECT_POS_X * 100}% 50%`;
      v.style.transformOrigin = '0 0';
      v.muted = true;
      let seen = false;
      try {
        seen = sessionStorage.getItem(SEEN_KEY) === '1';
        sessionStorage.setItem(SEEN_KEY, '1');
      } catch (e) {}
      if (!seen) {
        v.defaultPlaybackRate = FIRST_RATE;
        v.playbackRate = FIRST_RATE;
      }
      if (seen) {
        const startAt = Math.max(0, film.glide[0][0] - SHORT_LEAD);
        // Hidden until the seek lands, so the opening frames never flash.
        v.style.opacity = '0';
        v.addEventListener('seeked', () => { v.style.opacity = ''; }, { once: true });
        setTimeout(() => { v.style.opacity = ''; }, 1500);
        const jump = () => {
          try { v.currentTime = startAt; } catch (e) { v.style.opacity = ''; }
        };
        if (v.readyState >= 1) jump();
        else v.addEventListener('loadedmetadata', jump, { once: true });
      }
      v.play().catch(() => mountedRef.current && triggerFallback());
      fallbackTimer = setTimeout(() => {
        if (mountedRef.current && v.readyState === 0) triggerFallback();
      }, 2500);

      landingRef.current = landingTransform(film);
      const onResize = () => { landingRef.current = landingTransform(film); };
      window.addEventListener('resize', onResize);

      const rateBackAt = film.glide[0][0] - RATE_BACK_AT;
      const tick = () => {
        if (v.playbackRate !== 1 && (v.currentTime || 0) >= rateBackAt) {
          v.defaultPlaybackRate = 1;
          v.playbackRate = 1;
        }
        const q = glideAt(film, v.currentTime || 0);
        const { s, tx, ty } = landingRef.current;
        v.style.transform =
          q > 0 ? `translate(${q * tx}px, ${q * ty}px) scale(${1 + (s - 1) * q})` : '';
        if (q >= 1 && !landedRef.current) {
          landedRef.current = true;
          if (mountedRef.current) setPhase((p) => (p === 'playing' ? 'landed' : p));
          maybeFinish();
        }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);

      return () => {
        mountedRef.current = false;
        cancelAnimationFrame(raf);
        clearTimeout(readyCap);
        if (fallbackTimer) clearTimeout(fallbackTimer);
        window.removeEventListener('load', onLoad);
        window.removeEventListener('resize', onResize);
        revealHeader();
      };
    }

    return () => {
      mountedRef.current = false;
      clearTimeout(readyCap);
      window.removeEventListener('load', onLoad);
      revealHeader();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* Skip: a click, tap or key press jumps to the moment the mark lands. */
  const skipIntro = () => {
    if (phaseRef.current !== 'playing') return;
    const v = videoRef.current;
    const film = filmRef.current;
    const landAt = film.glide[film.glide.length - 1][0] + 0.02;
    if (v && Number.isFinite(v.duration) && v.duration > landAt) {
      try {
        v.currentTime = landAt;
        v.play().catch(() => {});
        return;
      } catch (e) {}
    }
    triggerFallback();
  };
  useEffect(() => {
    if (phase !== 'playing') return;
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      skipIntro();
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', skipIntro);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', skipIntro);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  if (phase === 'done') return null;

  const isFallback = phase === 'fallback';
  const isDocking = phase === 'dock' && dockGeom;
  const isFading = phase === 'fading';

  return (
    <motion.div
      className="fixed inset-0 z-[9999] select-none overflow-hidden"
      style={{ width: '100vw', height: '100dvh', pointerEvents: isFading || isDocking ? 'none' : 'auto' }}
      initial={{ opacity: 1 }}
      animate={{ opacity: isFading ? 0 : 1 }}
      transition={{ duration: FADE_S, ease: 'easeOut' }}
    >
      {/* Black stage: the film shrinks onto it during the glide. */}
      <motion.div
        className="absolute inset-0 bg-black"
        initial={{ opacity: 1 }}
        animate={{ opacity: isDocking ? 0 : 1 }}
        transition={{ duration: DOCK_S, ease: DOCK_EASE }}
      />

      {!isFallback && !isDocking && (
        <>
          <video
            ref={videoRef}
            muted
            playsInline
            autoPlay
            preload="auto"
            disablePictureInPicture
            onError={triggerFallback}
            className="absolute inset-0 w-full h-full object-cover pointer-events-none will-change-transform"
          />
          {phase === 'playing' && (
            <button
              type="button"
              onClick={skipIntro}
              className="absolute right-5 bottom-[max(20px,env(safe-area-inset-bottom))] sm:right-8 sm:bottom-8 z-10 inline-flex items-center min-h-[44px] px-3 font-futura text-[11px] tracking-[0.3em] uppercase text-white/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-thynkGreen rounded"
            >
              Skip intro
            </button>
          )}
        </>
      )}

      {isFallback && (
        <div className="absolute inset-0 flex flex-col items-center justify-center px-6">
          <div ref={staticMarkRef} className="w-[122px] h-[122px] sm:w-[150px] sm:h-[150px]">
            <StaticMark className="w-full h-full" />
          </div>
          <motion.span
            ref={wordmarkRef}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, ease: DOCK_EASE }}
            style={{ ...WORDMARK_STYLE, marginTop: '24px' }}
          >
            THYNK
          </motion.span>
        </div>
      )}

      {isDocking && (
        <>
          <motion.div
            initial={{ ...dockGeom.startMark, opacity: 1 }}
            animate={{ ...dockGeom.targetMark, opacity: 1 }}
            transition={{ duration: DOCK_S, ease: DOCK_EASE }}
            style={{ position: 'fixed', pointerEvents: 'none' }}
          >
            <StaticMark className="w-full h-full block" />
          </motion.div>
          <motion.span
            initial={{ left: dockGeom.startText.left, top: dockGeom.startText.top, scale: 1 }}
            animate={{
              left: dockGeom.targetText.left,
              top: dockGeom.targetText.top,
              scale: dockGeom.startText.height > 0 ? dockGeom.targetText.height / dockGeom.startText.height : 0.72,
            }}
            transition={{ duration: DOCK_S, ease: DOCK_EASE }}
            style={{ ...WORDMARK_STYLE, position: 'fixed', transformOrigin: 'top left', pointerEvents: 'none' }}
          >
            THYNK
          </motion.span>
        </>
      )}
    </motion.div>
  );
}
