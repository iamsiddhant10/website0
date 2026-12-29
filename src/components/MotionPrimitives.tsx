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
 * Renders an editorial photograph in full color with continuous real-time scroll
 * animation (progressive zoom and vibrancy swell) across the full viewport travel
 * on both mobile and desktop devices.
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

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const scrollFilter = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    [
      'saturate(0.95) brightness(0.95)',
      'saturate(1.14) brightness(1.04)',
      'saturate(1.02) brightness(0.97)',
    ]
  );

  const scrollScale = useTransform(scrollYProgress, [0, 1], [0.985, 1.02]);
  const isIntrinsicHeight = className.includes('h-auto');
  const sizeClass = isIntrinsicHeight ? 'block w-full' : 'block w-full h-full';

  return (
    <div
      className={`${sizeClass} ${
        prefersReduced
          ? ''
          : 'transition-transform duration-500 ease-out group-hover:scale-[1.02]'
      }`}
    >
      <picture ref={ref} className={sizeClass}>
        <source srcSet={webpSrc} type="image/webp" />
        <motion.img
          src={originalSrc}
          alt={alt}
          loading={loading}
          fetchPriority={fetchPriority}
          decoding="async"
          referrerPolicy="no-referrer"
          style={
            prefersReduced
              ? { filter: 'saturate(1) brightness(1)' }
              : {
                  filter: scrollFilter,
                  scale: scrollScale,
                }
          }
          className={`${className} will-change-[filter,transform]`}
        />
      </picture>
    </div>
  );
}

interface EditorialMarqueeProps {
  items: string[];
}

/**
 * Subtle editorial ticker divider separating major portfolio sections.
 */
export function EditorialMarquee({ items }: EditorialMarqueeProps) {
  const prefersReduced = useReducedMotion();
  const track = [...items, ...items, ...items, ...items];

  return (
    <div
      aria-hidden="true"
      className="bg-[#000000] text-[#737373] border-y border-[#262626] overflow-hidden py-3.5 select-none"
    >
      <div
        className={`flex items-center gap-8 whitespace-nowrap w-max ${
          prefersReduced ? 'px-5 sm:px-8' : 'animate-editorial-marquee'
        }`}
      >
        {track.map((item, idx) => (
          <span
            key={`${item}-${idx}`}
            className="inline-flex items-center gap-8 text-[11px] font-medium uppercase tracking-[0.26em]"
          >
            <span>{item}</span>
            <span className="w-1 h-1 bg-[#525252] rotate-45 inline-block" />
          </span>
        ))}
      </div>
    </div>
  );
}
