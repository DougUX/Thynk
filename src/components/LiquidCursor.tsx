// @ts-nocheck
'use client';

import { useEffect, useRef, useState } from 'react';

/*
  LiquidCursor — a single perfume droplet that trails the native cursor.
  ──────────────────────────────────────────────────────────────────────
  The native pointer stays visible. One clear drop rides about 10 CSS px
  behind its tip, so the tip is always free for links and text.

  Sizes are fixed CSS pixels (the same on every screen and on Retina):
    main drop   12 px across at rest, grows to 16 px max by collecting
                beads, never longer than 20 px when stretched
    beads       3–5 px across

  Motion
    · The drop follows the pointer with a slight, smooth delay.
    · Slow movement keeps it round. Faster movement pulls a tail back
      along the path the pointer just travelled.
    · When the pointer stops, the tail catches up, overshoots once
      (a single wobble) and settles.

  Merging and splitting
    · A few tiny beads sit on the page to be collected. They scroll with it.
    · When the drop comes close, a narrow liquid bridge forms first
      (smooth union of the shapes), then widens as the bead flows into
      the drop and its volume is added.
    · On a sharp turn the tail sometimes pinches off into a bead, and
      the drop shrinks by that bead's volume. Circle back to collect it.

  Look: clear liquid with a crisp white glint, a soft secondary caustic
  and a faint #03FFD1 edge. No glow, no lasting trail.

  Drawn as signed-distance shapes in one WebGL fragment shader on a
  transparent, click-through, aria-hidden canvas overlay.

  Fallback: touch-only devices, or browsers without WebGL, get the
  reference loop (FALLBACK_SRC) as an inline muted video; visitors who
  prefer reduced motion get its still frame (FALLBACK_POSTER).
*/

// Set these once mouseani.mp4 is in public/ (null = no fallback element).
const FALLBACK_SRC = null; // e.g. '/Thynk-Lab-Videos/mouseani.mp4'
const FALLBACK_POSTER = null; // e.g. '/Thynk-Lab-Videos/mouseani-still.jpg'

// ── Spec, in CSS px ───────────────────────────────────────────────────
const OFFSET = 10; // drop centre sits this far behind the pointer tip
const R_START = 6; // 12 px across
const R_MAX = 8; // 16 px across
const R_MIN = 4.5; // never pinches below 9 px across
const MAX_LEN = 20; // longest the stretched drop may get, end to end
const TAIL_RATIO = 0.62; // tail end radius relative to the head
const BEAD_MIN = 1.5; // 3 px across
const BEAD_MAX = 2.5; // 5 px across
const BRIDGE = 3.2; // smooth-union width: how early the bridge appears
const MERGE_MS = 420;
const MAX_BEADS = 10; // must match the shader

const VERT = `
attribute vec2 p;
void main(){ gl_Position = vec4(p, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;
uniform vec4 uCap;      // head.xy, tail.xy  (CSS px, viewport)
uniform vec2 uCapR;     // head radius, tail radius
uniform vec3 uBead[${MAX_BEADS}];
uniform int uNB;
uniform vec2 uRes;
uniform float uDpr;
uniform float uK;

// Distance to a tapered capsule from a (radius ra) to b (radius rb),
// with its outward gradient.
float sdCap(vec2 p, vec2 a, vec2 b, float ra, float rb, out vec2 g) {
  vec2 ba = b - a;
  float h = length(ba);
  if (h < abs(ra - rb) + 0.01) {
    float da = length(p - a) - ra;
    float db = length(p - b) - rb;
    if (da < db) { g = normalize(p - a + 1e-4); return da; }
    g = normalize(p - b + 1e-4); return db;
  }
  vec2 dir = ba / h;
  vec2 per = vec2(dir.y, -dir.x);
  vec2 rel = p - a;
  float sx = dot(rel, per) < 0.0 ? -1.0 : 1.0;
  vec2 q = vec2(abs(dot(rel, per)), dot(rel, dir));
  float bb = (ra - rb) / h;
  float aa = sqrt(1.0 - bb * bb);
  float k = dot(q, vec2(-bb, aa));
  vec2 gq;
  float d;
  if (k < 0.0) { d = length(q) - ra; gq = normalize(q + 1e-4); }
  else if (k > aa * h) { vec2 v = q - vec2(0.0, h); d = length(v) - rb; gq = normalize(v + 1e-4); }
  else { d = dot(q, vec2(aa, bb)) - ra; gq = vec2(aa, bb); }
  g = per * gq.x * sx + dir * gq.y;
  return d;
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uDpr;

  vec2 g;
  float d = sdCap(p, uCap.xy, uCap.zw, uCapR.x, uCapR.y, g);
  float rl = uCapR.x;

  for (int i = 0; i < ${MAX_BEADS}; i++) {
    if (i >= uNB) break;
    vec3 b = uBead[i];
    vec2 v = p - b.xy;
    float lv = length(v) + 1e-4;
    float db = lv - b.z;
    vec2 gb = v / lv;
    // Polynomial smooth union: the liquid bridge between drop and bead.
    float h = clamp(0.5 + 0.5 * (db - d) / uK, 0.0, 1.0);
    float nd = mix(db, d, h) - uK * h * (1.0 - h);
    g = normalize(mix(gb, g, h) + 1e-4);
    rl = mix(b.z, rl, h);
    d = nd;
  }

  float px = 1.0 / uDpr;
  if (d > px * 1.5) { gl_FragColor = vec4(0.0); return; }

  float cover = 1.0 - smoothstep(-px * 0.75, px * 0.75, d);

  // Dome normal: flat in the middle, steep at the rim. Depth is measured
  // against the local radius, so a thin bridge reads as a steep ridge and
  // the glint runs across it.
  float depth = clamp(-d / max(rl, 0.8), 0.0, 1.0);
  float u = 1.0 - depth;
  float nz = sqrt(max(1.0 - u * u, 0.0));
  vec3 n = normalize(vec3(g * u, nz + 0.0001));

  vec3 L = normalize(vec3(-0.55, -0.65, 0.55));   // light from top-left
  vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
  float ndh = max(dot(n, H), 0.0);
  float glint = smoothstep(0.955, 0.985, ndh);    // crisp hot spot
  float sheen = pow(ndh, 18.0) * 0.35;            // soft roll-off

  // Light passing through the drop gathers on the far (lower-right) inner edge.
  float caustic = smoothstep(0.35, 0.85, dot(normalize(g + 1e-4), normalize(vec2(0.6, 0.75))))
                * smoothstep(0.35, 0.8, u) * (1.0 - smoothstep(0.85, 1.0, u)) * 0.38;

  float rim = smoothstep(0.62, 0.98, u);          // fresnel edge
  float darkRing = smoothstep(0.45, 0.8, u) * (1.0 - smoothstep(0.86, 1.0, u));

  // Premultiplied layering, back to front.
  vec3 col = vec3(0.0);
  float a = 0.0;
  float al = 0.08;   // 1. mostly clear body
  col = col * (1.0 - al) + vec3(0.02, 0.06, 0.06) * al; a = a * (1.0 - al) + al;
  al = darkRing * 0.32;   // 2. refraction darkening just inside the rim
  col = col * (1.0 - al); a = a * (1.0 - al) + al;
  al = rim * 0.32;   // 3. faint teal edge
  col = col * (1.0 - al) + vec3(0.012, 1.0, 0.82) * al; a = a * (1.0 - al) + al;
  al = clamp(caustic + sheen, 0.0, 1.0);   // 4. caustic + sheen
  col = col * (1.0 - al) + vec3(1.0) * al; a = a * (1.0 - al) + al;
  al = glint;   // 5. crisp white glint
  col = col * (1.0 - al) + vec3(1.0) * al; a = a * (1.0 - al) + al;

  gl_FragColor = vec4(col * cover, a * cover);
}
`;

function compile(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.warn('[LiquidCursor]', gl.getShaderInfoLog(s));
    return null;
  }
  return s;
}

// Same capsule distance on the CPU (used for touch detection).
function capDist(px, py, ax, ay, bx, by, ra, rb) {
  const hx = bx - ax, hy = by - ay;
  const h = Math.hypot(hx, hy);
  if (h < Math.abs(ra - rb) + 0.01) {
    return Math.min(Math.hypot(px - ax, py - ay) - ra, Math.hypot(px - bx, py - by) - rb);
  }
  const dx = hx / h, dy = hy / h;
  const rx = px - ax, ry = py - ay;
  const qx = Math.abs(rx * dy - ry * dx);
  const qy = rx * dx + ry * dy;
  const b = (ra - rb) / h;
  const a = Math.sqrt(1 - b * b);
  const k = -qx * b + qy * a;
  if (k < 0) return Math.hypot(qx, qy) - ra;
  if (k > a * h) return Math.hypot(qx, qy - h) - rb;
  return qx * a + qy * b - ra;
}

const rand = (a, b) => a + Math.random() * (b - a);
const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

function useMode() {
  // 'live' | 'video' | 'still' | 'off'
  const [mode, setMode] = useState('off');
  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pick = () => {
      // Reduced motion shows the still frame once there is one; until then
      // the live drop runs (Doug wants desktop motion even with the
      // macOS Reduce Motion setting on).
      if (reduce.matches && FALLBACK_POSTER) return setMode('still');
      if (!fine.matches) return setMode(FALLBACK_SRC ? 'video' : 'off');
      setMode('live');
    };
    pick();
    fine.addEventListener?.('change', pick);
    reduce.addEventListener?.('change', pick);
    return () => {
      fine.removeEventListener?.('change', pick);
      reduce.removeEventListener?.('change', pick);
    };
  }, []);
  return [mode, setMode];
}

function Fallback({ still }) {
  return (
    <div
      aria-hidden="true"
      className="fixed bottom-6 left-6 z-[60] w-16 h-16 pointer-events-none overflow-hidden"
    >
      {still ? (
        <img src={FALLBACK_POSTER} alt="" className="w-full h-full object-cover" />
      ) : (
        <video
          src={FALLBACK_SRC}
          poster={FALLBACK_POSTER || undefined}
          className="w-full h-full object-cover"
          autoPlay
          muted
          loop
          playsInline
        />
      )}
    </div>
  );
}

export default function LiquidCursor() {
  const [mode, setMode] = useMode();
  const canvasRef = useRef(null);

  useEffect(() => {
    if (mode !== 'live') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false });
    const fail = () => setMode(FALLBACK_SRC ? 'video' : 'off');
    if (!gl) return fail();

    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return fail();
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return fail();
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const U = (n) => gl.getUniformLocation(prog, n);
    const uCap = U('uCap'), uCapR = U('uCapR'), uBead = U('uBead'), uNB = U('uNB');
    const uRes = U('uRes'), uDpr = U('uDpr'), uK = U('uK');
    const beadData = new Float32Array(MAX_BEADS * 3);

    let W = 0, H = 0, dpr = 1;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();

    // ── State (CSS px) ──────────────────────────────────────────────
    const tip = { x: -100, y: -100 };
    let seen = false;
    let inside = false;
    let alpha = 0;
    let dirX = 0.6, dirY = -0.8; // last travel direction (drop sits opposite)
    let lastTipX = 0, lastTipY = 0;
    let offX = -0.6, offY = 0.8; // eased unit offset from the tip

    const head = { x: -100, y: -100 };
    const tail = { x: -100, y: -100, vx: 0, vy: 0 };
    let area = R_START * R_START; // main drop "volume" (r²)
    let jiggle = 0, jiggleV = 0; // radius wobble on settle
    const path = []; // recent head positions {t,x,y}
    const vHist = []; // recent head velocity samples {t,vx,vy}
    let lastPinch = 0;
    let pinches = 0, merges = 0;
    let wasMoving = false;

    const beads = []; // {x,y (document), r, r0, born, state, eligible, mt, sx, sy}

    const spawnBead = (x, y, r, born, eligible = true) => {
      if (beads.length >= MAX_BEADS) {
        // drop the idle bead furthest from the viewport centre
        let far = -1, fd = -1;
        beads.forEach((b, i) => {
          if (b.state === 'merging') return;
          const d = Math.abs(b.y - window.scrollY - H / 2);
          if (d > fd) { fd = d; far = i; }
        });
        if (far < 0) return;
        beads.splice(far, 1);
      }
      beads.push({ x, y, r, r0: r, born, state: 'idle', eligible, mt: 0, sx: 0, sy: 0 });
    };
    const scatterBead = (now) => {
      for (let tries = 0; tries < 20; tries++) {
        const x = rand(W * 0.08, W * 0.92);
        const y = rand(H * 0.15, H * 0.88);
        if (Math.hypot(x - tip.x, y - tip.y) < 160) continue;
        if (beads.some((b) => Math.hypot(b.x - x, b.y - window.scrollY - y) < 90)) continue;
        spawnBead(x, y + window.scrollY, rand(BEAD_MIN, BEAD_MAX), now);
        return;
      }
    };

    const onMove = (e) => {
      if (e.pointerType === 'touch') return;
      tip.x = e.clientX;
      tip.y = e.clientY;
      inside = true;
      if (!seen) {
        seen = true;
        lastTipX = tip.x; lastTipY = tip.y;
        head.x = tail.x = tip.x + offX * OFFSET;
        head.y = tail.y = tip.y + offY * OFFSET;
        const now = performance.now();
        for (let i = 0; i < 4; i++) scatterBead(now - 1000);
      }
    };
    const onLeave = () => { inside = false; };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', onLeave);
    window.addEventListener('blur', onLeave);
    window.addEventListener('resize', resize, { passive: true });

    let raf = 0;
    let prev = performance.now();
    let lastTopUp = 0;

    // Newest entry at or before time t.
    const sample = (arr, t) => {
      for (let i = arr.length - 1; i >= 0; i--) if (arr[i].t <= t) return arr[i];
      return arr[0];
    };

    let frames = 0;
    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      frames++;
      const dt = Math.max(Math.min(now - prev, 50), 1);
      prev = now;
      if (!seen) return;
      const sy = window.scrollY;

      alpha += ((inside ? 1 : 0) - alpha) * (1 - Math.exp(-dt / 90));

      // Travel direction of the pointer (the drop trails opposite to it).
      const mx = tip.x - lastTipX, my = tip.y - lastTipY;
      lastTipX = tip.x; lastTipY = tip.y;
      const ml = Math.hypot(mx, my);
      if (ml > 0.6) {
        const k = 1 - Math.exp(-dt / 70);
        dirX += (mx / ml - dirX) * k;
        dirY += (my / ml - dirY) * k;
        const l = Math.hypot(dirX, dirY) || 1;
        dirX /= l; dirY /= l;
      }
      // The drop sits behind the pointer (opposite its travel), but never
      // under the arrow's own body, which hangs down-right of the tip:
      // directions in that sector are pushed to its nearest edge.
      let ang = Math.atan2(-dirY, -dirX); // screen angle, y down
      const lo = -0.2, hi = 1.85; // ≈ -11° … 106°
      if (ang > lo && ang < hi) ang = ang - lo < hi - ang ? lo : hi;
      const k2 = 1 - Math.exp(-dt / 60);
      offX += (Math.cos(ang) - offX) * k2;
      offY += (Math.sin(ang) - offY) * k2;
      const ol = Math.hypot(offX, offY) || 1;
      const ax = tip.x + (offX / ol) * OFFSET;
      const ay = tip.y + (offY / ol) * OFFSET;

      // Head: slight, smooth delay behind the anchor.
      const hk = 1 - Math.exp(-dt / 38);
      const phx = head.x, phy = head.y;
      head.x += (ax - head.x) * hk;
      head.y += (ay - head.y) * hk;
      const hvx = (head.x - phx) / dt, hvy = (head.y - phy) / dt;
      const hs = Math.hypot(hvx, hvy); // px per ms

      path.push({ t: now, x: head.x, y: head.y });
      while (path.length && path[0].t < now - 200) path.shift();
      vHist.push({ t: now, vx: hvx, vy: hvy });
      while (vHist.length && vHist[0].t < now - 200) vHist.shift();

      // Tail: chases where the head was ~45 ms ago (so it lies along the
      // travelled path), on an under-damped spring: one overshoot on stop.
      // The lag (and so the stretch) only kicks in above a gentle speed,
      // so slow movement keeps the drop round.
      const lagK = Math.min(Math.max((hs - 0.15) / 0.45, 0), 1);
      const tgt = sample(path, now - 45 * lagK * lagK * (3 - 2 * lagK));
      const w0 = 2 * Math.PI * 7.5; // rad/s
      const zeta = 0.42;
      // Semi-implicit Euler in small sub-steps, stable at any frame rate.
      const steps = Math.ceil(dt / 4);
      const s = dt / 1000 / steps;
      for (let k = 0; k < steps; k++) {
        tail.vx += (w0 * w0 * (tgt.x - tail.x) - 2 * zeta * w0 * tail.vx) * s;
        tail.vy += (w0 * w0 * (tgt.y - tail.y) - 2 * zeta * w0 * tail.vy) * s;
        tail.x += tail.vx * s;
        tail.y += tail.vy * s;
      }

      // Size: the volume is shared between a wider head and a narrower tail end.
      const r = Math.sqrt(area);
      let L = Math.hypot(tail.x - head.x, tail.y - head.y);
      const stretch = Math.min(L / 10, 1);
      let rh = r * (1 - 0.18 * stretch);
      let rt = rh * (1 - (1 - TAIL_RATIO) * stretch);
      const maxL = Math.max(MAX_LEN - rh - rt, 0);
      if (L > maxL) {
        const f = maxL / L;
        tail.x = head.x + (tail.x - head.x) * f;
        tail.y = head.y + (tail.y - head.y) * f;
        L = maxL;
      }

      // Settle: a small radial jiggle when the drop comes to rest.
      const moving = hs > 0.08;
      if (wasMoving && !moving) jiggleV += 0.0035;
      wasMoving = moving;
      jiggleV += (-0.0009 * jiggle - 0.06 * jiggleV) * dt;
      jiggle += jiggleV * dt;
      const jg = 1 + Math.max(Math.min(jiggle, 0.06), -0.06);
      rh = Math.min(rh * jg, R_MAX);
      rt = Math.min(rt * jg, R_MAX);

      // Sharp turn: the tail sometimes pinches off into a bead.
      if (vHist.length > 6 && now - lastPinch > 650 && r > R_MIN + 0.5) {
        const a = sample(vHist, now - 90);
        const b = vHist[vHist.length - 1];
        const sa = Math.hypot(a.vx, a.vy), sb = Math.hypot(b.vx, b.vy);
        if (sa > 0.55 && sb > 0.35) {
          const cos = (a.vx * b.vx + a.vy * b.vy) / (sa * sb);
          if (cos < -0.15) {
            lastPinch = now;
            if (Math.random() < 0.55) {
              const br = rand(BEAD_MIN, 2.1);
              area = Math.max(area - br * br, R_MIN * R_MIN);
              spawnBead(tail.x, tail.y + sy, br, now - 1000, false);
              pinches++;
            }
          }
        }
      }

      // Beads: touch starts a merge (the bridge already shows before contact).
      for (let i = beads.length - 1; i >= 0; i--) {
        const b = beads[i];
        const bx = b.x, by = b.y - sy;
        if (b.state === 'idle') {
          const gap = capDist(bx, by, head.x, head.y, tail.x, tail.y, rh, rt) - b.r;
          if (!b.eligible && gap > 4) b.eligible = true;
          if (b.eligible && gap < 0.25 && alpha > 0.5) {
            b.state = 'merging';
            merges++;
            b.mt = now;
            b.sx = bx; b.sy = by;
          }
        } else {
          const p = Math.min((now - b.mt) / MERGE_MS, 1);
          const e = easeInOut(p);
          b.x = b.sx + (head.x - b.sx) * e;
          b.y = b.sy + (head.y - b.sy) * e + sy;
          const nr = b.r0 * Math.sqrt(1 - p);
          area = Math.min(area + (b.r * b.r - nr * nr), R_MAX * R_MAX);
          b.r = nr;
          if (p >= 1) beads.splice(i, 1);
        }
      }

      // Keep a couple of beads around to collect.
      if (now - lastTopUp > 2500) {
        lastTopUp = now;
        const visible = beads.filter((b) => b.state === 'idle' && b.y - sy > -20 && b.y - sy < H + 20).length;
        if (visible < 2) scatterBead(now);
      }

      // ── Draw ──────────────────────────────────────────────────────
      // The shader runs only inside small scissor boxes: one around the
      // drop (and any bead near it), one per other bead. Blending is off,
      // so overlapping boxes simply redraw the same pixels.
      const fade = Math.min(alpha * 1.2, 1);
      let nb = 0;
      const pad = 14;
      const box = [
        Math.min(head.x, tail.x) - pad, Math.min(head.y, tail.y) - pad,
        Math.max(head.x, tail.x) + pad, Math.max(head.y, tail.y) + pad,
      ];
      const boxes = [box];
      for (const b of beads) {
        const by = b.y - sy;
        if (by < -10 || by > H + 10) continue;
        const grow = Math.min((now - b.born) / 500, 1);
        const br = b.r * (b.state === 'idle' ? easeInOut(grow) : 1);
        if (br < 0.3) continue;
        beadData[nb * 3] = b.x;
        beadData[nb * 3 + 1] = by;
        beadData[nb * 3 + 2] = br;
        nb++;
        const bb = [b.x - 8, by - 8, b.x + 8, by + 8];
        if (bb[2] > box[0] - 20 && bb[0] < box[2] + 20 && bb[3] > box[1] - 20 && bb[1] < box[3] + 20) {
          box[0] = Math.min(box[0], bb[0]); box[1] = Math.min(box[1], bb[1]);
          box[2] = Math.max(box[2], bb[2]); box[3] = Math.max(box[3], bb[3]);
        } else boxes.push(bb);
      }

      gl.disable(gl.SCISSOR_TEST);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.uniform4f(uCap, head.x, head.y, tail.x, tail.y);
      gl.uniform2f(uCapR, Math.max(rh * fade, 0.01), Math.max(rt * fade, 0.01));
      gl.uniform3fv(uBead, beadData);
      gl.uniform1i(uNB, nb);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uDpr, dpr);
      gl.uniform1f(uK, BRIDGE);

      gl.enable(gl.SCISSOR_TEST);
      for (const [x0, y0, x1, y1] of boxes) {
        const sx0 = Math.max(Math.floor(x0 * dpr), 0);
        const sy0 = Math.max(Math.floor((H - y1) * dpr), 0);
        const sx1 = Math.min(Math.ceil(x1 * dpr), canvas.width);
        const sy1 = Math.min(Math.ceil((H - y0) * dpr), canvas.height);
        if (sx1 <= sx0 || sy1 <= sy0) continue;
        gl.scissor(sx0, sy0, sx1 - sx0, sy1 - sy0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    };

    const onVis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) {
        prev = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    document.addEventListener('visibilitychange', onVis);
    raf = requestAnimationFrame(frame);

    // Read-only state snapshot for automated checks.
    window.__thynkDrop = () => ({
      head: { x: head.x, y: head.y },
      tail: { x: tail.x, y: tail.y },
      r: Math.sqrt(area),
      frames,
      pinches,
      merges,
      tip: { x: tip.x, y: tip.y },
      beads: beads.map((b) => ({ x: b.x, y: b.y - window.scrollY, r: b.r, state: b.state, eligible: b.eligible })),
    });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('blur', onLeave);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVis);
      delete window.__thynkDrop;
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, [mode]);

  if (mode === 'video') return <Fallback still={false} />;
  if (mode === 'still') return <Fallback still />;
  if (mode !== 'live') return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: 9998,
      }}
    />
  );
}
