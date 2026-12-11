// @ts-nocheck
'use client';
import { useEffect, useRef, useState } from 'react';

/*
  Line-art cursor.

  One continuous line, in the same single-stroke language as the intro film:
  - A thin teal ring sits on the pointer. A short white line trails behind it
    and fades within a fraction of a second. The line is drawn "onto the
    page", so when you scroll it is carried with the content and keeps being
    drawn: a scroll leaves a soft hand-drawn stroke behind the pointer.
  - After a long stretch of line (moving or scrolling) and a short rest, the
    THYNK brain mark traces itself in line beside the pointer, red and teal
    first, closing into white, then the line runs off and it is gone again.
    Rate-limited so it reads as a signature, not a distraction.
  - Over [data-cursor] targets the word (view, play, drag, next, expand)
    writes itself in white Indie Flower handwriting, left to right like a
    pen, a little above-right of the ring, and floats after the pointer with
    a soft lag. Links and buttons write a small "click" below-right. A click
    writes the word again.
  - A click sends out two line rings, teal and red, slightly off register so
    they cross and mix, and the trail briefly runs teal into red.
  - Text fields turn the ring into a thin I-beam line.

  Everything runs on one requestAnimationFrame loop that sleeps when nothing
  moves. Only rendered on devices with a fine pointer (no touch).
*/

const TEAL = [3, 255, 209];
const RED = [255, 45, 45];
const WHITE = [255, 255, 255];

const LABELS = { view: 'view', play: 'play', drag: 'drag', next: 'next', expand: 'expand' };
const LINK_WORD = 'click';
const INTERACTIVE = 'a[href],button,[role="button"],summary,select,label[for],input[type="submit"],input[type="button"],input[type="checkbox"],input[type="radio"]';
const TEXTUAL = 'input:not([type="submit"]):not([type="button"]):not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,[contenteditable="true"]';

const RING = { default: 9, link: 9, label: 9, text: 9 };

// Trail
const LIFE_MOVE = 520; // ms a pointer-drawn point lives
const LIFE_SCROLL = 900; // ms a scroll-drawn point lives
const MAX_POINTS = 90;
const MIX_MS = 900; // how long a click tints the line

// Brain mark
const BRAIN_AFTER_PX = 2200; // line length drawn before the mark may form
const BRAIN_REST_MS = 650; // the pointer has to rest this long
const BRAIN_GAP_MS = 12000; // at most once every 12 s
const BRAIN_SIZE = 46;

const BRAIN_PATHS = [
  'M296.77,267.76v105.5l-12.97,12.03-12.03,19.47v-152.5c0-1.09,3.3-5.41,4.65-6.35,10.43-7.26,42.57-1.03,55.04,1.57l1.99-.47c49.48-27.42,80.93-66.68,66.83-126.26-8.55-36.12-57.37-73.33-91.51-45.51-25.27,20.59-3.29,42.28,15.69,56.33,20.25,14.99,41.41,21.84,64.89,30.14,2,2.89-5.07,20.02-6.59,24.05-36.16-11.21-77.73-28.08-100.2-60.28-33.9-48.57,21.22-95.91,71-83,61.95,16.06,87.02,82.62,70.24,140.8-9.86,34.18-34.82,57.14-63,76.98,32.7,20.32,65.93,60.31,68.97,100.01,4.72,61.71-25.9,123.32-95.53,119.53-52.22-2.84-73.06-57.42-34.47-92.56,16.67-15.18,58.64-38.03,80.04-45.95,1.32-.49,3.66-1.93,4.98-1.11,2.68,3.94,9.05,20.74,6.01,24.09-18.46,8.91-37.53,17.19-54.93,28.06-11.49,7.18-28.29,17.45-29.96,32.03-4.33,37.73,47.12,34.67,69.23,20.23,27.68-18.08,35.14-68.27,26.12-97.8-8.42-27.58-40.37-62.14-67.09-72.91-11.54-4.65-25.46-4.32-37.37-6.13Z',
  'M241.77,387.76l-9.49-12.01-15.51-14.49v-93.5c-12.93.8-27.98,1.31-39.87,6.63-19.3,8.62-37.1,28.16-51.61,43.09l-21.48-9.76c-.99-1.44,4.66-8.69,5.98-10.43,11.58-15.33,27.86-26.53,42.98-38.02-37.36-23.72-68.81-64.18-69.62-110.16-1.02-58.2,30.71-112.76,95.11-109.32,57.13,3.05,74.11,62.29,29.97,96.95-22.81,17.91-51.35,30.3-77.44,42.64-1.16.63-1.7.37-2.53-.57-2.11-2.42-7.69-20.7-6.05-23.07,18.56-9.22,37.88-17.54,55.48-28.53,16.52-10.32,35.42-21.85,28.8-44.64-6.31-21.72-43.24-19.36-59.7-12.27-36.07,15.54-45.17,72.7-33.03,106,11.04,30.29,38.85,56.83,67.77,70.31,13.09-1.48,44.74-8.24,55.6-.68,1.35.94,4.65,5.26,4.65,6.35v135.5Z',
  'M85.78,355.76l23.83,10.16c.91,20.02,2.41,42.85,15.66,58.85,20.62,24.92,60.84,44.83,85.49,13.46,8.81-11.21,6.41-20.57-1.56-31.39-35.57-48.28-119.13-45.35-161.39-95.61-36.39-43.29-22.1-106.67,25.47-134.45l9.21,23.49c-23.3,17.32-35.23,42.53-27.42,71.7,14.15,52.85,95.18,62.16,135.41,86.59,37.17,22.57,74.93,64.71,32.32,103.71-33.22,30.41-76.08,17.32-106.03-10-27.66-25.23-34.74-60.2-30.98-96.51Z',
  'M175.51,188l160.76-.24c17.44,1.87,16.09,24.86-1,26.01l-156.99-.02c-16.5-.79-18.76-21.98-2.77-25.75Z',
  'M437.27,184.77c15.61,10.19,29.02,21.32,38.02,37.96,23.68,43.77,6.79,95.23-35.02,120l-9.34-23.33c18.84-14.07,31.34-33.82,29.88-58.18-1.45-24.12-14.77-39.07-32.88-53.11l9.34-23.33Z',
];

// Fragrance pages set data-scent="#hex": the line takes that scent's colour,
// lifted so even dark scents (oud, night) still read on black.
const scentRgb = (hex) => {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
  if (!m) return null;
  const n = parseInt(m[1], 16);
  let c = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  const peak = Math.max(...c, 1);
  if (peak < 200) c = c.map((v) => Math.min(255, (v * 200) / peak));
  return c.map((v) => v + (255 - v) * 0.18);
};

const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const EASE = 'cubic-bezier(0.65, 0, 0.35, 1)';
const EASE_OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';

export const Cursor = () => {
  const [enabled, setEnabled] = useState(false);
  const canvasRef = useRef(null);
  const headRef = useRef(null);
  const ringRef = useRef(null);
  const beamRef = useRef(null);
  const labelRef = useRef(null);
  const wordRef = useRef(null);
  const writerRef = useRef(null);
  const burstRef = useRef(null);
  const brainRef = useRef(null);

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    setEnabled(mq.matches);
    const onChange = (e) => setEnabled(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    const head = headRef.current;
    const ring = ringRef.current;
    const beam = beamRef.current;
    const label = labelRef.current;
    const wordEl = wordRef.current;
    const writer = writerRef.current;
    const burst = burstRef.current;
    const brain = brainRef.current;
    if (!canvas || !head || !ring) return;
    const ctx = canvas.getContext('2d');
    // Fetch the handwriting font up front so the first word isn't a fallback.
    document.fonts?.load?.('30px "Indie Flower"').catch(() => {});

    let dpr = 1;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
    };
    resize();

    // Pointer in viewport coords; trail points stored in page coords so a
    // scroll carries the drawn line with the content.
    let cx = -200;
    let cy = -200;
    let visible = false;
    let points = [];
    let lastScrollAt = 0;
    let lastActiveAt = 0;
    let travelled = 0;
    let lastBrainAt = -BRAIN_GAP_MS;
    let brainAnim = null;
    let brainActive = false;
    let mixAt = -MIX_MS;
    let scentTarget = WHITE;
    let scentNow = WHITE;
    let scentHex = '';
    let state = 'default';
    let pressed = false;
    let raf = 0;
    let lastFrame = 0;

    const scrollX = () => window.scrollX || 0;
    const scrollY = () => window.scrollY || 0;

    const setVisible = (v) => {
      if (visible === v) return;
      visible = v;
      head.style.opacity = v ? '1' : '0';
      canvas.style.opacity = v ? '1' : '0';
    };

    const placeHead = () => {
      head.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
    };

    const addPoint = (fromScroll) => {
      const now = performance.now();
      let px = cx + scrollX();
      const py = cy + scrollY();
      const last = points[points.length - 1];
      if (fromScroll) {
        // A gentle hand-drawn sway on scroll-drawn strokes.
        px += Math.sin(py / 46) * 4;
      }
      if (last) {
        const d = Math.hypot(px - last.x, py - last.y);
        if (d < 2) return;
        travelled += Math.min(d, 120);
      }
      points.push({ x: px, y: py, t: now, life: fromScroll ? LIFE_SCROLL : LIFE_MOVE, c: scentNow });
      if (points.length > MAX_POINTS) points.splice(0, points.length - MAX_POINTS);
      lastActiveAt = now;
    };

    // ---- Ring + label ---------------------------------------------------
    const setRing = (r, draw) => {
      ring.style.transition = 'r 380ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms linear, fill 300ms linear';
      ring.setAttribute('r', String(r));
      ring.style.r = `${r}px`;
      if (draw) {
        ring.animate(
          [
            { strokeDashoffset: 1, transform: 'rotate(-90deg)' },
            { strokeDashoffset: 0, transform: 'rotate(0deg)' },
          ],
          { duration: 520, easing: EASE_OUT }
        );
      }
    };

    // Handwriting: a clip rectangle sweeps left to right over the word,
    // so it appears the way a pen writes it.
    let word = '';
    let wordMode = '';
    let wordShown = false;
    let wx = 0;
    let wy = 0;
    let wordW = 0;
    // Where the word wants to be: a little above-right of the ring (below-right
    // for the small "click"), flipped left near the right edge.
    const wordTarget = () => {
      const big = wordMode !== 'link';
      let x = cx + (big ? 26 : 18);
      const y = cy + (big ? -20 : 26);
      if (x + wordW > window.innerWidth - 10) x = cx - (big ? 26 : 18) - wordW;
      return { x, y };
    };
    const placeWord = () => {
      wordEl.style.transform = `translate3d(${wx}px, ${wy}px, 0)`;
    };
    const writeWord = () => {
      if (!word) return;
      const box = label.getBBox();
      wordW = box.width;
      const x0 = box.x - 3;
      writer.setAttribute('x', String(x0));
      writer.setAttribute('y', String(box.y - 6));
      writer.setAttribute('width', String(box.width + 10));
      writer.setAttribute('height', String(box.height + 12));
      writer.style.transformOrigin = `${x0}px 0px`;
      writer.getAnimations().forEach((a) => a.cancel());
      label.getAnimations().forEach((a) => a.cancel());
      const ms = 160 + word.length * 85;
      writer.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], {
        duration: ms,
        easing: 'cubic-bezier(0.3, 0.1, 0.4, 1)',
        fill: 'both',
      });
      label.animate([{ opacity: 0.55 }, { opacity: 1 }], { duration: ms, easing: 'linear', fill: 'both' });
    };

    const showWord = (text, mode) => {
      if (word === text && wordMode === mode) return;
      word = text;
      wordMode = mode;
      label.textContent = text;
      label.classList.toggle('is-small', mode === 'link');
      if (!wordShown) {
        // Appear at its spot beside the ring, then float after it.
        const t = wordTarget();
        wx = t.x;
        wy = t.y;
        placeWord();
      }
      wordShown = true;
      writeWord();
      wake();
    };

    const hideWord = () => {
      if (!word) return;
      wordShown = false;
      word = '';
      wordMode = '';
      writer.getAnimations().forEach((a) => a.cancel());
      label.getAnimations().forEach((a) => a.cancel());
      label.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, easing: 'linear', fill: 'forwards' });
    };

    const setState = (next, text) => {
      if (next === state && (next !== 'label' || word === text)) return;
      state = next;
      ring.style.opacity = next === 'text' ? '0' : '1';
      beam.style.opacity = next === 'text' ? '1' : '0';
      setRing(RING[next] ?? RING.default, false);
      if (next === 'label') {
        showWord(text, 'label');
        hideBrain(true);
      } else if (next === 'link') {
        showWord(LINK_WORD, 'link');
      } else {
        hideWord();
      }
    };

    const readScent = (el) => {
      const hex = el?.closest?.('[data-scent]')?.getAttribute('data-scent') || '';
      if (hex === scentHex) return;
      scentHex = hex;
      scentTarget = scentRgb(hex) || WHITE;
    };

    const readTarget = (el) => {
      readScent(el);
      if (!el || !el.closest) return setState('default');
      const host = el.closest('[data-cursor]');
      const attr = host?.getAttribute('data-cursor');
      if (attr && LABELS[attr]) return setState('label', LABELS[attr]);
      if (el.closest(TEXTUAL)) return setState('text');
      if (el.closest(INTERACTIVE)) return setState('link');
      setState('default');
    };

    // ---- Click: two off-register rings, teal and red --------------------
    const clickBurst = () => {
      if (!burst) return;
      const r0 = RING[state] ?? RING.default;
      const rings = burst.querySelectorAll('circle');
      rings.forEach((c, i) => {
        const dx = i === 0 ? -1.6 : 1.6;
        const dy = i === 0 ? 1 : -1;
        c.getAnimations().forEach((a) => a.cancel());
        c.animate(
          [
            { opacity: 0.95, strokeWidth: 1.3, transform: `translate(0px, 0px) scale(${r0 / 10})` },
            { opacity: 0, strokeWidth: 0.4, transform: `translate(${dx * 3}px, ${dy * 3}px) scale(${(r0 + 30) / 10})` },
          ],
          { duration: 620 + i * 90, easing: EASE_OUT }
        );
      });
      mixAt = performance.now();
      wake();
    };

    // ---- Brain mark -------------------------------------------------------
    const brainLayers = () => (brain ? Array.from(brain.querySelectorAll('g[data-layer]')) : []);

    const hideBrain = (fast) => {
      if (!brainActive || !brain) return;
      brainActive = false;
      brainAnim?.forEach((a) => a.cancel());
      brainAnim = null;
      brain.animate([{ opacity: 1 }, { opacity: 0 }], { duration: fast ? 160 : 260, easing: 'linear', fill: 'forwards' });
    };

    const showBrain = () => {
      if (!brain || brainActive) return;
      brainActive = true;
      lastBrainAt = performance.now();
      travelled = 0;
      // Beside the pointer (bottom-right), kept inside the viewport.
      let bx = cx + 20;
      let by = cy + 20;
      if (bx + BRAIN_SIZE > window.innerWidth - 8) bx = cx - 20 - BRAIN_SIZE;
      if (by + BRAIN_SIZE > window.innerHeight - 8) by = cy - 20 - BRAIN_SIZE;
      brain.style.transform = `translate3d(${bx}px, ${by}px, 0)`;
      brain.getAnimations().forEach((a) => a.cancel());
      brain.style.opacity = '1';

      const anims = [];
      const DRAW = 1250;
      const HOLD = 650;
      const GO = 900;
      const total = DRAW + HOLD + GO;
      brainLayers().forEach((g) => {
        const layer = g.getAttribute('data-layer');
        const delay = layer === 'red' ? 0 : layer === 'teal' ? 90 : 220;
        const off = layer === 'red' ? -2.2 : layer === 'teal' ? 2.2 : 0;
        const a = g.animate(
          [
            { transform: `translate(${off}px, ${-off * 0.5}px)`, opacity: layer === 'white' ? 0.9 : 0.85 },
            { transform: 'translate(0px, 0px)', opacity: layer === 'white' ? 1 : 0.55, offset: DRAW / total },
            { transform: 'translate(0px, 0px)', opacity: layer === 'white' ? 1 : 0, offset: (DRAW + HOLD) / total },
            { transform: `translate(${-off}px, ${off * 0.5}px)`, opacity: 0 },
          ],
          { duration: total, delay, easing: 'linear', fill: 'both' }
        );
        anims.push(a);
        g.querySelectorAll('path').forEach((p) => {
          anims.push(
            p.animate(
              [
                { strokeDashoffset: 1 },
                { strokeDashoffset: 0, offset: DRAW / total, easing: EASE },
                { strokeDashoffset: 0, offset: (DRAW + HOLD) / total, easing: 'cubic-bezier(0.55, 0, 0.75, 0.3)' },
                { strokeDashoffset: -1 },
              ],
              { duration: total, delay, fill: 'both', easing: EASE }
            )
          );
        });
      });
      brainAnim = anims;
      anims[0].onfinish = () => {
        if (brainAnim === anims) {
          brainActive = false;
          brainAnim = null;
          brain.style.opacity = '0';
        }
      };
    };

    // ---- Trail drawing ----------------------------------------------------
    const draw = (now) => {
      raf = 0;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      points = points.filter((p) => now - p.t < p.life);
      // Ease the line's colour toward the scent under the pointer.
      if (scentNow !== scentTarget) {
        const d = Math.abs(scentNow[0] - scentTarget[0]) + Math.abs(scentNow[1] - scentTarget[1]) + Math.abs(scentNow[2] - scentTarget[2]);
        scentNow = d < 3 ? scentTarget : mixc(scentNow, scentTarget, 0.08);
      }
      const sx = scrollX();
      const sy = scrollY();
      const n = points.length;
      const mix = Math.max(0, 1 - (now - mixAt) / MIX_MS);
      const mixE = mix * mix * (3 - 2 * mix);

      if (n > 1) {
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        const P = points.map((p) => ({ x: p.x - sx, y: p.y - sy, t: p.t, life: p.life, c: p.c || WHITE }));
        // The newest end of the line always meets the ring.
        P[n - 1] = { ...P[n - 1], x: cx, y: cy };
        let prevMid = P[0];
        for (let i = 1; i < n; i++) {
          const p = P[i];
          const next = P[i + 1];
          const mid = next ? { x: (p.x + next.x) / 2, y: (p.y + next.y) / 2 } : p;
          const age = Math.min(1, (now - p.t) / p.life);
          const k = i / (n - 1); // 0 tail → 1 head
          const fade = (1 - age) * (1 - age);
          const alpha = fade * (0.25 + 0.6 * Math.sqrt(k));
          if (alpha > 0.01) {
            const tint = mixc(RED, TEAL, k);
            const col = mixE > 0 ? mixc(p.c, tint, mixE) : p.c;
            ctx.strokeStyle = rgb(col, alpha);
            ctx.lineWidth = 0.5 + 1.0 * fade * (0.4 + 0.6 * k);
            ctx.beginPath();
            ctx.moveTo(prevMid.x, prevMid.y);
            ctx.quadraticCurveTo(p.x, p.y, mid.x, mid.y);
            ctx.stroke();
          }
          prevMid = mid;
        }
      }

      // Brain: a long stretch of line, then a short rest.
      if (
        !brainActive &&
        state !== 'label' &&
        !pressed &&
        travelled > BRAIN_AFTER_PX &&
        now - lastActiveAt > BRAIN_REST_MS &&
        now - lastBrainAt > BRAIN_GAP_MS &&
        visible &&
        document.body.style.overflow !== 'hidden'
      ) {
        showBrain();
      }

      const waitingForBrain = !brainActive && travelled > BRAIN_AFTER_PX && now - lastActiveAt <= BRAIN_REST_MS + 50;
      // The word floats after the pointer on a soft spring-less ease.
      let floating = false;
      if (wordShown) {
        const t = wordTarget();
        const dt = Math.min(64, now - (lastFrame || now));
        const k = 1 - Math.pow(1 - 0.09, dt / 16.7);
        wx += (t.x - wx) * k;
        wy += (t.y - wy) * k;
        placeWord();
        floating = Math.abs(t.x - wx) + Math.abs(t.y - wy) > 0.3;
      }
      lastFrame = now;

      if (points.length || mix > 0 || waitingForBrain || floating) wake();
    };

    function wake() {
      if (!raf) raf = requestAnimationFrame(draw);
    }

    // ---- Events -----------------------------------------------------------
    const onMove = (e) => {
      cx = e.clientX;
      cy = e.clientY;
      setVisible(true);
      placeHead();
      addPoint(false);
      if (brainActive) hideBrain(false);
      wake();
    };
    const onOver = (e) => readTarget(e.target);
    const onScroll = () => {
      if (!visible) return;
      lastScrollAt = performance.now();
      addPoint(true);
      // Content moved under a still pointer: re-read the target.
      readTarget(document.elementFromPoint(cx, cy));
      if (brainActive) hideBrain(false);
      wake();
    };
    const onDown = () => {
      pressed = true;
      hideBrain(true);
      head.style.setProperty('--press', '0.82');
      clickBurst();
      // Click writes the word again.
      if (word) writeWord();
    };
    const onUp = () => {
      pressed = false;
      head.style.setProperty('--press', '1');
    };
    const onLeave = (e) => {
      if (!e.relatedTarget) setVisible(false);
    };
    const onBlur = () => setVisible(false);

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mouseover', onOver, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('mousedown', onDown, { passive: true });
    window.addEventListener('mouseup', onUp, { passive: true });
    window.addEventListener('resize', resize);
    window.addEventListener('blur', onBlur);
    document.addEventListener('mouseout', onLeave);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseover', onOver);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
      window.removeEventListener('resize', resize);
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('mouseout', onLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  const teal = 'rgb(3,255,209)';
  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="line-cursor-canvas"
        style={{ opacity: 0 }}
      />

      {/* Brain mark: three registrations (red, teal, white) of one line. */}
      <svg
        ref={brainRef}
        aria-hidden="true"
        className="line-cursor-brain"
        width={BRAIN_SIZE}
        height={BRAIN_SIZE}
        viewBox="0 0 512 512"
        style={{ opacity: 0 }}
      >
        {[
          ['red', '#FF2D2D'],
          ['teal', '#03FFD1'],
          ['white', '#FFFFFF'],
        ].map(([layer, color]) => (
          <g key={layer} data-layer={layer} style={{ mixBlendMode: 'screen' }}>
            {BRAIN_PATHS.map((d, i) => (
              <path
                key={i}
                d={d}
                pathLength={1}
                fill="none"
                stroke={color}
                strokeWidth={1}
                vectorEffect="non-scaling-stroke"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="1 1"
                strokeDashoffset={1}
              />
            ))}
          </g>
        ))}
      </svg>


      {/* The written word: floats beside the ring, written in Indie Flower. */}
      <svg ref={wordRef} aria-hidden="true" className="line-cursor-word" width="1" height="1">
          <defs>
            <clipPath id="line-cursor-writer" clipPathUnits="userSpaceOnUse">
              <rect ref={writerRef} x="-60" y="-30" width="0" height="60" />
            </clipPath>
          </defs>
          <text
            ref={labelRef}
            x="0"
            y="0"
            textAnchor="start"
            className="line-cursor-label"
            fill="#FFFFFF"
            stroke="#FFFFFF"
            strokeWidth="0.35"
            clipPath="url(#line-cursor-writer)"
            style={{ opacity: 0 }}
          />
      </svg>

      {/* Head: ring, I-beam, label and click rings, centred on the pointer. */}
      <div ref={headRef} aria-hidden="true" className="line-cursor-head" style={{ opacity: 0 }}>
        <svg width="120" height="120" viewBox="-60 -60 120 120" className="line-cursor-svg">
          <g ref={burstRef} fill="none">
            <circle r="10" stroke="#03FFD1" opacity="0" vectorEffect="non-scaling-stroke" style={{ mixBlendMode: 'screen' }} />
            <circle r="10" stroke="#FF2D2D" opacity="0" vectorEffect="non-scaling-stroke" style={{ mixBlendMode: 'screen' }} />
          </g>
          <circle
            ref={ringRef}
            r={RING.default}
            fill="rgba(0,0,0,0)"
            stroke={teal}
            strokeWidth="1.25"
            pathLength={1}
            strokeDasharray="1 1"
            strokeDashoffset={0}
            className="line-cursor-ring"
          />
          <line
            ref={beamRef}
            x1="0"
            y1="-10"
            x2="0"
            y2="10"
            stroke={teal}
            strokeWidth="1.25"
            strokeLinecap="round"
            style={{ opacity: 0, transition: 'opacity 160ms linear' }}
          />

        </svg>
      </div>
    </>
  );
};
