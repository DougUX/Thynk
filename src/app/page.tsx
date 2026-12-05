import Hero from '../components/Hero';
import LogoMarquee from '../components/LogoMarquee';

export default function Home() {
  return (
    <main className="md:h-[100dvh] md:overflow-hidden flex flex-col">
      <Hero />
      <LogoMarquee />
    </main>
  );
}
