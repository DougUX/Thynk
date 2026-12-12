// @ts-nocheck
'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import PageLoader from './PageLoader';

/* The intro film plays every time the home page is shown, never on other
   pages. The first time in a visit it plays in full; after that (logo click,
   back, reload) PageLoader starts it just before the mark's glide, about 2 s,
   and Skip intro or any key/tap jumps to the landing. Leaving home unmounts
   the loader, so coming back mounts a fresh one. */
export default function HomeLoaderGate() {
  const pathname = usePathname();
  const isHome = pathname === '/' || pathname === '';

  useEffect(() => {
    if (isHome) return;
    window.__thynkLoaderDone = true;
    window.dispatchEvent(new Event('thynk-loader-reveal-header'));
  }, [isHome]);

  return isHome ? <PageLoader /> : null;
}
