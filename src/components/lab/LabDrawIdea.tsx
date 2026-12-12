// @ts-nocheck
'use client';

/*
  "Your turn": a sketch pad on the Lab where visitors draw an idea (serious or
  not) and send it to the studio. The drawing goes to the PHP mailer as a JPEG
  and lands in Doug's inbox as an image, with the visitor's email to reply to.
  The pad is a bounded box, so on phones a finger draws inside it and the page
  still scrolls everywhere else.
*/

import { useRef, useEffect, useState } from 'react';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import Scribble, { HandNote } from './Scribble';

const EASE = [0.16, 1, 0.3, 1];
const ENDPOINT =
  process.env.NEXT_PUBLIC_CONTACT_ENDPOINT || 'https://mailer.thynk.uk/api-contact.php';

// Drawing surface in its own units; the canvas is scaled to fit the box.
const W = 1200;
const H = 900;
const BG = '#0b0b0d';
const INK = [
  { c: '#FFFFFF', name: 'White pencil' },
  { c: '#03FFD1', name: 'Teal pencil' },
  { c: '#FF2D2D', name: 'Red pencil' },
];

function paint(ctx, strokes) {
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, W, H);
  // Faint sketch-paper grid, so the sent image looks like the pad.
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 1;
  for (let x = 60; x < W; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = 60; y < H; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const s of strokes) drawStroke(ctx, s);
}

function drawStroke(ctx, s) {
  const p = s.points;
  ctx.strokeStyle = s.color;
  ctx.fillStyle = s.color;
  ctx.lineWidth = s.width;
  if (p.length === 1) {
    ctx.beginPath();
    ctx.arc(p[0].x, p[0].y, s.width / 2, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  ctx.beginPath();
  ctx.moveTo(p[0].x, p[0].y);
  for (let i = 1; i < p.length - 1; i++) {
    const mx = (p[i].x + p[i + 1].x) / 2;
    const my = (p[i].y + p[i + 1].y) / 2;
    ctx.quadraticCurveTo(p[i].x, p[i].y, mx, my);
  }
  const last = p[p.length - 1];
  ctx.lineTo(last.x, last.y);
  ctx.stroke();
}

export default function LabDrawIdea() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });
  const canvasRef = useRef(null);
  const strokes = useRef([]);
  const live = useRef(null);
  const [ink, setInk] = useState(1);
  const [count, setCount] = useState(0); // strokes drawn, drives the buttons
  const [form, setForm] = useState({ name: '', email: '', note: '' });
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error
  const [error, setError] = useState('');

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    c.width = W;
    c.height = H;
    paint(c.getContext('2d'), strokes.current);
  }, []);

  const toPad = (e) => {
    const r = canvasRef.current.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
  };

  const onDown = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (status === 'sent') return;
    e.preventDefault();
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
    const s = { color: INK[ink].c, width: 5, points: [toPad(e)] };
    live.current = s;
    strokes.current.push(s);
    drawStroke(canvasRef.current.getContext('2d'), s);
  };

  const onMove = (e) => {
    const s = live.current;
    if (!s) return;
    const p = toPad(e);
    const prev = s.points[s.points.length - 1];
    if (Math.hypot(p.x - prev.x, p.y - prev.y) < 1.5) return;
    s.points.push(p);
    const ctx = canvasRef.current.getContext('2d');
    ctx.strokeStyle = s.color;
    ctx.lineWidth = s.width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(prev.x, prev.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  };

  const onUp = () => {
    if (!live.current) return;
    live.current = null;
    // Repaint smoothed once the stroke is finished.
    paint(canvasRef.current.getContext('2d'), strokes.current);
    setCount(strokes.current.length);
  };

  const undo = () => {
    strokes.current.pop();
    paint(canvasRef.current.getContext('2d'), strokes.current);
    setCount(strokes.current.length);
  };

  const clear = () => {
    strokes.current = [];
    paint(canvasRef.current.getContext('2d'), strokes.current);
    setCount(0);
  };

  const send = async (e) => {
    e.preventDefault();
    if (status === 'sending') return;
    if (!strokes.current.length) {
      setError('Draw something first, even a squiggle.');
      setStatus('error');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      setError('Add your email so we can reply.');
      setStatus('error');
      return;
    }
    setStatus('sending');
    setError('');
    const drawing = canvasRef.current.toDataURL('image/jpeg', 0.86);
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          kind: 'idea',
          name: form.name.trim() || 'Lab visitor',
          email: form.email.trim(),
          message: form.note.trim(),
          drawing,
          _gotcha: e.currentTarget.elements?._gotcha?.value || '',
        }),
      });
      const data = (res.headers.get('content-type') || '').includes('application/json')
        ? await res.json()
        : null;
      if (res.ok && data?.ok) {
        setStatus('sent');
        return;
      }
      setError(
        res.status === 400 || res.status === 429
          ? data?.error || 'Please check the form and try again.'
          : 'Could not send it right now. Try again, or email doug@thynk.uk.'
      );
    } catch {
      setError('Could not send it right now. Check your connection and try again.');
    }
    setStatus('error');
  };

  const again = () => {
    clear();
    setForm((f) => ({ ...f, note: '' }));
    setStatus('idle');
  };

  const field =
    'w-full bg-transparent border-b border-white/25 focus:border-thynkGreen outline-none py-2 font-hand text-[22px] text-white placeholder:text-white/35 transition-colors duration-300';

  return (
    <section ref={ref} id="draw-your-idea" className="bg-black px-6 sm:px-8 md:px-16 pb-24 md:pb-40">
      {/* Phones: copy, pad, form. Desktop: copy and form left, pad right. */}
      <div className="grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:grid-rows-[auto_1fr] gap-x-16 gap-y-10 items-start">
        {/* Copy */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ duration: 0.9, ease: EASE }}
          className="order-1 lg:col-start-1 lg:row-start-1"
        >
          <p className="w-fit bg-thynkRed text-black px-2.5 py-1 text-[10px] tracking-[0.4em] uppercase font-futura mb-8">
            Your turn
          </p>
          <h2
            className="font-futura font-bold text-white leading-[0.95]"
            style={{ fontSize: 'clamp(2.2rem, 5vw, 5.5rem)' }}
          >
            DRAW YOUR <span className="whitespace-nowrap"><Scribble kind="circle" color="#03FFD1" width={3} delay={0.8}>IDEA</Scribble><span className="text-thynkRed">.</span></span>
          </h2>
          <p className="text-white/60 font-futura text-sm md:text-base leading-relaxed mt-6 max-w-md">
            Serious or not. A bottle, a box, a thing that doesn&apos;t exist yet. Sketch it here and
            send it to the studio, and we&apos;ll see what we can make of it.
          </p>
          <HandNote className="mt-6 text-[22px] -rotate-1" delay={1.4}>
            stick figures welcome
          </HandNote>
        </motion.div>

        {/* Form */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.1 }}
          className="order-3 lg:col-start-1 lg:row-start-2"
        >

          <AnimatePresence mode="wait">
            {status === 'sent' ? (
              <motion.div
                key="sent"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className=""
              >
                <p className="font-hand text-thynkGreen text-[28px] leading-tight">
                  got it! it&apos;s on Doug&apos;s desk now ✓
                </p>
                <p className="text-white/60 font-futura text-sm mt-3">
                  We&apos;ll reply to {form.email}.
                </p>
                <button
                  type="button"
                  onClick={again}
                  className="mt-6 px-5 py-3 border border-white/30 hover:border-thynkGreen hover:text-thynkGreen text-white font-futura text-[11px] tracking-[0.25em] uppercase transition-colors duration-300"
                >
                  Draw another
                </button>
              </motion.div>
            ) : (
              <motion.form
                key="form"
                onSubmit={send}
                noValidate
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-5 max-w-md"
              >
                <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
                <label className="block">
                  <span className="sr-only">Your name</span>
                  <input
                    className={field}
                    placeholder="your name"
                    autoComplete="name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </label>
                <label className="block">
                  <span className="sr-only">Your email</span>
                  <input
                    className={field}
                    type="email"
                    placeholder="your email (so we can reply)"
                    autoComplete="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </label>
                <label className="block">
                  <span className="sr-only">A few words about it</span>
                  <input
                    className={field}
                    placeholder="a few words about it (optional)"
                    maxLength={600}
                    value={form.note}
                    onChange={(e) => setForm({ ...form, note: e.target.value })}
                  />
                </label>
                {status === 'error' && error && (
                  <p role="alert" className="font-futura text-sm text-thynkRed">{error}</p>
                )}
                <button
                  type="submit"
                  disabled={status === 'sending'}
                  className="inline-flex items-center gap-3 px-7 py-3.5 border border-thynkGreen text-thynkGreen hover:bg-thynkGreen hover:text-black disabled:opacity-60 font-futura text-xs tracking-[0.25em] uppercase transition-colors duration-300"
                >
                  <span>{status === 'sending' ? 'Sending…' : 'Send my idea'}</span>
                  <span aria-hidden="true">→</span>
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Pad */}
        <motion.div
          initial={{ opacity: 0, y: 30, rotate: 1.2 }}
          animate={inView ? { opacity: 1, y: 0, rotate: 0 } : { opacity: 0, y: 30, rotate: 1.2 }}
          transition={{ duration: 1, ease: EASE, delay: 0.15 }}
          className="order-2 lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:sticky lg:top-28"
        >
          <div className="relative border border-white/20">
            <canvas
              ref={canvasRef}
              aria-label="Drawing pad: draw your idea here"
              role="img"
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
              className="block w-full aspect-[4/3] cursor-crosshair select-none"
              style={{ touchAction: 'none' }}
            />
            <AnimatePresence>
              {count === 0 && status !== 'sent' && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 flex items-center justify-center font-hand text-white/45 text-[24px] md:text-[30px]"
                >
                  draw here ✎
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
            <span className="flex items-center gap-2">
              {INK.map((p, i) => (
                <button
                  key={p.c}
                  type="button"
                  onClick={() => setInk(i)}
                  aria-label={p.name}
                  aria-pressed={ink === i}
                  className="w-8 h-8 flex items-center justify-center"
                >
                  <span
                    className="block w-4 h-4 transition-transform duration-200"
                    style={{
                      background: p.c,
                      transform: ink === i ? 'scale(1.2) rotate(45deg)' : 'scale(0.85)',
                      outline: ink === i ? '1px solid rgba(255,255,255,0.6)' : 'none',
                      outlineOffset: 3,
                    }}
                  />
                </button>
              ))}
            </span>
            <button
              type="button"
              onClick={undo}
              disabled={!count || status === 'sent'}
              className="font-hand text-[22px] text-white/80 hover:text-thynkGreen disabled:text-white/30 transition-colors"
            >
              undo
            </button>
            <button
              type="button"
              onClick={clear}
              disabled={!count || status === 'sent'}
              className="font-hand text-[22px] text-white/80 hover:text-thynkGreen disabled:text-white/30 transition-colors"
            >
              rub it out
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
