'use client';

import { useMemo, useState } from 'react';
import { Loader2, TrendingUp } from 'lucide-react';
import type { Candle, MarketAsset, Timeframe } from '@/lib/types';
import { formatAssetPrice } from '@/lib/trading-math';

interface CleanPriceChartProps {
  asset: MarketAsset;
  candles: Candle[];
  timeframe: Timeframe;
  onTimeframeChange: (tf: Timeframe) => void;
  loading: boolean;
  source: string;
}

const TIMEFRAMES: Array<{ id: Timeframe; label: string }> = [
  { id: '15m', label: '15 Menit' },
  { id: '1h', label: '1 Jam' },
  { id: '4h', label: '4 Jam' },
  { id: '1d', label: '1 Hari' },
];

function formatWibShort(unixMs: number, tf: Timeframe): string {
  const date = new Date(unixMs);
  if (tf === '1d') {
    return date.toLocaleDateString('en-GB', {
      timeZone: 'Asia/Jakarta',
      day: '2-digit',
      month: 'short',
    });
  }
  return date.toLocaleTimeString('en-GB', {
    timeZone: 'Asia/Jakarta',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

function formatAxisLabel(price: number, asset: MarketAsset): string {
  if (asset.quoteCurrency === 'IDR') {
    return Math.round(price).toLocaleString('en-US');
  }
  if (asset.quoteCurrency === 'PTS') {
    return price.toLocaleString('en-US', { maximumFractionDigits: 1 });
  }
  if (asset.category === 'forex') {
    return price >= 100 ? price.toFixed(2) : price.toFixed(4);
  }
  if (price >= 1000) return price.toLocaleString('en-US', { maximumFractionDigits: 1 });
  if (price >= 1) return price.toFixed(2);
  return price.toFixed(4);
}

export function CleanPriceChart({
  asset,
  candles,
  timeframe,
  onTimeframeChange,
  loading,
  source,
}: CleanPriceChartProps) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const width = 760;
  const height = 280;
  const padTop = 18;
  const padRight = 72;
  const padBottom = 26;
  const padLeft = 10;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const { minP, maxP, periodChangePct } = useMemo(() => {
    if (candles.length === 0) return { minP: 0, maxP: 1, periodChangePct: 0 };
    let lo = Infinity;
    let hi = -Infinity;
    for (const c of candles) {
      if (c.close < lo) lo = c.close;
      if (c.close > hi) hi = c.close;
    }
    const spread = hi - lo || hi * 0.02 || 1;
    const first = candles[0].close;
    const last = candles[candles.length - 1].close;
    const pct = first > 0 ? ((last - first) / first) * 100 : 0;
    return {
      minP: lo - spread * 0.1,
      maxP: hi + spread * 0.1,
      periodChangePct: pct,
    };
  }, [candles]);

  const isPositive = periodChangePct >= 0;
  const strokeColor = isPositive ? '#10B981' : '#EF4444';

  const xOf = (i: number) =>
    candles.length <= 1 ? padLeft + plotW / 2 : padLeft + (i / (candles.length - 1)) * plotW;
  const yOf = (p: number) => padTop + plotH - ((p - minP) / (maxP - minP || 1)) * plotH;

  const { linePath, areaPath } = useMemo(() => {
    if (candles.length === 0) return { linePath: '', areaPath: '' };
    const line = candles
      .map((c, i) => `${i === 0 ? 'M' : 'L'} ${xOf(i).toFixed(1)} ${yOf(c.close).toFixed(1)}`)
      .join(' ');
    const bottomY = (padTop + plotH).toFixed(1);
    const area = `${line} L ${xOf(candles.length - 1).toFixed(1)} ${bottomY} L ${xOf(0).toFixed(1)} ${bottomY} Z`;
    return { linePath: line, areaPath: area };
  }, [candles, minP, maxP]);

  const activeIndex =
    hoverIdx !== null && hoverIdx >= 0 && hoverIdx < candles.length ? hoverIdx : candles.length - 1;
  const activePoint = candles[activeIndex];

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (candles.length === 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * width;
    const idx = Math.round(((relX - padLeft) / plotW) * (candles.length - 1));
    if (idx >= 0 && idx < candles.length) setHoverIdx(idx);
    else setHoverIdx(null);
  };

  const gridSteps = [0, 0.25, 0.5, 0.75, 1];
  const timeTicks = useMemo(() => {
    if (candles.length < 4) return [];
    const out: number[] = [];
    for (let i = 0; i < 5; i += 1) {
      const idx = Math.round((i / 4) * (candles.length - 1));
      if (!out.includes(idx)) out.push(idx);
    }
    return out;
  }, [candles]);

  return (
    <section className="data-card flex flex-col rounded-2xl p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-400/10 pb-3">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-sky-400" />
          <div>
            <h3 className="text-sm font-semibold text-slate-100">
              Grafik Pergerakan Harga ({asset.displaySymbol})
            </h3>
            <p className="text-[11px] text-slate-400">
              Interval {timeframe} · Sumber: {source === 'live' ? asset.dataSource : 'Snapshot'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 rounded-xl bg-[#0D1119] p-1">
          {TIMEFRAMES.map((tf) => (
            <button
              key={tf.id}
              type="button"
              onClick={() => onTimeframeChange(tf.id)}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                timeframe === tf.id
                  ? 'bg-sky-400/15 text-sky-200'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tf.label}
            </button>
          ))}
        </div>
      </div>

      {/* Hover Readout Bar */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        {activePoint ? (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono tabular-nums">
            <span className="text-slate-400">
              Waktu (WIB):{' '}
              <strong className="font-medium text-slate-200">
                {formatWibShort(activePoint.time, timeframe)}
              </strong>
            </span>
            <span className="text-slate-400">
              Harga:{' '}
              <strong className="font-semibold text-slate-100">
                {formatAssetPrice(activePoint.close, asset.category, asset.quoteCurrency)}
              </strong>
            </span>
            <span className="text-slate-400">
              Rentang Bar:{' '}
              <strong className="font-normal text-slate-300">
                {formatAxisLabel(activePoint.low, asset)} – {formatAxisLabel(activePoint.high, asset)}
              </strong>
            </span>
          </div>
        ) : (
          <span className="text-slate-500">Data riwayat belum tersedia</span>
        )}
        <span
          className={`font-mono text-xs font-semibold tabular-nums ${
            isPositive ? 'text-emerald-400' : 'text-rose-400'
          }`}
        >
          Periode: {isPositive ? '+' : ''}
          {periodChangePct.toFixed(2)}%
        </span>
      </div>

      {/* Clean Area Line SVG */}
      <div className="relative mt-2.5 overflow-hidden rounded-xl bg-[#0D1119] ring-1 ring-slate-400/10">
        {loading && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#0D1119]/70 backdrop-blur-[2px]">
            <div className="flex items-center gap-2 rounded-lg border border-slate-400/15 bg-[#151C28] px-3 py-1.5 text-xs text-slate-300">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-sky-400" />
              Memuat data harga {asset.displaySymbol}...
            </div>
          </div>
        )}

        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-[240px] w-full select-none sm:h-[280px]"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoverIdx(null)}
        >
          <defs>
            <linearGradient id="cleanAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={strokeColor} stopOpacity="0.22" />
              <stop offset="100%" stopColor={strokeColor} stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {gridSteps.map((step) => {
            const y = padTop + step * plotH;
            const val = maxP - step * (maxP - minP);
            return (
              <g key={step}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={padLeft + plotW}
                  y2={y}
                  stroke="rgba(148, 163, 184, 0.08)"
                  strokeDasharray="3 4"
                />
                <text
                  x={padLeft + plotW + 8}
                  y={y + 3.5}
                  fill="#64748B"
                  fontSize="10"
                  fontFamily="var(--font-jetbrains), monospace"
                >
                  {formatAxisLabel(val, asset)}
                </text>
              </g>
            );
          })}

          {areaPath && <path d={areaPath} fill="url(#cleanAreaGrad)" />}
          {linePath && (
            <path
              d={linePath}
              fill="none"
              stroke={strokeColor}
              strokeWidth={2}
              strokeLinejoin="round"
            />
          )}

          {hoverIdx !== null && activePoint && (
            <g>
              <line
                x1={xOf(hoverIdx)}
                y1={padTop}
                x2={xOf(hoverIdx)}
                y2={padTop + plotH}
                stroke="rgba(226, 232, 240, 0.22)"
                strokeDasharray="3 3"
              />
              <circle
                cx={xOf(hoverIdx)}
                cy={yOf(activePoint.close)}
                r={4}
                fill={strokeColor}
                stroke="#0D1119"
                strokeWidth={2}
              />
            </g>
          )}

          {timeTicks.map((idx) => (
            <text
              key={idx}
              x={xOf(idx)}
              y={height - 7}
              textAnchor="middle"
              fill="#64748B"
              fontSize="10"
              fontFamily="var(--font-jetbrains), monospace"
            >
              {formatWibShort(candles[idx].time, timeframe)}
            </text>
          ))}
        </svg>
      </div>
    </section>
  );
}
