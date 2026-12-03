'use client';

import { useMemo } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  Download,
  Star,
  Table2,
} from 'lucide-react';
import type { Candle, MarketAsset, Timeframe } from '@/lib/types';
import {
  computeTechnicalSummary,
  formatAssetPrice,
  formatCompactNumber,
} from '@/lib/trading-math';
import { MarketChart } from '@/components/terminal/MarketChart';
import { TechnicalDataMatrix } from '@/components/terminal/TechnicalDataMatrix';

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
  const technicalSummary = useMemo(() => computeTechnicalSummary(candles), [candles]);

  const recentCandles = useMemo(() => {
    return [...candles].reverse().slice(0, 24);
  }, [candles]);

  const dayRangeProgress = useMemo(() => {
    const span = activeAsset.high24h - activeAsset.low24h;
    if (span <= 0) return 50;
    return Math.max(0, Math.min(100, ((activeAsset.price - activeAsset.low24h) / span) * 100));
  }, [activeAsset]);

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
    a.download = `${activeAsset.symbol}-${timeframe}-ohlcv.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Quick Instrument Switcher Bar */}
      <div className="terminal-panel flex items-center gap-1.5 overflow-x-auto rounded-2xl p-2.5">
        <span className="shrink-0 px-2 font-mono text-[10px] uppercase tracking-wider text-slate-500">
          Instrument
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
                  : 'border-transparent bg-[#0B0E14]/70 text-slate-400 hover:border-slate-400/20 hover:text-slate-200'
              }`}
            >
              {item.displaySymbol}
            </button>
          );
        })}
      </div>

      {/* Active Asset Summary Header */}
      <section className="terminal-panel rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-mono text-xl font-bold tracking-tight text-slate-100 sm:text-2xl">
                {activeAsset.displaySymbol}
              </h2>
              <span className="rounded-md border border-slate-400/15 bg-[#0B0E14] px-2 py-0.5 font-mono text-[11px] uppercase text-slate-400">
                {activeAsset.exchange}
              </span>
              <span className="rounded-md border border-sky-400/20 bg-sky-400/10 px-2 py-0.5 font-mono text-[10px] uppercase text-sky-300">
                {activeAsset.category}
              </span>
              <span className="rounded-md border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] uppercase text-emerald-300">
                {activeAsset.isLive ? 'Live Quote' : 'Snapshot'}
              </span>
              <button
                type="button"
                onClick={() => onToggleFavorite(activeAsset.symbol)}
                aria-label="Toggle favorite"
                className="rounded-lg border border-slate-400/15 bg-[#0B0E14] p-1 text-slate-400 transition hover:text-amber-400"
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
              <span className="font-mono text-[11px] text-slate-500">24h Change</span>
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-slate-400/10 pt-4 sm:grid-cols-4">
          <div className="rounded-xl bg-[#0B0E14]/80 px-3 py-2">
            <p className="text-[11px] text-slate-500">24h High</p>
            <p className="mt-0.5 font-mono text-xs font-semibold text-emerald-400 tabular-nums">
              {formatAssetPrice(activeAsset.high24h, activeAsset.category, activeAsset.quoteCurrency)}
            </p>
          </div>
          <div className="rounded-xl bg-[#0B0E14]/80 px-3 py-2">
            <p className="text-[11px] text-slate-500">24h Low</p>
            <p className="mt-0.5 font-mono text-xs font-semibold text-rose-400 tabular-nums">
              {formatAssetPrice(activeAsset.low24h, activeAsset.category, activeAsset.quoteCurrency)}
            </p>
          </div>
          <div className="rounded-xl bg-[#0B0E14]/80 px-3 py-2">
            <p className="text-[11px] text-slate-500">24h Volume</p>
            <p className="mt-0.5 font-mono text-xs font-semibold text-slate-200 tabular-nums">
              {formatCompactNumber(activeAsset.volume24h)}
            </p>
          </div>
          <div className="rounded-xl bg-[#0B0E14]/80 px-3 py-2">
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>24h Range Position</span>
              <span className="font-mono text-[10px] text-slate-400">
                {Math.round(dayRangeProgress)}%
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-sky-400 transition-all"
                style={{ width: `${dayRangeProgress}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Chart + Statistical Matrix Side by Side on Desktop */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <MarketChart
            asset={activeAsset}
            candles={candles}
            timeframe={timeframe}
            onTimeframeChange={onTimeframeChange}
            loading={chartLoading}
            source={candleSource}
          />
        </div>
        <div className="xl:col-span-5">
          <TechnicalDataMatrix
            asset={activeAsset}
            summary={technicalSummary}
            timeframe={timeframe}
          />
        </div>
      </div>

      {/* Historical OHLCV Data Table */}
      <section className="terminal-panel rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-400/10 pb-3">
          <div className="flex items-center gap-2">
            <Table2 className="h-4 w-4 text-sky-400" />
            <div>
              <h3 className="text-sm font-semibold text-slate-100">
                Historical OHLCV Dataset ({activeAsset.displaySymbol} · {timeframe})
              </h3>
              <p className="text-[11px] text-slate-500">
                Verified interval bars in WIB (UTC+7) · Latest {recentCandles.length} of{' '}
                {candles.length} records
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleExportOhlcv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/30 bg-sky-400/10 px-3 py-1.5 text-xs font-medium text-sky-300 transition hover:bg-sky-400/20"
          >
            <Download className="h-3.5 w-3.5" />
            Download OHLCV CSV
          </button>
        </div>

        <div className="mt-3 max-h-[380px] overflow-auto">
          <table className="w-full min-w-[680px] border-collapse text-left">
            <thead className="sticky top-0 bg-[#111622]">
              <tr className="border-b border-slate-400/10 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                <th className="py-2 pl-2 pr-3">Timestamp (WIB)</th>
                <th className="px-3 py-2 text-right">Open</th>
                <th className="px-3 py-2 text-right">High</th>
                <th className="px-3 py-2 text-right">Low</th>
                <th className="px-3 py-2 text-right">Close</th>
                <th className="px-3 py-2 text-right">Bar Change</th>
                <th className="py-2 pl-3 pr-2 text-right">Volume</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-400/10 font-mono text-xs tabular-nums">
              {recentCandles.map((c, idx) => {
                const barChange = c.open > 0 ? ((c.close - c.open) / c.open) * 100 : 0;
                const isUp = barChange >= 0;
                return (
                  <tr key={`${c.time}-${idx}`} className="hover:bg-[#161D2D]/50">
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
