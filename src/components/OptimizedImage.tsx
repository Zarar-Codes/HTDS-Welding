import { useState } from 'react';
import { Hammer } from 'lucide-react';

interface OptimizedImageProps {
  slug: string;
  alt: string;
  has1500?: boolean;
  /** Load high-res 1500w immediately (use for hero LCP or lightbox) */
  preferHighRes?: boolean;
  /** Disable lazy loading ONLY for above-the-fold LCP hero */
  priority?: boolean;
  sizes?: string;
  className?: string;
  imgClassName?: string;
  aspectClassName?: string;
  objectPosition?: string;
}

export function OptimizedImage({
  slug,
  alt,
  has1500 = true,
  preferHighRes = false,
  priority = false,
  sizes = '(max-width: 768px) 100vw, 50vw',
  className = '',
  imgClassName = '',
  aspectClassName = '',
  objectPosition = 'object-center',
}: OptimizedImageProps) {
  const [failed, setFailed] = useState(false);

  const thumbUrl = `/images/htds/${slug}-750w.webp`;
  const highResUrl = `/images/htds/${slug}-1500w.webp`;
  const src = preferHighRes && has1500 ? highResUrl : thumbUrl;
  const srcSet = has1500
    ? `${thumbUrl} 750w, ${highResUrl} 1500w`
    : `${thumbUrl} 750w`;

  return (
    <div
      className={`relative overflow-hidden bg-htds-charcoal/10 ${aspectClassName} ${className}`}
    >
      {failed ? (
        <div
          role="img"
          aria-label={alt}
          className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-htds-iron via-htds-charcoal to-htds-obsidian p-6 text-center text-htds-sand"
        >
          <Hammer className="h-7 w-7 text-htds-corten" aria-hidden="true" />
          <p className="max-w-xs text-xs leading-relaxed text-htds-sand/85">
            {alt}
          </p>
        </div>
      ) : (
        <img
          src={src}
          srcSet={preferHighRes ? undefined : srcSet}
          sizes={preferHighRes ? undefined : sizes}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          decoding={priority ? 'sync' : 'async'}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className={`h-full w-full object-cover ${objectPosition} ${imgClassName}`}
        />
      )}
    </div>
  );
}
