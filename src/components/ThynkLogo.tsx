// @ts-nocheck
'use client';

import { useId } from 'react';

/* ───────────────────────────────────────────────────────────────────────────
   ThynkLogo — Sculptural metallic ribbon T/Y emblem & wordmark
   ───────────────────────────────────────────────────────────────────────────
   Uses /assets/brand/thynk-logo.jpg with a lightweight SVG feColorMatrix
   luma-to-alpha key so the pure black backdrop becomes true alpha transparency
   even inside Framer Motion transforms, opacity animations, and over video.

   Variants:
   - "horizontal": Cropped 3D chrome T/Y emblem + wide-tracked THYNK wordmark
                   (for fixed SiteHeader & full-screen Menu)
   - "mark":       Pure cropped 3D chrome T/Y emblem
                   (for Hero centerpiece & watermarks)
   - "stacked":    Full stacked 3D chrome T/Y emblem + original THYNK lockup
                   (for PageLoader & Footer signature)
   ─────────────────────────────────────────────────────────────────────────── */

function ChromeKeyFilter({ id }: { id: string }) {
  return (
    <svg
      aria-hidden="true"
      width="0"
      height="0"
      style={{ position: 'absolute', width: 0, height: 0, pointerEvents: 'none' }}
    >
      <defs>
        <filter id={id} colorInterpolationFilters="sRGB">
          <feColorMatrix
            type="matrix"
            values="
              1.06 0 0 0 0
              0 1.06 0 0 0
              0 0 1.06 0 0
              1.18 1.18 1.18 0 -0.14"
          />
        </filter>
      </defs>
    </svg>
  );
}

export default function ThynkLogo({
  variant = 'horizontal',
  size = 'md',
  glow = false,
  headerBrand = false,
  brandTab = false,
  className = '',
}: {
  variant?: 'horizontal' | 'mark' | 'stacked';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  glow?: boolean;
  headerBrand?: boolean;
  brandTab?: boolean;
  className?: string;
}) {
  const rawId = useId();
  const filterId = `thynk-chrome-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  if (variant === 'mark') {
    const dims = {
      sm: 'w-9 h-[31px]',
      md: 'w-12 h-[42px]',
      lg: 'w-20 h-[70px]',
      xl: 'w-28 h-[97px] sm:w-36 sm:h-[125px]',
    }[size];

    return (
      <span className={`relative inline-block select-none ${dims} ${className}`}>
        <ChromeKeyFilter id={filterId} />
        {glow && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-5 rounded-full blur-2xl opacity-50"
            style={{
              background:
                'radial-gradient(circle, rgba(255,255,255,0.42) 0%, rgba(3,255,209,0.18) 55%, transparent 78%)',
            }}
          />
        )}
        <span className="relative block w-full h-full overflow-hidden">
          <img
            src="/assets/brand/thynk-logo.jpg"
            alt="THYNK"
            draggable={false}
            className="pointer-events-none max-w-none"
            style={{
              position: 'absolute',
              width: '310%',
              height: 'auto',
              left: '50%',
              top: '50%',
              transform: 'translate(-50%, -42.5%)',
              filter: `url(#${filterId}) drop-shadow(0 6px 24px rgba(0,0,0,0.45))`,
            }}
          />
        </span>
      </span>
    );
  }

  if (variant === 'stacked') {
    const widths = {
      sm: 'w-32',
      md: 'w-44 sm:w-52',
      lg: 'w-60 sm:w-72',
      xl: 'w-72 sm:w-96',
    }[size];

    return (
      <span className={`relative inline-block aspect-[3/2] select-none ${widths} ${className}`}>
        <ChromeKeyFilter id={filterId} />
        {glow && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-6 rounded-full blur-3xl opacity-40"
            style={{
              background:
                'radial-gradient(ellipse at 50% 45%, rgba(255,255,255,0.34) 0%, rgba(3,255,209,0.16) 52%, transparent 75%)',
            }}
          />
        )}
        <span className="relative block w-full h-full overflow-hidden">
          <img
            src="/assets/brand/thynk-logo.jpg"
            alt="THYNK"
            draggable={false}
            className="pointer-events-none max-w-none"
            style={{
              position: 'absolute',
              width: '192%',
              height: 'auto',
              left: '50%',
              top: '50%',
              transform: 'translate(-50%, -47.5%)',
              filter: `url(#${filterId})`,
            }}
          />
        </span>
      </span>
    );
  }

  // Default: "horizontal" — sculpted chrome T/Y emblem + sleek wide-tracked THYNK wordmark
  return (
    <span className={`group/logo inline-flex items-center gap-2.5 sm:gap-3.5 select-none ${className}`}>
      <ChromeKeyFilter id={filterId} />
      <span className="relative flex flex-shrink-0">
      <span
        data-header-mark={headerBrand ? 'true' : undefined}
        className="relative w-10 h-[35px] md:w-11 md:h-[38px] overflow-hidden flex-shrink-0"
      >
        {glow && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-2 rounded-full blur-lg opacity-0 group-hover/logo:opacity-65 transition-opacity duration-500"
            style={{
              background:
                'radial-gradient(circle, rgba(255,255,255,0.45) 0%, rgba(3,255,209,0.24) 60%, transparent 80%)',
            }}
          />
        )}
        <img
          src="/assets/brand/thynk-logo.jpg"
          alt="THYNK Emblem"
          draggable={false}
          className="pointer-events-none max-w-none transition-transform duration-500 group-hover/logo:scale-[1.06]"
          style={{
            position: 'absolute',
            width: '310%',
            height: 'auto',
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -42.5%)',
            filter: `url(#${filterId})`,
          }}
        />
      </span>
      {brandTab && (
        /* Short red rule, measured to the emblem itself rather than its crop box:
           the chrome T fills 4.5%–93.5% of the box and its stem sits at 49%. */
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-[4.5%] w-[89%] top-[calc(100%+4px)] h-[3px] bg-thynkRed"
        />
      )}
      </span>

      <span
        data-header-wordmark={headerBrand ? 'true' : undefined}
        className="text-[12px] min-[360px]:text-[14px] md:text-[16px] text-white/95 group-hover/logo:text-white transition-colors duration-300 uppercase leading-none"
        style={{
          fontFamily: "'Syncopate', sans-serif",
          fontWeight: 700,
          letterSpacing: '0.2em',
        }}
      >
        THYNK
      </span>
    </span>
  );
}
