// @ts-nocheck
'use client';
import { motion } from 'framer-motion';
import { useRef, useState, useEffect } from 'react';
import Link from 'next/link';
import ThynkLogo from './ThynkLogo';

const FADE_SEC = 1.2; // Smooth optical crossfade window to eliminate loop seam

export default function Hero() {
  const heroRef = useRef(null);
  const videoARef = useRef(null);
  const videoBRef = useRef(null);
  const soundOnRef = useRef(false);
  const activeIdxRef = useRef(0);
  const [soundOn, setSoundOn] = useState(false);

  useEffect(() => {
    const hero = heroRef.current;
    const videoA = videoARef.current;
    const videoB = videoBRef.current;
    if (!hero || !videoA || !videoB) return;

    const videos = [videoA, videoB];
    const getActive = () => videos[activeIdxRef.current];
    const getStandby = () => videos[1 - activeIdxRef.current];

    let isScrubbing = false;
    let isCrossfading = false;
    let fadeAlpha = 0;
    let lastPointerX = null;
    let virtualTime = 0;
    let scrubRafId = null;
    let loopRafId = null;
    let idleTimer = null;
    let pendingTime = null;
    let resumeAfterSeek = false;

    const getSeekRange = (v) => {
      if (v.seekable && v.seekable.length > 0) {
        const start = v.seekable.start(0);
        const end = v.seekable.end(v.seekable.length - 1);
        if (Number.isFinite(start) && Number.isFinite(end) && end > start) {
          return { start, end };
        }
      }
      if (Number.isFinite(v.duration) && v.duration > 0) {
        return { start: 0, end: v.duration };
      }
      return null;
    };

    const safeSeekTarget = (time, range) => {
      const safeEnd = range.end - range.start > 0.05 ? range.end - 0.03 : range.end;
      return Math.max(range.start, Math.min(safeEnd, time));
    };

    const clearIdleTimer = () => {
      if (idleTimer !== null) {
        clearTimeout(idleTimer);
        idleTimer = null;
      }
    };

    const clearScrubRaf = () => {
      if (scrubRafId !== null) {
        cancelAnimationFrame(scrubRafId);
        scrubRafId = null;
      }
    };

    const finishSwap = (promoteStandby) => {
      const active = getActive();
      const standby = getStandby();

      if (promoteStandby) {
        standby.style.opacity = '1';
        standby.style.zIndex = '0';
        standby.muted = !soundOnRef.current;

        active.pause();
        active.style.opacity = '0';
        active.style.zIndex = '0';
        active.muted = true;
        try {
          active.currentTime = 0;
        } catch (e) {}

        activeIdxRef.current = 1 - activeIdxRef.current;
      } else {
        active.style.opacity = '1';
        active.style.zIndex = '0';
        active.muted = !soundOnRef.current;

        standby.pause();
        standby.style.opacity = '0';
        standby.style.zIndex = '0';
        standby.muted = true;
        try {
          standby.currentTime = 0;
        } catch (e) {}
      }

      isCrossfading = false;
      fadeAlpha = 0;
    };

    /* ── Seamless dual-video crossfade loop monitor ─────────────────────── */
    const loopMonitorTick = () => {
      loopRafId = requestAnimationFrame(loopMonitorTick);

      if (isScrubbing) return;

      const active = getActive();
      const standby = getStandby();
      const range = getSeekRange(active);
      if (!range) return;

      const span = range.end - range.start;
      const fadeDur = Math.min(FADE_SEC, span * 0.35);
      const fadeStart = range.end - fadeDur;

      // Ensure active keeps playing if browser paused unexpectedly
      if (active.paused && !resumeAfterSeek && active.readyState >= 2) {
        active.play().catch(() => {});
      }

      if (!isCrossfading && active.currentTime >= fadeStart) {
        isCrossfading = true;
        fadeAlpha = 0;
        standby.muted = true;
        try {
          standby.currentTime = range.start;
        } catch (e) {}
        standby.style.zIndex = '1';
        standby.style.opacity = '0';
        active.style.zIndex = '0';
        active.style.opacity = '1';
        standby.play().catch(() => {});
      }

      if (isCrossfading) {
        const raw = (active.currentTime - fadeStart) / Math.max(0.05, fadeDur);
        const progress = Math.max(0, Math.min(1, raw));
        // Smoothstep easing for an invisible optical dissolve
        fadeAlpha = progress * progress * (3 - 2 * progress);
        standby.style.opacity = fadeAlpha.toFixed(4);

        if (progress >= 0.985 || active.ended || active.currentTime >= range.end - 0.04) {
          finishSwap(true);
        }
      }
    };

    const resumePlayback = () => {
      clearIdleTimer();
      clearScrubRaf();
      pendingTime = null;
      isScrubbing = false;
      lastPointerX = null;

      const active = getActive();
      if (active.seeking) {
        resumeAfterSeek = true;
      } else {
        resumeAfterSeek = false;
        active.play().catch(() => {});
      }
    };

    const flushScrub = () => {
      scrubRafId = null;
      if (!isScrubbing) return;
      const active = getActive();
      const range = getSeekRange(active);
      if (!range) return;

      const target = safeSeekTarget(virtualTime, range);
      if (active.seeking) {
        pendingTime = target;
        return;
      }
      if (Math.abs(active.currentTime - target) > 0.004) {
        pendingTime = null;
        active.currentTime = target;
      }
    };

    const makeSeekedHandler = (videoEl) => () => {
      if (videoEl !== getActive()) return;
      if (isScrubbing && pendingTime !== null) {
        const next = pendingTime;
        pendingTime = null;
        if (Math.abs(videoEl.currentTime - next) > 0.004) {
          videoEl.currentTime = next;
          return;
        }
      }
      if (!isScrubbing && resumeAfterSeek) {
        resumeAfterSeek = false;
        videoEl.play().catch(() => {});
      }
    };

    const handleSeekedA = makeSeekedHandler(videoA);
    const handleSeekedB = makeSeekedHandler(videoB);

    const handleEnded = (videoEl) => () => {
      if (isScrubbing) return;
      if (videoEl === getActive()) {
        if (isCrossfading) {
          finishSwap(true);
        } else {
          try {
            videoEl.currentTime = 0;
          } catch (e) {}
          videoEl.play().catch(() => {});
        }
      }
    };

    const handleEndedA = handleEnded(videoA);
    const handleEndedB = handleEnded(videoB);

    const handleReadyA = () => {
      if (!isScrubbing && activeIdxRef.current === 0 && videoA.paused) {
        videoA.play().catch(() => {});
      }
    };

    const handlePointerMove = (e) => {
      // Keep touch devices looping continuously without pointer scrubbing
      if (e.pointerType === 'touch') return;

      const rect = hero.getBoundingClientRect();
      if (rect.width <= 0) return;

      // If pointer enters during a crossfade, settle cleanly to whichever video is dominant
      if (isCrossfading) {
        finishSwap(fadeAlpha >= 0.5);
      }

      const active = getActive();
      const range = getSeekRange(active);
      if (!range) return;

      // First pointer movement inside hero: anchor to current frame (zero jump)
      if (!isScrubbing || lastPointerX === null) {
        isScrubbing = true;
        resumeAfterSeek = false;
        pendingTime = null;
        lastPointerX = e.clientX;
        virtualTime = active.currentTime;
        active.pause();
        clearIdleTimer();
        idleTimer = setTimeout(resumePlayback, 300);
        return;
      }

      const dx = e.clientX - lastPointerX;
      if (Math.abs(dx) < 0.5) return;
      lastPointerX = e.clientX;

      const span = range.end - range.start;
      const deltaTime = (dx / rect.width) * span;
      virtualTime =
        range.start + ((((virtualTime - range.start + deltaTime) % span) + span) % span);

      if (scrubRafId === null) {
        scrubRafId = requestAnimationFrame(flushScrub);
      }

      clearIdleTimer();
      idleTimer = setTimeout(resumePlayback, 300);
    };

    const handlePointerLeave = (e) => {
      if (e.pointerType === 'touch') return;
      if (isScrubbing) {
        resumePlayback();
      }
    };

    // Initial layer setup
    videoA.muted = true;
    videoB.muted = true;
    videoA.style.opacity = '1';
    videoA.style.zIndex = '0';
    videoB.style.opacity = '0';
    videoB.style.zIndex = '0';
    videoB.pause();

    videoA.play().catch(() => {});

    videoA.addEventListener('loadedmetadata', handleReadyA);
    videoA.addEventListener('canplay', handleReadyA);
    videoA.addEventListener('seeked', handleSeekedA);
    videoB.addEventListener('seeked', handleSeekedB);
    videoA.addEventListener('ended', handleEndedA);
    videoB.addEventListener('ended', handleEndedB);

    hero.addEventListener('pointermove', handlePointerMove, { passive: true });
    hero.addEventListener('pointerleave', handlePointerLeave, { passive: true });

    loopRafId = requestAnimationFrame(loopMonitorTick);

    return () => {
      clearIdleTimer();
      clearScrubRaf();
      if (loopRafId !== null) cancelAnimationFrame(loopRafId);
      videoA.removeEventListener('loadedmetadata', handleReadyA);
      videoA.removeEventListener('canplay', handleReadyA);
      videoA.removeEventListener('seeked', handleSeekedA);
      videoB.removeEventListener('seeked', handleSeekedB);
      videoA.removeEventListener('ended', handleEndedA);
      videoB.removeEventListener('ended', handleEndedB);
      hero.removeEventListener('pointermove', handlePointerMove);
      hero.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, []);

  const fadeUp = (delay = 0) => ({
    initial: { opacity: 0, y: 40 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] },
  });

  function toggleSound() {
    const next = !soundOn;
    soundOnRef.current = next;
    setSoundOn(next);
    const videos = [videoARef.current, videoBRef.current];
    const active = videos[activeIdxRef.current];
    const standby = videos[1 - activeIdxRef.current];
    if (active) active.muted = !next;
    if (standby) standby.muted = true;
  }

  return (
    <section
      ref={heroRef}
      className="relative min-h-screen flex flex-col overflow-hidden bg-black"
    >
      {/* ── DUAL-LAYER SEAMLESS CROSSFADE BACKGROUND VIDEO ── */}
      <video
        ref={videoARef}
        autoPlay
        muted
        playsInline
        preload="auto"
        disablePictureInPicture
        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        style={{ zIndex: 0, opacity: 1 }}
      >
        <source src="/Thynk-Lab-Videos/home.mp4?v=2" type="video/mp4" />
        <source src="/assets/home/home.mp4?v=2" type="video/mp4" />
      </video>

      <video
        ref={videoBRef}
        muted
        playsInline
        preload="auto"
        disablePictureInPicture
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        style={{ zIndex: 0, opacity: 0 }}
      >
        <source src="/Thynk-Lab-Videos/home.mp4?v=2" type="video/mp4" />
        <source src="/assets/home/home.mp4?v=2" type="video/mp4" />
      </video>

      {/* Subtle left & bottom legibility scrim — keeps both awards clearly visible on the right */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          zIndex: 2,
          background:
            'linear-gradient(to right, rgba(0,0,0,0.46) 0%, rgba(0,0,0,0.16) 46%, rgba(0,0,0,0.04) 100%), linear-gradient(to bottom, rgba(0,0,0,0.32) 0%, rgba(0,0,0,0.06) 48%, rgba(0,0,0,0.68) 100%)',
        }}
      />

      {/* ── SOUND TOGGLE ── */}
      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6, duration: 0.6 }}
        onClick={toggleSound}
        className="absolute top-24 right-8 md:right-14 z-20 flex items-center gap-2 group"
        aria-label={soundOn ? 'Mute audio' : 'Unmute audio'}
      >
        <span className="flex items-end gap-[3px] h-4">
          {[1, 0.5, 0.8, 0.3, 1].map((h, i) => (
            <span
              key={i}
              className="w-[2px] rounded-full bg-white/50 group-hover:bg-thynkGreen transition-colors duration-300"
              style={{
                height: `${h * 100}%`,
                animation: soundOn
                  ? `soundBar 0.8s ease-in-out ${i * 0.1}s infinite alternate`
                  : 'none',
              }}
            />
          ))}
        </span>
        <span className="text-[10px] tracking-[0.25em] uppercase text-white/50 group-hover:text-thynkGreen transition-colors duration-300">
          {soundOn ? 'Sound\u00a0on' : 'Sound\u00a0off'}
        </span>
      </motion.button>

      <style>{`
        @keyframes soundBar {
          from { transform: scaleY(0.4); }
          to   { transform: scaleY(1.0); }
        }
      `}</style>

      {/* ── HERO BODY (left-aligned column — keeps both awards unobstructed on the right) ── */}
      <div className="relative z-10 flex flex-col justify-center flex-1 px-8 md:px-16 pb-20 pt-28 md:pt-32 max-w-[100vw]">
        <div className="w-full md:max-w-[46%] lg:max-w-[45%]">
          <motion.p {...fadeUp(0.2)} className="w-fit bg-thynkRed text-black px-2.5 py-1 text-[10px] md:text-[11px] tracking-[0.3em] uppercase mb-5">
            Multidisciplinary Creative Studio
          </motion.p>

          <div className="relative">
          {/* Brutalist award stamp — sits in the gap right of BEYOND */}
          <motion.div
            initial={{ opacity: 0, scale: 1.25, rotate: -14 }}
            animate={{ opacity: 1, scale: 1, rotate: -8 }}
            transition={{ duration: 0.35, delay: 1.1, ease: [0.16, 1, 0.3, 1] }}
            aria-hidden="true"
            className="hidden md:flex absolute z-10 left-[68%] top-[22%] flex-col whitespace-nowrap items-center border-[3px] border-thynkRed text-thynkRed px-4 py-2 font-futura font-bold uppercase leading-none pointer-events-none select-none"
          >
            <span className="text-[clamp(14px,1.5vw,22px)] tracking-[0.12em]">2× Winner</span>
            <span className="mt-1.5 pt-1.5 border-t-2 border-thynkRed text-[10px] tracking-[0.25em]">Luxury Packaging Awards</span>
          </motion.div>
          <h1 className="overflow-hidden" aria-label="We think beyond the obvious.">
            <motion.span
              initial={{ opacity: 0, y: 60 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.0, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
              aria-hidden="true"
              className="block text-[10vw] sm:text-[7vw] md:text-[4.6vw] font-bold leading-[0.94] tracking-tight text-white uppercase"
            >
              WE TH<span className="relative inline-block">
                <span className="opacity-30">I</span>
                <span
                  className="absolute inset-0 flex items-center justify-center font-bold text-thynkRed"
                  style={{ fontSize: '0.9em', lineHeight: 1 }}
                >
                  ×
                </span>
              </span>YNK
            </motion.span>

            <motion.span
              initial={{ opacity: 0, y: 60 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.0, delay: 0.38, ease: [0.16, 1, 0.3, 1] }}
              aria-hidden="true"
              className="block text-[10vw] sm:text-[7vw] md:text-[4.6vw] font-bold leading-[0.94] tracking-tight text-white uppercase"
            >
              BEYOND
            </motion.span>

            <motion.span
              initial={{ opacity: 0, y: 60 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.0, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
              aria-hidden="true"
              className="block text-[10vw] sm:text-[7vw] md:text-[4.6vw] font-bold leading-[0.94] tracking-tight text-white uppercase"
            >
              THE OBVIOUS<span className="text-thynkRed">.</span>
            </motion.span>
          </h1>
          </div>

          <motion.p
            {...fadeUp(0.75)}
            className="mt-7 text-white/60 text-xs sm:text-sm max-w-sm leading-relaxed tracking-wide"
          >
            THYNK is a multidisciplinary creative and product design studio working across physical products,
            digital experiences, brands and intelligent systems.
          </motion.p>

          <motion.div {...fadeUp(0.9)} className="mt-7 flex flex-col items-start">
            <Link
              href="/contact"
              className="group inline-flex items-center gap-3 px-6 py-3 border border-thynkGreen text-thynkGreen text-[11px] tracking-[0.25em] uppercase hover:bg-thynkGreen hover:text-black transition-all duration-300"
            >
              <span>Start a Project</span>
              <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
            </Link>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.4, duration: 1 }}
          className="absolute bottom-5 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 pointer-events-none"
        >
          <span className="text-[10px] tracking-[0.3em] uppercase text-white/50">Scroll</span>
          <div className="w-px h-7 bg-gradient-to-b from-white/30 to-transparent" />
        </motion.div>
      </div>

      {/* ── MANIFESTO STRIP ── */}
      <div className="relative z-10 border-t border-white/10 px-8 md:px-16 py-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <motion.div {...fadeUp(1.2)} className="flex items-center gap-5">
          <ThynkLogo variant="mark" size="sm" glow />
          <p className="text-[10px] tracking-[0.3em] uppercase text-white/50">© THYNK 2026</p>
        </motion.div>
        <motion.p {...fadeUp(1.3)} className="text-[10px] tracking-[0.3em] uppercase text-white/50">
          London · International
        </motion.p>
      </div>
    </section>
  );
}
