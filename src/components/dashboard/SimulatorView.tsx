'use client';

import { useMemo, useState } from 'react';
import type { MarketAsset } from '@/lib/types';
import { calculateDcaSimulation, calculateIdxLotScenario } from '@/lib/market-brief';

interface SimulatorViewProps {
  assets: MarketAsset[];
}

function formatRupiah(value: number): string {
  const abs = Math.round(Math.abs(value));
  const formatted = abs.toLocaleString('id-ID');
  return value < 0 ? `-Rp ${formatted}` : `Rp ${formatted}`;
}

function parseDigits(raw: string): number {
  const digits = raw.replace(/\D/g, '');
  return digits ? Number(digits) : 0;
}

function formatGroupedId(value: number): string {
  return value > 0 ? Math.round(value).toLocaleString('id-ID') : '';
}

export function SimulatorView({ assets }: SimulatorViewProps) {
  const idxStocks = useMemo(() => assets.filter((a) => a.category === 'idx'), [assets]);
  const defaultStock = idxStocks[0];

  const [selectedSymbol, setSelectedSymbol] = useState<string>(defaultStock?.symbol ?? 'BBCA.JK');
  const [sharePrice, setSharePrice] = useState<number>(Math.round(defaultStock?.price ?? 10150));
  const [lots, setLots] = useState<number>(2);
  const [scenarioPct, setScenarioPct] = useState<number>(10);

  const [monthlyAmount, setMonthlyAmount] = useState<number>(1_000_000);
  const [years, setYears] = useState<number>(5);
  const [annualReturn, setAnnualReturn] = useState<number>(10);

  const handleSelectIdxStock = (stock: MarketAsset) => {
    setSelectedSymbol(stock.symbol);
    setSharePrice(Math.round(stock.price));
  };

  const lotResult = useMemo(
    () => calculateIdxLotScenario(sharePrice, lots, scenarioPct),
    [sharePrice, lots, scenarioPct]
  );

  const dcaResult = useMemo(
    () => calculateDcaSimulation(monthlyAmount, years, annualReturn),
    [monthlyAmount, years, annualReturn]
  );

  const contributedPct =
    dcaResult.projectedValue > 0
      ? Math.round((dcaResult.totalContributed / dcaResult.projectedValue) * 100)
      : 100;
  const growthBarPct = Math.max(0, 100 - contributedPct);

  return (
    <div className="flex flex-col gap-6">
      {/* Editorial Intro */}
      <section className="editorial-dot-grid rounded-2xl bg-[#161513] p-5 text-[#FAF8F4] shadow-md sm:p-6">
        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#E5A3AD]">
          Edukasi &amp; Simulasi Pemula
        </p>
        <h2 className="mt-1 font-serif text-2xl font-bold text-[#FAF8F4]">
          Hitung Lot Saham IDX &amp; Simulasi Nabung Rutin
        </h2>
        <p className="mt-1.5 max-w-3xl text-xs leading-relaxed text-[#C9C3B8]">
          Di Bursa Efek Indonesia (IDX), pembelian saham dihitung per{' '}
          <strong className="text-white">1 Lot = 100 lembar saham</strong>. Gunakan dua alat di
          bawah ini untuk melihat modal beli minimal, simulasi untung/rugi bersih setelah biaya
          sekuritas, serta gambaran menabung saham rutin bulanan.
        </p>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* 1. Kalkulator Lot & Untung/Rugi IDX */}
        <section className="editorial-card flex flex-col justify-between rounded-2xl p-5 sm:p-6 lg:col-span-6">
          <div>
            <div className="border-b border-[#EAE5DC] pb-3">
              <h3 className="font-serif text-xl font-bold text-[#141311]">
                Kalkulator Lot &amp; Untung/Rugi IDX
              </h3>
              <p className="mt-0.5 text-xs text-[#6E6960]">
                Pilih saham IDX live untuk langsung tahu harga 1 lot dan hasil skenarionya
              </p>
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {idxStocks.map((stock) => {
                const active = selectedSymbol === stock.symbol;
                return (
                  <button
                    key={stock.symbol}
                    type="button"
                    onClick={() => handleSelectIdxStock(stock)}
                    className={`rounded-lg border px-2.5 py-1 font-mono text-xs transition ${
                      active
                        ? 'border-[#141311] bg-[#141311] font-semibold text-[#FAF8F4]'
                        : 'border-[#E5E0D6] bg-[#FAF8F4] text-[#3C3934] hover:border-[#141311]'
                    }`}
                  >
                    {stock.displaySymbol} · Rp {Math.round(stock.price).toLocaleString('id-ID')}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-semibold text-[#4E4A44]">
                  Harga per Lembar (Rp)
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={formatGroupedId(sharePrice)}
                  onChange={(e) => setSharePrice(Math.max(0, parseDigits(e.target.value)))}
                  placeholder="6.050"
                  className="editorial-input rounded-xl px-3 py-2 font-mono text-sm tabular-nums"
                />
                <span className="font-mono text-[10px] font-semibold text-[#9B1C31]">
                  1 Lot (100 lbr) = {formatRupiah(lotResult.pricePerLot)}
                </span>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-semibold text-[#4E4A44]">Jumlah Lot</span>
                <input
                  type="number"
                  min={1}
                  max={10000}
                  value={lots}
                  onChange={(e) => setLots(Math.max(1, Math.floor(Number(e.target.value) || 1)))}
                  className="editorial-input rounded-xl px-3 py-2 font-mono text-sm tabular-nums"
                />
                <div className="flex flex-wrap gap-1 pt-0.5">
                  {[1, 2, 5, 10, 25].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setLots(preset)}
                      className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-medium transition ${
                        lots === preset
                          ? 'border-[#141311] bg-[#141311] text-[#FAF8F4]'
                          : 'border-[#D8D2C6] bg-white text-[#3C3934] hover:border-[#141311]'
                      }`}
                    >
                      {preset} Lot
                    </button>
                  ))}
                </div>
              </label>
            </div>

            <div className="mt-4 rounded-xl border border-[#EAE5DC] bg-[#FAF8F4] p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#3F3B35]">
                  Skenario Perubahan Harga
                </span>
                <span
                  className={`font-mono text-xs font-bold tabular-nums ${
                    scenarioPct >= 0 ? 'text-[#166534]' : 'text-[#991B1B]'
                  }`}
                >
                  {scenarioPct >= 0 ? '+' : ''}
                  {scenarioPct}% ({formatRupiah(lotResult.targetPrice)}/lbr)
                </span>
              </div>
              <input
                type="range"
                min={-30}
                max={50}
                step={1}
                value={scenarioPct}
                onChange={(e) => setScenarioPct(Number(e.target.value))}
                className="mt-2.5 w-full accent-[#8B2635]"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {[-10, -5, 5, 10, 20].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => setScenarioPct(pct)}
                    className={`rounded-md border px-2.5 py-0.5 font-mono text-[10px] font-medium transition ${
                      scenarioPct === pct
                        ? 'border-[#141311] bg-[#141311] text-[#FAF8F4]'
                        : 'border-[#D8D2C6] bg-white text-[#3C3934] hover:border-[#141311]'
                    }`}
                  >
                    {pct > 0 ? `+${pct}%` : `${pct}%`}
                  </button>
                ))}
              </div>
            </div>

            {/* Result Block */}
            <div className="mt-4 rounded-xl border border-[#EAE5DC] bg-[#FAF8F4] p-4">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#6F695F]">
                  Estimasi Hasil Bersih
                </span>
                <span
                  className={`font-mono text-xs font-bold ${
                    lotResult.netProfit >= 0 ? 'text-[#166534]' : 'text-[#991B1B]'
                  }`}
                >
                  {lotResult.netProfitPercent >= 0 ? '+' : ''}
                  {lotResult.netProfitPercent}%
                </span>
              </div>

              <p
                className={`mt-1 font-mono text-2xl font-bold tabular-nums sm:text-3xl ${
                  lotResult.netProfit >= 0 ? 'text-[#166534]' : 'text-[#991B1B]'
                }`}
              >
                {lotResult.netProfit > 0 ? '+' : ''}
                {formatRupiah(lotResult.netProfit)}
              </p>

              <dl className="mt-3.5 grid grid-cols-2 gap-3 border-t border-[#D6CEC0] pt-3 font-mono text-xs tabular-nums">
                <div>
                  <dt className="font-sans text-[11px] text-[#6F695F]">
                    Modal Beli ({lotResult.shares} lbr)
                  </dt>
                  <dd className="mt-0.5 font-bold text-[#171614]">
                    {formatRupiah(lotResult.totalBuyCost)}
                  </dd>
                </div>
                <div>
                  <dt className="font-sans text-[11px] text-[#6F695F]">Nilai Jual Bersih</dt>
                  <dd className="mt-0.5 font-bold text-[#171614]">
                    {formatRupiah(lotResult.netSellProceeds)}
                  </dd>
                </div>
                <div>
                  <dt className="font-sans text-[11px] text-[#6F695F]">Est. Fee Beli + Jual</dt>
                  <dd className="mt-0.5 text-[#4A463F]">
                    {formatRupiah(lotResult.buyFee + lotResult.sellFee)}
                  </dd>
                </div>
                <div>
                  <dt className="font-sans text-[11px] text-[#6F695F]">Harga Impas (BEP)</dt>
                  <dd className="mt-0.5 font-bold text-[#8B2635]">
                    {formatRupiah(lotResult.breakEvenPrice)}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          <p className="mt-3 text-[11px] text-[#6F695F]">
            Menggunakan estimasi fee sekuritas standar IDX: beli 0,15% dan jual 0,25% (termasuk
            pajak jual final).
          </p>
        </section>

        {/* 2. Simulasi Nabung Saham Rutin (DCA) */}
        <section className="editorial-card flex flex-col justify-between rounded-2xl p-5 sm:p-6 lg:col-span-6">
          <div>
            <div className="border-b border-[#EAE5DC] pb-3">
              <h3 className="font-serif text-xl font-bold text-[#141311]">
                Simulasi Nabung Saham Rutin (DCA)
              </h3>
              <p className="mt-0.5 text-xs text-[#6E6960]">
                Gambaran efek menabung rutin setiap bulan + bunga majemuk (compounding)
              </p>
            </div>

            <div className="mt-4 flex flex-col gap-4">
              <div>
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-semibold text-[#4E4A44]">
                    Setoran Rutin per Bulan (Rp)
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={formatGroupedId(monthlyAmount)}
                    onChange={(e) => setMonthlyAmount(Math.max(0, parseDigits(e.target.value)))}
                    placeholder="1.000.000"
                    className="editorial-input rounded-xl px-3 py-2 font-mono text-sm tabular-nums"
                  />
                  <span className="font-mono text-[10px] font-semibold text-[#6E6960] tabular-nums">
                    Setoran aktif: {formatRupiah(monthlyAmount)} / bulan
                  </span>
                </label>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {[
                    { label: 'Rp 300rb', val: 300_000 },
                    { label: 'Rp 500rb', val: 500_000 },
                    { label: 'Rp 1 Juta', val: 1_000_000 },
                    { label: 'Rp 2 Juta', val: 2_000_000 },
                  ].map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => setMonthlyAmount(p.val)}
                      className={`rounded-lg border px-2.5 py-1 font-mono text-[10px] font-medium transition ${
                        monthlyAmount === p.val
                          ? 'border-[#141311] bg-[#141311] text-[#FAF8F4]'
                          : 'border-[#D8D2C6] bg-white text-[#3C3934] hover:border-[#141311]'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-[#EAE5DC] bg-[#FAF8F4] p-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#4E4A44]">Durasi Menabung</span>
                    <span className="font-mono font-bold text-[#141311]">{years} Tahun</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={15}
                    value={years}
                    onChange={(e) => setYears(Number(e.target.value))}
                    className="mt-2.5 w-full accent-[#166534]"
                  />
                </div>

                <div className="rounded-xl border border-[#EAE5DC] bg-[#FAF8F4] p-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#4E4A44]">Asumsi Return / Thn</span>
                    <span className="font-mono font-bold text-[#166534]">{annualReturn}%</span>
                  </div>
                  <div className="mt-2 flex gap-1">
                    {[
                      { label: '6% Tenang', val: 6 },
                      { label: '10% Moderat', val: 10 },
                      { label: '14% Agresif', val: 14 },
                    ].map((opt) => (
                      <button
                        key={opt.val}
                        type="button"
                        onClick={() => setAnnualReturn(opt.val)}
                        className={`flex-1 rounded-md border py-1 text-[10px] font-semibold transition ${
                          annualReturn === opt.val
                            ? 'border-[#141311] bg-[#141311] text-[#FAF8F4]'
                            : 'border-[#E5E0D6] bg-white text-[#4E4A44] hover:border-[#141311]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Projection Result */}
              <div className="rounded-xl border border-[#EAE5DC] bg-[#FAF8F4] p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#6F695F]">
                    Estimasi Nilai Setelah {years} Tahun ({dcaResult.months}x setor)
                  </p>
                  <span className="font-mono text-xs font-bold text-[#166534] tabular-nums">
                    +{dcaResult.growthPercent}% ROI
                  </span>
                </div>
                <p className="mt-1 font-mono text-2xl font-bold text-[#171614] tabular-nums sm:text-3xl">
                  {formatRupiah(dcaResult.projectedValue)}
                </p>

                <div className="mt-3.5">
                  <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-[#EDE6D8]">
                    <div
                      className="h-full bg-[#171614] transition-[width] duration-300 ease-out"
                      style={{ width: `${contributedPct}%` }}
                      title="Total Modal Disetor"
                    />
                    <div
                      className="h-full bg-[#166534] transition-[width] duration-300 ease-out"
                      style={{ width: `${growthBarPct}%` }}
                      title="Potensi Pertumbuhan"
                    />
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-3 font-mono text-xs tabular-nums">
                    <div>
                      <span className="inline-flex items-center gap-1.5 font-sans text-[11px] text-[#6F695F]">
                        <span className="h-2 w-2 rounded-xs bg-[#171614]" />
                        Total Disetor ({contributedPct}%)
                      </span>
                      <p className="mt-0.5 font-bold text-[#171614]">
                        {formatRupiah(dcaResult.totalContributed)}
                      </p>
                    </div>
                    <div>
                      <span className="inline-flex items-center gap-1.5 font-sans text-[11px] text-[#6F695F]">
                        <span className="h-2 w-2 rounded-xs bg-[#166534]" />
                        Hasil Tumbuh ({growthBarPct}%)
                      </span>
                      <p className="mt-0.5 font-bold text-[#166534]">
                        +{formatRupiah(dcaResult.estimatedGrowth)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <p className="mt-3 text-[11px] text-[#6F695F]">
            Simulasi ini bersifat ilustratif untuk belajar konsep nabung rutin (DCA). Imbal hasil
            pasar saham nyata berfluktuasi dan tidak dijamin tetap setiap tahun.
          </p>
        </section>
      </div>
    </div>
  );
}
