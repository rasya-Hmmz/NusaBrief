'use client';

import { useMemo, useState } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import type { MarketAsset } from '@/lib/types';
import { formatAssetPrice, formatCompactNumber } from '@/lib/trading-math';

interface AssetCompareCardProps {
  assets: MarketAsset[];
  onInspectAsset: (symbol: string) => void;
}

const PRESETS: Array<{ label: string; a: string; b: string }> = [
  { label: 'BBCA vs BBRI', a: 'BBCA.JK', b: 'BBRI.JK' },
  { label: 'IHSG vs S&P 500', a: 'IHSG', b: 'SPX' },
  { label: 'NVDA vs AAPL', a: 'NVDA', b: 'AAPL' },
  { label: 'USD/IDR vs EUR/USD', a: 'USDIDR', b: 'EURUSD' },
];

function computeRangePct(asset: MarketAsset): number {
  const span = asset.high24h - asset.low24h;
  if (span <= 0) return 50;
  return Math.round(Math.max(0, Math.min(100, ((asset.price - asset.low24h) / span) * 100)));
}

export function AssetCompareCard({ assets, onInspectAsset }: AssetCompareCardProps) {
  const [symA, setSymA] = useState<string>('BBCA.JK');
  const [symB, setSymB] = useState<string>('BBRI.JK');

  const assetA = useMemo(
    () => assets.find((a) => a.symbol === symA) ?? assets[0],
    [assets, symA]
  );
  const assetB = useMemo(
    () => assets.find((a) => a.symbol === symB) ?? assets[1] ?? assets[0],
    [assets, symB]
  );

  if (!assetA || !assetB) return null;

  const rangeA = computeRangePct(assetA);
  const rangeB = computeRangePct(assetB);
  const stronger =
    assetA.changePercent > assetB.changePercent
      ? assetA
      : assetB.changePercent > assetA.changePercent
        ? assetB
        : null;

  const bothIdx = assetA.category === 'idx' && assetB.category === 'idx';

  return (
    <section className="editorial-card rounded-2xl p-5 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#EAE5DC] pb-4">
        <div>
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#9B1C31]">
            Perbandingan Cepat
          </p>
          <h3 className="mt-0.5 font-serif text-xl font-bold text-[#141311]">
            Bandingkan 2 Aset Secara Langsung
          </h3>
          <p className="text-xs text-[#6E6960]">
            Cocok buat pemula yang mau membandingkan performa, rentang harian, atau modal 1 lot
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {PRESETS.map((p) => {
            const active = symA === p.a && symB === p.b;
            return (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setSymA(p.a);
                  setSymB(p.b);
                }}
                className={`rounded-lg px-2.5 py-1 font-mono text-[11px] font-semibold transition ${
                  active
                    ? 'bg-[#141311] text-[#FAF8F4]'
                    : 'bg-[#F5F3EE] text-[#4E4A44] hover:bg-[#EAE5DC] hover:text-[#141311]'
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selector Row */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-11 sm:items-center">
        <select
          aria-label="Pilih aset pertama"
          value={assetA.symbol}
          onChange={(e) => setSymA(e.target.value)}
          className="editorial-input rounded-xl px-3 py-2 font-mono text-xs font-semibold sm:col-span-5"
        >
          {assets.map((a) => (
            <option key={a.symbol} value={a.symbol}>
              {a.displaySymbol} — {a.name}
            </option>
          ))}
        </select>

        <div className="flex justify-center sm:col-span-1">
          <button
            type="button"
            aria-label="Tukar posisi aset"
            onClick={() => {
              setSymA(assetB.symbol);
              setSymB(assetA.symbol);
            }}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E0D6] bg-[#FAF8F4] text-[#141311] transition hover:border-[#141311] hover:bg-[#141311] hover:text-white"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <select
          aria-label="Pilih aset kedua"
          value={assetB.symbol}
          onChange={(e) => setSymB(e.target.value)}
          className="editorial-input rounded-xl px-3 py-2 font-mono text-xs font-semibold sm:col-span-5"
        >
          {assets.map((a) => (
            <option key={a.symbol} value={a.symbol}>
              {a.displaySymbol} — {a.name}
            </option>
          ))}
        </select>
      </div>

      {/* Side-by-side Cards */}
      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        {[
          { item: assetA, range: rangeA },
          { item: assetB, range: rangeB },
        ].map(({ item, range }) => {
          const isUp = item.changePercent >= 0;
          const isWinner = stronger?.symbol === item.symbol;
          return (
            <div
              key={item.symbol}
              className="rounded-xl border border-[#EAE5DC] bg-[#FAF8F4] p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onInspectAsset(item.symbol)}
                      className="font-serif text-lg font-bold text-[#141311] hover:text-[#9B1C31]"
                    >
                      {item.displaySymbol}
                    </button>
                    <span className="rounded bg-white px-1.5 py-0.5 font-mono text-[10px] text-[#6E6960] ring-1 ring-[#E5E0D6]">
                      {item.exchange}
                    </span>
                    {isWinner && (
                      <span className="rounded bg-[#E6F4EA] px-2 py-0.5 text-[10px] font-bold text-[#14532D]">
                        Lebih Kuat Hari Ini
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-[#6E6960]">{item.name}</p>
                </div>

                <div className="text-right font-mono tabular-nums">
                  <p className="text-base font-bold text-[#141311]">
                    {formatAssetPrice(item.price, item.category, item.quoteCurrency)}
                  </p>
                  <p
                    className={`text-xs font-bold ${
                      isUp ? 'text-[#15803D]' : 'text-[#B91C1C]'
                    }`}
                  >
                    {isUp ? '+' : ''}
                    {item.changePercent.toFixed(2)}%
                  </p>
                </div>
              </div>

              <div className="mt-3.5 space-y-2 border-t border-[#EAE5DC] pt-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[#6E6960]">Posisi Harga Hari Ini</span>
                  <span className="font-mono font-semibold text-[#141311]">{range}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E5E0D6]">
                  <div
                    className="h-full rounded-full bg-[#3C3934]"
                    style={{ width: `${range}%` }}
                  />
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-[11px] tabular-nums">
                  <div>
                    <span className="font-sans text-[#6E6960]">Rentang 24J</span>
                    <p className="mt-0.5 text-[#3C3934]">
                      {formatAssetPrice(item.low24h, item.category, item.quoteCurrency)} –{' '}
                      {formatAssetPrice(item.high24h, item.category, item.quoteCurrency)}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="font-sans text-[#6E6960]">
                      {item.category === 'idx' ? 'Harga 1 Lot (100 lbr)' : 'Volume 24J'}
                    </span>
                    <p className="mt-0.5 font-semibold text-[#141311]">
                      {item.category === 'idx'
                        ? `Rp ${Math.round(item.price * 100).toLocaleString('id-ID')}`
                        : formatCompactNumber(item.volume24h)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Plain-Indonesian Comparison Takeaway */}
      <div className="relative mt-4 overflow-hidden rounded-xl border border-[#EAE5DC] bg-[#FAF8F4] py-3 pl-5 pr-4 text-xs leading-relaxed text-[#3C3934]">
        <span aria-hidden="true" className="absolute inset-y-0 left-0 w-[3px] bg-[#9B1C31]" />
        <strong className="text-[#141311]">Ringkasan Perbandingan: </strong>
        {stronger ? (
          <>
            Hari ini <strong>{stronger.displaySymbol}</strong> (
            {stronger.changePercent >= 0 ? '+' : ''}
            {stronger.changePercent.toFixed(2)}%) bergerak lebih kuat dibandingkan{' '}
            <strong>
              {stronger.symbol === assetA.symbol ? assetB.displaySymbol : assetA.displaySymbol}
            </strong>
            .
          </>
        ) : (
          <>
            Pergerakan harian <strong>{assetA.displaySymbol}</strong> dan{' '}
            <strong>{assetB.displaySymbol}</strong> saat ini sama kuat.
          </>
        )}{' '}
        {bothIdx && (
          <>
            Dari sisi modal minimal 1 lot (100 lembar),{' '}
            <strong>{assetA.displaySymbol}</strong> butuh sekitar{' '}
            <strong>Rp {Math.round(assetA.price * 100).toLocaleString('id-ID')}</strong> sedangkan{' '}
            <strong>{assetB.displaySymbol}</strong> sekitar{' '}
            <strong>Rp {Math.round(assetB.price * 100).toLocaleString('id-ID')}</strong>.
          </>
        )}
      </div>
    </section>
  );
}
