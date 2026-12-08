import { projects } from '../../data/projects';
import WorkGrid from '../../components/work/WorkGrid';
import { pageMeta } from '../../lib/seo';

export const metadata = pageMeta({
  title: 'Work — THYNK',
  description:
    'Selected projects across physical product, digital, brand and emerging technology.',
  path: '/work/',
});

export default function WorkPage() {
  return (
    <main className="bg-black min-h-screen">
      <WorkGrid projects={projects} />
    </main>
  );
}
