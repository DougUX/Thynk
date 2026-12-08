// @ts-nocheck
'use client';

import { useEffect, useRef, useState } from 'react';

/*
  LiquidCursor — a drop of thynkGreen liquid that follows the mouse.
  ─────────────────────────────────────────────────────────────────
  Rendered as metaballs in one WebGL fragment shader, so every drop on
  screen shares one surface: when two drops come close they bridge and
  melt into each other instead of overlapping.

  · Head + tail: a chain of drops follows the pointer. Standing still they
    pool into one round drop under the reticle; moving, the chain stretches
    into a liquid tail and swells with speed.
  · Splashes: quick flicks shed small droplets that fly off, slow down and
    get pulled back in.
  · Scroll: the tail sticks to the page for a moment (it smears up or down
    with the scroll), and a few free drops float in the page and drift
    with it. When the cursor comes near one it reaches out, connects and
    swallows it, and a new one drifts in later.
  · The canvas uses mix-blend-mode: difference, so the green drop turns
    white type red underneath and never hides what it passes over.
  · Mouse / trackpad only (fine pointer). Pauses when the tab is hidden.
*/

const MAX = 40; // must match the shader loop bound
const TAIL = 12;
const SPLASH = 12;
const FREE = 6;

const VERT = `
attribute vec2 p;
void main(){ gl_Position = vec4(p, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;
uniform vec3 uB[${MAX}];
uniform int uN;
uniform vec2 uRes;
uniform float uDpr;
void main(){
  vec2 px = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uDpr;
  float f = 0.0;
  vec2 g = vec2(0.0);
  for (int i = 0; i < ${MAX}; i++) {
    if (i >= uN) break;
    vec3 b = uB[i];
    vec2 d = px - b.xy;
    float d2 = dot(d, d) + 1.0;
    float r2 = b.z * b.z;
    float k = r2 / d2;
    f += k;
    g += -2.0 * k / d2 * d;
  }
  if (f < 0.55) { gl_FragColor = vec4(0.0); return; }
  // Anti-aliased edge (the field is 1.0 on the surface).
  float w = max(length(g) * 0.9 / uDpr, 0.002);
  float a = smoothstep(1.0 - w, 1.0 + w, f);
  // Fake liquid lighting from the field slope: lit top-left, darker rim.
  vec3 n = normalize(vec3(-g * 6.0, 1.0));
  vec3 l = normalize(vec3(-0.45, -0.55, 0.7));
  float diff = clamp(dot(n, l), 0.0, 1.0);
  vec3 h = normalize(l + vec3(0.0, 0.0, 1.0));
  float spec = pow(clamp(dot(n, h), 0.0, 1.0), 28.0);
  vec3 green = vec3(0.012, 1.0, 0.82);
  vec3 col = green * (0.72 + 0.28 * diff) + vec3(spec * 0.55);
  gl_FragColor = vec4(col * a, a);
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

export default function LiquidCursor() {
  const [enabled, setEnabled] = useState(false);
  const canvasRef = useRef(null);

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
    if (!canvas) return;
    const gl = canvas.getContext('webgl', {
      premultipliedAlpha: true,
      alpha: true,
      antialias: false,
      powerPreference: 'low-power',
    });
    if (!gl) return;

    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return;
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uB = gl.getUniformLocation(prog, 'uB');
    const uN = gl.getUniformLocation(prog, 'uN');
    const uRes = gl.getUniformLocation(prog, 'uRes');
    const uDpr = gl.getUniformLocation(prog, 'uDpr');
    const data = new Float32Array(MAX * 3);

    let W = 0, H = 0, dpr = 1;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();

    // ── State ─────────────────────────────────────────────────────────
    const mouse = { x: -200, y: -200, seen: false, inside: false };
    let presence = 0; // 0..1, fades the drop in/out when the pointer leaves
    let speed = 0; // smoothed px/frame
    let lastX = 0, lastY = 0;

    const tail = Array.from({ length: TAIL }, () => ({ x: -200, y: -200 }));
    const splash = []; // {x,y,vx,vy,r,life}

    const rand = (a, b) => a + Math.random() * (b - a);
    const free = Array.from({ length: FREE }, () => ({ x: 0, y: 0, r: 0, target: 0, t: rand(0, 6.28), sp: rand(0.3, 0.7), born: false }));
    const placeFree = (d, anywhere) => {
      d.x = rand(W * 0.06, W * 0.94);
      d.y = anywhere ? rand(H * 0.1, H * 0.9) : (Math.random() < 0.5 ? -40 : H + 40);
      d.target = rand(5, 11);
      d.r = anywhere ? d.target : 0;
      d.born = true;
    };

    let lastScroll = window.scrollY;
    let scrollV = 0;

    const onMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.inside = true;
      if (!mouse.seen) {
        mouse.seen = true;
        lastX = mouse.x;
        lastY = mouse.y;
        tail.forEach((t) => { t.x = mouse.x; t.y = mouse.y; });
        free.forEach((d) => placeFree(d, true));
      }
    };
    const onLeave = () => { mouse.inside = false; };
    const onDown = () => {
      // A press squeezes out a ring of droplets.
      if (!mouse.seen) return;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + rand(-0.3, 0.3);
        const v = rand(3, 6);
        splash.push({ x: mouse.x, y: mouse.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rand(4, 7), life: 1 });
      }
      while (splash.length > SPLASH) splash.shift();
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    document.documentElement.addEventListener('mouseleave', onLeave);
    window.addEventListener('blur', onLeave);
    window.addEventListener('resize', resize, { passive: true });

    let raf = 0;
    let prev = performance.now();
    let n = 0;

    const push = (x, y, r) => {
      if (n >= MAX || r < 0.5) return;
      data[n * 3] = x;
      data[n * 3 + 1] = y;
      data[n * 3 + 2] = r;
      n++;
    };

    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min((now - prev) / 16.667, 3); // in 60fps frames
      prev = now;

      // Scroll: how far the page moved this frame.
      const sy = window.scrollY;
      const dScroll = sy - lastScroll;
      lastScroll = sy;
      scrollV += (dScroll - scrollV) * 0.25;

      presence += ((mouse.inside && mouse.seen ? 1 : 0) - presence) * Math.min(0.12 * dt, 1);

      // Pointer speed (smoothed).
      const mvx = mouse.x - lastX;
      const mvy = mouse.y - lastY;
      lastX = mouse.x;
      lastY = mouse.y;
      const inst = Math.hypot(mvx, mvy) / dt;
      speed += (inst - speed) * 0.18;
      const swell = Math.min(speed / 38, 1);

      // Tail: the liquid "sticks" to the page while scrolling, so the
      // chain is pushed against the scroll and has to catch up.
      for (let i = 0; i < TAIL; i++) {
        const t = tail[i];
        t.y -= dScroll * (0.35 + 0.6 * (i / TAIL));
        const lead = i === 0 ? mouse : tail[i - 1];
        const k = 1 - Math.pow(1 - (i === 0 ? 0.55 : 0.42), dt);
        t.x += (lead.x - t.x) * k;
        t.y += (lead.y - t.y) * k;
      }

      // Splashes from fast flicks and fast scrolls.
      if (mouse.inside && (inst > 26 || Math.abs(dScroll) > 40) && Math.random() < 0.5 * dt) {
        const nx = -mvy / (inst * dt || 1);
        const ny = mvx / (inst * dt || 1);
        const side = Math.random() < 0.5 ? -1 : 1;
        splash.push({
          x: mouse.x,
          y: mouse.y,
          vx: mvx * 0.35 + nx * side * rand(1.5, 3.5),
          vy: mvy * 0.35 + ny * side * rand(1.5, 3.5) - dScroll * 0.15,
          r: rand(3.5, 7.5),
          life: 1,
        });
        while (splash.length > SPLASH) splash.shift();
      }
      for (let i = splash.length - 1; i >= 0; i--) {
        const s = splash[i];
        s.x += s.vx * dt;
        s.y += s.vy * dt - dScroll * 0.5;
        const fr = Math.pow(0.9, dt);
        s.vx *= fr;
        s.vy *= fr;
        // Pulled back toward the drop once it has slowed down.
        const dx = mouse.x - s.x, dy = mouse.y - s.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d < 260) {
          const pull = 0.06 * (1 - d / 260) * dt;
          s.vx += (dx / d) * pull * 6;
          s.vy += (dy / d) * pull * 6;
        }
        s.life -= 0.012 * dt;
        if (s.life <= 0 || d < 8) splash.splice(i, 1);
      }

      // Free drops: float, drift with the page, get drawn in and absorbed.
      let absorbed = 0;
      for (const d of free) {
        if (!d.born) continue;
        d.t += 0.012 * dt * d.sp;
        d.y -= dScroll * 0.55;
        d.x += Math.sin(d.t * 1.7) * 0.15 * dt;
        d.y += Math.cos(d.t) * 0.12 * dt;
        d.r += (d.target - d.r) * Math.min(0.03 * dt, 1);
        if (mouse.inside) {
          const dx = mouse.x - d.x, dy = mouse.y - d.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 200) {
            const k = (1 - dist / 200);
            d.x += dx * k * k * 0.08 * dt;
            d.y += dy * k * k * 0.08 * dt;
          }
          if (dist < 14) {
            absorbed += d.r;
            placeFree(d, false);
          }
        }
        // Waiting just off screen, they drift slowly back in.
        if (d.y < 0) d.y += 0.25 * dt;
        else if (d.y > H) d.y -= 0.25 * dt;
        if (d.y < -120 || d.y > H + 120) placeFree(d, false);
      }
      if (absorbed) speed += absorbed * 2; // a little gulp

      // ── Build the blob list ────────────────────────────────────────
      n = 0;
      const p = presence;
      if (p > 0.01) {
        const breathe = 1 + Math.sin(now * 0.004) * 0.04;
        for (let i = 0; i < TAIL; i++) {
          const f = 1 - i / (TAIL + 2);
          const r = (5.5 * f + 3.2) * (1 + swell * 0.55) * breathe * p;
          push(tail[i].x, tail[i].y, r);
        }
        for (const s of splash) push(s.x, s.y, s.r * Math.min(s.life * 1.6, 1) * p);
      }
      for (const d of free) if (d.born) push(d.x, d.y, d.r);

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform3fv(uB, data);
      gl.uniform1i(uN, n);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uDpr, dpr);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const onVis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) {
        prev = performance.now();
        lastScroll = window.scrollY;
        raf = requestAnimationFrame(frame);
      }
    };
    document.addEventListener('visibilitychange', onVis);
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      document.documentElement.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('blur', onLeave);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVis);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, [enabled]);

  if (!enabled) return null;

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
        mixBlendMode: 'difference',
      }}
    />
  );
}
