// @ts-nocheck
'use client';

import { useEffect, useRef } from 'react';
import { motion, useScroll, useTransform, useInView } from 'framer-motion';
import BackButton from '../../../components/BackButton';
import NextProject from '../../../components/work/NextProject';

const A = '/assets/work/orbits';
const EASE = [0.16, 1, 0.3, 1];

/*
 * The eight planets, inner to outer. `period` is the real orbital period in
 * Earth years: the orrery compresses it to sqrt(period) so Neptune still moves.
 * `size` is the planet's diameter in the orrery, in vmin (loosely to scale).
 * `colour` is sampled from each bottle's block.
 */
const PLANETS = [
  {
    id: 'mercury', no: '01', name: 'Mercury', colour: '#7E7D79', size: 2.6, period: 0.24,
    au: '0.39 AU', year: '88 days', day: '59 days', surface: 'Cratered stone',
    line: 'Closest to the sun. Cratered stone on a grey block: the planet that set the system.',
    shots: [{ src: `${A}/mercury-1.jpg`, alt: 'Orbits 01 Mercury: front view, cap removed, and the off-centre mounting groove under the cap' }],
    caption: 'Front · Cap removed · Off-centre mounting groove',
  },
  {
    id: 'venus', no: '02', name: 'Venus', colour: '#D9C8AE', size: 3.6, period: 0.62,
    au: '0.72 AU', year: '225 days', day: '243 days', surface: 'Veined cream marble',
    line: 'Wrapped in cloud and running hot. Veined cream marble on an ivory block.',
    shots: [
      { src: `${A}/venus-1.jpg`, alt: 'Orbits 02 Venus extrait de parfum on a stone plinth' },
      { src: `${A}/venus-2.jpg`, alt: 'Orbits 02 Venus, second view' },
    ],
  },
  {
    id: 'earth', no: '03', name: 'Earth', colour: '#4E7378', size: 3.8, period: 1,
    au: '1.00 AU', year: '365 days', day: '24 hours', surface: 'Ocean-swirl resin',
    line: 'Ocean, land and weather, swirled into one sphere on a deep teal block.',
    shots: [
      { src: `${A}/earth-1.jpg`, alt: 'Orbits 03 Earth extrait de parfum, teal block with a swirled blue and green cap' },
      { src: `${A}/earth-2.jpg`, alt: 'Orbits 03 Earth, three-quarter view' },
    ],
  },
  {
    id: 'mars', no: '04', name: 'Mars', colour: '#A2563E', size: 3.2, period: 1.88,
    au: '1.52 AU', year: '687 days', day: '24.6 hours', surface: 'Iron-oxide relief',
    line: 'Rust-red dust and iron canyons. The warmest block in the line-up.',
    shots: [
      { src: `${A}/mars-1.jpg`, alt: 'Orbits 04 Mars parfum, rust block with a red planet cap' },
      { src: `${A}/mars-2.jpg`, alt: 'Orbits 04 Mars, three-quarter view' },
    ],
  },
  {
    id: 'jupiter', no: '05', name: 'Jupiter', colour: '#B18E74', size: 7, period: 11.86,
    au: '5.20 AU', year: '11.9 years', day: '9.9 hours', surface: 'Banded clay, red spot',
    line: 'Bands of caramel and cream, with the great red spot held in the hand.',
    shots: [
      { src: `${A}/jupiter-1.jpg`, alt: 'Orbits 05 Jupiter extrait de parfum, caramel block with a banded cap' },
      { src: `${A}/jupiter-2.jpg`, alt: 'Orbits 05 Jupiter, second view' },
    ],
  },
  {
    id: 'saturn', no: '06', name: 'Saturn', colour: '#B8A177', size: 6, period: 29.46, ring: true,
    au: '9.54 AU', year: '29.5 years', day: '10.7 hours', surface: 'Pale bands, gold ring',
    line: 'A gold block and a gold ring. The only cap in the collection that wears jewellery.',
    shots: [
      { src: `${A}/saturn-1.jpg`, alt: 'Orbits 06 Saturn extrait de parfum, gold block with a ringed cap' },
      { src: `${A}/saturn-2.jpg`, alt: 'Orbits 06 Saturn, second view' },
    ],
  },
  {
    id: 'uranus', no: '07', name: 'Uranus', colour: '#92B4B6', size: 4.6, period: 84.01,
    au: '19.2 AU', year: '84 years', day: '17.2 hours', surface: 'Ice-blue haze',
    line: 'Ice-blue, quiet and tipped on its side. The coolest note in the system.',
    shots: [
      { src: `${A}/uranus-1.jpg`, alt: 'Orbits 07 Uranus extrait de parfum, pale aqua block and cap' },
      { src: `${A}/uranus-2.jpg`, alt: 'Orbits 07 Uranus, second view' },
    ],
  },
  {
    id: 'neptune', no: '08', name: 'Neptune', colour: '#3F5075', size: 4.4, period: 164.8,
    au: '30.1 AU', year: '165 years', day: '16.1 hours', surface: 'Deep marbled blue',
    line: 'Deep marbled blue at the edge of the line-up, where the sunlight runs out.',
    shots: [
      { src: `${A}/neptune-1.jpg`, alt: 'Orbits 08 Neptune extrait de parfum, navy block with a marbled blue cap' },
      { src: `${A}/neptune-2.jpg`, alt: 'Orbits 08 Neptune on dark stone' },
    ],
  },
];

/* Orbit radius for planet i in the orrery, in vmin. */
const orbitR = (i) => 9 + i * 5.9;

function Reveal({ children, delay = 0, className = '', y = 28 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });
  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, y }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.9, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

function Eyebrow({ children }) {
  return (
    <p className="text-white/50 text-[10px] md:text-xs tracking-[0.3em] uppercase font-futura flex items-center gap-3">
      <span className="w-2 h-2 bg-thynkRed inline-block shrink-0" /> {children}
    </p>
  );
}

/* ── Starfield: three depths of stars that drift with scroll and twinkle. ── */
function Starfield() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    let w = 0;
    let h = 0;
    let dpr = 1;
    let stars = [];
    let raf = 0;
    let running = true;

    const seed = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round((w * h) / 2600);
      stars = Array.from({ length: count }, () => {
        const depth = Math.random();
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          depth, // 0 far … 1 near
          r: 0.35 + depth * depth * 1.25,
          a: 0.25 + depth * 0.6,
          tw: Math.random() * Math.PI * 2,
          sp: 0.6 + Math.random() * 1.8,
        };
      });
    };

    const draw = (t) => {
      if (!running) return;
      const sy = window.scrollY;
      ctx.clearRect(0, 0, w, h);
      for (const s of stars) {
        // Nearer stars travel further as the page scrolls: parallax depth.
        const y = (((s.y - sy * (0.04 + s.depth * 0.22)) % h) + h) % h;
        const twinkle = 0.65 + 0.35 * Math.sin(t * 0.001 * s.sp + s.tw);
        ctx.globalAlpha = s.a * twinkle;
        ctx.fillStyle = '#fff';
        if (s.r > 1.1) {
          ctx.fillRect(s.x - s.r / 2, y - s.r / 2, s.r, s.r); // a few square "brutal" stars
        } else {
          ctx.beginPath();
          ctx.arc(s.x, y, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    };

    const onVis = () => {
      running = !document.hidden;
      cancelAnimationFrame(raf);
      if (running) raf = requestAnimationFrame(draw);
    };

    seed();
    raf = requestAnimationFrame(draw);
    window.addEventListener('resize', seed);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', seed);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="fixed inset-0 w-screen h-[100lvh] pointer-events-none z-0" />;
}

/* A planet sphere (the cap, cut from its photograph). Saturn gets its ring back. */
function Sphere({ p, className = '', style = {} }) {
  return (
    <span className={`relative block ${className}`} style={style}>
      {p.ring && <Ring half="back" />}
      <img src={`${A}/planet-${p.id}.webp`} alt="" draggable={false} className="relative w-full h-full rounded-full select-none" />
      {p.ring && <Ring half="front" />}
    </span>
  );
}

/* Saturn's ring, drawn in two halves so the sphere sits inside it. */
function Ring({ half }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="-100 -30 200 60"
      className="absolute left-1/2 top-1/2 w-[200%] pointer-events-none"
      style={{ transform: 'translate(-50%,-50%) rotate(-14deg)' }}
    >
      <path
        d={half === 'back' ? 'M -96 0 A 96 22 0 0 1 96 0' : 'M -96 0 A 96 22 0 0 0 96 0'}
        fill="none"
        stroke="#d8bd7f"
        strokeOpacity={half === 'back' ? 0.55 : 0.9}
        strokeWidth="4"
      />
    </svg>
  );
}

/* 1 ── Pinned orrery: the system tilts from edge-on to top-down as you scroll. */
function Orrery() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const tilt = useTransform(scrollYProgress, [0, 0.75], [76, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.75], [1.18, 0.9]);
  const titleY = useTransform(scrollYProgress, [0, 0.35], ['0%', '-60%']);
  const titleOpacity = useTransform(scrollYProgress, [0, 0.3], [1, 0]);
  const labelsOpacity = useTransform(scrollYProgress, [0.55, 0.8], [0, 1]);
  const statsOpacity = useTransform(scrollYProgress, [0.7, 0.9], [0, 1]);
  const statsY = useTransform(scrollYProgress, [0.7, 0.9], [24, 0]);
  const tiltVar = useTransform(tilt, (v) => `${v}deg`);

  return (
    <section ref={ref} className="relative z-10 h-[320vh]">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* The system */}
        <div className="absolute inset-0 flex items-center justify-center" style={{ perspective: '1400px' }}>
          <motion.div
            className="relative"
            style={{
              width: 0,
              height: 0,
              transformStyle: 'preserve-3d',
              rotateX: tilt,
              scale,
              '--tilt': tiltVar,
            }}
          >
            {/* The sun: a red square, the studio's full stop */}
            <span
              className="absolute bg-thynkRed"
              style={{
                width: '3.2vmin',
                height: '3.2vmin',
                left: '-1.6vmin',
                top: '-1.6vmin',
                boxShadow: '0 0 6vmin 1vmin rgba(255,45,45,0.35)',
              }}
            />
            {PLANETS.map((p, i) => {
              const r = orbitR(i);
              const dur = 9 * Math.sqrt(p.period);
              const phase = -((i * 0.37 + 0.13) % 1) * dur;
              return (
                <div
                  key={p.id}
                  className="absolute rounded-full border border-white/20"
                  style={{
                    width: `${r * 2}vmin`,
                    height: `${r * 2}vmin`,
                    left: `${-r}vmin`,
                    top: `${-r}vmin`,
                    transformStyle: 'preserve-3d',
                    animation: `orbits-spin ${dur}s linear ${phase}s infinite`,
                  }}
                >
                  <div
                    className="absolute left-1/2 top-0"
                    style={{
                      transformStyle: 'preserve-3d',
                      animation: `orbits-spin ${dur}s linear ${phase}s infinite reverse`,
                    }}
                  >
                    {/* Stand the planet up against the tilt so it always faces the viewer */}
                    <div
                      className="absolute"
                      style={{
                        width: `${p.size}vmin`,
                        height: `${p.size}vmin`,
                        left: `${-p.size / 2}vmin`,
                        top: `${-p.size / 2}vmin`,
                        transform: 'rotateX(calc(var(--tilt) * -1))',
                      }}
                    >
                      <Sphere p={p} className="w-full h-full" />
                      <motion.span
                        style={{ opacity: labelsOpacity }}
                        className="absolute left-full top-1/2 -translate-y-1/2 ml-[0.8vmin] whitespace-nowrap font-futura text-[10px] md:text-xs tracking-[0.2em] uppercase text-white/70"
                      >
                        <span className="text-thynkRed">{p.no}</span> {p.name}
                      </motion.span>
                    </div>
                  </div>
                </div>
              );
            })}
          </motion.div>
        </div>

        {/* Title over the edge-on system */}
        <motion.div
          style={{ y: titleY, opacity: titleOpacity }}
          className="absolute inset-x-0 top-[16svh] md:top-[14svh] px-6 md:px-16 pointer-events-none"
        >
          <Eyebrow>Fragrance collection · 2026</Eyebrow>
          <h1
            className="font-futura font-bold text-white uppercase leading-[0.86] tracking-[-0.02em] mt-5"
            style={{ fontSize: 'clamp(4rem, 16vw, 17rem)' }}
          >
            Orbits<span className="text-thynkRed">.</span>
          </h1>
          <p className="mt-5 max-w-md text-white/70 font-futura text-sm md:text-base leading-relaxed">
            Eight extraits de parfum, one for every planet. Scroll to bring the system into view.
          </p>
        </motion.div>

        <motion.p
          style={{ opacity: titleOpacity }}
          className="absolute bottom-6 inset-x-0 text-center text-white/50 text-[10px] tracking-[0.3em] uppercase font-futura"
        >
          Scroll ↓
        </motion.p>

        {/* Readout once the system is top-down */}
        <motion.div
          style={{ opacity: statsOpacity, y: statsY }}
          className="absolute bottom-0 inset-x-0 px-6 md:px-16 pb-8 md:pb-10"
        >
          <div className="grid grid-cols-3 border-t border-white/20 max-w-3xl">
            {[
              ['08', 'Planets'],
              ['08', 'Extraits'],
              ['01', 'Orbit'],
            ].map(([n, k]) => (
              <div key={k} className="pt-4 pr-4">
                <p className="font-futura font-bold text-white text-3xl md:text-5xl leading-none">{n}</p>
                <p className="mt-2 text-white/50 text-[10px] md:text-xs tracking-[0.3em] uppercase font-futura">{k}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* 2 ── Brief + the line-up, a framed image that opens to full bleed. */
function Lineup() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] });
  const inset = useTransform(scrollYProgress, [0.15, 0.85], [14, 0]);
  const clip = useTransform(inset, (v) => `inset(${v}% ${v}% ${v}% ${v}%)`);
  const imgScale = useTransform(scrollYProgress, [0.15, 1], [1.2, 1]);

  return (
    <section className="relative z-10">
      <div className="px-6 md:px-16 pt-24 md:pt-36 pb-16 md:pb-24 grid md:grid-cols-12 gap-10 md:gap-8">
        <div className="md:col-span-7">
          <Reveal>
            <Eyebrow>The brief</Eyebrow>
          </Reveal>
          <Reveal delay={0.08}>
            <h2
              className="mt-6 font-futura font-bold text-white uppercase leading-[0.95]"
              style={{ fontSize: 'clamp(2.2rem, 5.2vw, 5.4rem)' }}
            >
              A solar system
              <br />
              on a shelf<span className="text-thynkRed">.</span>
            </h2>
          </Reveal>
        </div>
        <div className="md:col-span-4 md:col-start-9 md:pt-14 space-y-6">
          <Reveal delay={0.16}>
            <p className="text-white/70 font-futura text-base md:text-lg leading-relaxed">
              Orbits is a fragrance collection in eight parts. Every bottle shares one square block and one
              spherical cap, so the line-up reads as a single system.
            </p>
          </Reveal>
          <Reveal delay={0.22}>
            <p className="text-white/50 font-futura text-sm md:text-base leading-relaxed">
              Colour, surface and number tell the planets apart: Mercury’s cratered stone, Earth’s swirled oceans,
              Saturn’s gold ring, Neptune’s deep marbled blue.
            </p>
          </Reveal>
        </div>
      </div>

      <div ref={ref} className="h-[170vh]">
        <div className="sticky top-0 h-[100svh] flex items-center justify-center overflow-hidden">
          <motion.div className="relative w-full h-full overflow-hidden" style={{ clipPath: clip }}>
            <motion.img
              src={`${A}/lineup.jpg`}
              alt="The Orbits collection: eight bottles, Mercury to Neptune, climbing a flight of dark stone steps"
              className="absolute inset-0 w-full h-full object-cover"
              style={{ scale: imgScale }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
            <div className="absolute left-6 md:left-16 bottom-8 md:bottom-12 right-6">
              <p
                className="font-futura font-bold uppercase text-white leading-[0.95]"
                style={{ fontSize: 'clamp(1.6rem, 4.2vw, 4.4rem)' }}
              >
                One block<span className="text-thynkRed">.</span> One sphere<span className="text-thynkRed">.</span>
                <br />
                Eight worlds<span className="text-thynkRed">.</span>
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* 3 ── One chapter per planet. The sphere rises and turns as you scroll past. */
function PlanetChapter({ p, i }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const flip = i % 2 === 1;
  const sphereY = useTransform(scrollYProgress, [0, 1], ['30%', '-30%']);
  const sphereRotate = useTransform(scrollYProgress, [0, 1], [-35, 35]);
  const sphereScale = useTransform(scrollYProgress, [0, 0.45, 1], [0.6, 1, 1.08]);
  const numberX = useTransform(scrollYProgress, [0, 1], flip ? ['-12%', '8%'] : ['12%', '-8%']);
  const arc = useTransform(scrollYProgress, [0, 1], [flip ? 40 : -40, flip ? -40 : 40]);
  const photoY = useTransform(scrollYProgress, [0, 1], ['8%', '-8%']);
  const secondY = useTransform(scrollYProgress, [0, 1], ['30%', '-25%']);
  const photoClip = useTransform(scrollYProgress, [0.1, 0.4], [100, 0]);
  const clip = useTransform(photoClip, (v) => (flip ? `inset(0 0 0 ${v}%)` : `inset(0 ${v}% 0 0)`));
  const [primary, second] = p.shots;

  return (
    <section
      ref={ref}
      id={p.id}
      className="relative z-10 min-h-[100svh] py-24 md:py-32 overflow-hidden border-t border-white/10"
      aria-labelledby={`${p.id}-name`}
    >
      {/* Orbit arc sweeping behind the chapter */}
      <motion.div
        aria-hidden="true"
        className="absolute top-1/2 rounded-full border border-white/15 pointer-events-none"
        style={{
          width: '150vmax',
          height: '150vmax',
          marginTop: '-75vmax',
          [flip ? 'right' : 'left']: '-118vmax',
          rotate: arc,
        }}
      >
        <span className="absolute left-1/2 -top-[5px] -ml-[5px] w-[10px] h-[10px] bg-thynkRed" />
      </motion.div>

      {/* Giant outline number */}
      <motion.span
        aria-hidden="true"
        style={{ x: numberX, WebkitTextStroke: '1px rgba(255,255,255,0.14)' }}
        className={`absolute top-6 md:top-10 ${flip ? 'left-4 md:left-12' : 'right-4 md:right-12'} font-futura font-bold text-transparent leading-none pointer-events-none select-none`}
      >
        <span style={{ fontSize: 'clamp(9rem, 30vw, 30rem)' }}>{p.no}</span>
      </motion.span>

      <div className="relative px-6 md:px-16 grid md:grid-cols-12 gap-10 md:gap-8 items-center">
        {/* Planet + copy */}
        <div className={`md:col-span-5 ${flip ? 'md:order-2 md:col-start-8' : ''}`}>
          <motion.div style={{ y: sphereY, rotate: sphereRotate, scale: sphereScale }} className="w-[46vw] md:w-[22vw] max-w-[340px] aspect-square">
            <Sphere p={p} className="w-full h-full drop-shadow-[0_30px_60px_rgba(0,0,0,0.8)]" />
          </motion.div>

          <div className="mt-10 md:mt-14">
            <Reveal>
              <p className="font-futura text-[10px] md:text-xs tracking-[0.3em] uppercase">
                <span className="bg-thynkRed text-black font-bold px-2 py-1">{p.no} / 08</span>
              </p>
            </Reveal>
            <Reveal delay={0.06}>
              <h2
                id={`${p.id}-name`}
                className="mt-5 font-futura font-bold text-white uppercase leading-[0.9] tracking-[-0.01em]"
                style={{ fontSize: 'clamp(2.8rem, 7vw, 7.5rem)' }}
              >
                {p.name}
                <span className="text-thynkRed">.</span>
              </h2>
            </Reveal>
            <Reveal delay={0.12}>
              <p className="mt-5 max-w-sm text-white/70 font-futura text-base md:text-lg leading-relaxed">{p.line}</p>
            </Reveal>
            <Reveal delay={0.18}>
              <dl className="mt-8 grid grid-cols-3 border-t border-l border-white/20 max-w-md">
                {[
                  ['From the sun', p.au],
                  ['One year', p.year],
                  ['One day', p.day],
                ].map(([k, v]) => (
                  <div key={k} className="border-r border-b border-white/20 p-3">
                    <dt className="text-white/50 text-[10px] tracking-[0.2em] uppercase font-futura">{k}</dt>
                    <dd className="mt-1.5 text-white text-sm md:text-base font-futura">{v}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
            <Reveal delay={0.22}>
              <p className="mt-4 flex items-center gap-3 text-white/50 text-[10px] md:text-xs tracking-[0.2em] uppercase font-futura">
                <span className="w-6 h-3 inline-block border border-white/30" style={{ background: p.colour }} />
                {p.surface} · Extrait de parfum · 100 ml
              </p>
            </Reveal>
          </div>
        </div>

        {/* Photography */}
        <div className={`md:col-span-7 relative ${flip ? 'md:order-1 md:col-start-1' : ''}`}>
          <motion.figure style={{ y: photoY, clipPath: clip }} className="relative border border-white/15 bg-[#08080a]">
            <img src={primary.src} alt={primary.alt} loading="lazy" className="w-full aspect-[16/9] object-cover" />
            {p.caption && (
              <figcaption className="absolute left-0 bottom-0 bg-black text-white/70 text-[10px] tracking-[0.2em] uppercase font-futura px-3 py-2">
                {p.caption}
              </figcaption>
            )}
          </motion.figure>
          {second && (
            <motion.figure
              style={{ y: secondY }}
              className={`relative w-[58%] md:w-[46%] -mt-[14%] ${flip ? 'mr-auto -ml-2 md:-ml-8' : 'ml-auto -mr-2 md:-mr-8'} border border-white/20 bg-[#08080a] shadow-[0_30px_80px_rgba(0,0,0,0.7)]`}
            >
              <img src={second.src} alt={second.alt} loading="lazy" className="w-full aspect-[16/9] object-cover" />
            </motion.figure>
          )}
        </div>
      </div>
    </section>
  );
}

/* 4 ── Alignment: the planets fall into one line, then the collection index. */
function Alignment() {
  const row = useRef(null);
  // Fully aligned by the time the row reaches the middle of the screen.
  const { scrollYProgress } = useScroll({ target: row, offset: ['start end', 'center center'] });
  const line = useTransform(scrollYProgress, [0.3, 1], [0, 1]);

  return (
    <section className="relative z-10 border-t border-white/10 px-6 md:px-16 pt-24 md:pt-36 pb-20">
      <Reveal>
        <Eyebrow>Alignment</Eyebrow>
      </Reveal>
      <Reveal delay={0.08}>
        <h2
          className="mt-6 font-futura font-bold text-white uppercase leading-[0.95]"
          style={{ fontSize: 'clamp(2.2rem, 5.2vw, 5.4rem)' }}
        >
          Eight worlds<span className="text-thynkRed">.</span>
          <br />
          One orbit<span className="text-thynkRed">.</span>
        </h2>
      </Reveal>

      <div ref={row} className="relative mt-16 md:mt-24">
        <motion.span
          aria-hidden="true"
          className="hidden md:block absolute left-0 right-0 h-px bg-white/30 origin-left"
          style={{ scaleX: line, top: `calc(${ROW_H} / 2)` }}
        />
        <ul className="relative grid grid-cols-4 md:grid-cols-8 gap-y-10 items-start">
          {PLANETS.map((p, i) => (
            <AlignPlanet key={p.id} p={p} i={i} progress={scrollYProgress} />
          ))}
        </ul>
      </div>

      {/* Index of the collection */}
      <div className="mt-24 md:mt-32 border-t border-white/20">
        {PLANETS.map((p) => (
          <a
            key={p.id}
            href={`#${p.id}`}
            data-no-transition
            className="group grid grid-cols-12 items-center gap-3 border-b border-white/20 py-4 md:py-5 hover:bg-thynkGreen focus-visible:bg-thynkGreen focus-visible:outline-none transition-colors duration-250"
          >
            <span className="col-span-2 md:col-span-1 font-futura text-thynkRed group-hover:text-black group-focus-visible:text-black text-sm md:text-base">
              {p.no}
            </span>
            <span className="col-span-6 md:col-span-4 font-futura font-bold uppercase text-white group-hover:text-black group-focus-visible:text-black text-lg md:text-2xl">
              {p.name}
            </span>
            <span className="hidden md:block md:col-span-4 font-futura text-white/50 group-hover:text-black/70 group-focus-visible:text-black/70 text-sm">
              {p.surface}
            </span>
            <span className="col-span-4 md:col-span-3 flex items-center justify-end gap-3 font-futura text-white/50 group-hover:text-black/70 group-focus-visible:text-black/70 text-[10px] md:text-xs tracking-[0.2em] uppercase">
              {p.au}
              <span className="w-8 h-4 border border-white/30 group-hover:border-black/40" style={{ background: p.colour }} />
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}

/* Height of the alignment row: the largest planet (Jupiter), so every centre sits on one line. */
const ROW_H = 'min(71px, 18vw)';

function AlignPlanet({ p, i, progress }) {
  // Each planet starts scattered on its own orbit and lands on the line in turn.
  const start = 0.05 + i * 0.05;
  const end = Math.min(start + 0.55, 1);
  const angle = (i * 137) % 360;
  const dx = Math.cos((angle * Math.PI) / 180) * (30 + i * 6);
  const dy = Math.sin((angle * Math.PI) / 180) * (60 + i * 10);
  const x = useTransform(progress, [start, end], [dx, 0]);
  const y = useTransform(progress, [start, end], [dy, 0]);
  const opacity = useTransform(progress, [start, start + 0.15], [0, 1]);
  const size = 22 + p.size * 7; // px-ish scale, kept readable on phones

  return (
    <li className="flex flex-col items-center">
      <motion.div style={{ x, y, opacity }} className="flex flex-col items-center">
        <div className="flex items-center justify-center" style={{ height: ROW_H }}>
          <Sphere p={p} style={{ width: `min(${size}px, 18vw)`, height: `min(${size}px, 18vw)` }} />
        </div>
        <p className="mt-4 font-futura text-[10px] md:text-xs tracking-[0.2em] uppercase text-white/70 whitespace-nowrap">
          <span className="text-thynkRed">{p.no}</span> {p.name}
        </p>
      </motion.div>
    </li>
  );
}

export default function OrbitsPage() {
  return (
    <main className="relative bg-black min-h-screen overflow-x-clip">
      <style>{`@keyframes orbits-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
      <Starfield />
      <BackButton href="/work" />
      <Orrery />
      <Lineup />
      {PLANETS.map((p, i) => (
        <PlanetChapter key={p.id} p={p} i={i} />
      ))}
      <Alignment />
      <div className="relative z-10">
        <NextProject slug="dawn-concept" name="DAWN CONCEPT" label="DAWN CONCEPT — next project preview" image="/assets/work/dawn-concept.jpg" />
      </div>
    </main>
  );
}
