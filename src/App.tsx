import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  MotionConfig,
  useScroll,
  useTransform,
  useReducedMotion,
} from 'framer-motion';
import { ArrowDown, ArrowUp, ArrowUpRight, Download } from 'lucide-react';
import { BrandLoader } from './components/BrandLoader';
import { MonogramLogo } from './components/MonogramLogo';
import { Header } from './components/Header';
import { SkillsSection } from './components/SkillsSection';
import { PhotographySection } from './components/PhotographySection';
import { PortfolioSection } from './components/PortfolioSection';
import { ContactSection } from './components/ContactSection';
import {
  AnimatedCounter,
  CustomCursor,
  ImageMaskReveal,
  Reveal,
} from './components/MotionPrimitives';
import { KEY_HIGHLIGHTS, PROFILE } from './content/portfolio';

const FOOTER_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Photography', href: '#photography' },
  { label: 'Work & CV', href: '#projects' },
  { label: 'Contact', href: '#contact' },
];

export default function App() {
  const prefersReduced = useReducedMotion();
  const [roleIndex, setRoleIndex] = useState(0);

  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const portraitY = useTransform(heroScroll, [0, 1], ['0%', '10%']);

  useEffect(() => {
    if (prefersReduced) return;
    const timer = window.setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % PROFILE.professions.length);
    }, 2800);
    return () => window.clearInterval(timer);
  }, [prefersReduced]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#000000] text-[#FFFFFF] overflow-x-clip">
        <CustomCursor />
        <BrandLoader />
        <Header />

        <main>
          {/* HERO — Pure Black, Oversized Editorial Typography, Animated Profession */}
          <section
            id="home"
            ref={heroRef}
            className="relative min-h-[100dvh] bg-[#000000] text-[#FFFFFF] flex flex-col justify-between pt-24 sm:pt-28 pb-10 overflow-hidden"
          >
            <div className="max-w-7xl mx-auto px-5 sm:px-8 w-full flex-1 flex items-center">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center w-full py-6 lg:py-8">
                <div className="lg:col-span-7 flex flex-col items-start">
                  {/* Animated Profession Ticker */}
                  <div className="h-7 overflow-hidden mb-5 flex items-center gap-3">
                    <span className="w-8 h-[1px] bg-[#FFFFFF]" aria-hidden="true" />
                    <AnimatePresence mode="wait">
                      <motion.span
                        key={PROFILE.professions[roleIndex]}
                        initial={prefersReduced ? false : { y: 18, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={prefersReduced ? { opacity: 0 } : { y: -18, opacity: 0 }}
                        transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                        className="font-heading text-xs sm:text-[13px] font-medium uppercase tracking-[0.28em] text-[#D4D4D4]"
                      >
                        {PROFILE.professions[roleIndex]}
                      </motion.span>
                    </AnimatePresence>
                  </div>

                  {/* Oversized Hero Title */}
                  <h1 className="font-heading font-bold uppercase text-[clamp(2.75rem,7.8vw,6rem)] leading-[0.92] tracking-[-0.04em] text-[#FFFFFF]">
                    <motion.span
                      className="block"
                      initial={prefersReduced ? false : { y: 32, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ duration: 0.72, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                    >
                      Siddhant
                    </motion.span>
                    <motion.span
                      className="block text-[#FFFFFF]/88"
                      initial={prefersReduced ? false : { y: 32, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ duration: 0.72, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    >
                      Chaudhary
                    </motion.span>
                  </h1>

                  <motion.p
                    initial={prefersReduced ? false : { opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.65, delay: 0.26, ease: [0.16, 1, 0.3, 1] }}
                    className="mt-6 text-sm sm:text-base text-[#A3A3A3] max-w-xl leading-relaxed"
                  >
                    {PROFILE.heroIntro}
                  </motion.p>

                  {/* Minimal Monochrome CTAs */}
                  <motion.div
                    initial={prefersReduced ? false : { opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.65, delay: 0.34, ease: [0.16, 1, 0.3, 1] }}
                    className="mt-9 flex flex-wrap items-center gap-4"
                  >
                    <a
                      href="#photography"
                      className="inline-flex items-center gap-2 bg-[#FFFFFF] hover:bg-[#E5E5E5] text-[#000000] text-xs font-bold uppercase tracking-[0.18em] px-7 py-4 transition-colors"
                    >
                      View Gallery
                      <ArrowUpRight size={15} />
                    </a>
                    <a
                      href="#contact"
                      className="inline-flex items-center gap-2 border border-[#FFFFFF]/40 hover:border-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000] text-[#FFFFFF] text-xs font-medium uppercase tracking-[0.18em] px-7 py-4 transition-colors"
                    >
                      Get in Touch
                    </a>
                  </motion.div>
                </div>

                {/* Masked Parallax Monochrome Portrait */}
                <div className="lg:col-span-5 flex justify-center lg:justify-end">
                  <ImageMaskReveal className="w-full max-w-[390px] sm:max-w-[430px]">
                    <div
                      data-cursor="view"
                      className="relative aspect-[4/5] w-full overflow-hidden border border-[#262626] bg-[#171717] group"
                    >
                      <motion.div
                        style={{ y: prefersReduced ? 0 : portraitY }}
                        className="absolute inset-[-5%] w-[110%] h-[110%]"
                      >
                        <picture className="block w-full h-full">
                          <source srcSet={PROFILE.portrait.lgWebp} type="image/webp" />
                          <img
                            src={PROFILE.portrait.original}
                            alt={PROFILE.portrait.alt}
                            fetchPriority="high"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover object-top grayscale contrast-115 group-hover:grayscale-0 group-hover:contrast-100 transition-all duration-700 ease-out"
                          />
                        </picture>
                      </motion.div>
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#000000]/65 via-transparent to-transparent"
                      />
                      <div className="absolute inset-x-0 bottom-0 p-5 flex items-center justify-between text-[11px] uppercase tracking-[0.24em] text-[#FFFFFF]">
                        <span>{PROFILE.location}</span>
                        <span className="tabular-nums">2026</span>
                      </div>
                    </div>
                  </ImageMaskReveal>
                </div>
              </div>
            </div>

            {/* Bottom Scroll Cue */}
            <div className="max-w-7xl mx-auto px-5 sm:px-8 w-full flex items-center justify-between pt-5 border-t border-[#262626]">
              <a
                href="#about"
                className="inline-flex items-center gap-2.5 text-[11px] uppercase tracking-[0.26em] text-[#A3A3A3] hover:text-[#FFFFFF] transition-colors"
              >
                <motion.span
                  animate={prefersReduced ? undefined : { y: [0, 4, 0] }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                  className="inline-flex"
                >
                  <ArrowDown size={13} />
                </motion.span>
                Scroll to Explore
              </a>
              <span className="text-[11px] uppercase tracking-[0.24em] text-[#737373] hidden sm:inline">
                Monochrome Edition · Kathmandu
              </span>
            </div>
          </section>

          {/* ABOUT — High-Contrast Pure White Editorial Spread */}
          <section
            id="about"
            aria-labelledby="about-heading"
            className="bg-[#FFFFFF] text-[#000000] py-20 sm:py-28 lg:py-32"
          >
            <div className="max-w-7xl mx-auto px-5 sm:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
                {/* Editorial Portrait & Monogram */}
                <div className="lg:col-span-5 flex flex-col gap-6">
                  <ImageMaskReveal>
                    <div className="aspect-square w-full max-w-[420px] overflow-hidden border border-[#000000] bg-[#F5F5F5] group">
                      <picture>
                        <source srcSet={PROFILE.portrait.dpWebp} type="image/webp" />
                        <img
                          src={PROFILE.portrait.original}
                          alt={PROFILE.portrait.alt}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover object-center grayscale contrast-115 group-hover:grayscale-0 group-hover:contrast-100 group-hover:scale-[1.03] transition-all duration-700 ease-out"
                        />
                      </picture>
                    </div>
                  </ImageMaskReveal>

                  <Reveal>
                    <div className="flex items-center justify-between gap-4 max-w-[420px] pt-4 border-t border-[#000000]">
                      <MonogramLogo variant="editorial" className="text-[#000000]" />
                      <MonogramLogo variant="compact" className="text-[#000000]" />
                    </div>
                  </Reveal>
                </div>

                {/* Bold Editorial Bio & Verified Metrics */}
                <div className="lg:col-span-7 flex flex-col gap-8">
                  <Reveal>
                    <p className="text-xs font-medium uppercase tracking-[0.28em] text-[#525252] mb-3">
                      01 — Biography
                    </p>
                    <h2
                      id="about-heading"
                      className="font-heading font-bold uppercase text-4xl sm:text-5xl lg:text-[54px] tracking-[-0.03em] text-[#000000] leading-[0.98]"
                    >
                      Restraint, Contrast &amp; Honest Stories.
                    </h2>
                    <p className="mt-6 text-base text-[#171717] leading-relaxed max-w-2xl">
                      {PROFILE.aboutIntro}
                    </p>
                  </Reveal>

                  <Reveal delay={0.08}>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-6 border-t border-[#E5E5E5]">
                      <div>
                        <h3 className="font-heading text-xs font-bold uppercase tracking-[0.22em] text-[#000000] mb-2">
                          Background &amp; Football Focus
                        </h3>
                        <p className="text-sm text-[#525252] leading-relaxed">
                          {PROFILE.aboutBackground}
                        </p>
                      </div>
                      <div>
                        <h3 className="font-heading text-xs font-bold uppercase tracking-[0.22em] text-[#000000] mb-2">
                          Creative Philosophy
                        </h3>
                        <p className="text-sm text-[#525252] leading-relaxed">
                          {PROFILE.designPhilosophy}
                        </p>
                      </div>
                    </div>
                  </Reveal>

                  <Reveal delay={0.14}>
                    <dl className="grid grid-cols-2 sm:grid-cols-4 gap-6 py-8 border-y border-[#000000]">
                      {KEY_HIGHLIGHTS.map((stat) => (
                        <div key={stat.label}>
                          <dt className="text-[11px] uppercase tracking-[0.2em] text-[#525252] mb-1.5">
                            {stat.label}
                          </dt>
                          <dd className="font-heading font-bold text-3xl sm:text-4xl text-[#000000] tracking-[-0.03em]">
                            <AnimatedCounter
                              value={stat.numeric}
                              decimals={stat.decimals}
                              pad={'pad' in stat ? stat.pad : 0}
                            />
                          </dd>
                          <p className="text-[11px] text-[#737373] mt-1 leading-snug">
                            {stat.detail}
                          </p>
                        </div>
                      ))}
                    </dl>
                  </Reveal>

                  <Reveal delay={0.18}>
                    <div className="flex flex-wrap items-center gap-4">
                      <a
                        href={PROFILE.cvPdfPath}
                        download="Siddhant_Chaudhary_CV.pdf"
                        className="inline-flex items-center gap-2 bg-[#000000] hover:bg-[#171717] text-[#FFFFFF] text-xs font-bold uppercase tracking-[0.18em] px-7 py-4 transition-colors"
                      >
                        <Download size={14} />
                        Download CV (PDF)
                      </a>
                      <a
                        href="#projects"
                        className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#000000] border border-[#000000] hover:bg-[#000000] hover:text-[#FFFFFF] px-7 py-4 transition-colors"
                      >
                        View Experience
                      </a>
                    </div>
                  </Reveal>
                </div>
              </div>
            </div>
          </section>

          <SkillsSection />
          <PhotographySection />
          <PortfolioSection />
          <ContactSection />
        </main>

        {/* FOOTER — Minimal Black & White */}
        <footer className="bg-[#000000] text-[#FFFFFF] border-t border-[#262626] py-14 sm:py-16">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-[#262626]">
              <div className="md:col-span-5 flex flex-col gap-4">
                <a
                  href="#home"
                  aria-label="Siddhant Chaudhary Home"
                  className="w-fit text-[#FFFFFF]"
                >
                  <MonogramLogo variant="editorial" />
                </a>
                <p className="text-sm text-[#A3A3A3] max-w-sm leading-relaxed">
                  Graphic design, editorial photography, and visual storytelling from Kathmandu,
                  Nepal.
                </p>
              </div>

              <div className="md:col-span-4">
                <p className="text-[11px] uppercase tracking-[0.24em] text-[#737373] mb-4">
                  Index
                </p>
                <nav
                  aria-label="Footer"
                  className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm text-[#D4D4D4]"
                >
                  {FOOTER_LINKS.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      className="hover:text-[#FFFFFF] transition-colors w-fit"
                    >
                      {link.label}
                    </a>
                  ))}
                </nav>
              </div>

              <div className="md:col-span-3 flex flex-col justify-between gap-6">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.24em] text-[#737373] mb-4">
                    Social
                  </p>
                  <div className="flex flex-col gap-2.5 text-sm">
                    {PROFILE.socials.map((social) => (
                      <a
                        key={social.name}
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-[#D4D4D4] hover:text-[#FFFFFF] transition-colors w-fit"
                      >
                        {social.name}
                        <ArrowUpRight size={13} />
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <p className="text-xs text-[#737373]">
                © {new Date().getFullYear()} {PROFILE.fullName}. All rights reserved.
              </p>
              <button
                type="button"
                onClick={scrollToTop}
                className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#A3A3A3] hover:text-[#000000] hover:bg-[#FFFFFF] border border-[#333333] px-4 py-2 transition-colors cursor-pointer"
              >
                Back to Top
                <ArrowUp size={13} />
              </button>
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
