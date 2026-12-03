'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  BellRing,
  RefreshCw,
  Search,
  Star,
  TrendingDown,
  TrendingUp,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import type { AssetCategory, Candle, MarketAsset, PriceAlert, Timeframe } from '@/lib/types';
import { formatAssetPrice, formatCompactNumber } from '@/lib/trading-math';
import { MarketChart } from './MarketChart';
import { TraderToolsPanel } from './TraderToolsPanel';

interface TerminalClientProps {
  initialAssets: MarketAsset[];
  initialCandles: Candle[];
  initialCandleSource: string;
}

type FilterCategory = 'all' | AssetCategory | 'starred';

const FAVORITES_KEY = 'ryuwi_terminal_favorites_v1';
const ALERTS_KEY = 'ryuwi_terminal_alerts_v1';

const CATEGORY_TABS: Array<{ id: FilterCategory; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'crypto', label: 'Crypto' },
  { id: 'stocks', label: 'Stocks' },
  { id: 'forex', label: 'Forex' },
  { id: 'starred', label: '★' },
];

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

  const [categoryFilter, setCategoryFilter] = useState<FilterCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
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

          // Update latest candle live if user is viewing this crypto asset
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
          // Keep live WS crypto price if WS is connected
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

  // Fetch candles when selectedSymbol or timeframe changes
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

  const filteredAssets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return assets.filter((item) => {
      if (categoryFilter === 'starred' && !favorites.includes(item.symbol)) return false;
      if (
        categoryFilter !== 'all' &&
        categoryFilter !== 'starred' &&
        item.category !== categoryFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        item.displaySymbol.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.exchange.toLowerCase().includes(q)
      );
    });
  }, [assets, categoryFilter, favorites, searchQuery]);

  const marketBreadth = useMemo(() => {
    const gainers = assets.filter((a) => a.changePercent > 0).length;
    const losers = assets.filter((a) => a.changePercent < 0).length;
    const sorted = [...assets].sort((a, b) => b.changePercent - a.changePercent);
    return {
      gainers,
      losers,
      topGainer: sorted[0],
      topLoser: sorted[sorted.length - 1],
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
                <span className="hidden rounded-md border border-slate-400/15 bg-slate-800/60 px-1.5 py-0.5 font-mono text-[10px] text-slate-400 sm:inline">
                  MULTI-ASSET
                </span>
              </div>
              <p className="hidden text-[11px] text-slate-500 sm:block">
                Crypto · Global &amp; IDX Stocks · Forex
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Connection Status Pill */}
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

      {/* Main 3-Column Terminal Workspace */}
      <main className="mx-auto grid w-full max-w-[1600px] flex-1 grid-cols-1 gap-4 p-4 sm:p-6 lg:grid-cols-12">
        {/* LEFT COLUMN: Multi-Asset Watchlist */}
        <section className="terminal-panel flex flex-col rounded-2xl p-3.5 lg:col-span-3">
          <div className="flex items-center justify-between gap-2 pb-2.5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Market Watchlist
            </h2>
            <span className="font-mono text-[11px] text-slate-500">
              {filteredAssets.length} / {assets.length}
            </span>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search BTC, NVDA, BBCA, USD/IDR..."
              className="terminal-input w-full rounded-xl py-2 pl-8 pr-3 text-xs placeholder:text-slate-500"
            />
          </div>

          {/* Category Filter Pills */}
          <div className="mt-2.5 grid grid-cols-5 gap-1 rounded-xl bg-[#0B0E14] p-1">
            {CATEGORY_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategoryFilter(tab.id)}
                className={`rounded-lg py-1.5 text-[11px] font-medium transition ${
                  categoryFilter === tab.id
                    ? 'bg-[#161D2D] text-sky-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Watchlist Rows */}
          <div className="mt-3 flex max-h-[360px] flex-col gap-1 overflow-y-auto pr-0.5 lg:max-h-[560px]">
            {filteredAssets.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-400/15 px-3 py-8 text-center text-xs text-slate-500">
                No matching instruments found.
              </div>
            ) : (
              filteredAssets.map((item) => {
                const isSelected = item.symbol === activeAsset.symbol;
                const isUp = item.changePercent >= 0;
                const isStarred = favorites.includes(item.symbol);
                const flash = tickFlash[item.symbol];

                return (
                  <div
                    key={item.symbol}
                    onClick={() => handleSelectAsset(item.symbol)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleSelectAsset(item.symbol);
                      }
                    }}
                    className={`group flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-2.5 py-2 transition ${
                      isSelected
                        ? 'border-sky-400/35 bg-sky-400/[0.08]'
                        : 'border-transparent hover:border-slate-400/15 hover:bg-[#161D2D]/60'
                    } ${flash === 'up' ? 'tick-up' : flash === 'down' ? 'tick-down' : ''}`}
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <button
                        type="button"
                        aria-label={`Toggle favorite ${item.displaySymbol}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavorite(item.symbol);
                        }}
                        className="rounded p-0.5 text-slate-600 transition hover:text-amber-400"
                      >
                        <Star
                          className={`h-3.5 w-3.5 ${
                            isStarred ? 'fill-amber-400 text-amber-400' : ''
                          }`}
                        />
                      </button>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="truncate font-mono text-xs font-semibold text-slate-100">
                            {item.displaySymbol}
                          </span>
                          <span className="rounded bg-slate-800/90 px-1 py-0.5 font-mono text-[9px] uppercase text-slate-400">
                            {item.exchange}
                          </span>
                        </div>
                        <p className="truncate text-[11px] text-slate-500">{item.name}</p>
                      </div>
                    </div>

                    <div className="shrink-0 text-right font-mono tabular-nums">
                      <div className="text-xs font-semibold text-slate-100">
                        {formatAssetPrice(item.price, item.category, item.quoteCurrency)}
                      </div>
                      <div
                        className={`text-[11px] ${isUp ? 'text-emerald-400' : 'text-rose-400'}`}
                      >
                        {isUp ? '+' : ''}
                        {item.changePercent.toFixed(2)}%
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* CENTER COLUMN: Active Asset Header, Stats & Interactive Chart */}
        <div className="flex flex-col gap-4 lg:col-span-6">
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

          {/* Interactive Market Chart */}
          <MarketChart
            asset={activeAsset}
            candles={candles}
            timeframe={timeframe}
            onTimeframeChange={handleTimeframeChange}
            loading={chartLoading}
            source={candleSource}
          />

          {/* Market Breadth & Movers Bar */}
          <section className="terminal-panel grid grid-cols-1 gap-3 rounded-2xl p-4 sm:grid-cols-3">
            <div className="flex items-center gap-3 rounded-xl bg-[#0B0E14]/75 px-3.5 py-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-400/10 text-sky-400">
                <Activity className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[11px] text-slate-500">Watchlist Breadth</p>
                <p className="font-mono text-xs font-semibold tabular-nums">
                  <span className="text-emerald-400">{marketBreadth.gainers} Up</span>
                  <span className="mx-1.5 text-slate-600">/</span>
                  <span className="text-rose-400">{marketBreadth.losers} Down</span>
                </p>
              </div>
            </div>

            {marketBreadth.topGainer && (
              <button
                type="button"
                onClick={() => handleSelectAsset(marketBreadth.topGainer.symbol)}
                className="flex items-center gap-3 rounded-xl bg-[#0B0E14]/75 px-3.5 py-2.5 text-left transition hover:ring-1 hover:ring-emerald-500/30"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400">
                  <TrendingUp className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] text-slate-500">Top Gainer</p>
                  <p className="truncate font-mono text-xs font-semibold text-slate-100 tabular-nums">
                    {marketBreadth.topGainer.displaySymbol}{' '}
                    <span className="text-emerald-400">
                      +{marketBreadth.topGainer.changePercent.toFixed(2)}%
                    </span>
                  </p>
                </div>
              </button>
            )}

            {marketBreadth.topLoser && (
              <button
                type="button"
                onClick={() => handleSelectAsset(marketBreadth.topLoser.symbol)}
                className="flex items-center gap-3 rounded-xl bg-[#0B0E14]/75 px-3.5 py-2.5 text-left transition hover:ring-1 hover:ring-rose-500/30"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-500/10 text-rose-400">
                  <TrendingDown className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] text-slate-500">Top Loser</p>
                  <p className="truncate font-mono text-xs font-semibold text-slate-100 tabular-nums">
                    {marketBreadth.topLoser.displaySymbol}{' '}
                    <span className="text-rose-400">
                      {marketBreadth.topLoser.changePercent.toFixed(2)}%
                    </span>
                  </p>
                </div>
              </button>
            )}
          </section>
        </div>

        {/* RIGHT COLUMN: Trader Tools (Risk/Reward Calculator + Price Alerts) */}
        <div className="lg:col-span-3">
          <TraderToolsPanel
            asset={activeAsset}
            alerts={alerts}
            onAddAlert={handleAddAlert}
            onRemoveAlert={handleRemoveAlert}
          />
        </div>
      </main>

      {/* Clean Informational Footer */}
      <footer className="border-t border-slate-400/10 bg-[#0B0E14]">
        <div className="mx-auto flex max-w-[1600px] flex-col items-center justify-between gap-2 px-4 py-3.5 text-center text-[11px] text-slate-500 sm:flex-row sm:px-6 sm:text-left">
          <p>
            Market data is provided for informational and educational purposes only. Not financial
            advice.
          </p>
          <p className="font-mono text-slate-400">RYUWI Terminal · Crafted by Rasya</p>
        </div>
      </footer>
    </div>
  );
}
