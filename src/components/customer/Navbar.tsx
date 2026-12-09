import React, { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, MessageCircle, Phone } from 'lucide-react';
import { useStoreWhatsApp } from '@/hooks/useStoreWhatsApp';

const HERO_NAVBAR_THRESHOLD = 96;

export const Navbar: React.FC = () => {
  const location = useLocation();
  const isHomePage = location.pathname === '/';
  const headerRef = useRef<HTMLElement | null>(null);
  const [mobileMenuPath, setMobileMenuPath] = useState<string | null>(null);
  const [isOverHero, setIsOverHero] = useState(true);
  const { buildWhatsAppUrl } = useStoreWhatsApp();

  const generalWhatsAppUrl = buildWhatsAppUrl({ type: 'GENERAL' });
  const mobileMenuOpen = mobileMenuPath === location.pathname;
  const setMobileMenuOpen = (open: boolean) => {
    setMobileMenuPath(open ? location.pathname : null);
  };

  // Lock body scroll when mobile navigation drawer is active
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (!isHomePage) return;

    const updateNavbarState = () => {
      const heroEl = document.getElementById('hero-section');

      if (!heroEl) {
        setIsOverHero(window.scrollY < window.innerHeight - HERO_NAVBAR_THRESHOLD);
        return;
      }

      const heroRect = heroEl.getBoundingClientRect();
      setIsOverHero(heroRect.bottom > HERO_NAVBAR_THRESHOLD);
    };

    const rafId = requestAnimationFrame(updateNavbarState);
    window.addEventListener('scroll', updateNavbarState, { passive: true });
    window.addEventListener('resize', updateNavbarState, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', updateNavbarState);
      window.removeEventListener('resize', updateNavbarState);
    };
  }, [isHomePage]);

  useEffect(() => {
    const el = headerRef.current;
    if (!el || typeof window === 'undefined') return;

    const syncNavbarHeight = () => {
      if (mobileMenuOpen) return;
      const measured = Math.round(el.getBoundingClientRect().height);
      if (measured > 0) {
        document.documentElement.style.setProperty('--navbar-height', `${measured}px`);
      }
    };

    syncNavbarHeight();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncNavbarHeight) : null;
    ro?.observe(el);
    el.addEventListener('transitionend', syncNavbarHeight);
    window.addEventListener('resize', syncNavbarHeight, { passive: true });

    return () => {
      ro?.disconnect();
      el.removeEventListener('transitionend', syncNavbarHeight);
      window.removeEventListener('resize', syncNavbarHeight);
    };
  }, [mobileMenuOpen, isOverHero, isHomePage]);

  const isHeroOverlay = isHomePage && isOverHero && !mobileMenuOpen;

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'Collections', path: '/products' },
    { label: 'Schemes', path: '/schemes' },
    { label: 'DigiGold', path: '/digigold' },
    { label: 'DigiSilver', path: '/digisilver' },
    { label: 'About Us', path: '/about' },
    { label: 'Contact', path: '/contact' },
  ];

  return (
    <header
      ref={headerRef}
      className={`${
        isHomePage ? 'fixed top-0 left-0 right-0' : 'sticky top-0'
      } z-40 transition-all duration-300 ease-out w-full max-w-full overflow-x-clip ${
        isHeroOverlay
          ? 'bg-transparent border-b border-transparent shadow-none'
          : 'bg-burgundy-900/95 backdrop-blur-md border-b border-gold-500/35 shadow-luxury'
      }`}
    >
      {/* Subtle top gradient scrim so navbar text remains legible over the hero */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 bg-gradient-to-b from-burgundy-950/75 via-burgundy-950/30 to-transparent transition-opacity duration-300 ${
          isHeroOverlay ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Main Brand Header with Inline Navigation Bar */}
      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-2.5 min-[360px]:px-4 sm:px-6 lg:px-6 xl:px-8">
        <div
          className={`flex items-center justify-between gap-1.5 sm:gap-2.5 lg:gap-2 xl:gap-3 transition-all duration-300 ${
            isHeroOverlay
              ? 'h-[76px] sm:h-[88px] lg:h-[92px] pt-1.5 sm:pt-2'
              : 'h-[68px] sm:h-[76px] lg:h-[80px]'
          }`}
        >
          {/* Left: Brand Identity with Official Logo */}
          <Link
            to="/"
            className="flex items-center gap-1.5 min-[360px]:gap-2 min-[420px]:gap-2.5 sm:gap-3 group shrink sm:shrink-0 min-w-0 mr-1 xl:mr-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 rounded-lg"
          >
            <div className="relative w-8 h-8 min-[360px]:w-9 min-[360px]:h-9 min-[420px]:w-11 min-[420px]:h-11 sm:w-12 sm:h-12 md:w-[52px] md:h-[52px] lg:w-[50px] lg:h-[50px] xl:w-14 xl:h-14 rounded-full overflow-hidden border-2 border-gold-400 shadow-luxury-gold group-hover:scale-105 group-hover:border-gold-300 transition-all duration-300 bg-burgundy-950 shrink-0">
              <img
                src="/logo.jpg"
                alt="Sri Ramas Jewellery Official Logo"
                className="w-full h-full object-cover object-center scale-[1.08] rounded-full"
              />
            </div>
            <div className={`flex flex-col min-w-0 ${isHeroOverlay ? 'drop-shadow-[0_1px_2px_rgba(0,0,0,0.65)]' : ''}`}>
              <span className="font-serif text-[11px] min-[360px]:text-xs min-[420px]:text-[13.5px] sm:text-base md:text-[17px] lg:text-sm xl:text-[17px] 2xl:text-lg font-bold tracking-tight min-[420px]:tracking-wide xl:tracking-wider text-gold-100 group-hover:text-gold-300 transition-colors whitespace-nowrap leading-tight">
                SRI RAMAS JEWELLERY
              </span>
              <div className="flex items-center gap-1 min-[420px]:gap-1.5 text-[9px] min-[360px]:text-[9.5px] sm:text-[10px] lg:text-[9px] xl:text-[10.5px] text-gold-300/90 font-medium leading-none mt-0.5 whitespace-nowrap">
                <span className="hidden min-[420px]:inline font-serif">ஸ்ரீ ரமாஸ் ஜுவல்லரி</span>
                <span className="hidden min-[420px]:inline text-gold-600">•</span>
                <span className="tracking-wider uppercase text-gold-400">SINCE 1987</span>
              </div>
            </div>
          </Link>

          {/* Center: Desktop Navigation Bar (Compact at lg 1024px, spacious at xl 1280px) */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center justify-center flex-1 min-w-0 mx-1 xl:mx-2 gap-0.5 xl:gap-1.5 2xl:gap-3"
          >
            {navLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                className={({ isActive }) =>
                  `px-2 xl:px-3 2xl:px-3.5 py-1.5 rounded-full text-[12.5px] xl:text-[14.5px] 2xl:text-[15px] font-semibold tracking-wide whitespace-nowrap transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 ${
                    isActive
                      ? 'border border-gold-400/90 text-gold-200 font-bold bg-gold-500/10 shadow-sm'
                      : 'text-gold-100/90 hover:text-gold-300 hover:bg-burgundy-950/40'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* Right: Actions */}
          <div className="flex items-center gap-1 min-[360px]:gap-1.5 sm:gap-2.5 shrink-0 ml-auto lg:ml-1">
            <a
              href={generalWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center justify-center gap-1.5 px-3.5 py-2 xl:px-5 xl:py-2 rounded-full bg-gradient-to-r from-[#F4D98C] via-[#E5BC58] to-[#CAA034] text-burgundy-950 font-bold text-[11px] xl:text-xs uppercase tracking-wider shadow-luxury-gold hover:brightness-[1.05] hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 active:scale-95 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-300 shrink-0"
            >
              <Phone className="w-3.5 h-3.5 shrink-0 fill-current" />
              <span>ENQUIRE NOW</span>
            </a>

            {/* Mobile Compact Enquire Button */}
            <a
              href={generalWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="sm:hidden inline-flex items-center justify-center gap-1 px-2.5 py-1.5 min-h-[34px] rounded-full bg-gradient-to-r from-[#F4D98C] to-[#E5BC58] text-burgundy-950 font-bold text-[10px] uppercase tracking-wide shadow-sm active:scale-95 transition-transform shrink-0 whitespace-nowrap"
              aria-label="Enquire on WhatsApp"
            >
              <Phone className="w-3 h-3 fill-current shrink-0" />
              <span>Enquire</span>
            </a>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-drawer"
              className={`p-2 min-w-[38px] min-h-[38px] inline-flex items-center justify-center rounded-lg text-gold-200 hover:text-gold-100 transition-all duration-200 lg:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 shrink-0 ${
                isHeroOverlay ? 'hover:bg-burgundy-950/50' : 'hover:bg-burgundy-800'
              }`}
              aria-label="Toggle navigation"
            >
              {mobileMenuOpen ? <X className="w-5 h-5 shrink-0" /> : <Menu className="w-5 h-5 shrink-0" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer with Smooth Enter/Exit Transition */}
      {mobileMenuOpen && (
        <div
          aria-hidden="true"
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-0 bg-black/60 backdrop-blur-sm lg:hidden transition-opacity"
        />
      )}

      <div
        id="mobile-nav-drawer"
        aria-hidden={!mobileMenuOpen}
        className={`relative z-10 lg:hidden bg-burgundy-950/98 backdrop-blur-md transition-all duration-300 ease-out overflow-hidden ${
          mobileMenuOpen
            ? 'max-h-[82vh] overflow-y-auto opacity-100 border-t border-gold-700/40 p-4 space-y-4 shadow-2xl visible'
            : 'max-h-0 opacity-0 border-t-0 p-0 pointer-events-none invisible'
        }`}
      >
        <div className="grid grid-cols-1 min-[360px]:grid-cols-2 sm:grid-cols-3 gap-2">
          {navLinks.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              tabIndex={mobileMenuOpen ? 0 : -1}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all flex items-center min-h-[44px] ${
                  isActive
                    ? 'bg-gold-500/20 text-gold-300 font-bold border-l-2 border-gold-400'
                    : 'text-gold-100/90 hover:text-gold-200 hover:bg-burgundy-900'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </div>

        <div className="pt-2 border-t border-gold-800/50 flex flex-col gap-2">
          <a
            href={generalWhatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={mobileMenuOpen ? 0 : -1}
            onClick={() => setMobileMenuOpen(false)}
            className="w-full py-2.5 rounded-lg bg-brand-gold-gradient text-burgundy-950 font-bold text-xs uppercase tracking-wider text-center shadow-luxury active:scale-[0.98] transition-all inline-flex items-center justify-center gap-1.5"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Enquire on WhatsApp</span>
          </a>
          <div className="flex items-center justify-end text-xs text-gold-300/80 px-2 pt-1">
            <Link
              to="/admin/login"
              tabIndex={mobileMenuOpen ? 0 : -1}
              onClick={() => setMobileMenuOpen(false)}
              className="hover:text-gold-200 text-[11px] underline"
            >
              Staff Portal
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
};
