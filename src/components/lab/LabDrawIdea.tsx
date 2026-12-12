// @ts-nocheck
'use client';

/*
  "Your turn" on the Lab: a Send your idea button opens a full-screen drawing
  area. Visitors draw (serious or not), press Done, then give their name and
  email, and the drawing goes to the PHP mailer (kind = "idea") as a JPEG,
  arriving in Doug's inbox as an image he can reply to.
*/

import { useRef, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import Scribble, { HandNote } from './Scribble';

const EASE = [0.16, 1, 0.3, 1];
const ENDPOINT =
  process.env.NEXT_PUBLIC_CONTACT_ENDPOINT || 'https://mailer.thynk.uk/api-contact.php';

const BG = '#0b0b0d';
const LONG_SIDE = 1400; // drawing resolution on the longer side of the pad
const INK = [
  { c: '#FFFFFF', name: 'White pencil' },
  { c: '#03FFD1', name: 'Teal pencil' },
  { c: '#FF2D2D', name: 'Red pencil' },
];

function paint(ctx, size, strokes) {
  const { w, h } = size;
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, w, h);
  // Faint sketch-paper grid, so the sent image looks like the pad.
  const g = Math.round(Math.max(w, h) / 24);
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 1;
  for (let x = g; x < w; x += g) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
  for (let y = g; y < h; y += g) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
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

/* ── The full-screen drawing area ─────────────────────────────────────── */
function IdeaPad({ onClose }) {
  const canvasRef = useRef(null);
  const size = useRef({ w: 1200, h: 900 });
  const strokes = useRef([]);
  const live = useRef(null);
  const [ink, setInk] = useState(1);
  const [count, setCount] = useState(0);
  const [step, setStep] = useState('draw'); // draw | details | sent
  const [preview, setPreview] = useState('');
  const [form, setForm] = useState({ name: '', email: '', note: '' });
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => setError(''), [form]);

  // Lock the page behind, close on Escape.
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  // Size the drawing to the pad's shape (portrait on phones, wide on desktop).
  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const r = c.getBoundingClientRect();
    const k = LONG_SIDE / Math.max(r.width, r.height, 1);
    size.current = { w: Math.round(r.width * k), h: Math.round(r.height * k) };
    c.width = size.current.w;
    c.height = size.current.h;
    paint(c.getContext('2d'), size.current, strokes.current);
  }, []);

  const toPad = (e) => {
    const r = canvasRef.current.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * size.current.w,
      y: ((e.clientY - r.top) / r.height) * size.current.h,
    };
  };

  const onDown = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
    const s = { color: INK[ink].c, width: Math.max(4, LONG_SIDE / 280), points: [toPad(e)] };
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
    paint(canvasRef.current.getContext('2d'), size.current, strokes.current);
    setCount(strokes.current.length);
  };

  const undo = () => {
    strokes.current.pop();
    paint(canvasRef.current.getContext('2d'), size.current, strokes.current);
    setCount(strokes.current.length);
  };

  const clear = () => {
    strokes.current = [];
    paint(canvasRef.current.getContext('2d'), size.current, strokes.current);
    setCount(0);
  };

  const done = () => {
    if (!strokes.current.length) return;
    setPreview(canvasRef.current.toDataURL('image/jpeg', 0.86));
    setError('');
    setStep('details');
  };

  const send = async (e) => {
    e.preventDefault();
    if (sending) return;
    if (!form.name.trim()) return setError('What should we call you?');
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) return setError('Add your email so we can reply.');
    setSending(true);
    setError('');
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          kind: 'idea',
          name: form.name.trim(),
          email: form.email.trim(),
          message: form.note.trim(),
          drawing: preview,
          _gotcha: e.currentTarget.elements?._gotcha?.value || '',
        }),
      });
      const data = (res.headers.get('content-type') || '').includes('application/json')
        ? await res.json()
        : null;
      if (res.ok && data?.ok) {
        setStep('sent');
      } else {
        setError(
          res.status === 400 || res.status === 429
            ? data?.error || 'Please check the form and try again.'
            : 'Could not send it right now. Try again, or email doug@thynk.uk.'
        );
      }
    } catch {
      setError('Could not send it right now. Check your connection and try again.');
    }
    setSending(false);
  };

  const again = () => {
    clear();
    setForm((f) => ({ ...f, note: '' }));
    setStep('draw');
  };

  const field =
    'w-full bg-transparent border-b border-white/25 focus:border-thynkGreen outline-none py-2 font-hand text-[22px] text-white placeholder:text-white/40 transition-colors duration-300';
  const tool =
    'font-hand text-[22px] leading-none text-white/80 hover:text-thynkGreen disabled:text-white/30 transition-colors';

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Draw your idea"
      className="fixed inset-0 z-[150] bg-black flex flex-col"
      style={{ height: '100dvh' }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Top bar */}
      <div className="flex items-center justify-between gap-4 px-4 sm:px-8 md:px-14 py-4 md:py-5 border-b border-white/10">
        <p className="font-hand text-thynkGreen text-[22px] md:text-[26px] leading-none">
          {step === 'draw' ? 'draw your idea ✎' : step === 'details' ? 'nearly there' : 'sent ✓'}
        </p>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="w-10 h-10 flex items-center justify-center border border-white/20 hover:border-thynkRed text-white hover:text-thynkRed text-lg transition-colors"
        >
          ✕
        </button>
      </div>

      {/* Drawing step (kept mounted so the drawing survives "keep drawing") */}
      <div className={`flex-1 min-h-0 flex flex-col px-4 sm:px-8 md:px-14 py-4 md:py-6 ${step === 'draw' ? '' : 'hidden'}`}>
        <div className="relative flex-1 min-h-0 border border-white/20">
          <canvas
            ref={canvasRef}
            aria-label="Drawing area"
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            className="absolute inset-0 w-full h-full cursor-crosshair select-none"
            style={{ touchAction: 'none' }}
          />
          <AnimatePresence>
            {count === 0 && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-6 font-hand text-white/45 text-[24px] md:text-[32px] leading-snug"
              >
                <span>draw anything here</span>
                <span className="text-[18px] md:text-[22px] text-white/35">serious or not, stick figures welcome</span>
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-5 gap-y-3">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="flex items-center gap-1">
              {INK.map((p, i) => (
                <button
                  key={p.c}
                  type="button"
                  onClick={() => setInk(i)}
                  aria-label={p.name}
                  aria-pressed={ink === i}
                  className="w-9 h-9 flex items-center justify-center"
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
            <button type="button" onClick={undo} disabled={!count} className={tool}>undo</button>
            <button type="button" onClick={clear} disabled={!count} className={tool}>rub it out</button>
          </div>
          <button
            type="button"
            onClick={done}
            disabled={!count}
            className="inline-flex items-center gap-3 px-7 py-3.5 border border-thynkGreen text-thynkGreen hover:bg-thynkGreen hover:text-black disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-thynkGreen font-futura text-xs tracking-[0.25em] uppercase transition-colors duration-300"
          >
            <span>Done</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>

      {/* Details / sent */}
      {step !== 'draw' && (
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden px-4 sm:px-8 md:px-14 py-6 md:py-10">
          <div className="max-w-4xl mx-auto grid grid-cols-[minmax(0,1fr)] md:grid-cols-2 gap-8 md:gap-12 items-start">
            <img
              src={preview}
              alt="Your drawing"
              className="w-full max-h-[34vh] md:max-h-[60vh] object-contain border border-white/20 bg-[#0b0b0d] -rotate-1"
            />
            {step === 'details' ? (
              <form onSubmit={send} noValidate className="space-y-5">
                <h3 className="font-futura font-bold text-white text-3xl md:text-4xl leading-none">
                  WHO&apos;S IT FROM<span className="text-thynkRed">?</span>
                </h3>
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
                {error && <p role="alert" className="font-futura text-sm text-thynkRed">{error}</p>}
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-2">
                  <button
                    type="submit"
                    disabled={sending}
                    className="inline-flex items-center gap-3 px-7 py-3.5 border border-thynkGreen text-thynkGreen hover:bg-thynkGreen hover:text-black disabled:opacity-60 font-futura text-xs tracking-[0.25em] uppercase transition-colors duration-300"
                  >
                    <span>{sending ? 'Sending…' : 'Send my idea'}</span>
                    <span aria-hidden="true">→</span>
                  </button>
                  <button type="button" onClick={() => setStep('draw')} className={tool}>
                    ← keep drawing
                  </button>
                </div>
              </form>
            ) : (
              <div>
                <p className="font-hand text-thynkGreen text-[30px] leading-tight">
                  got it! it&apos;s on Doug&apos;s desk now ✓
                </p>
                <p className="text-white/60 font-futura text-sm mt-3">We&apos;ll reply to {form.email}.</p>
                <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                  <button
                    type="button"
                    onClick={again}
                    className="px-6 py-3 border border-white/30 hover:border-thynkGreen hover:text-thynkGreen text-white font-futura text-[11px] tracking-[0.25em] uppercase transition-colors duration-300"
                  >
                    Draw another
                  </button>
                  <button type="button" onClick={onClose} className={tool}>close</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </motion.div>
  );
}

/* ── The section on the page: copy + the Send your idea button ────────── */
export default function LabDrawIdea() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <section ref={ref} id="send-your-idea" className="bg-black px-6 sm:px-8 md:px-16 pb-24 md:pb-40">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
        transition={{ duration: 0.9, ease: EASE }}
        className="max-w-3xl"
      >
        <p className="w-fit bg-thynkRed text-black px-2.5 py-1 text-[10px] tracking-[0.4em] uppercase font-futura mb-8">
          Your turn
        </p>
        <h2
          className="font-futura font-bold text-white leading-[0.95]"
          style={{ fontSize: 'clamp(2.2rem, 5vw, 5.5rem)' }}
        >
          GOT AN <span className="whitespace-nowrap"><Scribble kind="circle" color="#03FFD1" width={3} delay={0.8}>IDEA</Scribble><span className="text-thynkRed">?</span></span>
        </h2>
        <p className="text-white/60 font-futura text-sm md:text-base leading-relaxed mt-6 max-w-md">
          Serious or not. A bottle, a box, a thing that doesn&apos;t exist yet. Draw it and send it
          to the studio, and we&apos;ll see what we can make of it.
        </p>

        <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex items-center gap-3 px-8 py-4 border border-thynkGreen bg-thynkGreen/10 text-thynkGreen hover:bg-thynkGreen hover:text-black font-futura text-xs md:text-sm tracking-[0.25em] uppercase transition-colors duration-300"
          >
            <span>Send your idea</span>
            <span aria-hidden="true">✎</span>
          </button>
          <HandNote className="text-[22px] -rotate-2" delay={1.2}>
            it opens a drawing pad
          </HandNote>
        </div>
      </motion.div>

      {/* Portalled to <body> so no transformed ancestor can trap the fixed layer. */}
      {mounted &&
        createPortal(
          <AnimatePresence>{open && <IdeaPad onClose={() => setOpen(false)} />}</AnimatePresence>,
          document.body
        )}
    </section>
  );
}
