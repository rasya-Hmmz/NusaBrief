'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  BellRing,
  Coins,
  DollarSign,
  RefreshCw,
  Star,
  TrendingUp,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import type { Candle, MarketAsset, PriceAlert, Timeframe } from '@/lib/types';
import {
  computeTechnicalSummary,
  formatAssetPrice,
  formatCompactNumber,
} from '@/lib/trading-math';
import { MarketChart } from './MarketChart';
import { TechnicalDataMatrix } from './TechnicalDataMatrix';
import { OrderBookPanel } from './OrderBookPanel';
import { TraderToolsPanel } from './TraderToolsPanel';
import { MarketScreenerTable } from './MarketScreenerTable';

interface TerminalClientProps {
  initialAssets: MarketAsset[];
  initialCandles: Candle[];
  initialCandleSource: string;
}

const FAVORITES_KEY = 'ryuwi_terminal_favorites_v1';
const ALERTS_KEY = 'ryuwi_terminal_alerts_v1';

export function TerminalClient({
  initialAssets,
  initialCandles,
  initialCandleSource,
}: TerminalClientProps) {
  const [assets, setAssets] = useState<MarketAsset[]>(initialAssets);
  const [selectedSymbol, setSelectedSymbol] = useState<string>(
    initialAssets[0]?.symbol ?? 'BTCUSDT'
  );
  const [timeframe, setTimeframe] = useState<Timeframe>('1h');
  const [candles, setCandles] = useState<Candle[]>(initialCandles);
  const [candleSource, setCandleSource] = useState<string>(initialCandleSource);
  const [chartLoading, setChartLoading] = useState(false);

  const [favorites, setFavorites] = useState<string[]>(['BTCUSDT', 'NVDA', 'BBCA.JK', 'USDIDR']);
  const [alerts, setAlerts] = useState<PriceAlert[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [wsConnected, setWsConnected] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [tickFlash, setTickFlash] = useState<Record<string, 'up' | 'down'>>({});

  const selectedSymbolRef = useRef(selectedSymbol);
  selectedSymbolRef.current = selectedSymbol;

  const alertsRef = useRef(alerts);
  alertsRef.current = alerts;

  // Hydrate favorites & alerts from localStorage
  useEffect(() => {
    try {
      const savedFavs = window.localStorage.getItem(FAVORITES_KEY);
      if (savedFavs) {
        const parsed = JSON.parse(savedFavs);
        if (Array.isArray(parsed)) setFavorites(parsed);
      }
      const savedAlerts = window.localStorage.getItem(ALERTS_KEY);
      if (savedAlerts) {
        const parsed = JSON.parse(savedAlerts);
        if (Array.isArray(parsed)) setAlerts(parsed);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const persistFavorites = (next: string[]) => {
    setFavorites(next);
    try {
      window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
  };

  const persistAlerts = useCallback((next: PriceAlert[]) => {
    setAlerts(next);
    try {
      window.localStorage.setItem(ALERTS_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
  }, []);

  const evaluateAlerts = useCallback(
    (symbol: string, livePrice: number) => {
      const currentAlerts = alertsRef.current;
      let changed = false;
      const triggeredMessages: string[] = [];

      const updated = currentAlerts.map((alert) => {
        if (alert.triggered || alert.symbol !== symbol) return alert;
        const hitAbove = alert.condition === 'above' && livePrice >= alert.targetPrice;
        const hitBelow = alert.condition === 'below' && livePrice <= alert.targetPrice;
        if (hitAbove || hitBelow) {
          changed = true;
          triggeredMessages.push(
            `${alert.displaySymbol} crossed ${alert.condition} ${alert.targetPrice.toLocaleString('en-US')}`
          );
          return { ...alert, triggered: true };
        }
        return alert;
      });

      if (changed) {
        persistAlerts(updated);
        if (triggeredMessages[0]) {
          setToastMessage(triggeredMessages[0]);
        }
      }
    },
    [persistAlerts]
  );

  // Live Binance WebSocket for Crypto pairs
  useEffect(() => {
    const streams = initialAssets
      .map((a) => a.binanceStream)
      .filter((s): s is string => Boolean(s))
      .map((s) => `${s}@miniTicker`)
      .join('/');

    if (!streams) return;

    let ws: WebSocket | null = null;
    let isDisposed = false;

    try {
      ws = new WebSocket(`wss://stream.binance.com:9443/stream?streams=${streams}`);

      ws.onopen = () => {
        if (!isDisposed) setWsConnected(true);
      };

      ws.onmessage = (event) => {
        if (isDisposed) return;
        try {
          const payload = JSON.parse(event.data as string);
          const data = payload?.data;
          if (!data || !data.s) return;

          const sym = String(data.s).toUpperCase();
          const closePrice = Number(data.c);
          const openPrice = Number(data.o);
          const highPrice = Number(data.h);
          const lowPrice = Number(data.l);
          const quoteVol = Number(data.q);

          if (!Number.isFinite(closePrice) || closePrice <= 0) return;

          const changePct =
            openPrice > 0 ? Number((((closePrice - openPrice) / openPrice) * 100).toFixed(2)) : 0;

          setAssets((prev) =>
            prev.map((item) => {
              if (item.symbol !== sym) return item;
              if (closePrice !== item.price) {
                const dir = closePrice > item.price ? 'up' : 'down';
                setTickFlash((f) => ({ ...f, [sym]: dir }));
                window.setTimeout(() => {
                  setTickFlash((f) => {
                    const copy = { ...f };
                    delete copy[sym];
                    return copy;
                  });
                }, 650);
              }
              return {
                ...item,
                price: closePrice,
                changePercent: changePct,
                high24h: Number.isFinite(highPrice) && highPrice > 0 ? highPrice : item.high24h,
                low24h: Number.isFinite(lowPrice) && lowPrice > 0 ? lowPrice : item.low24h,
                volume24h: Number.isFinite(quoteVol) && quoteVol > 0 ? quoteVol : item.volume24h,
                isLive: true,
                updatedAt: new Date().toISOString(),
              };
            })
          );

          if (selectedSymbolRef.current === sym) {
            setCandles((prev) => {
              if (prev.length === 0) return prev;
              const copy = [...prev];
              const last = { ...copy[copy.length - 1] };
              last.close = closePrice;
              if (closePrice > last.high) last.high = closePrice;
              if (closePrice < last.low) last.low = closePrice;
              copy[copy.length - 1] = last;
              return copy;
            });
          }

          evaluateAlerts(sym, closePrice);
        } catch {
          // Ignore malformed frame
        }
      };

      ws.onerror = () => {
        if (!isDisposed) setWsConnected(false);
      };

      ws.onclose = () => {
        if (!isDisposed) setWsConnected(false);
      };
    } catch {
      setWsConnected(false);
    }

    return () => {
      isDisposed = true;
      if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) {
        ws.close();
      }
    };
  }, [initialAssets, evaluateAlerts]);

  // Periodic REST refresh for Stocks, Forex & fallback sync
  const refreshOverview = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await fetch('/api/market/overview', { cache: 'no-store' });
      if (!res.ok) return;
      const json = (await res.json()) as { assets?: MarketAsset[] };
      if (!Array.isArray(json.assets)) return;

      setAssets((prev) => {
        const bySym = new Map(prev.map((a) => [a.symbol, a]));
        return json.assets!.map((fresh) => {
          const existing = bySym.get(fresh.symbol);
          if (wsConnected && fresh.category === 'crypto' && existing) {
            return existing;
          }
          evaluateAlerts(fresh.symbol, fresh.price);
          return fresh;
        });
      });
    } catch {
      // Keep current state
    } finally {
      setRefreshing(false);
    }
  }, [wsConnected, evaluateAlerts]);

  useEffect(() => {
    const id = window.setInterval(() => {
      void refreshOverview();
    }, 30_000);
    return () => window.clearInterval(id);
  }, [refreshOverview]);

  const fetchCandlesFor = useCallback(async (symbol: string, tf: Timeframe) => {
    setChartLoading(true);
    try {
      const res = await fetch(
        `/api/market/candles?symbol=${encodeURIComponent(symbol)}&interval=${encodeURIComponent(tf)}`,
        { cache: 'no-store' }
      );
      if (!res.ok) return;
      const data = (await res.json()) as { candles?: Candle[]; isLive?: boolean };
      if (Array.isArray(data.candles)) {
        setCandles(data.candles);
        setCandleSource(data.isLive ? 'live' : 'snapshot');
      }
    } catch {
      // Keep previous candles
    } finally {
      setChartLoading(false);
    }
  }, []);

  const handleSelectAsset = (symbol: string) => {
    if (symbol === selectedSymbol) return;
    setSelectedSymbol(symbol);
    void fetchCandlesFor(symbol, timeframe);
    if (typeof window !== 'undefined' && window.scrollY > 420) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleTimeframeChange = (tf: Timeframe) => {
    if (tf === timeframe) return;
    setTimeframe(tf);
    void fetchCandlesFor(selectedSymbol, tf);
  };

  const toggleFavorite = (symbol: string) => {
    if (favorites.includes(symbol)) {
      persistFavorites(favorites.filter((s) => s !== symbol));
    } else {
      persistFavorites([...favorites, symbol]);
    }
  };

  const activeAsset = useMemo(
    () => assets.find((a) => a.symbol === selectedSymbol) ?? assets[0],
    [assets, selectedSymbol]
  );

  const technicalSummary = useMemo(() => computeTechnicalSummary(candles), [candles]);

  const macroStats = useMemo(() => {
    const gainers = assets.filter((a) => a.changePercent > 0).length;
    const losers = assets.filter((a) => a.changePercent < 0).length;
    const cryptoAssets = assets.filter((a) => a.category === 'crypto');
    const avgCryptoPct =
      cryptoAssets.length > 0
        ? cryptoAssets.reduce((sum, a) => sum + a.changePercent, 0) / cryptoAssets.length
        : 0;
    const usdIdr = assets.find((a) => a.symbol === 'USDIDR');
    const topMover = [...assets].sort(
      (a, b) => Math.abs(b.changePercent) - Math.abs(a.changePercent)
    )[0];

    return {
      gainers,
      losers,
      bullRatio: assets.length > 0 ? Math.round((gainers / assets.length) * 100) : 50,
      avgCryptoPct,
      usdIdr,
      topMover,
    };
  }, [assets]);

  const handleAddAlert = (condition: 'above' | 'below', targetPrice: number) => {
    if (!activeAsset) return;
    const newAlert: PriceAlert = {
      id: `${activeAsset.symbol}-${Date.now()}`,
      symbol: activeAsset.symbol,
      displaySymbol: activeAsset.displaySymbol,
      condition,
      targetPrice,
      triggered: false,
      createdAt: new Date().toISOString(),
    };
    persistAlerts([newAlert, ...alerts]);
  };

  const handleRemoveAlert = (id: string) => {
    persistAlerts(alerts.filter((a) => a.id !== id));
  };

  const tickerStripAssets = useMemo(() => {
    const priority = ['BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'NVDA', 'BBCA.JK', 'USDIDR'];
    return priority
      .map((sym) => assets.find((a) => a.symbol === sym))
      .filter((a): a is MarketAsset => Boolean(a));
  }, [assets]);

  const dayRangeProgress = useMemo(() => {
    if (!activeAsset) return 50;
    const span = activeAsset.high24h - activeAsset.low24h;
    if (span <= 0) return 50;
    return Math.max(0, Math.min(100, ((activeAsset.price - activeAsset.low24h) / span) * 100));
  }, [activeAsset]);

  if (!activeAsset) return null;

  return (
    <div className="flex min-h-screen flex-col bg-[#0B0E14] text-[#E6ECF5]">
      {/* Alert Trigger Toast */}
      {toastMessage && (
        <div className="fixed right-4 top-4 z-50 flex max-w-sm items-center gap-3 rounded-xl border border-amber-400/35 bg-[#161D2D]/95 px-4 py-3 shadow-2xl backdrop-blur-md">
          <BellRing className="h-4 w-4 shrink-0 text-amber-400" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-amber-300">Price Alert Triggered</p>
            <p className="truncate font-mono text-xs text-slate-200">{toastMessage}</p>
          </div>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Dismiss notification"
            className="rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Top Navigation Header */}
      <header className="sticky top-0 z-30 border-b border-slate-400/10 bg-[#0B0E14]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/35 bg-emerald-500/10 font-mono text-sm font-bold text-emerald-300">
              R
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-semibold tracking-tight text-slate-100 sm:text-base">
                  RYUWI Terminal
                </h1>
                <span className="hidden rounded-md border border-sky-400/20 bg-sky-400/10 px-1.5 py-0.5 font-mono text-[10px] text-sky-300 sm:inline">
                  QUANT DATA
                </span>
              </div>
              <p className="hidden text-[11px] text-slate-500 sm:block">
                Actionable Multi-Asset Market Data · Crypto · US/IDX Stocks · Forex
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px] ${
                wsConnected
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                  : 'border-amber-400/30 bg-amber-400/10 text-amber-300'
              }`}
            >
              {wsConnected ? (
                <>
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  <Wifi className="h-3 w-3" />
                  <span className="hidden sm:inline">WS LIVE</span>
                </>
              ) : (
                <>
                  <WifiOff className="h-3 w-3" />
                  <span className="hidden sm:inline">REST SYNC</span>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => void refreshOverview()}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-400/15 bg-[#111622] px-2.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-slate-400/30 hover:text-slate-100 disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin text-sky-400' : ''}`} />
              <span className="hidden sm:inline">Sync</span>
            </button>
          </div>
        </div>

        {/* Compact Live Ticker Strip */}
        <div className="border-t border-slate-400/10 bg-[#0E121B]">
          <div className="mx-auto flex max-w-[1600px] items-center gap-2 overflow-x-auto px-4 py-1.5 sm:px-6">
            <span className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-slate-500">
              Pulse
            </span>
            {tickerStripAssets.map((item) => {
              const isUp = item.changePercent >= 0;
              const isSelected = item.symbol === activeAsset.symbol;
              return (
                <button
                  key={item.symbol}
                  type="button"
                  onClick={() => handleSelectAsset(item.symbol)}
                  className={`flex shrink-0 items-center gap-2 rounded-lg border px-2.5 py-1 font-mono text-xs tabular-nums transition ${
                    isSelected
                      ? 'border-sky-400/35 bg-sky-400/10 text-slate-100'
                      : 'border-transparent bg-transparent text-slate-300 hover:border-slate-400/15 hover:bg-[#111622]'
                  }`}
                >
                  <span className="font-semibold text-slate-200">{item.displaySymbol}</span>
                  <span className="text-slate-300">
                    {formatAssetPrice(item.price, item.category, item.quoteCurrency)}
                  </span>
                  <span className={isUp ? 'text-emerald-400' : 'text-rose-400'}>
                    {isUp ? '+' : ''}
                    {item.changePercent.toFixed(2)}%
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Data-First Content */}
      <main className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-4 p-4 sm:p-6">
        {/* ROW 1: Executive Multi-Asset Data Summary Strip */}
        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="terminal-panel rounded-2xl p-3.5">
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>Market Breadth (16 Assets)</span>
              <Activity className="h-3.5 w-3.5 text-sky-400" />
            </div>
            <div className="mt-1.5 flex items-baseline gap-2 font-mono tabular-nums">
              <span className="text-lg font-bold text-emerald-400">{macroStats.gainers} Up</span>
              <span className="text-xs text-slate-600">/</span>
              <span className="text-lg font-bold text-rose-400">{macroStats.losers} Down</span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-rose-500/35">
              <div
                className="h-full bg-emerald-400 transition-all"
                style={{ width: `${macroStats.bullRatio}%` }}
              />
            </div>
          </div>

          <div className="terminal-panel rounded-2xl p-3.5">
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>Crypto Basket Avg (24h)</span>
              <Coins className="h-3.5 w-3.5 text-amber-400" />
            </div>
            <div
              className={`mt-1.5 font-mono text-lg font-bold tabular-nums ${
                macroStats.avgCryptoPct >= 0 ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {macroStats.avgCryptoPct >= 0 ? '+' : ''}
              {macroStats.avgCryptoPct.toFixed(2)}%
            </div>
            <p className="mt-1 text-[11px] text-slate-500">
              Equal-weighted across 6 live pairs
            </p>
          </div>

          <button
            type="button"
            onClick={() => macroStats.usdIdr && handleSelectAsset(macroStats.usdIdr.symbol)}
            className="terminal-panel rounded-2xl p-3.5 text-left transition hover:border-sky-400/30"
          >
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>USD / IDR Spot Rate</span>
              <DollarSign className="h-3.5 w-3.5 text-emerald-400" />
            </div>
            <div className="mt-1.5 font-mono text-lg font-bold text-slate-100 tabular-nums">
              {macroStats.usdIdr
                ? formatAssetPrice(
                    macroStats.usdIdr.price,
                    macroStats.usdIdr.category,
                    macroStats.usdIdr.quoteCurrency
                  )
                : '—'}
            </div>
            <p className="mt-1 font-mono text-[11px] text-slate-500 tabular-nums">
              {macroStats.usdIdr
                ? `${macroStats.usdIdr.changePercent >= 0 ? '+' : ''}${macroStats.usdIdr.changePercent.toFixed(2)}% (24h)`
                : 'FX Benchmark'}
            </p>
          </button>

          <button
            type="button"
            onClick={() => macroStats.topMover && handleSelectAsset(macroStats.topMover.symbol)}
            className="terminal-panel rounded-2xl p-3.5 text-left transition hover:border-sky-400/30"
          >
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>Highest Volatility Mover</span>
              <TrendingUp className="h-3.5 w-3.5 text-sky-400" />
            </div>
            {macroStats.topMover ? (
              <>
                <div className="mt-1.5 flex items-baseline gap-2 font-mono tabular-nums">
                  <span className="text-lg font-bold text-slate-100">
                    {macroStats.topMover.displaySymbol}
                  </span>
                  <span
                    className={`text-sm font-semibold ${
                      macroStats.topMover.changePercent >= 0
                        ? 'text-emerald-400'
                        : 'text-rose-400'
                    }`}
                  >
                    {macroStats.topMover.changePercent >= 0 ? '+' : ''}
                    {macroStats.topMover.changePercent.toFixed(2)}%
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-500">
                  Click to inspect technical matrix
                </p>
              </>
            ) : (
              <div className="mt-1.5 font-mono text-lg font-bold text-slate-400">—</div>
            )}
          </button>
        </section>

        {/* ROW 2: Deep Quantitative Workspace (Left 8 cols) + Order Book & Risk Tools (Right 4 cols) */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* LEFT 8 COLS: Active Asset Header + Technical Indicator Matrix + Chart */}
          <div className="flex flex-col gap-4 lg:col-span-8">
            {/* Active Asset Header Card */}
            <section className="terminal-panel rounded-2xl p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-mono text-xl font-bold tracking-tight text-slate-100 sm:text-2xl">
                      {activeAsset.displaySymbol}
                    </h2>
                    <span className="rounded-md border border-slate-400/15 bg-[#0B0E14] px-2 py-0.5 font-mono text-[11px] uppercase text-slate-400">
                      {activeAsset.exchange}
                    </span>
                    <span className="rounded-md border border-sky-400/20 bg-sky-400/10 px-2 py-0.5 font-mono text-[10px] uppercase text-sky-300">
                      {activeAsset.category}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(activeAsset.symbol)}
                      aria-label="Star active asset"
                      className="rounded-lg border border-slate-400/15 bg-[#0B0E14] p-1 text-slate-400 transition hover:text-amber-400"
                    >
                      <Star
                        className={`h-3.5 w-3.5 ${
                          favorites.includes(activeAsset.symbol)
                            ? 'fill-amber-400 text-amber-400'
                            : ''
                        }`}
                      />
                    </button>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">{activeAsset.name}</p>
                </div>

                <div className="text-left sm:text-right">
                  <div className="font-mono text-2xl font-bold tracking-tight text-slate-50 tabular-nums sm:text-3xl">
                    {formatAssetPrice(
                      activeAsset.price,
                      activeAsset.category,
                      activeAsset.quoteCurrency
                    )}
                  </div>
                  <div className="mt-1 flex items-center gap-1.5 sm:justify-end">
                    <span
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-mono text-xs font-semibold tabular-nums ${
                        activeAsset.changePercent >= 0
                          ? 'bg-emerald-500/15 text-emerald-400'
                          : 'bg-rose-500/15 text-rose-400'
                      }`}
                    >
                      {activeAsset.changePercent >= 0 ? (
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      ) : (
                        <ArrowDownRight className="h-3.5 w-3.5" />
                      )}
                      {activeAsset.changePercent >= 0 ? '+' : ''}
                      {activeAsset.changePercent.toFixed(2)}%
                    </span>
                    <span className="font-mono text-[11px] text-slate-500">24h</span>
                  </div>
                </div>
              </div>

              {/* 24h KPI Strip */}
              <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-slate-400/10 pt-4 sm:grid-cols-4">
                <div className="rounded-xl bg-[#0B0E14]/80 px-3 py-2">
                  <p className="text-[11px] text-slate-500">24h High</p>
                  <p className="mt-0.5 font-mono text-xs font-semibold text-emerald-400 tabular-nums">
                    {formatAssetPrice(
                      activeAsset.high24h,
                      activeAsset.category,
                      activeAsset.quoteCurrency
                    )}
                  </p>
                </div>
                <div className="rounded-xl bg-[#0B0E14]/80 px-3 py-2">
                  <p className="text-[11px] text-slate-500">24h Low</p>
                  <p className="mt-0.5 font-mono text-xs font-semibold text-rose-400 tabular-nums">
                    {formatAssetPrice(
                      activeAsset.low24h,
                      activeAsset.category,
                      activeAsset.quoteCurrency
                    )}
                  </p>
                </div>
                <div className="rounded-xl bg-[#0B0E14]/80 px-3 py-2">
                  <p className="text-[11px] text-slate-500">24h Volume</p>
                  <p className="mt-0.5 font-mono text-xs font-semibold text-slate-200 tabular-nums">
                    {formatCompactNumber(activeAsset.volume24h)}
                  </p>
                </div>
                <div className="rounded-xl bg-[#0B0E14]/80 px-3 py-2">
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>Day Range</span>
                    <span className="font-mono text-[10px] text-slate-400">
                      {Math.round(dayRangeProgress)}%
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-sky-400 transition-all"
                      style={{ width: `${dayRangeProgress}%` }}
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* Quantitative Technical Matrix & Support/Resistance Levels */}
            <TechnicalDataMatrix
              asset={activeAsset}
              summary={technicalSummary}
              timeframe={timeframe}
            />

            {/* Interactive Market Chart */}
            <MarketChart
              asset={activeAsset}
              candles={candles}
              timeframe={timeframe}
              onTimeframeChange={handleTimeframeChange}
              loading={chartLoading}
              source={candleSource}
            />
          </div>

          {/* RIGHT 4 COLS: Live Order Book / Global Sessions + ATR Position Sizing & Alerts */}
          <div className="flex flex-col gap-4 lg:col-span-4">
            <OrderBookPanel asset={activeAsset} />
            <TraderToolsPanel
              asset={activeAsset}
              atr14={technicalSummary?.atr14}
              alerts={alerts}
              onAddAlert={handleAddAlert}
              onRemoveAlert={handleRemoveAlert}
            />
          </div>
        </div>

        {/* ROW 3: Full-Width Sortable Multi-Asset Screener Data Table */}
        <MarketScreenerTable
          assets={assets}
          selectedSymbol={activeAsset.symbol}
          favorites={favorites}
          tickFlash={tickFlash}
          onSelectAsset={handleSelectAsset}
          onToggleFavorite={toggleFavorite}
        />
      </main>

      {/* Clean Informational Footer */}
      <footer className="border-t border-slate-400/10 bg-[#0B0E14]">
        <div className="mx-auto flex max-w-[1600px] flex-col items-center justify-between gap-2 px-4 py-3.5 text-center text-[11px] text-slate-500 sm:flex-row sm:px-6 sm:text-left">
          <p>
            Market data &amp; technical indicators are provided for informational and educational
            purposes only. Not financial advice.
          </p>
          <p className="font-mono text-slate-400">RYUWI Terminal · Crafted by Rasya</p>
        </div>
      </footer>
    </div>
  );
}
