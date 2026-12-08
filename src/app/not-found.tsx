import Link from 'next/link';

export const metadata = {
  title: 'Page not found — THYNK',
  robots: { index: false },
};

export default function NotFound() {
  return (
    <main className="min-h-[100dvh] bg-black text-white flex flex-col justify-center px-6 sm:px-10 md:px-16 pt-28 pb-20">
      <span className="self-start bg-thynkRed text-black font-futura font-bold text-[11px] tracking-[0.3em] uppercase px-2.5 py-1 mb-8">
        Error 404
      </span>
      <h1 className="font-futura font-bold uppercase leading-[0.95] tracking-tight text-[clamp(2.6rem,8vw,7rem)]">
        Not every idea
        <br />
        leads somewhere<span className="text-thynkRed">.</span>
      </h1>
      <p className="mt-8 max-w-md font-futura text-white/60 text-base leading-relaxed">
        This page doesn&rsquo;t exist, or it has moved. The work, the studio and the lab are all still here.
      </p>
      <div className="mt-10 flex flex-wrap gap-4">
        <Link
          href="/work"
          className="inline-flex items-center min-h-[44px] px-6 border border-thynkGreen text-thynkGreen font-futura text-[12px] tracking-[0.3em] uppercase hover:bg-thynkGreen hover:text-black transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-thynkGreen"
        >
          See the work →
        </Link>
        <Link
          href="/"
          className="inline-flex items-center min-h-[44px] px-6 border border-white/20 text-white/80 font-futura text-[12px] tracking-[0.3em] uppercase hover:border-white hover:text-white transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-thynkGreen"
        >
          Home
        </Link>
      </div>
    </main>
  );
}
