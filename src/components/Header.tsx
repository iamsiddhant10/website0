import { useState, useEffect } from 'react';
import { motion, AnimatePresence, useScroll, useSpring, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { MonogramLogo } from './MonogramLogo';

const NAV_LINKS = [
  { id: 'home', label: 'Home', href: '#home' },
  { id: 'about', label: 'About', href: '#about' },
  { id: 'skills', label: 'Capabilities', href: '#skills' },
  { id: 'photography', label: 'Photography', href: '#photography' },
  { id: 'projects', label: 'Work & CV', href: '#projects' },
];

const ALL_SECTIONS = [...NAV_LINKS, { id: 'contact', label: 'Contact', href: '#contact' }];

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState('home');
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    const syncActiveSection = () => {
      setScrolled(window.scrollY > 32);
      const probeY = window.scrollY + window.innerHeight * 0.35;
      let current = ALL_SECTIONS[0].id;
      for (const link of ALL_SECTIONS) {
        const el = document.getElementById(link.id);
        if (el && el.offsetTop <= probeY) {
          current = link.id;
        }
      }
      setActiveId(current);
    };

    syncActiveSection();
    window.addEventListener('scroll', syncActiveSection, { passive: true });
    return () => window.removeEventListener('scroll', syncActiveSection);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [menuOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth >= 1024) setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 text-[#FFFFFF] ${
        scrolled || menuOpen
          ? 'bg-[#000000]/90 backdrop-blur-md border-b border-[#262626]'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      {/* Monochrome Scroll Progress Hairline */}
      <motion.div
        aria-hidden="true"
        style={{
          scaleX: prefersReduced ? scrollYProgress : smoothProgress,
          transformOrigin: '0% 50%',
        }}
        className="absolute top-0 left-0 right-0 h-[1.5px] bg-[#FFFFFF] z-20"
      />

      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <a
          href="#home"
          onClick={() => setMenuOpen(false)}
          className="inline-flex items-center text-[#FFFFFF] whitespace-nowrap shrink-0"
          aria-label="Siddhant Chaudhary Home"
        >
          <MonogramLogo variant="horizontal" />
        </a>

        {/* Zone 2: 5 Primary Single-Line Nav Links */}
        <nav
          aria-label="Primary"
          className="hidden lg:flex items-center gap-7 text-xs font-medium uppercase tracking-[0.16em] text-[#A3A3A3]"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeId === link.id;
            return (
              <a
                key={link.href}
                href={link.href}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-2 transition-colors whitespace-nowrap shrink-0 ${
                  isActive ? 'text-[#FFFFFF]' : 'hover:text-[#FFFFFF]'
                }`}
              >
                {link.label}
                {isActive && (
                  <motion.span
                    layoutId="bw-nav-underline"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute left-0 right-0 bottom-0 h-[1.5px] bg-[#FFFFFF]"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary Action + Mobile Menu Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#contact"
            className={`hidden lg:inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] px-4 py-2 border transition-colors whitespace-nowrap shrink-0 ${
              activeId === 'contact'
                ? 'bg-[#FFFFFF] text-[#000000] border-[#FFFFFF]'
                : 'border-[#FFFFFF]/40 text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000] hover:border-[#FFFFFF]'
            }`}
          >
            Contact
            <ArrowUpRight size={13} />
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 border border-[#333333] bg-[#000000]/80 text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000] transition-colors shrink-0 cursor-pointer"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            {menuOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            id="mobile-menu"
            aria-label="Mobile"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="lg:hidden bg-[#000000] border-b border-[#262626] px-5 pb-8 pt-3 max-h-[calc(100dvh-64px)] overflow-y-auto"
          >
            <div className="flex flex-col divide-y divide-[#262626]">
              {ALL_SECTIONS.map((link, idx) => {
                const isActive = activeId === link.id;
                return (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className={`py-4 font-heading text-lg uppercase tracking-[0.06em] flex items-center justify-between transition-colors ${
                      isActive ? 'text-[#FFFFFF] font-bold' : 'text-[#A3A3A3] hover:text-[#FFFFFF]'
                    }`}
                  >
                    <span>{link.label}</span>
                    <span className="font-mono text-xs tabular-nums text-[#737373]">
                      0{idx + 1}
                    </span>
                  </a>
                );
              })}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
