// @ts-nocheck
'use client';

import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

const DOCK_EASE = [0.22, 1, 0.36, 1];
const DOCK_DURATION = 0.65; // ~650 ms continuous eased transition

/* ─── Static mark: the THYNK logo (thynkbrain.svg), same as the header ─── */
const T_LOGO_SRC = '/assets/brand/thynkbrain.svg';

function StaticTealT({ className = '', style = {} }) {
  return (
    <span className={`relative inline-block select-none ${className}`} style={style}>
      <img
        src={T_LOGO_SRC}
        alt="THYNK"
        draggable={false}
        className="pointer-events-none absolute inset-0 w-full h-full object-contain"
      />
    </span>
  );
}

/* ─── Extract Transparent Teal-T PNG + Exact On-Screen Box from Video ───── */
const LOADER_DESKTOP_SRC = '/Thynk-Lab-Videos/introdesktop.mp4';
const LOADER_MOBILE_SRC = '/Thynk-Lab-Videos/intromobile.mp4';

function extractMarkFromVideo(videoEl) {
  try {
    const vw = videoEl.videoWidth;
    const vh = videoEl.videoHeight;
    if (!vw || !vh) return null;

    const fullCanvas = document.createElement('canvas');
    fullCanvas.width = vw;
    fullCanvas.height = vh;
    const ctx = fullCanvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;

    ctx.drawImage(videoEl, 0, 0, vw, vh);
    const imgData = ctx.getImageData(0, 0, vw, vh);
    const d = imgData.data;

    // The liquid intro ends on a glass T over a dark, slightly grey stage
    // scattered with droplets. Find the T as the largest bright blob on a
    // coarse grid, so droplets and ripples never stretch the crop.
    const CELL = Math.max(4, Math.round(Math.max(vw, vh) / 320));
    const gw = Math.ceil(vw / CELL);
    const gh = Math.ceil(vh / CELL);
    const grid = new Uint8Array(gw * gh);
    for (let y = 0; y < vh; y++) {
      for (let x = 0; x < vw; x++) {
        const idx = (y * vw + x) * 4;
        if (Math.max(d[idx], d[idx + 1], d[idx + 2]) > 60) {
          grid[((y / CELL) | 0) * gw + ((x / CELL) | 0)] = 1;
        }
      }
    }

    const seen = new Uint8Array(gw * gh);
    const queue = new Int32Array(gw * gh);
    let best = null;
    for (let i = 0; i < grid.length; i++) {
      if (!grid[i] || seen[i]) continue;
      let head = 0, tail = 0, count = 0;
      let gx0 = gw, gy0 = gh, gx1 = 0, gy1 = 0;
      queue[tail++] = i;
      seen[i] = 1;
      while (head < tail) {
        const c = queue[head++];
        const cx = c % gw;
        const cy = (c / gw) | 0;
        count++;
        if (cx < gx0) gx0 = cx;
        if (cx > gx1) gx1 = cx;
        if (cy < gy0) gy0 = cy;
        if (cy > gy1) gy1 = cy;
        for (let dy = -1; dy <= 1; dy++) {
          const ny = cy + dy;
          if (ny < 0 || ny >= gh) continue;
          for (let dx = -1; dx <= 1; dx++) {
            const nx = cx + dx;
            if (nx < 0 || nx >= gw) continue;
            const n = ny * gw + nx;
            if (grid[n] && !seen[n]) {
              seen[n] = 1;
              queue[tail++] = n;
            }
          }
        }
      }
      if (!best || count > best.count) best = { count, gx0, gy0, gx1, gy1 };
    }

    if (!best || best.count < 40) return null;

    let minX = Math.max(0, best.gx0 * CELL - 4);
    let minY = Math.max(0, best.gy0 * CELL - 4);
    let maxX = Math.min(vw - 1, (best.gx1 + 1) * CELL + 4);
    let maxY = Math.min(vh - 1, (best.gy1 + 1) * CELL + 4);

    // Key the stage out of the crop: dark grey goes clear, the glass stays.
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const idx = (y * vw + x) * 4;
        const lum = Math.max(d[idx], d[idx + 1], d[idx + 2]);
        d[idx + 3] = lum <= 28 ? 0 : lum >= 70 ? 255 : Math.round(((lum - 28) / 42) * 255);
      }
    }

    ctx.putImageData(imgData, 0, 0);

    const cropW = maxX - minX + 1;
    const cropH = maxY - minY + 1;
    const cropCanvas = document.createElement('canvas');
    cropCanvas.width = cropW;
    cropCanvas.height = cropH;
    const cctx = cropCanvas.getContext('2d');
    if (!cctx) return null;
    cctx.drawImage(fullCanvas, minX, minY, cropW, cropH, 0, 0, cropW, cropH);

    // Map crop box into exact rendered on-screen pixel rect (full-screen object-cover math)
    const vRect = videoEl.getBoundingClientRect();
    const videoAspect = vw / vh;
    const boxAspect = vRect.width / Math.max(1, vRect.height);

    let renderW = vRect.width;
    let renderH = vRect.height;
    let offsetX = 0;
    let offsetY = 0;

    if (videoAspect > boxAspect) {
      // Video is wider than viewport: height fills 100%, width overflows & centers horizontally
      renderH = vRect.height;
      renderW = vRect.height * videoAspect;
      offsetX = (vRect.width - renderW) / 2;
    } else {
      // Video is taller than viewport: width fills 100%, height overflows & centers vertically
      renderW = vRect.width;
      renderH = vRect.width / videoAspect;
      offsetY = (vRect.height - renderH) / 2;
    }

    const screenRect = {
      left: vRect.left + offsetX + (minX / vw) * renderW,
      top: vRect.top + offsetY + (minY / vh) * renderH,
      width: (cropW / vw) * renderW,
      height: (cropH / vh) * renderH,
    };

    return {
      dataUrl: cropCanvas.toDataURL('image/png'),
      screenRect,
    };
  } catch (e) {
    return null;
  }
}

export default function PageLoader() {
  // Phases: 'playing' | 'wordmark' | 'fallback' | 'reduced' | 'reduced-fade' | 'dock' | 'done'
  const [phase, setPhase] = useState('playing');
  const [capturedT, setCapturedT] = useState(null);
  const [dockGeom, setDockGeom] = useState(null);
  const [fadingOutPair, setFadingOutPair] = useState(false);

  const videoRef = useRef(null);
  const staticMarkRef = useRef(null);
  const wordmarkRef = useRef(null);
  const capturedTRef = useRef(null);
  const pageReadyRef = useRef(false);
  const wordmarkDoneRef = useRef(false);
  const reducedMotionRef = useRef(false);
  const mountedRef = useRef(true);
  const dockStartedRef = useRef(false);

  const revealHeader = () => {
    if (typeof window !== 'undefined') {
      window.__thynkLoaderDone = true;
      window.dispatchEvent(new Event('thynk-loader-reveal-header'));
    }
  };

  const finishLoader = () => {
    revealHeader();
    if (mountedRef.current) {
      setPhase('done');
    }
  };

  /* ── Measure exact start & target header rects and kick off 650ms dock ── */
  const startDockTransition = () => {
    if (dockStartedRef.current || !mountedRef.current) return;
    dockStartedRef.current = true;

    // Reduced-motion path: fade directly into the header without moving elements
    if (reducedMotionRef.current) {
      revealHeader();
      setPhase('reduced-fade');
      setTimeout(() => finishLoader(), 380);
      return;
    }

    const targetMarkEl = document.querySelector('[data-header-mark="true"]');
    const targetTextEl = document.querySelector('[data-header-wordmark="true"]');
    const startTextEl = wordmarkRef.current;

    // Start rect for the teal T: exact extracted box from video, or static mark element
    let startMarkRect = capturedTRef.current?.screenRect || null;
    if (!startMarkRect && staticMarkRef.current) {
      const r = staticMarkRef.current.getBoundingClientRect();
      startMarkRect = { left: r.left, top: r.top, width: r.width, height: r.height };
    }
    if (!startMarkRect && videoRef.current) {
      const r = videoRef.current.getBoundingClientRect();
      const size = Math.min(r.width, r.height) * 0.55;
      startMarkRect = {
        left: r.left + (r.width - size) / 2,
        top: r.top + (r.height - size) / 2,
        width: size,
        height: size,
      };
    }

    const startTextRect = startTextEl
      ? startTextEl.getBoundingClientRect()
      : {
          left: window.innerWidth / 2 - 70,
          top: window.innerHeight / 2 + 80,
          width: 140,
          height: 24,
        };

    const targetMarkRect = targetMarkEl
      ? targetMarkEl.getBoundingClientRect()
      : { left: 56, top: 20, width: 44, height: 38 };

    const targetTextRect = targetTextEl
      ? targetTextEl.getBoundingClientRect()
      : { left: 114, top: 31, width: 105, height: 17 };

    setDockGeom({
      startMark: startMarkRect,
      targetMark: {
        left: targetMarkRect.left,
        top: targetMarkRect.top,
        width: targetMarkRect.width,
        height: targetMarkRect.height,
      },
      startText: {
        left: startTextRect.left,
        top: startTextRect.top,
        width: startTextRect.width,
        height: startTextRect.height,
      },
      targetText: {
        left: targetTextRect.left,
        top: targetTextRect.top,
        width: targetTextRect.width,
        height: targetTextRect.height,
      },
    });

    setPhase('dock');

    // Seamless handoff in the final 130ms of the 650ms transition
    setTimeout(() => {
      if (!mountedRef.current) return;
      revealHeader();
      setFadingOutPair(true);
    }, 520);

    setTimeout(() => {
      finishLoader();
    }, 680);
  };

  const maybeProceed = () => {
    if (pageReadyRef.current && wordmarkDoneRef.current) {
      startDockTransition();
    }
  };

  /* ── Page readiness, font readiness, reduced motion & playback bootstrap ─ */
  useEffect(() => {
    mountedRef.current = true;
    window.__thynkLoaderDone = false;
    window.dispatchEvent(new Event('thynk-loader-start'));

    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    reducedMotionRef.current = isReduced;

    let loadDone = document.readyState === 'complete';
    let fontsDone = !document.fonts;

    const markPageReady = () => {
      if (loadDone && fontsDone && !pageReadyRef.current) {
        pageReadyRef.current = true;
        maybeProceed();
      }
    };

    const onWindowLoad = () => {
      loadDone = true;
      markPageReady();
    };

    if (!loadDone) {
      window.addEventListener('load', onWindowLoad);
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        fontsDone = true;
        markPageReady();
      });
    }

    // Safety cap so slow third-party resources never trap the loader
    const readyCap = setTimeout(() => {
      loadDone = true;
      fontsDone = true;
      markPageReady();
    }, 2600);

    if (isReduced) {
      setPhase('reduced');
      const minHold = setTimeout(() => {
        wordmarkDoneRef.current = true;
        maybeProceed();
      }, 480);

      return () => {
        mountedRef.current = false;
        clearTimeout(readyCap);
        clearTimeout(minHold);
        window.removeEventListener('load', onWindowLoad);
        revealHeader();
      };
    }

    // Play the loader once, muted and inline: portrait 9:16 cut on portrait
    // screens (phones, upright tablets), 16:9 cut everywhere else.
    const v = videoRef.current;
    let fallbackTimer = null;

    if (v) {
      const isPortrait = window.matchMedia('(max-aspect-ratio: 1/1)').matches;
      v.src = isPortrait ? LOADER_MOBILE_SRC : LOADER_DESKTOP_SRC;
      // Both cuts end with the T near the left edge. When the screen is
      // narrower than the video, object-cover trims the sides, so bias the
      // crop to the right to keep the T whole.
      v.style.objectPosition = '25% 50%';
      v.muted = true;
      v.play().catch(() => {
        if (mountedRef.current && !dockStartedRef.current) {
          triggerStaticFallback();
        }
      });

      // Fallback if video fails to load metadata within 2.5s
      fallbackTimer = setTimeout(() => {
        if (mountedRef.current && v.readyState === 0 && !dockStartedRef.current) {
          triggerStaticFallback();
        }
      }, 2500);
    }

    return () => {
      mountedRef.current = false;
      clearTimeout(readyCap);
      if (fallbackTimer) clearTimeout(fallbackTimer);
      window.removeEventListener('load', onWindowLoad);
      revealHeader();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const triggerStaticFallback = () => {
    if (dockStartedRef.current) return;
    setPhase('fallback');
    setTimeout(() => {
      wordmarkDoneRef.current = true;
      maybeProceed();
    }, 520);
  };

  const handleVideoEnded = () => {
    const v = videoRef.current;
    if (v) {
      v.pause();
      const extracted = extractMarkFromVideo(v);
      if (extracted) {
        capturedTRef.current = extracted;
        setCapturedT(extracted);
      }
    }
    setPhase('wordmark');
    setTimeout(() => {
      wordmarkDoneRef.current = true;
      maybeProceed();
    }, 520);
  };

  /* ── Skip: a click, tap or key press jumps to the film's last frame, so the
        usual T-extraction and dock still run (just sooner). ── */
  const skippedRef = useRef(false);
  const skipIntro = () => {
    if (skippedRef.current || dockStartedRef.current) return;
    skippedRef.current = true;
    const v = videoRef.current;
    if (v && Number.isFinite(v.duration) && v.duration > 0.2) {
      try {
        v.currentTime = Math.max(0, v.duration - 0.05);
        v.play().catch(() => {});
        return;
      } catch (e) {}
    }
    triggerStaticFallback();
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

  const isDocking = phase === 'dock' && dockGeom;
  const isReducedFade = phase === 'reduced-fade';
  const showWordmark = phase === 'wordmark' || phase === 'fallback' || phase === 'reduced' || isReducedFade;
  const showStaticT = phase === 'fallback' || phase === 'reduced' || isReducedFade;

  return (
    <div
      className="fixed inset-0 z-[9999] select-none overflow-hidden"
      style={{
        width: '100vw',
        height: '100dvh',
        pointerEvents: isDocking || isReducedFade ? 'none' : 'auto',
      }}
    >
      {/* ── Full-screen black overlay — fades out during 650ms travel ── */}
      <motion.div
        className="absolute inset-0 w-full h-full bg-black"
        initial={{ opacity: 1 }}
        animate={{ opacity: isDocking || isReducedFade ? 0 : 1 }}
        transition={{
          duration: isReducedFade ? 0.35 : DOCK_DURATION,
          ease: DOCK_EASE,
        }}
      />

      {/* ── Full-screen video stage + wordmark directly below the formed T ── */}
      {!isDocking && (
        <motion.div
          className="absolute inset-0 w-full h-full"
          initial={{ opacity: 1 }}
          animate={{ opacity: isReducedFade ? 0 : 1 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
        >
          {!showStaticT ? (
            <>
              {/* Full-screen edge-to-edge loader video */}
              <video
                ref={videoRef}
                muted
                playsInline
                autoPlay
                preload="auto"
                disablePictureInPicture
                onEnded={handleVideoEnded}
                onError={triggerStaticFallback}
                className="absolute inset-0 w-full h-full object-cover pointer-events-none"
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

              {/* Live HTML wordmark "THYNK" positioned directly below the formed teal T */}
              <motion.span
                ref={wordmarkRef}
                initial={{ opacity: 0, x: '-50%', y: 8 }}
                animate={
                  showWordmark
                    ? { opacity: 1, x: '-50%', y: 0 }
                    : { opacity: 0, x: '-50%', y: 8 }
                }
                transition={{ duration: 0.42, ease: DOCK_EASE }}
                style={{
                  position: 'fixed',
                  left: capturedT
                    ? `max(${capturedT.screenRect.left + capturedT.screenRect.width / 2}px, 4.5em)`
                    : '50%',
                  top: capturedT
                    ? `${Math.min(
                        typeof window !== 'undefined' ? window.innerHeight - 56 : 700,
                        capturedT.screenRect.top + capturedT.screenRect.height + 24
                      )}px`
                    : '64%',
                  fontFamily: "'Syncopate', sans-serif",
                  fontWeight: 700,
                  color: '#FFFFFF',
                  textTransform: 'uppercase',
                  letterSpacing: '0.2em',
                  fontSize: 'clamp(16px, 2.2vw, 24px)',
                  lineHeight: 1,
                  whiteSpace: 'nowrap',
                  pointerEvents: 'none',
                }}
              >
                THYNK
              </motion.span>
            </>
          ) : (
            /* Full-screen fallback / reduced-motion stage */
            <div className="absolute inset-0 w-full h-full flex flex-col items-center justify-center px-6">
              <div
                ref={staticMarkRef}
                className="w-[122px] h-[122px] sm:w-[150px] sm:h-[150px] flex items-center justify-center"
              >
                <StaticTealT className="w-full h-full" />
              </div>

              <motion.span
                ref={wordmarkRef}
                initial={{ opacity: 0, y: 8 }}
                animate={showWordmark ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
                transition={{ duration: 0.42, ease: DOCK_EASE }}
                style={{
                  fontFamily: "'Syncopate', sans-serif",
                  fontWeight: 700,
                  color: '#FFFFFF',
                  textTransform: 'uppercase',
                  letterSpacing: '0.2em',
                  fontSize: 'clamp(16px, 2.2vw, 24px)',
                  lineHeight: 1,
                  marginTop: '24px',
                }}
              >
                THYNK
              </motion.span>
            </div>
          )}
        </motion.div>
      )}

      {/* ── Docking transition: separate transparent teal T & Syncopate wordmark ── */}
      {isDocking && (
        <>
          {/* 1. Separate transparent teal T moving & scaling from centre to top-left header */}
          <motion.div
            initial={{
              left: dockGeom.startMark.left,
              top: dockGeom.startMark.top,
              width: dockGeom.startMark.width,
              height: dockGeom.startMark.height,
              opacity: 1,
            }}
            animate={{
              left: dockGeom.targetMark.left,
              top: dockGeom.targetMark.top,
              width: dockGeom.targetMark.width,
              height: dockGeom.targetMark.height,
              opacity: fadingOutPair ? 0 : 1,
            }}
            transition={{
              left: { duration: DOCK_DURATION, ease: DOCK_EASE },
              top: { duration: DOCK_DURATION, ease: DOCK_EASE },
              width: { duration: DOCK_DURATION, ease: DOCK_EASE },
              height: { duration: DOCK_DURATION, ease: DOCK_EASE },
              opacity: { duration: 0.14, ease: 'easeOut' },
            }}
            style={{ position: 'fixed', pointerEvents: 'none', willChange: 'left, top, width, height, opacity' }}
          >
            {/* The glass T from the film melts into the logo as it flies,
                so it lands looking exactly like the header mark. */}
            <motion.div
              className="absolute inset-0"
              initial={{ opacity: capturedT?.dataUrl ? 0 : 1 }}
              animate={{ opacity: 1 }}
              transition={{ duration: DOCK_DURATION * 0.8, ease: 'easeInOut' }}
            >
              <StaticTealT className="absolute inset-0 w-full h-full block" />
            </motion.div>
            {capturedT?.dataUrl && (
              <motion.img
                src={capturedT.dataUrl}
                alt=""
                aria-hidden="true"
                draggable={false}
                initial={{ opacity: 1 }}
                animate={{ opacity: 0 }}
                transition={{ duration: DOCK_DURATION * 0.8, ease: 'easeInOut' }}
                className="absolute inset-0 w-full h-full object-contain block"
              />
            )}
          </motion.div>

          {/* 2. Separate live "THYNK" wordmark shifting from below the T to beside it in header */}
          <motion.span
            initial={{
              left: dockGeom.startText.left,
              top: dockGeom.startText.top,
              scale: 1,
              opacity: 1,
            }}
            animate={{
              left: dockGeom.targetText.left,
              top: dockGeom.targetText.top,
              scale:
                dockGeom.startText.height > 0
                  ? dockGeom.targetText.height / dockGeom.startText.height
                  : 0.72,
              opacity: fadingOutPair ? 0 : 1,
            }}
            transition={{
              left: { duration: DOCK_DURATION, ease: DOCK_EASE },
              top: { duration: DOCK_DURATION, ease: DOCK_EASE },
              scale: { duration: DOCK_DURATION, ease: DOCK_EASE },
              opacity: { duration: 0.14, ease: 'easeOut' },
            }}
            style={{
              position: 'fixed',
              transformOrigin: 'top left',
              fontFamily: "'Syncopate', sans-serif",
              fontWeight: 700,
              color: '#FFFFFF',
              textTransform: 'uppercase',
              letterSpacing: '0.2em',
              fontSize: 'clamp(16px, 2.2vw, 24px)',
              lineHeight: 1,
              whiteSpace: 'nowrap',
              pointerEvents: 'none',
              willChange: 'left, top, transform, opacity',
            }}
          >
            THYNK
          </motion.span>
        </>
      )}
    </div>
  );
}
