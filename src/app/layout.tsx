import './globals.css';
import { Cursor } from '../components/Cursor';
import SiteHeader from '../components/SiteHeader';
import HomeLoaderGate from '../components/HomeLoaderGate';
import MotionProvider from '../components/MotionProvider';
import { WhatsAppFloat } from '../components/WhatsApp';
import SmoothScroll from '../components/SmoothScroll';
import ScrollProgress from '../components/ScrollProgress';
import PageTransition, { PageShell } from '../components/PageTransition';
import SiteFooter from '../components/SiteFooter';
import { SITE_URL, pageMeta } from '../lib/seo';

export const metadata = {
  metadataBase: new URL(SITE_URL),
  ...pageMeta({
    title: 'THYNK — Multidisciplinary Creative & Product Design Studio',
    description:
      'Award-winning London studio for physical products, luxury packaging, digital experiences, brands and intelligent systems. Beyond the obvious.',
    path: '/',
  }),
  viewport: 'width=device-width,initial-scale=1',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/icon-32.png', type: 'image/png', sizes: '32x32' },
      { url: '/icon-192.png', type: 'image/png', sizes: '192x192' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180' }],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="bg-black text-white antialiased">
      <head>
        {/* Full motion everywhere: the intro film, eased scrolling and the
            reveal wipes play the same on desktop as on phones, even when the
            computer has "Reduce motion" turned on. Every reduced-motion check
            on the site (Framer Motion's included) asks matchMedia, so this
            answers "no preference" before any of them run. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){var m=window.matchMedia;if(!m)return;window.matchMedia=function(q){return /prefers-reduced-motion/.test(q)?m.call(window,'not all'):m.call(window,q)}})();",
          }}
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Indie+Flower&family=Jost:wght@300..800&family=Syncopate:wght@400;700&display=swap"
        />
      </head>
      <body className="relative overflow-x-hidden">
        <MotionProvider>
          <SmoothScroll />
          <ScrollProgress />
          <HomeLoaderGate />
          <Cursor />
          <SiteHeader />
          <PageShell>
            {children}
            <SiteFooter />
          </PageShell>
          <WhatsAppFloat />
          <PageTransition />
        </MotionProvider>
      </body>
    </html>
  );
}
