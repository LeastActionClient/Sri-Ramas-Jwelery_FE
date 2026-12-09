import React, { useEffect, useRef, useState } from 'react';
import { Award, Compass, HeartHandshake, ShieldCheck, Smartphone } from 'lucide-react';
import { ScrollReveal } from '@/components/motion';
import { MOTION_EASE_CSS, usePrefersReducedMotion } from '@/utils/motion';

export interface JourneyMilestone {
  number: string;
  eyebrow: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

const DEFAULT_MILESTONES: JourneyMilestone[] = [
  {
    number: '01',
    eyebrow: '1987',
    title: 'Started in Thanjavur',
    description:
      'Established in 1987 with a promise of honest jewellery, fair weights and exceptional craftsmanship.',
    icon: Compass,
  },
  {
    number: '02',
    eyebrow: 'Trust Across Generations',
    title: 'Growing with Families',
    description:
      "Celebrating life's precious moments with families across generations.",
    icon: HeartHandshake,
  },
  {
    number: '03',
    eyebrow: 'BIS 916 Hallmark',
    title: 'Commitment to Quality',
    description:
      'Committed to BIS-hallmarked gold jewellery, purity and customer confidence.',
    icon: ShieldCheck,
  },
  {
    number: '04',
    eyebrow: 'Today',
    title: 'Tradition Meets Modernity',
    description:
      'Bringing timeless jewellery traditions together with modern digital convenience.',
    icon: Smartphone,
  },
];

interface OurJourneySectionProps {
  milestones?: JourneyMilestone[];
}

/**
 * Connected heritage timeline showcasing Sri Ramas Jewellery's journey from 1987 to Today.
 * Renders a progressive 4-column horizontal timeline on desktop and a vertical timeline on tablet/mobile.
 */
export const OurJourneySection: React.FC<OurJourneySectionProps> = ({
  milestones = DEFAULT_MILESTONES,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const [timelineRevealed, setTimelineRevealed] = useState(true);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') return;
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;

    let observer: IntersectionObserver | null = null;
    let rafId = 0;

    try {
      const obs = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            setTimelineRevealed(true);
            obs.unobserve(node);
          }
        },
        { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }
      );
      observer = obs;

      rafId = window.requestAnimationFrame(() => {
        const rect = node.getBoundingClientRect();
        if (rect.top <= window.innerHeight * 0.9) {
          setTimelineRevealed(true);
          return;
        }
        setTimelineRevealed(false);
        obs.observe(node);
      });
    } catch {
      // Fail open so milestones remain visible
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (observer) observer.disconnect();
    };
  }, [reducedMotion]);

  const isRevealed = reducedMotion || timelineRevealed;

  return (
    <section
      ref={sectionRef}
      aria-labelledby="our-journey-heading"
      className="relative overflow-hidden bg-gradient-to-b from-[#FAF5EC] via-[#FBF8F1] to-[#FAF5EC] border-t border-[#E6D5B8]/70 py-7 sm:py-14 lg:py-16"
    >
      {/* Subtle low-opacity heritage ornamental corner filigree */}
      <svg
        aria-hidden="true"
        viewBox="0 0 240 240"
        fill="none"
        className="pointer-events-none select-none hidden sm:block absolute -left-14 top-10 w-64 h-64 text-[#B68930] opacity-[0.06]"
      >
        <circle cx="120" cy="120" r="96" stroke="currentColor" strokeWidth="1" strokeDasharray="4 6" />
        <circle cx="120" cy="120" r="68" stroke="currentColor" strokeWidth="1" />
        <circle cx="120" cy="120" r="36" stroke="currentColor" strokeWidth="1" />
        <path d="M120 12v216M12 120h216M44 44l152 152M196 44L44 196" stroke="currentColor" strokeWidth="0.75" />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 240 240"
        fill="none"
        className="pointer-events-none select-none hidden sm:block absolute -right-14 bottom-10 w-64 h-64 text-[#B68930] opacity-[0.06]"
      >
        <circle cx="120" cy="120" r="96" stroke="currentColor" strokeWidth="1" strokeDasharray="4 6" />
        <circle cx="120" cy="120" r="68" stroke="currentColor" strokeWidth="1" />
        <circle cx="120" cy="120" r="36" stroke="currentColor" strokeWidth="1" />
        <path d="M120 12v216M12 120h216M44 44l152 152M196 44L44 196" stroke="currentColor" strokeWidth="0.75" />
      </svg>

      <div className="relative z-10 max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 space-y-5 sm:space-y-10">
        {/* Section Heading */}
        <ScrollReveal variant="fade-up">
          <div className="text-center max-w-2xl mx-auto space-y-2 sm:space-y-2.5">
            <p className="inline-flex items-center justify-center gap-1.5 font-sans text-xs sm:text-[13px] font-bold uppercase tracking-[0.14em] sm:tracking-[0.2em] text-[#8B6217]">
              <Award className="w-3.5 h-3.5 text-[#9A7123]" />
              <span>A Legacy Since 1987</span>
            </p>
            <h2
              id="our-journey-heading"
              className="font-serif text-[clamp(1.5rem,5.8vw,2.75rem)] font-bold text-[#380711] tracking-tight"
            >
              Our Journey
            </h2>
            {/* Golden ornamental divider */}
            <div aria-hidden="true" className="flex items-center justify-center gap-3 pt-0.5 pb-0.5 sm:pb-1">
              <span className="h-[1.5px] w-12 sm:w-20 bg-gradient-to-r from-transparent to-[#C49A3A]" />
              <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rotate-45 bg-[#C49A3A] shadow-2xs" />
              <span className="h-[1.5px] w-12 sm:w-20 bg-gradient-to-l from-transparent to-[#C49A3A]" />
            </div>
            <p className="font-sans text-[14px] sm:text-base font-normal text-[#403A35] leading-[1.55] sm:leading-[1.6]">
              <span className="sm:hidden">
                A journey built on trust, craftsmanship and generations of customer confidence.
              </span>
              <span className="hidden sm:inline">
                Every step of our growth has been shaped by the trust of our customers and our dedication to fair, dependable jewellery craft.
              </span>
            </p>
          </div>
        </ScrollReveal>

        {/* DESKTOP (lg+): Connected 4-Column Horizontal Heritage Timeline */}
        <div
          className="hidden lg:grid lg:grid-cols-4 gap-5 xl:gap-6 items-stretch"
          aria-label="Sri Ramas Jewellery milestone timeline"
        >
          {milestones.map((step, index) => {
            const Icon = step.icon;
            const isHovered = hoveredIndex === index;
            const indicatorDelay = index * 110;
            const lineDelay = index * 140;
            const cardDelay = 120 + index * 100;

            return (
              <div
                key={step.number}
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
                className="flex flex-col items-center h-full"
              >
                {/* Milestone Node + Connecting Horizontal & Vertical Gold Lines */}
                <div className="relative w-full flex flex-col items-center shrink-0">
                  {/* Left half horizontal connector to preceding node */}
                  {index > 0 && (
                    <span
                      aria-hidden="true"
                      style={
                        reducedMotion
                          ? undefined
                          : {
                              transform: isRevealed ? 'scaleX(1)' : 'scaleX(0)',
                              transformOrigin: 'left center',
                              transition: `transform 520ms ${MOTION_EASE_CSS} ${Math.max(0, lineDelay - 80)}ms`,
                            }
                      }
                      className="absolute top-7 -left-2.5 xl:-left-3 right-1/2 h-[1.5px] bg-[#C49A3A]/75 z-0"
                    />
                  )}
                  {/* Right half horizontal connector to following node */}
                  {index < milestones.length - 1 && (
                    <span
                      aria-hidden="true"
                      style={
                        reducedMotion
                          ? undefined
                          : {
                              transform: isRevealed ? 'scaleX(1)' : 'scaleX(0)',
                              transformOrigin: 'left center',
                              transition: `transform 520ms ${MOTION_EASE_CSS} ${lineDelay}ms`,
                            }
                      }
                      className="absolute top-7 left-1/2 -right-2.5 xl:-right-3 h-[1.5px] bg-[#C49A3A]/75 z-0"
                    />
                  )}

                  {/* Circular Milestone Indicator */}
                  <div
                    style={
                      reducedMotion
                        ? undefined
                        : {
                            opacity: isRevealed ? 1 : 0,
                            transform: isRevealed ? 'scale(1)' : 'scale(0.82)',
                            transition: `opacity 480ms ${MOTION_EASE_CSS} ${indicatorDelay}ms, transform 480ms ${MOTION_EASE_CSS} ${indicatorDelay}ms`,
                          }
                    }
                    className="relative z-10"
                  >
                    <div
                      className={`w-14 h-14 rounded-full p-1 bg-[#FAF5EC] border-[1.5px] transition-all duration-300 flex items-center justify-center ${
                        isHovered
                          ? 'border-[#A4792B] ring-4 ring-[#C49A3A]/25 scale-[1.06] shadow-md'
                          : 'border-[#C49A3A] shadow-sm'
                      }`}
                    >
                      <span
                        className={`w-full h-full rounded-full font-serif text-sm font-bold flex items-center justify-center tracking-wide transition-colors duration-300 ${
                          isHovered
                            ? 'bg-[#5A0E1E] text-[#FFF0C2]'
                            : 'bg-[#380711] text-[#F5DE9C]'
                        }`}
                      >
                        {step.number}
                      </span>
                    </div>
                  </div>

                  {/* Vertical stem + top gold accent bar meeting the card top edge */}
                  <div
                    style={
                      reducedMotion
                        ? undefined
                        : {
                            opacity: isRevealed ? 1 : 0,
                            transform: isRevealed ? 'scaleY(1)' : 'scaleY(0)',
                            transformOrigin: 'top center',
                            transition: `opacity 400ms ${MOTION_EASE_CSS} ${indicatorDelay + 90}ms, transform 400ms ${MOTION_EASE_CSS} ${indicatorDelay + 90}ms`,
                          }
                    }
                    className="flex flex-col items-center z-10"
                  >
                    <span aria-hidden="true" className="w-[1.5px] h-6 bg-[#C49A3A]/80" />
                    <span
                      aria-hidden="true"
                      className={`h-[3px] rounded-full transition-all duration-300 -mb-[1.5px] ${
                        isHovered ? 'w-20 bg-[#A4792B]' : 'w-14 bg-[#C49A3A]'
                      }`}
                    />
                  </div>
                </div>

                {/* Equal-Height Milestone Card */}
                <article
                  style={
                    reducedMotion
                      ? undefined
                      : {
                          opacity: isRevealed ? 1 : 0,
                          transform: isRevealed ? 'translate3d(0, 0, 0)' : 'translate3d(0, 18px, 0)',
                          transition: `opacity 540ms ${MOTION_EASE_CSS} ${cardDelay}ms, transform 540ms ${MOTION_EASE_CSS} ${cardDelay}ms`,
                        }
                  }
                  className="flex-1 w-full flex flex-col"
                >
                  <div
                    className={`flex-1 w-full bg-white rounded-2xl border px-5 py-5 xl:px-5 xl:py-6 flex flex-col items-center text-center transition-all duration-300 ${
                      isHovered
                        ? '-translate-y-1 border-[#C49A3A] shadow-luxury bg-[#FFFDF9]'
                        : 'border-[#E6D5B8] shadow-xs'
                    }`}
                  >
                    <div className="mb-2 flex flex-col items-center gap-1.5">
                      <span
                        className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors duration-300 ${
                          isHovered
                            ? 'bg-[#F8EDD4] border-[#C49A3A] text-[#650C20]'
                            : 'bg-[#FAF5EC] border-[#E6D5B8] text-[#8B6217]'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </span>
                      <span className="font-sans text-[12px] font-semibold uppercase tracking-[0.12em] text-[#8B6217] leading-tight">
                        {step.eyebrow}
                      </span>
                    </div>

                    <h3 className="font-serif text-[20px] xl:text-[22px] font-bold text-[#380711] leading-snug mb-2 min-h-[3.25rem] flex items-center justify-center">
                      {step.title}
                    </h3>

                    <p className="font-sans text-[15px] xl:text-base font-normal text-[#403A35] leading-[1.6]">
                      {step.description}
                    </p>
                  </div>
                </article>
              </div>
            );
          })}
        </div>

        {/* MOBILE & TABLET (< lg): Compact App-Style Connected Vertical Heritage Timeline */}
        <div
          className="lg:hidden relative space-y-3.5 sm:space-y-6 max-w-2xl mx-auto"
          aria-label="Sri Ramas Jewellery milestone timeline"
        >
          {milestones.map((step, index) => {
            const itemDelay = index * 95;
            const isHovered = hoveredIndex === index;
            const hasNext = index < milestones.length - 1;

            return (
              <div
                key={step.number}
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
                style={
                  reducedMotion
                    ? undefined
                    : {
                        opacity: isRevealed ? 1 : 0,
                        transform: isRevealed ? 'translate3d(0, 0, 0)' : 'translate3d(0, 16px, 0)',
                        transition: `opacity 520ms ${MOTION_EASE_CSS} ${itemDelay}ms, transform 520ms ${MOTION_EASE_CSS} ${itemDelay}ms`,
                      }
                }
                className="relative flex items-start gap-2.5 sm:gap-5"
              >
                {/* Exact center-to-center thin vertical gold rail stopping cleanly at the final medallion */}
                {hasNext && (
                  <span
                    aria-hidden="true"
                    style={
                      reducedMotion
                        ? undefined
                        : {
                            transform: isRevealed ? 'scaleY(1)' : 'scaleY(0)',
                            transformOrigin: 'top center',
                            transition: `transform 480ms ${MOTION_EASE_CSS} ${itemDelay + 80}ms`,
                          }
                    }
                    className="absolute left-3.5 sm:left-6 -translate-x-1/2 top-7 sm:top-11 -bottom-[42px] sm:-bottom-[68px] w-[1.5px] bg-[#C49A3A]/75 pointer-events-none z-0"
                  />
                )}

                {/* Compact Left Milestone Medallion */}
                <div className="relative z-10 flex items-center pt-3 sm:pt-5 shrink-0">
                  <div
                    className={`w-7 h-7 sm:w-12 sm:h-12 rounded-full p-0.5 sm:p-1 bg-[#FAF5EC] border transition-all duration-300 flex items-center justify-center ${
                      isHovered
                        ? 'border-[#A4792B] ring-2 sm:ring-4 ring-[#C49A3A]/20 shadow-sm'
                        : 'border-[#C49A3A] shadow-2xs'
                    }`}
                  >
                    <span className="w-full h-full rounded-full bg-[#380711] text-[#F5DE9C] font-serif text-[11px] sm:text-sm font-bold flex items-center justify-center">
                      {step.number}
                    </span>
                  </div>
                  <span aria-hidden="true" className="hidden sm:block w-4 h-[1.5px] bg-[#C49A3A]/80 shrink-0" />
                </div>

                {/* Compact Right Milestone Card using maximum mobile width */}
                <article
                  className={`flex-1 min-w-0 bg-white rounded-xl sm:rounded-2xl border p-3.5 sm:p-5 transition-all duration-300 border-t-[2.5px] sm:border-t-[3px] border-t-[#C49A3A] ${
                    isHovered
                      ? 'border-[#C49A3A] shadow-md bg-[#FFFDF9]'
                      : 'border-[#E6D5B8] shadow-2xs'
                  }`}
                >
                  <span className="block font-sans text-[12px] sm:text-[13px] font-semibold text-[#8B6217] leading-tight mb-1">
                    {step.number} — {step.eyebrow}
                  </span>

                  <h3 className="font-serif text-[18px] sm:text-[21px] font-bold text-[#380711] leading-snug mb-1">
                    {step.title}
                  </h3>

                  <p className="font-sans text-[14px] sm:text-base font-normal text-[#403A35] leading-[1.55]">
                    {step.description}
                  </p>
                </article>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
