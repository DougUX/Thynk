import { pageMeta } from '../../lib/seo';

export const metadata = pageMeta({
  title: 'Contact — THYNK',
  description:
    'Start a project with THYNK. Product design, luxury packaging, digital, brand and AI work. Based in London, working globally.',
  path: '/contact/',
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
