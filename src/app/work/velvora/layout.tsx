import { getProject } from '../../../data/projects';
import { pageMeta } from '../../../lib/seo';

const project = getProject('velvora')!;

export const metadata = pageMeta({
  title: `${project.name} — THYNK`,
  description: project.tagline,
  path: '/work/velvora/',
  image: project.image,
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
