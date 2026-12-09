import React from 'react';
import { Smartphone, Sparkles, TrendingUp, ShieldCheck, BellRing } from 'lucide-react';
import digigoldExplainerVideo from '@/assets/digigold-explainer.mp4';
import digigoldPoster from '@/assets/digigold-video-poster.jpg';
import { ScrollReveal } from '@/components/motion';

export const PLAY_STORE_URL =
  'https://play.google.com/store/apps/details?id=com.atts.sriramasjewellery&hl=en';
export const APP_STORE_URL =
  'https://apps.apple.com/in/app/sri-ramas-jewellery/id6835411382';

type AppPromotionVariant = 'featured' | 'subtle' | 'footer';
type AppPromotionContext = 'default' | 'digigold' | 'digisilver' | 'schemes';

interface AppPromotionSectionProps {
  variant?: AppPromotionVariant;
  context?: AppPromotionContext;
  className?: string;
}

const GooglePlayIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
    <path fill="#4285F4" d="M3.61 1.814L13.793 12 3.61 22.186a1.76 1.76 0 0 1-.46-1.2V3.014c0-.465.17-.88.46-1.2z" />
    <path fill="#34A853" d="M17.248 8.545L13.793 12l3.455 3.455 3.904-2.228c.832-.475.832-1.98 0-2.454l-3.904-2.228z" />
    <path fill="#FBBC05" d="M3.61 22.186L13.793 12l3.455 3.455-12.162 6.942c-.575.328-1.158.198-1.476-.211z" />
    <path fill="#EA4335" d="M17.248 8.545L5.086 1.603c-.318-.409-.901-.539-1.476-.211L13.793 12l3.455-3.455z" />
  </svg>
);

const AppleStoreIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
    <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
  </svg>
);

interface StoreButtonsProps {
  compact?: boolean;
  tone?: 'dark' | 'burgundy';
  size?: 'default' | 'lg';
  mobileTwoCol?: boolean;
}

const StoreDownloadButtons: React.FC<StoreButtonsProps> = ({
  compact = false,
  tone = 'dark',
  size = 'default',
  mobileTwoCol = false,
}) => {
  const buttonSurface =
    tone === 'burgundy'
      ? 'bg-[#4B0B18] hover:bg-[#380711] border-[#D4AF37]/50 hover:border-[#D4AF37]'
      : 'bg-[#140307] hover:bg-[#23060C] border-[#C49A3A]/60 hover:border-[#F5DE9C]';

  const paddingClass = compact
    ? 'px-3.5 py-2 rounded-xl gap-2.5'
    : size === 'lg'
      ? mobileTwoCol
        ? 'min-h-[48px] sm:h-[52px] px-2.5 sm:px-5 rounded-xl gap-2 sm:gap-3 w-full sm:w-auto sm:min-w-[168px] justify-center sm:justify-start'
        : 'h-[52px] px-5 rounded-xl gap-3 min-w-[168px] justify-center sm:justify-start'
      : 'px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl gap-2.5';

  const iconClass = compact
    ? 'w-4 h-4 shrink-0'
    : size === 'lg' && mobileTwoCol
      ? 'w-4 h-4 sm:w-5 sm:h-5 shrink-0'
      : 'w-5 h-5 shrink-0';

  const subTextClass =
    size === 'lg' && !compact
      ? 'block text-[8.5px] sm:text-[9.5px] uppercase tracking-wider text-gold-200/90 font-semibold whitespace-nowrap'
      : 'block text-[9px] uppercase tracking-wider text-gold-300/90 font-semibold';

  const titleClass = compact
    ? 'text-xs'
    : size === 'lg'
      ? mobileTwoCol
        ? 'text-[13px] sm:text-[15px] whitespace-nowrap'
        : 'text-sm sm:text-[15px]'
      : 'text-xs sm:text-sm';

  return (
    <div
      className={
        mobileTwoCol
          ? 'grid grid-cols-2 sm:flex sm:flex-wrap items-stretch sm:items-center gap-2 sm:gap-3.5 md:gap-4 w-full sm:w-auto'
          : `flex flex-wrap items-center ${
              compact ? 'gap-2.5' : size === 'lg' ? 'gap-3.5 sm:gap-4' : 'gap-3 sm:gap-3.5'
            }`
      }
    >
      <a
        href={PLAY_STORE_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Download Sri Ramas Jewellery app on Google Play"
        className={`group inline-flex items-center text-white border shadow-md hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] ${buttonSurface} ${paddingClass}`}
      >
        <GooglePlayIcon className={iconClass} />
        <div className="text-left leading-tight">
          <span className={subTextClass}>GET IT ON</span>
          <span className={`block font-bold tracking-tight text-white ${titleClass}`}>
            Google Play
          </span>
        </div>
      </a>

      <a
        href={APP_STORE_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Download Sri Ramas Jewellery app on Apple App Store"
        className={`group inline-flex items-center text-white border shadow-md hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] ${buttonSurface} ${paddingClass}`}
      >
        <AppleStoreIcon className={`${iconClass} text-white`} />
        <div className="text-left leading-tight">
          <span className={subTextClass}>Download on the</span>
          <span className={`block font-bold tracking-tight text-white ${titleClass}`}>
            App Store
          </span>
        </div>
      </a>
    </div>
  );
};

const CONTEXT_COPY: Record<AppPromotionContext, { badge: string; heading: string; description: string }> = {
  default: {
    badge: 'OFFICIAL MOBILE APP',
    heading: 'Sri Ramas Jewellery in Your Pocket',
    description:
      'Download our official mobile app on Android and iPhone to track live gold & silver rates, view your savings schemes, and follow DigiGold & DigiSilver updates anytime.',
  },
  digigold: {
    badge: 'MANAGE DIGIGOLD ON MOBILE',
    heading: 'Track 22K DigiGold Rates & Savings on the Go',
    description:
      'Get live 22K gold rate updates, calculate savings weight anytime, and manage your Sri Ramas Jewellery plans easily from our official mobile app.',
  },
  digisilver: {
    badge: 'MANAGE DIGISILVER ON MOBILE',
    heading: 'Follow Live Silver Rates Anytime on Our App',
    description:
      'Check today’s showroom silver rate, explore silver articles, and keep your Sri Ramas Jewellery savings right at your fingertips on Android and iPhone.',
  },
  schemes: {
    badge: 'TRACK YOUR SAVINGS SCHEMES',
    heading: 'Stay Connected With Your Jewellery Schemes',
    description:
      'Check live bullion rates, follow your monthly savings plans, and receive showroom updates conveniently with the Sri Ramas Jewellery mobile app.',
  },
};

export const AppPromotionSection: React.FC<AppPromotionSectionProps> = ({
  variant = 'featured',
  context = 'default',
  className = '',
}) => {
  const copy = CONTEXT_COPY[context];
  const isDigiGoldVideoLayout = variant === 'featured' && context === 'digigold';

  if (variant === 'footer') {
    return (
      <div className={`pt-2 space-y-2 ${className}`}>
        <div className="inline-flex items-center gap-1.5 text-xs font-serif font-bold uppercase tracking-wider text-[#F5DE9C]">
          <Smartphone className="w-3.5 h-3.5 text-[#C49A3A] shrink-0" />
          <span>Download Our Mobile App</span>
        </div>
        <StoreDownloadButtons compact />
      </div>
    );
  }

  if (variant === 'subtle') {
    return (
      <ScrollReveal variant="fade-up" immediate className={className}>
        <section
          aria-label="Download Sri Ramas Jewellery Mobile App"
          className="rounded-2xl border border-[#C49A3A]/45 bg-gradient-to-r from-[#FAF3E5] via-[#FFFDF8] to-[#F4E8D3] p-5 sm:p-7 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-5"
        >
          <div className="space-y-1.5 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#8C6018]">
              <Smartphone className="w-3.5 h-3.5 text-[#8C6018]" />
              <span>{copy.badge}</span>
            </span>
            <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#380711]">
              {copy.heading}
            </h3>
            <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
              {copy.description}
            </p>
          </div>
          <div className="shrink-0">
            <StoreDownloadButtons />
          </div>
        </section>
      </ScrollReveal>
    );
  }

  if (isDigiGoldVideoLayout) {
    return (
      <ScrollReveal variant="fade-up" className={className}>
        <section
          aria-label="Sri Ramas Jewellery Mobile App"
          className="relative py-6 sm:py-10 lg:py-12 px-1 sm:px-2 border-t border-[#D4AF37]/35"
        >
          <div className="grid grid-cols-1 md:grid-cols-[minmax(0,56fr)_minmax(0,44fr)] lg:grid-cols-[minmax(0,58fr)_minmax(0,42fr)] gap-5 md:gap-x-7 md:gap-y-5 lg:gap-x-12 xl:gap-x-14 items-center">
            {/* 1. Introduction & Feature Highlights */}
            <div className="space-y-4 sm:space-y-5 min-w-0 md:col-start-1 md:row-start-1 md:self-end">
              <div className="inline-flex items-center gap-2 px-3 sm:px-3.5 py-1.5 rounded-full bg-[#FAF4E4] border border-[#D4AF37]/45 text-[#8C6018] text-[11px] font-bold uppercase tracking-[0.14em] sm:tracking-[0.18em]">
                <Smartphone className="w-3.5 h-3.5 text-[#C39A2E] shrink-0" />
                <span>{copy.badge}</span>
              </div>

              <div className="space-y-2.5 sm:space-y-3">
                <h2 className="font-serif text-[clamp(1.375rem,5.5vw,2.25rem)] md:text-[28px] xl:text-[36px] font-bold text-[#4B0B18] leading-[1.2] tracking-tight">
                  Track Your 22K DigiGold Savings{' '}
                  <span className="lg:block">Anytime, Anywhere</span>
                </h2>
                <div
                  aria-hidden="true"
                  className="w-14 sm:w-16 h-[2px] bg-gradient-to-r from-[#D4AF37] to-[#D4AF37]/15 rounded-full"
                />
                <p className="text-[14.5px] sm:text-[15px] text-stone-700 sm:text-stone-600 leading-relaxed max-w-lg">
                  {copy.description}
                </p>
              </div>

              {/* Feature Highlights */}
              <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-1 lg:grid-cols-3 gap-2 sm:gap-2.5 xl:gap-3 items-stretch">
                <div className="h-full flex items-center gap-2.5 rounded-xl bg-[#FAF6EB] hover:bg-[#F5EEDB] px-3.5 py-2.5 sm:py-3 text-[13px] sm:text-xs xl:text-[12.5px] font-semibold text-[#4B0B18] transition-all duration-200 hover:-translate-y-0.5">
                  <TrendingUp className="w-4 h-4 text-[#C39A2E] shrink-0" />
                  <span className="leading-snug">Live Gold &amp; Silver Rates</span>
                </div>
                <div className="h-full flex items-center gap-2.5 rounded-xl bg-[#FAF6EB] hover:bg-[#F5EEDB] px-3.5 py-2.5 sm:py-3 text-[13px] sm:text-xs xl:text-[12.5px] font-semibold text-[#4B0B18] transition-all duration-200 hover:-translate-y-0.5">
                  <ShieldCheck className="w-4 h-4 text-[#C39A2E] shrink-0" />
                  <span className="leading-snug">Schemes &amp; Digi Savings</span>
                </div>
                <div className="h-full flex items-center gap-2.5 rounded-xl bg-[#FAF6EB] hover:bg-[#F5EEDB] px-3.5 py-2.5 sm:py-3 text-[13px] sm:text-xs xl:text-[12.5px] font-semibold text-[#4B0B18] transition-all duration-200 hover:-translate-y-0.5">
                  <BellRing className="w-4 h-4 text-[#C39A2E] shrink-0" />
                  <span className="leading-snug">Latest Showroom Alerts</span>
                </div>
              </div>
            </div>

            {/* 2. Video Container (Below features on mobile; Right column spanning both rows on md+) */}
            <div className="flex flex-col items-center md:items-end min-w-0 md:col-start-2 md:row-start-1 md:row-span-2">
              <div
                className="w-full"
                style={{
                  maxWidth: 'min(100%, 380px, calc(82svh * 9 / 16))',
                }}
              >
                <div className="relative w-full aspect-[9/16] rounded-[18px] sm:rounded-[22px] border border-[#D4AF37]/80 overflow-hidden bg-black shadow-md sm:shadow-[0_18px_42px_-14px_rgba(75,11,24,0.22)]">
                  <video
                    src={digigoldExplainerVideo}
                    poster={digigoldPoster}
                    preload="metadata"
                    playsInline
                    controls
                    className="w-full h-full object-contain bg-black"
                  />
                </div>
                <p className="mt-2.5 sm:mt-3 text-center font-serif text-[12.5px] sm:text-[13px] font-medium tracking-wide text-[#4B0B18]/85">
                  Experience Sri Ramas DigiGold on Mobile
                </p>
              </div>
            </div>

            {/* 3. App Download Heading & Horizontal 2-Col Buttons (Below Video on mobile; Left column below features on md+) */}
            <div className="pt-1 space-y-2.5 min-w-0 md:col-start-1 md:row-start-2 md:self-start">
              <p className="text-[12px] sm:text-[11px] uppercase tracking-[0.14em] sm:tracking-[0.18em] font-bold text-stone-600 sm:text-stone-500 text-center sm:text-left">
                Available for Android &amp; iOS
              </p>
              <StoreDownloadButtons tone="burgundy" size="lg" mobileTwoCol />
            </div>
          </div>
        </section>
      </ScrollReveal>
    );
  }

  return (
    <ScrollReveal variant="fade-up" immediate className={className}>
      <section
        aria-label="Sri Ramas Jewellery Mobile App"
        className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-[#C49A3A]/55 bg-gradient-to-br from-[#2B040A] via-[#410712] to-[#1E0206] text-gold-100 p-6 sm:p-8 lg:p-10 shadow-luxury"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#C49A3A]/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-[#C49A3A]/10 blur-3xl"
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Content Column */}
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-gold-400/15 border border-gold-400/40 text-gold-300 text-[11px] font-bold uppercase tracking-widest">
              <Smartphone className="w-3.5 h-3.5 text-gold-400 shrink-0" />
              <span>{copy.badge}</span>
            </div>

            <div className="space-y-2.5">
              <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#FCE7B2] leading-tight">
                {copy.heading}
              </h2>
              <p className="text-xs sm:text-sm md:text-base text-gold-100/90 leading-relaxed max-w-2xl font-light">
                {copy.description}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs text-gold-100">
              <div className="flex items-center gap-2 bg-white/5 border border-gold-400/20 rounded-xl px-3 py-2">
                <TrendingUp className="w-4 h-4 text-gold-400 shrink-0" />
                <span>Live Gold &amp; Silver Rates</span>
              </div>
              <div className="flex items-center gap-2 bg-white/5 border border-gold-400/20 rounded-xl px-3 py-2">
                <ShieldCheck className="w-4 h-4 text-gold-400 shrink-0" />
                <span>Schemes &amp; Digi Savings</span>
              </div>
              <div className="flex items-center gap-2 bg-white/5 border border-gold-400/20 rounded-xl px-3 py-2">
                <BellRing className="w-4 h-4 text-gold-400 shrink-0" />
                <span>Latest Showroom Alerts</span>
              </div>
            </div>

            <div className="pt-1 space-y-2">
              <p className="text-[11px] uppercase tracking-wider font-semibold text-gold-300/90">
                Available for Android &amp; iOS
              </p>
              <StoreDownloadButtons />
            </div>
          </div>

          {/* Right Luxury Mobile App Visual Preview (hidden on mobile and tablet views; shown on lg+ desktop) */}
          <div className="lg:col-span-5 hidden lg:flex justify-center lg:justify-end">
            <div className="w-full max-w-[270px] rounded-[2rem] border-2 border-[#C49A3A]/70 bg-gradient-to-b from-[#170306] via-[#2A050D] to-[#140205] p-4 shadow-2xl space-y-3.5">
              <div className="flex items-center justify-between border-b border-[#C49A3A]/25 pb-2.5">
                <div className="flex items-center gap-2.5">
                  <img
                    src="/logo.jpg"
                    alt="Sri Ramas Jewellery App Icon"
                    className="w-9 h-9 rounded-full object-cover border border-[#C49A3A]"
                  />
                  <div className="leading-tight">
                    <span className="block font-serif text-xs font-bold text-[#FCE7B2]">
                      Sri Ramas
                    </span>
                    <span className="block text-[10px] text-gold-300/80">
                      Since 1987 • Thanjavur
                    </span>
                  </div>
                </div>
                <Sparkles className="w-4 h-4 text-gold-400" />
              </div>

              <div className="rounded-xl bg-[#FAF3E5] text-[#380711] p-3 space-y-1.5 border border-[#C49A3A]/40">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#8C6018]">
                  Showroom Convenience
                </span>
                <p className="font-serif font-bold text-sm leading-snug">
                  Live Bullion Rates, Collections &amp; Savings Plans
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px] text-gold-200">
                <div className="rounded-xl bg-white/5 border border-gold-400/25 p-2.5 text-center">
                  <span className="block font-serif font-bold text-[#FCE7B2]">22K / 18K</span>
                  <span className="text-[10px] text-gold-300/80">Gold Updates</span>
                </div>
                <div className="rounded-xl bg-white/5 border border-gold-400/25 p-2.5 text-center">
                  <span className="block font-serif font-bold text-[#FCE7B2]">Silver &amp; Schemes</span>
                  <span className="text-[10px] text-gold-300/80">Easy Tracking</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </ScrollReveal>
  );
};
