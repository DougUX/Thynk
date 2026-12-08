import AboutHero from '../../components/about/AboutHero';
import AboutIntro from '../../components/about/AboutIntro';
import AboutVisual from '../../components/about/AboutVisual';
import AboutWhatWeDo from '../../components/about/AboutWhatWeDo';
import AboutScreenForm from '../../components/about/AboutScreenForm';
import AboutPackagingStudies from '../../components/about/AboutPackagingStudies';
import AboutExperience from '../../components/about/AboutExperience';
import AboutPhilosophy from '../../components/about/AboutPhilosophy';
import AboutProcess from '../../components/about/AboutProcess';
import AboutRecognition from '../../components/about/AboutRecognition';
import AboutClosing from '../../components/about/AboutClosing';
import BrandChemistry from '../../components/BrandChemistry';
import BackButton from '../../components/BackButton';
import { pageMeta } from '../../lib/seo';

export const metadata = pageMeta({
  title: 'Studio — THYNK',
  description:
    'THYNK is a multidisciplinary creative and product design studio working across physical products, digital experiences, brands and emerging technology.',
  path: '/studio/',
});

export default function AboutPage() {
  return (
    <main className="bg-black min-h-screen">
      <BackButton />
      {/* 1. Hero */}
      <AboutHero />

      {/* 2. Introduction */}
      <AboutIntro />

      {/* Brand chemistry ticker — SCREEN · FORM · INTELLIGENCE in green */}
      <BrandChemistry />

      {/* 3. Large visual — Tidebloom gift box & matching flacon */}
      <AboutVisual
        src="/assets/studio/tidebloom-box-and-flacon.jpg"
        label="Physical Product & Luxury Packaging"
        caption="Physical Product & Luxury Packaging"
        height="76vh"
        objectPosition="66% 60%"
      />

      {/* 3b. Packaging studies — perfume-house inspired flacons and boxes */}
      <AboutPackagingStudies />

      {/* 4. What We Do */}
      <AboutWhatWeDo />

      {/* 5. Screen / Form split + copy */}
      <AboutScreenForm />

      {/* 6. Experience */}
      <AboutExperience />

      {/* 7. Second visual break — material & lighting direction */}
      <AboutVisual
        src="/assets/work/dawn-kiss.jpg"
        label="Dawn Kiss — Sculptural Glass & Art Direction"
        caption="Dawn Kiss — Material & Lighting Direction"
        height="68vh"
      />

      {/* 8. Philosophy */}
      <AboutPhilosophy />

      {/* 9. Process */}
      <AboutProcess />

      {/* 10. Recognition */}
      <AboutRecognition />

      {/* 11. Closing visual — sketch to object */}
      <AboutVisual
        src="/assets/work/valoire-sketch.webp"
        label="Valoire — Sketch to Object"
        caption="Valoire — From Sketch to Physical Object"
        height="72vh"
      />

      {/* 12. Closing typographic sequence + CTA */}
      <AboutClosing />
    </main>
  );
}
