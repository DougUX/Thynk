import fs from 'fs';
import path from 'path';

import LabHero from '../../components/lab/LabHero';
import LabProcessEntry from '../../components/lab/LabProcessEntry';
import LabSketchIntro from '../../components/lab/LabSketchIntro';
import LabLineToForm, { type LineToFormStep } from '../../components/lab/LabLineToForm';
import LabLargeSketch from '../../components/lab/LabLargeSketch';
import LabSketchbook from '../../components/lab/LabSketchbook';
import LabWorkInProgress from '../../components/lab/LabWorkInProgress';
import LabSketchWall from '../../components/lab/LabSketchWall';
import LabSomeIdeas from '../../components/lab/LabSomeIdeas';
import LabScentBuilder from '../../components/lab/LabScentBuilder';
import LabSketchToProduct from '../../components/lab/LabSketchToProduct';
import LabNoBrief from '../../components/lab/LabNoBrief';
import LabFinalImage from '../../components/lab/LabFinalImage';
import LabClosing from '../../components/lab/LabClosing';
import BackButton from '../../components/BackButton';
import { pageMeta } from '../../lib/seo';

export const metadata = pageMeta({
  title: 'Lab — THYNK',
  description:
    'Where ideas begin. A space for sketches, experiments and ideas in progress.',
  path: '/lab/',
});

interface LabImage {
  file: string;
  src: string;
  label: string;
}

const IMAGE_EXT = /\.(jpe?g|png|webp|avif|gif)$/i;

function formatLabel(filename: string, index: number): string {
  const base = filename
    .replace(/\.[^.]+$/, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!base || /^\d+$/.test(base) || /^img\s*\d+$/i.test(base) || /^exec\s/i.test(base)) {
    return `Lab Study / ${String(index + 1).padStart(3, '0')}`;
  }
  return base;
}

function readImagesFromDir(dirPath: string, urlPrefix: string): LabImage[] {
  if (!fs.existsSync(dirPath)) return [];
  const files = fs
    .readdirSync(dirPath)
    .filter((f) => !f.startsWith('.') && IMAGE_EXT.test(f))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));

  return files.map((file, idx) => ({
    file,
    src: `${urlPrefix}/${encodeURIComponent(file)}`,
    label: formatLabel(file, idx),
  }));
}

const STEP_SPECS: Array<{
  step: string;
  title: string;
  description: string;
  patterns: RegExp[];
}> = [
  {
    step: '01',
    title: 'Rough Pencil Sketch',
    description:
      'Loose graphite lines establish the broad silhouette and rounded shoulders.',
    patterns: [
      /^0?1[-_.\s]/i,
      /rough.*pencil.*sketch/i,
      /rough.*pencil/i,
      /step[-_ ]?0?1/i,
      /pencil.*concept/i,
    ],
  },
  {
    step: '02',
    title: 'Developed Product Drawing',
    description:
      'Shaded elevations define the shoulder band, thick base and knurled cap.',
    patterns: [
      /^0?2[-_.\s]/i,
      /developed.*product.*drawing/i,
      /developed.*drawing/i,
      /developed.*sketch/i,
      /step[-_ ]?0?2/i,
    ],
  },
  {
    step: '03',
    title: 'CAD Model',
    description:
      'A teal wireframe traces the curves of the digitally modelled bottle.',
    patterns: [
      /^0?3[-_.\s]/i,
      /cad[-_ ]?model/i,
      /\bcad\b/i,
      /wireframe/i,
      /step[-_ ]?0?3/i,
    ],
  },
  {
    step: '04',
    title: 'Finished Product Render',
    description:
      'Amber fragrance, thick clear glass and brushed silver show the intended finish.',
    patterns: [
      /^0?4[-_.\s]/i,
      /finished.*product.*render/i,
      /finished.*render/i,
      /product.*render/i,
      /step[-_ ]?0?4/i,
    ],
  },
  {
    step: '05',
    title: '3D Print Output',
    description:
      'A visualisation of the charcoal prototype on the build plate, with visible layer lines and a separate cap.',
    patterns: [
      /^0?5[-_.\s]/i,
      /3d[-_ ]?print/i,
      /print[-_ ]?output/i,
      /prototype/i,
      /build[-_ ]?plate/i,
      /step[-_ ]?0?5/i,
    ],
  },
  {
    step: '06',
    title: 'Design Process Overview',
    description:
      'A single board brings together the sketches, CAD model, prototype and finish studies.',
    patterns: [
      /^0?6[-_.\s]/i,
      /design.*process.*overview/i,
      /process.*overview/i,
      /design.*process/i,
      /overview/i,
      /step[-_ ]?0?6/i,
    ],
  },
  {
    step: '07',
    title: 'Alternative Form Study',
    description:
      'An early crescent-bottle sketch explores how two curved volumes fit together.',
    patterns: [
      /^0?7[-_.\s]/i,
      /alternative.*form.*study/i,
      /alternative.*form/i,
      /crescent/i,
      /step[-_ ]?0?7/i,
    ],
  },
];

function buildLineToFormSteps(
  dedicatedImages: LabImage[],
  galleryImages: LabImage[]
): LineToFormStep[] {
  const used = new Set<string>();

  // Helper: find best match across pool
  const findMatch = (pool: LabImage[], patterns: RegExp[]) => {
    for (const rx of patterns) {
      const hit = pool.find((img) => !used.has(img.src) && (rx.test(img.file) || rx.test(img.label)));
      if (hit) return hit;
    }
    return null;
  };

  return STEP_SPECS.map((spec, idx) => {
    // Priority 1: keyword/number match in dedicated line-to-form subfolder
    let match = findMatch(dedicatedImages, spec.patterns);
    // Priority 2: positional slot in dedicated line-to-form subfolder (sorted 01..07)
    if (!match && dedicatedImages[idx] && !used.has(dedicatedImages[idx].src)) {
      match = dedicatedImages[idx];
    }
    // Priority 3: keyword/number match in main gallery
    if (!match) {
      match = findMatch(galleryImages, spec.patterns);
    }

    if (match) used.add(match.src);

    return {
      step: spec.step,
      title: spec.title,
      description: spec.description,
      src: match?.src || null,
    };
  });
}

export default function LabPage() {
  const labRoot = path.join(process.cwd(), 'public', 'assets', 'lab');
  const galleryImages = readImagesFromDir(path.join(labRoot, 'gallery'), '/assets/lab/gallery');
  const dedicatedLineToForm = readImagesFromDir(
    path.join(labRoot, 'line-to-form'),
    '/assets/lab/line-to-form'
  );
  const rootImages = readImagesFromDir(labRoot, '/assets/lab');

  const combinedPool = [...dedicatedLineToForm, ...galleryImages, ...rootImages];
  const lineToFormSteps = buildLineToFormSteps(dedicatedLineToForm, [
    ...galleryImages,
    ...rootImages,
  ]);

  // All unique images for the full Lab Archive wall
  const seen = new Set<string>();
  const allImages: LabImage[] = [];
  for (const img of combinedPool) {
    if (!seen.has(img.src)) {
      seen.add(img.src);
      allImages.push(img);
    }
  }

  // A negative index means "no fallback": the caller chains its own.
  const pick = (i: number): LabImage | null =>
    i >= 0 && allImages.length > 0 ? allImages[i % allImages.length] : null;
  const pickBy = (rx: RegExp, fallbackIdx: number): LabImage | null =>
    allImages.find((img) => rx.test(img.file) || rx.test(img.label)) || pick(fallbackIdx);

  const introImage = pickBy(/pencil-on-paper|pencil-product-sketch/i, 0);
  const largeImage = pickBy(/form-study-001|the-form/i, 1);

  const sketchbookImages = [
    pickBy(/bottle-studies/i, 2),
    pickBy(/packaging-studies/i, 3),
    pickBy(/product-studies/i, 4),
    pickBy(/digital-studies/i, 5),
    pickBy(/experiments-ribbon|experiments-five-forms/i, 6),
  ].filter(Boolean) as LabImage[];

  const pairLeft = pickBy(/pebble-bottle-sketch/i, -1) || pickBy(/pencil-product-sketch|bottle-sketch|the-line/i, 7);
  const pairRight = pickBy(/pebble-bottle-render/i, -1) || pickBy(/finished-product-render|physical-to-digital|the-form/i, 8);
  // Not the intro's pencil-on-paper shot again.
  const finalImage =
    pickBy(/refined-concept-drawing/i, -1) || pickBy(/pencil-on-paper-hero/i, allImages.length - 1);

  // The archive wall only shows what the sections above have not already
  // shown, so no photo appears twice on the page.
  const shownAbove = new Set(
    [
      introImage,
      ...lineToFormSteps.map((s) => (s.src ? { src: s.src } : null)),
      largeImage,
      ...sketchbookImages,
      pairLeft,
      pairRight,
      finalImage,
    ]
      .filter(Boolean)
      .map((img: any) => img.src)
  );
  const wallImages = allImages.filter((img) => !shownAbove.has(img.src));

  return (
    <main className="bg-black min-h-screen">
      <BackButton />
      <LabHero />
      <LabProcessEntry />
      <LabSketchIntro image={introImage} />
      <LabLineToForm steps={lineToFormSteps} />
      <LabLargeSketch image={largeImage} />
      <LabSketchbook images={sketchbookImages} />
      <LabWorkInProgress />
      <LabSketchWall images={wallImages} />
      <LabSomeIdeas />
      <LabSketchToProduct leftImage={pairLeft} rightImage={pairRight} />
      <LabScentBuilder />
      <LabNoBrief />
      <LabFinalImage image={finalImage} />
      <LabClosing />
    </main>
  );
}
