'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import type { MarketAsset } from '@/lib/types';

interface CrossRatesViewProps {
  assets: MarketAsset[];
}

type CurrencyCode = 'USD' | 'IDR' | 'SGD' | 'EUR' | 'GBP' | 'JPY' | 'AUD';

const CURRENCIES: Array<{ code: CurrencyCode; label: string }> = [
  { code: 'USD', label: 'Dolar AS' },
  { code: 'IDR', label: 'Rupiah Indonesia' },
  { code: 'SGD', label: 'Dolar Singapura' },
  { code: 'EUR', label: 'Euro' },
  { code: 'GBP', label: 'Poundsterling' },
  { code: 'JPY', label: 'Yen Jepang' },
  { code: 'AUD', label: 'Dolar Australia' },
];

function formatRateValue(value: number, target: CurrencyCode): string {
  if (!Number.isFinite(value)) return '—';
  if (target === 'IDR') {
    return value >= 100 ? Math.round(value).toLocaleString('en-US') : value.toFixed(2);
  }
  if (target === 'JPY') {
    return value >= 10 ? value.toFixed(2) : value.toFixed(4);
  }
  if (value > 0 && value < 0.001) {
    return value.toFixed(6);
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

function formatEditableAmount(raw: string): string {
  if (!raw) return '';
  const [intPart, decPart] = raw.split('.');
  const formattedInt = intPart ? Number(intPart).toLocaleString('en-US') : '';
  return decPart !== undefined ? `${formattedInt}.${decPart}` : formattedInt;
}

function sanitizeDecimalInput(raw: string): string {
  const cleaned = raw.replace(/,/g, '').replace(/[^0-9.]/g, '');
  const parts = cleaned.split('.');
  if (parts.length <= 1) return cleaned;
  return `${parts[0]}.${parts.slice(1).join('').slice(0, 4)}`;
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
    const sgdIdr = findPrice('SGDIDR', 11920);
    const eurUsd = findPrice('EURUSD', 1.0542);
    const gbpUsd = findPrice('GBPUSD', 1.2684);
    const usdJpy = findPrice('USDJPY', 150.45);
    const audUsd = findPrice('AUDUSD', 0.6512);

    const map: Record<CurrencyCode, number> = {
      USD: 1,
      IDR: 1 / usdIdr,
      SGD: sgdIdr / usdIdr,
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
  const inverseRate = convert(1, toCode, fromCode);

  const handleSwap = () => {
    setFromCode(toCode);
    setToCode(fromCode);
  };

  const matrixCodes: CurrencyCode[] = ['USD', 'IDR', 'SGD', 'EUR', 'GBP', 'JPY', 'AUD'];

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Konverter Kurs Forex Live */}
        <section className="editorial-card flex flex-col justify-between rounded-2xl p-5 sm:p-6 lg:col-span-7">
          <div>
            <div className="border-b border-[#EAE5DC] pb-3">
              <h2 className="font-serif text-2xl font-bold text-[#141311]">
                Konverter Kurs Forex Live
              </h2>
              <p className="mt-0.5 text-xs text-[#6E6960]">
                Dihitung langsung dari kurs USD/IDR dan pasangan mata uang utama dunia
              </p>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
              <label className="flex flex-col gap-1 sm:col-span-4">
                <span className="text-[11px] font-semibold text-[#4E4A44]">Jumlah</span>
                <input
                  type="text"
                  inputMode="decimal"
                  value={formatEditableAmount(amount)}
                  onChange={(e) => setAmount(sanitizeDecimalInput(e.target.value))}
                  placeholder="1,000"
                  className="editorial-input rounded-xl px-3 py-2 font-mono text-sm tabular-nums"
                />
              </label>

              <label className="flex flex-col gap-1 sm:col-span-3">
                <span className="text-[11px] font-semibold text-[#4E4A44]">Dari</span>
                <select
                  value={fromCode}
                  onChange={(e) => setFromCode(e.target.value as CurrencyCode)}
                  className="editorial-input rounded-xl px-3 py-2 font-mono text-sm"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code}>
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
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5E0D6] bg-[#FAF8F4] text-[#141311] transition hover:border-[#141311] hover:bg-[#141311] hover:text-white"
                >
                  <ArrowLeftRight className="h-4 w-4" />
                </button>
              </div>

              <label className="flex flex-col gap-1 sm:col-span-3">
                <span className="text-[11px] font-semibold text-[#4E4A44]">Ke</span>
                <select
                  value={toCode}
                  onChange={(e) => setToCode(e.target.value as CurrencyCode)}
                  className="editorial-input rounded-xl px-3 py-2 font-mono text-sm"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="mt-5 flex flex-col justify-between gap-4 rounded-xl border border-[#EAE5DC] bg-[#FAF8F4] p-5 sm:flex-row sm:items-center">
              <div>
                <p className="font-mono text-xs text-[#6E6960] tabular-nums">
                  {Number(amount || 0).toLocaleString('en-US')} {fromCode} =
                </p>
                <p className="mt-1 font-mono text-3xl font-bold text-[#141311] tabular-nums">
                  {formatRateValue(convertedValue, toCode)}{' '}
                  <span className="text-lg font-semibold text-[#9B1C31]">{toCode}</span>
                </p>
              </div>

              <div className="flex flex-col gap-1 border-t border-[#EAE5DC] pt-3 font-mono text-[11px] text-[#6E6960] tabular-nums sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0 sm:text-right">
                <p>
                  <span className="font-sans text-[#8C857B]">Kurs satuan: </span>
                  <strong className="text-[#141311]">
                    1 {fromCode} = {formatRateValue(unitRate, toCode)} {toCode}
                  </strong>
                </p>
                <p>
                  <span className="font-sans text-[#8C857B]">Kurs balik: </span>
                  <strong className="text-[#3C3934]">
                    1 {toCode} = {formatRateValue(inverseRate, fromCode)} {fromCode}
                  </strong>
                </p>
                <p className="font-sans text-[10px] text-[#8C857B]">
                  Acuan live · Yahoo Finance FX &amp; Open ER
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {[
              { label: '1 USD → IDR', a: '1', f: 'USD' as CurrencyCode, t: 'IDR' as CurrencyCode },
              { label: '100 SGD → IDR', a: '100', f: 'SGD' as CurrencyCode, t: 'IDR' as CurrencyCode },
              { label: '10 Juta IDR → USD', a: '10000000', f: 'IDR' as CurrencyCode, t: 'USD' as CurrencyCode },
              { label: '100 EUR → IDR', a: '100', f: 'EUR' as CurrencyCode, t: 'IDR' as CurrencyCode },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setAmount(preset.a);
                  setFromCode(preset.f);
                  setToCode(preset.t);
                }}
                className="rounded-lg border border-[#E5E0D6] bg-[#FAF8F4] px-2.5 py-1.5 font-mono text-[11px] font-medium text-[#3C3934] transition hover:border-[#141311] hover:bg-white hover:text-[#141311]"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </section>

        {/* Jadwal Bursa Dunia (WIB) */}
        <section className="editorial-card flex flex-col rounded-2xl p-5 sm:p-6 lg:col-span-5">
          <div className="border-b border-[#EAE5DC] pb-3">
            <h2 className="font-serif text-2xl font-bold text-[#141311]">
              Jadwal Bursa Dunia (WIB)
            </h2>
            <p className="mt-0.5 text-xs text-[#6E6960]">Status sesi pasar aktif dalam zona waktu UTC+7</p>
          </div>

          <div className="mt-2 divide-y divide-[#D6CEC0]">
            {schedule.map((item) => (
              <div key={item.market} className="flex items-center justify-between py-3">
                <div>
                  <p className="text-xs font-bold text-[#171614]">{item.market}</p>
                  <p className="font-mono text-[10px] text-[#6F695F]">
                    {item.region} · {item.hoursWib}
                  </p>
                </div>
                <span
                  className={`font-mono text-[10px] font-bold uppercase tracking-wider ${
                    item.open ? 'text-[#166534]' : 'text-[#8C857B]'
                  }`}
                >
                  {item.open ? '● BUKA' : '○ TUTUP'}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Matriks Cross-Rate Forex */}
      <section className="editorial-card rounded-2xl p-5 sm:p-6">
        <div className="pb-3">
          <h3 className="font-serif text-xl font-bold text-[#171614]">
            Matriks Nilai Tukar Antar Mata Uang (Cross-Rate)
          </h3>
          <p className="text-xs text-[#6F695F]">
            Setiap baris menunjukkan nilai 1 unit mata uang dasar terhadap mata uang di kolom
          </p>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#EAE5DC] bg-white">
          <table className="w-full min-w-[640px] border-collapse text-right font-mono text-xs tabular-nums">
            <thead className="bg-[#EDE6D8]">
              <tr className="border-b border-[#D6CEC0] text-[10px] uppercase tracking-wider text-[#4A463F]">
                <th className="py-2.5 pl-3 text-left">1 Dasar =</th>
                {matrixCodes.map((col) => (
                  <th key={col} className="px-3 py-2.5">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D6CEC0]">
              {matrixCodes.map((row) => (
                <tr key={row} className="hover:bg-[#EDE6D8]/50">
                  <td className="py-2.5 pl-3 text-left font-bold text-[#8B2635]">{row}</td>
                  {matrixCodes.map((col) => (
                    <td
                      key={`${row}-${col}`}
                      className={`px-3 py-2.5 ${
                        row === col ? 'text-[#A0988C]' : 'font-medium text-[#171614]'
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
