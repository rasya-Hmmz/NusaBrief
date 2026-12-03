'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowLeftRight, Clock, Globe2, Repeat } from 'lucide-react';
import type { MarketAsset } from '@/lib/types';

interface CrossRatesViewProps {
  assets: MarketAsset[];
}

type CurrencyCode = 'USD' | 'IDR' | 'EUR' | 'GBP' | 'JPY' | 'BTC' | 'ETH';

const CURRENCIES: Array<{ code: CurrencyCode; label: string }> = [
  { code: 'USD', label: 'US Dollar' },
  { code: 'IDR', label: 'Indonesian Rupiah' },
  { code: 'EUR', label: 'Euro' },
  { code: 'GBP', label: 'British Pound' },
  { code: 'JPY', label: 'Japanese Yen' },
  { code: 'BTC', label: 'Bitcoin' },
  { code: 'ETH', label: 'Ethereum' },
];

function formatRateValue(value: number, target: CurrencyCode): string {
  if (!Number.isFinite(value)) return '—';
  if (target === 'IDR' || target === 'JPY') {
    return value >= 100
      ? Math.round(value).toLocaleString('en-US')
      : value.toFixed(2);
  }
  if (target === 'BTC' || target === 'ETH') {
    return value >= 1 ? value.toFixed(4) : value.toFixed(6);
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
      region: 'Japan',
      hoursWib: '07:00 – 13:00 WIB',
      open: !isWeekend && utcHour >= 0 && utcHour < 6,
    },
    {
      market: 'London FX & Equities',
      region: 'UK / Europe',
      hoursWib: '15:00 – 00:00 WIB',
      open: !isWeekend && utcHour >= 8 && utcHour < 17,
    },
    {
      market: 'NYSE & NASDAQ',
      region: 'United States',
      hoursWib: '20:30 – 03:00 WIB',
      open: !isWeekend && utcHour >= 13.5 && utcHour < 20,
    },
    {
      market: 'Global Crypto Spot',
      region: 'Worldwide',
      hoursWib: '24/7 Continuous',
      open: true,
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

  // Value of 1 unit of each currency in USD
  const usdPerUnit = useMemo(() => {
    const findPrice = (sym: string, fallback: number) =>
      assets.find((a) => a.symbol === sym)?.price ?? fallback;

    const usdIdr = findPrice('USDIDR', 16250);
    const eurUsd = findPrice('EURUSD', 1.08);
    const gbpUsd = findPrice('GBPUSD', 1.27);
    const usdJpy = findPrice('USDJPY', 153);
    const btcUsd = findPrice('BTCUSDT', 95000);
    const ethUsd = findPrice('ETHUSDT', 3200);

    const map: Record<CurrencyCode, number> = {
      USD: 1,
      IDR: 1 / usdIdr,
      EUR: eurUsd,
      GBP: gbpUsd,
      JPY: 1 / usdJpy,
      BTC: btcUsd,
      ETH: ethUsd,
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

  const matrixCodes: CurrencyCode[] = ['USD', 'IDR', 'EUR', 'GBP', 'JPY', 'BTC'];

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Live FX & Crypto Converter */}
        <section className="terminal-panel flex flex-col justify-between rounded-2xl p-4 sm:p-5 lg:col-span-7">
          <div>
            <div className="flex items-center gap-2 border-b border-slate-400/10 pb-3">
              <Repeat className="h-4 w-4 text-sky-400" />
              <div>
                <h2 className="text-sm font-semibold text-slate-100">
                  Live FX &amp; Crypto Currency Converter
                </h2>
                <p className="text-[11px] text-slate-500">
                  Calculated directly from live USD/IDR, major FX, and Binance spot rates
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
              <label className="flex flex-col gap-1 sm:col-span-4">
                <span className="text-[11px] font-medium text-slate-400">Amount</span>
                <input
                  type="number"
                  step="any"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="terminal-input rounded-xl px-3 py-2.5 font-mono text-sm tabular-nums"
                />
              </label>

              <label className="flex flex-col gap-1 sm:col-span-3">
                <span className="text-[11px] font-medium text-slate-400">From</span>
                <select
                  value={fromCode}
                  onChange={(e) => setFromCode(e.target.value as CurrencyCode)}
                  className="terminal-input rounded-xl px-3 py-2.5 font-mono text-sm"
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
                  aria-label="Swap currencies"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-400/15 bg-[#0B0E14] text-slate-300 transition hover:border-sky-400/35 hover:text-sky-300"
                >
                  <ArrowLeftRight className="h-4 w-4" />
                </button>
              </div>

              <label className="flex flex-col gap-1 sm:col-span-3">
                <span className="text-[11px] font-medium text-slate-400">To</span>
                <select
                  value={toCode}
                  onChange={(e) => setToCode(e.target.value as CurrencyCode)}
                  className="terminal-input rounded-xl px-3 py-2.5 font-mono text-sm"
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
              { label: '1 BTC → IDR', a: '1', f: 'BTC' as CurrencyCode, t: 'IDR' as CurrencyCode },
              { label: '10M IDR → USD', a: '10000000', f: 'IDR' as CurrencyCode, t: 'USD' as CurrencyCode },
              { label: '1 ETH → USD', a: '1', f: 'ETH' as CurrencyCode, t: 'USD' as CurrencyCode },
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

        {/* Global Exchange Schedule (WIB) */}
        <section className="terminal-panel flex flex-col gap-3 rounded-2xl p-4 sm:p-5 lg:col-span-5">
          <div className="flex items-center justify-between border-b border-slate-400/10 pb-3">
            <div className="flex items-center gap-2">
              <Globe2 className="h-4 w-4 text-emerald-400" />
              <div>
                <h2 className="text-sm font-semibold text-slate-100">
                  Global Exchange Hours (WIB)
                </h2>
                <p className="text-[11px] text-slate-500">Live session status in UTC+7</p>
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
                  {item.open ? 'OPEN' : 'CLOSED'}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Live Cross-Rate Matrix */}
      <section className="terminal-panel rounded-2xl p-4 sm:p-5">
        <div className="border-b border-slate-400/10 pb-3">
          <h3 className="text-sm font-semibold text-slate-100">
            Live Multi-Currency Cross-Rate Matrix
          </h3>
          <p className="text-[11px] text-slate-500">
            Row shows 1 unit of base currency expressed in each column currency
          </p>
        </div>

        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-right font-mono text-xs tabular-nums">
            <thead>
              <tr className="border-b border-slate-400/10 text-[10px] uppercase tracking-wider text-slate-500">
                <th className="py-2.5 pl-2 text-left">1 Base =</th>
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
