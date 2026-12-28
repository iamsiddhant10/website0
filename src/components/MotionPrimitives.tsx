import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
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

/**
 * Lightweight mix-blend-difference monochrome custom cursor on desktop pointer devices.
 * Automatically disabled for touchscreens and prefers-reduced-motion.
 */
export function CustomCursor() {
  const prefersReduced = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [hoverMode, setHoverMode] = useState<'default' | 'pointer' | 'view'>('default');
  const [visible, setVisible] = useState(false);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);
  const smoothX = useSpring(mouseX, { stiffness: 500, damping: 40, mass: 0.35 });
  const smoothY = useSpring(mouseY, { stiffness: 500, damping: 40, mass: 0.35 });

  useEffect(() => {
    if (prefersReduced) {
      setEnabled(false);
      return;
    }
    const finePointer = window.matchMedia('(pointer: fine)');
    const sync = () => setEnabled(finePointer.matches);
    sync();
    finePointer.addEventListener('change', sync);
    return () => finePointer.removeEventListener('change', sync);
  }, [prefersReduced]);

  useEffect(() => {
    if (!enabled) return;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') {
        setVisible(false);
        return;
      }
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      setVisible(true);

      const target = e.target as HTMLElement | null;
      if (!target) {
        setHoverMode('default');
        return;
      }
      if (target.closest('[data-cursor="view"]')) {
        setHoverMode('view');
      } else if (target.closest('a, button, input, textarea, [role="button"], [role="tab"]')) {
        setHoverMode('pointer');
      } else {
        setHoverMode('default');
      }
    };

    const onLeave = () => setVisible(false);

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [enabled, mouseX, mouseY]);

  if (!enabled || !visible) return null;

  const size = hoverMode === 'view' ? 68 : hoverMode === 'pointer' ? 38 : 14;

  return (
    <motion.div
      aria-hidden="true"
      style={{
        x: smoothX,
        y: smoothY,
        translateX: '-50%',
        translateY: '-50%',
      }}
      animate={{
        width: size,
        height: size,
      }}
      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
      className="fixed top-0 left-0 z-[90] pointer-events-none rounded-full bg-white mix-blend-difference flex items-center justify-center"
    >
      {hoverMode === 'view' && (
        <span className="font-heading text-[10px] font-bold uppercase tracking-[0.2em] text-black">
          View
        </span>
      )}
    </motion.div>
  );
}
