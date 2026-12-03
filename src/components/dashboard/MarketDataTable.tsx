'use client';

import { useMemo, useState } from 'react';
import { ArrowUpDown, ChevronRight, Search, Star } from 'lucide-react';
import type { AssetCategory, MarketAsset } from '@/lib/types';
import { formatAssetPrice, formatCompactNumber } from '@/lib/trading-math';

interface MarketDataTableProps {
  assets: MarketAsset[];
  selectedSymbol: string;
  favorites: string[];
  tickFlash: Record<string, 'up' | 'down'>;
  onSelectAsset: (symbol: string) => void;
  onToggleFavorite: (symbol: string) => void;
}

type TableFilter = 'all' | AssetCategory | 'gainers' | 'losers' | 'starred';
type SortKey = 'displaySymbol' | 'price' | 'changePercent' | 'volume24h' | 'rangePct';

const FILTERS: Array<{ id: TableFilter; label: string }> = [
  { id: 'all', label: 'Semua Instrumen' },
  { id: 'macro', label: 'Indeks & Emas' },
  { id: 'idx', label: 'Saham Indonesia (IDX)' },
  { id: 'global', label: 'Saham Global' },
  { id: 'forex', label: 'Forex' },
  { id: 'gainers', label: 'Menguat' },
  { id: 'losers', label: 'Melemah' },
  { id: 'starred', label: '★ Favorit' },
];

export function MarketDataTable({
  assets,
  selectedSymbol,
  favorites,
  tickFlash,
  onSelectAsset,
  onToggleFavorite,
}: MarketDataTableProps) {
  const [filter, setFilter] = useState<TableFilter>('all');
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
      const rangePct =
        span > 0 ? Math.max(0, Math.min(100, ((a.price - a.low24h) / span) * 100)) : 50;
      return { ...a, rangePct };
    });

    const filtered = enriched.filter((item) => {
      if (filter === 'starred' && !favorites.includes(item.symbol)) return false;
      if (filter === 'gainers' && item.changePercent <= 0) return false;
      if (filter === 'losers' && item.changePercent >= 0) return false;
      if (
        (filter === 'macro' ||
          filter === 'idx' ||
          filter === 'global' ||
          filter === 'forex') &&
        item.category !== filter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        item.displaySymbol.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.exchange.toLowerCase().includes(q) ||
        item.dataSource.toLowerCase().includes(q)
      );
    });

    filtered.sort((a, b) => {
      const cmp =
        sortKey === 'displaySymbol'
          ? a.displaySymbol.localeCompare(b.displaySymbol)
          : a[sortKey] - b[sortKey];
      return sortDir === 'desc' ? -cmp : cmp;
    });

    return filtered;
  }, [assets, filter, favorites, query, sortKey, sortDir]);

  return (
    <section className="data-card rounded-2xl p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-400/10 pb-3.5">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">
            Direktori Data Pasar Langsung ({assets.length} Instrumen)
          </h2>
          <p className="text-[11px] text-slate-400">
            Data harga real-time lengkap dengan sumber data terverifikasi · Klik baris untuk lihat
            riwayat &amp; unduh CSV
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari IHSG, BBCA, NVDA, USD/IDR..."
            className="data-input w-full rounded-xl py-1.5 pl-8 pr-3 text-xs placeholder:text-slate-500"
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
                ? 'border-sky-400/35 bg-sky-400/15 text-sky-200'
                : 'border-slate-400/10 bg-[#0D1119] text-slate-400 hover:text-slate-200'
            }`}
          >
            {f.label}
          </button>
        ))}
        <span className="ml-auto font-mono text-[11px] text-slate-500">
          {rows.length} ditampilkan
        </span>
      </div>

      {/* Table */}
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[820px] border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-400/10 font-mono text-[10px] uppercase tracking-wider text-slate-500">
              <th className="py-2.5 pl-2 pr-3">
                <button
                  type="button"
                  onClick={() => toggleSort('displaySymbol')}
                  className="inline-flex items-center gap-1 hover:text-slate-200"
                >
                  Instrumen
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-3 py-2.5 text-right">
                <button
                  type="button"
                  onClick={() => toggleSort('price')}
                  className="inline-flex items-center gap-1 hover:text-slate-200"
                >
                  Harga Terkini
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-3 py-2.5 text-right">
                <button
                  type="button"
                  onClick={() => toggleSort('changePercent')}
                  className="inline-flex items-center gap-1 hover:text-slate-200"
                >
                  Perubahan 24J
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-3 py-2.5 text-right">Rentang 24J (Min / Maks)</th>
              <th className="px-3 py-2.5">
                <button
                  type="button"
                  onClick={() => toggleSort('rangePct')}
                  className="inline-flex items-center gap-1 hover:text-slate-200"
                >
                  Posisi Harian
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-3 py-2.5 text-right">
                <button
                  type="button"
                  onClick={() => toggleSort('volume24h')}
                  className="inline-flex items-center gap-1 hover:text-slate-200"
                >
                  Volume 24J
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-3 py-2.5 text-right">Sumber Data</th>
              <th className="py-2.5 pl-2 pr-2 text-right">Detail</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-400/10 font-mono text-xs tabular-nums">
            {rows.map((item) => {
              const isSelected = item.symbol === selectedSymbol;
              const isUp = item.changePercent >= 0;
              const isStarred = favorites.includes(item.symbol);
              const flash = tickFlash[item.symbol];

              return (
                <tr
                  key={item.symbol}
                  onClick={() => onSelectAsset(item.symbol)}
                  className={`group cursor-pointer transition ${
                    isSelected ? 'bg-sky-400/[0.07]' : 'hover:bg-[#1A2232]/70'
                  } ${flash === 'up' ? 'tick-up' : flash === 'down' ? 'tick-down' : ''}`}
                >
                  <td className="py-2.5 pl-2 pr-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        aria-label={`Favoritkan ${item.displaySymbol}`}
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
                          <span className="font-semibold text-slate-100">{item.displaySymbol}</span>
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

                  <td className="px-3 py-2.5 text-right text-slate-300">
                    {formatCompactNumber(item.volume24h)}
                  </td>

                  <td className="px-3 py-2.5 text-right">
                    <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-400/10 bg-[#0D1119] px-2 py-0.5 font-sans text-[10px] text-slate-300">
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          item.isLive ? 'bg-emerald-400' : 'bg-amber-400'
                        }`}
                      />
                      {item.dataSource}
                    </span>
                  </td>

                  <td className="py-2.5 pl-2 pr-2 text-right">
                    <span className="inline-flex items-center gap-0.5 font-sans text-[11px] font-medium text-sky-400 group-hover:text-sky-300">
                      Riwayat
                      <ChevronRight className="h-3.5 w-3.5" />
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
