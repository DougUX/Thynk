// @ts-nocheck
'use client';

import Link from 'next/link';

/*
  The short "what next" line at the end of a case study: one sentence and a
  teal Start a project button to the contact form, so a visitor who likes the
  work never has to hunt for how to get in touch. Brutalist: hard rule above,
  red square marker, no box shadow.
*/
export default function StartProject() {
  return (
    <section className="border-t border-white/10 bg-black px-5 sm:px-8 md:px-14 py-10 md:py-14">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <p className="flex items-center gap-3 font-futura text-white text-lg md:text-2xl tracking-tight">
          <span aria-hidden="true" className="inline-block w-2 h-2 bg-thynkRed shrink-0" />
          Got a product in mind?
        </p>
        <Link
          href="/contact"
          className="inline-flex items-center justify-center gap-3 self-start sm:self-auto min-h-[48px] px-7 py-3.5 border border-thynkGreen text-thynkGreen hover:bg-thynkGreen hover:text-black focus-visible:bg-thynkGreen focus-visible:text-black font-futura text-xs tracking-[0.25em] uppercase transition-colors duration-300"
        >
          Start a project <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  );
}
