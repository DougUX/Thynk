// @ts-nocheck
'use client';

import { useRef } from 'react';
import { motion, useScroll, useTransform, useInView } from 'framer-motion';
import BackButton from '../../../components/BackButton';
import NextProject from '../../../components/work/NextProject';

/* Route Bleue's own blue, sampled from its RB monogram. */
const BLUE = '#2651DC';
const A = '/assets/work/route-bleue';
const EASE = [0.16, 1, 0.3, 1];
const LIVE = 'https://www.routebleueparfums.com/';

const BOTTLES = [
  { file: 'agrumade', name: 'Agrumade', family: 'Pour Homme', notes: 'Grapefruit · Hazelnut · Cedarwood' },
  { file: 'armoisine', name: 'Armoisine', family: 'Pour Homme', notes: 'Citrus · Wild herbs · Marine breeze' },
  { file: 'ecorce-noire', name: 'Écorce Noire', family: 'Pour Homme', notes: 'Leather · Oak · Vetiver' },
  { file: 'nomade-chic', name: 'Nomade Chic', family: 'Pour Femme', notes: 'Bergamot · Rose · Patchouli' },
  { file: 'petite-fleur', name: 'Petite Fleur', family: 'Pour Femme', notes: 'Peach · Orange blossom · Neroli' },
  { file: 'sorbet', name: 'Sorbet d’Été', family: 'Pour Femme', notes: 'Blackcurrant · Melon · Caramel' },
  { file: 'eau-pralinee', name: 'L’Eau Pralinée', family: 'Unisex', notes: 'Citrus · Soft florals · Woods' },
];

const JOURNEY = [
  { src: `${A}/lavender.jpg`, title: 'The Field', copy: 'Lavender at golden hour: where every scent begins.' },
  { src: `${A}/perfumer.jpg`, title: 'The Atelier', copy: 'Essences measured drop by drop.' },
  { src: `${A}/blotter.jpg`, title: 'The Test', copy: 'Each accord judged on a blotter, by nose.' },
  { src: `${A}/village.jpg`, title: 'The Road', copy: 'Painted villages along the blue roads of France.' },
  { src: '/assets/work/route-bleue-detail.jpg', title: 'The Coast', copy: 'Every bottle given its own world to live in.' },
  { src: `${A}/sorbet-scene.jpg`, title: 'The Summer', copy: 'Sorbet d’Été, sunlit on the Côte d’Azur.' },
];

const BUILT = [
  ['Film-first homepage', 'The brand film opens full screen, with sound and pause controls, before a single product is shown.'],
  ['Seven fragrance worlds', 'A page for every scent, each with its own colour, story and notes, plus a collection that reads at a glance.'],
  ['English / Français', 'The whole site switches language in one tap, copy and checkout included.'],
  ['A shop for every market', 'Local currencies and shipping by country, chosen for the visitor when they land.'],
];

function Reveal({ children, delay = 0, className = '', y = 28, now = false }) {
  const ref = useRef(null);
  const seen = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });
  const inView = now || seen;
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

function Label({ children, dark = false }) {
  return (
    <span
      className={`inline-block px-2 py-1 text-[10px] md:text-xs tracking-[0.3em] uppercase font-futura font-bold ${
        dark ? 'bg-black text-white' : 'bg-thynkRed text-black'
      }`}
    >
      {children}
    </span>
  );
}

/* 1 ── Full-screen film hero */
function Hero() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  return (
    <section ref={ref} className="relative h-[100svh] min-h-[560px] overflow-hidden bg-black">
      <motion.div className="absolute inset-0" style={{ y }}>
        <video
          className="w-full h-full object-cover"
          src="/assets/work/route-bleue-film.mp4"
          poster="/assets/work/route-bleue-hero.jpg"
          autoPlay
          muted
          loop
          playsInline
          aria-label="Route Bleue brand film: a blue convertible on a coastal road, lavender fields and the collection"
        />
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-black/40 pointer-events-none" />

      <motion.div style={{ opacity: fade }} className="absolute inset-x-0 bottom-0 px-6 md:px-16 pb-10 md:pb-14">
        <Reveal now>
          <Label>Website · 2026</Label>
        </Reveal>
        <Reveal now delay={0.1}>
          <h1
            className="font-futura font-bold text-white uppercase leading-[0.86] tracking-[-0.02em] mt-5"
            style={{ fontSize: 'clamp(3.4rem, 12vw, 13rem)' }}
          >
            Route
            <br />
            Bleue<span className="text-thynkRed">.</span>
          </h1>
        </Reveal>
        <div className="mt-8 md:mt-10 grid grid-cols-2 md:grid-cols-4 gap-y-5 gap-x-6 border-t border-white/20 pt-5 max-w-5xl">
          {[
            ['Client', 'Route Bleue Parfums'],
            ['Role', 'Website design & build'],
            ['Platform', 'Shopify · EN / FR'],
            ['Live', 'routebleueparfums.com'],
          ].map(([k, v], i) => (
            <Reveal now key={k} delay={0.2 + i * 0.06}>
              <p className="text-white/50 text-[10px] md:text-xs tracking-[0.3em] uppercase font-futura mb-1.5">{k}</p>
              {k === 'Live' ? (
                <a
                  href={LIVE}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-no-transition
                  className="text-white text-sm md:text-base font-futura hover:text-thynkGreen focus-visible:text-thynkGreen transition-colors duration-250"
                >
                  {v} ↗
                </a>
              ) : (
                <p className="text-white text-sm md:text-base font-futura">{v}</p>
              )}
            </Reveal>
          ))}
        </div>
      </motion.div>
    </section>
  );
}

/* 2 ── Statement + brief */
function Intro() {
  return (
    <section className="px-6 md:px-16 py-24 md:py-40 grid md:grid-cols-12 gap-12 md:gap-8">
      <div className="md:col-span-7">
        <Reveal>
          <p className="text-white/50 text-xs tracking-[0.3em] uppercase font-futura mb-6 flex items-center gap-3">
            <span className="w-2 h-2 bg-thynkRed inline-block" /> The brief
          </p>
        </Reveal>
        <Reveal delay={0.08}>
          <h2
            className="font-futura font-bold text-white uppercase leading-[0.95]"
            style={{ fontSize: 'clamp(2.2rem, 5.2vw, 5.4rem)' }}
          >
            Sell the feeling
            <br />
            before the <span style={{ color: BLUE }}>bottle</span>
            <span className="text-thynkRed">.</span>
          </h2>
        </Reveal>
      </div>
      <div className="md:col-span-4 md:col-start-9 md:pt-16 space-y-6">
        <Reveal delay={0.16}>
          <p className="text-white/70 font-futura text-base md:text-lg leading-relaxed">
            Route Bleue Parfums is a new French fragrance house built around one idea: a journey along the blue
            roads of France, kept in a bottle. It needed a home online that felt like that drive.
          </p>
        </Reveal>
        <Reveal delay={0.22}>
          <p className="text-white/50 font-futura text-sm md:text-base leading-relaxed">
            We designed and built the site around the brand film, then gave each of the seven fragrances a world of
            its own, in two languages and every currency the shop sells in.
          </p>
        </Reveal>
      </div>
    </section>
  );
}

/* 3 ── The site, in a browser and on a phone */
function SiteFrames() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const phoneY = useTransform(scrollYProgress, [0, 1], ['18%', '-12%']);

  const SiteHero = ({ phone = false }) => (
    <div className="relative w-full h-full overflow-hidden bg-black">
      <video
        className="absolute inset-0 w-full h-full object-cover"
        src="/assets/work/route-bleue.mp4"
        poster="/assets/work/route-bleue-hero.jpg"
        autoPlay
        muted
        loop
        playsInline
        aria-hidden="true"
      />
      <div className={`absolute inset-x-0 flex justify-center ${phone ? 'top-8' : 'top-[4%]'}`}>
        <img src={`${A}/logo-rb.png`} alt="" className={phone ? 'w-[46%]' : 'w-[17%]'} />
      </div>
      <div className={`absolute inset-x-0 text-center text-white font-futura ${phone ? 'bottom-7 text-[11px]' : 'bottom-[6%] text-[1.4vw] md:text-[1.05vw]'}`}>
        Read the story of Route Bleue
        <div className="mt-1">↓</div>
      </div>
    </div>
  );

  return (
    <section ref={ref} className="relative px-6 md:px-16 pb-24 md:pb-40">
      <Reveal>
        <div className="flex items-end justify-between gap-6 mb-8 md:mb-12">
          <Label>01 · The site</Label>
          <p className="hidden md:block text-white/50 text-xs tracking-[0.3em] uppercase font-futura">
            Live at routebleueparfums.com
          </p>
        </div>
      </Reveal>

      <div className="relative">
        <Reveal y={50}>
          <div className="border border-white/20 bg-[#0d0d0d] md:mr-[14%]">
            <div className="flex items-center gap-4 px-4 h-9 md:h-11 border-b border-white/15">
              <div className="flex gap-1.5">
                <span className="w-2.5 h-2.5 bg-thynkRed" />
                <span className="w-2.5 h-2.5 bg-white/30" />
                <span className="w-2.5 h-2.5 bg-white/30" />
              </div>
              <div className="flex-1 text-center text-white/50 text-[10px] md:text-xs tracking-[0.2em] font-futura truncate">
                routebleueparfums.com
              </div>
              <span className="w-10" />
            </div>
            <div className="aspect-[16/9]">
              <SiteHero />
            </div>
          </div>
        </Reveal>

        <motion.div
          style={{ y: phoneY }}
          className="hidden md:block absolute right-0 bottom-[-8%] w-[22%] max-w-[300px]"
        >
          <div className="border border-white/25 bg-[#0d0d0d] p-2 shadow-[0_40px_80px_rgba(0,0,0,0.6)]">
            <div className="aspect-[9/19] relative">
              <SiteHero phone />
            </div>
          </div>
        </motion.div>
      </div>

      <div className="mt-14 md:mt-24 grid grid-cols-1 md:grid-cols-4 gap-px bg-white/10 border border-white/10">
        {BUILT.map(([title, copy], i) => (
          <Reveal key={title} delay={i * 0.06} className="bg-black p-6 md:p-8">
            <p className="text-thynkRed font-futura font-bold text-sm tracking-[0.2em] mb-6">
              {String(i + 1).padStart(2, '0')}
            </p>
            <p className="text-white font-futura font-bold uppercase tracking-[0.04em] text-lg leading-tight mb-3">
              {title}
            </p>
            <p className="text-white/50 font-futura text-sm leading-relaxed">{copy}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* 4 ── Seven bottles on the brand's own light ground */
function Collection() {
  return (
    <section className="bg-[#F5F5F5] text-black py-20 md:py-32">
      <div className="px-6 md:px-16 grid md:grid-cols-12 gap-8 items-end mb-12 md:mb-20">
        <div className="md:col-span-8">
          <Reveal>
            <Label dark>02 · The collection</Label>
          </Reveal>
          <Reveal delay={0.08}>
            <h2
              className="font-futura font-bold uppercase leading-[0.92] mt-6"
              style={{ fontSize: 'clamp(2.4rem, 6vw, 6.4rem)' }}
            >
              Seven worlds
              <br />
              of fragrance<span className="text-thynkRed">.</span>
            </h2>
          </Reveal>
        </div>
        <Reveal delay={0.16} className="md:col-span-4">
          <p className="text-black/60 font-futura text-base leading-relaxed">
            One diamond-cut flacon, seven characters. On the site each scent gets its own label colour, story and
            notes, so the collection reads at a glance and every bottle still feels like a destination.
          </p>
        </Reveal>
      </div>

      <div className="flex md:grid md:grid-cols-7 overflow-x-auto md:overflow-visible snap-x snap-mandatory border-y border-black/10 [scrollbar-width:none]">
        {BOTTLES.map((b, i) => (
          <motion.a
            key={b.file}
            href={LIVE}
            target="_blank"
            rel="noopener noreferrer"
            data-no-transition
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '0px 0px -10% 0px' }}
            transition={{ duration: 0.8, delay: i * 0.06, ease: EASE }}
            className="group relative shrink-0 w-[62vw] sm:w-[40vw] md:w-auto snap-start border-r border-black/10 last:border-r-0 px-4 pt-6 pb-6 flex flex-col"
          >
            <span className="text-[10px] tracking-[0.3em] uppercase font-futura text-black/50">
              {String(i + 1).padStart(2, '0')} · {b.family}
            </span>
            <div className="relative aspect-[3/4] my-4 overflow-hidden">
              <img
                src={`${A}/bottles/${b.file}.jpg`}
                alt={`${b.name} by Route Bleue Parfums`}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-contain mix-blend-multiply transition-transform duration-700 ease-out group-hover:-translate-y-2 group-hover:scale-[1.04]"
              />
            </div>
            <p className="font-futura font-bold uppercase text-base md:text-[1.05vw] leading-tight tracking-[0.04em]">
              {b.name}
            </p>
            <p className="font-futura text-xs text-black/55 mt-1.5 leading-snug">{b.notes}</p>
            <span className="absolute left-0 right-0 bottom-0 h-[3px] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-400" style={{ background: BLUE }} />
          </motion.a>
        ))}
      </div>
    </section>
  );
}

/* 5 ── Full-bleed collection image with parallax */
function Bleed({ src, alt, children = null, height = '92vh' }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['-8%', '8%']);
  return (
    <section ref={ref} className="relative overflow-hidden bg-black" style={{ height }}>
      <motion.img src={src} alt={alt} loading="lazy" style={{ y, scale: 1.18 }} className="absolute inset-0 w-full h-full object-cover" />
      {children}
    </section>
  );
}

/* 6 ── The journey: stills from the brand film */
function Journey() {
  const layout = [
    ['md:col-span-7', 'h-[62vw] md:h-[34vw]'],
    ['md:col-span-5', 'h-[62vw] md:h-[34vw]'],
    ['md:col-span-5', 'h-[62vw] md:h-[34vw]'],
    ['md:col-span-7', 'h-[62vw] md:h-[34vw]'],
    ['md:col-span-6', 'h-[62vw] md:h-[30vw]'],
    ['md:col-span-6', 'h-[62vw] md:h-[30vw]'],
  ];
  return (
    <section className="px-6 md:px-16 py-24 md:py-40">
      <div className="grid md:grid-cols-12 gap-8 items-end mb-14 md:mb-24">
        <div className="md:col-span-8">
          <Reveal>
            <Label>03 · The journey</Label>
          </Reveal>
          <Reveal delay={0.08}>
            <h2
              className="font-futura font-bold text-white uppercase leading-[0.92] mt-6"
              style={{ fontSize: 'clamp(2.4rem, 6vw, 6.4rem)' }}
            >
              A journey in
              <br />
              every scent<span className="text-thynkRed">.</span>
            </h2>
          </Reveal>
        </div>
        <Reveal delay={0.16} className="md:col-span-4">
          <p className="text-white/60 font-futura text-base leading-relaxed">
            The homepage film is the story of the brand, told the way the site unfolds: the road, the fields, the
            atelier, then the bottles.
          </p>
        </Reveal>
      </div>

      <div className="grid md:grid-cols-12 gap-x-4 gap-y-12 md:gap-y-14">
        {JOURNEY.map((j, i) => (
          <Reveal key={j.title} delay={(i % 2) * 0.08} className={layout[i][0]}>
            <figure className="group">
              <div className={`relative overflow-hidden bg-zinc-900 ${layout[i][1]}`}>
                <img
                  src={j.src}
                  alt={`${j.title}: still from the Route Bleue brand film`}
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.05]"
                />
              </div>
              <figcaption className="mt-4 flex items-baseline gap-4 border-t border-white/15 pt-4">
                <span className="text-thynkRed font-futura font-bold text-xs tracking-[0.2em]">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="text-white font-futura font-bold uppercase tracking-[0.12em] text-sm">{j.title}</span>
                <span className="text-white/50 font-futura text-sm hidden lg:inline truncate">{j.copy}</span>
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* 7 ── Big live-site call to action */
function LiveSite() {
  return (
    <section className="px-6 md:px-16 py-24 md:py-36 border-t border-white/10">
      <Reveal>
        <p className="text-white/50 text-xs tracking-[0.3em] uppercase font-futura mb-8 flex items-center gap-3">
          <span className="w-2 h-2 bg-thynkRed inline-block" /> See it live
        </p>
      </Reveal>
      <Reveal delay={0.08}>
        <a
          href={LIVE}
          target="_blank"
          rel="noopener noreferrer"
          data-no-transition
          data-cursor="view"
          className="group block font-futura font-bold uppercase text-white leading-[0.9] hover:text-thynkGreen focus-visible:text-thynkGreen transition-colors duration-400 break-words"
          style={{ fontSize: 'clamp(2.6rem, 9vw, 10rem)' }}
        >
          routebleue
          <br />
          parfums.com
          <span className="inline-block ml-[0.15em] transition-transform duration-400 group-hover:translate-x-3 group-hover:-translate-y-3">↗</span>
        </a>
      </Reveal>
      <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-6 border-t border-white/10 pt-8">
        {[
          ['Year', '2026'],
          ['Industry', 'Luxury / Fragrance'],
          ['Scope', 'Design, build, launch'],
          ['Languages', 'English · Français'],
        ].map(([k, v]) => (
          <div key={k}>
            <p className="text-white/50 text-[10px] md:text-xs tracking-[0.3em] uppercase font-futura mb-2">{k}</p>
            <p className="text-white font-futura text-sm">{v}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function RouteBleuePage() {
  return (
    <main className="bg-black min-h-screen overflow-x-hidden">
      <BackButton href="/work" />
      <Hero />
      <Intro />
      <SiteFrames />
      <Collection />
      <Bleed src="/assets/work/route-bleue-rock.jpg" alt="The Route Bleue collection on stone plinths" />
      <Journey />
      <Bleed src="/assets/work/route-bleue-collection.jpg" alt="The Route Bleue line-up" height="70vh">
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
        <div className="absolute left-6 md:left-16 bottom-10 md:bottom-14">
          <Reveal>
            <p
              className="font-futura font-bold uppercase text-white leading-[0.95]"
              style={{ fontSize: 'clamp(1.8rem, 4.4vw, 4.6rem)' }}
            >
              One flacon<span className="text-thynkRed">.</span> Seven characters<span className="text-thynkRed">.</span>
            </p>
          </Reveal>
        </div>
      </Bleed>
      <LiveSite />
      <NextProject slug="velvora" name="VELVORA" label="VELVORA — next project preview" image="/assets/work/velvora.jpg" />
    </main>
  );
}
