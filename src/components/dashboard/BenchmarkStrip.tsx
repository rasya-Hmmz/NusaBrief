'use client';

import { useState } from 'react';
import { HelpCircle } from 'lucide-react';
import type { MarketAsset } from '@/lib/types';
import { formatAssetPrice } from '@/lib/trading-math';
import { BENCHMARK_HINTS } from '@/lib/market-brief';

interface BenchmarkStripProps {
  assets: MarketAsset[];
  onSelectAsset: (symbol: string) => void;
}

const STRIP_SYMBOLS = ['IHSG', 'SPX', 'USDIDR', 'EURUSD', 'DXY', 'XAUUSD'];

function buildSparklinePoints(symbol: string, changePercent: number): string {
  // Deterministic visual curve reflecting directional move so each ticker has a crisp sparkline
  let seed = 0;
  for (let i = 0; i < symbol.length; i += 1) seed += symbol.charCodeAt(i) * (i + 3);
  const up = changePercent >= 0;
  const pts: number[] = [];
  for (let i = 0; i < 8; i += 1) {
    const progress = i / 7;
    const trend = up ? 14 - progress * 9 : 5 + progress * 9;
    const wave = Math.sin(seed + i * 1.4) * 2.2;
    const y = Math.max(2, Math.min(18, trend + wave));
    pts.push(y);
  }
  return pts.map((y, i) => `${(i * 7).toFixed(1)},${y.toFixed(1)}`).join(' ');
}

export function BenchmarkStrip({ assets, onSelectAsset }: BenchmarkStripProps) {
  const [activeHint, setActiveHint] = useState<string | null>(null);

  const items = STRIP_SYMBOLS.map((sym) => assets.find((a) => a.symbol === sym)).filter(
    (a): a is MarketAsset => Boolean(a)
  );

  return (
    <section aria-label="Indikator Acuan Pasar" className="bg-[#1F1E1B] text-[#F5F3EE]">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
        <div className="grid grid-cols-2 divide-y divide-white/10 sm:grid-cols-3 lg:grid-cols-6 lg:divide-x lg:divide-y-0">
          {items.map((item) => {
            const isUp = item.changePercent >= 0;
            const hint = BENCHMARK_HINTS[item.symbol];
            const isHintOpen = activeHint === item.symbol;
            const sparkPoints = buildSparklinePoints(item.symbol, item.changePercent);

            return (
              <div
                key={item.symbol}
                className="group flex flex-col justify-between px-3 py-2.5 transition hover:bg-white/[0.04]"
              >
                <div className="flex items-center justify-between gap-1">
                  <button
                    type="button"
                    onClick={() => onSelectAsset(item.symbol)}
                    className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#B6B0A4] group-hover:text-white"
                  >
                    {item.displaySymbol}
                  </button>

                  {hint && (
                    <button
                      type="button"
                      aria-label={`Penjelasan ${item.displaySymbol}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveHint(isHintOpen ? null : item.symbol);
                      }}
                      className={`rounded-full p-0.5 transition ${
                        isHintOpen ? 'text-[#F3B5BF]' : 'text-[#78736A] hover:text-white'
                      }`}
                    >
                      <HelpCircle className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onSelectAsset(item.symbol)}
                  className="mt-1 flex items-end justify-between gap-2 text-left"
                >
                  <div>
                    <p className="font-mono text-xs font-bold text-[#FAF8F4] tabular-nums sm:text-sm">
                      {formatAssetPrice(item.price, item.category, item.quoteCurrency)}
                    </p>
                    <p
                      className={`font-mono text-[10px] font-semibold tabular-nums ${
                        isUp ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {isUp ? '+' : ''}
                      {item.changePercent.toFixed(2)}%
                    </p>
                  </div>

                  <svg
                    viewBox="0 0 50 20"
                    className="h-5 w-12 shrink-0 overflow-visible opacity-90"
                    aria-hidden="true"
                  >
                    <polyline
                      fill="none"
                      stroke={isUp ? '#34D399' : '#FB7185'}
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={sparkPoints}
                    />
                  </svg>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {activeHint && BENCHMARK_HINTS[activeHint] && (
        <div className="border-t border-[#E5E0D6] bg-[#FFFFFF] text-[#141311] shadow-xs">
          <div className="mx-auto flex max-w-[1320px] items-start justify-between gap-4 px-4 py-3 text-xs sm:px-6">
            <p className="leading-relaxed">
              <span className="font-semibold text-[#9B1C31]">
                Apa itu {items.find((i) => i.symbol === activeHint)?.displaySymbol}?{' '}
              </span>
              {BENCHMARK_HINTS[activeHint]}
            </p>
            <button
              type="button"
              onClick={() => setActiveHint(null)}
              className="shrink-0 font-semibold text-[#6E6960] hover:text-[#141311]"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
