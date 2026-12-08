import fs from 'fs';
import path from 'path';

import MyProcess from '../../../components/lab/process/MyProcess';
import BackButton from '../../../components/BackButton';
import { pageMeta } from '../../../lib/seo';

export const metadata = pageMeta({
  title: 'Our Process — THYNK Lab',
  description:
    'From a story to a launch: one product followed end to end, through story, bottle, box, concept, brand library, website, exhibition, retail, campaign and launch.',
  path: '/lab/my-process/',
});

export default function MyProcessPage() {
  // Drop a concept film at public/assets/lab/process/concept.mp4 and
  // chapter 04 plays it instead of the still.
  const videoFile = path.join(process.cwd(), 'public', 'assets', 'lab', 'process', 'concept.mp4');
  const conceptVideo = fs.existsSync(videoFile) ? '/assets/lab/process/concept.mp4' : null;

  return (
    <main className="bg-black min-h-screen">
      <BackButton href="/lab" />
      <MyProcess conceptVideo={conceptVideo} />
    </main>
  );
}
