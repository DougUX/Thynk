import { projects } from '../../data/projects';
import WorkGrid from '../../components/work/WorkGrid';

export const metadata = {
  title: 'Work — THYNK',
  description: 'Selected projects across physical product, digital, brand and emerging technology.',
};

export default function WorkPage() {
  return (
    <main className="bg-black min-h-screen">
      <WorkGrid projects={projects} />
    </main>
  );
}
