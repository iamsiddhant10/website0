interface MonogramLogoProps {
  variant?: 'horizontal' | 'compact' | 'editorial';
  className?: string;
}

/**
 * Minimal typography-based personal logo for Siddhant Chaudhary.
 * Uses pure monochrome contrast (currentColor) so it works seamlessly on #000000 or #FFFFFF.
 */
export function MonogramLogo({ variant = 'horizontal', className = '' }: MonogramLogoProps) {
  if (variant === 'compact') {
    return (
      <span
        className={`inline-flex items-center justify-center w-9 h-9 border border-current font-heading font-bold text-sm tracking-[-0.04em] select-none ${className}`}
      >
        SC
      </span>
    );
  }

  if (variant === 'editorial') {
    return (
      <span className={`inline-flex flex-col leading-none select-none ${className}`}>
        <span className="font-heading font-bold uppercase text-2xl sm:text-3xl tracking-[-0.03em]">
          SIDDHANT
        </span>
        <span className="mt-1.5 text-[10px] uppercase tracking-[0.34em] opacity-65">
          Chaudhary · Kathmandu
        </span>
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-3 select-none whitespace-nowrap ${className}`}>
      <span className="inline-flex items-center justify-center w-8 h-8 border border-current font-heading font-bold text-xs tracking-[-0.03em]">
        SC
      </span>
      <span className="font-heading font-semibold uppercase text-xs sm:text-[13px] tracking-[0.22em]">
        Siddhant
        <span className="hidden sm:inline opacity-65 font-normal"> Chaudhary</span>
      </span>
    </span>
  );
}
