import React, { useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  TrendingUp,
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

  const handlePublishRates = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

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
      });

      queryClient.invalidateQueries({ queryKey: ['rates'] });
      setSuccessMsg(
        overrideMetal === 'GOLD'
          ? 'Gold rates published and synced to the public website.'
          : 'Silver rate published and synced to the public website.'
      );
      window.setTimeout(() => setSuccessMsg(null), 5000);
    } catch (err: any) {
      setErrorMsg(
        err?.response?.data?.error?.message || 'Failed to publish bullion rates.'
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
    <div className="space-y-5 sm:space-y-6 font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="font-serif text-[22px] sm:text-3xl font-bold text-burgundy-950 tracking-tight">
            Bullion Rates
          </h1>
          <p className="text-[13px] sm:text-sm text-stone-600 mt-0.5">
            View current showroom rates and publish daily Gold and Silver updates.
          </p>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-xl text-sm text-emerald-800 flex items-center gap-2.5 font-medium">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 bg-red-50 border border-red-300 rounded-xl text-sm text-red-800 flex items-center gap-2.5 font-medium">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Current Rates Overview */}
      <div className="bg-white rounded-xl sm:rounded-2xl border border-gold-400/50 p-3.5 sm:p-6 shadow-xs sm:shadow-sm space-y-3.5 sm:space-y-4">
        <h2 className="font-serif font-bold text-[17px] sm:text-lg text-burgundy-950 border-b border-stone-200 pb-2.5 sm:pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <span className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-gold-600" />
            <span>Current Published Rates</span>
          </span>
          <span className="text-xs text-stone-600 font-sans font-normal">
            Updated: {liveRates?.effectiveDate ? formatDateTime(liveRates.effectiveDate) : 'Today'}
          </span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 text-center">
          {/* 22K Gold (916) */}
          <div className="bg-gradient-to-br from-amber-50 to-amber-100/90 p-3.5 sm:p-4 rounded-xl border-2 border-gold-500 shadow-xs flex flex-row sm:flex-col items-center justify-between gap-2 min-w-0">
            <div className="text-left sm:text-center min-w-0">
              <span className="text-xs font-bold text-burgundy-900 uppercase block tracking-wide">
                22K Gold (916)
              </span>
              <span className="text-xs text-burgundy-800 font-medium block mt-0.5">
                Standard Gold
              </span>
            </div>
            <div className="text-right sm:text-center shrink-0">
              <span className="font-bold text-lg sm:text-2xl text-burgundy-950 block tracking-tight tabular-nums">
                {liveRates ? formatPaiseToInr(liveRates.gold['22K']) : '—'}
              </span>
              <span className="text-xs text-stone-600 block">per gram</span>
              {liveRates?.gold?.['22K'] ? (
                <span className="text-xs font-semibold text-burgundy-800 block mt-0.5 tabular-nums">
                  8g: {formatPaiseToInr(calculateEightGramRatePaise(liveRates.gold['22K']))}
                </span>
              ) : null}
            </div>
          </div>

          {/* 18K Gold */}
          <div className="bg-ivory-50 p-3.5 sm:p-4 rounded-xl border border-stone-200 flex flex-row sm:flex-col items-center justify-between gap-2 min-w-0">
            <div className="text-left sm:text-center min-w-0">
              <span className="text-xs font-bold text-stone-800 uppercase block tracking-wide">
                18K Gold
              </span>
              <span className="text-xs text-stone-600 block mt-0.5">Diamond Gold</span>
            </div>
            <div className="text-right sm:text-center shrink-0">
              <span className="font-bold text-lg sm:text-2xl text-burgundy-950 block tracking-tight tabular-nums">
                {liveRates ? formatPaiseToInr(liveRates.gold['18K']) : '—'}
              </span>
              <span className="text-xs text-stone-600 block">per gram</span>
            </div>
          </div>

          {/* Silver Rate */}
          <div className="bg-stone-50 p-3.5 sm:p-4 rounded-xl border border-stone-300 flex flex-row sm:flex-col items-center justify-between gap-2 min-w-0">
            <div className="text-left sm:text-center min-w-0">
              <span className="text-xs font-bold text-stone-800 uppercase block tracking-wide">
                Silver Rate
              </span>
              <span className="text-xs text-stone-600 block mt-0.5">Standard Silver</span>
            </div>
            <div className="text-right sm:text-center shrink-0">
              <span className="font-bold text-lg sm:text-2xl text-burgundy-950 block tracking-tight tabular-nums">
                {liveRates ? formatPaiseToInr(liveRates.silver.rate) : '—'}
              </span>
              <span className="text-xs text-stone-600 block">per gram</span>
            </div>
          </div>
        </div>

        {liveRates?.isOverride && (
          <div className="pt-3 border-t border-stone-100 flex flex-col sm:flex-row justify-end gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => handleRestoreAuto('GOLD')}
              className="min-h-[42px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-semibold w-full sm:w-auto"
            >
              <Unlock className="w-3.5 h-3.5 text-stone-600" />
              <span>Restore Automated Gold Feed</span>
            </button>
            <button
              type="button"
              onClick={() => handleRestoreAuto('SILVER')}
              className="min-h-[42px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-semibold w-full sm:w-auto"
            >
              <Unlock className="w-3.5 h-3.5 text-stone-600" />
              <span>Restore Automated Silver Feed</span>
            </button>
          </div>
        )}
      </div>

      {/* Update Gold & Silver Rates Form */}
      <div className="bg-white rounded-xl sm:rounded-2xl border border-stone-200 p-3.5 sm:p-6 lg:p-8 shadow-xs sm:shadow-sm space-y-5 sm:space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 sm:gap-4 border-b border-stone-100 pb-4">
          <div>
            <h2 className="font-serif font-bold text-[18px] sm:text-xl text-burgundy-950">
              Update Gold &amp; Silver Rates
            </h2>
            <p className="text-[13px] sm:text-sm text-stone-600 mt-0.5">
              Enter per-gram rates and publish them directly to your website.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:flex gap-2 w-full lg:w-auto">
            {(['GOLD', 'SILVER'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setOverrideMetal(m);
                  setErrorMsg(null);
                }}
                className={`min-h-[42px] px-3 sm:px-4 py-2 rounded-xl text-[13px] sm:text-xs font-bold uppercase tracking-wide transition-colors ${
                  overrideMetal === m
                    ? 'bg-burgundy-900 text-gold-200 shadow-sm'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                {m === 'GOLD' ? 'Gold (22K / 18K)' : 'Silver Rate'}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handlePublishRates} className="space-y-5">
          {overrideMetal === 'GOLD' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="gold-22k-input"
                  className="block text-xs font-bold uppercase tracking-wide text-burgundy-950 mb-2"
                >
                  Gold 22K (916) Rate per gram (₹) *
                </label>
                <input
                  id="gold-22k-input"
                  type="number"
                  step="0.01"
                  min="1"
                  required
                  value={effectiveGold.r22}
                  onChange={(e) => setGoldDraft((d) => ({ ...d, r22: e.target.value }))}
                  placeholder="Enter 22K rate per gram"
                  className="w-full h-12 px-4 border-2 border-gold-400 rounded-xl outline-none focus:border-burgundy-900 font-bold text-lg text-burgundy-950 bg-gold-50/40 tabular-nums"
                />
                {Number(effectiveGold.r22) > 0 && (
                  <p className="text-sm text-burgundy-900 font-semibold mt-2 tabular-nums">
                    8-gram Gold Rate (1 Sovereign):{' '}
                    <span className="text-[#8B6508] font-bold">
                      {formatPaiseToInr(calculateEightGramRatePaise(rupeesToPaise(Number(effectiveGold.r22))))}
                    </span>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="gold-18k-input"
                  className="block text-xs font-bold uppercase tracking-wide text-burgundy-950 mb-2"
                >
                  Gold 18K Rate per gram (₹) *
                </label>
                <input
                  id="gold-18k-input"
                  type="number"
                  step="0.01"
                  min="1"
                  required
                  value={effectiveGold.r18}
                  onChange={(e) => setGoldDraft((d) => ({ ...d, r18: e.target.value }))}
                  placeholder="Enter 18K rate per gram"
                  className="w-full h-12 px-4 border border-stone-300 rounded-xl outline-none focus:border-gold-500 font-bold text-lg text-burgundy-950 bg-white tabular-nums"
                />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="silver-rate-input"
                  className="block text-xs font-bold uppercase tracking-wide text-burgundy-950 mb-2"
                >
                  Silver Rate per gram (₹) *
                </label>
                <input
                  id="silver-rate-input"
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={effectiveSilver.rate}
                  onChange={(e) => setSilverDraft({ rate: e.target.value })}
                  placeholder="Enter Silver rate per gram"
                  className="w-full h-12 px-4 border-2 border-gold-400 rounded-xl outline-none focus:border-burgundy-900 font-bold text-lg text-burgundy-950 bg-gold-50/40 tabular-nums"
                />
              </div>
            </div>
          )}

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="w-full sm:w-auto min-h-[46px] px-7 py-3 bg-brand-maroon-gradient text-gold-200 rounded-xl font-bold uppercase tracking-wider text-sm shadow-md hover:opacity-95 disabled:opacity-50 transition-opacity"
            >
              {saving
                ? overrideMetal === 'GOLD'
                  ? 'Publishing Gold Rates...'
                  : 'Publishing Silver Rate...'
                : overrideMetal === 'GOLD'
                  ? 'Publish Gold Rates'
                  : 'Publish Silver Rate'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
