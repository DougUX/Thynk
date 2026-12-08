// @ts-nocheck
'use client';

import { useEffect } from 'react';

/*
  SmoothScroll — eased mouse-wheel scrolling for the whole site.
  ──────────────────────────────────────────────────────────────
  A small hand-rolled version of the Lenis idea (Lenis itself is
  miscompiled by Next 13.5's SWC minifier, so it is not used):

  · Mouse-wheel and trackpad scrolling glide to rest instead of stepping.
  · Only vertical wheel input is taken over. Touch, keyboard, the scrollbar,
    find-in-page, anchor jumps and route changes stay fully native; the
    glide simply re-syncs to wherever the page ends up.
  · Nested scrollers (drawers, rails, lightboxes) keep native scrolling,
    and nothing is taken over while the page is locked (body overflow
    hidden) or while pinch-zooming (ctrl + wheel).
  · Skipped entirely for visitors who prefer reduced motion.
  · It moves the real window scroll, so Framer Motion's useScroll,
    position: sticky and Next.js navigation all keep working.
*/

// How quickly the glide catches up with the wheel (per second).
// Higher = snappier. ~10 matches the common "lerp 0.1 at 60fps" feel;
// 8 gives a slightly longer, silkier settle.
const CATCH_UP = 8;

function canScrollInside(el, dy) {
  for (let n = el; n && n !== document.body && n !== document.documentElement; n = n.parentElement) {
    if (n.hasAttribute?.('data-native-scroll')) return true;
    const oy = getComputedStyle(n).overflowY;
    if ((oy === 'auto' || oy === 'scroll') && n.scrollHeight > n.clientHeight + 1) {
      if (dy > 0 && n.scrollTop + n.clientHeight < n.scrollHeight - 1) return true;
      if (dy < 0 && n.scrollTop > 0) return true;
    }
  }
  return false;
}

export default function SmoothScroll() {
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) return;

    let target = window.scrollY;
    let current = window.scrollY;
    let raf = 0;
    let last = 0;
    let lastSet = -1;

    const maxScroll = () =>
      Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const isLocked = () =>
      document.body.style.overflow === 'hidden' ||
      document.documentElement.style.overflow === 'hidden';

    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      lastSet = -1;
      target = current = window.scrollY;
    };

    const tick = (now) => {
      if (isLocked()) { stop(); return; }
      const dt = Math.min(0.05, (now - last) / 1000 || 1 / 60);
      last = now;
      current += (target - current) * (1 - Math.exp(-CATCH_UP * dt));
      if (Math.abs(target - current) < 0.5) current = target;
      lastSet = Math.round(current);
      window.scrollTo({ top: current, behavior: 'instant' });
      if (current === target) {
        raf = 0;
        lastSet = -1;
        return;
      }
      raf = requestAnimationFrame(tick);
    };

    const onWheel = (e) => {
      if (e.defaultPrevented || e.ctrlKey || isLocked()) return;
      let dy = e.deltaY;
      if (Math.abs(e.deltaX) > Math.abs(dy)) return; // sideways swipes stay native
      if (e.deltaMode === 1) dy *= 16;               // lines → px
      else if (e.deltaMode === 2) dy *= window.innerHeight; // pages → px
      if (!dy) return;
      if (canScrollInside(e.target, dy)) return;

      const max = maxScroll();
      if (max <= 0) return;
      e.preventDefault();

      if (!raf) {
        target = current = window.scrollY;
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
      target = Math.max(0, Math.min(max, target + dy));
    };

    // Anything else that moves the page (keys, scrollbar, navigation,
    // a drawer locking the page) cancels the glide and re-syncs.
    const onScroll = () => {
      if (!raf) {
        target = current = window.scrollY;
        return;
      }
      if (lastSet >= 0 && Math.abs(window.scrollY - lastSet) > 2) stop();
    };
    const onKeyOrPointer = () => { if (raf) stop(); };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('keydown', onKeyOrPointer);
    window.addEventListener('pointerdown', onKeyOrPointer);
    window.addEventListener('touchstart', onKeyOrPointer, { passive: true });
    const onMq = () => { if (mq.matches) cleanup(); };
    mq.addEventListener?.('change', onMq);

    function cleanup() {
      cancelAnimationFrame(raf);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('keydown', onKeyOrPointer);
      window.removeEventListener('pointerdown', onKeyOrPointer);
      window.removeEventListener('touchstart', onKeyOrPointer);
      mq.removeEventListener?.('change', onMq);
    }
    return cleanup;
  }, []);

  return null;
}
