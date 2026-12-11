import { notFound } from 'next/navigation';
import { getProject, getNextProject, projects } from '../../../data/projects';

import BackButton from '../../../components/BackButton';
import ProjectHero from '../../../components/work/ProjectHero';
import ProjectHeroImage from '../../../components/work/ProjectHeroImage';
import ProjectIntro from '../../../components/work/ProjectIntro';
import TwoImageGrid from '../../../components/work/TwoImageGrid';
import LargeStatement from '../../../components/work/LargeStatement';
import FullWidthMedia from '../../../components/work/FullWidthMedia';
import ProjectOutcome from '../../../components/work/ProjectOutcome';
import ProjectInformation from '../../../components/work/ProjectInformation';
import ProjectQuote from '../../../components/work/ProjectQuote';
import SeeMoreProjects from '../../../components/work/SeeMoreProjects';
import NextProject from '../../../components/work/NextProject';
import ScentNotes from '../../../components/work/ScentNotes';
import { getScent } from '../../../data/scents';
import { pageMeta } from '../../../lib/seo';

export async function generateStaticParams() {
  // Exclude slugs that have their own custom page at /work/[slug]/page.tsx
  const CUSTOM_PAGES = ['velvora', 'valoire', 'route-bleue', 'orbits'];
  return projects.filter((p) => !CUSTOM_PAGES.includes(p.slug)).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const project = getProject(params.slug);
  if (!project) return {};
  return pageMeta({
    title: `${project.name} — THYNK`,
    description: project.tagline,
    path: `/work/${project.slug}/`,
    image: project.image,
  });
}

export default function ProjectPage({ params }: { params: { slug: string } }) {
  const project = getProject(params.slug);
  if (!project) notFound();

  const nextProject = getNextProject(params.slug);
  const scent = getScent(params.slug);

  // Build "see more" list: the next 2 projects with imagery after this one
  // (wrapping round), skipping the one already shown as "Next Project".
  const idx = projects.findIndex((p) => p.slug === params.slug);
  const seeMore = [...projects.slice(idx + 1), ...projects.slice(0, idx)]
    .filter((p) => p.image && p.slug !== nextProject?.slug)
    .slice(0, 2)
    .map((p) => ({
      slug: p.slug,
      name: p.name,
      disciplines: p.disciplines,
      label: `${p.name} — project overview visual`,
      image: p.image,
    }));

  return (
    <main className="bg-black min-h-screen" data-scent={scent?.color}>
      <BackButton href="/work" />
      {/* 1. Hero typography */}
      <ProjectHero
        name={project.name}
        tagline={project.tagline}
        disciplines={project.disciplines}
        year={project.year}
      />

      {/* 2. Hero image with subtle scroll parallax */}
      <ProjectHeroImage
        label={`${project.name} — hero visual`}
        src={project.heroPoster || project.image}
        video={project.heroVideo}
        height="85vh"
      />

      {/* 3. Design direction intro */}
      <ProjectIntro
        directionTitle={project.directionTitle}
        directionCopy={project.directionCopy}
      />

      {/* 4. Dual view comparison (shown when project has paired photography) */}
      {project.featureImages ? (
        <FullWidthMedia
          label={`${project.name} — interface study`}
          src={project.featureImages[0]}
          video={project.featureVideos?.[0]}
          height="82vh"
        />
      ) : project.image && project.secondaryImage && (
        <TwoImageGrid
          labelA={`${project.name} — primary study`}
          labelB={`${project.name} — ${project.hoverLabel || 'detail view'}`}
          srcA={project.image}
          srcB={project.secondaryImage}
        />
      )}

      {/* 4b. The scent, as we imagined it: notes that play as you scroll */}
      {scent && <ScentNotes scent={scent} name={project.name} />}

      {/* 5. Large editorial statement */}
      <LargeStatement text={project.largeStatement} />

      {/* 6. Full-width studio showcase */}
      {project.image && (
        <FullWidthMedia
          label={`${project.name} — studio study`}
          src={project.featureImages?.[1] || project.secondaryImage || project.image}
          video={project.featureVideos?.[1]}
          height="82vh"
        />
      )}

      {/* 7. Project outcome statement */}
      <ProjectOutcome outcome={project.outcome} />

      {/* 8. Project information grid */}
      <ProjectInformation
        name={project.name}
        year={project.year}
        disciplines={project.disciplines}
        services={project.services}
        industry={project.industry}
        liveUrl={project.liveUrl}
      />

      {/* 9. Quote (if exists) */}
      {project.quote && <ProjectQuote quote={project.quote} />}

      {/* 10. See more projects */}
      <SeeMoreProjects projects={seeMore} />

      {/* 11. Next project full-width banner */}
      {nextProject && (
        <NextProject
          slug={nextProject.slug}
          name={nextProject.name}
          label={`${nextProject.name} — next project preview`}
          image={nextProject.image}
        />
      )}
    </main>
  );
}
