'use client';

import { useState } from 'react';
import { HelpCircle, TrendingDown, TrendingUp } from 'lucide-react';
import type { MarketAsset } from '@/lib/types';
import { formatAssetPrice } from '@/lib/trading-math';
import { BENCHMARK_HINTS } from '@/lib/market-brief';

interface BenchmarkStripProps {
  assets: MarketAsset[];
  onSelectAsset: (symbol: string) => void;
}

const STRIP_SYMBOLS = ['IHSG', 'SPX', 'USDIDR', 'EURUSD', 'DXY', 'XAUUSD'];

export function BenchmarkStrip({ assets, onSelectAsset }: BenchmarkStripProps) {
  const [activeHint, setActiveHint] = useState<string | null>(null);

  const items = STRIP_SYMBOLS.map((sym) => assets.find((a) => a.symbol === sym)).filter(
    (a): a is MarketAsset => Boolean(a)
  );

  return (
    <section aria-label="Indikator Acuan Pasar" className="flex flex-col gap-2">
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
        {items.map((item) => {
          const isUp = item.changePercent >= 0;
          const hint = BENCHMARK_HINTS[item.symbol];
          const isHintOpen = activeHint === item.symbol;

          return (
            <div
              key={item.symbol}
              className="data-card group relative flex flex-col justify-between rounded-xl px-3.5 py-2.5 transition hover:border-sky-400/35"
            >
              <div className="flex items-center justify-between gap-1">
                <button
                  type="button"
                  onClick={() => onSelectAsset(item.symbol)}
                  className="text-left text-[11px] font-semibold tracking-wide text-slate-300 group-hover:text-sky-300"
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
                      isHintOpen
                        ? 'text-sky-300'
                        : 'text-slate-500 hover:text-slate-200'
                    }`}
                  >
                    <HelpCircle className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => onSelectAsset(item.symbol)}
                className="mt-1.5 flex items-baseline justify-between gap-2 text-left"
              >
                <span className="font-mono text-sm font-bold text-slate-100 tabular-nums">
                  {formatAssetPrice(item.price, item.category, item.quoteCurrency)}
                </span>
                <span
                  className={`inline-flex items-center gap-0.5 font-mono text-[11px] font-semibold tabular-nums ${
                    isUp ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {isUp ? (
                    <TrendingUp className="h-3 w-3" />
                  ) : (
                    <TrendingDown className="h-3 w-3" />
                  )}
                  {isUp ? '+' : ''}
                  {item.changePercent.toFixed(2)}%
                </span>
              </button>
            </div>
          );
        })}
      </div>

      {activeHint && BENCHMARK_HINTS[activeHint] && (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-sky-400/25 bg-sky-500/[0.08] px-3.5 py-2.5 text-xs text-slate-200">
          <p className="leading-relaxed">
            <span className="font-semibold text-sky-300">
              Apa itu {items.find((i) => i.symbol === activeHint)?.displaySymbol}?{' '}
            </span>
            {BENCHMARK_HINTS[activeHint]}
          </p>
          <button
            type="button"
            onClick={() => setActiveHint(null)}
            className="shrink-0 text-[11px] font-medium text-slate-400 hover:text-slate-200"
          >
            Tutup
          </button>
        </div>
      )}
    </section>
  );
}
