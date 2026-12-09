import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { NAV_LINKS } from '../data/siteContent';

interface NavbarProps {
  onBookVisitClick: () => void;
}

export function Navbar({ onBookVisitClick }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 18);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleMobileNavClick = (href: string) => {
    setMobileOpen(false);
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-colors duration-200 ${
        scrolled
          ? 'bg-[#061B3A]/96 backdrop-blur-md border-b border-[#D9A52E]/25 shadow-sm'
          : 'bg-[#061B3A] border-b border-white/10'
      }`}
    >
      <div className="mx-auto flex h-[64px] sm:h-[70px] lg:h-[74px] max-w-[1240px] items-center justify-between gap-3 sm:gap-8 px-4 sm:px-8">
        {/* Zone 1: Borderless Transparent Branded PNG Logo */}
        <a
          href="#home"
          aria-label="VR Designers Home"
          className="inline-flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D9A52E] rounded-sm"
        >
          <BrandLogo variant="on-dark" size="header" />
        </a>

        {/* Zone 2: Five concise single-line navigation links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-7"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative py-1 text-[0.92rem] font-medium text-[#FAF7F0]/88 transition-colors duration-150 hover:text-[#D9A52E] whitespace-nowrap shrink-0 after:absolute after:left-0 after:bottom-0 after:h-[1.5px] after:w-0 after:bg-[#D9A52E] after:transition-all after:duration-200 hover:after:w-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D9A52E] rounded-sm"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Compact clear CTA + Mobile Drawer trigger */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={onBookVisitClick}
            className="cta-gold-shimmer inline-flex items-center justify-center rounded-lg px-3.5 sm:px-5 py-2 sm:py-2.5 text-[0.8rem] sm:text-[0.875rem] font-bold text-[#061B3A] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FAF7F0]"
          >
            Get Quotation
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex lg:hidden h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-lg border border-white/15 text-[#FAF7F0] hover:border-[#D9A52E]/60 hover:text-[#D9A52E] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A52E]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-white/10 bg-[#061B3A] px-5 pb-6 pt-3">
          <nav aria-label="Mobile Navigation" className="flex flex-col divide-y divide-white/10">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleMobileNavClick(link.href);
                }}
                className="py-3.5 text-base font-medium text-[#FAF7F0]/90 hover:text-[#D9A52E] transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onBookVisitClick();
            }}
            className="cta-gold-shimmer mt-4 w-full rounded-lg px-5 py-3 text-sm font-bold text-[#061B3A]"
          >
            Get Quotation
          </button>
        </div>
      )}
    </header>
  );
}
