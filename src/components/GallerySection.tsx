import { useState, useEffect, useCallback } from 'react';
import { X, ChevronLeft, ChevronRight, ArrowUpRight, ImageIcon } from 'lucide-react';
import {
  GALLERY_FILTERS,
  GALLERY_PHOTOS,
  type GalleryCategory,
  type GalleryPhoto,
} from '../content/portfolio';

export function GallerySection() {
  const [activeFilter, setActiveFilter] = useState<GalleryCategory>('all');
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});

  const filteredPhotos: GalleryPhoto[] =
    activeFilter === 'all'
      ? GALLERY_PHOTOS
      : GALLERY_PHOTOS.filter((photo) => photo.category === activeFilter);

  const selectedPhoto =
    selectedIndex !== null ? filteredPhotos[selectedIndex] ?? null : null;

  const handleClose = useCallback(() => setSelectedIndex(null), []);

  const handlePrev = useCallback(() => {
    setSelectedIndex((prev) => {
      if (prev === null) return null;
      return prev === 0 ? filteredPhotos.length - 1 : prev - 1;
    });
  }, [filteredPhotos.length]);

  const handleNext = useCallback(() => {
    setSelectedIndex((prev) => {
      if (prev === null) return null;
      return prev === filteredPhotos.length - 1 ? 0 : prev + 1;
    });
  }, [filteredPhotos.length]);

  useEffect(() => {
    if (selectedIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'ArrowRight') handleNext();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedIndex, handleClose, handlePrev, handleNext]);

  const handleFilterChange = (category: GalleryCategory) => {
    setActiveFilter(category);
    setSelectedIndex(null);
  };

  return (
    <section id="gallery" className="py-20 sm:py-24 border-t border-slate-200/80 scroll-mt-16">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        {/* Section Heading & Interactive Filter Bar */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-12">
          <div className="max-w-xl">
            <p className="text-sm font-medium text-[#1D4ED8] mb-2">
              Visual Portfolio
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] text-balance">
              Organized Photography &amp; Studies
            </h2>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              A curated selection of frames from Nepal—spanning mountain sunrises,
              heritage architecture, and quiet evening silhouettes. Click any frame
              to view full size.
            </p>
          </div>

          {/* Interactive segmented filter tabs */}
          <div
            role="tablist"
            aria-label="Filter gallery by category"
            className="flex flex-wrap sm:inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl self-start md:self-auto max-w-full"
          >
            {GALLERY_FILTERS.map((filter) => {
              const count =
                filter.id === 'all'
                  ? GALLERY_PHOTOS.length
                  : GALLERY_PHOTOS.filter((p) => p.category === filter.id).length;
              const isActive = activeFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleFilterChange(filter.id)}
                  className={`px-3 sm:px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-all duration-150 whitespace-nowrap shrink-0 tabular-nums touch-manipulation ${
                    isActive
                      ? 'bg-white text-[#0F172A] shadow-sm'
                      : 'text-slate-600 hover:text-[#0F172A]'
                  }`}
                >
                  {filter.label} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Organized Responsive Photo Grid */}
        {activeFilter === 'all' ? (
          <div className="space-y-8">
            {/* Row 1: Wide Himalayan Sunrise feature + 2 Portrait Heritage Frames */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
              {GALLERY_PHOTOS.slice(0, 3).map((photo, idx) => (
                <PhotoCard
                  key={photo.id}
                  photo={photo}
                  spanClass={idx === 0 ? 'sm:col-span-2 lg:col-span-2' : 'col-span-1'}
                  aspectClass={
                    idx === 0
                      ? 'aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-[380px]'
                      : 'aspect-[3/4] lg:aspect-auto lg:h-full lg:min-h-[380px]'
                  }
                  failed={Boolean(failedIds[photo.id])}
                  onError={() => setFailedIds((prev) => ({ ...prev, [photo.id]: true }))}
                  onOpen={() => setSelectedIndex(idx)}
                />
              ))}
            </div>

            {/* Row 2: Two Landscape Stories side-by-side */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
              {GALLERY_PHOTOS.slice(3, 5).map((photo, offset) => {
                const idx = offset + 3;
                return (
                  <PhotoCard
                    key={photo.id}
                    photo={photo}
                    spanClass="col-span-1"
                    aspectClass="aspect-[4/3]"
                    failed={Boolean(failedIds[photo.id])}
                    onError={() => setFailedIds((prev) => ({ ...prev, [photo.id]: true }))}
                    onOpen={() => setSelectedIndex(idx)}
                  />
                );
              })}
            </div>

            {/* Row 3: Three balanced Portrait Studies */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5 items-stretch">
              {GALLERY_PHOTOS.slice(5, 8).map((photo, offset) => {
                const idx = offset + 5;
                return (
                  <PhotoCard
                    key={photo.id}
                    photo={photo}
                    spanClass={
                      offset === 2
                        ? 'sm:col-span-2 sm:w-[calc(50%-0.625rem)] sm:mx-auto md:w-full md:col-span-1'
                        : 'col-span-1'
                    }
                    aspectClass="aspect-[3/4]"
                    failed={Boolean(failedIds[photo.id])}
                    onError={() => setFailedIds((prev) => ({ ...prev, [photo.id]: true }))}
                    onOpen={() => setSelectedIndex(idx)}
                  />
                );
              })}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
            {filteredPhotos.map((photo, idx) => (
              <PhotoCard
                key={photo.id}
                photo={photo}
                spanClass="col-span-1"
                aspectClass={
                  photo.orientation === 'landscape' ? 'aspect-[4/3]' : 'aspect-[3/4]'
                }
                failed={Boolean(failedIds[photo.id])}
                onError={() => setFailedIds((prev) => ({ ...prev, [photo.id]: true }))}
                onOpen={() => setSelectedIndex(idx)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox Modal */}
      {selectedPhoto && selectedIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedPhoto.title}
          className="fixed inset-0 z-50 h-[100dvh] overflow-y-auto bg-[#070B14]/95 backdrop-blur-sm flex flex-col justify-between p-4 sm:p-6 pb-[max(1rem,env(safe-area-inset-bottom))]"
          onClick={handleClose}
        >
          {/* Top Bar */}
          <div
            className="flex items-center justify-between gap-4 text-white/90 max-w-6xl w-full mx-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-sm tabular-nums text-slate-300">
              {selectedIndex + 1} / {filteredPhotos.length}
              <span className="mx-2 text-slate-600" aria-hidden="true">·</span>
              <span>{selectedPhoto.categoryLabel}</span>
            </div>
            <div className="flex items-center gap-2">
              <a
                href={selectedPhoto.originalSrc}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-200 hover:text-white bg-white/10 hover:bg-white/20 rounded-lg transition-colors whitespace-nowrap"
              >
                Original file
                <ArrowUpRight size={14} />
              </a>
              <button
                type="button"
                onClick={handleClose}
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
                aria-label="Close lightbox"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Main Image Stage */}
          <div
            className="relative flex-1 flex items-center justify-center my-4 min-h-0 max-w-6xl w-full mx-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={handlePrev}
              className="hidden sm:inline-flex items-center justify-center w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors mr-4 shrink-0"
              aria-label="Previous photograph"
            >
              <ChevronLeft size={22} />
            </button>

            <div className="flex-1 flex items-center justify-center h-full max-h-[58dvh] sm:max-h-[70dvh] overflow-hidden">
              <picture className="flex items-center justify-center max-h-full max-w-full">
                <source srcSet={selectedPhoto.lightboxWebpSrc} type="image/webp" />
                <img
                  src={selectedPhoto.originalSrc}
                  alt={selectedPhoto.alt}
                  referrerPolicy="no-referrer"
                  className="max-h-[58dvh] sm:max-h-[70dvh] w-auto max-w-full object-contain rounded-xl shadow-2xl"
                />
              </picture>
            </div>

            <button
              type="button"
              onClick={handleNext}
              className="hidden sm:inline-flex items-center justify-center w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors ml-4 shrink-0"
              aria-label="Next photograph"
            >
              <ChevronRight size={22} />
            </button>
          </div>

          {/* Caption & Mobile Controls */}
          <div
            className="max-w-3xl w-full mx-auto text-center text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display text-lg sm:text-xl font-semibold tracking-tight">
              {selectedPhoto.title}
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-slate-300 leading-relaxed">
              {selectedPhoto.caption}
            </p>
            <p className="mt-1.5 text-xs text-slate-400 tabular-nums">
              {selectedPhoto.location}
              <span className="mx-2 text-slate-600" aria-hidden="true">·</span>
              {selectedPhoto.year}
            </p>
            <div className="flex sm:hidden items-center justify-center gap-4 mt-4">
              <button
                type="button"
                onClick={handlePrev}
                className="inline-flex items-center gap-1 px-4 py-2 text-xs font-medium rounded-lg bg-white/10 text-white"
              >
                <ChevronLeft size={16} />
                Prev
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-1 px-4 py-2 text-xs font-medium rounded-lg bg-white/10 text-white"
              >
                Next
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

interface PhotoCardProps {
  photo: GalleryPhoto;
  spanClass: string;
  aspectClass: string;
  failed: boolean;
  onError: () => void;
  onOpen: () => void;
}

function PhotoCard({
  photo,
  spanClass,
  aspectClass,
  failed,
  onError,
  onOpen,
}: PhotoCardProps) {
  return (
    <figure className={`flex flex-col ${spanClass}`}>
      <button
        type="button"
        onClick={onOpen}
        className={`group relative w-full overflow-hidden rounded-2xl bg-slate-200/70 text-left focus-visible:ring-2 focus-visible:ring-[#1D4ED8] cursor-pointer flex-1 ${aspectClass}`}
        aria-label={`Open ${photo.title} in full view`}
      >
        {failed ? (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-slate-100 to-slate-200 text-slate-500 p-6 text-center">
            <ImageIcon size={28} strokeWidth={1.5} />
            <span className="text-sm font-medium text-slate-700">{photo.title}</span>
          </div>
        ) : (
          <picture className="block w-full h-full">
            <source srcSet={photo.webpSrc} type="image/webp" />
            <img
              src={photo.originalSrc}
              alt={photo.alt}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={onError}
              className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
          </picture>
        )}

        {/* Measured scrim strictly on hover/focus for clean unobstructed photography */}
        <div
          className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-transparent opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-200 flex items-end justify-between p-4 sm:p-5"
          aria-hidden="true"
        >
          <span className="text-xs font-medium text-white">
            Click to expand
          </span>
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm text-white">
            <ArrowUpRight size={15} />
          </span>
        </div>
      </button>

      <figcaption className="mt-3 flex items-baseline justify-between gap-3 px-0.5">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-[#0F172A] truncate">
            {photo.title}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5 truncate tabular-nums">
            {photo.categoryLabel}
            <span className="mx-1.5 text-slate-300" aria-hidden="true">·</span>
            {photo.year}
          </p>
        </div>
      </figcaption>
    </figure>
  );
}
