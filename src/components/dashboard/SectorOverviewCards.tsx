'use client';

import { useMemo } from 'react';
import {
  Building2,
  CheckCircle2,
  Coins,
  Download,
  FileJson,
  Globe2,
} from 'lucide-react';
import type { AssetCategory, MarketAsset } from '@/lib/types';
import { formatCompactNumber } from '@/lib/trading-math';

interface SectorOverviewCardsProps {
  assets: MarketAsset[];
  wsConnected: boolean;
  lastUpdatedLabel: string;
  onSelectAsset: (symbol: string) => void;
}

const SECTOR_META: Array<{
  id: AssetCategory;
  title: string;
  subtitle: string;
  icon: typeof Coins;
  accent: string;
}> = [
  {
    id: 'crypto',
    title: 'Cryptocurrency',
    subtitle: 'Binance Spot · 24/7 Real-Time',
    icon: Coins,
    accent: 'text-amber-400',
  },
  {
    id: 'stocks',
    title: 'Equities (US & IDX)',
    subtitle: 'NASDAQ & Bursa Efek Indonesia',
    icon: Building2,
    accent: 'text-sky-400',
  },
  {
    id: 'forex',
    title: 'Foreign Exchange',
    subtitle: 'Major & IDR Spot Benchmarks',
    icon: Globe2,
    accent: 'text-emerald-400',
  },
];

function triggerDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function SectorOverviewCards({
  assets,
  wsConnected,
  lastUpdatedLabel,
  onSelectAsset,
}: SectorOverviewCardsProps) {
  const liveCount = useMemo(() => assets.filter((a) => a.isLive).length, [assets]);

  const sectorStats = useMemo(() => {
    return SECTOR_META.map((meta) => {
      const items = assets.filter((a) => a.category === meta.id);
      const avgChange =
        items.length > 0
          ? items.reduce((sum, a) => sum + a.changePercent, 0) / items.length
          : 0;
      const gainers = items.filter((a) => a.changePercent > 0).length;
      const totalVol = items.reduce((sum, a) => sum + (a.volume24h || 0), 0);
      const sorted = [...items].sort((a, b) => b.changePercent - a.changePercent);
      return {
        ...meta,
        count: items.length,
        gainers,
        avgChange,
        totalVol,
        leader: sorted[0],
        laggard: sorted[sorted.length - 1],
      };
    });
  }, [assets]);

  const handleExportCsv = () => {
    const header = [
      'Symbol',
      'Name',
      'Category',
      'Exchange',
      'QuoteCurrency',
      'Price',
      'Change24hPct',
      'High24h',
      'Low24h',
      'Volume24h',
      'IsLive',
      'UpdatedAt',
    ].join(',');
    const lines = assets.map((a) =>
      [
        a.displaySymbol,
        `"${a.name.replace(/"/g, '""')}"`,
        a.category,
        a.exchange,
        a.quoteCurrency,
        a.price,
        a.changePercent,
        a.high24h,
        a.low24h,
        a.volume24h,
        a.isLive,
        a.updatedAt,
      ].join(',')
    );
    triggerDownload(
      `ryuwi-market-data-${new Date().toISOString().slice(0, 10)}.csv`,
      [header, ...lines].join('\n'),
      'text/csv;charset=utf-8;'
    );
  };

  const handleExportJson = () => {
    triggerDownload(
      `ryuwi-market-data-${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(
        {
          source: 'RYUWI Data — Multi-Asset Market Data',
          exportedAt: new Date().toISOString(),
          instruments: assets,
        },
        null,
        2
      ),
      'application/json;charset=utf-8;'
    );
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Data Source Provenance & Export Bar */}
      <section className="terminal-panel flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
          <div className="flex items-center gap-1.5 font-medium text-slate-200">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            <span>Verified Data Feeds</span>
          </div>
          <span className="font-mono text-[11px] text-slate-400 tabular-nums">
            <strong className="text-emerald-400">{liveCount}/{assets.length}</strong> live quotes
          </span>
          <span className="hidden text-slate-600 sm:inline">·</span>
          <span className="font-mono text-[11px] text-slate-400">
            Sources: Binance {wsConnected ? '(WS Live)' : '(REST)'} · Yahoo Finance · Open ER FX
          </span>
          <span className="hidden text-slate-600 md:inline">·</span>
          <span className="font-mono text-[11px] text-slate-500 tabular-nums">
            Last sync: {lastUpdatedLabel}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-400/15 bg-[#0B0E14] px-2.5 py-1.5 text-[11px] font-medium text-slate-300 transition hover:border-sky-400/35 hover:text-sky-300"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-400/15 bg-[#0B0E14] px-2.5 py-1.5 text-[11px] font-medium text-slate-300 transition hover:border-sky-400/35 hover:text-sky-300"
          >
            <FileJson className="h-3.5 w-3.5" />
            JSON
          </button>
        </div>
      </section>

      {/* 3-Sector Performance Comparison */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {sectorStats.map((sec) => {
          const Icon = sec.icon;
          const isPositive = sec.avgChange >= 0;
          return (
            <div key={sec.id} className="terminal-panel flex flex-col justify-between rounded-2xl p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className={`flex h-9 w-9 items-center justify-center rounded-xl bg-[#0B0E14] ${sec.accent}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-100">{sec.title}</h3>
                    <p className="text-[11px] text-slate-500">{sec.subtitle}</p>
                  </div>
                </div>
                <span
                  className={`rounded-md px-2 py-0.5 font-mono text-xs font-semibold tabular-nums ${
                    isPositive
                      ? 'bg-emerald-500/15 text-emerald-400'
                      : 'bg-rose-500/15 text-rose-400'
                  }`}
                >
                  {isPositive ? '+' : ''}
                  {sec.avgChange.toFixed(2)}%
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-400/10 pt-3 font-mono text-[11px] tabular-nums">
                <div>
                  <span className="font-sans text-[10px] text-slate-500">Advancing</span>
                  <p className="mt-0.5 text-slate-200">
                    {sec.gainers} / {sec.count} assets
                  </p>
                </div>
                <div>
                  <span className="font-sans text-[10px] text-slate-500">Tracked Vol (24h)</span>
                  <p className="mt-0.5 text-slate-200">{formatCompactNumber(sec.totalVol)}</p>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-[#0B0E14]/80 px-3 py-2 text-[11px]">
                {sec.leader && (
                  <button
                    type="button"
                    onClick={() => onSelectAsset(sec.leader.symbol)}
                    className="truncate text-left font-mono transition hover:text-sky-300"
                  >
                    <span className="font-sans text-slate-500">Lead: </span>
                    <span className="font-semibold text-slate-200">{sec.leader.displaySymbol}</span>{' '}
                    <span className="text-emerald-400">
                      {sec.leader.changePercent >= 0 ? '+' : ''}
                      {sec.leader.changePercent.toFixed(2)}%
                    </span>
                  </button>
                )}
                {sec.laggard && sec.laggard.symbol !== sec.leader?.symbol && (
                  <button
                    type="button"
                    onClick={() => onSelectAsset(sec.laggard.symbol)}
                    className="truncate text-right font-mono transition hover:text-sky-300"
                  >
                    <span className="font-sans text-slate-500">Lag: </span>
                    <span className="font-semibold text-slate-200">{sec.laggard.displaySymbol}</span>{' '}
                    <span className="text-rose-400">
                      {sec.laggard.changePercent >= 0 ? '+' : ''}
                      {sec.laggard.changePercent.toFixed(2)}%
                    </span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
