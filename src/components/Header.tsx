import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { label: 'About Me', href: '#hero' },
    { label: 'Personal Projects', href: '#projects' },
    { label: 'Contact Me', href: '#contact' },
  ];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    if (mobileMenuOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    const target = document.querySelector(href);
    if (target) {
      window.history.pushState(null, '', href);
      const top = target.getBoundingClientRect().top + window.scrollY - 64;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }
  };

  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="fixed top-0 left-0 right-0 z-40 border-b border-white/[0.07] bg-[#050506]/90 backdrop-blur-xl select-none"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand Monogram with Circular Profile Icon */}
        <a
          href="#hero"
          onClick={(e) => handleNavClick(e, '#hero')}
          className="flex items-center gap-3 group focus:outline-none shrink-0 whitespace-nowrap"
        >
          <img
            src="/profile-icon.jpg"
            alt="Matthew Profile Icon"
            className="w-8 h-8 rounded-full object-cover border border-white/20 group-hover:border-white/60 transition-colors duration-300 shrink-0"
          />
          <div className="flex flex-col leading-tight">
            <span className="font-display text-xs font-semibold tracking-[0.22em] text-white uppercase">
              MATTHEW
            </span>
            <span className="font-mono text-[10px] text-zinc-500 tracking-widest">
              HKPOLYU // DSAI
            </span>
          </div>
        </a>

        {/* Desktop Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-2 lg:gap-3 text-xs tracking-wide"
        >
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => handleNavClick(e, item.href)}
              className="px-3.5 py-2 rounded-full border border-transparent hover:border-white/15 hover:bg-white/[0.05] text-zinc-400 hover:text-white transition-all font-medium whitespace-nowrap"
            >
              <span>{item.label}</span>
            </a>
          ))}
        </nav>

        {/* Mobile Hamburger Toggle (44x44 touch target) */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-nav-menu"
          className="md:hidden w-11 h-11 rounded-xl border border-white/15 bg-white/[0.04] hover:bg-white/[0.1] flex flex-col items-center justify-center gap-1.5 text-white transition-colors shrink-0"
        >
          <span
            className={`w-5 h-0.5 bg-white rounded-full transition-transform duration-200 ${
              mobileMenuOpen ? 'translate-y-2 rotate-45' : ''
            }`}
          />
          <span
            className={`w-5 h-0.5 bg-white rounded-full transition-opacity duration-200 ${
              mobileMenuOpen ? 'opacity-0' : 'opacity-100'
            }`}
          />
          <span
            className={`w-5 h-0.5 bg-white rounded-full transition-transform duration-200 ${
              mobileMenuOpen ? '-translate-y-2 -rotate-45' : ''
            }`}
          />
        </button>
      </div>

      {/* Mobile Dropdown Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.nav
            id="mobile-nav-menu"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden overflow-hidden border-t border-white/[0.08] bg-[#070709]/95 backdrop-blur-xl"
          >
            <div className="px-4 py-3 flex flex-col gap-1">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.href)}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl flex items-center justify-between text-sm font-medium text-zinc-300 hover:text-white hover:bg-white/[0.06] transition-colors"
                >
                  <span>{item.label}</span>
                  <span className="font-mono text-xs text-zinc-500">→</span>
                </a>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
