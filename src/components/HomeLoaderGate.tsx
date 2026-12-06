// @ts-nocheck
'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import PageLoader from './PageLoader';

/* The intro video plays in full every time the home page is shown, whether
   it's the first page of the visit or the visitor comes back to it from
   another page. Leaving home unmounts the loader, so coming back mounts a
   fresh one. Other pages never show it, and the header logo is revealed
   straight away there. */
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
