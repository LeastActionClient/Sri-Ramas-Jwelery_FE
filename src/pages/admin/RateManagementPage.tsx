import React, { useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  TrendingUp,
  ShieldAlert,
  Lock,
  Unlock,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { ratesApi } from '@/services/api/rates.api';
import {
  calculateEightGramRatePaise,
  formatPaiseToInr,
  rupeesToPaise,
  paiseToRupees,
} from '@/utils/currency';
import { formatDateTime } from '@/utils/date';
import { stripHtmlAndControlChars } from '@/utils/inputSanitize';

export const RateManagementPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [overrideMetal, setOverrideMetal] = useState<'GOLD' | 'SILVER'>('GOLD');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [goldDraft, setGoldDraft] = useState<{
    r22?: string;
    r18?: string;
  }>({});
  const [silverDraft, setSilverDraft] = useState<{
    rate?: string;
  }>({});
  const [reason, setReason] = useState('Morning showroom opening rate lock');
  const [sourceLabel, setSourceLabel] = useState('');

  const { data: liveRates } = useQuery({
    queryKey: ['rates', 'live'],
    queryFn: ratesApi.getLiveRates,
  });

  const effectiveGold = useMemo(
    () => ({
      r22: goldDraft.r22 ?? (liveRates?.gold?.['22K'] ? String(paiseToRupees(liveRates.gold['22K'])) : ''),
      r18: goldDraft.r18 ?? (liveRates?.gold?.['18K'] ? String(paiseToRupees(liveRates.gold['18K'])) : ''),
    }),
    [goldDraft, liveRates]
  );

  const effectiveSilver = useMemo(
    () => ({
      rate: silverDraft.rate ?? (liveRates?.silver?.rate ? String(paiseToRupees(liveRates.silver.rate)) : ''),
    }),
    [silverDraft, liveRates]
  );

  const handleOverrideSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanReason = stripHtmlAndControlChars(reason).trim();
    if (cleanReason.length < 3) {
      setErrorMsg('Please provide an audit reason of at least 3 characters.');
      return;
    }

    let ratesPayload: Array<{ purity: string; ratePerGramPaise: number }> = [];
    if (overrideMetal === 'GOLD') {
      const r22 = Number(effectiveGold.r22);
      const r18 = Number(effectiveGold.r18);
      if (
        !Number.isFinite(r22) ||
        r22 <= 0 ||
        !Number.isFinite(r18) ||
        r18 <= 0
      ) {
        setErrorMsg('Both Gold purity rates (22K and 18K) must be positive amounts.');
        return;
      }
      ratesPayload = [
        { purity: '22K', ratePerGramPaise: rupeesToPaise(r22) },
        { purity: '18K', ratePerGramPaise: rupeesToPaise(r18) },
      ];
    } else {
      const rSilver = Number(effectiveSilver.rate);
      if (!Number.isFinite(rSilver) || rSilver <= 0) {
        setErrorMsg('Silver Rate must be a positive amount.');
        return;
      }
      ratesPayload = [{ purity: 'SILVER', ratePerGramPaise: rupeesToPaise(rSilver) }];
    }

    setSaving(true);
    try {
      await ratesApi.overrideRates({
        metal: overrideMetal,
        rates: ratesPayload,
        reason: cleanReason,
        sourceLabel: stripHtmlAndControlChars(sourceLabel).trim() || undefined,
      });

      queryClient.invalidateQueries({ queryKey: ['rates'] });
      setSuccessMsg(
        `Manual ${overrideMetal === 'GOLD' ? 'Gold' : 'Silver'} rates locked and synced to public website.`
      );
      window.setTimeout(() => setSuccessMsg(null), 5000);
    } catch (err: any) {
      setErrorMsg(
        err?.response?.data?.error?.message || 'Failed to override bullion rates.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleRestoreAuto = async (metal: 'GOLD' | 'SILVER') => {
    if (!window.confirm(`Restore automated market feed synchronization for ${metal}?`)) {
      return;
    }
    setErrorMsg(null);
    try {
      await ratesApi.restoreAutoSync(metal);
      if (metal === 'GOLD') setGoldDraft({});
      else setSilverDraft({});
      queryClient.invalidateQueries({ queryKey: ['rates'] });
      setSuccessMsg(`Automated feed sync restored for ${metal}.`);
      window.setTimeout(() => setSuccessMsg(null), 5000);
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.error?.message || 'Failed to restore auto sync.');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-burgundy-950">
            Bullion Market Rate Administration
          </h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Manage daily Gold &amp; Silver counter benchmarks, DigiGold/DigiSilver rates, manual overrides, and audit trails.
          </p>
        </div>

        {liveRates?.isOverride && (
          <div className="flex items-center gap-2 bg-amber-50 border border-amber-300 px-3.5 py-1.5 rounded-xl text-amber-800 text-xs font-semibold">
            <Lock className="w-4 h-4 text-amber-700" />
            <span>Manual Rate Override Active</span>
          </div>
        )}
      </div>

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-xl text-xs text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 bg-red-50 border border-red-300 rounded-xl text-xs text-red-800 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Current Rates Overview */}
      <div className="bg-white rounded-2xl border border-gold-400/50 p-4 sm:p-6 shadow-sm space-y-4">
        <h2 className="font-serif font-bold text-sm sm:text-base text-burgundy-950 border-b border-stone-200 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
          <span className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-gold-600" />
            <span>Live Published Benchmarks</span>
          </span>
          <span className="text-[11px] sm:text-xs text-stone-500 font-sans font-normal">
            Effective: {liveRates?.effectiveDate ? formatDateTime(liveRates.effectiveDate) : 'Today'}
          </span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 text-center">
          {/* 22K Gold (916) */}
          <div className="bg-gradient-to-br from-amber-50 to-amber-100/90 p-3.5 sm:p-4 rounded-xl border-2 border-gold-500 shadow-xs flex flex-row sm:flex-col items-center justify-between gap-2 min-w-0">
            <div className="text-left sm:text-center">
              <span className="text-[11px] sm:text-xs font-bold text-burgundy-900 uppercase block tracking-wide">
                22K Gold (916)
              </span>
              <span className="text-[10px] text-burgundy-700 font-semibold block">
                Standard Jewellery Gold
              </span>
            </div>
            <div className="text-right sm:text-center">
              <span className="font-serif font-extrabold text-base sm:text-lg md:text-xl lg:text-2xl text-burgundy-950 block tracking-tight tabular-nums">
                {liveRates ? formatPaiseToInr(liveRates.gold['22K']) : '—'}
              </span>
              <span className="text-[10px] text-stone-600 block">per gram</span>
              {liveRates?.gold?.['22K'] ? (
                <span className="text-[10px] font-semibold text-burgundy-800 block mt-0.5 tabular-nums">
                  1 Pound (8g): {formatPaiseToInr(calculateEightGramRatePaise(liveRates.gold['22K']))}
                </span>
              ) : null}
            </div>
          </div>

          {/* 18K Gold */}
          <div className="bg-ivory-50 p-3.5 sm:p-4 rounded-xl border border-stone-200 flex flex-row sm:flex-col items-center justify-between gap-2 min-w-0">
            <div className="text-left sm:text-center">
              <span className="text-[11px] sm:text-xs font-bold text-stone-700 uppercase block tracking-wide">
                18K Gold
              </span>
              <span className="text-[10px] text-stone-500 block">Fine &amp; Diamond Gold</span>
            </div>
            <div className="text-right sm:text-center">
              <span className="font-serif font-bold text-base sm:text-lg md:text-xl text-burgundy-950 block tracking-tight tabular-nums">
                {liveRates ? formatPaiseToInr(liveRates.gold['18K']) : '—'}
              </span>
              <span className="text-[10px] text-stone-500 block">per gram</span>
            </div>
          </div>

          {/* Common Silver Rate */}
          <div className="bg-stone-50 p-3.5 sm:p-4 rounded-xl border border-stone-300 flex flex-row sm:flex-col items-center justify-between gap-2 min-w-0">
            <div className="text-left sm:text-center">
              <span className="text-[11px] sm:text-xs font-bold text-stone-700 uppercase block tracking-wide">
                Silver Rate
              </span>
              <span className="text-[10px] text-stone-500 block">Common Silver Benchmark</span>
            </div>
            <div className="text-right sm:text-center">
              <span className="font-serif font-bold text-base sm:text-lg md:text-xl text-burgundy-950 block tracking-tight tabular-nums">
                {liveRates ? formatPaiseToInr(liveRates.silver.rate) : '—'}
              </span>
              <span className="text-[10px] text-stone-500 block">per gram</span>
            </div>
          </div>
        </div>

        {liveRates?.isOverride && (
          <div className="pt-3 border-t border-stone-100 flex flex-col sm:flex-row justify-end gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => handleRestoreAuto('GOLD')}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-semibold w-full sm:w-auto"
            >
              <Unlock className="w-3.5 h-3.5 text-stone-600" />
              <span>Restore Automated Gold Feed</span>
            </button>
            <button
              type="button"
              onClick={() => handleRestoreAuto('SILVER')}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-semibold w-full sm:w-auto"
            >
              <Unlock className="w-3.5 h-3.5 text-stone-600" />
              <span>Restore Automated Silver Feed</span>
            </button>
          </div>
        )}
      </div>

      {/* Manual Rate Override Form (Gold & Silver) */}
      <div className="bg-white rounded-2xl border border-stone-200 p-4 sm:p-6 lg:p-8 shadow-sm space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="font-serif font-bold text-lg text-burgundy-950 flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-gold-600 shrink-0" />
              <span>Manual Bullion Rate Override</span>
            </h2>
            <p className="text-xs text-stone-500 mt-1">
              Lock authoritative showroom rates synced directly to Live Rates, DigiGold &amp; DigiSilver pages.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {(['GOLD', 'SILVER'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setOverrideMetal(m)}
                className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors ${
                  overrideMetal === m
                    ? 'bg-burgundy-900 text-gold-200 shadow-sm'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                {m === 'GOLD' ? 'Gold (22K / 18K)' : 'Silver Rate'}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleOverrideSubmit} className="space-y-4 text-xs">
          {overrideMetal === 'GOLD' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold uppercase text-stone-700 mb-1">
                  Gold 22K (916) Rate (₹ / Gram) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={effectiveGold.r22}
                  onChange={(e) => setGoldDraft((d) => ({ ...d, r22: e.target.value }))}
                  className="w-full p-2.5 border-2 border-gold-400 rounded-lg outline-none focus:border-gold-500 font-mono font-bold text-sm bg-gold-50/50"
                />
                {Number(effectiveGold.r22) > 0 && (
                  <p className="text-[11px] text-burgundy-800 font-medium mt-1 tabular-nums">
                    1 Pound (8g) Public Display: {formatPaiseToInr(calculateEightGramRatePaise(rupeesToPaise(Number(effectiveGold.r22))))}
                  </p>
                )}
              </div>

              <div>
                <label className="block font-semibold uppercase text-stone-700 mb-1">
                  Gold 18K Rate (₹ / Gram) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={effectiveGold.r18}
                  onChange={(e) => setGoldDraft((d) => ({ ...d, r18: e.target.value }))}
                  className="w-full p-2.5 border border-stone-300 rounded-lg outline-none focus:border-gold-500 font-mono font-bold text-sm"
                />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold uppercase text-stone-700 mb-1">
                  Silver Rate (₹ / Gram) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={effectiveSilver.rate}
                  onChange={(e) => setSilverDraft({ rate: e.target.value })}
                  className="w-full p-2.5 border-2 border-gold-400 rounded-lg outline-none focus:border-gold-500 font-mono font-bold text-sm bg-gold-50/40"
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold uppercase text-stone-700 mb-1">
                Audit Reason for Override *
              </label>
              <input
                type="text"
                required
                minLength={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g. Morning counter rate lock"
                className="w-full p-2.5 border border-stone-300 rounded-lg outline-none focus:border-gold-500"
              />
            </div>

            <div>
              <label className="block font-semibold uppercase text-stone-700 mb-1">
                Source Label (Optional)
              </label>
              <input
                type="text"
                value={sourceLabel}
                onChange={(e) => setSourceLabel(e.target.value)}
                placeholder="e.g. Madurai Main Counter Rate"
                className="w-full p-2.5 border border-stone-300 rounded-lg outline-none focus:border-gold-500"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-burgundy-900 text-gold-200 rounded-lg font-bold uppercase tracking-wider text-xs shadow-md hover:bg-burgundy-800 disabled:opacity-50"
            >
              {saving
                ? 'Locking Rates...'
                : `Lock & Publish ${overrideMetal === 'GOLD' ? 'Gold' : 'Silver'} Rates`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
