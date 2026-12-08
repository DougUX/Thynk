// @ts-nocheck
'use client';

import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import ProcessChapter, { CHAPTERS } from './ProcessChapter';
import { StoryVisual, BottleVisual, BoxVisual, ConceptVisual, BrandVisual, WebsiteVisual, SpaceVisual, CampaignVisual, LaunchVisual, Blotters } from './ProcessVisuals';
import { RevealText } from './Reveal';
import ProcessFilm from './ProcessFilm';

const EASE = [0.16, 1, 0.3, 1];

function ProcessHero() {
  const reduce = useReducedMotion();
  const t = (delay) => (reduce ? { duration: 0 } : { duration: 0.9, ease: EASE, delay });

  return (
    <section className="relative bg-black px-8 md:px-16 pt-40 md:pt-48 pb-20 md:pb-28">
      <motion.p
        className="w-fit bg-thynkRed text-black px-2.5 py-1 text-[10px] tracking-[0.4em] uppercase font-futura mb-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={t(0.1)}
      >
        THYNK Lab · Our Process
      </motion.p>

      <h1
        className="font-futura font-bold text-white leading-none"
        style={{ fontSize: 'clamp(3rem, 9vw, 10rem)' }}
      >
        {['FROM A STORY', 'TO A LAUNCH'].map((line, i) => (
          <span key={line} className="block overflow-hidden">
            <motion.span
              className="block"
              initial={{ y: '105%' }}
              animate={{ y: '0%' }}
              transition={t(0.2 + i * 0.12)}
            >
              {line}
              {i === 1 && <span className="text-thynkRed">.</span>}
            </motion.span>
          </span>
        ))}
      </h1>

      <motion.div
        className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={t(0.5)}
      >
        <p className="lg:col-span-5 text-white/70 font-futura text-base md:text-lg leading-relaxed max-w-xl">
          One product, start to finish. Follow Tidebloom from a single line of
          story to a bottle, a box, a full concept, a brand library, a website, an exhibition
          stand, a shop kiosk and a campaign that launches it. Every step is designed in the studio.
        </p>

        <nav aria-label="Chapters" className="lg:col-span-6 lg:col-start-7">
          <ol className="border-t border-white/15">
            {CHAPTERS.map((c, i) => (
              <li key={c.id} className="border-b border-white/15">
                <a
                  href={`#${c.id}`}
                  className="group flex items-center gap-6 py-4 font-futura text-white hover:text-thynkGreen transition-colors duration-300"
                >
                  <span className="text-thynkRed font-bold text-xs tracking-[0.2em] tabular-nums">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="text-lg md:text-xl tracking-[0.15em] uppercase">{c.title}</span>
                  <span className="ml-auto text-white/50 group-hover:text-thynkGreen group-hover:translate-x-1 transition-all duration-300">
                    ↓
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </motion.div>
    </section>
  );
}

function ProcessClosing() {
  return (
    <section className="bg-black px-8 md:px-16 py-32 md:py-48 border-t border-white/15">
      <RevealText>
        <p className="w-fit bg-thynkRed text-black px-2.5 py-1 text-[10px] tracking-[0.4em] uppercase font-futura mb-8">
          Your turn
        </p>
        <h2
          className="font-futura font-bold text-white leading-none"
          style={{ fontSize: 'clamp(2.5rem, 7vw, 9rem)' }}
        >
          <span className="block">EVERY PRODUCT</span>
          <span className="block">STARTS WITH</span>
          <span className="block">
            A STORY<span className="text-thynkRed">.</span>
          </span>
        </h2>
      </RevealText>

      <RevealText className="flex flex-col sm:flex-row gap-6 mt-16" delay={0.15}>
        <Link
          href="/contact"
          className="inline-flex items-center justify-center px-10 py-6 bg-white text-black font-futura font-bold text-sm tracking-[0.25em] uppercase transition-colors duration-300 hover:bg-thynkGreen"
        >
          Start your story →
        </Link>
        <Link
          href="/lab"
          className="inline-flex items-center justify-center px-8 py-6 border border-white/30 text-white font-futura text-xs tracking-[0.25em] uppercase transition-colors duration-300 hover:border-thynkGreen hover:text-thynkGreen"
        >
          ← Back to the Lab
        </Link>
      </RevealText>
    </section>
  );
}

export default function MyProcess({ conceptVideo }: { conceptVideo?: string | null }) {
  return (
    <>
      <ProcessHero />

      <ProcessChapter
        index={0}
        kicker="Reference · Mood · Palette"
        intro={
          <>
            <p>Before any drawing, the product gets a story. One line sets the world it lives in.</p>
            <p>Reference images collect the textures of that world: the night sea, a wet petal, worked copper, black stone. The palette comes straight from them.</p>
          </>
        }
      >
        <StoryVisual />
      </ProcessChapter>

      <ProcessChapter
        index={1}
        kicker="Sketch · Form · Finish"
        intro={
          <>
            <p>The story becomes a shape. Pencil first, to find the proportions and the cap, then the final form in glass and metal.</p>
            <p>Every detail traces back to a reference on the moodboard.</p>
          </>
        }
      >
        <BottleVisual />
      </ProcessChapter>

      <ProcessFilm />

      <ProcessChapter
        index={2}
        kicker="Dieline · Structure · Surface"
        intro={
          <>
            <p>The box is designed flat. The dieline sets every cut, fold and flap before a single sheet is printed.</p>
            <p>Folded, it becomes a sculpted case of embossed flowers and gold leaf, built to hold the bottle like a jewel.</p>
          </>
        }
      >
        <BoxVisual />
      </ProcessChapter>

      <ProcessChapter
        index={3}
        kicker="Bottle + box · One world"
        intro={
          <>
            <p>Bottle and box meet for the first time, staged in the world the story described.</p>
            <p>This is the concept a client signs off: name, notes, mood and objects, all speaking the same language.</p>
          </>
        }
      >
        <ConceptVisual video={conceptVideo} />
      </ProcessChapter>

      <ProcessChapter
        index={4}
        kicker="Identity · Design library · System"
        intro={
          <>
            <p>Before a single page is built, the brand gets its library. The logo, the colours, the type and every button and card are drawn once and named.</p>
            <p>Designers, developers, printers and the shop team all work from this one source, so Tidebloom looks the same everywhere it goes.</p>
          </>
        }
      >
        <BrandVisual />
      </ProcessChapter>

      <ProcessChapter
        index={5}
        kicker="Design · Build · Launch"
        intro={
          <>
            <p>Then the brand goes live. The website carries the story, the bottle and the box onto every screen.</p>
            <p>It is built from the brand library: same palette, same type, same buttons, from the first sketch to the checkout.</p>
          </>
        }
      >
        <WebsiteVisual />
      </ProcessChapter>

      <ProcessChapter
        index={6}
        kicker="Stand · Space · Light"
        intro={
          <>
            <p>Then the brand steps into the room. The exhibition stand turns the box into architecture: the flower relief becomes walls, the black stone becomes a plinth.</p>
            <p>The bottle and box on a stone plinth under one spotlight, mist on dark water, the name lit behind them.</p>
          </>
        }
      >
        <SpaceVisual
          wide={{
            src: '/assets/lab/process/stand-wide.jpg',
            alt: 'Tidebloom exhibition stand: the bottle and box on a black stone plinth in front of a lit TIDEBLOOM panel, flanked by flower relief walls',
            label: 'Exhibition · Island stand',
          }}
          detail={{
            src: '/assets/lab/process/stand-detail.jpg',
            alt: 'A lit vitrine in a teal wall holding the Tidebloom bottle and box on black stone',
            label: 'Detail · Vitrine',
          }}
          specs={[
            ['Walls', 'The box artwork scaled up as sculpted relief panels.'],
            ['Plinth', 'Black stone rising from a shallow pool, with low mist.'],
            ['Light', 'One spotlight on bottle and box, a lit name panel behind.'],
          ]}
        />
      </ProcessChapter>

      <ProcessChapter
        index={7}
        kicker="Kiosk · Counter · Shelf"
        intro={
          <>
            <p>Then the shop floor. A freestanding kiosk brings the same world into a department store, at the scale of a counter.</p>
            <p>The bottle, the box and a cup of branded blotters, so customers meet the scent before they read the label.</p>
          </>
        }
      >
        <SpaceVisual
          wide={{
            src: '/assets/lab/process/kiosk-wide.jpg',
            alt: 'Tidebloom kiosk in a department store: the bottle and box on a teal counter in front of a lit TIDEBLOOM panel',
            label: 'Retail · Shop kiosk',
          }}
          detail={{
            src: '/assets/lab/process/kiosk-detail.jpg',
            alt: 'Tidebloom bottle on the counter beside a gold cup of teal scent blotters printed with the wordmark',
            label: 'Detail · Bottle and blotters',
          }}
          specs={[
            ['Counter', 'Teal lacquer, brushed gold edges and a black stone top.'],
            ['Backwall', 'Flower relief either side of a lit TIDEBLOOM panel.'],
            ['Blotters', 'Deep teal scent strips, foil-stamped with the wordmark and the three notes.'],
          ]}
          extra={<Blotters />}
        />
      </ProcessChapter>

      <ProcessChapter
        index={8}
        kicker="Hoarding · Banners · Print"
        intro={
          <>
            <p>The campaign takes the story onto the street and the screen. One key visual, cut for every format.</p>
            <p>A 48-sheet hoarding, a full set of digital banners and a magazine page, all from the same night tide.</p>
          </>
        }
      >
        <CampaignVisual />
      </ProcessChapter>

      <ProcessChapter
        index={9}
        kicker="Social · Sampling · Day one"
        intro={
          <>
            <p>Last, launch day. Social teases the world before the bottle appears, then everything goes live at once.</p>
            <p>A discovery set of sample vials puts the scent in people's hands, so the story ends where it started: with a smell.</p>
          </>
        }
      >
        <LaunchVisual />
      </ProcessChapter>

      <ProcessClosing />
    </>
  );
}
