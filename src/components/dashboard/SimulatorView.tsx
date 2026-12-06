'use client';

import { useMemo, useState } from 'react';
import { Calculator, Info, PiggyBank, TrendingDown, TrendingUp } from 'lucide-react';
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

export function SimulatorView({ assets }: SimulatorViewProps) {
  const idxStocks = useMemo(() => assets.filter((a) => a.category === 'idx'), [assets]);
  const defaultStock = idxStocks[0];

  // Tool 1: IDX Lot & Profit/Loss Calculator
  const [selectedSymbol, setSelectedSymbol] = useState<string>(defaultStock?.symbol ?? 'BBCA.JK');
  const [sharePrice, setSharePrice] = useState<number>(Math.round(defaultStock?.price ?? 10150));
  const [lots, setLots] = useState<number>(2);
  const [scenarioPct, setScenarioPct] = useState<number>(10);

  // Tool 2: Routine Stock Savings (DCA) Simulator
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
    <div className="flex flex-col gap-5">
      {/* Intro Banner */}
      <section className="rounded-2xl border border-sky-400/20 bg-sky-500/[0.06] p-4 sm:p-5">
        <div className="flex items-start gap-2.5">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-300" />
          <div>
            <h2 className="text-sm font-semibold text-slate-100">
              Simulasi Belajar Saham IDX untuk Pemula
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-300">
              Di Bursa Efek Indonesia (IDX), pembelian saham dihitung per{' '}
              <strong className="text-sky-200">1 Lot = 100 lembar saham</strong>. Gunakan dua alat
              di bawah ini untuk menghitung modal beli minimal, simulasi untung/rugi bersih setelah
              biaya sekuritas, serta gambaran menabung saham rutin bulanan.
            </p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* 1. Kalkulator Lot & Untung/Rugi IDX */}
        <section className="data-card flex flex-col justify-between rounded-2xl p-4 sm:p-5 lg:col-span-6">
          <div>
            <div className="flex items-center gap-2 border-b border-slate-400/10 pb-3">
              <Calculator className="h-4 w-4 text-sky-400" />
              <div>
                <h3 className="text-sm font-semibold text-slate-100">
                  Kalkulator Lot &amp; Untung/Rugi Saham IDX
                </h3>
                <p className="text-[11px] text-slate-400">
                  Pilih saham IDX live untuk langsung tahu harga 1 lot dan simulasi hasilnya
                </p>
              </div>
            </div>

            {/* Live IDX Quick Picker */}
            <div className="mt-3.5 flex flex-wrap gap-1.5">
              {idxStocks.map((stock) => {
                const active = selectedSymbol === stock.symbol;
                return (
                  <button
                    key={stock.symbol}
                    type="button"
                    onClick={() => handleSelectIdxStock(stock)}
                    className={`rounded-lg border px-2.5 py-1 font-mono text-xs transition ${
                      active
                        ? 'border-sky-400/40 bg-sky-400/15 font-semibold text-sky-200'
                        : 'border-slate-400/10 bg-[#0D1119] text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {stock.displaySymbol} · Rp {Math.round(stock.price).toLocaleString('id-ID')}
                  </button>
                );
              })}
            </div>

            {/* Inputs */}
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-medium text-slate-400">
                  Harga per Lembar (Rp)
                </span>
                <input
                  type="number"
                  min={50}
                  step={25}
                  value={sharePrice}
                  onChange={(e) => setSharePrice(Math.max(1, Number(e.target.value) || 0))}
                  className="data-input rounded-xl px-3 py-2 font-mono text-sm tabular-nums"
                />
                <span className="font-mono text-[10px] text-sky-300">
                  1 Lot (100 lembar) = {formatRupiah(lotResult.pricePerLot)}
                </span>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-medium text-slate-400">Jumlah Lot</span>
                <input
                  type="number"
                  min={1}
                  max={10000}
                  value={lots}
                  onChange={(e) => setLots(Math.max(1, Math.floor(Number(e.target.value) || 1)))}
                  className="data-input rounded-xl px-3 py-2 font-mono text-sm tabular-nums"
                />
                <div className="flex flex-wrap gap-1 pt-0.5">
                  {[1, 5, 10, 25].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setLots(preset)}
                      className="rounded border border-slate-400/10 bg-[#0D1119] px-1.5 py-0.5 font-mono text-[10px] text-slate-400 hover:border-sky-400/35 hover:text-sky-300"
                    >
                      {preset} Lot
                    </button>
                  ))}
                </div>
              </label>
            </div>

            {/* Scenario Change Slider */}
            <div className="mt-4 rounded-xl border border-slate-400/10 bg-[#0D1119] p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-300">
                  Skenario Harga Berubah
                </span>
                <span
                  className={`font-mono text-xs font-bold tabular-nums ${
                    scenarioPct >= 0 ? 'text-emerald-400' : 'text-rose-400'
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
                className="mt-2.5 w-full accent-sky-400"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {[-10, -5, 5, 10, 20].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => setScenarioPct(pct)}
                    className={`rounded-md border px-2 py-0.5 font-mono text-[10px] transition ${
                      scenarioPct === pct
                        ? 'border-sky-400/40 bg-sky-400/15 text-sky-200'
                        : 'border-slate-400/10 bg-[#151C28] text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {pct > 0 ? `+${pct}%` : `${pct}%`}
                  </button>
                ))}
              </div>
            </div>

            {/* Result Summary */}
            <div className="mt-4 rounded-2xl border border-slate-400/15 bg-[#0B0E14] p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-slate-400">Estimasi Untung / Rugi Bersih</span>
                <span
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-mono text-xs font-semibold ${
                    lotResult.netProfit >= 0
                      ? 'bg-emerald-500/15 text-emerald-400'
                      : 'bg-rose-500/15 text-rose-400'
                  }`}
                >
                  {lotResult.netProfit >= 0 ? (
                    <TrendingUp className="h-3.5 w-3.5" />
                  ) : (
                    <TrendingDown className="h-3.5 w-3.5" />
                  )}
                  {lotResult.netProfitPercent >= 0 ? '+' : ''}
                  {lotResult.netProfitPercent}%
                </span>
              </div>

              <p
                className={`mt-1 font-mono text-2xl font-bold tabular-nums ${
                  lotResult.netProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {lotResult.netProfit > 0 ? '+' : ''}
                {formatRupiah(lotResult.netProfit)}
              </p>

              <dl className="mt-3.5 grid grid-cols-2 gap-2 border-t border-slate-400/10 pt-3 font-mono text-[11px] tabular-nums">
                <div>
                  <dt className="font-sans text-slate-500">Modal Beli ({lotResult.shares} lbr)</dt>
                  <dd className="mt-0.5 text-slate-200">{formatRupiah(lotResult.totalBuyCost)}</dd>
                </div>
                <div>
                  <dt className="font-sans text-slate-500">Nilai Jual Bersih</dt>
                  <dd className="mt-0.5 text-slate-200">
                    {formatRupiah(lotResult.netSellProceeds)}
                  </dd>
                </div>
                <div>
                  <dt className="font-sans text-slate-500">Est. Fee Beli + Jual</dt>
                  <dd className="mt-0.5 text-slate-400">
                    {formatRupiah(lotResult.buyFee + lotResult.sellFee)}
                  </dd>
                </div>
                <div>
                  <dt className="font-sans text-slate-500">Harga Impas (BEP)</dt>
                  <dd className="mt-0.5 text-sky-300">{formatRupiah(lotResult.breakEvenPrice)}</dd>
                </div>
              </dl>
            </div>
          </div>

          <p className="mt-3 text-[11px] text-slate-500">
            Menggunakan estimasi fee sekuritas standar IDX: beli 0,15% dan jual 0,25% (termasuk
            pajak jual final).
          </p>
        </section>

        {/* 2. Simulasi Nabung Saham Rutin (DCA) */}
        <section className="data-card flex flex-col justify-between rounded-2xl p-4 sm:p-5 lg:col-span-6">
          <div>
            <div className="flex items-center gap-2 border-b border-slate-400/10 pb-3">
              <PiggyBank className="h-4 w-4 text-emerald-400" />
              <div>
                <h3 className="text-sm font-semibold text-slate-100">
                  Simulasi Nabung Saham Rutin (DCA)
                </h3>
                <p className="text-[11px] text-slate-400">
                  Lihat efek menabung rutin setiap bulan + bunga majemuk (compounding)
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-3.5">
              {/* Monthly amount */}
              <div>
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-medium text-slate-400">
                    Setoran Rutin per Bulan (Rp)
                  </span>
                  <input
                    type="number"
                    min={100000}
                    step={100000}
                    value={monthlyAmount}
                    onChange={(e) => setMonthlyAmount(Math.max(0, Number(e.target.value) || 0))}
                    className="data-input rounded-xl px-3 py-2 font-mono text-sm tabular-nums"
                  />
                </label>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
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
                      className={`rounded-md border px-2 py-0.5 font-mono text-[10px] transition ${
                        monthlyAmount === p.val
                          ? 'border-emerald-400/40 bg-emerald-400/15 text-emerald-200'
                          : 'border-slate-400/10 bg-[#0D1119] text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Duration + Annual Return */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-400/10 bg-[#0D1119] p-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Durasi Menabung</span>
                    <span className="font-mono font-semibold text-slate-100">{years} Tahun</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={15}
                    value={years}
                    onChange={(e) => setYears(Number(e.target.value))}
                    className="mt-2 w-full accent-emerald-400"
                  />
                </div>

                <div className="rounded-xl border border-slate-400/10 bg-[#0D1119] p-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Asumsi Return / Thn</span>
                    <span className="font-mono font-semibold text-emerald-300">
                      {annualReturn}%
                    </span>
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
                        className={`flex-1 rounded border py-1 text-[10px] font-medium transition ${
                          annualReturn === opt.val
                            ? 'border-emerald-400/40 bg-emerald-400/15 text-emerald-200'
                            : 'border-slate-400/10 bg-[#151C28] text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Projection Result */}
              <div className="rounded-2xl border border-emerald-400/20 bg-[#0B0E14] p-4">
                <p className="text-xs text-slate-400">
                  Estimasi Nilai Setelah {years} Tahun ({dcaResult.months}x setor)
                </p>
                <p className="mt-1 font-mono text-2xl font-bold text-slate-50 tabular-nums sm:text-3xl">
                  {formatRupiah(dcaResult.projectedValue)}
                </p>

                {/* Visual Stacked Comparison Bar */}
                <div className="mt-3.5">
                  <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full bg-sky-400"
                      style={{ width: `${contributedPct}%` }}
                      title="Total Modal Disetor"
                    />
                    <div
                      className="h-full bg-emerald-400"
                      style={{ width: `${growthBarPct}%` }}
                      title="Potensi Pertumbuhan"
                    />
                  </div>
                  <div className="mt-2.5 grid grid-cols-2 gap-2 font-mono text-[11px] tabular-nums">
                    <div>
                      <span className="inline-flex items-center gap-1.5 font-sans text-slate-400">
                        <span className="h-2 w-2 rounded-full bg-sky-400" />
                        Total Uang Disetor ({contributedPct}%)
                      </span>
                      <p className="mt-0.5 font-semibold text-slate-200">
                        {formatRupiah(dcaResult.totalContributed)}
                      </p>
                    </div>
                    <div>
                      <span className="inline-flex items-center gap-1.5 font-sans text-slate-400">
                        <span className="h-2 w-2 rounded-full bg-emerald-400" />
                        Potensi Pertumbuhan (+{dcaResult.growthPercent}%)
                      </span>
                      <p className="mt-0.5 font-semibold text-emerald-400">
                        +{formatRupiah(dcaResult.estimatedGrowth)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <p className="mt-3 text-[11px] text-slate-500">
            Simulasi ini bersifat ilustratif untuk belajar konsep nabung rutin (DCA). Imbal hasil
            pasar saham nyata berfluktuasi dan tidak dijamin tetap setiap tahun.
          </p>
        </section>
      </div>
    </div>
  );
}
