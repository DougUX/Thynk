// @ts-nocheck
'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { WIPE_HIDDEN, WIPE_SHOWN, REVEAL_EASE } from '../scrollReveal';
import Link from 'next/link';
import type { Project } from '../../data/projects';

const EASE = [0.16, 1, 0.3, 1];

const FILTERS = [
  { id: 'all', label: 'All Work' },
  { id: 'physical', label: 'Fragrance & Objects' },
  { id: 'packaging', label: 'Packaging' },
  { id: 'other', label: 'Digital & Brand' },
];

/* ─── Full-screen Lightbox for inspecting high-res bottle photography ────── */

function ProductLightbox({ project, projects, onClose, onSelect }) {
  const [showSecondary, setShowSecondary] = useState(false);

  useEffect(() => {
    setShowSecondary(false);
  }, [project?.slug]);

  useEffect(() => {
    if (!project) return;
    const visualProjects = projects.filter((p) => p.image);
    const idx = visualProjects.findIndex((p) => p.slug === project.slug);

    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && visualProjects.length > 1) {
        onSelect(visualProjects[(idx + 1) % visualProjects.length]);
      }
      if (e.key === 'ArrowLeft' && visualProjects.length > 1) {
        onSelect(visualProjects[(idx - 1 + visualProjects.length) % visualProjects.length]);
      }
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [project, projects, onClose, onSelect]);

  const visualProjects = projects.filter((p) => p.image);
  const currentIdx = project ? visualProjects.findIndex((p) => p.slug === project.slug) : -1;

  const goPrev = (e) => {
    e.stopPropagation();
    if (visualProjects.length < 2) return;
    onSelect(visualProjects[(currentIdx - 1 + visualProjects.length) % visualProjects.length]);
  };

  const goNext = (e) => {
    e.stopPropagation();
    if (visualProjects.length < 2) return;
    onSelect(visualProjects[(currentIdx + 1) % visualProjects.length]);
  };

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`${project.name} gallery`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3, ease: EASE }}
          onClick={onClose}
          className="fixed inset-0 z-[150] bg-black/95 backdrop-blur-xl flex flex-col justify-between p-5 sm:p-8 md:p-12"
        >
          {/* Top bar */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex items-center justify-between gap-4"
          >
            <div>
              <p className="font-futura text-[10px] tracking-[0.3em] uppercase text-thynkGreen">
                {project.industry}{project.language ? ` · ${project.language}` : ''} · {project.year}
              </p>
              <h3 className="font-futura text-xl sm:text-2xl font-bold tracking-tight uppercase text-white mt-1">
                {project.name}
              </h3>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href={project.externalUrl || `/work/${project.slug}`}
                onClick={onClose}
                className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-thynkGreen/60 text-thynkGreen hover:bg-thynkGreen hover:text-black font-futura text-[10px] tracking-[0.25em] uppercase transition-all duration-300"
              >
                <span>Open Case Study</span>
                <span>→</span>
              </Link>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close preview"
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white text-lg transition-colors"
              >
                ×
              </button>
            </div>
          </div>

          {/* Center image stage */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex-1 flex items-center justify-center my-6 min-h-0"
          >
            {visualProjects.length > 1 && (
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous project"
                className="absolute left-0 sm:left-2 z-10 w-11 h-11 rounded-full bg-black/60 hover:bg-white/15 border border-white/15 text-white flex items-center justify-center transition-colors"
              >
                ←
              </button>
            )}

            <motion.img
              key={`${project.slug}-${showSecondary ? 'b' : 'a'}`}
              src={showSecondary && project.secondaryImage ? project.secondaryImage : project.image}
              alt={project.name}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35, ease: EASE }}
              className="max-h-[68vh] max-w-[84vw] object-contain border border-white/10 shadow-2xl"
            />

            {visualProjects.length > 1 && (
              <button
                type="button"
                onClick={goNext}
                aria-label="Next project"
                className="absolute right-0 sm:right-2 z-10 w-11 h-11 rounded-full bg-black/60 hover:bg-white/15 border border-white/15 text-white flex items-center justify-center transition-colors"
              >
                →
              </button>
            )}
          </div>

          {/* Bottom bar: caption + closed/open toggle */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-white/10 pt-5"
          >
            <p className="text-white/60 text-xs sm:text-sm max-w-2xl leading-relaxed">
              {project.tagline}
            </p>

            {project.secondaryImage && (
              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => setShowSecondary(false)}
                  className={`px-4 py-2 rounded-full font-futura text-[10px] tracking-[0.25em] uppercase border transition-all ${
                    !showSecondary
                      ? 'border-thynkGreen bg-thynkGreen/15 text-thynkGreen'
                      : 'border-white/15 text-white/60 hover:text-white'
                  }`}
                >
                  Primary View
                </button>
                <button
                  type="button"
                  onClick={() => setShowSecondary(true)}
                  className={`px-4 py-2 rounded-full font-futura text-[10px] tracking-[0.25em] uppercase border transition-all ${
                    showSecondary
                      ? 'border-thynkGreen bg-thynkGreen/15 text-thynkGreen'
                      : 'border-white/15 text-white/60 hover:text-white'
                  }`}
                >
                  {project.hoverLabel || 'Alternate View'}
                </button>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ─── Editorial Product Card (dual-image / video hover reveal + zoom) ───── */

function ProjectCard({ project, index, onQuickView }) {
  const [hovered, setHovered] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const vidRef = useRef(null);

  const isLandscape = project.orientation === 'landscape';
  const colSpanClass = isLandscape ? 'md:col-span-2 lg:col-span-2' : 'md:col-span-1 lg:col-span-1';
  const aspectClass = isLandscape ? 'aspect-[16/10]' : 'aspect-[4/5]';

  const handleEnter = () => {
    setHovered(true);
    const v = vidRef.current;
    if (v) {
      v.play().then(() => setVideoReady(true)).catch(() => {});
    }
  };

  const handleLeave = () => {
    setHovered(false);
    const v = vidRef.current;
    if (v) {
      v.pause();
    }
  };

  const num = String(index + 1).padStart(2, '0');
  const reduceMotion = useReducedMotion();

  return (
    <motion.article
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.75, ease: EASE }}
      className={`group flex flex-col ${colSpanClass}`}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
    >
      {/* Visual Frame — wipes open from the bottom as it scrolls in */}
      <motion.div
        className={`relative w-full ${aspectClass} overflow-hidden bg-[#08080a] border border-white/10 group-hover:border-white/25 transition-colors duration-500`}
        initial={{ clipPath: WIPE_HIDDEN }}
        whileInView={{ clipPath: WIPE_SHOWN }}
        viewport={{ once: true, margin: '0px 0px -12% 0px' }}
        transition={reduceMotion ? { duration: 0 } : { duration: 0.9, ease: REVEAL_EASE }}
      >
        <Link
          href={project.externalUrl || `/work/${project.slug}`}
          target={project.externalUrl ? '_blank' : undefined}
          rel={project.externalUrl ? 'noopener noreferrer' : undefined}
          data-cursor="view"
          className="block w-full h-full relative"
        >
          {/* Primary Image — NEVER disappears unless secondary media is active */}
          {project.image && (
            <img
              src={project.image}
              alt={project.name}
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.035]"
            />
          )}

          {/* Secondary Paired Image (e.g., Gold Edition / Hinged Cap Open / Cap Lifted) */}
          {project.secondaryImage && (
            <img
              src={project.secondaryImage}
              alt={`${project.name} — ${project.hoverLabel || 'alternate view'}`}
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover object-center transition-all duration-700 ease-out"
              style={{
                opacity: hovered ? 1 : 0,
                transform: hovered ? 'scale(1.035)' : 'scale(1)',
              }}
            />
          )}

          {/* Hover Video Preview (for VELVORA / VALOIRE) */}
          {project.video && (
            <video
              ref={vidRef}
              src={project.video}
              muted
              loop
              playsInline
              preload="metadata"
              className="absolute inset-0 w-full h-full object-cover transition-opacity duration-500"
              style={{ opacity: hovered && videoReady ? 1 : 0 }}
            />
          )}

          {/* Subtle bottom vignette for crisp badge readability */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(to top, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0.08) 38%, transparent 100%)',
            }}
          />

          {/* Top-left micro-badge for dual-view or film projects */}
          {(project.secondaryImage || project.video) && (
            <span
              className={`absolute top-4 left-4 px-3 py-1.5 rounded-full backdrop-blur-md border font-futura text-[10px] tracking-[0.25em] uppercase transition-all duration-300 ${
                hovered
                  ? 'bg-black/75 border-thynkGreen/70 text-thynkGreen'
                  : 'bg-black/50 border-white/15 text-white/75'
              }`}
            >
              {project.video
                ? hovered
                  ? 'PLAYING FILM'
                  : 'FILM'
                : hovered
                ? project.hoverLabel || 'ALTERNATE VIEW'
                : (
                  <>
                    2 VIEWS<span className="[@media(hover:none)]:hidden"> · HOVER</span>
                  </>
                )}
            </span>
          )}

          {/* Bottom-left View Case Pill */}
          <div className="absolute bottom-4 left-4 flex items-center gap-2 px-4 py-2 rounded-full bg-black/55 backdrop-blur-md border border-white/15 text-white font-futura text-[10px] tracking-[0.25em] uppercase transition-all duration-300 group-hover:border-thynkGreen/65 group-hover:text-thynkGreen">
            <span>View Case</span>
            <span className="transition-transform duration-300 group-hover:translate-x-0.5">→</span>
          </div>
        </Link>

        {/* Top-right Quick-Zoom Lightbox Button */}
        {project.image && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onQuickView(project);
            }}
            aria-label={`Inspect ${project.name} full screen`}
            title="Inspect full screen"
            className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-black/55 hover:bg-black/85 backdrop-blur-md border border-white/15 hover:border-thynkGreen/70 text-white/80 hover:text-thynkGreen flex items-center justify-center text-xs transition-all duration-300"
          >
            ⤢
          </button>
        )}
      </motion.div>

      {/* Metadata Strip Below Frame */}
      <div className="mt-4 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-baseline gap-3">
            <span className="font-futura text-[10px] tracking-[0.25em] text-white/50">{num}</span>
            <Link
              href={project.externalUrl || `/work/${project.slug}`}
              className="font-futura font-bold text-base sm:text-lg tracking-[0.08em] uppercase text-white group-hover:text-thynkGreen transition-colors duration-300 truncate"
            >
              {project.name}
            </Link>
          </div>
          <p className="mt-1 pl-7 font-futura text-[11px] tracking-[0.25em] uppercase text-white/45 truncate">
            {project.subtitle || project.disciplines.slice(0, 2).join(' · ')}
          </p>
        </div>

        <div className="flex items-center gap-3 flex-shrink-0 pt-0.5">
          {project.language && (
            <span className="font-futura text-[10px] tracking-[0.25em] uppercase text-white/60 border border-white/20 px-2 py-0.5">
              {project.language}
            </span>
          )}
          <span className="font-futura text-[11px] tracking-[0.25em] text-white/50">
            {project.year}
          </span>
        </div>
      </div>
    </motion.article>
  );
}

/* ─── Calm Editorial Index View (LIST mode — natural scroll + hover preview) ─ */

function IndexListView({ projects, onQuickView }) {
  const [hoveredProject, setHoveredProject] = useState(
    projects.find((p) => p.image) || projects[0] || null
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
      <div className="lg:col-span-7 border-t border-white/10">
        {projects.map((p, i) => {
          const isActive = hoveredProject?.slug === p.slug;
          return (
            <Link
              key={p.slug}
              href={p.externalUrl || `/work/${p.slug}`}
              onMouseEnter={() => setHoveredProject(p)}
              className="group flex items-center justify-between gap-6 py-6 border-b border-white/10 hover:border-thynkGreen/50 transition-colors duration-300"
            >
              <div className="flex items-baseline gap-5 min-w-0">
                <span className="font-futura text-[11px] tracking-[0.25em] text-white/50">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0">
                  <h3
                    className={`font-futura font-bold text-xl sm:text-2xl tracking-tight uppercase transition-colors duration-300 ${
                      isActive ? 'text-thynkGreen' : 'text-white group-hover:text-thynkGreen'
                    }`}
                  >
                    {p.name}
                  </h3>
                  <p className="font-futura text-[11px] tracking-[0.2em] uppercase text-white/40 mt-1 truncate">
                    {p.subtitle || p.disciplines.slice(0, 2).join(' · ')}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-6 flex-shrink-0">
                {p.language && (
                  <span className="hidden sm:inline font-futura text-[10px] tracking-[0.25em] uppercase text-white/60 border border-white/20 px-2 py-0.5">
                    {p.language}
                  </span>
                )}
                <span className="hidden sm:inline font-futura text-[11px] tracking-[0.25em] text-white/50">
                  {p.year}
                </span>
                <span className="text-white/45 group-hover:text-thynkGreen group-hover:translate-x-1 transition-all duration-300">
                  →
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Sticky Preview Panel on Desktop */}
      <div className="hidden lg:block lg:col-span-5 sticky top-32">
        <AnimatePresence mode="wait">
          {hoveredProject && (
            <motion.div
              key={hoveredProject.slug}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: EASE }}
              className="border border-white/10 bg-[#08080a] overflow-hidden"
            >
              <div className="relative aspect-[4/5] w-full bg-[#060608] overflow-hidden">
                {hoveredProject.image ? (
                  <img
                    src={hoveredProject.image}
                    alt={hoveredProject.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-10 text-center">
                    <span className="font-futura text-[10px] tracking-[0.3em] uppercase text-thynkGreen/70 mb-3">
                      {hoveredProject.industry}
                    </span>
                    <span className="font-futura font-bold text-3xl tracking-tight uppercase text-white/90">
                      {hoveredProject.name}
                    </span>
                  </div>
                )}

                {hoveredProject.image && (
                  <button
                    type="button"
                    onClick={() => onQuickView(hoveredProject)}
                    className="absolute top-4 right-4 px-3.5 py-1.5 rounded-full bg-black/65 backdrop-blur-md border border-white/15 hover:border-thynkGreen text-white hover:text-thynkGreen font-futura text-[10px] tracking-[0.2em] uppercase transition-colors"
                  >
                    Inspect ⤢
                  </button>
                )}
              </div>

              <div className="p-6">
                <p className="text-white/60 text-xs leading-relaxed">{hoveredProject.tagline}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ─── Main WorkGrid Component ───────────────────────────────────────────── */

export default function WorkGrid({ projects }: { projects: Project[] }) {
  const [activeFilter, setActiveFilter] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [lightboxProject, setLightboxProject] = useState<Project | null>(null);

  const filtered = useMemo(() => {
    if (activeFilter === 'all') return projects;
    if (activeFilter === 'physical') return projects.filter((p) => p.type === 'physical');
    if (activeFilter === 'packaging')
      return projects.filter(
        (p) => p.type === 'packaging' || p.disciplines.some((d) => d.includes('PACKAGING'))
      );
    return projects.filter((p) => ['digital', 'brand', 'ai', 'experience'].includes(p.type));
  }, [projects, activeFilter]);

  const visualProjects = useMemo(() => filtered.filter((p) => p.image || p.video), [filtered]);
  const archiveProjects = useMemo(() => filtered.filter((p) => !p.image && !p.video), [filtered]);

  return (
    <div className="bg-black text-white min-h-screen">
      {/* Lightbox modal */}
      <ProductLightbox
        project={lightboxProject}
        projects={projects}
        onClose={() => setLightboxProject(null)}
        onSelect={(p) => setLightboxProject(p)}
      />

      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 md:px-14 pt-32 md:pt-40 pb-28">
        {/* ── Header ── */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-10 pb-12 border-b border-white/10">
          <div>
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: EASE }}
              className="flex items-center gap-2.5 font-futura text-[11px] tracking-[0.3em] uppercase text-white/45 mb-5"
            >
              <span className="w-1.5 h-1.5 bg-thynkRed" />
              <span>Selected Portfolio · {String(filtered.length).padStart(2, '0')} Projects</span>
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.08, ease: EASE }}
              className="font-futura font-bold text-5xl sm:text-6xl md:text-8xl tracking-tight uppercase leading-[0.9] text-white"
            >
              WORK<span className="text-thynkRed">.</span>
            </motion.h1>
          </div>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.16, ease: EASE }}
            className="text-white/50 text-sm md:text-base max-w-md leading-relaxed"
          >
            Sculptural fragrance flacons, haute-parfumerie packaging, industrial concepts, and
            digital platforms crafted with material precision.
          </motion.p>
        </div>

        {/* ── Filter Bar + View Switcher ── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 py-8 mb-8">
          <div className="flex items-center gap-2 flex-wrap">
            {FILTERS.map((f) => {
              const active = activeFilter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setActiveFilter(f.id)}
                  className={`px-4 py-2 rounded-full font-futura text-[10px] tracking-[0.25em] uppercase border transition-all duration-300 ${
                    active
                      ? 'border-thynkGreen bg-thynkGreen/15 text-thynkGreen'
                      : 'border-white/15 text-white/55 hover:border-white/35 hover:text-white'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            {(['grid', 'list'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setViewMode(m)}
                className={`px-4 py-2 rounded-full font-futura text-[10px] tracking-[0.25em] uppercase border transition-all duration-300 ${
                  viewMode === m
                    ? 'border-white/40 bg-white/10 text-white'
                    : 'border-white/10 text-white/40 hover:text-white/80'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {/* ── Main Content ── */}
        {viewMode === 'list' ? (
          <IndexListView projects={filtered} onQuickView={setLightboxProject} />
        ) : (
          <>
            {/* Photography & Film Showcase Grid */}
            {visualProjects.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-16 items-start">
                {visualProjects.map((project, idx) => (
                  <ProjectCard
                    key={project.slug}
                    project={project}
                    index={idx}
                    onQuickView={setLightboxProject}
                  />
                ))}
              </div>
            )}

            {/* Studio Case Studies (non-photo digital / brand archive — clean editorial rows, zero grey placeholder boxes) */}
            {archiveProjects.length > 0 && (
              <div className={visualProjects.length > 0 ? 'mt-28 pt-16 border-t border-white/10' : ''}>
                <div className="flex items-baseline justify-between gap-4 mb-10">
                  <p className="flex items-center gap-2.5 font-futura text-[11px] tracking-[0.3em] uppercase text-white/45">
                    <span className="w-1.5 h-1.5 rounded-full bg-white/60" />
                    <span>Digital, Brand & AI Archive</span>
                  </p>
                  <span className="shrink-0 font-futura text-[11px] tracking-[0.25em] text-white/50">
                    {String(archiveProjects.length).padStart(2, '0')} CASES
                  </span>
                </div>

                <div className="border-t border-white/10">
                  {archiveProjects.map((p, idx) => (
                    <Link
                      key={p.slug}
                      href={p.externalUrl || `/work/${p.slug}`}
                      className="group flex flex-col md:flex-row md:items-center justify-between gap-4 py-7 border-b border-white/10 hover:border-thynkGreen/50 transition-colors duration-300"
                    >
                      <div className="flex items-baseline gap-5">
                        <span className="font-futura text-[11px] tracking-[0.25em] text-white/50">
                          {String(visualProjects.length + idx + 1).padStart(2, '0')}
                        </span>
                        <div>
                          <h3 className="font-futura font-bold text-xl sm:text-2xl tracking-wide uppercase text-white group-hover:text-thynkGreen transition-colors duration-300">
                            {p.name}
                          </h3>
                          <p className="text-white/45 text-xs sm:text-sm mt-1 max-w-xl">
                            {p.tagline}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-6 pl-10 md:pl-0 flex-shrink-0">
                        <span className="font-futura text-[10px] tracking-[0.25em] uppercase text-white/40">
                          {p.industry}
                        </span>
                        <span className="font-futura text-[11px] tracking-[0.25em] text-white/50">
                          {p.year}
                        </span>
                        <span className="text-white/40 group-hover:text-thynkGreen group-hover:translate-x-1 transition-all duration-300">
                          →
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {/* ── Bottom CTA ── */}
        <div className="mt-28 pt-14 border-t border-white/10 flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div>
            <p className="font-futura text-[10px] tracking-[0.3em] uppercase text-thynkGreen mb-3">
              Bespoke Commissions
            </p>
            <h2 className="font-futura text-3xl sm:text-4xl md:text-5xl tracking-tight text-white max-w-xl">
              Commission a signature bottle, brand, or product.
            </h2>
          </div>

          <Link
            href="/contact"
            className="inline-flex items-center gap-3 self-start md:self-end px-7 py-3.5 rounded-full border border-thynkGreen text-thynkGreen hover:bg-thynkGreen hover:text-black font-futura text-xs tracking-[0.25em] uppercase transition-all duration-300"
          >
            <span>Start a Project</span>
            <span>→</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
