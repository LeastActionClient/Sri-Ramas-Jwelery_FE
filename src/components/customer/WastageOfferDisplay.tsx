import React from 'react';

interface WastageOfferDisplayProps {
  actualWastagePercent?: number | null;
  offerWastagePercent?: number | null;
  variant?: 'card' | 'detail';
  className?: string;
}

function parseWastageValue(value: unknown): number | null {
  if (typeof value !== 'number' || !Number.isFinite(value)) return null;
  if (value < 0 || value > 100) return null;
  return value;
}

function formatWastagePercent(value: number): string {
  return `${Number(value.toFixed(2))}%`;
}

/**
 * High-visibility, typography-first wastage offer display shared across public product cards and detail pages.
 * Dynamically driven by admin-managed actualWastagePercent and offerWastagePercent values.
 */
export const WastageOfferDisplay: React.FC<WastageOfferDisplayProps> = ({
  actualWastagePercent,
  offerWastagePercent,
  variant = 'card',
  className = '',
}) => {
  const actual = parseWastageValue(actualWastagePercent);
  const offer = parseWastageValue(offerWastagePercent);

  if (actual === null && offer === null) {
    return null;
  }

  const isDetail = variant === 'detail';
  const hasDiscountedOffer =
    (actual !== null && offer !== null && offer < actual) ||
    (actual === null && offer === 0);

  const singleDisplayValue =
    actual !== null
      ? actual
      : offer !== null
        ? offer
        : null;

  const containerClasses = isDetail
    ? 'font-sans border-y border-[#D4AF37]/45 py-3.5'
    : 'font-sans border-t border-[#D4AF37]/45 pt-2.5';

  const rowClasses = isDetail
    ? 'flex flex-wrap items-center gap-x-3 gap-y-2'
    : 'flex flex-wrap items-center gap-x-1.5 gap-y-1.5';

  const valuesGroupClasses = isDetail
    ? 'inline-flex flex-wrap items-baseline gap-x-2.5 gap-y-1'
    : 'inline-flex flex-wrap items-baseline gap-x-1.5 gap-y-1';

  const labelClasses = isDetail
    ? 'text-[16px] sm:text-[17px] font-bold text-burgundy-900 leading-none'
    : 'text-[15px] font-bold text-burgundy-900 leading-none';

  const actualClasses = isDetail
    ? 'text-[17px] sm:text-[18px] font-semibold text-[#8B6508] line-through decoration-2 decoration-[#8B6508] tabular-nums leading-none'
    : 'text-[16px] font-semibold text-[#8B6508] line-through decoration-2 decoration-[#8B6508] tabular-nums leading-none';

  const offerClasses = isDetail
    ? 'text-[26px] sm:text-[28px] font-extrabold text-[#8B6508] tabular-nums leading-none tracking-tight'
    : 'text-[24px] font-extrabold text-[#8B6508] tabular-nums leading-none tracking-tight';

  const singleValueClasses = isDetail
    ? 'text-[18px] sm:text-[20px] font-bold text-[#8B6508] tabular-nums leading-none'
    : 'text-[17px] font-bold text-[#8B6508] tabular-nums leading-none';

  const badgeClasses = isDetail
    ? 'inline-flex items-center px-3 py-1 rounded-full bg-gold-400 border border-gold-500/70 text-burgundy-950 text-[11px] sm:text-xs font-bold uppercase tracking-[0.08em] leading-none shadow-2xs whitespace-nowrap'
    : 'inline-flex items-center px-2 py-0.5 rounded-full bg-gold-400 border border-gold-500/70 text-burgundy-950 text-[11px] font-bold uppercase tracking-[0.05em] leading-none shadow-2xs whitespace-nowrap';

  return (
    <div className={`${containerClasses} ${className}`.trim()}>
      <div className={rowClasses}>
        <div className={valuesGroupClasses}>
          <span className={labelClasses}>Wastage:</span>

          {hasDiscountedOffer && offer !== null ? (
            <>
              {actual !== null && (
                <span className={actualClasses}>
                  {formatWastagePercent(actual)}
                </span>
              )}
              <span className={offerClasses}>
                {formatWastagePercent(offer)}
              </span>
            </>
          ) : (
            singleDisplayValue !== null && (
              <span className={singleValueClasses}>
                {formatWastagePercent(singleDisplayValue)}
              </span>
            )
          )}
        </div>

        {hasDiscountedOffer && offer !== null && (
          <span className={badgeClasses}>OFFER</span>
        )}
      </div>
    </div>
  );
};
