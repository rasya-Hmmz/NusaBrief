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

export function BenchmarkStrip({ assets, onSelectAsset }: BenchmarkStripProps) {
  const [activeHint, setActiveHint] = useState<string | null>(null);

  const items = STRIP_SYMBOLS.map((sym) => assets.find((a) => a.symbol === sym)).filter(
    (a): a is MarketAsset => Boolean(a)
  );

  return (
    <section aria-label="Indikator Acuan Pasar" className="flex flex-col">
      <div className="grid grid-cols-2 border-y border-[#D6CEC0] bg-[#FBF8F2] sm:grid-cols-3 lg:grid-cols-6 lg:divide-x lg:divide-[#D6CEC0]">
        {items.map((item) => {
          const isUp = item.changePercent >= 0;
          const hint = BENCHMARK_HINTS[item.symbol];
          const isHintOpen = activeHint === item.symbol;

          return (
            <div
              key={item.symbol}
              className="group flex flex-col justify-between border-b border-r border-[#D6CEC0] px-3.5 py-2.5 transition hover:bg-[#EDE6D8]/50 lg:border-b-0 lg:border-r-0"
            >
              <div className="flex items-center justify-between gap-1">
                <button
                  type="button"
                  onClick={() => onSelectAsset(item.symbol)}
                  className="text-left font-mono text-[11px] font-semibold uppercase tracking-wider text-[#4A463F] group-hover:text-[#8B2635]"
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
                    className={`p-0.5 transition ${
                      isHintOpen ? 'text-[#8B2635]' : 'text-[#8C857B] hover:text-[#171614]'
                    }`}
                  >
                    <HelpCircle className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => onSelectAsset(item.symbol)}
                className="mt-1 flex items-baseline justify-between gap-2 text-left"
              >
                <span className="font-mono text-sm font-bold text-[#171614] tabular-nums">
                  {formatAssetPrice(item.price, item.category, item.quoteCurrency)}
                </span>
                <span
                  className={`font-mono text-[11px] font-semibold tabular-nums ${
                    isUp ? 'text-[#166534]' : 'text-[#991B1B]'
                  }`}
                >
                  {isUp ? '+' : ''}
                  {item.changePercent.toFixed(2)}%
                </span>
              </button>
            </div>
          );
        })}
      </div>

      {activeHint && BENCHMARK_HINTS[activeHint] && (
        <div className="flex items-start justify-between gap-3 border-x border-b border-[#D6CEC0] bg-[#EDE6D8] px-4 py-2.5 text-xs text-[#171614]">
          <p className="leading-relaxed">
            <span className="font-semibold text-[#8B2635]">
              Catatan {items.find((i) => i.symbol === activeHint)?.displaySymbol}:{' '}
            </span>
            {BENCHMARK_HINTS[activeHint]}
          </p>
          <button
            type="button"
            onClick={() => setActiveHint(null)}
            className="shrink-0 font-mono text-[11px] uppercase tracking-wider text-[#6F695F] hover:text-[#171614]"
          >
            Tutup
          </button>
        </div>
      )}
    </section>
  );
}
