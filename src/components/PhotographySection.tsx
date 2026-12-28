import { useEffect, useMemo, useRef, useState } from 'react';
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useReducedMotion,
  type PanInfo,
} from 'framer-motion';
import { ArrowUpRight, ChevronLeft, ChevronRight, MapPin, X } from 'lucide-react';
import {
  GALLERY_PHOTOS,
  PHOTO_FILTERS,
  type GalleryPhoto,
  type PhotoCategory,
} from '../content/portfolio';
import { ImageMaskReveal, Reveal } from './MotionPrimitives';

export function PhotographySection() {
  const [activeCategory, setActiveCategory] = useState<PhotoCategory>('all');
  const [lightboxId, setLightboxId] = useState<string | null>(null);
  const prefersReduced = useReducedMotion();

  const featureRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: featureRef,
    offset: ['start end', 'end start'],
  });
  const featureY = useTransform(scrollYProgress, [0, 1], ['-5%', '5%']);

  const featuredPhoto = useMemo(
    () => GALLERY_PHOTOS.find((p) => p.featured) ?? GALLERY_PHOTOS[0],
    []
  );

  const filteredPhotos = useMemo(() => {
    if (activeCategory === 'all') return GALLERY_PHOTOS;
    return GALLERY_PHOTOS.filter((p) => p.category === activeCategory);
  }, [activeCategory]);

  const masonryPhotos = useMemo(() => {
    if (activeCategory === 'all') {
      return GALLERY_PHOTOS.filter((p) => p.id !== featuredPhoto.id);
    }
    return filteredPhotos;
  }, [activeCategory, featuredPhoto.id, filteredPhotos]);

  const lightboxIndex = useMemo(
    () => filteredPhotos.findIndex((p) => p.id === lightboxId),
    [filteredPhotos, lightboxId]
  );

  const activePhoto: GalleryPhoto | null =
    lightboxIndex >= 0 ? filteredPhotos[lightboxIndex] : null;

  useEffect(() => {
    if (!activePhoto) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxId(null);
      } else if (e.key === 'ArrowRight' && filteredPhotos.length > 1) {
        const next = filteredPhotos[(lightboxIndex + 1) % filteredPhotos.length];
        setLightboxId(next.id);
      } else if (e.key === 'ArrowLeft' && filteredPhotos.length > 1) {
        const prev =
          filteredPhotos[(lightboxIndex - 1 + filteredPhotos.length) % filteredPhotos.length];
        setLightboxId(prev.id);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activePhoto, lightboxIndex, filteredPhotos]);

  const openPhoto = (id: string) => {
    if (!filteredPhotos.some((p) => p.id === id)) {
      setActiveCategory('all');
    }
    setLightboxId(id);
  };

  const handlePrev = () => {
    if (filteredPhotos.length < 2) return;
    const prev =
      filteredPhotos[(lightboxIndex - 1 + filteredPhotos.length) % filteredPhotos.length];
    setLightboxId(prev.id);
  };

  const handleNext = () => {
    if (filteredPhotos.length < 2) return;
    const next = filteredPhotos[(lightboxIndex + 1) % filteredPhotos.length];
    setLightboxId(next.id);
  };

  const handleSwipeEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (filteredPhotos.length < 2) return;
    if (info.offset.x < -55 || info.velocity.x < -350) {
      handleNext();
    } else if (info.offset.x > 55 || info.velocity.x > 350) {
      handlePrev();
    }
  };

  return (
    <section
      id="photography"
      aria-labelledby="photography-heading"
      className="bg-[#000000] text-[#FFFFFF] border-t border-[#262626] pt-20 sm:pt-28 lg:pt-32 pb-20 sm:pb-28 lg:pb-32"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <Reveal>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-[#262626]">
            <div className="max-w-2xl">
              <p className="text-xs font-medium uppercase tracking-[0.28em] text-[#A3A3A3] mb-3">
                03 — Cinematic Gallery
              </p>
              <h2
                id="photography-heading"
                className="font-heading font-bold uppercase text-4xl sm:text-5xl lg:text-6xl tracking-[-0.03em] text-[#FFFFFF] leading-[0.98]"
              >
                Photography
              </h2>
            </div>
            <p className="text-sm sm:text-[15px] text-[#A3A3A3] max-w-md leading-relaxed">
              Nine original frames from Nepal — presented in monochrome contrast that blooms into
              full natural color on hover and inside the fullscreen viewer.
            </p>
          </div>
        </Reveal>
      </div>

      {/* Edge-to-Edge Featured Panoramic Frame */}
      <div ref={featureRef} className="mt-10 sm:mt-12 w-full">
        <ImageMaskReveal>
          <div className="relative w-full aspect-[16/10] sm:aspect-[21/9] overflow-hidden bg-[#171717] border-y border-[#262626] group">
            <button
              type="button"
              data-cursor="view"
              onClick={() => openPhoto(featuredPhoto.id)}
              className="w-full h-full relative block text-left cursor-pointer"
              aria-label={`View featured photograph: ${featuredPhoto.title}`}
            >
              <motion.div
                style={{ y: prefersReduced ? 0 : featureY }}
                className="absolute inset-[-7%] w-[114%] h-[114%]"
              >
                <picture className="block w-full h-full">
                  <source srcSet={featuredPhoto.lightboxWebpSrc} type="image/webp" />
                  <img
                    src={featuredPhoto.originalSrc}
                    alt={featuredPhoto.alt}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center grayscale contrast-110 group-hover:grayscale-0 group-hover:contrast-100 transition-all duration-700 ease-out group-hover:scale-[1.02]"
                  />
                </picture>
              </motion.div>

              <div
                className="absolute inset-0 bg-gradient-to-t from-[#000000]/85 via-[#000000]/15 to-transparent pointer-events-none"
                aria-hidden="true"
              />

              <div className="absolute inset-x-0 bottom-0 max-w-7xl mx-auto px-5 sm:px-8 pb-6 sm:pb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.28em] text-[#D4D4D4] mb-1.5">
                    Featured Monograph · {featuredPhoto.location}
                  </p>
                  <h3 className="font-heading font-bold uppercase text-2xl sm:text-4xl tracking-[-0.02em] text-[#FFFFFF]">
                    {featuredPhoto.title}
                  </h3>
                </div>
                <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-[#FFFFFF] border border-[#FFFFFF]/40 px-4 py-2 group-hover:bg-[#FFFFFF] group-hover:text-[#000000] transition-colors shrink-0 w-fit">
                  Open Fullscreen
                  <ArrowUpRight size={14} />
                </span>
              </div>
            </button>
          </div>
        </ImageMaskReveal>
      </div>

      {/* Category Filter Tabs */}
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div
          role="tablist"
          aria-label="Filter photography archive"
          className="flex flex-wrap items-center gap-x-7 gap-y-2 py-7 mt-4 border-b border-[#262626]"
        >
          {PHOTO_FILTERS.map((filter) => {
            const isActive = activeCategory === filter.id;
            const count =
              filter.id === 'all'
                ? GALLERY_PHOTOS.length
                : GALLERY_PHOTOS.filter((p) => p.category === filter.id).length;

            return (
              <button
                key={filter.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => setActiveCategory(filter.id)}
                className={`relative pb-2 text-xs uppercase tracking-[0.18em] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  isActive ? 'text-[#FFFFFF]' : 'text-[#737373] hover:text-[#FFFFFF]'
                }`}
              >
                <span>{filter.label}</span>
                <span className="ml-1.5 text-[11px] tabular-nums opacity-60">
                  {String(count).padStart(2, '0')}
                </span>
                {isActive && (
                  <motion.span
                    layoutId="bw-photo-filter-underline"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute left-0 right-0 bottom-0 h-[1.5px] bg-[#FFFFFF]"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Asymmetrical Masonry Gallery preserving original portrait & landscape orientations */}
        <div className="pt-10 sm:pt-12">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeCategory}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="columns-1 sm:columns-2 lg:columns-3 gap-6"
            >
              {masonryPhotos.map((photo, index) => (
                <figure
                  key={photo.id}
                  className="break-inside-avoid mb-6 group bg-[#171717] border border-[#262626] hover:border-[#FFFFFF] transition-colors overflow-hidden"
                >
                  <button
                    type="button"
                    data-cursor="view"
                    onClick={() => openPhoto(photo.id)}
                    className="block w-full text-left cursor-pointer focus-visible:outline-offset-0 relative"
                    aria-label={`View photograph ${photo.title} in ${photo.location}`}
                  >
                    <div className="relative overflow-hidden bg-[#000000]">
                      <picture className="block w-full">
                        <source srcSet={photo.webpSrc} type="image/webp" />
                        <img
                          src={photo.originalSrc}
                          alt={photo.alt}
                          loading={index < 3 ? 'eager' : 'lazy'}
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="w-full h-auto block grayscale contrast-110 group-hover:grayscale-0 group-hover:contrast-100 group-hover:scale-[1.04] transition-all duration-700 ease-out"
                        />
                      </picture>

                      {/* Editorial Hover Overlay */}
                      <div
                        className="absolute inset-0 bg-gradient-to-t from-[#000000]/92 via-[#000000]/25 to-transparent opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-5"
                        aria-hidden="true"
                      >
                        <p className="text-[10px] uppercase tracking-[0.24em] text-[#D4D4D4] mb-1">
                          {photo.categoryLabel} · {photo.year}
                        </p>
                        <p className="font-heading font-bold uppercase text-base text-[#FFFFFF] tracking-[-0.01em]">
                          {photo.title}
                        </p>
                        <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-[#D4D4D4]">
                          <MapPin size={12} className="shrink-0" />
                          {photo.location}
                        </p>
                      </div>
                    </div>
                  </button>

                  <figcaption className="px-4 py-3.5 border-t border-[#262626] flex items-baseline justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-heading font-semibold uppercase text-xs tracking-[0.06em] text-[#FFFFFF] truncate">
                        {photo.title}
                      </p>
                      <p className="text-xs text-[#A3A3A3] mt-0.5 truncate">{photo.location}</p>
                    </div>
                    <span className="text-[11px] text-[#737373] tabular-nums shrink-0">
                      {photo.year}
                    </span>
                  </figcaption>
                </figure>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Fullscreen Lightbox (Full Original Color, Arrow Keys, & Touch Swipe) */}
      <AnimatePresence>
        {activePhoto && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="lightbox-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-[80] h-[100dvh] bg-[#000000]/96 backdrop-blur-md text-[#FFFFFF] flex flex-col"
            onClick={() => setLightboxId(null)}
          >
            <div
              className="flex items-center justify-between gap-4 px-5 sm:px-8 py-4 border-b border-[#262626] shrink-0"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-3 text-xs uppercase tracking-[0.22em] text-[#A3A3A3] tabular-nums">
                <span className="text-[#FFFFFF]">
                  {String(lightboxIndex + 1).padStart(2, '0')} /{' '}
                  {String(filteredPhotos.length).padStart(2, '0')}
                </span>
                <span aria-hidden="true">·</span>
                <span className="hidden sm:inline">{activePhoto.categoryLabel}</span>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={activePhoto.originalSrc}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[#FFFFFF] border border-[#333333] hover:bg-[#FFFFFF] hover:text-[#000000] px-3 py-2 transition-colors"
                >
                  Original file
                  <ArrowUpRight size={14} />
                </a>
                <button
                  type="button"
                  onClick={() => setLightboxId(null)}
                  aria-label="Close lightbox"
                  className="w-9 h-9 flex items-center justify-center border border-[#333333] text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000] transition-colors cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div
              className="relative flex-1 min-h-0 flex items-center justify-center px-4 sm:px-16 py-4 overflow-hidden touch-pan-y"
              onClick={(e) => e.stopPropagation()}
            >
              {filteredPhotos.length > 1 && (
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous photograph"
                  className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-10 w-11 h-11 flex items-center justify-center bg-[#000000]/80 border border-[#333333] text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000] transition-colors cursor-pointer"
                >
                  <ChevronLeft size={20} />
                </button>
              )}

              <AnimatePresence mode="wait">
                <motion.div
                  key={activePhoto.id}
                  drag={prefersReduced || filteredPhotos.length < 2 ? false : 'x'}
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.22}
                  onDragEnd={handleSwipeEnd}
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                  className="w-full h-full flex items-center justify-center cursor-grab active:cursor-grabbing"
                >
                  <picture className="flex items-center justify-center max-w-full max-h-full">
                    <source srcSet={activePhoto.lightboxWebpSrc} type="image/webp" />
                    <img
                      src={activePhoto.originalSrc}
                      alt={activePhoto.alt}
                      draggable={false}
                      referrerPolicy="no-referrer"
                      className="max-w-full max-h-[calc(100dvh-210px)] object-contain select-none"
                    />
                  </picture>
                </motion.div>
              </AnimatePresence>

              {filteredPhotos.length > 1 && (
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next photograph"
                  className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-10 w-11 h-11 flex items-center justify-center bg-[#000000]/80 border border-[#333333] text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000] transition-colors cursor-pointer"
                >
                  <ChevronRight size={20} />
                </button>
              )}
            </div>

            <div
              className="px-5 sm:px-8 py-4 border-t border-[#262626] bg-[#000000] shrink-0"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="max-w-4xl mx-auto flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                <div>
                  <h3
                    id="lightbox-title"
                    className="font-heading font-bold uppercase text-sm sm:text-base text-[#FFFFFF] tracking-[0.04em]"
                  >
                    {activePhoto.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#A3A3A3] mt-1 leading-relaxed">
                    {activePhoto.caption}
                  </p>
                </div>
                <p className="text-xs text-[#737373] shrink-0 tabular-nums">
                  {activePhoto.location} · {activePhoto.year}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
