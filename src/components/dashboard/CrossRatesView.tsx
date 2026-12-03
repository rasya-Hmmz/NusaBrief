'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowLeftRight, Clock, Globe2, Repeat } from 'lucide-react';
import type { MarketAsset } from '@/lib/types';

interface CrossRatesViewProps {
  assets: MarketAsset[];
}

type CurrencyCode = 'USD' | 'IDR' | 'EUR' | 'GBP' | 'JPY' | 'AUD';

const CURRENCIES: Array<{ code: CurrencyCode; label: string }> = [
  { code: 'USD', label: 'Dolar AS' },
  { code: 'IDR', label: 'Rupiah Indonesia' },
  { code: 'EUR', label: 'Euro' },
  { code: 'GBP', label: 'Poundsterling' },
  { code: 'JPY', label: 'Yen Jepang' },
  { code: 'AUD', label: 'Dolar Australia' },
];

function formatRateValue(value: number, target: CurrencyCode): string {
  if (!Number.isFinite(value)) return '—';
  if (target === 'IDR' || target === 'JPY') {
    return value >= 100 ? Math.round(value).toLocaleString('en-US') : value.toFixed(2);
  }
  return value >= 100
    ? value.toLocaleString('en-US', { maximumFractionDigits: 2 })
    : value.toFixed(4);
}

function getExchangeSchedule(now: Date) {
  const utcHour = now.getUTCHours() + now.getUTCMinutes() / 60;
  const day = now.getUTCDay();
  const isWeekend = day === 0 || day === 6;

  return [
    {
      market: 'IDX (Bursa Efek Indonesia)',
      region: 'Jakarta',
      hoursWib: '09:00 – 16:00 WIB',
      open: !isWeekend && utcHour >= 2 && utcHour < 9,
    },
    {
      market: 'Tokyo Stock Exchange (TSE)',
      region: 'Jepang',
      hoursWib: '07:00 – 13:00 WIB',
      open: !isWeekend && utcHour >= 0 && utcHour < 6,
    },
    {
      market: 'London FX & Eropa',
      region: 'Inggris / Eropa',
      hoursWib: '15:00 – 00:00 WIB',
      open: !isWeekend && utcHour >= 8 && utcHour < 17,
    },
    {
      market: 'NYSE & NASDAQ (Wall Street)',
      region: 'Amerika Serikat',
      hoursWib: '20:30 – 03:00 WIB',
      open: !isWeekend && utcHour >= 13.5 && utcHour < 20,
    },
    {
      market: 'Pasar Forex Global (24/5)',
      region: 'Senin – Jumat',
      hoursWib: 'Aktif 24 Jam (Hari Kerja)',
      open: !isWeekend,
    },
  ];
}

export function CrossRatesView({ assets }: CrossRatesViewProps) {
  const [amount, setAmount] = useState('1000');
  const [fromCode, setFromCode] = useState<CurrencyCode>('USD');
  const [toCode, setToCode] = useState<CurrencyCode>('IDR');
  const [schedule, setSchedule] = useState(() => getExchangeSchedule(new Date()));

  useEffect(() => {
    const id = window.setInterval(() => {
      setSchedule(getExchangeSchedule(new Date()));
    }, 60_000);
    return () => window.clearInterval(id);
  }, []);

  const usdPerUnit = useMemo(() => {
    const findPrice = (sym: string, fallback: number) =>
      assets.find((a) => a.symbol === sym)?.price ?? fallback;

    const usdIdr = findPrice('USDIDR', 15940);
    const eurUsd = findPrice('EURUSD', 1.0542);
    const gbpUsd = findPrice('GBPUSD', 1.2684);
    const usdJpy = findPrice('USDJPY', 150.45);
    const audUsd = findPrice('AUDUSD', 0.6512);

    const map: Record<CurrencyCode, number> = {
      USD: 1,
      IDR: 1 / usdIdr,
      EUR: eurUsd,
      GBP: gbpUsd,
      JPY: 1 / usdJpy,
      AUD: audUsd,
    };
    return map;
  }, [assets]);

  const convert = (val: number, from: CurrencyCode, to: CurrencyCode) => {
    if (!Number.isFinite(val)) return 0;
    const inUsd = val * usdPerUnit[from];
    return inUsd / usdPerUnit[to];
  };

  const convertedValue = convert(Number(amount), fromCode, toCode);
  const unitRate = convert(1, fromCode, toCode);

  const handleSwap = () => {
    setFromCode(toCode);
    setToCode(fromCode);
  };

  const matrixCodes: CurrencyCode[] = ['USD', 'IDR', 'EUR', 'GBP', 'JPY', 'AUD'];

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Konverter Kurs Forex Live */}
        <section className="data-card flex flex-col justify-between rounded-2xl p-4 sm:p-5 lg:col-span-7">
          <div>
            <div className="flex items-center gap-2 border-b border-slate-400/10 pb-3">
              <Repeat className="h-4 w-4 text-sky-400" />
              <div>
                <h2 className="text-sm font-semibold text-slate-100">
                  Konverter Kurs Forex Live
                </h2>
                <p className="text-[11px] text-slate-400">
                  Dihitung langsung dari kurs USD/IDR dan pasangan mata uang utama dunia
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
              <label className="flex flex-col gap-1 sm:col-span-4">
                <span className="text-[11px] font-medium text-slate-400">Jumlah</span>
                <input
                  type="number"
                  step="any"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="data-input rounded-xl px-3 py-2.5 font-mono text-sm tabular-nums"
                />
              </label>

              <label className="flex flex-col gap-1 sm:col-span-3">
                <span className="text-[11px] font-medium text-slate-400">Dari</span>
                <select
                  value={fromCode}
                  onChange={(e) => setFromCode(e.target.value as CurrencyCode)}
                  className="data-input rounded-xl px-3 py-2.5 font-mono text-sm"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code} className="bg-[#0B0E14]">
                      {c.code}
                    </option>
                  ))}
                </select>
              </label>

              <div className="flex justify-center sm:col-span-2">
                <button
                  type="button"
                  onClick={handleSwap}
                  aria-label="Tukar mata uang"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-400/15 bg-[#0B0E14] text-slate-300 transition hover:border-sky-400/35 hover:text-sky-300"
                >
                  <ArrowLeftRight className="h-4 w-4" />
                </button>
              </div>

              <label className="flex flex-col gap-1 sm:col-span-3">
                <span className="text-[11px] font-medium text-slate-400">Ke</span>
                <select
                  value={toCode}
                  onChange={(e) => setToCode(e.target.value as CurrencyCode)}
                  className="data-input rounded-xl px-3 py-2.5 font-mono text-sm"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code} className="bg-[#0B0E14]">
                      {c.code}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="mt-5 rounded-2xl border border-sky-400/20 bg-[#0B0E14]/90 p-4">
              <p className="font-mono text-xs text-slate-400 tabular-nums">
                {Number(amount || 0).toLocaleString('en-US')} {fromCode} =
              </p>
              <p className="mt-1 font-mono text-2xl font-bold text-slate-50 tabular-nums sm:text-3xl">
                {formatRateValue(convertedValue, toCode)}{' '}
                <span className="text-lg font-medium text-sky-300">{toCode}</span>
              </p>
              <p className="mt-2 font-mono text-[11px] text-slate-500 tabular-nums">
                1 {fromCode} = {formatRateValue(unitRate, toCode)} {toCode}
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {[
              { label: '1 USD → IDR', a: '1', f: 'USD' as CurrencyCode, t: 'IDR' as CurrencyCode },
              { label: '10 Juta IDR → USD', a: '10000000', f: 'IDR' as CurrencyCode, t: 'USD' as CurrencyCode },
              { label: '100 EUR → IDR', a: '100', f: 'EUR' as CurrencyCode, t: 'IDR' as CurrencyCode },
              { label: '1000 JPY → IDR', a: '1000', f: 'JPY' as CurrencyCode, t: 'IDR' as CurrencyCode },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setAmount(preset.a);
                  setFromCode(preset.f);
                  setToCode(preset.t);
                }}
                className="rounded-lg border border-slate-400/10 bg-[#0B0E14] px-2.5 py-1 font-mono text-[11px] text-slate-400 transition hover:border-sky-400/30 hover:text-sky-300"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </section>

        {/* Jadwal Bursa Dunia (WIB) */}
        <section className="data-card flex flex-col gap-3 rounded-2xl p-4 sm:p-5 lg:col-span-5">
          <div className="flex items-center justify-between border-b border-slate-400/10 pb-3">
            <div className="flex items-center gap-2">
              <Globe2 className="h-4 w-4 text-emerald-400" />
              <div>
                <h2 className="text-sm font-semibold text-slate-100">
                  Jadwal Bursa Saham &amp; Forex (WIB)
                </h2>
                <p className="text-[11px] text-slate-400">Status sesi pasar aktif dalam UTC+7</p>
              </div>
            </div>
            <Clock className="h-4 w-4 text-slate-500" />
          </div>

          <div className="flex flex-col gap-2">
            {schedule.map((item) => (
              <div
                key={item.market}
                className="flex items-center justify-between rounded-xl border border-slate-400/10 bg-[#0B0E14]/80 px-3.5 py-2.5"
              >
                <div>
                  <p className="text-xs font-medium text-slate-200">{item.market}</p>
                  <p className="font-mono text-[10px] text-slate-500">
                    {item.region} · {item.hoursWib}
                  </p>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-medium ${
                    item.open
                      ? 'bg-emerald-500/15 text-emerald-400'
                      : 'bg-slate-800 text-slate-500'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      item.open ? 'bg-emerald-400' : 'bg-slate-600'
                    }`}
                  />
                  {item.open ? 'BUKA' : 'TUTUP'}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Matriks Cross-Rate Forex */}
      <section className="data-card rounded-2xl p-4 sm:p-5">
        <div className="border-b border-slate-400/10 pb-3">
          <h3 className="text-sm font-semibold text-slate-100">
            Matriks Nilai Tukar Antar Mata Uang (Cross-Rate)
          </h3>
          <p className="text-[11px] text-slate-400">
            Setiap baris menunjukkan nilai 1 unit mata uang dasar terhadap mata uang di kolom
          </p>
        </div>

        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-right font-mono text-xs tabular-nums">
            <thead>
              <tr className="border-b border-slate-400/10 text-[10px] uppercase tracking-wider text-slate-500">
                <th className="py-2.5 pl-2 text-left">1 Dasar =</th>
                {matrixCodes.map((col) => (
                  <th key={col} className="px-3 py-2.5">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-400/10">
              {matrixCodes.map((row) => (
                <tr key={row} className="hover:bg-[#161D2D]/50">
                  <td className="py-2.5 pl-2 text-left font-semibold text-sky-300">{row}</td>
                  {matrixCodes.map((col) => (
                    <td
                      key={`${row}-${col}`}
                      className={`px-3 py-2.5 ${
                        row === col ? 'text-slate-600' : 'text-slate-200'
                      }`}
                    >
                      {row === col ? '1.0000' : formatRateValue(convert(1, row, col), col)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
