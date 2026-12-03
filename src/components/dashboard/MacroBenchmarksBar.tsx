'use client';

import { ArrowDownRight, ArrowUpRight, Gauge, Landmark } from 'lucide-react';
import type { MarketAsset, MarketSentiment } from '@/lib/types';
import { formatAssetPrice } from '@/lib/trading-math';

interface MacroBenchmarksBarProps {
  assets: MarketAsset[];
  sentiment: MarketSentiment;
  onSelectAsset: (symbol: string) => void;
}

const BENCHMARK_SYMBOLS = ['IHSG', 'SPX', 'DXY', 'XAUUSD', 'USDIDR'];

export function MacroBenchmarksBar({
  assets,
  sentiment,
  onSelectAsset,
}: MacroBenchmarksBarProps) {
  const benchmarks = BENCHMARK_SYMBOLS.map((sym) => assets.find((a) => a.symbol === sym)).filter(
    (a): a is MarketAsset => Boolean(a)
  );

  const sentimentColor =
    sentiment.value >= 65
      ? 'text-emerald-400'
      : sentiment.value <= 35
        ? 'text-rose-400'
        : 'text-amber-300';

  const sentimentBarColor =
    sentiment.value >= 65
      ? 'bg-emerald-400'
      : sentiment.value <= 35
        ? 'bg-rose-400'
        : 'bg-amber-400';

  return (
    <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      {/* Left: 5 Core Macro & Commodity Benchmarks */}
      <div className="data-card flex flex-col justify-between rounded-2xl p-4 sm:p-5 lg:col-span-8">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-400/10 pb-3">
          <div className="flex items-center gap-2">
            <Landmark className="h-4 w-4 text-sky-400" />
            <div>
              <h2 className="text-sm font-semibold text-slate-100">
                Indikator Makro &amp; Acuan Utama
              </h2>
              <p className="text-[11px] text-slate-400">
                Acuan utama penggerak pasar saham, crypto, dan forex global &amp; Indonesia
              </p>
            </div>
          </div>
          <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
            Klik untuk riwayat data
          </span>
        </div>

        <div className="mt-3.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
          {benchmarks.map((item) => {
            const isUp = item.changePercent >= 0;
            return (
              <button
                key={item.symbol}
                type="button"
                onClick={() => onSelectAsset(item.symbol)}
                className="flex flex-col justify-between rounded-xl border border-slate-400/10 bg-[#0D1119] p-3 text-left transition hover:border-sky-400/35 hover:bg-[#131A27]"
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-mono text-xs font-semibold text-slate-200">
                    {item.displaySymbol}
                  </span>
                  <span className="rounded bg-slate-800/80 px-1 py-0.5 font-mono text-[9px] text-slate-400">
                    {item.exchange}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-[10px] text-slate-500">{item.name}</p>

                <div className="mt-3 font-mono text-sm font-bold text-slate-50 tabular-nums">
                  {formatAssetPrice(item.price, item.category, item.quoteCurrency)}
                </div>

                <div className="mt-1 flex items-center gap-0.5 font-mono text-[11px] font-medium tabular-nums">
                  {isUp ? (
                    <ArrowUpRight className="h-3 w-3 text-emerald-400" />
                  ) : (
                    <ArrowDownRight className="h-3 w-3 text-rose-400" />
                  )}
                  <span className={isUp ? 'text-emerald-400' : 'text-rose-400'}>
                    {isUp ? '+' : ''}
                    {item.changePercent.toFixed(2)}%
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right: Live Market Sentiment (Fear & Greed Index) */}
      <div className="data-card flex flex-col justify-between rounded-2xl p-4 sm:p-5 lg:col-span-4">
        <div className="flex items-center justify-between border-b border-slate-400/10 pb-3">
          <div className="flex items-center gap-2">
            <Gauge className="h-4 w-4 text-amber-400" />
            <div>
              <h2 className="text-sm font-semibold text-slate-100">Sentimen Pasar (F&amp;G)</h2>
              <p className="text-[11px] text-slate-400">Indeks psikologi pasar 0–100</p>
            </div>
          </div>
          <span className="rounded-md border border-slate-400/15 bg-[#0D1119] px-2 py-0.5 font-mono text-[10px] text-slate-400">
            {sentiment.source}
          </span>
        </div>

        <div className="mt-3.5 flex items-end justify-between gap-3">
          <div>
            <div className="flex items-baseline gap-2">
              <span className={`font-mono text-3xl font-bold tabular-nums ${sentimentColor}`}>
                {sentiment.value}
              </span>
              <span className="font-mono text-xs text-slate-500">/ 100</span>
            </div>
            <p className={`mt-0.5 text-sm font-semibold ${sentimentColor}`}>
              {sentiment.classification}
            </p>
          </div>

          <div className="text-right font-mono text-[11px] text-slate-400 tabular-nums">
            <p>
              Kemarin: <strong className="text-slate-200">{sentiment.previousValue}</strong>
            </p>
            <p className="mt-0.5">
              7 hari lalu: <strong className="text-slate-200">{sentiment.weekAgoValue}</strong>
            </p>
          </div>
        </div>

        {/* 0-100 Progress Bar */}
        <div className="mt-3">
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className={`h-full rounded-full transition-all ${sentimentBarColor}`}
              style={{ width: `${Math.max(4, Math.min(100, sentiment.value))}%` }}
            />
          </div>
          <div className="mt-1 flex justify-between font-mono text-[9px] text-slate-500">
            <span>Extreme Fear</span>
            <span>Neutral</span>
            <span>Extreme Greed</span>
          </div>
        </div>

        {/* 7-Day Mini Trend Bars */}
        <div className="mt-3 flex items-end justify-between gap-1.5 rounded-xl bg-[#0D1119] px-3 py-2">
          <span className="text-[10px] text-slate-500">Tren 7H</span>
          <div className="flex h-7 items-end gap-1.5">
            {sentiment.history.map((pt, idx) => (
              <div
                key={`${pt.timestamp}-${idx}`}
                title={`${pt.value} (${pt.classification})`}
                className={`w-2.5 rounded-sm ${
                  pt.value >= 65
                    ? 'bg-emerald-400/80'
                    : pt.value <= 35
                      ? 'bg-rose-400/80'
                      : 'bg-amber-400/80'
                }`}
                style={{ height: `${Math.max(20, pt.value)}%` }}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
