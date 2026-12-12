// @ts-nocheck
'use client';

import { useRef, useEffect } from 'react';
import { motion, useScroll, useTransform, useInView } from 'framer-motion';
import Link from 'next/link';
import LoopVideo from '../../../components/work/LoopVideo';
import StartProject from '../../../components/work/StartProject';

/* ── Design tokens ─────────────────────────────────────────── */
const T = {
  black:  '#050505',
  ivory:  '#ede6d6',
  gold:   '#b8966a',
  champ:  '#d4b483',
  mist:   '#c0b8a8',
  muted:  '#8e877a',
  line:   'rgba(200,185,160,0.14)',
};
const EASE = 'cubic-bezier(0.16,1,0.3,1)';


/* ── Font loader ─────────────────────────────────────────────── */
function FontLoader() {
  useEffect(() => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@0,200;0,300;1,200;1,300&family=Archivo:wght@300;400;500&display=swap';
    document.head.appendChild(link);
    return () => { try { document.head.removeChild(link); } catch(e){} };
  }, []);
  return null;
}

/* ── Reusable fade-up reveal ─────────────────────────────────── */
function FadeUp({ children, delay = 0, style = {} }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-8%' });
  return (
    <motion.div
      ref={ref}
      style={style}
      initial={{ opacity: 0, y: 36 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 1.0, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

/* ── Hairline accent ─────────────────────────────────────────── */
function Hair() {
  return <div style={{ width: 32, height: 1, background: T.gold, flexShrink: 0 }} />;
}

/* ── Label component ─────────────────────────────────────────── */
function Label({ children, color = T.gold }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '1.2rem', marginBottom: '2.4rem' }}>
      <Hair />
      <p style={{ fontFamily: "'Archivo',sans-serif", fontWeight: 400, fontSize: '.82rem', letterSpacing: '.38em', textTransform: 'uppercase', color }}>
        {children}
      </p>
    </div>
  );
}

/* ── Parallax image wrapper ──────────────────────────────────── */
function ParallaxImg({ src, alt, height = '85vh', amount = 0.12 }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [`-${amount * 100}%`, `${amount * 100}%`]);
  return (
    <div ref={ref} style={{ width: '100%', height, overflow: 'hidden', position: 'relative' }}>
      <motion.img
        src={src} alt={alt}
        style={{ width: '100%', height: `${100 + amount * 200}%`, objectFit: 'cover', y }}
      />
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   PAGE
══════════════════════════════════════════════════════════════ */
export default function ValoirePage() {
  const heroRef = useRef(null);
  const { scrollYProgress: heroScroll } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const heroY      = useTransform(heroScroll, [0, 1], ['0%', '28%']);
  const heroOpacity = useTransform(heroScroll, [0, 0.6], [1, 0]);

  return (
    <main style={{ background: T.black, color: T.ivory, minHeight: '100vh', overflowX: 'hidden' }}>
      <FontLoader />

      {/* ── Film grain overlay ── */}
      <div style={{ position: 'fixed', inset: 0, opacity: 0.028, backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.75\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\'/%3E%3C/svg%3E")', backgroundSize: '180px', pointerEvents: 'none', zIndex: 9998 }} />
      <div style={{ position: 'fixed', inset: 0, background: 'radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.55) 100%)', pointerEvents: 'none', zIndex: 9997 }} />

      {/* ── Back link ── */}
      <Link
        href="/work"
        style={{ position: 'fixed', top: 80, left: 'clamp(1.5rem,5vw,5rem)', zIndex: 100, fontFamily: "'Archivo',sans-serif", fontWeight: 400, fontSize: '.82rem', letterSpacing: '.3em', textTransform: 'uppercase', color: '#03FFD1', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '.5rem' }}
      >
        ← Work
      </Link>

      {/* ══ 1. HERO ══════════════════════════════════════════════ */}
      <section ref={heroRef} style={{ position: 'relative', height: '100vh', overflow: 'hidden', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <motion.img
          src="/assets/work/valoire.webp"
          alt="VALOIRE collection"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '110%', objectFit: 'cover', objectPosition: 'center', y: heroY }}
        />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(5,5,5,.3) 0%, rgba(5,5,5,.1) 40%, rgba(5,5,5,.6) 100%)' }} />

        <motion.div style={{ position: 'relative', zIndex: 2, textAlign: 'center', opacity: heroOpacity }}>
          <motion.p
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.3 }}
            style={{ fontFamily: "'Archivo',sans-serif", fontWeight: 400, fontSize: 'clamp(.8rem,1.2vw,.9rem)', letterSpacing: 'clamp(0.2em,1vw,0.42em)', textTransform: 'uppercase', color: T.gold, marginBottom: '1.4rem' }}
          >
            THYNK · Product Design · 2025
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.2, delay: 0.5 }}
            style={{ fontFamily: "'Fraunces',Georgia,serif", fontWeight: 300, lineHeight: 1, letterSpacing: '0.22em', fontSize: 'clamp(2.25rem,10.5vw,9rem)', color: T.ivory, whiteSpace: 'nowrap' }}
          >
            VALOIRE
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 1 }}
            style={{ fontFamily: "'Fraunces',serif", fontStyle: 'italic', fontWeight: 300, fontSize: 'clamp(1rem,2.4vw,1.55rem)', letterSpacing: '0.06em', color: T.mist, marginTop: '1.6rem' }}
          >
            Three scents. One language.
          </motion.p>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2 }}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '.6rem', marginTop: '3rem' }}>
            <span style={{ fontFamily: "'Archivo',sans-serif", fontSize: '.8rem', letterSpacing: '.32em', textTransform: 'uppercase', color: T.muted }}>Scroll</span>
            <div style={{ width: 1, height: 46, background: `linear-gradient(${T.gold},transparent)` }} />
          </motion.div>
        </motion.div>
      </section>

      {/* ══ 2. STATEMENT RAIL ════════════════════════════════════ */}
      {[
        { text: 'A collection built around one idea — three expressions of the same visual language.' },
        { text: 'Form, material and colour work in concert. Each scent individual, yet unmistakably part of the family.' },
        { text: 'Designed to stand alone. Resolved to sit together.' },
      ].map((s, i) => {
        const ref = useRef(null);
        const inView = useInView(ref, { once: false, margin: '-20%' });
        return (
          <section key={i} ref={ref} style={{ minHeight: '75vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 clamp(1.5rem,8vw,10rem)' }}>
            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
              transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
              style={{ fontFamily: "'Fraunces',Georgia,serif", fontWeight: 300, fontSize: 'clamp(2rem,6.5vw,5.5rem)', lineHeight: 1.08, letterSpacing: '.01em', color: T.ivory, maxWidth: '14ch', margin: '0 auto' }}
            >
              {s.text}
            </motion.p>
          </section>
        );
      })}

      {/* ══ 3. COLLECTION HERO IMAGE ════════════════════════════ */}
      <ParallaxImg src="/assets/work/valoire.webp" alt="VALOIRE" height="85vh" />

      {/* ══ 4. DIRECTION ════════════════════════════════════════ */}
      <section style={{ padding: 'clamp(5rem,10vh,9rem) clamp(1.5rem,7vw,7rem)' }}>
        <FadeUp>
          <div className="grid grid-cols-1 md:grid-cols-2" style={{ gap: 'clamp(2rem,6vw,7rem)', alignItems: 'start' }}>
            <div>
              <Label>Design Direction</Label>
              <h2 style={{ fontFamily: "'Fraunces',Georgia,serif", fontWeight: 300, fontSize: 'clamp(2rem,5.5vw,4.4rem)', lineHeight: 1.04, letterSpacing: '.01em', color: T.ivory, marginBottom: '2rem' }}>
                Three Scents.<br />One Language.
              </h2>
            </div>
            <div>
              <p style={{ fontFamily: "'Archivo',sans-serif", fontWeight: 300, fontSize: 'clamp(1rem,1.4vw,1.1rem)', lineHeight: 1.72, color: T.muted, marginBottom: '1.4rem', maxWidth: '46ch' }}>
                Valoire was designed as a collection — each piece individual, but unmistakably part of the same family. Form, material and colour work together to create coherence without uniformity.
              </p>
              <p style={{ fontFamily: "'Archivo',sans-serif", fontWeight: 300, fontSize: 'clamp(1rem,1.4vw,1.1rem)', lineHeight: 1.72, color: T.muted, maxWidth: '46ch' }}>
                The collection was built around a single visual language — a language that can be spoken quietly in each individual piece, or powerfully when the three sit together.
              </p>
            </div>
          </div>
        </FadeUp>
      </section>

      {/* ══ 5. SKETCH SECTION ═══════════════════════════════════ */}
      <section style={{ padding: '0 0 clamp(4rem,8vh,8rem)' }}>
        <FadeUp>
          <img src="/assets/work/valoire-sketch.webp" alt="Valoire sketch" style={{ width: '100%', height: 'clamp(50vh,65vh,75vh)', objectFit: 'cover', display: 'block' }} />
        </FadeUp>
        <FadeUp delay={0.1} style={{ padding: '1.4rem clamp(1.5rem,7vw,7rem) 0' }}>
          <Label>Sketch Studies</Label>
        </FadeUp>

        {/* Three scents grid */}
        <FadeUp delay={0.15} style={{ padding: '2rem clamp(1.5rem,7vw,7rem) 0' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 'clamp(.6rem,1.5vw,1.2rem)' }}>
            {[
              { src: '/assets/work/valoire-desir.webp', label: 'Désir' },
              { src: '/assets/work/valoire-lombre.webp', label: "L'Ombre" },
              { src: '/assets/work/valoire-laube.webp', label: "L'Aube" },
            ].map((img) => (
              <div key={img.label}>
                <img src={img.src} alt={img.label} style={{ width: '100%', aspectRatio: '3/4', objectFit: 'cover', display: 'block' }} />
                <p style={{ fontFamily: "'Fraunces',serif", fontStyle: 'italic', fontWeight: 300, fontSize: 'clamp(1rem,1.8vw,1.4rem)', letterSpacing: '.04em', color: T.mist, marginTop: '1rem', textAlign: 'center' }}>
                  {img.label}
                </p>
              </div>
            ))}
          </div>
        </FadeUp>
      </section>

      {/* ══ 6. VIDEO SECTION ════════════════════════════════════ */}
      <section style={{ position: 'relative', height: '100vh', overflow: 'hidden' }}>
        <LoopVideo
          src="/assets/work/valoire.mp4"
          label="VALOIRE film"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top,rgba(5,5,5,.65) 0%,transparent 40%,transparent 70%,rgba(5,5,5,.45) 100%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', left: 'clamp(1.5rem,5vw,5rem)', bottom: 'clamp(2rem,5vh,4rem)', zIndex: 4 }}>
          <p style={{ fontFamily: "'Archivo',sans-serif", fontWeight: 400, fontSize: '.82rem', letterSpacing: '.3em', textTransform: 'uppercase', color: T.gold }}>Film</p>
          <p style={{ fontFamily: "'Fraunces',serif", fontWeight: 300, fontSize: 'clamp(1.1rem,2.4vw,1.8rem)', letterSpacing: '.06em', color: T.ivory, marginTop: '.3rem' }}>VALOIRE · 2025</p>
        </div>
      </section>

      {/* ══ 7. PROCESS ══════════════════════════════════════════ */}
      <section style={{ padding: 'clamp(5rem,10vh,9rem) clamp(1.5rem,7vw,7rem)' }}>
        <FadeUp>
          <Label>Process</Label>
        </FadeUp>
        {[
          { n: '01', title: 'Silhouette', copy: 'We began with the bottle silhouette — working inward from proportion until the form felt resolved and inevitable.' },
          { n: '02', title: 'Collection', copy: 'The three pieces were designed together, never apart — testing coherence, contrast and the shared language between them.' },
          { n: '03', title: 'Material', copy: 'Surface finish, cap weight and collar detail were refined until each piece communicated the same level of care as the fragrance inside.' },
        ].map((s, i) => (
          <FadeUp key={s.n} delay={i * 0.1} style={{ marginBottom: 'clamp(3rem,5vh,5rem)' }}>
            <div className="grid grid-cols-1 md:grid-cols-2" style={{ gap: 'clamp(1rem,5vw,6rem)', alignItems: 'start', borderTop: `1px solid ${T.line}`, paddingTop: 'clamp(2rem,4vh,3.5rem)' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1.4rem' }}>
                <span style={{ fontFamily: "'Fraunces',serif", fontStyle: 'italic', color: T.gold, fontSize: '1rem', opacity: .8 }}>{s.n}</span>
                <h3 style={{ fontFamily: "'Fraunces',Georgia,serif", fontWeight: 300, fontSize: 'clamp(1.8rem,4.5vw,3.5rem)', lineHeight: 1.04, letterSpacing: '.01em', color: T.ivory }}>{s.title}</h3>
              </div>
              <p style={{ fontFamily: "'Archivo',sans-serif", fontWeight: 300, fontSize: 'clamp(1rem,1.3vw,1.1rem)', lineHeight: 1.72, color: T.muted, maxWidth: '44ch', alignSelf: 'center' }}>{s.copy}</p>
            </div>
          </FadeUp>
        ))}
      </section>

      {/* ══ 8. LARGE STAT ════════════════════════════════════════ */}
      <section style={{ padding: 'clamp(4rem,8vh,8rem) 0', overflow: 'hidden' }}>
        <FadeUp>
          <motion.p
            animate={{ x: [0, -18, 0] }}
            transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
            className="whitespace-normal md:whitespace-nowrap"
            style={{ fontFamily: "'Fraunces',Georgia,serif", fontWeight: 300, fontSize: 'clamp(3rem,14vw,13rem)', lineHeight: .92, letterSpacing: '.02em', color: T.ivory, padding: '0 clamp(1.5rem,5vw,5rem)' }}
          >
            THREE SCENTS. <em style={{ color: T.gold }}>ONE</em> LANGUAGE.
          </motion.p>
        </FadeUp>
      </section>

      {/* ══ 9. BOTTLE DETAIL ════════════════════════════════════ */}
      <section style={{ padding: '0 clamp(1.5rem,7vw,7rem) clamp(5rem,10vh,9rem)' }}>
        <FadeUp>
          <img src="/assets/work/valoire-bottle.webp" alt="Valoire bottle detail" style={{ width: '100%', height: 'clamp(50vh,70vh,80vh)', objectFit: 'cover', display: 'block' }} />
        </FadeUp>
      </section>

      {/* ══ 10. PRODUCT INFO ══════════════════════════════════════ */}
      <section style={{ padding: 'clamp(4rem,8vh,8rem) clamp(1.5rem,7vw,7rem)' }}>
        <FadeUp>
          <Label>Collection</Label>
        </FadeUp>
        {[
          { label: 'Collection', value: 'VALOIRE — Three-piece luxury fragrance collection' },
          { label: 'Scents', value: 'Désir · L\'Ombre · L\'Aube' },
          { label: 'Materials', value: 'Blown glass vessel, zinc alloy cap, gold collar, lacquer base' },
          { label: 'Disciplines', value: 'Product Design · Brand Identity · Creative Direction · Packaging' },
          { label: 'Studio', value: 'THYNK · 2025' },
        ].map((d, i) => (
          <FadeUp key={d.label} delay={i * 0.07}>
            <div className="grid grid-cols-[124px_1fr] gap-4 sm:grid-cols-[180px_1fr] sm:gap-8" style={{ padding: 'clamp(1rem,2vh,1.6rem) 0', borderTop: `1px solid ${T.line}`, alignItems: 'start' }}>
              <p style={{ fontFamily: "'Archivo',sans-serif", fontWeight: 500, fontSize: '.82rem', letterSpacing: '.3em', textTransform: 'uppercase', color: T.mist }}>{d.label}</p>
              <p style={{ fontFamily: "'Archivo',sans-serif", fontWeight: 300, fontSize: 'clamp(1rem,1.2vw,1.1rem)', lineHeight: 1.65, color: T.ivory }}>{d.value}</p>
            </div>
          </FadeUp>
        ))}
      </section>

      {/* ══ 11. QUOTE ════════════════════════════════════════════ */}
      <section style={{ padding: 'clamp(5rem,12vh,11rem) clamp(1.5rem,7vw,7rem)', textAlign: 'center' }}>
        <FadeUp>
          <blockquote style={{ fontFamily: "'Fraunces',Georgia,serif", fontStyle: 'italic', fontWeight: 300, fontSize: 'clamp(1.6rem,4.5vw,3.8rem)', lineHeight: 1.22, letterSpacing: '.01em', color: T.ivory, maxWidth: '18ch', margin: '0 auto' }}>
            Designed as a collection,<br />felt as one.
          </blockquote>
          <p style={{ fontFamily: "'Archivo',sans-serif", fontWeight: 400, fontSize: '.82rem', letterSpacing: '.32em', textTransform: 'uppercase', color: T.gold, marginTop: '2.4rem' }}>Douglas Herbert, THYNK</p>
        </FadeUp>
      </section>

      <StartProject />

      {/* ══ 12. NEXT ══════════════════════════════════════════════ */}
      <section style={{ padding: 'clamp(4rem,8vh,8rem) clamp(1.5rem,7vw,7rem)', borderTop: `1px solid ${T.line}` }}>
        <FadeUp>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '2rem' }}>
            <div>
              <p style={{ fontFamily: "'Archivo',sans-serif", fontWeight: 400, fontSize: '.82rem', letterSpacing: '.34em', textTransform: 'uppercase', color: T.muted, marginBottom: '.8rem' }}>Next Project</p>
              <Link
                href="/work/elvora"
                style={{ fontFamily: "'Fraunces',Georgia,serif", fontWeight: 300, fontSize: 'clamp(1.8rem,5vw,4rem)', color: T.ivory, letterSpacing: '.02em', display: 'inline-block', transition: `color .4s ${EASE}`, textDecoration: 'none' }}
                onMouseEnter={e => (e.currentTarget.style.color = T.champ)}
                onMouseLeave={e => (e.currentTarget.style.color = T.ivory)}
              >
                ELVORA →
              </Link>
            </div>
            <Link
              href="/work"
              style={{ fontFamily: "'Archivo',sans-serif", fontWeight: 400, fontSize: '.82rem', letterSpacing: '.3em', textTransform: 'uppercase', color: T.muted, borderBottom: `1px solid ${T.line}`, paddingBottom: '.3rem', textDecoration: 'none', transition: `color .4s, border-color .4s` }}
              onMouseEnter={e => { e.currentTarget.style.color = T.ivory; e.currentTarget.style.borderColor = T.mist; }}
              onMouseLeave={e => { e.currentTarget.style.color = T.muted; e.currentTarget.style.borderColor = T.line; }}
            >
              ← All Work
            </Link>
          </div>
        </FadeUp>
      </section>
    </main>
  );
}
