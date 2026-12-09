import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, CheckCircle2 } from 'lucide-react';
import { ScrollReveal } from '@/components/motion';

export const FounderLegacySection: React.FC = () => {
  const [selectedLanguage, setSelectedLanguage] = useState<'ta' | 'en'>('ta');

  const englishStory = {
    quote:
      'Since 1987, forever committed to purity in gold, honesty in pricing, and the trust of generations. Your Sri Ramas — the pride of good fortune.',
    founder: 'S. R. VASU',
    role: 'Founder',
    designation: 'The Legacy Behind Sri Ramas',
    heading: 'A Legacy Built on Pure Trust',
    caption: 'Master Crafted in Thanjavur Since 1987',
  };

  const tamilStory = {
    quote:
      '1987 முதல் என்றும் தங்கத்தில் தூய்மை, விலையில் நேர்மை, தலைமுறையின் நம்பிக்கை. கைராசியின் பேராசியான உங்கள் ஸ்ரீ ரமாஸ்.',
    founder: 'S. R. VASU',
    role: 'Founder',
    designation: 'The Legacy Behind Sri Ramas',
    heading: 'தலைமுறை கடந்த நம்பிக்கை',
    caption: '1987 முதல் என்றும் உங்கள் ஸ்ரீ ரமாஸ்',
  };

  const current = selectedLanguage === 'ta' ? tamilStory : englishStory;

  return (
    <section
      className="relative w-full bg-white text-stone-800 py-6 sm:py-12 lg:py-14 border-y border-[#E6D5B8] overflow-hidden"
    >
      <div className="relative z-10 max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 space-y-4 sm:space-y-8">
        {/* Section Header with Language Switcher */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 border-b border-[#D4AF37]/40 pb-3 sm:pb-4">
          <div className="text-center sm:text-left">
            <h2 className="font-serif text-[clamp(1.375rem,5.5vw,2.25rem)] font-bold text-[#380711] tracking-tight leading-snug">
              {current.heading}
            </h2>
            <div
              aria-hidden="true"
              className="h-[2px] w-12 sm:w-16 bg-gradient-to-r from-[#C49A3A] via-[#D4AF37] to-transparent mt-1.5 sm:mt-2 mx-auto sm:mx-0"
            />
          </div>

          {/* Bilingual Language Switcher */}
          <div className="flex items-center gap-1 p-1 rounded-full bg-[#FAF5EC] border border-[#D4AF37]/55 shadow-2xs shrink-0">
            <button
              type="button"
              onClick={() => setSelectedLanguage('ta')}
              aria-label="Switch to Tamil founder story"
              className={`min-h-[36px] px-3 sm:px-4 py-1 sm:py-1.5 rounded-full text-xs font-bold transition-all duration-300 ${
                selectedLanguage === 'ta'
                  ? 'bg-gradient-to-r from-[#C49A3A] to-[#E5C775] text-[#380711] shadow-sm'
                  : 'text-[#380711]/85 hover:text-[#380711] hover:bg-white/80'
              }`}
            >
              தமிழ் (Tamil)
            </button>
            <button
              type="button"
              onClick={() => setSelectedLanguage('en')}
              aria-label="Switch to English founder story"
              className={`min-h-[36px] px-3 sm:px-4 py-1 sm:py-1.5 rounded-full text-xs font-bold transition-all duration-300 ${
                selectedLanguage === 'en'
                  ? 'bg-gradient-to-r from-[#C49A3A] to-[#E5C775] text-[#380711] shadow-sm'
                  : 'text-[#380711]/85 hover:text-[#380711] hover:bg-white/80'
              }`}
            >
              English
            </button>
          </div>
        </div>

        {/* Founder Banner Main Visual (Natural aspect on mobile edge-to-edge; desktop frame preserved) */}
        <ScrollReveal variant="fade-up" distance={20} className="w-full">
          <div className="group relative rounded-xl sm:rounded-3xl overflow-hidden border border-[#C49A3A]/55 sm:border-2 shadow-xs sm:shadow-[0_18px_44px_rgba(56,7,17,0.14)] bg-white sm:bg-[#5B0101]">
            <div className="w-full sm:aspect-[24/9] md:aspect-[2.5/1] sm:max-h-[520px] flex items-center justify-center overflow-hidden">
              <img
                src="/images/founder-legacy-banner.jpg"
                alt="Sri Ramas Legacy in Gold - S. R. Vasu, Founder"
                className="w-full h-auto block sm:h-full sm:object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.01]"
              />
            </div>

            <div
              aria-hidden="true"
              className="hidden sm:block absolute inset-0 pointer-events-none border border-[#FFE28A]/20 rounded-3xl"
            />
          </div>
        </ScrollReveal>

        {/* Founder Story Tribute Card & Detailed Heritage Description */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 items-center">
          {/* Compact Editorial Quote Card (7 Cols) */}
          <ScrollReveal variant="slide-left" distance={16} className="lg:col-span-7">
            <div className="relative p-4 sm:p-8 lg:p-10 rounded-xl sm:rounded-2xl bg-[#FAF6EE] border border-[#E2CCA1] shadow-2xs sm:shadow-sm space-y-3 sm:space-y-5">
              <div className="flex items-start gap-2 sm:block">
                <span
                  aria-hidden="true"
                  className="text-2xl sm:text-5xl font-serif text-[#C49A3A] leading-none select-none shrink-0 sm:block"
                >
                  “
                </span>

                <blockquote className="text-[15px] sm:text-lg lg:text-xl font-serif not-italic sm:italic text-[#380711] leading-[1.6] font-normal sm:-mt-4">
                  {current.quote}
                </blockquote>
              </div>

              <div className="pt-3 sm:pt-4 border-t border-[#D4AF37]/35 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-4 pr-12 sm:pr-0">
                <div className="space-y-0.5">
                  <h3 className="font-serif text-[18px] sm:text-lg font-semibold sm:font-bold text-[#380711] leading-snug">
                    <span className="sm:hidden">S. R. Vasu</span>
                    <span className="hidden sm:inline">{current.founder}</span>
                  </h3>
                  <p className="text-[12.5px] sm:text-xs text-[#8B6217] font-medium sm:font-semibold sm:uppercase sm:tracking-wider leading-snug">
                    {current.role} · {current.designation}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 text-[12.5px] sm:text-xs text-[#4A3E36] font-medium">
                  <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#C49A3A] shrink-0" />
                  <span>{current.caption}</span>
                </div>
              </div>
            </div>
          </ScrollReveal>

          {/* Heritage Highlights & Call to Action (5 Cols) */}
          <ScrollReveal variant="slide-right" distance={16} className="lg:col-span-5 space-y-4 sm:space-y-5">
            <div className="space-y-2.5 sm:space-y-3.5 text-[13.5px] sm:text-sm text-[#403A35] leading-relaxed">
              <div className="flex items-start gap-2.5 sm:gap-3">
                <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-700 shrink-0 mt-0.5" />
                <p>
                  <strong className="text-[#380711] font-semibold">100% Purity in Gold: </strong>
                  Every ornament is hallmarked under BIS standards with unique HUID verification.
                </p>
              </div>

              <div className="flex items-start gap-2.5 sm:gap-3">
                <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-700 shrink-0 mt-0.5" />
                <p>
                  <strong className="text-[#380711] font-semibold">Honesty in Pricing: </strong>
                  Transparent rates, certified weighment precision, and fair wastage charges.
                </p>
              </div>

              <div className="flex items-start gap-2.5 sm:gap-3">
                <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-700 shrink-0 mt-0.5" />
                <p>
                  <strong className="text-[#380711] font-semibold">Generations of Trust: </strong>
                  Serving Thanjavur families since 1987 with bridal heirlooms and savings plans.
                </p>
              </div>
            </div>

            <div className="pt-1 flex flex-col min-[420px]:flex-row flex-wrap gap-2.5 sm:gap-4">
              <Link
                to="/about"
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl bg-gradient-to-r from-[#C49A3A] to-[#E5C775] text-[#380711] font-bold text-xs uppercase tracking-wider hover:brightness-105 shadow-sm sm:shadow-md hover:shadow-lg transition-all w-full min-[420px]:w-auto"
              >
                <span>Read Full Heritage Story</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </Link>
              <Link
                to="/contact"
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl border border-[#C49A3A] hover:border-[#380711] hover:bg-[#FAF5EC] text-[#380711] text-xs font-semibold tracking-wider transition-all w-full min-[420px]:w-auto"
              >
                <span>Visit Showroom</span>
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
};
