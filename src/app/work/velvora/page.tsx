// @ts-nocheck
'use client';

import { useRef, useEffect } from 'react';
import { motion, useScroll, useTransform, useInView } from 'framer-motion';
import Link from 'next/link';
import LoopVideo from '../../../components/work/LoopVideo';
import StartProject from '../../../components/work/StartProject';

/* ── Design tokens ── */
const T = {
  black:  '#050505',
  ink:    '#080808',
  ivory:  '#ede6d6',
  mist:   '#b8b0a2',
  muted:  '#8e877a',
  gold:   '#c8a25a',
  champ:  '#e8cf9e',
  line:   'rgba(232,207,158,.14)',
};

const EASE = 'cubic-bezier(.7,0,.2,1)';

/* ── Fonts loaded client-side to avoid SSR hydration mismatch ── */
function FontLoader() {
  useEffect(() => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href =
      'https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,400;1,9..144,300;1,9..144,400&family=Archivo:wght@300;400;500&display=swap';
    document.head.appendChild(link);
    return () => { document.head.removeChild(link); };
  }, []);
  return null;
}

/* ── Helpers ── */
function FadeUp({ children, delay = 0, style = {}, className = '' }) {
  const ref  = useRef(null);
  const inView = useInView(ref, { once: true, margin: '0px' });
  return (
    <motion.div
      ref={ref}
      className={className}
      style={style}
      initial={{ opacity: 0, y: 20 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

/* Gold hairline */
function Hair() {
  return <div style={{ width: 44, height: 1, background: `linear-gradient(90deg,${T.gold},transparent)`, border: 0 }} />;
}

/* ── Sections ── */

/* 1. HERO */
function Hero() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const imgY  = useTransform(scrollYProgress, [0, 1], ['0%', '25%']);
  const opacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  return (
    <section ref={ref} style={{ position: 'relative', height: '100vh', overflow: 'hidden', background: T.black }}>
      {/* Parallax image */}
      <motion.div
        style={{
          position: 'absolute', inset: 0,
          backgroundImage: 'url(/assets/work/velvora.jpg)',
          backgroundSize: 'cover', backgroundPosition: 'center 40%',
          y: imgY,
          filter: 'contrast(1.05) brightness(.78)',
        }}
      />
      {/* Vignette */}
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(120% 120% at 50% 42%,transparent 40%,rgba(5,5,5,.75) 100%)', pointerEvents: 'none' }} />
      {/* Warm aura */}
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 80% 60% at 50% 55%,rgba(200,162,90,.18),transparent 65%)', pointerEvents: 'none' }} />

      {/* Content */}
      <motion.div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', textAlign: 'center', padding: '0 clamp(1.5rem,5vw,5rem)', opacity }}>
        <div>
          <motion.p
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.3 }}
            style={{ fontFamily: "'Archivo',sans-serif", fontWeight: 400, fontSize: 'clamp(.8rem,1.2vw,.9rem)', letterSpacing: 'clamp(0.2em,1vw,0.42em)', textTransform: 'uppercase', color: T.gold, marginBottom: '1.4rem' }}
          >
            THYNK · Product Design · 2026
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.2, delay: 0.5 }}
            style={{ fontFamily: "'Fraunces',Georgia,serif", fontWeight: 300, lineHeight: 1, letterSpacing: '0.22em', fontSize: 'clamp(2.25rem,10.5vw,9rem)', color: T.ivory, whiteSpace: 'nowrap' }}
          >
            VELVORA
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.9 }}
            style={{ fontFamily: "'Fraunces',serif", fontStyle: 'italic', fontWeight: 300, fontSize: 'clamp(1rem,2.4vw,1.55rem)', letterSpacing: '0.06em', color: T.mist, marginTop: '1.6rem' }}
          >
            A Study in Beauty &amp; Power
          </motion.p>

          {/* Scroll cue */}
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2 }}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '.6rem', marginTop: '3rem' }}
          >
            <span style={{ fontFamily: "'Archivo',sans-serif", fontSize: '.8rem', letterSpacing: '.32em', textTransform: 'uppercase', color: T.muted }}>Scroll</span>
            <div style={{ width: 1, height: 46, background: `linear-gradient(${T.gold},transparent)` }} />
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}

/* 2. STATEMENT RAIL — three full-screen slides, no sticky dead zone */
function StatementSlide({ line1, em, line2 }: { line1: string; em: string; line2: string }) {
  const ref    = useRef(null);
  const inView = useInView(ref, { once: false, margin: '-20% 0px' });
  return (
    <section
      ref={ref}
      style={{ height: '75vh', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '0 clamp(1.5rem,6vw,6rem)', background: T.black }}
    >
      <motion.p
        initial={{ opacity: 0, y: 14 }}
        animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        style={{ fontFamily: "'Fraunces',Georgia,serif", fontWeight: 300, fontSize: 'clamp(2rem,6.5vw,5.5rem)', lineHeight: 1.08, letterSpacing: '.01em', color: T.ivory, maxWidth: '14ch', margin: '0 auto' }}
      >
        {line1}<em style={{ fontStyle: 'italic', color: T.champ }}>{em}</em>{line2}
      </motion.p>
    </section>
  );
}

function StatementRail() {
  return (
    <>
      <StatementSlide line1="The detail"    em=" changes"    line2=" everything." />
      <StatementSlide line1="Architecture"  em=" through"    line2=" material."   />
      <StatementSlide line1="Beauty as"     em=" structure," line2=" power as finish." />
    </>
  );
}


/* 3. DESIGN DIRECTION */
function Direction() {
  return (
    <section style={{ padding: 'clamp(4rem,8vh,8rem) clamp(1.5rem,7vw,7rem)', background: T.black }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr', gap: 'clamp(3rem,7vw,7rem)', alignItems: 'start' }}>

        <FadeUp>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.2rem', marginBottom: '2.4rem' }}>
            <Hair />
            <p style={{ fontFamily: "'Archivo',sans-serif", fontWeight: 400, fontSize: '.82rem', letterSpacing: '.38em', textTransform: 'uppercase', color: T.gold }}>
              Design Direction
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: 'clamp(2rem,5vw,5rem)', alignItems: 'start' }}>
            <div>
              <h2 style={{ fontFamily: "'Fraunces',Georgia,serif", fontWeight: 300, fontSize: 'clamp(2rem,5.5vw,4.4rem)', lineHeight: 1.04, letterSpacing: '.01em', color: T.ivory, marginBottom: '2rem' }}>
                Material Meets<br />Architecture
              </h2>
            </div>
            <div>
              <p style={{ fontFamily: "'Archivo',sans-serif", fontWeight: 300, fontSize: 'clamp(1rem,1.4vw,1.1rem)', lineHeight: 1.72, color: T.muted, marginBottom: '1.4rem', maxWidth: '46ch' }}>
                The starting point was simple: create something distinctive without making it complicated. We explored proportion, material and detail to create an identity that feels considered from every angle.
              </p>
              <p style={{ fontFamily: "'Archivo',sans-serif", fontWeight: 300, fontSize: 'clamp(1rem,1.4vw,1.1rem)', lineHeight: 1.72, color: T.muted, maxWidth: '46ch' }}>
                VELVORA is a study in the relationship between surface and structure — where the finish communicates as much as the form.
              </p>
            </div>
          </div>
        </FadeUp>

      </div>
    </section>
  );
}

/* 4. HERO IMAGE — full-width still */
function HeroImage() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [1.06, 1.0, 1.04]);

  return (
    <section ref={ref} style={{ position: 'relative', height: '85vh', overflow: 'hidden', background: '#0a0908' }}>
      <motion.div
        style={{
          position: 'absolute', inset: 0,
          backgroundImage: 'url(/assets/work/velvora.jpg)',
          backgroundSize: 'cover', backgroundPosition: 'center',
          scale,
        }}
      />
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(130% 120% at 50% 50%,transparent 46%,rgba(5,5,5,.82) 100%)', pointerEvents: 'none' }} />
    </section>
  );
}

/* 5. MATERIAL MEETS ARCHITECTURE */
function MaterialSection() {
  const sketchRef = useRef(null);
  const { scrollYProgress: sketchP } = useScroll({ target: sketchRef, offset: ['start end', 'end start'] });
  const sketchScale = useTransform(sketchP, [0, 0.5, 1], [1.04, 1.0, 1.04]);

  return (
    <section style={{ background: T.black, paddingTop: 'clamp(4rem,8vh,8rem)' }}>

      {/* Full-width sketch — leads the section */}
      <FadeUp>
        <div ref={sketchRef} style={{ width: '100%', overflow: 'hidden', position: 'relative', marginBottom: 4 }}>
          <motion.img
            src="/assets/work/sketch.jpg"
            alt="VELVORA design sketch — bottle technical drawings"
            style={{ width: '100%', display: 'block', scale: sketchScale }}
          />
        </div>
      </FadeUp>

      {/* Section label — sits below the sketch */}
      <FadeUp style={{ padding: '2.4rem clamp(1.5rem,7vw,7rem) 2.8rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.2rem' }}>
          <Hair />
          <p style={{ fontFamily: "'Archivo',sans-serif", fontWeight: 400, fontSize: '.82rem', letterSpacing: '.38em', textTransform: 'uppercase', color: T.gold }}>
            Material Meets Architecture
          </p>
        </div>
      </FadeUp>

      {/* Two-column: bottle render + jacket */}
      <FadeUp delay={0.1}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4 }}>
          <div style={{ overflow: 'hidden', aspectRatio: '4/3', position: 'relative', background: '#0a0908' }}>
            <img
              src="/assets/work/bottle.webp"
              alt="VELVORA Sculpture Pour Homme bottle"
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            />
          </div>
          <div style={{ overflow: 'hidden', aspectRatio: '4/3', position: 'relative', background: '#0a0908' }}>
            <img
              src="/assets/work/jacket.jpg"
              alt="VELVORA ornate V crest — zinc alloy jacket detail"
              style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center', display: 'block' }}
            />
          </div>
        </div>
      </FadeUp>

      {/* Captions */}
      <FadeUp delay={0.15}>
        <div className="grid grid-cols-2 gap-x-4 sm:gap-x-1" style={{ padding: '1.4rem clamp(1.5rem,7vw,7rem) 0', marginBottom: 'clamp(4rem,8vh,8rem)' }}>
          <p style={{ fontFamily: "'Archivo',sans-serif", fontWeight: 300, fontSize: '.82rem', letterSpacing: '.24em', textTransform: 'uppercase', color: T.muted }}>
            VELVORA Sculpture Pour Homme — Amber glass, gold collar
          </p>
          <p style={{ fontFamily: "'Archivo',sans-serif", fontWeight: 300, fontSize: '.82rem', letterSpacing: '.24em', textTransform: 'uppercase', color: T.muted }}>
            Zinc alloy jacket — The V Crest, acanthus relief detail
          </p>
        </div>
      </FadeUp>
    </section>
  );
}

/* 6. VIDEO */
function VideoSection() {
  return (
    <section style={{ position: 'relative', height: '100vh', overflow: 'hidden', background: T.black }}>
      <LoopVideo
        src="/assets/work/velvora.mp4"
        label="VELVORA film"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: .92 }}
      />
      {/* Gradient scrim */}
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top,rgba(5,5,5,.65) 0%,transparent 40%,transparent 70%,rgba(5,5,5,.45) 100%)', pointerEvents: 'none' }} />
      {/* Corner label */}
      <div style={{ position: 'absolute', left: 'clamp(1.5rem,5vw,5rem)', bottom: 'clamp(2rem,5vh,4rem)', zIndex: 4 }}>
        <p style={{ fontFamily: "'Archivo',sans-serif", fontWeight: 400, fontSize: '.82rem', letterSpacing: '.3em', textTransform: 'uppercase', color: T.gold }}>Film</p>
        <p style={{ fontFamily: "'Fraunces',serif", fontWeight: 300, fontSize: 'clamp(1.1rem,2.4vw,1.8rem)', letterSpacing: '.06em', color: T.ivory, marginTop: '.3rem' }}>VELVORA · 2026</p>
      </div>
    </section>
  );
}

/* 6. PROCESS */
function Process() {
  const steps = [
    { n: '01', title: 'Silhouette', copy: 'We began with form — exploring the full range of bottle silhouettes before committing to any material or finish. Proportion was the first decision.' },
    { n: '02', title: 'Material', copy: 'Surface and finish were developed as part of the form, not applied to it. The velvet-textured glass body and polished collar are inseparable.' },
    { n: '03', title: 'Detail', copy: 'The final phase was precision: the weight of the cap, the resistance of the collar, the angle of the base. Every detail is intentional.' },
  ];

  return (
    <section style={{ padding: 'clamp(4rem,8vh,8rem) clamp(1.5rem,7vw,7rem)', background: T.ink }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <FadeUp>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.2rem', marginBottom: '4rem' }}>
            <Hair />
            <p style={{ fontFamily: "'Archivo',sans-serif", fontWeight: 400, fontSize: '.82rem', letterSpacing: '.38em', textTransform: 'uppercase', color: T.gold }}>Process</p>
          </div>
        </FadeUp>

        <div>
          {steps.map((s, i) => (
            <FadeUp key={s.n} delay={i * 0.1}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))', gap: 'clamp(1.5rem,4vw,4rem)', padding: 'clamp(2.5rem,5vw,4.5rem) 0', borderTop: `1px solid ${T.line}` }}>
                <div style={{ display: 'flex', gap: '1.4rem', alignItems: 'baseline' }}>
                  <span style={{ fontFamily: "'Fraunces',serif", fontStyle: 'italic', color: T.gold, fontSize: '1rem', opacity: .8 }}>{s.n}</span>
                  <h3 style={{ fontFamily: "'Fraunces',Georgia,serif", fontWeight: 300, fontSize: 'clamp(1.8rem,4.5vw,3.5rem)', lineHeight: 1.04, letterSpacing: '.01em', color: T.ivory }}>{s.title}</h3>
                </div>
                <p style={{ fontFamily: "'Archivo',sans-serif", fontWeight: 300, fontSize: 'clamp(1rem,1.3vw,1.1rem)', lineHeight: 1.72, color: T.muted, maxWidth: '44ch', alignSelf: 'center' }}>{s.copy}</p>
              </div>
            </FadeUp>
          ))}
        </div>
      </div>
    </section>
  );
}

/* 7. LARGE STATEMENT */
function LargeStat() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const x = useTransform(scrollYProgress, [0, 1], ['4%', '-4%']);

  return (
    <section ref={ref} style={{ padding: 'clamp(3rem,5vh,5rem) 0', overflow: 'hidden', background: T.black }}>
      <motion.div style={{ x }}>
        <p className="whitespace-normal md:whitespace-nowrap" style={{ fontFamily: "'Fraunces',Georgia,serif", fontWeight: 300, fontSize: 'clamp(3rem,14vw,13rem)', lineHeight: .92, letterSpacing: '.02em', color: T.ivory, padding: '0 clamp(1.5rem,5vw,5rem)' }}>
          THE DETAIL <em style={{ fontStyle: 'italic', color: T.champ }}>CHANGES</em> EVERYTHING.
        </p>
      </motion.div>
    </section>
  );
}

/* 8. PRODUCT INFORMATION */
function ProductInfo() {
  const details = [
    { label: 'Material', value: 'Velvet-textured borosilicate glass, polished stainless collar' },
    { label: 'Volume', value: '50ml · 100ml' },
    { label: 'Cap', value: 'Weighted magnetic mechanism, matte black finish' },
    { label: 'Base', value: 'Chamfered edge, heat-set brand mark' },
    { label: 'Disciplines', value: 'Product Design · Creative Direction · Packaging · Brand Experience' },
    { label: 'Studio', value: 'THYNK · London · 2026' },
  ];

  return (
    <section style={{ padding: 'clamp(4rem,8vh,8rem) clamp(1.5rem,7vw,7rem)', background: T.ink }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <FadeUp>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.2rem', marginBottom: '3.5rem' }}>
            <Hair />
            <p style={{ fontFamily: "'Archivo',sans-serif", fontWeight: 400, fontSize: '.82rem', letterSpacing: '.38em', textTransform: 'uppercase', color: T.gold }}>Product</p>
          </div>
        </FadeUp>

        <div>
          {details.map((d, i) => (
            <FadeUp key={d.label} delay={i * 0.07}>
              <div className="grid grid-cols-[124px_1fr] gap-4 sm:grid-cols-[180px_1fr] sm:gap-8" style={{ padding: 'clamp(1rem,2vh,1.6rem) 0', borderTop: `1px solid ${T.line}`, alignItems: 'start' }}>
                <p style={{ fontFamily: "'Archivo',sans-serif", fontWeight: 500, fontSize: '.82rem', letterSpacing: '.3em', textTransform: 'uppercase', color: T.mist }}>{d.label}</p>
                <p style={{ fontFamily: "'Archivo',sans-serif", fontWeight: 300, fontSize: 'clamp(1rem,1.2vw,1.1rem)', lineHeight: 1.65, color: T.ivory }}>{d.value}</p>
              </div>
            </FadeUp>
          ))}
        </div>
      </div>
    </section>
  );
}

/* 9. QUOTE */
function Quote() {
  return (
    <section style={{ padding: 'clamp(4rem,6vh,7rem) clamp(1.5rem,8vw,8rem)', background: T.black, textAlign: 'center' }}>
      <FadeUp>
        <Hair style={{ margin: '0 auto 2.4rem' }} />
        <blockquote style={{ fontFamily: "'Fraunces',Georgia,serif", fontStyle: 'italic', fontWeight: 300, fontSize: 'clamp(1.6rem,4.5vw,3.8rem)', lineHeight: 1.22, letterSpacing: '.01em', color: T.ivory, maxWidth: '18ch', margin: '0 auto' }}>
          From an idea<br />to something<br />you can hold.
        </blockquote>
        <p style={{ fontFamily: "'Archivo',sans-serif", fontWeight: 400, fontSize: '.82rem', letterSpacing: '.32em', textTransform: 'uppercase', color: T.gold, marginTop: '2.4rem' }}>Douglas Herbert, THYNK</p>
      </FadeUp>
    </section>
  );
}

/* 10. NEXT PROJECT */
function NextSection() {
  return (
    <section style={{ padding: 'clamp(5rem,12vh,10rem) clamp(1.5rem,7vw,7rem)', background: T.ink, borderTop: `1px solid ${T.line}` }}>
      <FadeUp>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '2rem' }}>
          <div>
            <p style={{ fontFamily: "'Archivo',sans-serif", fontWeight: 400, fontSize: '.82rem', letterSpacing: '.34em', textTransform: 'uppercase', color: T.muted, marginBottom: '.8rem' }}>Next Project</p>
            <Link href="/work/digital-product" style={{ fontFamily: "'Fraunces',Georgia,serif", fontWeight: 300, fontSize: 'clamp(1.8rem,5vw,4rem)', color: T.ivory, letterSpacing: '.02em', display: 'inline-block', transition: `color .4s ${EASE}` }}
              onMouseEnter={e => (e.currentTarget.style.color = T.champ)}
              onMouseLeave={e => (e.currentTarget.style.color = T.ivory)}
            >
              Digital Product →
            </Link>
          </div>
          <Link href="/work" style={{ fontFamily: "'Archivo',sans-serif", fontWeight: 400, fontSize: '.72rem', letterSpacing: '.3em', textTransform: 'uppercase', color: T.muted, borderBottom: `1px solid ${T.line}`, paddingBottom: '.3rem', transition: `color .4s, border-color .4s` }}
            onMouseEnter={e => { e.currentTarget.style.color = T.gold; e.currentTarget.style.borderColor = T.gold; }}
            onMouseLeave={e => { e.currentTarget.style.color = T.muted; e.currentTarget.style.borderColor = T.line; }}
          >
            All Work
          </Link>
        </div>
      </FadeUp>
    </section>
  );
}

/* ── PAGE ── */
export default function VelvoraPage() {
  return (
    <>
      {/* Google Fonts — loaded client-side */}
      <FontLoader />

      {/* Film grain */}
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 60, opacity: .045,
        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
      }} />

      {/* Vignette */}
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 59,
        background: 'radial-gradient(120% 120% at 50% 42%,transparent 55%,rgba(0,0,0,.52) 100%)',
        mixBlendMode: 'multiply',
      }} />

      {/* Back */}
      <Link
        href="/work"
        style={{ position: 'fixed', top: 80, left: 'clamp(1.5rem,5vw,5rem)', zIndex: 100, fontFamily: "'Archivo',sans-serif", fontWeight: 400, fontSize: '.82rem', letterSpacing: '.3em', textTransform: 'uppercase', color: '#03FFD1', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '.5rem' }}
      >
        ← Work
      </Link>

      <main style={{ background: T.black, color: T.ivory, overflowX: 'hidden' }}>
        <Hero />
        <StatementRail />
        <Direction />
        <HeroImage />
        <MaterialSection />
        <VideoSection />
        <Process />
        <LargeStat />
        <ProductInfo />
        <Quote />
        <StartProject />
        <NextSection />
      </main>
    </>
  );
}
