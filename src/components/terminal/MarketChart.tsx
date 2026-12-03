'use client';

import { useMemo, useState } from 'react';
import { CandlestickChart, LineChart, Loader2 } from 'lucide-react';
import type { Candle, MarketAsset, Timeframe } from '@/lib/types';
import { computeMovingAverage, formatAssetPrice, formatCompactNumber } from '@/lib/trading-math';

interface MarketChartProps {
  asset: MarketAsset;
  candles: Candle[];
  timeframe: Timeframe;
  onTimeframeChange: (tf: Timeframe) => void;
  loading: boolean;
  source: string;
}

const TIMEFRAMES: Timeframe[] = ['15m', '1h', '4h', '1d'];

function formatCandleTime(unixMs: number, timeframe: Timeframe): string {
  const date = new Date(unixMs);
  if (timeframe === '1d') {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

function formatAxisPrice(price: number, asset: MarketAsset): string {
  if (asset.quoteCurrency === 'IDR') {
    return Math.round(price).toLocaleString('en-US');
  }
  if (asset.category === 'forex') {
    return price >= 100 ? price.toFixed(2) : price.toFixed(4);
  }
  if (price >= 1000) return price.toLocaleString('en-US', { maximumFractionDigits: 1 });
  if (price >= 1) return price.toFixed(2);
  return price.toFixed(4);
}

export function MarketChart({
  asset,
  candles,
  timeframe,
  onTimeframeChange,
  loading,
  source,
}: MarketChartProps) {
  const [chartMode, setChartMode] = useState<'candles' | 'area'>('candles');
  const [showMA7, setShowMA7] = useState(true);
  const [showMA25, setShowMA25] = useState(true);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  const ma7 = useMemo(() => computeMovingAverage(candles, 7), [candles]);
  const ma25 = useMemo(() => computeMovingAverage(candles, 25), [candles]);

  const width = 760;
  const height = 340;
  const padTop = 18;
  const padRight = 72;
  const padBottom = 28;
  const padLeft = 10;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const pricePlotH = plotH * 0.78;
  const volPlotH = plotH * 0.17;
  const volTopY = padTop + plotH - volPlotH;

  const { minPrice, maxPrice, maxVol } = useMemo(() => {
    if (candles.length === 0) {
      return { minPrice: 0, maxPrice: 1, maxVol: 1 };
    }
    let minP = Infinity;
    let maxP = -Infinity;
    let maxV = 0;

    for (let i = 0; i < candles.length; i += 1) {
      const c = candles[i];
      if (c.low < minP) minP = c.low;
      if (c.high > maxP) maxP = c.high;
      if (c.volume > maxV) maxV = c.volume;
      if (showMA7 && ma7[i] !== null) {
        minP = Math.min(minP, ma7[i]!);
        maxP = Math.max(maxP, ma7[i]!);
      }
      if (showMA25 && ma25[i] !== null) {
        minP = Math.min(minP, ma25[i]!);
        maxP = Math.max(maxP, ma25[i]!);
      }
    }

    const spread = maxP - minP || maxP * 0.02 || 1;
    return {
      minPrice: minP - spread * 0.08,
      maxPrice: maxP + spread * 0.08,
      maxVol: maxV || 1,
    };
  }, [candles, ma7, ma25, showMA7, showMA25]);

  const priceToY = (p: number) => {
    const ratio = (p - minPrice) / (maxPrice - minPrice || 1);
    return padTop + pricePlotH - ratio * pricePlotH;
  };

  const indexToX = (i: number) => {
    if (candles.length <= 1) return padLeft + plotW / 2;
    const step = plotW / candles.length;
    return padLeft + step * i + step / 2;
  };

  const buildLinePath = (values: Array<number | null>) => {
    let d = '';
    for (let i = 0; i < values.length; i += 1) {
      const val = values[i];
      if (val === null) continue;
      const x = indexToX(i);
      const y = priceToY(val);
      d += d === '' || values[i - 1] === null ? `M ${x.toFixed(1)} ${y.toFixed(1)} ` : `L ${x.toFixed(1)} ${y.toFixed(1)} `;
    }
    return d.trim();
  };

  const areaPaths = useMemo(() => {
    if (candles.length === 0) return { line: '', area: '' };
    const line = candles
      .map((c, i) => `${i === 0 ? 'M' : 'L'} ${indexToX(i).toFixed(1)} ${priceToY(c.close).toFixed(1)}`)
      .join(' ');
    const firstX = indexToX(0).toFixed(1);
    const lastX = indexToX(candles.length - 1).toFixed(1);
    const bottomY = (padTop + pricePlotH).toFixed(1);
    const area = `${line} L ${lastX} ${bottomY} L ${firstX} ${bottomY} Z`;
    return { line, area };
  }, [candles, minPrice, maxPrice]);

  const activeIdx =
    hoverIndex !== null && hoverIndex >= 0 && hoverIndex < candles.length
      ? hoverIndex
      : candles.length - 1;
  const activeCandle = candles[activeIdx];
  const latestCandle = candles[candles.length - 1];
  const isUpOverall =
    candles.length >= 2 ? candles[candles.length - 1].close >= candles[0].open : true;

  const gridLevels = [0, 0.25, 0.5, 0.75, 1];
  const stepWidth = candles.length > 0 ? plotW / candles.length : 10;
  const candleWidth = Math.max(2.5, Math.min(10, stepWidth * 0.62));

  const handlePointerMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (candles.length === 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * width;
    const rawIdx = Math.floor(((relX - padLeft) / plotW) * candles.length);
    if (rawIdx >= 0 && rawIdx < candles.length) {
      setHoverIndex(rawIdx);
    } else {
      setHoverIndex(null);
    }
  };

  const timeLabels = useMemo(() => {
    if (candles.length < 4) return [];
    const count = 5;
    const indices: number[] = [];
    for (let i = 0; i < count; i += 1) {
      const idx = Math.round((i / (count - 1)) * (candles.length - 1));
      if (!indices.includes(idx)) indices.push(idx);
    }
    return indices;
  }, [candles]);

  return (
    <section className="terminal-panel flex flex-col rounded-2xl p-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-400/10 pb-3">
        <div className="flex items-center gap-1 rounded-lg bg-[#0B0E14] p-1">
          {TIMEFRAMES.map((tf) => (
            <button
              key={tf}
              type="button"
              onClick={() => onTimeframeChange(tf)}
              className={`rounded-md px-2.5 py-1 font-mono text-xs font-medium transition ${
                timeframe === tf
                  ? 'bg-sky-400/15 text-sky-300'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tf}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowMA7((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-[11px] transition ${
              showMA7
                ? 'border-sky-400/35 bg-sky-400/10 text-sky-300'
                : 'border-slate-400/10 bg-[#0B0E14] text-slate-500 hover:text-slate-300'
            }`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
            MA7
          </button>
          <button
            type="button"
            onClick={() => setShowMA25((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-[11px] transition ${
              showMA25
                ? 'border-amber-400/35 bg-amber-400/10 text-amber-300'
                : 'border-slate-400/10 bg-[#0B0E14] text-slate-500 hover:text-slate-300'
            }`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
            MA25
          </button>

          <div className="flex items-center gap-1 rounded-lg bg-[#0B0E14] p-1">
            <button
              type="button"
              onClick={() => setChartMode('candles')}
              aria-label="Candlestick view"
              className={`rounded-md p-1.5 transition ${
                chartMode === 'candles'
                  ? 'bg-slate-700/60 text-slate-100'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <CandlestickChart className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setChartMode('area')}
              aria-label="Area line view"
              className={`rounded-md p-1.5 transition ${
                chartMode === 'area'
                  ? 'bg-slate-700/60 text-slate-100'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <LineChart className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* OHLCV Crosshair HUD */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        {activeCandle ? (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono tabular-nums">
            <span className="text-slate-400">
              {formatCandleTime(activeCandle.time, timeframe)}
            </span>
            <span className="text-slate-400">
              O <strong className="font-medium text-slate-200">{formatAxisPrice(activeCandle.open, asset)}</strong>
            </span>
            <span className="text-slate-400">
              H <strong className="font-medium text-emerald-400">{formatAxisPrice(activeCandle.high, asset)}</strong>
            </span>
            <span className="text-slate-400">
              L <strong className="font-medium text-rose-400">{formatAxisPrice(activeCandle.low, asset)}</strong>
            </span>
            <span className="text-slate-400">
              C{' '}
              <strong
                className={`font-medium ${
                  activeCandle.close >= activeCandle.open ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {formatAxisPrice(activeCandle.close, asset)}
              </strong>
            </span>
            <span className="text-slate-400">
              Vol <strong className="font-medium text-slate-300">{formatCompactNumber(activeCandle.volume)}</strong>
            </span>
            {showMA7 && ma7[activeIdx] !== null && (
              <span className="text-sky-300">MA7 {formatAxisPrice(ma7[activeIdx]!, asset)}</span>
            )}
            {showMA25 && ma25[activeIdx] !== null && (
              <span className="text-amber-300">MA25 {formatAxisPrice(ma25[activeIdx]!, asset)}</span>
            )}
          </div>
        ) : (
          <span className="font-mono text-slate-500">No candle data available</span>
        )}
        <span className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
          Feed: {source}
        </span>
      </div>

      {/* SVG Plot */}
      <div className="relative mt-2 w-full overflow-hidden rounded-xl bg-[#0B0E14]/75 ring-1 ring-slate-400/10">
        {loading && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#0B0E14]/65 backdrop-blur-[2px]">
            <div className="flex items-center gap-2 rounded-lg border border-slate-400/15 bg-[#111622] px-3 py-1.5 text-xs text-slate-300">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-sky-400" />
              Loading {asset.displaySymbol} ({timeframe})...
            </div>
          </div>
        )}

        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-[300px] w-full select-none sm:h-[350px]"
          onMouseMove={handlePointerMove}
          onMouseLeave={() => setHoverIndex(null)}
        >
          <defs>
            <linearGradient id="ryuwiAreaFill" x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="0%"
                stopColor={isUpOverall ? '#22C58B' : '#F05252'}
                stopOpacity="0.24"
              />
              <stop
                offset="100%"
                stopColor={isUpOverall ? '#22C58B' : '#F05252'}
                stopOpacity="0.01"
              />
            </linearGradient>
          </defs>

          {/* Horizontal Price Grid */}
          {gridLevels.map((lvl) => {
            const y = padTop + lvl * pricePlotH;
            const priceAtLevel = maxPrice - lvl * (maxPrice - minPrice);
            return (
              <g key={lvl}>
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
                  {formatAxisPrice(priceAtLevel, asset)}
                </text>
              </g>
            );
          })}

          {/* Volume Bars */}
          {candles.map((c, i) => {
            const x = indexToX(i);
            const h = Math.max(1.5, (c.volume / maxVol) * volPlotH);
            const isBull = c.close >= c.open;
            return (
              <rect
                key={`v-${c.time}-${i}`}
                x={x - candleWidth / 2}
                y={volTopY + (volPlotH - h)}
                width={candleWidth}
                height={h}
                rx={1}
                fill={isBull ? 'rgba(34, 197, 139, 0.24)' : 'rgba(240, 82, 82, 0.24)'}
              />
            );
          })}

          {/* Candles or Area */}
          {chartMode === 'candles' ? (
            candles.map((c, i) => {
              const x = indexToX(i);
              const yOpen = priceToY(c.open);
              const yClose = priceToY(c.close);
              const yHigh = priceToY(c.high);
              const yLow = priceToY(c.low);
              const isBull = c.close >= c.open;
              const color = isBull ? '#22C58B' : '#F05252';
              const bodyTop = Math.min(yOpen, yClose);
              const bodyHeight = Math.max(1.8, Math.abs(yClose - yOpen));

              return (
                <g key={`c-${c.time}-${i}`}>
                  <line
                    x1={x}
                    y1={yHigh}
                    x2={x}
                    y2={yLow}
                    stroke={color}
                    strokeWidth={1.2}
                    strokeOpacity={0.85}
                  />
                  <rect
                    x={x - candleWidth / 2}
                    y={bodyTop}
                    width={candleWidth}
                    height={bodyHeight}
                    rx={1}
                    fill={color}
                  />
                </g>
              );
            })
          ) : (
            <g>
              <path d={areaPaths.area} fill="url(#ryuwiAreaFill)" />
              <path
                d={areaPaths.line}
                fill="none"
                stroke={isUpOverall ? '#22C58B' : '#F05252'}
                strokeWidth={2}
                strokeLinejoin="round"
              />
            </g>
          )}

          {/* Moving Averages */}
          {showMA7 && candles.length >= 7 && (
            <path
              d={buildLinePath(ma7)}
              fill="none"
              stroke="#38BDF8"
              strokeWidth={1.4}
              strokeOpacity={0.9}
            />
          )}
          {showMA25 && candles.length >= 25 && (
            <path
              d={buildLinePath(ma25)}
              fill="none"
              stroke="#F59E0B"
              strokeWidth={1.4}
              strokeOpacity={0.85}
            />
          )}

          {/* Latest Price Dashed Reference Line */}
          {latestCandle && (
            <g>
              <line
                x1={padLeft}
                y1={priceToY(latestCandle.close)}
                x2={padLeft + plotW}
                y2={priceToY(latestCandle.close)}
                stroke={asset.changePercent >= 0 ? '#22C58B' : '#F05252'}
                strokeOpacity={0.45}
                strokeDasharray="4 4"
              />
              <rect
                x={padLeft + plotW + 3}
                y={priceToY(latestCandle.close) - 9}
                width={65}
                height={18}
                rx={4}
                fill={asset.changePercent >= 0 ? '#15805D' : '#B93838'}
              />
              <text
                x={padLeft + plotW + 8}
                y={priceToY(latestCandle.close) + 3.5}
                fill="#F8FAFC"
                fontSize="9.5"
                fontWeight="600"
                fontFamily="var(--font-jetbrains), monospace"
              >
                {formatAxisPrice(latestCandle.close, asset)}
              </text>
            </g>
          )}

          {/* Interactive Hover Crosshair */}
          {hoverIndex !== null && activeCandle && (
            <g>
              <line
                x1={indexToX(hoverIndex)}
                y1={padTop}
                x2={indexToX(hoverIndex)}
                y2={padTop + plotH}
                stroke="rgba(226, 232, 240, 0.25)"
                strokeDasharray="3 3"
              />
              <line
                x1={padLeft}
                y1={priceToY(activeCandle.close)}
                x2={padLeft + plotW}
                y2={priceToY(activeCandle.close)}
                stroke="rgba(226, 232, 240, 0.2)"
                strokeDasharray="3 3"
              />
              <circle
                cx={indexToX(hoverIndex)}
                cy={priceToY(activeCandle.close)}
                r={3.5}
                fill="#38BDF8"
                stroke="#0B0E14"
                strokeWidth={1.5}
              />
            </g>
          )}

          {/* Bottom Time Labels */}
          {timeLabels.map((idx) => (
            <text
              key={`t-${idx}`}
              x={indexToX(idx)}
              y={height - 8}
              textAnchor="middle"
              fill="#64748B"
              fontSize="10"
              fontFamily="var(--font-jetbrains), monospace"
            >
              {formatCandleTime(candles[idx].time, timeframe)}
            </text>
          ))}
        </svg>
      </div>

      {/* Sub-caption */}
      <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-500">
        <span>
          Hover chart to inspect exact OHLCV & moving averages · Current:{' '}
          <strong className="font-mono text-slate-300">
            {formatAssetPrice(asset.price, asset.category, asset.quoteCurrency)}
          </strong>
        </span>
        <span className="hidden font-mono sm:inline">{candles.length} bars</span>
      </div>
    </section>
  );
}
