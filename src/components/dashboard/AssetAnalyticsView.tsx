'use client';

import { useMemo } from 'react';
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  BarChart2,
  Download,
  Gauge,
  Lightbulb,
  ShieldAlert,
  Sparkles,
  Star,
  Table2,
  TrendingUp,
} from 'lucide-react';
import type { Candle, MarketAsset, Timeframe } from '@/lib/types';
import {
  computeTechnicalSummary,
  formatAssetPrice,
  formatCompactNumber,
} from '@/lib/trading-math';
import { buildBeginnerAssetInsight } from '@/lib/market-brief';
import { CleanPriceChart } from './CleanPriceChart';

interface AssetAnalyticsViewProps {
  assets: MarketAsset[];
  activeAsset: MarketAsset;
  candles: Candle[];
  timeframe: Timeframe;
  candleSource: string;
  chartLoading: boolean;
  isStarred: boolean;
  onSelectAsset: (symbol: string) => void;
  onTimeframeChange: (tf: Timeframe) => void;
  onToggleFavorite: (symbol: string) => void;
}

function formatWibDateTime(unixMs: number): string {
  return new Date(unixMs).toLocaleString('en-GB', {
    timeZone: 'Asia/Jakarta',
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function AssetAnalyticsView({
  assets,
  activeAsset,
  candles,
  timeframe,
  candleSource,
  chartLoading,
  isStarred,
  onSelectAsset,
  onTimeframeChange,
  onToggleFavorite,
}: AssetAnalyticsViewProps) {
  const stats = useMemo(() => computeTechnicalSummary(candles), [candles]);
  const insight = useMemo(
    () => buildBeginnerAssetInsight(activeAsset, candles, stats),
    [activeAsset, candles, stats]
  );
  const recentCandles = useMemo(() => [...candles].reverse().slice(0, 20), [candles]);

  const periodStats = useMemo(() => {
    if (candles.length === 0) return null;
    const avgClose = candles.reduce((s, c) => s + c.close, 0) / candles.length;
    return { avgClose };
  }, [candles]);

  const handleExportOhlcv = () => {
    const header = 'TimestampUTC,TimestampWIB,Open,High,Low,Close,Volume';
    const rows = candles.map((c) =>
      [
        new Date(c.time).toISOString(),
        `"${formatWibDateTime(c.time)} WIB"`,
        c.open,
        c.high,
        c.low,
        c.close,
        c.volume,
      ].join(',')
    );
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeAsset.symbol}-${timeframe}-history.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Quick Instrument Switcher */}
      <div className="data-card flex items-center gap-1.5 overflow-x-auto rounded-2xl p-2.5">
        <span className="shrink-0 px-2 font-mono text-[10px] uppercase tracking-wider text-slate-500">
          Pilih Aset
        </span>
        {assets.map((item) => {
          const active = item.symbol === activeAsset.symbol;
          return (
            <button
              key={item.symbol}
              type="button"
              onClick={() => onSelectAsset(item.symbol)}
              className={`shrink-0 rounded-lg border px-2.5 py-1.5 font-mono text-xs transition ${
                active
                  ? 'border-sky-400/40 bg-sky-400/15 font-semibold text-sky-200'
                  : 'border-transparent bg-[#0D1119] text-slate-400 hover:border-slate-400/20 hover:text-slate-200'
              }`}
            >
              {item.displaySymbol}
            </button>
          );
        })}
      </div>

      {/* Active Asset Header */}
      <section className="data-card rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-mono text-xl font-bold tracking-tight text-slate-100 sm:text-2xl">
                {activeAsset.displaySymbol}
              </h2>
              <span className="rounded-md border border-slate-400/15 bg-[#0D1119] px-2 py-0.5 font-mono text-[11px] uppercase text-slate-400">
                {activeAsset.exchange}
              </span>
              <span className="rounded-md border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 font-sans text-[11px] text-emerald-300">
                Sumber: {activeAsset.dataSource}
              </span>
              <button
                type="button"
                onClick={() => onToggleFavorite(activeAsset.symbol)}
                aria-label="Favoritkan aset"
                className="rounded-lg border border-slate-400/15 bg-[#0D1119] p-1 text-slate-400 transition hover:text-amber-400"
              >
                <Star className={`h-3.5 w-3.5 ${isStarred ? 'fill-amber-400 text-amber-400' : ''}`} />
              </button>
            </div>
            <p className="mt-1 text-xs text-slate-400">{activeAsset.name}</p>
          </div>

          <div className="text-left sm:text-right">
            <div className="font-mono text-2xl font-bold tracking-tight text-slate-50 tabular-nums sm:text-3xl">
              {formatAssetPrice(activeAsset.price, activeAsset.category, activeAsset.quoteCurrency)}
            </div>
            <div className="mt-1 flex items-center gap-1.5 sm:justify-end">
              <span
                className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-mono text-xs font-semibold tabular-nums ${
                  activeAsset.changePercent >= 0
                    ? 'bg-emerald-500/15 text-emerald-400'
                    : 'bg-rose-500/15 text-rose-400'
                }`}
              >
                {activeAsset.changePercent >= 0 ? (
                  <ArrowUpRight className="h-3.5 w-3.5" />
                ) : (
                  <ArrowDownRight className="h-3.5 w-3.5" />
                )}
                {activeAsset.changePercent >= 0 ? '+' : ''}
                {activeAsset.changePercent.toFixed(2)}%
              </span>
              <span className="text-[11px] text-slate-500">24 jam terakhir</span>
            </div>
          </div>
        </div>
      </section>

      {/* Plain-Indonesian 10-Second Beginner Analysis */}
      <section className="data-card rounded-2xl border-sky-400/20 p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-sky-400/10 px-2.5 py-0.5 text-[11px] font-semibold text-sky-300">
            <Sparkles className="h-3 w-3" />
            Ringkasan Analisis 10 Detik (Bahasa Sederhana)
          </span>
        </div>

        <p className="mt-2.5 text-sm font-medium leading-relaxed text-slate-100">
          {insight.headline}
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
          {/* 1. Tren */}
          <div className="rounded-xl border border-slate-400/10 bg-[#0D1119]/90 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                <TrendingUp className="h-3.5 w-3.5 text-sky-400" />
                Arah Tren
              </span>
              <span
                className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                  insight.trend.tone === 'bull'
                    ? 'bg-emerald-500/15 text-emerald-300'
                    : insight.trend.tone === 'bear'
                      ? 'bg-rose-500/15 text-rose-300'
                      : 'bg-amber-500/15 text-amber-300'
                }`}
              >
                {insight.trend.label}
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              {insight.trend.explanation}
            </p>
          </div>

          {/* 2. Momentum */}
          <div className="rounded-xl border border-slate-400/10 bg-[#0D1119]/90 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                <Gauge className="h-3.5 w-3.5 text-sky-400" />
                Momentum
              </span>
              <span
                className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                  insight.momentum.tone === 'bull'
                    ? 'bg-emerald-500/15 text-emerald-300'
                    : insight.momentum.tone === 'bear'
                      ? 'bg-rose-500/15 text-rose-300'
                      : 'bg-slate-800 text-slate-300'
                }`}
              >
                {insight.momentum.label}
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              {insight.momentum.explanation}
            </p>
          </div>

          {/* 3. Volatilitas / Risiko */}
          <div className="rounded-xl border border-slate-400/10 bg-[#0D1119]/90 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                <ShieldAlert className="h-3.5 w-3.5 text-amber-400" />
                Tingkat Guncangan
              </span>
              <span className="rounded-md bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                {insight.volatility.label}
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              {insight.volatility.explanation}
            </p>
          </div>

          {/* 4. Posisi Harga */}
          <div className="rounded-xl border border-slate-400/10 bg-[#0D1119]/90 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                <Activity className="h-3.5 w-3.5 text-emerald-400" />
                Posisi Harga
              </span>
              <span className="font-mono text-[10px] font-semibold text-sky-300">
                {insight.pricePosition.pct}%
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-sky-400"
                style={{ width: `${insight.pricePosition.pct}%` }}
              />
            </div>
            <p className="mt-2 text-[11px] font-semibold text-slate-200">
              {insight.pricePosition.label}
            </p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-slate-400">
              {insight.pricePosition.explanation}
            </p>
          </div>
        </div>

        <div className="mt-3.5 flex items-start gap-2 rounded-xl border border-sky-400/20 bg-sky-500/[0.06] px-3.5 py-2.5 text-xs text-slate-200">
          <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-sky-300" />
          <p className="leading-relaxed">{insight.beginnerTip}</p>
        </div>
      </section>

      {/* Clean Price Chart + Explained Key Statistics */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <CleanPriceChart
            asset={activeAsset}
            candles={candles}
            timeframe={timeframe}
            onTimeframeChange={onTimeframeChange}
            loading={chartLoading}
            source={candleSource}
          />
        </div>

        {/* Beginner-Explained Price Levels */}
        <section className="data-card flex flex-col justify-between rounded-2xl p-4 sm:p-5 xl:col-span-4">
          <div>
            <div className="flex items-center gap-2 border-b border-slate-400/10 pb-3">
              <BarChart2 className="h-4 w-4 text-sky-400" />
              <div>
                <h3 className="text-sm font-semibold text-slate-100">Angka Penting &amp; Artinya</h3>
                <p className="text-[11px] text-slate-400">
                  Dihitung dari {candles.length} data grafik ({timeframe})
                </p>
              </div>
            </div>

            <dl className="mt-4 grid grid-cols-2 gap-2.5 font-mono text-xs tabular-nums">
              <div className="rounded-xl bg-[#0D1119] p-3">
                <dt className="font-sans text-[11px] text-slate-400">Tertinggi 24J</dt>
                <dd className="mt-1 font-semibold text-emerald-400">
                  {formatAssetPrice(activeAsset.high24h, activeAsset.category, activeAsset.quoteCurrency)}
                </dd>
              </div>
              <div className="rounded-xl bg-[#0D1119] p-3">
                <dt className="font-sans text-[11px] text-slate-400">Terendah 24J</dt>
                <dd className="mt-1 font-semibold text-rose-400">
                  {formatAssetPrice(activeAsset.low24h, activeAsset.category, activeAsset.quoteCurrency)}
                </dd>
              </div>
              <div className="rounded-xl bg-[#0D1119] p-3">
                <dt className="font-sans text-[11px] text-slate-400">Harga Rata-Rata</dt>
                <dd className="mt-1 font-semibold text-slate-100">
                  {periodStats
                    ? formatAssetPrice(periodStats.avgClose, activeAsset.category, activeAsset.quoteCurrency)
                    : '—'}
                </dd>
              </div>
              <div className="rounded-xl bg-[#0D1119] p-3">
                <dt className="font-sans text-[11px] text-slate-400">Volume 24J</dt>
                <dd className="mt-1 font-semibold text-slate-100">
                  {formatCompactNumber(activeAsset.volume24h)}
                </dd>
              </div>
            </dl>
          </div>

          {stats && (
            <div className="mt-4 rounded-xl border border-slate-400/10 bg-[#0D1119] p-3.5">
              <p className="text-xs font-semibold text-slate-200">
                Area Batas Harga Harian (Support &amp; Resistance)
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                <strong className="text-emerald-400">Batas Bawah (Support)</strong> adalah area
                harga tempat pembeli sering mulai masuk.{' '}
                <strong className="text-rose-400">Batas Atas (Resistance)</strong> adalah area
                tempat kenaikan harga sering tertahan.
              </p>

              <div className="mt-3 grid grid-cols-3 gap-2 border-t border-slate-400/10 pt-2.5 font-mono text-[11px] tabular-nums">
                <div>
                  <span className="font-sans text-[10px] text-emerald-400">Batas Bawah</span>
                  <p className="mt-0.5 font-semibold text-slate-100">
                    {formatAssetPrice(stats.pivots.s1, activeAsset.category, activeAsset.quoteCurrency)}
                  </p>
                </div>
                <div>
                  <span className="font-sans text-[10px] text-sky-300">Titik Tengah</span>
                  <p className="mt-0.5 font-semibold text-slate-100">
                    {formatAssetPrice(stats.pivots.pivot, activeAsset.category, activeAsset.quoteCurrency)}
                  </p>
                </div>
                <div>
                  <span className="font-sans text-[10px] text-rose-400">Batas Atas</span>
                  <p className="mt-0.5 font-semibold text-slate-100">
                    {formatAssetPrice(stats.pivots.r1, activeAsset.category, activeAsset.quoteCurrency)}
                  </p>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Historical Price Dataset Table */}
      <section className="data-card rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-400/10 pb-3">
          <div className="flex items-center gap-2">
            <Table2 className="h-4 w-4 text-sky-400" />
            <div>
              <h3 className="text-sm font-semibold text-slate-100">
                Tabel Riwayat Harga ({activeAsset.displaySymbol} · {timeframe})
              </h3>
              <p className="text-[11px] text-slate-400">
                Catatan harga historis dalam WIB (UTC+7) · Menampilkan {recentCandles.length} dari{' '}
                {candles.length} data
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleExportOhlcv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/30 bg-sky-400/10 px-3 py-1.5 text-xs font-medium text-sky-200 transition hover:bg-sky-400/20"
          >
            <Download className="h-3.5 w-3.5" />
            Unduh Riwayat CSV
          </button>
        </div>

        <div className="mt-3 max-h-[340px] overflow-auto">
          <table className="w-full min-w-[680px] border-collapse text-left">
            <thead className="sticky top-0 bg-[#151C28]">
              <tr className="border-b border-slate-400/10 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                <th className="py-2 pl-2 pr-3">Waktu (WIB)</th>
                <th className="px-3 py-2 text-right">Pembukaan</th>
                <th className="px-3 py-2 text-right">Tertinggi</th>
                <th className="px-3 py-2 text-right">Terendah</th>
                <th className="px-3 py-2 text-right">Penutupan</th>
                <th className="px-3 py-2 text-right">Perubahan</th>
                <th className="py-2 pl-3 pr-2 text-right">Volume</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-400/10 font-mono text-xs tabular-nums">
              {recentCandles.map((c, idx) => {
                const barChange = c.open > 0 ? ((c.close - c.open) / c.open) * 100 : 0;
                const isUp = barChange >= 0;
                return (
                  <tr key={`${c.time}-${idx}`} className="hover:bg-[#1A2232]/60">
                    <td className="py-2 pl-2 pr-3 text-slate-300">{formatWibDateTime(c.time)}</td>
                    <td className="px-3 py-2 text-right text-slate-300">
                      {formatAssetPrice(c.open, activeAsset.category, activeAsset.quoteCurrency)}
                    </td>
                    <td className="px-3 py-2 text-right text-emerald-400/90">
                      {formatAssetPrice(c.high, activeAsset.category, activeAsset.quoteCurrency)}
                    </td>
                    <td className="px-3 py-2 text-right text-rose-400/90">
                      {formatAssetPrice(c.low, activeAsset.category, activeAsset.quoteCurrency)}
                    </td>
                    <td className="px-3 py-2 text-right font-semibold text-slate-100">
                      {formatAssetPrice(c.close, activeAsset.category, activeAsset.quoteCurrency)}
                    </td>
                    <td
                      className={`px-3 py-2 text-right font-medium ${
                        isUp ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {isUp ? '+' : ''}
                      {barChange.toFixed(2)}%
                    </td>
                    <td className="py-2 pl-3 pr-2 text-right text-slate-400">
                      {formatCompactNumber(c.volume)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
