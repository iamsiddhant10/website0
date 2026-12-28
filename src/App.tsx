import { useState, useEffect } from 'react';
import {
  ArrowDownRight,
  Download,
  Instagram,
  Facebook,
  ArrowUpRight,
} from 'lucide-react';
import { Header } from './components/Header';
import { LogoMark } from './components/LogoMark';
import { GallerySection } from './components/GallerySection';
import { ResumeSection } from './components/ResumeSection';
import { ContactSection } from './components/ContactSection';
import {
  LANGUAGES,
  PROFILE,
} from './content/portfolio';

export default function App() {
  const [portraitFailed, setPortraitFailed] = useState(false);

  // Dynamically sync canonical URL & og:url in SPA runtime for SEO
  useEffect(() => {
    const canonicalHref = `${window.location.origin}${window.location.pathname}`;
    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalHref;

    let ogUrl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
    if (!ogUrl) {
      ogUrl = document.createElement('meta');
      ogUrl.setAttribute('property', 'og:url');
      document.head.appendChild(ogUrl);
    }
    ogUrl.content = canonicalHref;
  }, []);

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#F7F8FA] text-[#0F172A] overflow-x-clip">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#0F172A] focus:text-white focus:rounded-lg"
      >
        Skip to content
      </a>

      <Header />

      <main id="main-content" className="flex-1">
        {/* Hero Split-Screen Section */}
        <section className="pt-8 pb-16 sm:pt-12 sm:pb-20">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              {/* Left Column: Typographic Hierarchy */}
              <div className="lg:col-span-7 flex flex-col justify-center py-2 lg:py-8">
                <p className="text-sm font-medium text-[#1D4ED8] mb-4">
                  {PROFILE.location}
                  <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
                  Portfolio &amp; Curriculum Vitae
                </p>

                <h1 className="font-display text-[clamp(2.4rem,5vw,3.95rem)] font-bold leading-[1.06] tracking-tight text-[#0F172A] text-balance">
                  Creative mind, visual storyteller &amp; digital builder.
                </h1>

                <p className="mt-6 text-base sm:text-lg text-slate-600 leading-relaxed max-w-[58ch]">
                  {PROFILE.summary}
                </p>

                {/* Primary CTA + Secondary Resume Link */}
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <a
                    href="#gallery"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium text-white bg-[#0F172A] hover:bg-[#1D4ED8] rounded-lg transition-colors duration-200 whitespace-nowrap"
                  >
                    Explore Gallery
                    <ArrowDownRight size={16} />
                  </a>
                  <a
                    href={PROFILE.cvPdfPath}
                    download="Siddhant_Chaudhary_CV.pdf"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-[#0F172A] bg-white border border-slate-200 hover:border-slate-400 rounded-lg transition-colors duration-200 whitespace-nowrap"
                  >
                    <Download size={16} />
                    Download CV
                  </a>
                </div>

                {/* Quiet Social Row */}
                <div className="mt-8 pt-6 border-t border-slate-200/80 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-600">
                  <a
                    href={PROFILE.socials[0].url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 hover:text-[#1D4ED8] transition-colors"
                  >
                    <Instagram size={16} />
                    <span>{PROFILE.socials[0].handle}</span>
                    <ArrowUpRight size={13} className="text-slate-400" />
                  </a>
                  <a
                    href={PROFILE.socials[1].url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 hover:text-[#1D4ED8] transition-colors"
                  >
                    <Facebook size={16} />
                    <span>{PROFILE.socials[1].name}</span>
                    <ArrowUpRight size={13} className="text-slate-400" />
                  </a>
                </div>
              </div>

              {/* Right Column: Portrait DP */}
              <div className="lg:col-span-5 flex flex-col">
                <figure className="flex-1 flex flex-col">
                  <div className="relative flex-1 aspect-[4/5] max-h-[560px] lg:max-h-none lg:aspect-auto lg:min-h-[500px] overflow-hidden rounded-2xl bg-slate-200 border border-slate-200/80">
                    {portraitFailed ? (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 p-8 text-center">
                        <LogoMark size={64} />
                        <p className="mt-4 font-display text-lg font-semibold text-[#0F172A]">
                          {PROFILE.fullName}
                        </p>
                      </div>
                    ) : (
                      <picture className="block w-full h-full">
                        <source srcSet={PROFILE.portrait.lgWebp} type="image/webp" />
                        <img
                          src={PROFILE.portrait.original}
                          alt={PROFILE.portrait.alt}
                          fetchPriority="high"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          onError={() => setPortraitFailed(true)}
                          className="w-full h-full object-cover object-top"
                        />
                      </picture>
                    )}
                  </div>
                  <figcaption className="mt-3 flex items-center justify-between text-xs text-slate-500 px-0.5">
                    <span className="font-medium text-slate-700">{PROFILE.fullName}</span>
                    <span>Portrait · Kathmandu</span>
                  </figcaption>
                </figure>
              </div>
            </div>
          </div>
        </section>

        {/* About & Personal Logo Identity Section */}
        <section
          id="about"
          className="py-20 sm:py-24 bg-white border-t border-slate-200/80 scroll-mt-16"
        >
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
              {/* Left: DP Avatar & Custom Logo Meaning */}
              <div className="lg:col-span-5 space-y-8">
                <div className="flex items-center gap-4">
                  <picture className="shrink-0">
                    <source srcSet={PROFILE.portrait.dpWebp} type="image/webp" />
                    <img
                      src={PROFILE.portrait.original}
                      alt={PROFILE.fullName}
                      width={72}
                      height={72}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-[72px] h-[72px] rounded-2xl object-cover object-top border border-slate-200"
                    />
                  </picture>
                  <div>
                    <h2 className="font-display text-2xl font-bold tracking-tight text-[#0F172A]">
                      About &amp; Identity
                    </h2>
                    <p className="text-sm text-slate-500 mt-0.5">
                      Student · Designer · Photographer
                    </p>
                  </div>
                </div>

                {/* Custom Logo Showcase */}
                <div className="p-6 rounded-2xl bg-[#F7F8FA] border border-slate-200/80">
                  <div className="flex items-center gap-5">
                    <LogoMark size={64} className="shrink-0 shadow-sm" />
                    <div>
                      <p className="font-display text-base font-semibold text-[#0F172A]">
                        The SC Monogram
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Personal brand mark
                      </p>
                    </div>
                  </div>
                  <p className="mt-4 text-sm text-slate-600 leading-relaxed">
                    Designed to capture every side of my personality: the outer
                    corner brackets echo a camera viewfinder from photojournalism,
                    the sweeping <strong className="font-semibold text-[#0F172A]">S</strong> represents
                    continuous growth and mountain ridges, and the cobalt focus
                    dot ties together digital precision, creativity, and my love
                    for football.
                  </p>
                </div>
              </div>

              {/* Right: Bio & Spoken Languages */}
              <div className="lg:col-span-7 space-y-6">
                <p className="text-sm font-medium text-[#1D4ED8]">
                  Background &amp; Direction
                </p>
                <p className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#0F172A] leading-snug text-balance">
                  Combining management fundamentals, computer science, and a keen
                  eye for visual craft.
                </p>
                <p className="text-base text-slate-600 leading-relaxed max-w-[65ch]">
                  Raised in Nepal and educated at Gyanodaya Secondary School in
                  Bafal, Kathmandu, I completed my School Leaving Certificate (SEE)
                  with a 3.75 GPA and Higher Secondary Education (+2) in Management
                  with Computer Science with a 3.53 GPA.
                </p>
                <p className="text-base text-slate-600 leading-relaxed max-w-[65ch]">
                  Beyond the classroom, I attended the{' '}
                  <strong className="font-semibold text-[#0F172A]">
                    Photojournalism Workshop: Capturing Truth
                  </strong>{' '}
                  at the Central Department of Journalism and Mass Communication,
                  and earned certification in{' '}
                  <strong className="font-semibold text-[#0F172A]">
                    Mastering AI with Effective Prompt Engineering
                  </strong>{' '}
                  from NAVT, Government of Nepal. My next goal is to pursue higher
                  education while expanding real-world skills in graphic design,
                  digital media, and technology.
                </p>

                <div className="pt-4 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-6">
                  {LANGUAGES.map((lang) => (
                    <div key={lang.name}>
                      <p className="text-sm font-semibold text-[#0F172A]">
                        {lang.name}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                        {lang.level}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Organized Photography Portfolio */}
        <GallerySection />

        {/* Structured CV / Resume */}
        <ResumeSection />

        {/* Direct Contact, Social Links & Backend Contact Form */}
        <ContactSection />
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="bg-white border-t border-slate-200 py-10">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <LogoMark size={26} />
            <div className="text-sm text-slate-600">
              <span className="font-display font-semibold text-[#0F172A]">
                {PROFILE.fullName}
              </span>
              <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
              <span>© {new Date().getFullYear()} · Kathmandu, Nepal</span>
            </div>
          </div>

          <nav
            aria-label="Footer"
            className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-slate-600"
          >
            <a href="#about" className="hover:text-[#0F172A] transition-colors">
              About
            </a>
            <a href="#gallery" className="hover:text-[#0F172A] transition-colors">
              Gallery
            </a>
            <a href="#resume" className="hover:text-[#0F172A] transition-colors">
              Resume
            </a>
            <a
              href={PROFILE.cvPdfPath}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#0F172A] transition-colors"
            >
              CV (PDF)
            </a>
            <a
              href={PROFILE.socials[0].url}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#1D4ED8] transition-colors"
            >
              Instagram
            </a>
            <a
              href={PROFILE.socials[1].url}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#1D4ED8] transition-colors"
            >
              Facebook
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
