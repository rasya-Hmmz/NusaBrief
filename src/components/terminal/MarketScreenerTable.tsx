'use client';

import { useMemo, useState } from 'react';
import { ArrowUpDown, Search, Star } from 'lucide-react';
import type { AssetCategory, MarketAsset } from '@/lib/types';
import { formatAssetPrice, formatCompactNumber } from '@/lib/trading-math';

interface MarketScreenerTableProps {
  assets: MarketAsset[];
  selectedSymbol: string;
  favorites: string[];
  tickFlash: Record<string, 'up' | 'down'>;
  onSelectAsset: (symbol: string) => void;
  onToggleFavorite: (symbol: string) => void;
}

type ScreenerFilter = 'all' | AssetCategory | 'gainers' | 'losers' | 'starred';
type SortKey = 'displaySymbol' | 'price' | 'changePercent' | 'volume24h' | 'rangePct';

const FILTERS: Array<{ id: ScreenerFilter; label: string }> = [
  { id: 'all', label: 'All Markets' },
  { id: 'crypto', label: 'Crypto' },
  { id: 'stocks', label: 'Stocks (US & IDX)' },
  { id: 'forex', label: 'Forex' },
  { id: 'gainers', label: 'Top Gainers' },
  { id: 'losers', label: 'Top Losers' },
  { id: 'starred', label: '★ Starred' },
];

function getMomentumTag(changePct: number) {
  if (changePct >= 3) return { label: 'Strong Bull', cls: 'bg-emerald-500/15 text-emerald-300' };
  if (changePct > 0.3) return { label: 'Bullish', cls: 'bg-emerald-500/10 text-emerald-400' };
  if (changePct <= -3) return { label: 'Strong Bear', cls: 'bg-rose-500/15 text-rose-300' };
  if (changePct < -0.3) return { label: 'Bearish', cls: 'bg-rose-500/10 text-rose-400' };
  return { label: 'Consolidating', cls: 'bg-slate-800 text-slate-400' };
}

export function MarketScreenerTable({
  assets,
  selectedSymbol,
  favorites,
  tickFlash,
  onSelectAsset,
  onToggleFavorite,
}: MarketScreenerTableProps) {
  const [filter, setFilter] = useState<ScreenerFilter>('all');
  const [query, setQuery] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('changePercent');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'desc' ? 'asc' : 'desc'));
    } else {
      setSortKey(key);
      setSortDir('desc');
    }
  };

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const enriched = assets.map((a) => {
      const span = a.high24h - a.low24h;
      const rangePct = span > 0 ? Math.max(0, Math.min(100, ((a.price - a.low24h) / span) * 100)) : 50;
      const volatilityPct = a.low24h > 0 ? Number(((span / a.low24h) * 100).toFixed(2)) : 0;
      return { ...a, rangePct, volatilityPct };
    });

    const filtered = enriched.filter((item) => {
      if (filter === 'starred' && !favorites.includes(item.symbol)) return false;
      if (filter === 'gainers' && item.changePercent <= 0) return false;
      if (filter === 'losers' && item.changePercent >= 0) return false;
      if (
        (filter === 'crypto' || filter === 'stocks' || filter === 'forex') &&
        item.category !== filter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        item.displaySymbol.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.exchange.toLowerCase().includes(q)
      );
    });

    filtered.sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'displaySymbol') {
        cmp = a.displaySymbol.localeCompare(b.displaySymbol);
      } else {
        cmp = a[sortKey] - b[sortKey];
      }
      return sortDir === 'desc' ? -cmp : cmp;
    });

    return filtered;
  }, [assets, filter, favorites, query, sortKey, sortDir]);

  return (
    <section className="terminal-panel rounded-2xl p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-400/10 pb-3.5">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">
            Multi-Asset Market Screener &amp; Live Data Table
          </h2>
          <p className="text-[11px] text-slate-500">
            Click any column to sort or click any row to inspect full technical indicators &amp; chart
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter ticker, name, exchange..."
            className="terminal-input w-full rounded-xl py-1.5 pl-8 pr-3 text-xs placeholder:text-slate-500"
          />
        </div>
      </div>

      {/* Filter Pills */}
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
              filter === f.id
                ? 'border-sky-400/35 bg-sky-400/15 text-sky-300'
                : 'border-slate-400/10 bg-[#0B0E14] text-slate-400 hover:text-slate-200'
            }`}
          >
            {f.label}
          </button>
        ))}
        <span className="ml-auto font-mono text-[11px] text-slate-500">
          Showing {rows.length} instruments
        </span>
      </div>

      {/* Responsive Table */}
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[780px] border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-400/10 font-mono text-[10px] uppercase tracking-wider text-slate-500">
              <th className="py-2.5 pl-2 pr-3">
                <button
                  type="button"
                  onClick={() => toggleSort('displaySymbol')}
                  className="inline-flex items-center gap-1 hover:text-slate-200"
                >
                  Instrument
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-3 py-2.5 text-right">
                <button
                  type="button"
                  onClick={() => toggleSort('price')}
                  className="inline-flex items-center gap-1 hover:text-slate-200"
                >
                  Last Price
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-3 py-2.5 text-right">
                <button
                  type="button"
                  onClick={() => toggleSort('changePercent')}
                  className="inline-flex items-center gap-1 hover:text-slate-200"
                >
                  24h %
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-3 py-2.5 text-right">24h Low / High</th>
              <th className="px-3 py-2.5">
                <button
                  type="button"
                  onClick={() => toggleSort('rangePct')}
                  className="inline-flex items-center gap-1 hover:text-slate-200"
                >
                  Day Range Pos
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-3 py-2.5 text-right">Intraday Swing</th>
              <th className="px-3 py-2.5 text-right">
                <button
                  type="button"
                  onClick={() => toggleSort('volume24h')}
                  className="inline-flex items-center gap-1 hover:text-slate-200"
                >
                  24h Volume
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="py-2.5 pl-3 pr-2 text-right">Momentum</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-400/10 font-mono text-xs tabular-nums">
            {rows.map((item) => {
              const isSelected = item.symbol === selectedSymbol;
              const isUp = item.changePercent >= 0;
              const isStarred = favorites.includes(item.symbol);
              const flash = tickFlash[item.symbol];
              const momentum = getMomentumTag(item.changePercent);

              return (
                <tr
                  key={item.symbol}
                  onClick={() => onSelectAsset(item.symbol)}
                  className={`cursor-pointer transition ${
                    isSelected
                      ? 'bg-sky-400/[0.08]'
                      : 'hover:bg-[#161D2D]/65'
                  } ${flash === 'up' ? 'tick-up' : flash === 'down' ? 'tick-down' : ''}`}
                >
                  <td className="py-2.5 pl-2 pr-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        aria-label={`Star ${item.displaySymbol}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleFavorite(item.symbol);
                        }}
                        className="rounded p-0.5 text-slate-600 hover:text-amber-400"
                      >
                        <Star
                          className={`h-3.5 w-3.5 ${
                            isStarred ? 'fill-amber-400 text-amber-400' : ''
                          }`}
                        />
                      </button>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-slate-100">
                            {item.displaySymbol}
                          </span>
                          <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[9px] uppercase text-slate-400">
                            {item.exchange}
                          </span>
                        </div>
                        <p className="font-sans text-[11px] text-slate-500">{item.name}</p>
                      </div>
                    </div>
                  </td>

                  <td className="px-3 py-2.5 text-right font-semibold text-slate-100">
                    {formatAssetPrice(item.price, item.category, item.quoteCurrency)}
                  </td>

                  <td
                    className={`px-3 py-2.5 text-right font-semibold ${
                      isUp ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {isUp ? '+' : ''}
                    {item.changePercent.toFixed(2)}%
                  </td>

                  <td className="px-3 py-2.5 text-right text-[11px] text-slate-400">
                    <span>{formatAssetPrice(item.low24h, item.category, item.quoteCurrency)}</span>
                    <span className="mx-1 text-slate-600">/</span>
                    <span>{formatAssetPrice(item.high24h, item.category, item.quoteCurrency)}</span>
                  </td>

                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-800">
                        <div
                          className={`h-full rounded-full ${
                            item.rangePct >= 50 ? 'bg-emerald-400' : 'bg-rose-400'
                          }`}
                          style={{ width: `${item.rangePct}%` }}
                        />
                      </div>
                      <span className="text-[10px] text-slate-400">
                        {Math.round(item.rangePct)}%
                      </span>
                    </div>
                  </td>

                  <td className="px-3 py-2.5 text-right text-[11px] text-slate-300">
                    {item.volatilityPct.toFixed(2)}%
                  </td>

                  <td className="px-3 py-2.5 text-right text-slate-300">
                    {formatCompactNumber(item.volume24h)}
                  </td>

                  <td className="py-2.5 pl-3 pr-2 text-right">
                    <span
                      className={`inline-block rounded-md px-2 py-0.5 font-sans text-[10px] font-medium ${momentum.cls}`}
                    >
                      {momentum.label}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
