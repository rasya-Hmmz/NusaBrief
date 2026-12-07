'use client';

import { useMemo, useState } from 'react';
import { ArrowUpDown, ChevronRight, Download, Search, Star } from 'lucide-react';
import type { AssetCategory, MarketAsset } from '@/lib/types';
import { formatAssetPrice, formatCompactNumber } from '@/lib/trading-math';
import { safeCsvCell } from '@/lib/security';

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

const CATEGORY_FILTERS: Array<{ id: TableFilter; label: string }> = [
  { id: 'all', label: 'Semua Instrumen' },
  { id: 'macro', label: 'Indeks & Emas' },
  { id: 'idx', label: 'Saham IDX' },
  { id: 'global', label: 'Saham Global' },
  { id: 'forex', label: 'Forex' },
];

const QUICK_FILTERS: Array<{ id: TableFilter; label: string }> = [
  { id: 'gainers', label: 'Menguat' },
  { id: 'losers', label: 'Melemah' },
  { id: 'starred', label: '★ Favorit' },
];

export function MarketDataTable({
  assets,
  selectedSymbol,
  favorites,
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

  const handleExportDatasetCsv = () => {
    const header = [
      'Symbol',
      'Name',
      'Category',
      'Exchange',
      'Price',
      'QuoteCurrency',
      'Change24hPercent',
      'Low24h',
      'High24h',
      'Week52Low',
      'Week52High',
      'Volume24h',
      'DataSource',
      'UpdatedAtUTC',
    ].join(',');
    const csvRows = rows.map((item) =>
      [
        safeCsvCell(item.displaySymbol),
        safeCsvCell(item.name),
        safeCsvCell(item.category),
        safeCsvCell(item.exchange),
        safeCsvCell(item.price),
        safeCsvCell(item.quoteCurrency),
        safeCsvCell(item.changePercent),
        safeCsvCell(item.low24h),
        safeCsvCell(item.high24h),
        safeCsvCell(item.fiftyTwoWeekLow ?? ''),
        safeCsvCell(item.fiftyTwoWeekHigh ?? ''),
        safeCsvCell(item.volume24h),
        safeCsvCell(item.dataSource),
        safeCsvCell(item.marketTime || item.updatedAt),
      ].join(',')
    );
    const blob = new Blob([[header, ...csvRows].join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nusabrief-market-dataset-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="editorial-card rounded-2xl p-5 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3 pb-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#171614]">
            Direktori Data Pasar ({assets.length} Instrumen)
          </h2>
          <p className="text-xs text-[#6F695F]">
            Klik baris mana saja untuk membuka analisis 10 detik dan grafik harga di atas
          </p>
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          <div className="relative flex-1 sm:w-64 sm:flex-initial">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6F695F]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari IHSG, BBCA, NVDA, USD/IDR..."
              className="editorial-input w-full rounded-xl py-1.5 pl-8 pr-3 text-xs placeholder:text-[#8C857B]"
            />
          </div>

          <button
            type="button"
            onClick={handleExportDatasetCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#141311] bg-[#FAF8F4] px-3 py-1.5 text-xs font-semibold text-[#141311] transition hover:bg-[#141311] hover:text-[#FAF8F4]"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Unduh CSV</span>
          </button>
        </div>
      </div>

      {/* Filter Bar — Category Tabs separated from Quick Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E0D6] pb-3">
        <div className="flex flex-wrap items-center gap-4">
          {CATEGORY_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`border-b-2 pb-1 text-xs font-semibold transition ${
                filter === f.id
                  ? 'border-[#9B1C31] text-[#9B1C31]'
                  : 'border-transparent text-[#4A463F] hover:text-[#171614]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {QUICK_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(filter === f.id ? 'all' : f.id)}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                filter === f.id
                  ? 'bg-[#141311] text-[#FAF8F4]'
                  : 'bg-[#F5F3EE] text-[#4E4A44] hover:bg-[#EAE5DC] hover:text-[#141311]'
              }`}
            >
              {f.label}
            </button>
          ))}
          <span className="ml-2 font-mono text-[11px] text-[#6F695F]">
            {rows.length} ditampilkan
          </span>
        </div>
      </div>

      {/* Editorial Table */}
      <div className="mt-4 overflow-x-auto rounded-xl border border-[#EAE5DC] bg-white">
        <table className="w-full min-w-[820px] border-collapse text-left">
          <thead className="bg-[#EDE6D8]">
            <tr className="border-b border-[#D6CEC0] font-mono text-[10px] uppercase tracking-wider text-[#4A463F]">
              <th className="py-2.5 pl-3 pr-3">
                <button
                  type="button"
                  onClick={() => toggleSort('displaySymbol')}
                  className="inline-flex items-center gap-1 uppercase hover:text-[#171614]"
                >
                  Instrumen
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-3 py-2.5 text-right">
                <button
                  type="button"
                  onClick={() => toggleSort('price')}
                  className="inline-flex items-center gap-1 uppercase hover:text-[#171614]"
                >
                  Harga Terkini
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-3 py-2.5 text-right">
                <button
                  type="button"
                  onClick={() => toggleSort('changePercent')}
                  className="inline-flex items-center gap-1 uppercase hover:text-[#171614]"
                >
                  Perubahan 24J
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-3 py-2.5 text-right">Rentang 24J</th>
              <th className="px-3 py-2.5">
                <button
                  type="button"
                  onClick={() => toggleSort('rangePct')}
                  className="inline-flex items-center gap-1 uppercase hover:text-[#171614]"
                >
                  Posisi Harian
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-3 py-2.5 text-right">
                <button
                  type="button"
                  onClick={() => toggleSort('volume24h')}
                  className="inline-flex items-center gap-1 uppercase hover:text-[#171614]"
                >
                  Volume 24J
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-3 py-2.5 text-right">Sumber</th>
              <th className="py-2.5 pl-2 pr-3 text-right">Analisis</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#D6CEC0] font-mono text-xs tabular-nums">
            {rows.map((item) => {
              const isSelected = item.symbol === selectedSymbol;
              const isUp = item.changePercent >= 0;
              const isStarred = favorites.includes(item.symbol);

              return (
                <tr
                  key={item.symbol}
                  onClick={() => onSelectAsset(item.symbol)}
                  className={`group cursor-pointer transition ${
                    isSelected ? 'bg-[#EDE6D8]' : 'hover:bg-[#EDE6D8]/50'
                  }`}
                >
                  <td className="py-2.5 pl-3 pr-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        aria-label={`Favoritkan ${item.displaySymbol}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleFavorite(item.symbol);
                        }}
                        className="p-0.5 text-[#A0988C] hover:text-[#8B2635]"
                      >
                        <Star
                          className={`h-3.5 w-3.5 ${
                            isStarred ? 'fill-[#8B2635] text-[#8B2635]' : ''
                          }`}
                        />
                      </button>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-[#171614]">{item.displaySymbol}</span>
                          <span className="border border-[#D6CEC0] bg-[#F6F1E7] px-1 py-0.5 text-[9px] uppercase text-[#6F695F]">
                            {item.exchange}
                          </span>
                        </div>
                        <p className="font-sans text-[11px] text-[#6F695F]">{item.name}</p>
                      </div>
                    </div>
                  </td>

                  <td className="px-3 py-2.5 text-right font-bold text-[#171614]">
                    {formatAssetPrice(item.price, item.category, item.quoteCurrency)}
                  </td>

                  <td
                    className={`px-3 py-2.5 text-right font-bold ${
                      isUp ? 'text-[#166534]' : 'text-[#991B1B]'
                    }`}
                  >
                    {isUp ? '+' : ''}
                    {item.changePercent.toFixed(2)}%
                  </td>

                  <td className="px-3 py-2.5 text-right text-[11px] text-[#6F695F]">
                    <span>{formatAssetPrice(item.low24h, item.category, item.quoteCurrency)}</span>
                    <span className="mx-1 text-[#B8AFA0]">/</span>
                    <span>{formatAssetPrice(item.high24h, item.category, item.quoteCurrency)}</span>
                  </td>

                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-20 overflow-hidden rounded-full bg-[#E5E0D6]">
                        <div
                          className="h-full rounded-full bg-[#3C3934]"
                          style={{ width: `${item.rangePct}%` }}
                        />
                      </div>
                      <span className="text-[10px] text-[#6F695F]">
                        {Math.round(item.rangePct)}%
                      </span>
                    </div>
                  </td>

                  <td className="px-3 py-2.5 text-right text-[#4A463F]">
                    {formatCompactNumber(item.volume24h)}
                  </td>

                  <td className="px-3 py-2.5 text-right font-sans text-[11px] text-[#6F695F]">
                    {item.dataSource}
                  </td>

                  <td className="py-2.5 pl-2 pr-3 text-right">
                    <span className="inline-flex items-center gap-0.5 font-sans text-xs font-semibold text-[#8B2635] group-hover:underline">
                      Lihat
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
