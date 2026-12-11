# THYNK Website — Project Guide for Claude

## Overview
Official website for **THYNK** (`https://www.thynk.uk`), a multidisciplinary creative and product design studio (London · International).

- **Project root**: `/Users/doug/Business/ThYnk/ThynkSite`
- **Stack**: Next.js 13.5.6 (App Router), React 18, TypeScript, Tailwind CSS 3.3.5, Framer Motion 11
- **Export mode**: Static export (`output: 'export'`, `trailingSlash: true`) → builds into `out/`
- **Hosting**: Vercel (merging to `main` deploys). Only the PHP mailer (`mailer/api-contact.php`) lives on the Namecheap cPanel host at `mailer.thynk.uk`; upload it with `mailer/upload.sh`.

---

## Critical Project Rules
1. **Client component header**: Always put `// @ts-nocheck` on line 1 and `'use client';` on line 2 of all client components.
2. **Imports**: Do **not** use `@/` path aliases — use relative paths only (`../components/...`, `../../data/projects`).
3. **Tailwind CSS v3.3.5**: The default opacity scale here is 0/5/10/20/25/30/40/50/60/70/75/80/90/95/100 only. `tailwind.config.js` extends it with 8/15/35/45/55/65/85 (and durations 250/400). Any other step (e.g. `/12`, `/6`) silently outputs no CSS — add it to the config or use brackets (`/[0.12]`). Use `thynkGreen` tokens, not `[#03FFD1]`. Smallest text is `text-[10px]`; body/caption text on black should be `text-white/50` or brighter (WCAG AA).
4. **Deployment safety**: Never delete the remote `/demo/` directory on FTP (`--exclude=^demo/`), and use `--parallel=3` in `lftp`.
5. **Custom project routes**: `src/app/work/[slug]/page.tsx` excludes `['velvora', 'valoire', 'route-bleue']` in `generateStaticParams` because they have bespoke pages at `src/app/work/{velvora,valoire,route-bleue}/page.tsx`.

---

## Brand System
- **Background**: `#000000`
- **Accent (thynkGreen)**: `#03FFD1` — interaction colour: hover, focus, CTAs, cursor, active filters.
- **Signal red (thynkRed)**: `#FF2D2D` — punctuation and labels: headline full stops, the hero × and "2× Winner" stamp, page section labels (black text on a red block), square eyebrow markers, Lab step numbers, form errors, text selection. Never for hover/CTA states, and no full-width red bars (they read as alerts). No red tab under the header logo (removed with the brain logo).
- **Primary font**: `Futura` (`font-futura`). Futura is only built into Apple devices, so the stack is `Futura, Jost, Century Gothic`: Google Fonts `Jost` (loaded in `src/app/layout.tsx`) is what Windows and Android visitors see.
- **Logo wordmark font**: Google Fonts `Syncopate` Bold (`700`), uppercase, `0.2em` (200) letter spacing — loaded in `src/app/layout.tsx`
- **Logo component**: `src/components/ThynkLogo.tsx` uses the brain-and-T emblem `/assets/brand/thynkbrain.svg` (white line work, square) next to the THYNK wordmark. Favicons (`favicon.ico`, `icon.svg`, `icon-32/192/512.png`, `apple-touch-icon.png`) are the same mark, white on black.

---

## Key Pages & Components

### SEO
- `src/lib/seo.ts` `pageMeta()` gives every page its title, description, canonical URL and link preview (Open Graph + Twitter). Default preview image `public/og-image.jpg` (1200×630); case studies use `project.image`. `src/app/sitemap.ts` and `src/app/robots.ts` build `/sitemap.xml` and `/robots.txt`. Client pages (contact, velvora, valoire) get metadata from a sibling `layout.tsx`. `src/app/not-found.tsx` is the branded 404.

### Layout & Chrome
- `src/app/layout.tsx` — Root layout, Google Fonts `Syncopate:wght@400;700`, `HomeLoaderGate` (renders `PageLoader` only on `/`, so the intro plays in full on every visit to the home page and never on other pages), `Cursor`, `SiteHeader` (no water-ripple cursor filter).
- `src/components/PageLoader.tsx` — Full-screen (`100vw × 100dvh`) intro loader playing Doug's line-art film `/Thynk-Lab-Videos/introdesktop.mp4` (16:9) or `intromobile.mp4` (9:16, portrait screens) once (`object-cover`, 25% horizontal bias). The film ends with the brain mark gliding to the top-left; during that glide the video element is scaled/moved in step (per-film `glide` table + resting `mark` rect in `FILMS`) so the mark lands exactly on `[data-header-mark]`, then the header appears beneath and the loader fades. Re-measure `mark`/`glide` if the films change. If the film can't play, a static mark + THYNK wordmark docks into the header instead.
- `src/components/SiteHeader.tsx` — Fixed top header (`ThynkLogo` + `[ Contact ]` + two-bar menu glyph (`MenuGlyph`, snaps to a red X) opening a full-screen drawer) synchronized with `PageLoader` handoff events (`thynk-loader-start`, `thynk-loader-reveal-header`).
- `src/components/Cursor.tsx` — Line-art cursor (fine pointer only): thin teal ring with a short fading white line trail drawn in page coordinates (so scrolling leaves a stroke); after ~2200px of line and a short rest the brain mark traces itself beside the pointer in red/teal/white registrations, then runs off (max once per 12 s). Over `data-cursor="view" | "play" | "drag" | "next" | "expand"` the ring stays and the word writes itself in white Google Fonts `Indie Flower` (loaded in layout) via a left-to-right clip sweep, above-right of the ring, floating after the pointer with an eased lag; links/buttons write a small floating "click" below-right; a click rewrites the word and sends teal + red off-register rings. Text fields get an I-beam line. No liquid/WebGL cursor.

### Homepage (`/`)
- `src/app/page.tsx` — `<Hero />` + `<LogoMarquee />`.
- `src/components/Hero.tsx`:
  - Dual-layer `<video>` (`videoA` + `videoB`) playing `/Thynk-Lab-Videos/home.mp4?v=3` (chandelier ballroom awards clip) with a 1.2s smoothstep optical crossfade loop (no visible loop cut).
  - Relative horizontal mouse scrubbing inside the hero (`pointermove` anchors to current frame on first move — zero jump; scrubs forward right / backward left via RAF + `seeked` retention; resumes smoothly after 300 ms idle or immediately on `pointerleave`).
  - Left-aligned column (`WE TH×YNK / BEYOND / THE OBVIOUS.` at `4.6vw`, intro copy, `Start a Project →`) leaving both 2015 & 2016 Luxury Packaging Awards trophies on the right unobstructed.

### Work (`/work` & `/work/[slug]`)
- `src/data/projects.ts` — 17 projects (13 with full photography/video: `VELVORA`, `VALOIRE`, `LUMORA`, `McLAREN W1`, `MAYFAIR AMBER`, `SOLARIS`, `LUMIÈRE DE PARIS`, `DAWN KISS`, `VEILED MUSE`, `LUMÉRA`, `SCULPTURA`, `NUIT DE PARIS`, `ARCHE`, plus 4 digital/brand archive cases).
- `src/components/work/WorkGrid.tsx` — Smooth native-scrolling editorial portfolio with category filters, Grid/List toggle, dual-image hover reveals (`secondaryImage`), video hover previews, and full-screen lightbox (`⤢`).
- `src/app/work/[slug]/page.tsx` — Dynamic case study page rendering real product photography via `ProjectHeroImage`, `TwoImageGrid`, and `FullWidthMedia`.

### Studio (`/studio`)
- `src/app/studio/page.tsx` — Main hero visual uses `/assets/studio/refined-champagne-perfume-box.png`, plus `AboutScreenForm` (`lumora-gold.jpg` + `mclaren-w1.jpg`), `dawn-kiss.jpg`, and `valoire-sketch.webp`.

### Lab (`/lab`)
- `src/app/lab/page.tsx` — Server Component that reads `public/assets/lab/gallery/` and `public/assets/lab/line-to-form/` via `fs.readdirSync` at build time.
- `src/components/lab/LabLineToForm.tsx` — 7-step `FROM A LINE TO A FORM.` horizontal progression rail (`01 · Rough Pencil Sketch` → `07 · Alternative Form Study`) with lightbox.
- `src/components/lab/LabSketchWall.tsx` — "The Desk": the archive as paper prints that fall onto a cutting mat at odd angles (seeded, so server and client match), with sticky notes; mouse users can drag any print (it comes to the top), click opens the lightbox; phones scatter less and only tap. `[ Tidy up ]` / `[ Mess it up ]`.
- `src/components/lab/LabHero.tsx` — visitors can draw on the hero (mouse: press and drag; phones: tap Doodle first so the page still scrolls), white/teal/red pencils, "rub it out"; a teal one-line bottle draws itself.
- `src/components/lab/Scribble.tsx` — hand-drawn underline/circle/strike/squiggle that draws over a word in view (paths are scaled to the word's pixel size; don't use non-scaling-stroke with pathLength, it dashes). `HandNote` = Indie Flower aside. `LabSketchToProduct` is a drag wipe between the pebble sketch and render.

### Contact (`/contact`)
- Guided form: handwritten Indie Flower notes with self-drawing teal arrows (`src/components/contact/Guide.tsx`) point at the next step (name → email → services → message → send; company only when focused), greet the visitor by first name, and tick finished fields. The WhatsApp button is highlighted in teal with a hand-drawn bubble doodle (`WhatsAppDoodle` in `WhatsApp.tsx`) that draws itself in view and again on hover (same doodle in the menu, and on its own with no box as the floating bottom-right WhatsApp button, which writes "chat with me" on hover); a note under it says visitors can skip the form and message Doug directly. Typed text is Indie Flower too (`font-hand`, 22px so phones don't zoom).
- `src/app/contact/page.tsx` — Posts to `https://mailer.thynk.uk/api-contact.php` (source in `mailer/api-contact.php`, kept out of `public/` so Vercel doesn't serve the PHP source): PHP `mail()` sends a brutalist-themed HTML email (subject `Message from THYNK`) to `doug@thynk.uk` (From and visitor Reply-To are also `doug@thynk.uk`) plus a themed confirmation to the visitor (no copy of their message, to prevent relay abuse; per-IP rate limit 5/hour). There is no FormSubmit fallback any more (it exposed a personal address in the page code); on failure the form asks the visitor to email or WhatsApp.

---

## Asset Folders & Deployment
Source media folders on this Mac:
- `/Users/doug/Business/ThYnk/ThYnk-Lab-Images` → synced into `public/assets/lab/gallery/` and `public/assets/lab/line-to-form/`
- `/Users/doug/Business/ThYnk/Thynk-Lab-Videos` (`home.mp4`); intro masters in `ThynkSite/public/assets/intro/` (`introdesktop.mp4`, `intromobile.mp4`, 4K) → 1080p copies in `public/Thynk-Lab-Videos/` → synced into `public/Thynk-Lab-Videos/`

### Build & Deploy
Run the existing sync, build, and FTP deploy script:
```bash
bash /Users/doug/Business/ThYnk/ThynkSite/sync-and-deploy.sh
```
Or build locally:
```bash
cd /Users/doug/Business/ThYnk/ThynkSite
npm run dev       # local preview on http://localhost:3000
npm run build     # generates static export in out/
```
