import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, ChevronLeft, ChevronRight, Download, Printer, X } from 'lucide-react';
import {
  DESIGN_FILTERS,
  DESIGN_PROJECTS,
  EXPERIENCE_TIMELINE,
  PROFILE,
  type DesignCategory,
  type DesignProject,
} from '../content/portfolio';
import { MonogramLogo } from './MonogramLogo';
import { Reveal } from './MotionPrimitives';

export function PortfolioSection() {
  const [activeFilter, setActiveFilter] = useState<DesignCategory>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const prefersReduced = useReducedMotion();

  const visibleProjects = useMemo(() => {
    if (activeFilter === 'all') return DESIGN_PROJECTS;
    return DESIGN_PROJECTS.filter((project) => project.category === activeFilter);
  }, [activeFilter]);

  const selectedIndex = useMemo(
    () => visibleProjects.findIndex((p) => p.id === selectedId),
    [visibleProjects, selectedId]
  );

  const selectedProject: DesignProject | null =
    selectedIndex >= 0 ? visibleProjects[selectedIndex] : null;

  useEffect(() => {
    if (!selectedProject) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedId(null);
      } else if (e.key === 'ArrowRight' && visibleProjects.length > 1) {
        const next = visibleProjects[(selectedIndex + 1) % visibleProjects.length];
        setSelectedId(next.id);
      } else if (e.key === 'ArrowLeft' && visibleProjects.length > 1) {
        const prev =
          visibleProjects[(selectedIndex - 1 + visibleProjects.length) % visibleProjects.length];
        setSelectedId(prev.id);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedProject, selectedIndex, visibleProjects]);

  const activeFilterLabel =
    DESIGN_FILTERS.find((f) => f.id === activeFilter)?.label ?? 'Selected Work';

  const handlePrev = () => {
    if (visibleProjects.length < 2) return;
    const prev =
      visibleProjects[(selectedIndex - 1 + visibleProjects.length) % visibleProjects.length];
    setSelectedId(prev.id);
  };

  const handleNext = () => {
    if (visibleProjects.length < 2) return;
    const next = visibleProjects[(selectedIndex + 1) % visibleProjects.length];
    setSelectedId(next.id);
  };

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="bg-[#F5F5F5] text-[#000000] border-t border-[#E5E5E5] py-20 sm:py-28 lg:py-32"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Projects Header */}
        <Reveal>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-[#000000]">
            <div className="max-w-2xl">
              <p className="text-xs font-medium uppercase tracking-[0.28em] text-[#525252] mb-3">
                04 — Projects &amp; Experience
              </p>
              <h2
                id="projects-heading"
                className="font-heading font-bold uppercase text-4xl sm:text-5xl lg:text-6xl tracking-[-0.03em] text-[#000000] leading-[0.98]"
              >
                Selected Work
              </h2>
            </div>
            <p className="text-sm sm:text-[15px] text-[#525252] max-w-md leading-relaxed">
              Original identity design, monochrome visual studies, and structured credentials —
              only finished authentic work is presented here.
            </p>
          </div>
        </Reveal>

        {/* Design Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter projects"
          className="flex flex-wrap items-center gap-x-7 gap-y-2 py-7 border-b border-[#D4D4D4]"
        >
          {DESIGN_FILTERS.map((filter) => {
            const isActive = activeFilter === filter.id;
            const count =
              filter.id === 'all'
                ? DESIGN_PROJECTS.length
                : DESIGN_PROJECTS.filter((p) => p.category === filter.id).length;

            return (
              <button
                key={filter.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => setActiveFilter(filter.id)}
                className={`relative pb-2 text-xs uppercase tracking-[0.18em] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  isActive ? 'text-[#000000] font-bold' : 'text-[#737373] hover:text-[#000000]'
                }`}
              >
                <span>{filter.label}</span>
                <span className="ml-1.5 text-[11px] tabular-nums opacity-65">
                  {String(count).padStart(2, '0')}
                </span>
                {isActive && (
                  <motion.span
                    layoutId="bw-project-filter-underline"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute left-0 right-0 bottom-0 h-[1.5px] bg-[#000000]"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Project Cards */}
        <div className="pt-10 sm:pt-12">
          <AnimatePresence mode="wait">
            {visibleProjects.length === 0 ? (
              <motion.div
                key={`empty-${activeFilter}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="bg-[#FFFFFF] border border-[#000000] px-6 sm:px-10 py-14 text-center"
              >
                <p className="text-xs uppercase tracking-[0.26em] text-[#525252] mb-3">
                  Coming Soon
                </p>
                <h3 className="font-heading font-bold uppercase text-xl sm:text-2xl text-[#000000] tracking-[-0.02em] mb-3">
                  {activeFilterLabel} Archive in Progress
                </h3>
                <p className="text-sm text-[#525252] max-w-lg mx-auto leading-relaxed mb-7">
                  New {activeFilterLabel.toLowerCase()} pieces will be published as they are
                  completed.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveFilter('all')}
                  className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] font-semibold bg-[#000000] text-[#FFFFFF] hover:bg-[#171717] px-6 py-3 transition-colors cursor-pointer"
                >
                  View Published Work
                </button>
              </motion.div>
            ) : (
              <motion.div
                key={`grid-${activeFilter}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-8"
              >
                {visibleProjects.map((project, index) => {
                  const colSpan =
                    visibleProjects.length === 1 || project.kind === 'sc-monochrome'
                      ? 'md:col-span-12'
                      : index % 2 === 1
                        ? 'md:col-span-7'
                        : 'md:col-span-5';

                  return (
                    <article
                      key={project.id}
                      className={`${colSpan} group bg-[#FFFFFF] border border-[#D4D4D4] hover:border-[#000000] hover:-translate-y-1 transition-all duration-300 flex flex-col`}
                    >
                      <button
                        type="button"
                        data-cursor="view"
                        onClick={() => setSelectedId(project.id)}
                        className="w-full text-left flex flex-col h-full cursor-pointer focus-visible:outline-offset-0"
                        aria-label={`Inspect project: ${project.title}`}
                      >
                        {project.kind === 'sc-monochrome' ? (
                          <div className="bg-[#000000] text-[#FFFFFF] border-b border-[#000000] px-6 sm:px-12 py-14 sm:py-20 grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
                            <div className="md:col-span-7 flex flex-col gap-3">
                              <span className="text-[11px] uppercase tracking-[0.26em] text-[#A3A3A3]">
                                Primary Editorial Signature
                              </span>
                              <MonogramLogo variant="editorial" className="text-[#FFFFFF]" />
                            </div>
                            <div className="md:col-span-5 grid grid-cols-2 gap-6 pt-6 md:pt-0 md:pl-8 border-t md:border-t-0 md:border-l border-[#262626]">
                              <div className="flex flex-col gap-2">
                                <span className="text-[10px] uppercase tracking-[0.22em] text-[#A3A3A3]">
                                  Black Surface
                                </span>
                                <div className="w-16 h-16 bg-[#000000] border border-[#FFFFFF] flex items-center justify-center text-[#FFFFFF]">
                                  <MonogramLogo variant="compact" />
                                </div>
                              </div>
                              <div className="flex flex-col gap-2">
                                <span className="text-[10px] uppercase tracking-[0.22em] text-[#A3A3A3]">
                                  White Surface
                                </span>
                                <div className="w-16 h-16 bg-[#FFFFFF] border border-[#000000] flex items-center justify-center text-[#000000]">
                                  <MonogramLogo variant="compact" />
                                </div>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="relative w-full overflow-hidden bg-[#171717] border-b border-[#E5E5E5] aspect-[16/10]">
                            <picture>
                              <source srcSet={project.webpSrc} type="image/webp" />
                              <img
                                src={project.originalSrc}
                                alt={project.alt}
                                loading="lazy"
                                decoding="async"
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover object-center grayscale contrast-110 group-hover:grayscale-0 group-hover:contrast-100 group-hover:scale-[1.03] transition-all duration-700 ease-out"
                              />
                            </picture>
                          </div>
                        )}

                        <div className="p-6 sm:p-8 flex flex-col flex-1 justify-between gap-6">
                          <div>
                            <div className="flex items-center justify-between gap-4 text-[11px] uppercase tracking-[0.2em] text-[#737373] mb-2.5">
                              <span>{project.categoryLabel}</span>
                              <span className="tabular-nums">{project.year}</span>
                            </div>
                            <h3 className="font-heading font-bold uppercase text-lg sm:text-xl tracking-[-0.02em] text-[#000000] flex items-center justify-between gap-3">
                              <span>{project.title}</span>
                              <ArrowUpRight
                                size={18}
                                className="shrink-0 text-[#737373] group-hover:text-[#000000] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
                              />
                            </h3>
                            <p className="mt-2.5 text-sm text-[#525252] leading-relaxed">
                              {project.description}
                            </p>
                          </div>

                          <div className="pt-4 border-t border-[#E5E5E5] flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#525252]">
                            {project.tools.map((tool, i) => (
                              <span key={tool} className="inline-flex items-center gap-2">
                                {i > 0 && (
                                  <span className="w-1 h-1 bg-[#000000]" aria-hidden="true" />
                                )}
                                {tool}
                              </span>
                            ))}
                          </div>
                        </div>
                      </button>
                    </article>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Vertical Experience & Education Timeline */}
        <div className="mt-20 sm:mt-24 pt-16 border-t border-[#000000]">
          <Reveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.28em] text-[#525252] mb-2">
                  Curriculum Vitae
                </p>
                <h3 className="font-heading font-bold uppercase text-3xl sm:text-4xl tracking-[-0.03em] text-[#000000]">
                  Experience &amp; Education Timeline
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-3 no-print">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#000000] border border-[#000000] hover:bg-[#000000] hover:text-[#FFFFFF] px-4 py-2.5 transition-colors cursor-pointer"
                >
                  <Printer size={14} />
                  Print CV
                </button>
                <a
                  href={PROFILE.cvPdfPath}
                  download="Siddhant_Chaudhary_CV.pdf"
                  className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] bg-[#000000] hover:bg-[#171717] text-[#FFFFFF] px-5 py-2.5 transition-colors"
                >
                  <Download size={14} />
                  Download CV
                </a>
              </div>
            </div>
          </Reveal>

          <div className="relative pl-7 sm:pl-10 max-w-4xl">
            <motion.span
              aria-hidden="true"
              initial={prefersReduced ? { scaleY: 1 } : { scaleY: 0 }}
              whileInView={{ scaleY: 1 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              style={{ transformOrigin: 'top center' }}
              className="absolute left-2 sm:left-3 top-2 bottom-2 w-[1.5px] bg-[#000000]"
            />

            <ol className="space-y-7">
              {EXPERIENCE_TIMELINE.map((item, idx) => (
                <motion.li
                  key={item.title}
                  initial={prefersReduced ? false : { opacity: 0, x: -12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 'some' }}
                  transition={{
                    duration: 0.5,
                    delay: prefersReduced ? 0 : idx * 0.08,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="relative"
                >
                  <span
                    aria-hidden="true"
                    className={`absolute -left-[25px] sm:-left-[34px] top-2 w-3.5 h-3.5 border-2 border-[#000000] ${
                      idx === 0 ? 'bg-[#000000]' : 'bg-[#FFFFFF]'
                    }`}
                  />

                  <div className="bg-[#FFFFFF] border border-[#D4D4D4] hover:border-[#000000] transition-colors p-6 sm:p-7">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#000000]">
                        {item.type}
                      </span>
                      <span className="text-xs text-[#525252] tabular-nums">{item.period}</span>
                    </div>

                    <h4 className="font-heading font-bold uppercase text-base sm:text-lg text-[#000000] leading-snug">
                      {item.title}
                    </h4>
                    <p className="text-sm text-[#525252] mt-1">{item.organization}</p>

                    <ul className="mt-3 space-y-1.5 text-sm text-[#525252] leading-relaxed">
                      {item.details.map((line) => (
                        <li key={line} className="flex items-start gap-2.5">
                          <span
                            className="w-1.5 h-1.5 bg-[#000000] mt-2 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.li>
              ))}
            </ol>
          </div>
        </div>
      </div>

      {/* Project Detail Modal */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[75] bg-[#000000]/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
            onClick={() => setSelectedId(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-4xl max-h-[90dvh] overflow-y-auto bg-[#FFFFFF] text-[#000000] border border-[#000000]"
            >
              <div className="flex items-center justify-between gap-4 px-5 sm:px-7 py-4 border-b border-[#E5E5E5]">
                <div className="flex items-center gap-3 text-xs uppercase tracking-[0.22em] text-[#525252]">
                  <span>{selectedProject.categoryLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{selectedProject.year}</span>
                </div>
                <div className="flex items-center gap-2">
                  {visibleProjects.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={handlePrev}
                        aria-label="Previous project"
                        className="w-9 h-9 flex items-center justify-center border border-[#D4D4D4] hover:border-[#000000] hover:bg-[#000000] hover:text-[#FFFFFF] transition-colors cursor-pointer"
                      >
                        <ChevronLeft size={18} />
                      </button>
                      <button
                        type="button"
                        onClick={handleNext}
                        aria-label="Next project"
                        className="w-9 h-9 flex items-center justify-center border border-[#D4D4D4] hover:border-[#000000] hover:bg-[#000000] hover:text-[#FFFFFF] transition-colors cursor-pointer"
                      >
                        <ChevronRight size={18} />
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => setSelectedId(null)}
                    aria-label="Close project preview"
                    className="w-9 h-9 flex items-center justify-center border border-[#D4D4D4] hover:border-[#000000] hover:bg-[#000000] hover:text-[#FFFFFF] transition-colors cursor-pointer"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              {selectedProject.kind === 'sc-monochrome' ? (
                <div className="bg-[#000000] text-[#FFFFFF] p-8 sm:p-14 grid grid-cols-1 sm:grid-cols-2 gap-10 items-center">
                  <div className="flex flex-col gap-3">
                    <span className="text-[11px] uppercase tracking-[0.26em] text-[#A3A3A3]">
                      Monochrome Typography Mark
                    </span>
                    <MonogramLogo variant="editorial" className="text-[#FFFFFF]" />
                  </div>
                  <div className="flex items-center gap-5">
                    <div className="w-20 h-20 bg-[#000000] border border-[#FFFFFF] flex items-center justify-center text-[#FFFFFF]">
                      <MonogramLogo variant="compact" />
                    </div>
                    <div className="w-20 h-20 bg-[#FFFFFF] border border-[#000000] flex items-center justify-center text-[#000000]">
                      <MonogramLogo variant="compact" />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-[#000000] flex items-center justify-center">
                  <picture className="w-full">
                    <source srcSet={selectedProject.lightboxWebpSrc} type="image/webp" />
                    <img
                      src={selectedProject.originalSrc}
                      alt={selectedProject.alt}
                      referrerPolicy="no-referrer"
                      className="w-full max-h-[60dvh] object-contain"
                    />
                  </picture>
                </div>
              )}

              <div className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-t border-[#E5E5E5]">
                <div className="max-w-xl">
                  <h3
                    id="project-modal-title"
                    className="font-heading font-bold uppercase text-xl sm:text-2xl tracking-[-0.02em] text-[#000000] mb-2"
                  >
                    {selectedProject.title}
                  </h3>
                  <p className="text-sm text-[#525252] leading-relaxed mb-4">
                    {selectedProject.description}
                  </p>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#737373]">
                    <span>{selectedProject.location}</span>
                    {selectedProject.tools.map((tool) => (
                      <span key={tool} className="inline-flex items-center gap-2">
                        <span className="w-1 h-1 bg-[#000000]" aria-hidden="true" />
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>

                {selectedProject.originalSrc && (
                  <a
                    href={selectedProject.originalSrc}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] bg-[#000000] text-[#FFFFFF] hover:bg-[#171717] px-5 py-3 transition-colors shrink-0 self-start sm:self-end"
                  >
                    Original file
                    <ArrowUpRight size={14} />
                  </a>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
