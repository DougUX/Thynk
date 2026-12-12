// @ts-nocheck
'use client';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import ThynkLogo from './ThynkLogo';
import { WhatsAppDoodle, WHATSAPP_URL, WHATSAPP_NUMBER_DISPLAY } from './WhatsApp';

const EASE = [0.16, 1, 0.3, 1];

/* Brutalist menu glyph: two thick square bars instead of the usual three lines.
   Closed: a long bar over a short right-aligned one; on hover the short bar
   stretches and turns teal. Open: the bars snap into a red X (teal on hover).
   Hover state comes from the parent button's whileHover="hover" variant. */
const SNAP = { type: 'spring', stiffness: 520, damping: 30, mass: 0.7 };
const GLYPH = {
  closed: [
    { rest: { y: -4, rotate: 0, width: 28, x: 0 }, hover: { y: -4, rotate: 0, width: 28, x: 0 } },
    { rest: { y: 4, rotate: 0, width: 16, x: 12 }, hover: { y: 4, rotate: 0, width: 28, x: 0 } },
  ],
  open: [
    { rest: { y: 0, rotate: 45, width: 28, x: 0 }, hover: { y: 0, rotate: 135, width: 28, x: 0 } },
    { rest: { y: 0, rotate: -45, width: 28, x: 0 }, hover: { y: 0, rotate: 45, width: 28, x: 0 } },
  ],
};

function MenuGlyph({ open = false }: { open?: boolean }) {
  return (
    <span aria-hidden="true" className="relative block w-7 h-5">
      {[0, 1].map((i) => (
        <motion.span
          key={i}
          className={`absolute left-0 top-1/2 -mt-[1.5px] h-[3px] transition-colors duration-200 ${
            open
              ? 'bg-thynkRed group-hover/menu:bg-thynkGreen'
              : i === 1
              ? 'bg-white group-hover/menu:bg-thynkGreen'
              : 'bg-white'
          }`}
          variants={{
            ...(open ? { from: GLYPH.closed[i].rest } : {}),
            rest: { ...(open ? GLYPH.open : GLYPH.closed)[i].rest, transition: SNAP },
            hover: { ...(open ? GLYPH.open : GLYPH.closed)[i].hover, transition: SNAP },
          }}
        />
      ))}
    </span>
  );
}
const EASE_SHARP = [0.76, 0, 0.24, 1];

const NAV_ITEMS = [
  { label: 'Work',    href: '/work',    hint: 'What we made' },
  { label: 'Studio',  href: '/studio',  hint: 'Who makes it' },
  { label: 'Lab',     href: '/lab',     hint: 'How it gets made' },
  { label: 'Our Process', href: '/lab/my-process', hint: 'Step by step' },
  { label: 'Contact', href: '/contact', hint: 'Start a project' },
];

/* ────────────────────────────────────────────────────────────────────
   RollText  — produx-style hover: top text rolls up, bottom (green)
   rolls in from below — letter by letter
──────────────────────────────────────────────────────────────────── */
function RollText({ text, hoverColor = '#03FFD1' }: { text: string; hoverColor?: string }) {
  return (
    <span className="inline-flex">
      <span className="sr-only">{text}</span>
      {text.split('').map((ch, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="relative inline-block overflow-hidden"
          style={{ marginRight: ch === ' ' ? '0.25em' : undefined }}
        >
          {/* Top layer — visible at rest, slides UP on hover */}
          <span
            className="block transition-transform"
            style={{
              transitionDuration: '400ms',
              transitionTimingFunction: 'cubic-bezier(0.76,0,0.24,1)',
              transitionDelay: `${i * 18}ms`,
            }}
            data-roll-top=""
          >
            {ch === ' ' ? '\u00A0' : ch}
          </span>

          {/* Bottom layer — hidden below, rolls UP to replace on hover */}
          <span
            className="absolute inset-0 block translate-y-full transition-transform"
            style={{
              color: hoverColor,
              transitionDuration: '400ms',
              transitionTimingFunction: 'cubic-bezier(0.76,0,0.24,1)',
              transitionDelay: `${i * 18}ms`,
            }}
            data-roll-bottom=""
          >
            {ch === ' ' ? '\u00A0' : ch}
          </span>
        </span>
      ))}
    </span>
  );
}

/* CSS injected once to make group-hover work on the roll layers */
const rollCSS = `
  .nav-roll-item:hover [data-roll-top] { transform: translateY(-100%); }
  .nav-roll-item:hover [data-roll-bottom] { transform: translateY(0); }
  .nav-roll-item:focus-visible [data-roll-top] { transform: translateY(-100%); }
  .nav-roll-item:focus-visible [data-roll-bottom] { transform: translateY(0); }
  @media (prefers-reduced-motion: reduce) {
    [data-roll-top], [data-roll-bottom] { transition-duration: 0ms !important; transition-delay: 0ms !important; }
  }
`;

export default function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [brandHidden, setBrandHidden] = useState(true);
  const close = () => setMenuOpen(false);
  const closeBtnRef = useRef(null);
  const menuBtnRef = useRef(null);

  /* Menu open: lock page scroll, Escape closes, focus moves into the menu
     and returns to the [ Menu ] button when it closes. */
  useEffect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => { if (e.key === 'Escape') setMenuOpen(false); };
    window.addEventListener('keydown', onKey);
    const t = setTimeout(() => closeBtnRef.current?.focus(), 50);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
      clearTimeout(t);
      menuBtnRef.current?.focus();
    };
  }, [menuOpen]);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.__thynkLoaderDone) {
      setBrandHidden(false);
    }
    const onHide = () => setBrandHidden(true);
    const onReveal = () => setBrandHidden(false);
    window.addEventListener('thynk-loader-start', onHide);
    window.addEventListener('thynk-loader-reveal-header', onReveal);
    return () => {
      window.removeEventListener('thynk-loader-start', onHide);
      window.removeEventListener('thynk-loader-reveal-header', onReveal);
    };
  }, []);

  return (
    <>
      <style>{rollCSS}</style>

      {/* ── Header bar ── */}
      <header
        className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between gap-3 px-4 min-[360px]:px-5 sm:px-8 md:px-14 py-4 md:py-5"
        style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.95) 60%, transparent)' }}
      >
        {/* Logo — sculptural metallic T/Y emblem + tracked THYNK wordmark */}
        <span
          data-lens="logo"
          className="relative"
          style={{
            opacity: brandHidden ? 0 : 1,
            transition: 'opacity 140ms ease-out',
          }}
        >
          <Link href="/" aria-label="THYNK Home" className="inline-flex items-center">
            <ThynkLogo variant="horizontal" glow headerBrand />
          </Link>
        </span>

        <div className="flex items-center gap-3 min-[375px]:gap-4 sm:gap-6 md:gap-8">
          <span data-lens="nav" className="hidden sm:inline-flex">
            <Link
              href="/work"
              className="inline-flex items-center min-h-[44px] whitespace-nowrap font-futura text-[12px] sm:text-[13px] md:text-[14px] tracking-[0.1em] min-[375px]:tracking-[0.18em] sm:tracking-[0.25em] uppercase text-white/80 hover:text-white transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-thynkGreen rounded"
            >
              [ Work ]
            </Link>
          </span>
          <span data-lens="nav">
            <Link
              href="/contact"
              className="inline-flex items-center min-h-[44px] whitespace-nowrap font-futura text-[12px] sm:text-[13px] md:text-[14px] tracking-[0.1em] min-[375px]:tracking-[0.18em] sm:tracking-[0.25em] uppercase text-white/80 hover:text-white transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-thynkGreen rounded"
            >
              [ Contact ]
            </Link>
          </span>
          <span data-lens="nav">
            <motion.button
              ref={menuBtnRef}
              initial="rest"
              animate="rest"
              whileHover="hover"
              onClick={() => setMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={menuOpen}
              aria-controls="site-menu"
              className="group/menu inline-flex items-center justify-center w-11 h-11 -mr-2 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-thynkGreen"
            >
              <MenuGlyph />
            </motion.button>
          </span>
        </div>
      </header>

      {/* ── Full-screen menu overlay ── */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="site-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            className="fixed inset-0 z-[200] bg-black flex flex-col justify-between px-5 sm:px-8 md:px-14 pt-4 md:pt-5 pb-8 overflow-hidden"
            initial={{ clipPath: 'polygon(0 0, 100% 0, 100% 0, 0 0)' }}
            animate={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)' }}
            exit={{ clipPath: 'polygon(0 0, 100% 0, 100% 0, 0 0)' }}
            transition={{ duration: 0.72, ease: EASE }}
          >

            {/* Top: logo + close */}
            <div className="relative z-10 flex items-center justify-between">
              <Link href="/" onClick={close} aria-label="THYNK Home" className="inline-flex items-center">
                <ThynkLogo variant="horizontal" glow />
              </Link>

              <motion.button
                ref={closeBtnRef}
                onClick={close}
                aria-label="Close navigation menu"
                initial="from"
                animate="rest"
                whileHover="hover"
                className="group/menu inline-flex items-center justify-center w-11 h-11 -mr-2 cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-thynkGreen"
              >
                <MenuGlyph open />
              </motion.button>
            </div>

            {/* ── Nav links — rise from below on open + roll on hover ── */}
            <nav className="flex flex-col gap-2 md:gap-3 mt-auto mb-auto">
              {NAV_ITEMS.map(({ label, href, hint }, i) => (
                <div key={label} style={{ overflow: 'hidden' }}>
                  <motion.div
                    initial={{ y: '110%' }}
                    animate={{ y: 0 }}
                    exit={{ y: '110%' }}
                    transition={{ duration: 0.65, delay: 0.22 + i * 0.08, ease: EASE }}
                  >
                    <Link
                      href={href}
                      onClick={close}
                      className="nav-roll-item group flex items-baseline gap-4 md:gap-6 w-fit"
                    >
                      {/* Index number */}
                      <span
                        className="font-futura text-[12px] tracking-[0.3em] text-white/50 flex-shrink-0 leading-none pb-1"
                      >
                        {String(i + 1).padStart(2, '0')}
                      </span>

                      <span className="flex flex-col sm:flex-row sm:items-baseline gap-1.5 sm:gap-6">
                      {/* Roll text — letter by letter */}
                      <span
                        className="font-futura font-bold text-white leading-none tracking-tight"
                        style={{ fontSize: 'clamp(3rem, min(9vw, 11vh), 10rem)' }}
                      >
                        <RollText text={label} />
                      </span>

                      {/* One-line hint: what this page is */}
                      <span className="font-futura text-[10px] sm:text-[11px] md:text-[12px] tracking-[0.3em] uppercase text-white/50 group-hover:text-thynkGreen transition-colors duration-300 leading-none whitespace-nowrap">
                        {hint}
                      </span>
                      </span>
                    </Link>
                  </motion.div>
                </div>
              ))}
            </nav>

            {/* ── Bottom strip ── */}
            <motion.div
              className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4 pt-6 border-t border-white/8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ delay: 0.6, duration: 0.4 }}
            >
              <div className="flex flex-col gap-1">
                <p className="font-futura text-[12px] tracking-[0.3em] uppercase text-white/55">
                  THYNK Studio
                </p>
                <p className="font-futura text-[12px] tracking-[0.3em] uppercase text-white/50">
                  London · International
                </p>
              </div>

              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Message Doug on WhatsApp, ${WHATSAPP_NUMBER_DISPLAY}`}
                className="nav-roll-item inline-flex items-center gap-2 font-futura text-[12px] tracking-[0.3em] uppercase text-thynkGreen hover:text-white transition-colors duration-200"
              >
                <WhatsAppDoodle className="w-6 h-6" />
                <RollText text="WhatsApp" />
              </a>


              <p className="font-futura text-[12px] tracking-[0.3em] uppercase text-white/50">
                © 2026
              </p>
            </motion.div>

            {/* Subtle metallic monogram watermark inside full-screen menu */}
            <div className="pointer-events-none absolute right-[8%] top-1/2 -translate-y-1/2 opacity-[0.07] hidden md:block scale-[2.6]">
              <ThynkLogo variant="mark" size="xl" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
