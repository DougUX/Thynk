import { getProject } from '../../../data/projects';
import { pageMeta } from '../../../lib/seo';

const project = getProject('route-bleue')!;

export const metadata = pageMeta({
  title: `${project.name} — THYNK`,
  description: project.tagline,
  path: '/work/route-bleue/',
  image: project.image,
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
