'use client';

import { useMemo, useState } from 'react';
import { Loader2 } from 'lucide-react';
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
  const padRight = 74;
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
  const strokeColor = isPositive ? '#166534' : '#991B1B';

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
    <section className="editorial-card flex flex-col rounded-2xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAE5DC] pb-3.5">
        <div>
          <h3 className="font-serif text-lg font-bold text-[#171614]">
            Grafik Pergerakan Harga ({asset.displaySymbol})
          </h3>
          <p className="text-[11px] text-[#6F695F]">
            Interval {timeframe} · Sumber: {source === 'live' ? asset.dataSource : 'Snapshot'}
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-[#F5F3EE] p-1">
          {TIMEFRAMES.map((tf) => (
            <button
              key={tf.id}
              type="button"
              onClick={() => onTimeframeChange(tf.id)}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                timeframe === tf.id
                  ? 'bg-white text-[#141311] shadow-xs'
                  : 'text-[#6E6960] hover:text-[#141311]'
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
            <span className="text-[#6F695F]">
              WIB:{' '}
              <strong className="font-semibold text-[#171614]">
                {formatWibShort(activePoint.time, timeframe)}
              </strong>
            </span>
            <span className="text-[#6F695F]">
              Harga:{' '}
              <strong className="font-bold text-[#171614]">
                {formatAssetPrice(activePoint.close, asset.category, asset.quoteCurrency)}
              </strong>
            </span>
            <span className="text-[#6F695F]">
              Rentang:{' '}
              <strong className="font-normal text-[#3F3B35]">
                {formatAxisLabel(activePoint.low, asset)} – {formatAxisLabel(activePoint.high, asset)}
              </strong>
            </span>
          </div>
        ) : (
          <span className="text-[#6F695F]">Data riwayat belum tersedia</span>
        )}
        <span
          className={`font-mono text-xs font-bold tabular-nums ${
            isPositive ? 'text-[#166534]' : 'text-[#991B1B]'
          }`}
        >
          Periode: {isPositive ? '+' : ''}
          {periodChangePct.toFixed(2)}%
        </span>
      </div>

      {/* Editorial Ink Area Chart */}
      <div className="relative mt-3 overflow-hidden rounded-xl border border-[#EAE5DC] bg-[#FAF8F4]">
        {loading && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#F6F1E7]/80">
            <div className="flex items-center gap-2 border border-[#D6CEC0] bg-[#FBF8F2] px-3 py-1.5 text-xs text-[#171614]">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#8B2635]" />
              Memuat grafik {asset.displaySymbol}...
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
            <linearGradient id="editorialAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={strokeColor} stopOpacity="0.16" />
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
                  stroke="#D6CEC0"
                  strokeDasharray="2 3"
                />
                <text
                  x={padLeft + plotW + 8}
                  y={y + 3.5}
                  fill="#6F695F"
                  fontSize="10"
                  fontFamily="var(--font-jetbrains), monospace"
                >
                  {formatAxisLabel(val, asset)}
                </text>
              </g>
            );
          })}

          {areaPath && <path d={areaPath} fill="url(#editorialAreaGrad)" />}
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
                stroke="#171614"
                strokeOpacity="0.3"
                strokeDasharray="3 3"
              />
              <circle
                cx={xOf(hoverIdx)}
                cy={yOf(activePoint.close)}
                r={4}
                fill={strokeColor}
                stroke="#FBF8F2"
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
              fill="#6F695F"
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
