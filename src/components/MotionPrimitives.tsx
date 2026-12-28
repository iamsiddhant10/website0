import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';

interface RevealProps {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}

export function Reveal({ children, delay = 0, y = 22, className = '' }: RevealProps) {
  const prefersReduced = useReducedMotion();
  return (
    <motion.div
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.65, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface ImageMaskRevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

/**
 * Editorial curtain-mask reveal for photography and feature imagery.
 */
export function ImageMaskReveal({
  children,
  delay = 0.05,
  className = '',
}: ImageMaskRevealProps) {
  const prefersReduced = useReducedMotion();
  return (
    <motion.div
      initial={
        prefersReduced
          ? { opacity: 1 }
          : { clipPath: 'inset(12% 0% 0% 0%)', opacity: 0, scale: 1.03 }
      }
      whileInView={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, scale: 1 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.85, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface AnimatedCounterProps {
  value: number;
  decimals?: number;
  pad?: number;
}

export function AnimatedCounter({ value, decimals = 0, pad = 0 }: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 'some' });
  const prefersReduced = useReducedMotion();
  const [display, setDisplay] = useState(prefersReduced ? value : 0);

  useEffect(() => {
    if (!inView) return;
    if (prefersReduced) {
      setDisplay(value);
      return;
    }

    const duration = 850;
    const start = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(value * eased);
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        setDisplay(value);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, prefersReduced, value]);

  const formatted =
    decimals > 0
      ? display.toFixed(decimals)
      : String(Math.round(display)).padStart(pad, '0');

  return (
    <span ref={ref} className="tabular-nums">
      {formatted}
    </span>
  );
}

interface EditorialPhotoProps {
  webpSrc: string;
  originalSrc: string;
  alt: string;
  className?: string;
  loading?: 'eager' | 'lazy';
  fetchPriority?: 'high' | 'low' | 'auto';
  zoomScale?: string;
}

/**
 * Renders an editorial photograph that transitions continuously from monochrome
 * to full color in real time as it scrolls through the viewport (on both mobile and desktop),
 * while also snapping to full color immediately on desktop pointer hover.
 */
export function EditorialPhoto({
  webpSrc,
  originalSrc,
  alt,
  className = 'w-full h-full object-cover object-center',
  loading = 'lazy',
  fetchPriority,
}: EditorialPhotoProps) {
  const ref = useRef<HTMLPictureElement>(null);
  const prefersReduced = useReducedMotion();
  const [isHovered, setIsHovered] = useState(false);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 96%', 'start 46%'],
  });

  const scrollFilter = useTransform(scrollYProgress, (progress) => {
    const gray = Math.round((1 - progress) * 100);
    const contrast = (1.06 - progress * 0.06).toFixed(3);
    return `grayscale(${gray}%) contrast(${contrast})`;
  });

  const scrollScale = useTransform(scrollYProgress, [0, 1], [1, 1.025]);
  const pictureSizeClass = className.includes('h-auto') ? 'block w-full' : 'block w-full h-full';

  return (
    <picture
      ref={ref}
      className={pictureSizeClass}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <source srcSet={webpSrc} type="image/webp" />
      <motion.img
        src={originalSrc}
        alt={alt}
        loading={loading}
        fetchPriority={fetchPriority}
        decoding="async"
        referrerPolicy="no-referrer"
        style={{
          filter: prefersReduced || isHovered ? 'grayscale(0%) contrast(1)' : scrollFilter,
          scale: prefersReduced ? 1 : scrollScale,
        }}
        className={`${className} will-change-[filter,transform]`}
      />
    </picture>
  );
}
