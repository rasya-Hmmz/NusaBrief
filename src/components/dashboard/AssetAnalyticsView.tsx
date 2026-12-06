'use client';

import { useMemo } from 'react';
import { Download, Star } from 'lucide-react';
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
    <div className="flex flex-col gap-6">
      {/* Instrument Switcher Strip */}
      <div className="flex items-center gap-1.5 overflow-x-auto border-b border-[#D6CEC0] pb-3">
        <span className="shrink-0 pr-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#6F695F]">
          Pilih Aset
        </span>
        {assets.map((item) => {
          const active = item.symbol === activeAsset.symbol;
          return (
            <button
              key={item.symbol}
              type="button"
              onClick={() => onSelectAsset(item.symbol)}
              className={`shrink-0 border px-2.5 py-1 font-mono text-xs transition ${
                active
                  ? 'border-[#171614] bg-[#171614] font-semibold text-[#FBF8F2]'
                  : 'border-[#D6CEC0] bg-[#FBF8F2] text-[#3F3B35] hover:border-[#171614]'
              }`}
            >
              {item.displaySymbol}
            </button>
          );
        })}
      </div>

      {/* Active Asset Masthead */}
      <section className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-[#171614] pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="font-serif text-3xl font-bold tracking-tight text-[#171614]">
              {activeAsset.displaySymbol}
            </h2>
            <span className="border border-[#D6CEC0] bg-[#FBF8F2] px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#4A463F]">
              {activeAsset.exchange}
            </span>
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#6F695F]">
              Sumber: {activeAsset.dataSource}
            </span>
            <button
              type="button"
              onClick={() => onToggleFavorite(activeAsset.symbol)}
              aria-label="Favoritkan aset"
              className="p-1 text-[#8C857B] transition hover:text-[#8B2635]"
            >
              <Star
                className={`h-4 w-4 ${isStarred ? 'fill-[#8B2635] text-[#8B2635]' : ''}`}
              />
            </button>
          </div>
          <p className="mt-1 text-sm text-[#4A463F]">{activeAsset.name}</p>
        </div>

        <div className="text-left sm:text-right">
          <div className="font-mono text-3xl font-bold tracking-tight text-[#171614] tabular-nums">
            {formatAssetPrice(activeAsset.price, activeAsset.category, activeAsset.quoteCurrency)}
          </div>
          <div className="mt-0.5 flex items-center gap-2 sm:justify-end">
            <span
              className={`font-mono text-xs font-bold tabular-nums ${
                activeAsset.changePercent >= 0 ? 'text-[#166534]' : 'text-[#991B1B]'
              }`}
            >
              {activeAsset.changePercent >= 0 ? '+' : ''}
              {activeAsset.changePercent.toFixed(2)}%
            </span>
            <span className="text-[11px] text-[#6F695F]">24 jam terakhir</span>
          </div>
        </div>
      </section>

      {/* Plain-Indonesian 10-Second Beginner Analysis */}
      <section className="border-l-4 border-[#8B2635] bg-[#FBF8F2] px-5 py-5 shadow-[inset_0_0_0_1px_#D6CEC0]">
        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#8B2635]">
          Ringkasan Analisis 10 Detik (Bahasa Sederhana)
        </p>
        <p className="mt-2 font-serif text-lg font-bold leading-snug text-[#171614]">
          {insight.headline}
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4 border-t border-[#D6CEC0] pt-4 md:grid-cols-2 xl:grid-cols-4 xl:divide-x xl:divide-[#D6CEC0]">
          <div className="xl:pr-4">
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#6F695F]">
                Arah Tren
              </span>
              <span
                className={`font-mono text-[11px] font-bold ${
                  insight.trend.tone === 'bull'
                    ? 'text-[#166534]'
                    : insight.trend.tone === 'bear'
                      ? 'text-[#991B1B]'
                      : 'text-[#6F695F]'
                }`}
              >
                {insight.trend.label}
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#3F3B35]">
              {insight.trend.explanation}
            </p>
          </div>

          <div className="xl:px-4">
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#6F695F]">
                Momentum
              </span>
              <span
                className={`font-mono text-[11px] font-bold ${
                  insight.momentum.tone === 'bull'
                    ? 'text-[#166534]'
                    : insight.momentum.tone === 'bear'
                      ? 'text-[#991B1B]'
                      : 'text-[#6F695F]'
                }`}
              >
                {insight.momentum.label}
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#3F3B35]">
              {insight.momentum.explanation}
            </p>
          </div>

          <div className="xl:px-4">
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#6F695F]">
                Guncangan
              </span>
              <span className="font-mono text-[11px] font-bold text-[#8B2635]">
                {insight.volatility.label}
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#3F3B35]">
              {insight.volatility.explanation}
            </p>
          </div>

          <div className="xl:pl-4">
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#6F695F]">
                Posisi Harian
              </span>
              <span className="font-mono text-[11px] font-bold text-[#171614]">
                {insight.pricePosition.pct}%
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full bg-[#EDE6D8]">
              <div
                className="h-full bg-[#171614]"
                style={{ width: `${insight.pricePosition.pct}%` }}
              />
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#3F3B35]">
              <strong className="text-[#171614]">{insight.pricePosition.label}.</strong>{' '}
              {insight.pricePosition.explanation}
            </p>
          </div>
        </div>

        <p className="mt-4 border-t border-[#D6CEC0] pt-3 text-xs leading-relaxed text-[#4A463F]">
          <strong className="text-[#171614]">Catatan Pemula:</strong> {insight.beginnerTip}
        </p>
      </section>

      {/* Clean Price Chart + Explained Key Levels */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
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

        <section className="editorial-panel flex flex-col justify-between p-5 xl:col-span-4">
          <div>
            <div className="border-b border-[#171614] pb-2">
              <h3 className="font-serif text-lg font-bold text-[#171614]">
                Angka Penting &amp; Artinya
              </h3>
              <p className="text-[11px] text-[#6F695F]">
                Dihitung dari {candles.length} data grafik ({timeframe})
              </p>
            </div>

            <dl className="mt-4 grid grid-cols-2 gap-3 font-mono text-xs tabular-nums">
              <div className="border-b border-[#D6CEC0] pb-2.5">
                <dt className="font-sans text-[11px] text-[#6F695F]">Tertinggi 24J</dt>
                <dd className="mt-1 font-bold text-[#166534]">
                  {formatAssetPrice(activeAsset.high24h, activeAsset.category, activeAsset.quoteCurrency)}
                </dd>
              </div>
              <div className="border-b border-[#D6CEC0] pb-2.5">
                <dt className="font-sans text-[11px] text-[#6F695F]">Terendah 24J</dt>
                <dd className="mt-1 font-bold text-[#991B1B]">
                  {formatAssetPrice(activeAsset.low24h, activeAsset.category, activeAsset.quoteCurrency)}
                </dd>
              </div>
              <div className="border-b border-[#D6CEC0] pb-2.5">
                <dt className="font-sans text-[11px] text-[#6F695F]">Harga Rata-Rata</dt>
                <dd className="mt-1 font-bold text-[#171614]">
                  {periodStats
                    ? formatAssetPrice(periodStats.avgClose, activeAsset.category, activeAsset.quoteCurrency)
                    : '—'}
                </dd>
              </div>
              <div className="border-b border-[#D6CEC0] pb-2.5">
                <dt className="font-sans text-[11px] text-[#6F695F]">Volume 24J</dt>
                <dd className="mt-1 font-bold text-[#171614]">
                  {formatCompactNumber(activeAsset.volume24h)}
                </dd>
              </div>
            </dl>
          </div>

          {stats && (
            <div className="mt-4 bg-[#EDE6D8]/70 p-3.5">
              <p className="text-xs font-bold text-[#171614]">
                Batas Harga Harian (Support &amp; Resistance)
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-[#4A463F]">
                <strong className="text-[#166534]">Batas Bawah</strong> = area pembeli sering
                masuk. <strong className="text-[#991B1B]">Batas Atas</strong> = area kenaikan
                sering tertahan.
              </p>

              <div className="mt-3 grid grid-cols-3 gap-2 border-t border-[#D6CEC0] pt-2.5 font-mono text-[11px] tabular-nums">
                <div>
                  <span className="font-sans text-[10px] font-semibold text-[#166534]">
                    Batas Bawah
                  </span>
                  <p className="mt-0.5 font-bold text-[#171614]">
                    {formatAssetPrice(stats.pivots.s1, activeAsset.category, activeAsset.quoteCurrency)}
                  </p>
                </div>
                <div>
                  <span className="font-sans text-[10px] font-semibold text-[#6F695F]">
                    Titik Tengah
                  </span>
                  <p className="mt-0.5 font-bold text-[#171614]">
                    {formatAssetPrice(stats.pivots.pivot, activeAsset.category, activeAsset.quoteCurrency)}
                  </p>
                </div>
                <div>
                  <span className="font-sans text-[10px] font-semibold text-[#991B1B]">
                    Batas Atas
                  </span>
                  <p className="mt-0.5 font-bold text-[#171614]">
                    {formatAssetPrice(stats.pivots.r1, activeAsset.category, activeAsset.quoteCurrency)}
                  </p>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Historical Price Dataset Table */}
      <section className="border-t-2 border-[#171614] pt-5">
        <div className="flex flex-wrap items-end justify-between gap-3 pb-3">
          <div>
            <h3 className="font-serif text-xl font-bold text-[#171614]">
              Tabel Riwayat Harga ({activeAsset.displaySymbol} · {timeframe})
            </h3>
            <p className="text-xs text-[#6F695F]">
              Catatan harga historis dalam WIB (UTC+7) · Menampilkan {recentCandles.length} dari{' '}
              {candles.length} data
            </p>
          </div>

          <button
            type="button"
            onClick={handleExportOhlcv}
            className="inline-flex items-center gap-1.5 border border-[#171614] bg-[#FBF8F2] px-3 py-1.5 text-xs font-semibold text-[#171614] transition hover:bg-[#171614] hover:text-[#FBF8F2]"
          >
            <Download className="h-3.5 w-3.5" />
            Unduh Riwayat CSV
          </button>
        </div>

        <div className="max-h-[340px] overflow-auto border border-[#D6CEC0] bg-[#FBF8F2]">
          <table className="w-full min-w-[680px] border-collapse text-left">
            <thead className="sticky top-0 bg-[#EDE6D8]">
              <tr className="border-b border-[#D6CEC0] font-mono text-[10px] uppercase tracking-wider text-[#4A463F]">
                <th className="py-2.5 pl-3 pr-3">Waktu (WIB)</th>
                <th className="px-3 py-2.5 text-right">Pembukaan</th>
                <th className="px-3 py-2.5 text-right">Tertinggi</th>
                <th className="px-3 py-2.5 text-right">Terendah</th>
                <th className="px-3 py-2.5 text-right">Penutupan</th>
                <th className="px-3 py-2.5 text-right">Perubahan</th>
                <th className="py-2.5 pl-3 pr-3 text-right">Volume</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D6CEC0] font-mono text-xs tabular-nums">
              {recentCandles.map((c, idx) => {
                const barChange = c.open > 0 ? ((c.close - c.open) / c.open) * 100 : 0;
                const isUp = barChange >= 0;
                return (
                  <tr key={`${c.time}-${idx}`} className="hover:bg-[#EDE6D8]/50">
                    <td className="py-2 pl-3 pr-3 text-[#4A463F]">{formatWibDateTime(c.time)}</td>
                    <td className="px-3 py-2 text-right text-[#4A463F]">
                      {formatAssetPrice(c.open, activeAsset.category, activeAsset.quoteCurrency)}
                    </td>
                    <td className="px-3 py-2 text-right text-[#166534]">
                      {formatAssetPrice(c.high, activeAsset.category, activeAsset.quoteCurrency)}
                    </td>
                    <td className="px-3 py-2 text-right text-[#991B1B]">
                      {formatAssetPrice(c.low, activeAsset.category, activeAsset.quoteCurrency)}
                    </td>
                    <td className="px-3 py-2 text-right font-bold text-[#171614]">
                      {formatAssetPrice(c.close, activeAsset.category, activeAsset.quoteCurrency)}
                    </td>
                    <td
                      className={`px-3 py-2 text-right font-semibold ${
                        isUp ? 'text-[#166534]' : 'text-[#991B1B]'
                      }`}
                    >
                      {isUp ? '+' : ''}
                      {barChange.toFixed(2)}%
                    </td>
                    <td className="py-2 pl-3 pr-3 text-right text-[#6F695F]">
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
