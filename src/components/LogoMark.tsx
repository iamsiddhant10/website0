interface LogoMarkProps {
  size?: number;
  className?: string;
}

/**
 * Personal SC monogram combining:
 * - Camera viewfinder corner brackets (photography & photojournalism)
 * - Stylized sweeping S ridge (forward growth & Nepali hills)
 * - Cobalt aperture / football focus dot (technology, focus & sport)
 */
export function LogoMark({ size = 32, className = '' }: LogoMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="16" fill="#0F172A" />
      <path
        d="M13 21V15.5C13 14.119 14.119 13 15.5 13H21"
        stroke="#60A5FA"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M43 13H48.5C49.881 13 51 14.119 51 15.5V21"
        stroke="#60A5FA"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M51 43V48.5C51 49.881 49.881 51 48.5 51H43"
        stroke="#60A5FA"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M21 51H15.5C14.119 51 13 49.881 13 48.5V43"
        stroke="#60A5FA"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M34.5 22.5H26.5C23.186 22.5 20.5 25.015 20.5 28.118C20.5 31.221 23.186 33.1 26.5 33.75L29.5 34.35C32.814 35 35.5 36.88 35.5 39.882C35.5 42.985 32.814 45.5 29.5 45.5H20.5"
        stroke="#FFFFFF"
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M45 27.5C43.2 24.5 40.3 22.5 36.8 22.5"
        stroke="#3B82F6"
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      <circle cx="44" cy="40.5" r="4.5" fill="#2563EB" />
      <circle cx="44" cy="40.5" r="1.8" fill="#FFFFFF" />
    </svg>
  );
}
