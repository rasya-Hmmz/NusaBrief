'use client';

import { useEffect, useState } from 'react';
import { BookOpen, Clock, Globe2, Loader2 } from 'lucide-react';
import type { MarketAsset } from '@/lib/types';
import type { OrderBookData } from '@/app/api/market/depth/route';
import { formatAssetPrice } from '@/lib/trading-math';

interface OrderBookPanelProps {
  asset: MarketAsset;
}

function getSessionStatus(now: Date) {
  const utcHour = now.getUTCHours() + now.getUTCMinutes() / 60;
  const day = now.getUTCDay(); // 0 = Sun, 6 = Sat
  const isWeekend = day === 0 || day === 6;

  return [
    {
      name: 'IDX (Jakarta)',
      hoursWib: '09:00 – 16:00 WIB',
      open: !isWeekend && utcHour >= 2 && utcHour < 9,
    },
    {
      name: 'London FX',
      hoursWib: '15:00 – 00:00 WIB',
      open: !isWeekend && utcHour >= 8 && utcHour < 17,
    },
    {
      name: 'New York (US)',
      hoursWib: '20:30 – 03:00 WIB',
      open: !isWeekend && (utcHour >= 13.5 && utcHour < 20),
    },
    {
      name: 'Crypto Spot',
      hoursWib: '24/7 Continuous',
      open: true,
    },
  ];
}

export function OrderBookPanel({ asset }: OrderBookPanelProps) {
  const [depth, setDepth] = useState<OrderBookData | null>(null);
  const [loading, setLoading] = useState(false);
  const [sessions, setSessions] = useState(() => getSessionStatus(new Date()));

  useEffect(() => {
    const id = window.setInterval(() => {
      setSessions(getSessionStatus(new Date()));
    }, 60_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (asset.category !== 'crypto') {
      setDepth(null);
      return;
    }

    let cancelled = false;
    const loadDepth = async (showSpinner: boolean) => {
      if (showSpinner) setLoading(true);
      try {
        const res = await fetch(
          `/api/market/depth?symbol=${encodeURIComponent(asset.symbol)}`,
          { cache: 'no-store' }
        );
        if (!res.ok) return;
        const json = (await res.json()) as OrderBookData;
        if (!cancelled) setDepth(json);
      } catch {
        // Keep last snapshot
      } finally {
        if (!cancelled && showSpinner) setLoading(false);
      }
    };

    void loadDepth(true);
    const id = window.setInterval(() => {
      void loadDepth(false);
    }, 5_000);

    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [asset.symbol, asset.category]);

  if (asset.category !== 'crypto') {
    return (
      <section className="terminal-panel flex flex-col gap-3 rounded-2xl p-4">
        <div className="flex items-center justify-between border-b border-slate-400/10 pb-2.5">
          <div className="flex items-center gap-2">
            <Globe2 className="h-4 w-4 text-sky-400" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Global Market Sessions (WIB)
            </h3>
          </div>
          <span className="font-mono text-[10px] text-slate-500">UTC+7</span>
        </div>

        <div className="flex flex-col gap-2">
          {sessions.map((s) => (
            <div
              key={s.name}
              className="flex items-center justify-between rounded-xl border border-slate-400/10 bg-[#0B0E14]/80 px-3 py-2"
            >
              <div>
                <p className="text-xs font-medium text-slate-200">{s.name}</p>
                <p className="font-mono text-[10px] text-slate-500">{s.hoursWib}</p>
              </div>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 font-mono text-[10px] font-medium ${
                  s.open
                    ? 'bg-emerald-500/15 text-emerald-400'
                    : 'bg-slate-800 text-slate-500'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    s.open ? 'bg-emerald-400' : 'bg-slate-600'
                  }`}
                />
                {s.open ? 'OPEN' : 'CLOSED'}
              </span>
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-slate-400/10 bg-[#0B0E14]/60 px-3 py-2 text-[11px] text-slate-400">
          <Clock className="mr-1.5 inline h-3.5 w-3.5 text-sky-400" />
          Peak Forex liquidity occurs during <strong className="text-slate-200">London–NY overlap</strong> (20:30 – 00:00 WIB).
        </div>
      </section>
    );
  }

  const maxBidTotal = depth?.bids[depth.bids.length - 1]?.total || 1;
  const maxAskTotal = depth?.asks[depth.asks.length - 1]?.total || 1;
  const buyPct = depth?.buyPressurePct ?? 50;
  const sellPct = Number((100 - buyPct).toFixed(1));

  return (
    <section className="terminal-panel flex flex-col gap-3 rounded-2xl p-4">
      <div className="flex items-center justify-between border-b border-slate-400/10 pb-2.5">
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-emerald-400" />
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Live Order Book ({asset.displaySymbol})
            </h3>
            <p className="text-[10px] text-slate-500">Top 6 liquidity levels · 5s sync</p>
          </div>
        </div>
        {depth?.isLive && (
          <span className="rounded-md bg-slate-800/80 px-2 py-0.5 font-mono text-[10px] text-slate-300 tabular-nums">
            Spread {depth.spreadBps} bps
          </span>
        )}
      </div>

      {/* Bid vs Ask Pressure Bar */}
      <div>
        <div className="mb-1 flex items-center justify-between font-mono text-[11px] tabular-nums">
          <span className="text-emerald-400">Bids {buyPct}%</span>
          <span className="text-slate-500">Liquidity Imbalance</span>
          <span className="text-rose-400">Asks {sellPct}%</span>
        </div>
        <div className="flex h-2 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className="bg-emerald-500/85 transition-all duration-300"
            style={{ width: `${buyPct}%` }}
          />
          <div className="flex-1 bg-rose-500/85" />
        </div>
      </div>

      {loading && !depth ? (
        <div className="flex items-center justify-center py-8 text-xs text-slate-400">
          <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin text-sky-400" />
          Loading live depth...
        </div>
      ) : depth && depth.bids.length > 0 ? (
        <div className="grid grid-cols-2 gap-2 font-mono text-[11px] tabular-nums">
          {/* Bids */}
          <div className="flex flex-col gap-1">
            <div className="flex justify-between px-1.5 text-[10px] text-slate-500">
              <span>Bid</span>
              <span>Qty</span>
            </div>
            {depth.bids.map((lvl, idx) => (
              <div
                key={`b-${idx}`}
                className="relative flex items-center justify-between overflow-hidden rounded px-1.5 py-1"
              >
                <div
                  className="pointer-events-none absolute inset-y-0 right-0 bg-emerald-500/12"
                  style={{ width: `${(lvl.total / maxBidTotal) * 100}%` }}
                />
                <span className="relative text-emerald-400">
                  {formatAssetPrice(lvl.price, asset.category, asset.quoteCurrency)}
                </span>
                <span className="relative text-slate-300">{lvl.qty.toFixed(3)}</span>
              </div>
            ))}
          </div>

          {/* Asks */}
          <div className="flex flex-col gap-1">
            <div className="flex justify-between px-1.5 text-[10px] text-slate-500">
              <span>Ask</span>
              <span>Qty</span>
            </div>
            {depth.asks.map((lvl, idx) => (
              <div
                key={`a-${idx}`}
                className="relative flex items-center justify-between overflow-hidden rounded px-1.5 py-1"
              >
                <div
                  className="pointer-events-none absolute inset-y-0 left-0 bg-rose-500/12"
                  style={{ width: `${(lvl.total / maxAskTotal) * 100}%` }}
                />
                <span className="relative text-rose-400">
                  {formatAssetPrice(lvl.price, asset.category, asset.quoteCurrency)}
                </span>
                <span className="relative text-slate-300">{lvl.qty.toFixed(3)}</span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-slate-400/15 py-5 text-center text-xs text-slate-500">
          Order book temporarily unavailable — spot prices remain active.
        </div>
      )}
    </section>
  );
}
