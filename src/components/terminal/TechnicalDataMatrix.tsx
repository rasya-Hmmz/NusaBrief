'use client';

import { Activity, Gauge, Layers, ShieldAlert, TrendingUp } from 'lucide-react';
import type { MarketAsset } from '@/lib/types';
import { formatAssetPrice, type TechnicalSummary } from '@/lib/trading-math';

interface TechnicalDataMatrixProps {
  asset: MarketAsset;
  summary: TechnicalSummary | null;
  timeframe: string;
}

function formatDistancePct(target: number, current: number): string {
  if (!current || !Number.isFinite(target)) return '—';
  const pct = ((target - current) / current) * 100;
  return `${pct >= 0 ? '+' : ''}${pct.toFixed(2)}%`;
}

export function TechnicalDataMatrix({
  asset,
  summary,
  timeframe,
}: TechnicalDataMatrixProps) {
  if (!summary) {
    return (
      <section className="terminal-panel rounded-2xl p-4">
        <p className="font-mono text-xs text-slate-500">
          Insufficient candle history to compute technical indicators.
        </p>
      </section>
    );
  }

  const biasStyles: Record<TechnicalSummary['bias']['label'], string> = {
    'Strong Buy': 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
    Buy: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
    Neutral: 'border-slate-400/20 bg-slate-800/70 text-slate-300',
    Sell: 'border-rose-500/30 bg-rose-500/10 text-rose-400',
    'Strong Sell': 'border-rose-500/40 bg-rose-500/15 text-rose-300',
  };

  const rsiColor =
    summary.rsi14 >= 70
      ? 'text-rose-400'
      : summary.rsi14 <= 30
        ? 'text-emerald-400'
        : summary.rsi14 >= 55
          ? 'text-emerald-300'
          : summary.rsi14 <= 45
            ? 'text-rose-300'
            : 'text-slate-200';

  const pivotLevels = [
    { label: 'S2', value: summary.pivots.s2, tone: 'text-emerald-400' },
    { label: 'S1', value: summary.pivots.s1, tone: 'text-emerald-300' },
    { label: 'PIVOT', value: summary.pivots.pivot, tone: 'text-sky-300' },
    { label: 'R1', value: summary.pivots.r1, tone: 'text-rose-300' },
    { label: 'R2', value: summary.pivots.r2, tone: 'text-rose-400' },
  ];

  return (
    <section className="terminal-panel flex flex-col gap-4 rounded-2xl p-4 sm:p-5">
      {/* Header + Composite Bias */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-400/10 pb-3">
        <div className="flex items-center gap-2">
          <Gauge className="h-4 w-4 text-sky-400" />
          <div>
            <h3 className="text-sm font-semibold text-slate-100">
              Quantitative Technical Matrix ({timeframe})
            </h3>
            <p className="text-[11px] text-slate-500">
              Computed live from {asset.displaySymbol} OHLCV bars · 4-factor signal consensus
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="font-mono text-[11px] text-slate-400 tabular-nums">
            <span className="text-emerald-400">{summary.bias.bullishCount} Bull</span>
            {' · '}
            <span className="text-slate-400">{summary.bias.neutralCount} Neut</span>
            {' · '}
            <span className="text-rose-400">{summary.bias.bearishCount} Bear</span>
          </span>
          <span
            className={`rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold ${biasStyles[summary.bias.label]}`}
          >
            {summary.bias.label.toUpperCase()}
          </span>
        </div>
      </div>

      {/* 6 Quantitative Indicator Cards */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {/* RSI 14 */}
        <div className="rounded-xl border border-slate-400/10 bg-[#0B0E14]/85 p-3">
          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <span>RSI (14)</span>
            <span className={`font-mono text-[10px] font-medium ${rsiColor}`}>
              {summary.rsiSignal}
            </span>
          </div>
          <div className={`mt-1 font-mono text-lg font-semibold tabular-nums ${rsiColor}`}>
            {summary.rsi14.toFixed(1)}
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className={`h-full rounded-full transition-all ${
                summary.rsi14 >= 70
                  ? 'bg-rose-500'
                  : summary.rsi14 <= 30
                    ? 'bg-emerald-500'
                    : 'bg-sky-400'
              }`}
              style={{ width: `${Math.max(4, Math.min(100, summary.rsi14))}%` }}
            />
          </div>
        </div>

        {/* MACD */}
        <div className="rounded-xl border border-slate-400/10 bg-[#0B0E14]/85 p-3">
          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <span>MACD (12,26,9)</span>
            <span
              className={`font-mono text-[10px] font-medium ${
                summary.macd.bias === 'Bullish'
                  ? 'text-emerald-400'
                  : summary.macd.bias === 'Bearish'
                    ? 'text-rose-400'
                    : 'text-slate-400'
              }`}
            >
              {summary.macd.bias}
            </span>
          </div>
          <div
            className={`mt-1 font-mono text-base font-semibold tabular-nums ${
              summary.macd.histogram >= 0 ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {summary.macd.histogram >= 0 ? '+' : ''}
            {Math.abs(summary.macd.histogram) >= 1
              ? summary.macd.histogram.toFixed(2)
              : summary.macd.histogram.toFixed(5)}
          </div>
          <p className="mt-1.5 truncate font-mono text-[10px] text-slate-500 tabular-nums">
            Hist · Line {summary.macd.line >= 0 ? '+' : ''}
            {Math.abs(summary.macd.line) >= 1
              ? summary.macd.line.toFixed(2)
              : summary.macd.line.toFixed(4)}
          </p>
        </div>

        {/* EMA 20 / 50 */}
        <div className="rounded-xl border border-slate-400/10 bg-[#0B0E14]/85 p-3">
          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1">
              <TrendingUp className="h-3 w-3 text-sky-400" />
              EMA 20 / 50
            </span>
            <span
              className={`font-mono text-[10px] font-medium ${
                summary.emaTrend === 'Bullish'
                  ? 'text-emerald-400'
                  : summary.emaTrend === 'Bearish'
                    ? 'text-rose-400'
                    : 'text-slate-400'
              }`}
            >
              {summary.emaTrend}
            </span>
          </div>
          <div className="mt-1 font-mono text-xs font-semibold text-slate-200 tabular-nums">
            20: {formatAssetPrice(summary.ema20, asset.category, asset.quoteCurrency)}
          </div>
          <div className="mt-1 font-mono text-[11px] text-slate-400 tabular-nums">
            50: {formatAssetPrice(summary.ema50, asset.category, asset.quoteCurrency)}
          </div>
        </div>

        {/* ATR 14 Volatility */}
        <div className="rounded-xl border border-slate-400/10 bg-[#0B0E14]/85 p-3">
          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1">
              <ShieldAlert className="h-3 w-3 text-amber-400" />
              ATR (14)
            </span>
            <span className="font-mono text-[10px] text-amber-300">
              {summary.atrPercent}% vol
            </span>
          </div>
          <div className="mt-1 font-mono text-base font-semibold text-slate-100 tabular-nums">
            {formatAssetPrice(summary.atr14, asset.category, asset.quoteCurrency)}
          </div>
          <p className="mt-1.5 text-[10px] text-slate-500">
            Suggested SL buffer: 1.5× ATR
          </p>
        </div>

        {/* Bollinger Bands %B */}
        <div className="rounded-xl border border-slate-400/10 bg-[#0B0E14]/85 p-3">
          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1">
              <Layers className="h-3 w-3 text-sky-400" />
              Bollinger %B
            </span>
            <span className="font-mono text-[10px] text-slate-400">20, 2σ</span>
          </div>
          <div className="mt-1 font-mono text-base font-semibold text-slate-100 tabular-nums">
            {summary.bollinger.percentB}%
          </div>
          <p className="mt-1.5 truncate font-mono text-[10px] text-slate-500 tabular-nums">
            {summary.bollinger.percentB > 85
              ? 'Near Upper Band'
              : summary.bollinger.percentB < 15
                ? 'Near Lower Band'
                : 'Inside Mid Channel'}
          </p>
        </div>

        {/* Relative Volume */}
        <div className="rounded-xl border border-slate-400/10 bg-[#0B0E14]/85 p-3">
          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1">
              <Activity className="h-3 w-3 text-emerald-400" />
              Rel. Volume
            </span>
            <span className="font-mono text-[10px] text-slate-400">vs 20-bar</span>
          </div>
          <div
            className={`mt-1 font-mono text-base font-semibold tabular-nums ${
              summary.volumeRatio >= 1.3
                ? 'text-amber-300'
                : summary.volumeRatio <= 0.6
                  ? 'text-slate-400'
                  : 'text-slate-100'
            }`}
          >
            {summary.volumeRatio.toFixed(2)}×
          </div>
          <p className="mt-1.5 text-[10px] text-slate-500">
            {summary.volumeRatio >= 1.3
              ? 'Elevated participation'
              : summary.volumeRatio <= 0.6
                ? 'Quiet consolidation'
                : 'Normal liquidity'}
          </p>
        </div>
      </div>

      {/* Key Support & Resistance Pivot Ladder */}
      <div className="rounded-xl border border-slate-400/10 bg-[#0B0E14]/80 p-3">
        <div className="mb-2.5 flex items-center justify-between">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Key Support &amp; Resistance Levels (24-Bar Pivot)
          </span>
          <span className="font-mono text-[10px] text-slate-500">Distance from Spot</span>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {pivotLevels.map((lvl) => (
            <div
              key={lvl.label}
              className="rounded-lg border border-slate-400/10 bg-[#111622] px-2.5 py-2"
            >
              <div className="flex items-center justify-between font-mono text-[10px]">
                <span className={`font-semibold ${lvl.tone}`}>{lvl.label}</span>
                <span className="text-slate-500 tabular-nums">
                  {formatDistancePct(lvl.value, asset.price)}
                </span>
              </div>
              <div className="mt-1 truncate font-mono text-xs font-semibold text-slate-100 tabular-nums">
                {formatAssetPrice(lvl.value, asset.category, asset.quoteCurrency)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
