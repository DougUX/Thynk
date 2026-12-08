// @ts-nocheck
'use client';

import { useEffect, useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';

interface AboutVisualProps {
  src?: string;
  /** Optional video: src becomes its poster. Plays on hover (desktop) or
   *  while on screen (touch), and pauses once it scrolls out of view. */
  video?: string;
  label?: string;
  caption?: string;
  height?: string;
  objectPosition?: string;
}

export default function AboutVisual({
  src,
  video,
  label = 'Physical Product — Perfume Bottle / Hero Image',
  caption,
  height = '70vh',
  objectPosition = 'center center',
}: AboutVisualProps) {
  const ref = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hovering = useRef(false);
  const visible = useRef(false);
  const canHover = useRef(true);

  const play = () => {
    const v = videoRef.current;
    if (!v) return;
    const p = v.play();
    if (p && p.catch) p.catch(() => {});
  };
  const pause = () => videoRef.current?.pause();

  useEffect(() => {
    if (!video || !ref.current) return;
    canHover.current = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const io = new IntersectionObserver(
      ([entry]) => {
        visible.current = entry.isIntersecting;
        if (!entry.isIntersecting) pause();
        else if (!canHover.current || hovering.current) play();
      },
      { threshold: 0.35 },
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, [video]);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const reduce = useReducedMotion();
  // Always zoomed to 1.1+ so the ±4% drift never shows an edge.
  const scale = useTransform(scrollYProgress, [0, 0.55, 1], [1.16, 1.1, 1.1]);
  // Scroll-linked "aperture": the frame opens from a narrower window to full
  // bleed as it rises into view, and the image drifts a touch slower than the
  // page (parallax).
  const clipPath = useTransform(
    scrollYProgress,
    [0, 0.42],
    ['inset(9% 7% 9% 7%)', 'inset(0% 0% 0% 0%)'],
  );
  const y = useTransform(scrollYProgress, [0, 1], ['-4%', '4%']);

  return (
    <motion.div
      ref={ref}
      className="w-full overflow-hidden relative border-y border-white/10 bg-[#060608]"
      style={{ height, clipPath: reduce ? undefined : clipPath }}
      data-cursor={video ? 'play' : undefined}
      onPointerEnter={
        video
          ? (e) => {
              if (e.pointerType !== 'mouse') return;
              hovering.current = true;
              if (visible.current) play();
            }
          : undefined
      }
      onPointerLeave={
        video
          ? (e) => {
              if (e.pointerType !== 'mouse') return;
              hovering.current = false;
              pause();
            }
          : undefined
      }
    >
      <motion.div
        className="w-full h-full relative"
        style={reduce ? undefined : { scale, y }}
      >
        {video ? (
          <video
            ref={videoRef}
            src={video}
            poster={src}
            muted
            loop
            playsInline
            preload="metadata"
            aria-label={label}
            className="w-full h-full object-cover"
            style={{ objectPosition }}
          />
        ) : src ? (
          <img
            src={src}
            alt={label}
            loading="lazy"
            className="w-full h-full object-cover"
            style={{ objectPosition }}
          />
        ) : (
          <div className="w-full h-full bg-zinc-900 flex items-center justify-center">
            <p className="text-white/50 text-xs tracking-[0.3em] uppercase font-futura">
              {label}
            </p>
          </div>
        )}
      </motion.div>

      {/* Subtle top/bottom vignette + studio caption */}
      {src && (
        <>
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(to bottom, rgba(0,0,0,0.28) 0%, transparent 25%, transparent 65%, rgba(0,0,0,0.68) 100%)',
            }}
          />
          <div className="absolute bottom-6 left-8 md:left-16 right-8 flex items-center justify-between pointer-events-none">
            <span className="flex items-center gap-2.5 text-white/75 text-[10px] tracking-[0.3em] uppercase font-futura">
              <span className="w-1.5 h-1.5 bg-thynkRed" />
              <span>{caption || label}</span>
            </span>
          </div>
        </>
      )}
    </motion.div>
  );
}
