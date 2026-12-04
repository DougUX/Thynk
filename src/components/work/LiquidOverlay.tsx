// @ts-nocheck
'use client';

import { useRef, useEffect } from 'react';

/* ─── Vertex shader ─────────────────────────────────────────────── */
const VS = `
attribute vec2 a_pos;
attribute vec2 a_uv;
varying vec2 v_uv;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
  v_uv = a_uv;
}
`;

/* ─── Fragment shader — liquid displacement ─────────────────────── */
const FS = `
precision mediump float;

uniform vec2  u_mouse;    // cursor in UV space (0-1, Y flipped)
uniform float u_str;      // 0 = idle, 1 = full hover
uniform float u_time;     // seconds
uniform float u_aspect;   // canvas width / height

varying vec2 v_uv;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i),             hash(i + vec2(1,0)), f.x),
    mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p  = p * 2.1 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = v_uv;

  /* ── cursor proximity ── */
  vec2 toMouse = (uv - u_mouse) * vec2(u_aspect, 1.0);
  float dist   = length(toMouse);
  float zone   = max(0.0, 1.0 - dist / 0.32);
  zone         = zone * zone;

  /* ── flowing liquid noise ── */
  float t  = u_time * 0.28;
  vec2 flow = vec2(
    fbm(uv * 5.0 + vec2(t,      t * 0.4)) - 0.5,
    fbm(uv * 5.0 + vec2(t * 0.4, t) + vec2(3.7, 6.1)) - 0.5
  );

  /* ── displacement strength: stronger at cursor ── */
  float ds   = u_str * (zone * 0.18 + 0.012);
  vec2  disp = uv + flow * ds;

  /* ── base dark card colour with subtle texture ── */
  float tex = fbm(disp * 32.0 + flow);
  vec3  col = vec3(0.09, 0.09, 0.10) + tex * 0.10 - 0.05;

  /* ── THYNK green shimmer near cursor ── */
  vec3 thynkGreen = vec3(0.012, 1.0, 0.82);
  col = mix(col, thynkGreen * 0.28, zone * u_str * 0.9);

  /* ── flowing green veins along displacement ── */
  float veins = fbm(disp * 12.0 + t) * u_str * 0.12;
  col        += thynkGreen * veins;

  /* ── vignette ── */
  float vig = 1.0 - length((uv - 0.5) * 1.5);
  col      *= clamp(vig, 0.0, 1.0) * 0.45 + 0.55;

  gl_FragColor = vec4(col, 1.0);
}
`;

/* ─────────────────────────────────────────────────────────────────
   LiquidOverlay
   Single WebGL canvas, position: fixed, repositions over the
   currently-hovered card element every animation frame.
───────────────────────────────────────────────────────────────────── */
export default function LiquidOverlay({
  targetEl,
}: {
  targetEl: HTMLElement | null;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gl_       = useRef<WebGLRenderingContext | null>(null);
  const uniforms  = useRef<Record<string, WebGLUniformLocation | null>>({});
  const mouse     = useRef({ x: 0.5, y: 0.5 });
  const strength  = useRef(0);
  const raf       = useRef(0);
  const elRef     = useRef<HTMLElement | null>(null);
  const t0        = useRef(Date.now());

  /* ── Init WebGL once on mount ── */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false });
    if (!gl) return;
    gl_.current = gl;

    const mkShader = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, mkShader(gl.VERTEX_SHADER,   VS));
    gl.attachShader(prog, mkShader(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    /* Interleaved quad: [pos.x, pos.y, uv.x, uv.y] × 4 verts */
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
      -1,-1, 0,0,
       1,-1, 1,0,
      -1, 1, 0,1,
       1, 1, 1,1,
    ]), gl.STATIC_DRAW);

    const STRIDE = 16; // 4 floats × 4 bytes
    const aPos = gl.getAttribLocation(prog, 'a_pos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, STRIDE, 0);

    const aUv = gl.getAttribLocation(prog, 'a_uv');
    gl.enableVertexAttribArray(aUv);
    gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, STRIDE, 8);

    uniforms.current = {
      mouse:  gl.getUniformLocation(prog, 'u_mouse'),
      str:    gl.getUniformLocation(prog, 'u_str'),
      time:   gl.getUniformLocation(prog, 'u_time'),
      aspect: gl.getUniformLocation(prog, 'u_aspect'),
    };

    /* Global mouse tracker → UV relative to current target card */
    const onMove = (e: MouseEvent) => {
      const el = elRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      mouse.current.x = (e.clientX - r.left) / r.width;
      mouse.current.y = 1 - (e.clientY - r.top)  / r.height;
    };
    window.addEventListener('mousemove', onMove);

    /* Render loop */
    const loop = () => {
      const el  = elRef.current;
      const cvs = canvas;

      if (el) {
        const r = el.getBoundingClientRect();
        /* Resize & reposition canvas over card */
        if (cvs.width !== Math.round(r.width) || cvs.height !== Math.round(r.height)) {
          cvs.width  = Math.round(r.width);
          cvs.height = Math.round(r.height);
          gl.viewport(0, 0, cvs.width, cvs.height);
        }
        cvs.style.top    = r.top  + 'px';
        cvs.style.left   = r.left + 'px';
        cvs.style.width  = r.width  + 'px';
        cvs.style.height = r.height + 'px';
        cvs.style.opacity = '1';

        strength.current += (1 - strength.current) * 0.07;
      } else {
        strength.current += (0 - strength.current) * 0.07;
        if (strength.current < 0.005) {
          cvs.style.opacity = '0';
        }
      }

      if (strength.current > 0.004) {
        const u = uniforms.current;
        const t = (Date.now() - t0.current) / 1000;
        const r = elRef.current?.getBoundingClientRect();
        gl.uniform2f(u.mouse,  mouse.current.x, mouse.current.y);
        gl.uniform1f(u.str,    strength.current);
        gl.uniform1f(u.time,   t);
        gl.uniform1f(u.aspect, r ? r.width / r.height : 1.78);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }

      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf.current);
      window.removeEventListener('mousemove', onMove);
    };
  }, []);

  /* Sync target element ref */
  useEffect(() => {
    elRef.current = targetEl;
  }, [targetEl]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position:      'fixed',
        top:           '-9999px',
        left:          '-9999px',
        pointerEvents: 'none',
        zIndex:        150,
        opacity:       0,
        transition:    'opacity 0.2s',
      }}
    />
  );
}
