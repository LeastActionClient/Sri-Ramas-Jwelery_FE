import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  CalendarCheck,
  Percent,
  Gift,
  Zap,
  ShieldCheck,
  RefreshCw,
  Gem,
  Coins,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  X,
  MessageCircle,
} from 'lucide-react';
import { SchemePlan } from '@/types';
import { useStoreWhatsApp } from '@/hooks/useStoreWhatsApp';
import { formatPaiseToInr } from '@/utils/currency';

interface SchemeCardProps {
  scheme: SchemePlan;
  isFirst?: boolean;
  isReversed?: boolean;
  onRemoveButton?: () => void;
  previewMode?: boolean;
}

function getBenefitIcon(text: string, index: number, className = 'w-4 h-4 text-[#8C6018] stroke-[1.8] shrink-0') {
  const lower = (text || '').toLowerCase();
  if (lower.includes('tenure') || lower.includes('duration') || lower.includes('month') || lower.includes('time')) {
    return <Calendar className={className} />;
  }
  if (lower.includes('benefit') || lower.includes('percent') || lower.includes('%') || lower.includes('attractive')) {
    return <Percent className={className} />;
  }
  if (lower.includes('bonus') || lower.includes('maturity') || lower.includes('gift') || lower.includes('reward')) {
    return <Gift className={className} />;
  }
  if (lower.includes('anytime') || lower.includes('instant') || lower.includes('quick') || lower.includes('buy')) {
    return <Zap className={className} />;
  }
  if (lower.includes('secure') || lower.includes('safety') || lower.includes('100%') || lower.includes('trust')) {
    return <ShieldCheck className={className} />;
  }
  if (lower.includes('convert') || lower.includes('exchange') || lower.includes('jewellery') || lower.includes('refresh')) {
    return <RefreshCw className={className} />;
  }
  if (lower.includes('wedding') || lower.includes('bridal') || lower.includes('special') || lower.includes('ring')) {
    return <Gem className={className} />;
  }
  if (lower.includes('value') || lower.includes('coin') || lower.includes('saving') || lower.includes('gold')) {
    return <Coins className={className} />;
  }
  if (lower.includes('plan')) {
    return <CalendarCheck className={className} />;
  }

  // Consistent defaults for unmapped benefits
  if (index === 0) return <Calendar className={className} />;
  if (index === 1) return <ShieldCheck className={className} />;
  if (index === 2) return <Gift className={className} />;
  return <CheckCircle2 className={className} />;
}

export const SchemeCard: React.FC<SchemeCardProps> = ({
  scheme,
  isFirst,
  isReversed = false,
  onRemoveButton,
  previewMode = false,
}) => {
  const { buildWhatsAppUrl } = useStoreWhatsApp();
  const [showAllBenefits, setShowAllBenefits] = useState(false);

  // Use ALL dynamic benefits configured on the scheme (no 3-item cap)
  const benefits = Array.isArray(scheme.benefits)
    ? scheme.benefits.map((b) => String(b || '').trim()).filter(Boolean)
    : [];
  const hasExtraBenefits = benefits.length > 3;
  const visibleBenefits = hasExtraBenefits && !showAllBenefits ? benefits.slice(0, 3) : benefits;

  // Description text - NO fake fallback string!
  const descriptionText = (
    scheme.shortDescription ||
    scheme.fullDescription ||
    scheme.description ||
    ''
  ).trim();

  const durationText =
    scheme.durationLabel?.trim() ||
    (typeof scheme.tenureMonths === 'number' && scheme.tenureMonths > 0
      ? `${scheme.tenureMonths} ${scheme.tenureMonths === 1 ? 'Month' : 'Months'}`
      : '');
  const minMonthlyPaise = scheme.minMonthlyAmountPaise ?? scheme.minimumMonthlyAmountPaise;
  const formattedMonthlyAmount =
    typeof minMonthlyPaise === 'number' && minMonthlyPaise > 0
      ? formatPaiseToInr(minMonthlyPaise)
      : '';

  // Dynamic image path with fallback
  const schemeImage =
    scheme.bannerImageUrl ||
    (scheme.slug?.includes('atchaya')
      ? '/images/schemes/atchaya-virucham.jpg'
      : scheme.slug?.includes('pudhaiyaal-2')
      ? '/images/schemes/swarna-pudhaiyaal-2.jpg'
      : scheme.slug?.includes('pudhaiyaal')
      ? '/images/schemes/swarna-pudhaiyaal.jpg'
      : '/images/schemes/sirapu-thittam.jpg');

  // Navigation target honoring admin-configured destination, defaulting to Contact scheme form
  const rawDestination = (scheme.navigationDestination || '').trim();
  const isExternalDestination = /^https?:\/\//i.test(rawDestination);
  const resolvedButtonLabel = (scheme.buttonName ?? scheme.ctaText ?? '').trim();
  const showActionButton =
    scheme.buttonName !== '' && (Boolean(resolvedButtonLabel) || Boolean(scheme.ctaText));
  const enquireUrl = !rawDestination || rawDestination === '/contact'
    ? `/contact?type=SCHEME&scheme=${encodeURIComponent(scheme.name)}${scheme._id ? `&schemeId=${scheme._id}` : ''}`
    : isExternalDestination
    ? rawDestination
    : rawDestination.startsWith('/')
    ? rawDestination
    : `/${rawDestination}`;

  // WhatsApp Enquiry link with pre-filled message
  const whatsappUrl = buildWhatsAppUrl({
    type: 'SCHEME',
    schemeName: scheme.name,
    customMessage: scheme.whatsappMessage || undefined,
  });

  if (previewMode) {
    return (
      <div
        className="relative flex flex-col items-stretch rounded-2xl border border-[#E5D2B8] shadow-sm overflow-hidden w-full bg-gradient-to-b from-[#FFFDF8] via-[#FAF3E5] to-[#F4E8D3]"
      >
        {/* Scheme Image Preview */}
        <div className="scheme-image-container w-full h-[180px] shrink-0 bg-stone-900 border-b border-[#E5D2B8]/80">
          <img
            src={schemeImage}
            alt={scheme.name}
            onError={(e) => {
              (e.target as HTMLImageElement).src = '/images/schemes/sirapu-thittam.jpg';
            }}
          />
        </div>

        {/* Content Section */}
        <div className="p-4 sm:p-5 flex flex-col justify-between space-y-3">
          <div>
            <h4 className="font-serif text-lg font-bold text-[#38060F] leading-tight">
              {scheme.name || 'Savings Scheme Name'}
            </h4>
            {(durationText || formattedMonthlyAmount) && (
              <div className="flex flex-wrap gap-2 mt-2">
                {durationText && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#380711]/10 border border-[#C49A3A]/40 text-[11px] font-semibold text-[#38060F]">
                    <Calendar className="w-3 h-3 text-[#8C6018]" />
                    <span>Duration: {durationText}</span>
                  </span>
                )}
                {formattedMonthlyAmount && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F7EFE1] border border-[#C49A3A]/50 text-[11px] font-semibold text-[#38060F]">
                    <Coins className="w-3 h-3 text-[#8C6018]" />
                    <span>From {formattedMonthlyAmount} / month</span>
                  </span>
                )}
              </div>
            )}
            {descriptionText && (
              <p className="text-xs text-stone-600 font-normal leading-relaxed mt-2">
                {descriptionText}
              </p>
            )}
          </div>

          {benefits.length > 0 && (
            <div className="pt-2 border-t border-[#E8D7BF]/80 space-y-2">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                {visibleBenefits.map((b, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-1.5 bg-[#F7EFE1] p-1.5 rounded-lg border border-[#E5D3BC]/80 text-[11px] text-stone-700 font-medium"
                  >
                    {getBenefitIcon(b, idx, 'w-3 h-3 text-[#8C6018] shrink-0')}
                    <span className="break-words">{b}</span>
                  </div>
                ))}
              </div>
              {hasExtraBenefits && (
                <button
                  type="button"
                  onClick={() => setShowAllBenefits((prev) => !prev)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-burgundy-900 hover:text-gold-800 transition-colors"
                >
                  <span>
                    {showAllBenefits
                      ? 'Show Less'
                      : `View All Benefits (+${benefits.length - 3} more)`}
                  </span>
                  {showAllBenefits ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>
              )}
            </div>
          )}

          <div className="pt-2 flex flex-wrap gap-2">
            {showActionButton && (
              <div className="relative inline-flex items-center">
                <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#460813] text-white text-xs font-semibold">
                  <span>{resolvedButtonLabel || 'Enquire Now'}</span>
                  <span>→</span>
                </span>
                {onRemoveButton && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      onRemoveButton();
                    }}
                    className="absolute -top-1.5 -right-2 w-4 h-4 bg-red-600 text-white rounded-full flex items-center justify-center text-[10px]"
                  >
                    ×
                  </button>
                )}
              </div>
            )}
            <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#25D366] text-white text-xs font-semibold">
              <MessageCircle className="w-3.5 h-3.5 fill-current" />
              <span>WhatsApp</span>
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative flex flex-col md:flex-row items-stretch rounded-2xl sm:rounded-3xl border border-[#E5D2B8] shadow-[0_6px_28px_rgba(180,140,80,0.12)] hover:shadow-[0_12px_36px_rgba(180,140,80,0.22)] transition-all duration-300 overflow-hidden w-full group md:min-h-[380px] lg:min-h-[440px]"
      style={{
        background: 'linear-gradient(180deg, #FFFDF8 0%, #FAF3E5 55%, #F4E8D3 100%)',
      }}
    >
      {/* Pinned 'NEW' Ribbon Badge on first card or when marked */}
      {(isFirst || scheme.displayOrder === 1) && (
        <div
          className={`absolute top-0 ${
            isReversed
              ? 'left-0 rounded-br-2xl rounded-tl-2xl md:left-auto md:right-0 md:rounded-bl-2xl md:rounded-tr-2xl md:rounded-br-none md:rounded-tl-none'
              : 'left-0 rounded-br-2xl rounded-tl-2xl'
          } bg-[#7B0D1A] text-white text-[11px] font-bold tracking-wider px-4 py-1 shadow-sm z-20 select-none`}
        >
          NEW
        </div>
      )}

      {/* 1. Main Content Section: 63% width on tablet/desktop, below image on mobile */}
      <div
        className={`order-2 ${
          isReversed ? 'md:order-2' : 'md:order-1'
        } w-full md:w-[63%] p-4 sm:p-7 md:p-8 lg:p-9 flex flex-col justify-between min-w-0`}
      >
        <div>
          {/* Scheme Title: Fully visible without distortion */}
          <h3 className="font-serif text-[clamp(1.3rem,5.2vw,2rem)] font-bold text-[#38060F] leading-tight break-words">
            {scheme.name}
          </h3>

          {/* Duration & Monthly Installment Metadata Pills */}
          {(durationText || formattedMonthlyAmount) && (
            <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 mt-3">
              {durationText && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#380711]/10 border border-[#C49A3A]/45 text-xs font-semibold text-[#38060F]">
                  <Calendar className="w-3.5 h-3.5 text-[#8C6018] shrink-0" />
                  <span>Duration: {durationText}</span>
                </span>
              )}
              {formattedMonthlyAmount && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F7EFE1] border border-[#C49A3A]/60 text-xs font-semibold text-[#38060F]">
                  <Coins className="w-3.5 h-3.5 text-[#8C6018] shrink-0" />
                  <span>Starts at {formattedMonthlyAmount} / month</span>
                </span>
              )}
            </div>
          )}

          {/* Scheme Description: Rendered completely when present from admin/DB */}
          {descriptionText ? (
            <p className="text-sm md:text-[15px] text-stone-700 font-normal leading-relaxed mt-3 max-w-2xl break-words">
              {descriptionText}
            </p>
          ) : null}
        </div>

        {/* 2. Benefits Strip (Rendered dynamically for all configured benefits; expandable when > 3) */}
        {benefits.length > 0 && (
          <div className="mt-4 pt-3.5 border-t border-[#E8D7BF]/80 space-y-2.5">
            <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3">
              {visibleBenefits.map((benefit, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2.5 bg-[#F7EFE1]/90 px-3 py-2 rounded-xl border border-[#E5D3BC]/90 shadow-2xs min-w-0"
                >
                  {getBenefitIcon(benefit, idx, 'w-4 h-4 text-[#8C6018] shrink-0 stroke-[1.8]')}
                  <span className="text-xs sm:text-[13px] font-medium text-stone-700 leading-snug break-words">
                    {benefit}
                  </span>
                </div>
              ))}
            </div>
            {hasExtraBenefits && (
              <div>
                <button
                  type="button"
                  onClick={() => setShowAllBenefits((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#C49A3A]/60 bg-[#FAF3E5] hover:bg-[#F4E8D3] text-xs font-semibold text-[#38060F] transition-colors"
                >
                  <span>
                    {showAllBenefits
                      ? 'Show Fewer Benefits'
                      : `View All Benefits (+${benefits.length - 3} more)`}
                  </span>
                  {showAllBenefits ? (
                    <ChevronUp className="w-3.5 h-3.5 text-[#8C6018]" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5 text-[#8C6018]" />
                  )}
                </button>
              </div>
            )}
          </div>
        )}

        {/* 3. Action Section: Custom Admin CTA Button and WhatsApp Enquiry button */}
        <div className="mt-4 pt-3 flex flex-col min-[480px]:flex-row flex-wrap items-stretch min-[480px]:items-center gap-2.5 sm:gap-3">
          {showActionButton && (
            <div className="relative inline-flex items-center w-full min-[480px]:w-auto">
              {isExternalDestination ? (
                <a
                  href={enquireUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 sm:px-8 py-2.5 sm:py-3 rounded-full bg-[#460813] hover:bg-[#600C1B] text-white text-xs sm:text-sm font-semibold shadow-md transition-all duration-200 group active:scale-95 whitespace-nowrap w-full min-[480px]:w-auto text-center"
                >
                  <span>{resolvedButtonLabel || 'Enquire Now'}</span>
                  <span className="text-sm group-hover:translate-x-1 transition-transform">→</span>
                </a>
              ) : (
                <Link
                  to={enquireUrl}
                  state={{
                    scheme: {
                      id: scheme._id,
                      name: scheme.name,
                      description: descriptionText,
                    },
                  }}
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 sm:px-8 py-2.5 sm:py-3 rounded-full bg-[#460813] hover:bg-[#600C1B] text-white text-xs sm:text-sm font-semibold shadow-md transition-all duration-200 group active:scale-95 whitespace-nowrap w-full min-[480px]:w-auto text-center"
                >
                  <span>{resolvedButtonLabel || 'Enquire Now'}</span>
                  <span className="text-sm group-hover:translate-x-1 transition-transform">→</span>
                </Link>
              )}

              {/* Editable small cancel (X) icon when rendered in preview/editor mode */}
              {onRemoveButton && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onRemoveButton();
                  }}
                  className="absolute -top-1.5 -right-2.5 w-5 h-5 bg-red-600 hover:bg-red-700 text-white rounded-full flex items-center justify-center shadow-md border border-white transition-all transform hover:scale-110 z-20 cursor-pointer"
                  title="Remove Button from Scheme Card"
                >
                  <X className="w-3 h-3 stroke-[3]" />
                </button>
              )}
            </div>
          )}

          {/* WhatsApp Enquiry Button */}
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 sm:px-7 py-2.5 sm:py-3 rounded-full bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs sm:text-sm font-semibold shadow-md transition-all duration-200 active:scale-95 whitespace-nowrap w-full min-[480px]:w-auto text-center"
          >
            <MessageCircle className="w-4 h-4 fill-current" />
            <span>WhatsApp Enquiry</span>
          </a>
        </div>
      </div>

      {/* 4. Scheme Image Section: Top on mobile (uniform aspect), 37% alternating side on tablet/desktop */}
      <div
        className={`scheme-image-container order-1 ${
          isReversed ? 'md:order-1' : 'md:order-2'
        } w-full aspect-[16/10] sm:aspect-[16/9] md:aspect-auto md:w-[37%] md:h-auto md:self-stretch shrink-0 bg-stone-900 ${
          isReversed
            ? 'border-b md:border-b-0 md:border-r border-[#E5D2B8]/80'
            : 'border-b md:border-b-0 md:border-l border-[#E5D2B8]/80'
        }`}
      >
        <img
          src={schemeImage}
          alt={scheme.name}
          className="group-hover:scale-105 transition-transform duration-700 ease-out"
          loading="lazy"
          onError={(e) => {
            (e.target as HTMLImageElement).src = '/images/schemes/sirapu-thittam.jpg';
          }}
        />
        {/* Subtle vignette/sheen overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/10"
        />
      </div>
    </div>
  );
};
