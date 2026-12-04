// @ts-nocheck
'use client';

/*
  WaterRipple — classic 2D wave-equation simulation driving an SVG feDisplacementMap.
  Creates genuine propagating water ripples that distort all DOM content (images + text)
  beneath the cursor, matching the unseen.co style effect.

  Architecture:
  1. Hidden 128×72 canvas holds the displacement heightmap (R = ΔX, G = ΔY)
  2. Wave physics: new_h = (sum_of_4_neighbours / 2) − prev_h, damped by 0.986
  3. Gradient of the heightmap → per-pixel refraction direction
  4. SVG feImage reads the canvas via data-URL → feDisplacementMap distorts DOM
  5. Filter applied to #page-content wrapper (preserves cursor + header unfiltered)

  Subtle mouse-parallax is also added to any element with [data-depth] attribute.
*/

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

const EXCLUDED = ['/work/velvora', '/work/valoire'];

/* Displacement-map canvas resolution — 16:9, small for performance */
const W = 128, H = 72;

export default function WaterRipple() {
  const pathname = usePathname();
  const excluded = EXCLUDED.some(p => pathname?.startsWith(p));

  useEffect(() => {
    if (excluded) return;

    /* ── Off-screen canvas ──────────────────────────────────── */
    const mc = document.createElement('canvas');
    mc.width = W; mc.height = H;
    const mctx = mc.getContext('2d');

    /* ── Wave simulation buffers ────────────────────────────── */
    let cur = new Float32Array(W * H);   // current height
    let prv = new Float32Array(W * H);   // previous height

    function addDrop(px, py, strength) {
      const bx = Math.round((px / window.innerWidth)  * (W - 2)) + 1;
      const by = Math.round((py / window.innerHeight) * (H - 2)) + 1;
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          if (dx * dx + dy * dy <= 16) {
            const nx = bx + dx, ny = by + dy;
            if (nx > 0 && nx < W - 1 && ny > 0 && ny < H - 1) {
              cur[ny * W + nx] = strength;
            }
          }
        }
      }
    }

    /* Classical 2-D wave equation: h_new = (Σneighbours / 2) - h_old, damped */
    function stepWave() {
      for (let y = 1; y < H - 1; y++) {
        for (let x = 1; x < W - 1; x++) {
          const i = y * W + x;
          const s = cur[i - 1] + cur[i + 1] + cur[(y - 1) * W + x] + cur[(y + 1) * W + x];
          prv[i] = (s * 0.5 - prv[i]) * 0.986;   /* 0.986 = damping factor */
        }
      }
      /* swap buffers */
      const t = cur; cur = prv; prv = t;
    }

    /* Gradient of height → displacement vectors → RGBA displacement image */
    function buildMap() {
      const img = mctx.createImageData(W, H);
      const d   = img.data;
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          const i = y * W + x;
          const gx = (x > 0 && x < W - 1) ? (cur[i + 1] - cur[i - 1]) * 0.3 : 0;
          const gy = (y > 0 && y < H - 1) ? (cur[(y + 1) * W + x] - cur[(y - 1) * W + x]) * 0.3 : 0;
          const p  = i * 4;
          d[p]     = Math.max(0, Math.min(255, 128 + gx));  /* R → horizontal disp */
          d[p + 1] = Math.max(0, Math.min(255, 128 + gy));  /* G → vertical disp   */
          d[p + 2] = 128;
          d[p + 3] = 255;
        }
      }
      mctx.putImageData(img, 0, 0);
    }

    /* ── SVG filter injection ────────────────────────────────── */
    const NS = 'http://www.w3.org/2000/svg';

    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('width', '0');
    svg.setAttribute('height', '0');
    svg.setAttribute('aria-hidden', 'true');
    svg.style.cssText = 'position:fixed;top:0;left:0;pointer-events:none;';

    const defs   = document.createElementNS(NS, 'defs');
    const filter = document.createElementNS(NS, 'filter');
    filter.setAttribute('id', 'thynk-water');
    filter.setAttribute('x', '-5%');
    filter.setAttribute('y', '-5%');
    filter.setAttribute('width', '110%');
    filter.setAttribute('height', '110%');
    filter.setAttribute('color-interpolation-filters', 'sRGB');

    const feImg = document.createElementNS(NS, 'feImage');
    feImg.setAttribute('result', 'wmap');
    feImg.setAttribute('preserveAspectRatio', 'none');

    const feD = document.createElementNS(NS, 'feDisplacementMap');
    feD.setAttribute('in', 'SourceGraphic');
    feD.setAttribute('in2', 'wmap');
    feD.setAttribute('scale', '18');          /* max pixel shift ≈ ±18px */
    feD.setAttribute('xChannelSelector', 'R');
    feD.setAttribute('yChannelSelector', 'G');

    filter.appendChild(feImg);
    filter.appendChild(feD);
    defs.appendChild(filter);
    svg.appendChild(defs);
    document.body.appendChild(svg);

    /* Apply to the content wrapper (cursor + header remain sharp) */
    const target = document.getElementById('page-content');
    if (target) target.style.filter = 'url(#thynk-water)';

    /* ── RAF loop ────────────────────────────────────────────── */
    let rafId, lx = -1, ly = -1, active = false, frame = 0;

    function loop() {
      stepWave();
      frame++;

      /* Only build + upload map when waves are active, or every 60 frames as keep-alive */
      if (active || frame % 60 === 0) {
        buildMap();
        /* JPEG is faster to encode than PNG for smooth gradient data */
        feImg.setAttribute('href', mc.toDataURL('image/jpeg', 0.85));

        /* Settle detection: sample every 64th cell */
        let peak = 0;
        for (let i = 0; i < cur.length; i += 64) {
          const v = Math.abs(cur[i]);
          if (v > peak) peak = v;
        }
        active = peak > 0.3;
      }

      rafId = requestAnimationFrame(loop);
    }

    function onMove(e) {
      if (lx >= 0) {
        const dx = e.clientX - lx, dy = e.clientY - ly;
        const spd = Math.sqrt(dx * dx + dy * dy);
        if (spd > 1.5) {
          /* Stronger ripple the faster you move */
          const str = Math.min(320, 80 + spd * 12);
          addDrop(e.clientX, e.clientY, str);
          active = true;
        }
      }
      lx = e.clientX;
      ly = e.clientY;
    }

    window.addEventListener('mousemove', onMove, { passive: true });
    rafId = requestAnimationFrame(loop);

    /* ── Subtle parallax on [data-depth] elements ────────────── */
    let cx = 0, cy = 0;
    function onParallax(e) {
      cx = (e.clientX / window.innerWidth  - 0.5) * 2;  /* -1 … +1 */
      cy = (e.clientY / window.innerHeight - 0.5) * 2;
      document.querySelectorAll('[data-depth]').forEach(el => {
        const d = parseFloat(el.getAttribute('data-depth')) || 0.5;
        el.style.transform = `translate(${cx * d * 8}px, ${cy * d * 6}px)`;
      });
    }
    window.addEventListener('mousemove', onParallax, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mousemove', onParallax);
      if (target) target.style.filter = '';
      if (svg.parentNode) svg.parentNode.removeChild(svg);
      document.querySelectorAll('[data-depth]').forEach(el => {
        el.style.transform = '';
      });
    };
  }, [excluded]);

  return null;   /* no DOM output — everything is injected imperatively */
}
