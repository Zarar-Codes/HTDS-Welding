import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X, ArrowRight } from 'lucide-react';
import type { PortfolioProject } from '../data/htdsData';
import { OptimizedImage } from './OptimizedImage';

interface PortfolioLightboxProps {
  project: PortfolioProject | null;
  onClose: () => void;
  onEnquire: (enquiryType: string) => void;
}

export function PortfolioLightbox({
  project,
  onClose,
  onEnquire,
}: PortfolioLightboxProps) {
  const [imageIndex, setImageIndex] = useState(0);

  useEffect(() => {
    setImageIndex(0);
  }, [project?.id]);

  const allImages = project
    ? [project.mainImage, ...(project.additionalImages || [])]
    : [];

  useEffect(() => {
    if (!project) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' && allImages.length > 1) {
        setImageIndex((prev) => (prev + 1) % allImages.length);
      } else if (e.key === 'ArrowLeft' && allImages.length > 1) {
        setImageIndex((prev) => (prev - 1 + allImages.length) % allImages.length);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, allImages.length, onClose]);

  if (!project) return null;

  const activeImage = allImages[imageIndex] || project.mainImage;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lightbox-project-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-htds-obsidian/92 p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-sm border border-htds-sand/20 bg-htds-iron text-htds-alabaster lg:flex-row"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close project lightbox"
          className="absolute top-3 right-3 z-20 inline-flex h-10 w-10 items-center justify-center rounded-sm border border-htds-sand/25 bg-htds-obsidian/90 text-htds-alabaster transition-colors hover:border-htds-corten hover:text-htds-corten"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        {/* High-res image stage — 1500w loaded ONLY when lightbox is opened */}
        <div className="relative flex flex-1 flex-col bg-htds-obsidian">
          <div className="relative flex min-h-[300px] flex-1 items-center justify-center overflow-hidden sm:min-h-[460px]">
            <OptimizedImage
              key={activeImage.slug}
              slug={activeImage.slug}
              alt={activeImage.alt}
              has1500={activeImage.has1500}
              preferHighRes
              priority
              className="h-full max-h-[68vh] w-full lg:max-h-[80vh]"
              imgClassName="object-contain bg-htds-obsidian"
            />

            {allImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setImageIndex((prev) => (prev - 1 + allImages.length) % allImages.length)
                  }
                  aria-label="Previous project photograph"
                  className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-sm border border-htds-sand/25 bg-htds-obsidian/90 text-htds-alabaster transition-colors hover:border-htds-corten hover:text-htds-corten"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setImageIndex((prev) => (prev + 1) % allImages.length)}
                  aria-label="Next project photograph"
                  className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-sm border border-htds-sand/25 bg-htds-obsidian/90 text-htds-alabaster transition-colors hover:border-htds-corten hover:text-htds-corten"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </>
            )}
          </div>

          {/* Multi-angle thumbnail strip */}
          {allImages.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto border-t border-htds-sand/15 bg-htds-iron/80 p-3">
              {allImages.map((img, idx) => (
                <button
                  key={img.slug}
                  type="button"
                  onClick={() => setImageIndex(idx)}
                  aria-label={`View photograph ${idx + 1} of ${allImages.length}`}
                  className={`relative h-14 w-20 shrink-0 overflow-hidden rounded-sm border transition-opacity ${
                    idx === imageIndex
                      ? 'border-htds-corten opacity-100'
                      : 'border-htds-sand/20 opacity-60 hover:opacity-90'
                  }`}
                >
                  <OptimizedImage
                    slug={img.slug}
                    alt={img.alt}
                    has1500={false}
                    sizes="96px"
                    className="h-full w-full"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Project factual details panel */}
        <div className="flex w-full shrink-0 flex-col justify-between gap-6 border-t border-htds-sand/15 p-6 lg:w-[340px] lg:border-t-0 lg:border-l lg:p-8">
          <div>
            <p className="text-xs font-medium text-htds-corten">
              {project.category}
              {allImages.length > 1 && (
                <span className="font-mono text-htds-sand/65">
                  {' '}
                  · {imageIndex + 1} / {allImages.length}
                </span>
              )}
            </p>
            <h3
              id="lightbox-project-title"
              className="mt-2 font-display text-2xl font-semibold tracking-tight text-htds-alabaster"
            >
              {project.title}
            </h3>
            <p className="mt-4 text-sm leading-relaxed text-htds-sand/90">
              {project.summary}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-htds-sand/75">
              {project.details}
            </p>
          </div>

          <div className="border-t border-htds-sand/15 pt-5">
            <p className="text-xs leading-relaxed text-htds-sand/70">
              Planning a similar fabrication or bespoke commission?
            </p>
            <button
              type="button"
              onClick={() => {
                onClose();
                onEnquire(project.enquiryType);
              }}
              className="mt-3 inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-sm bg-htds-corten px-5 py-3 text-sm font-medium text-htds-obsidian transition-colors hover:bg-htds-sand"
            >
              Discuss Similar Metalwork
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
