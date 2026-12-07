'use client';

import { useMemo } from 'react';
import type { AssetCategory, MarketAsset } from '@/lib/types';

interface SectorPulseStripProps {
  assets: MarketAsset[];
  onSelectAsset: (symbol: string) => void;
}

const SECTORS: Array<{ id: AssetCategory; title: string; subtitle: string }> = [
  { id: 'idx', title: 'Saham Indonesia (IDX)', subtitle: 'Blue-chip BEI' },
  { id: 'global', title: 'Saham Global (US)', subtitle: 'Mega-cap Wall Street' },
  { id: 'macro', title: 'Indeks & Komoditas', subtitle: 'Acuan makro & energi' },
  { id: 'forex', title: 'Pasar Forex', subtitle: 'Rupiah & mata uang utama' },
];

export function SectorPulseStrip({ assets, onSelectAsset }: SectorPulseStripProps) {
  const summaries = useMemo(() => {
    return SECTORS.map((sec) => {
      const list = assets.filter((a) => a.category === sec.id);
      if (list.length === 0) return null;
      const avg = list.reduce((acc, a) => acc + a.changePercent, 0) / list.length;
      const upCount = list.filter((a) => a.changePercent > 0).length;
      const downCount = list.filter((a) => a.changePercent < 0).length;
      const sorted = [...list].sort((a, b) => b.changePercent - a.changePercent);
      const topGainer = sorted[0];
      const topLoser = sorted[sorted.length - 1];
      return { ...sec, count: list.length, avg, upCount, downCount, topGainer, topLoser };
    }).filter((x): x is NonNullable<typeof x> => Boolean(x));
  }, [assets]);

  return (
    <section aria-label="Ringkasan Performa 4 Sektor" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {summaries.map((sec) => {
        const isUp = sec.avg >= 0;
        return (
          <div key={sec.id} className="editorial-card flex flex-col justify-between rounded-2xl p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-serif text-base font-bold text-[#141311]">{sec.title}</h3>
                <p className="text-[11px] text-[#6E6960]">
                  {sec.subtitle} · {sec.count} instrumen
                </p>
              </div>
              <span
                className={`rounded-md px-2 py-0.5 font-mono text-xs font-bold tabular-nums ${
                  isUp ? 'bg-[#E6F4EA] text-[#14532D]' : 'bg-[#FCEAEA] text-[#991B1B]'
                }`}
              >
                {isUp ? '+' : ''}
                {sec.avg.toFixed(2)}%
              </span>
            </div>

            <div className="mt-3 flex items-center gap-2 font-mono text-[10px] text-[#6E6960]">
              <span className="font-semibold text-[#15803D]">{sec.upCount} menguat</span>
              <span>·</span>
              <span className="font-semibold text-[#B91C1C]">{sec.downCount} melemah</span>
            </div>

            <div className="mt-3 space-y-1.5 border-t border-[#EAE5DC] pt-2.5 text-xs">
              <button
                type="button"
                onClick={() => onSelectAsset(sec.topGainer.symbol)}
                className="flex w-full items-center justify-between rounded-lg bg-[#FAF8F4] px-2.5 py-1.5 text-left transition hover:bg-[#EAE5DC]/70"
              >
                <span className="text-[11px] text-[#6E6960]">Terkuat</span>
                <span className="font-mono text-[11px] font-bold text-[#141311] tabular-nums">
                  {sec.topGainer.displaySymbol}{' '}
                  <span
                    className={
                      sec.topGainer.changePercent >= 0 ? 'text-[#15803D]' : 'text-[#B91C1C]'
                    }
                  >
                    ({sec.topGainer.changePercent >= 0 ? '+' : ''}
                    {sec.topGainer.changePercent.toFixed(2)}%)
                  </span>
                </span>
              </button>

              {sec.topLoser.symbol !== sec.topGainer.symbol && (
                <button
                  type="button"
                  onClick={() => onSelectAsset(sec.topLoser.symbol)}
                  className="flex w-full items-center justify-between rounded-lg bg-[#FAF8F4] px-2.5 py-1.5 text-left transition hover:bg-[#EAE5DC]/70"
                >
                  <span className="text-[11px] text-[#6E6960]">Terlemah</span>
                  <span className="font-mono text-[11px] font-bold text-[#141311] tabular-nums">
                    {sec.topLoser.displaySymbol}{' '}
                    <span
                      className={
                        sec.topLoser.changePercent >= 0 ? 'text-[#15803D]' : 'text-[#B91C1C]'
                      }
                    >
                      ({sec.topLoser.changePercent >= 0 ? '+' : ''}
                      {sec.topLoser.changePercent.toFixed(2)}%)
                    </span>
                  </span>
                </button>
              )}
            </div>
          </div>
        );
      })}
    </section>
  );
}
