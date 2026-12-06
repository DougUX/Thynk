// @ts-nocheck
'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { motion, useScroll, useMotionValueEvent, useTransform } from 'framer-motion';

/*
  ScrollProgress — a 2px thynkGreen rail on the left edge that fills as
  the page is read, with a small black-on-green readout ("042") riding
  its tip while you scroll. The readout tucks away after a short pause.
  Left edge, so it never collides with the header controls or the
  WhatsApp button on the right.
  Not shown on the one-screen homepage, or on pages too short to scroll.
*/
export default function ScrollProgress() {
  const pathname = usePathname() || '/';
  const { scrollYProgress } = useScroll();
  const [scrollable, setScrollable] = useState(false);
  const [active, setActive] = useState(false);
  const labelRef = useRef(null);
  const idle = useRef(null);

  // The tag travels the rail, kept inside the viewport (it is 22px tall).
  const tagTop = useTransform(scrollYProgress, (p) => `calc(${p * 100}vh - ${p * 22}px)`);

  useEffect(() => {
    const check = () =>
      setScrollable(document.documentElement.scrollHeight > window.innerHeight * 1.25);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(document.body);
    window.addEventListener('resize', check);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', check);
      clearTimeout(idle.current);
    };
  }, [pathname]);

  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    if (labelRef.current) {
      labelRef.current.textContent = String(Math.round(p * 100)).padStart(3, '0');
    }
    setActive(true);
    clearTimeout(idle.current);
    idle.current = setTimeout(() => setActive(false), 900);
  });

  if (pathname === '/' || !scrollable) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed top-0 left-0 bottom-0 z-40 w-[2px]">
      {/* track */}
      <div className="absolute inset-0 bg-white/10" />
      {/* fill */}
      <motion.div
        className="absolute inset-0 bg-thynkGreen origin-top"
        style={{ scaleY: scrollYProgress }}
      />
      {/* readout riding the tip */}
      <motion.div
        className="hidden md:flex absolute left-[2px] h-[22px] items-center bg-thynkGreen text-black font-futura font-bold text-[10px] tracking-[0.15em] pl-1.5 pr-2 tabular-nums transition-opacity duration-300"
        style={{ top: tagTop, opacity: active ? 1 : 0 }}
      >
        <span ref={labelRef}>000</span>
      </motion.div>
    </div>
  );
}
