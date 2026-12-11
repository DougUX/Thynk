// @ts-nocheck
'use client';

/* ───────────────────────────────────────────────────────────────────────────
   ThynkLogo — brain-T emblem (/assets/brand/thynkbrain.svg) & THYNK wordmark
   ───────────────────────────────────────────────────────────────────────────
   The emblem is Doug's vector brain-and-T mark: white line work on a
   transparent square, so it sits cleanly on any dark background and stays
   sharp at every size. Its box is square, like the artwork.

   Variants:
   - "horizontal": T emblem + wide-tracked THYNK wordmark
                   (fixed SiteHeader & full-screen Menu)
   - "mark":       T emblem alone (Hero strip & menu watermark)
   - "stacked":    T emblem above the THYNK wordmark
   ─────────────────────────────────────────────────────────────────────────── */

export const T_LOGO_SRC = '/assets/brand/thynkbrain.svg';

function TMark({ className = '', imgClassName = '', alt = 'THYNK' }) {
  return (
    <span className={`relative block ${className}`}>
      <img
        src={T_LOGO_SRC}
        alt={alt}
        draggable={false}
        className={`pointer-events-none absolute inset-0 w-full h-full object-contain ${imgClassName}`}
      />
    </span>
  );
}

function Glow({ className, background }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute rounded-full ${className}`}
      style={{ background }}
    />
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
  if (variant === 'mark') {
    const dims = {
      sm: 'w-[30px] h-[30px]',
      md: 'w-10 h-10',
      lg: 'w-[70px] h-[70px]',
      xl: 'w-[97px] h-[97px] sm:w-[125px] sm:h-[125px]',
    }[size];

    return (
      <span className={`relative inline-block select-none ${dims} ${className}`}>
        {glow && (
          <Glow
            className="-inset-5 blur-2xl opacity-50"
            background="radial-gradient(circle, rgba(255,255,255,0.42) 0%, rgba(3,255,209,0.18) 55%, transparent 78%)"
          />
        )}
        <TMark className="w-full h-full" />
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
      <span className={`relative inline-flex flex-col items-center gap-[8%] select-none ${widths} ${className}`}>
        {glow && (
          <Glow
            className="-inset-6 blur-3xl opacity-40"
            background="radial-gradient(ellipse at 50% 45%, rgba(255,255,255,0.34) 0%, rgba(3,255,209,0.16) 52%, transparent 75%)"
          />
        )}
        <TMark className="w-[45%] aspect-square" />
        <span
          className="text-white uppercase leading-none"
          style={{ fontFamily: "'Syncopate', sans-serif", fontWeight: 700, letterSpacing: '0.2em', fontSize: '1.15em' }}
        >
          THYNK
        </span>
      </span>
    );
  }

  // Default: "horizontal" — liquid T emblem + sleek wide-tracked THYNK wordmark
  return (
    <span className={`group/logo inline-flex items-center gap-2.5 sm:gap-3.5 select-none ${className}`}>
      <span className="relative flex flex-shrink-0">
        <span
          data-header-mark={headerBrand ? 'true' : undefined}
          className="relative w-9 h-9 md:w-10 md:h-10 flex-shrink-0"
        >
          {glow && (
            <Glow
              className="-inset-2 blur-lg opacity-0 group-hover/logo:opacity-65 transition-opacity duration-500"
              background="radial-gradient(circle, rgba(255,255,255,0.45) 0%, rgba(3,255,209,0.24) 60%, transparent 80%)"
            />
          )}
          <TMark
            alt="THYNK Emblem"
            className="w-full h-full"
            imgClassName="transition-transform duration-500 group-hover/logo:scale-[1.06]"
          />
        </span>
        {brandTab && (
          /* Short red rule, measured to the emblem's ink: it spans
             5.5%–94.5% of the mark box. */
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-[5.5%] w-[89%] top-[calc(100%+4px)] h-[3px] bg-thynkRed"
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
