'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  Database,
  Globe2,
  LayoutDashboard,
  RefreshCw,
  Wifi,
  WifiOff,
} from 'lucide-react';
import type { Candle, MarketAsset, MarketSentiment, Timeframe } from '@/lib/types';
import { MacroBenchmarksBar } from './MacroBenchmarksBar';
import { SectorOverviewCards } from './SectorOverviewCards';
import { MarketDataTable } from './MarketDataTable';
import { AssetAnalyticsView } from './AssetAnalyticsView';
import { CrossRatesView } from './CrossRatesView';

interface DashboardClientProps {
  initialAssets: MarketAsset[];
  initialSentiment: MarketSentiment;
  initialCandles: Candle[];
  initialCandleSource: string;
}

type DashboardView = 'overview' | 'analytics' | 'rates';

const FAVORITES_KEY = 'ryuwi_data_favorites_v1';

const NAV_TABS: Array<{ id: DashboardView; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'overview', label: 'Ringkasan Pasar', icon: LayoutDashboard },
  { id: 'analytics', label: 'Riwayat & Statistik', icon: BarChart3 },
  { id: 'rates', label: 'Kurs & Jadwal Bursa', icon: Globe2 },
];

function formatWibClock(date: Date): string {
  return (
    date.toLocaleTimeString('en-GB', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }) + ' WIB'
  );
}

export function DashboardClient({
  initialAssets,
  initialSentiment,
  initialCandles,
  initialCandleSource,
}: DashboardClientProps) {
  const [activeView, setActiveView] = useState<DashboardView>('overview');
  const [assets, setAssets] = useState<MarketAsset[]>(initialAssets);
  const [selectedSymbol, setSelectedSymbol] = useState<string>('BTCUSDT');
  const [timeframe, setTimeframe] = useState<Timeframe>('1h');
  const [candles, setCandles] = useState<Candle[]>(initialCandles);
  const [candleSource, setCandleSource] = useState<string>(initialCandleSource);
  const [chartLoading, setChartLoading] = useState(false);

  const [favorites, setFavorites] = useState<string[]>([
    'IHSG',
    'XAUUSD',
    'BTCUSDT',
    'BBCA.JK',
    'USDIDR',
  ]);
  const [wsConnected, setWsConnected] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdatedLabel, setLastUpdatedLabel] = useState<string>('Live');
  const [tickFlash, setTickFlash] = useState<Record<string, 'up' | 'down'>>({});

  const selectedSymbolRef = useRef(selectedSymbol);
  selectedSymbolRef.current = selectedSymbol;

  useEffect(() => {
    setLastUpdatedLabel(formatWibClock(new Date()));
    try {
      const savedFavs = window.localStorage.getItem(FAVORITES_KEY);
      if (savedFavs) {
        const parsed = JSON.parse(savedFavs);
        if (Array.isArray(parsed)) setFavorites(parsed);
      }
    } catch {
      // Ignore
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

  // Live Binance WebSocket for Crypto spot prices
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
                dataSource: 'Binance Spot',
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

          setLastUpdatedLabel(formatWibClock(new Date()));
        } catch {
          // Ignore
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
  }, [initialAssets]);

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
          return fresh;
        });
      });
      setLastUpdatedLabel(formatWibClock(new Date()));
    } catch {
      // Keep current state
    } finally {
      setRefreshing(false);
    }
  }, [wsConnected]);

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

  const handleInspectAsset = (symbol: string) => {
    setSelectedSymbol(symbol);
    setActiveView('analytics');
    void fetchCandlesFor(symbol, timeframe);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSelectAssetInAnalytics = (symbol: string) => {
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

  if (!activeAsset) return null;

  return (
    <div className="flex min-h-screen flex-col bg-[#0F141C] text-[#E6ECF5]">
      {/* Clean Financial Data Portal Header */}
      <header className="sticky top-0 z-30 border-b border-slate-400/10 bg-[#0F141C]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-sky-400/30 bg-sky-400/10 text-sky-300">
              <Database className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-semibold tracking-tight text-slate-100 sm:text-base">
                  RYUWI Market Data
                </h1>
                <span className="hidden rounded-md border border-slate-400/15 bg-slate-800/70 px-1.5 py-0.5 font-mono text-[10px] text-slate-300 sm:inline">
                  DATA HUB
                </span>
              </div>
              <p className="hidden text-[11px] text-slate-400 sm:block">
                Pusat Data Makro, Saham IDX &amp; US, Crypto, dan Kurs Forex
              </p>
            </div>
          </div>

          <nav
            aria-label="Navigasi dashboard"
            className="order-3 flex w-full items-center gap-1 rounded-xl border border-slate-400/10 bg-[#151C28] p-1 sm:order-2 sm:w-auto"
          >
            {NAV_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeView === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveView(tab.id)}
                  className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition sm:flex-initial ${
                    isActive
                      ? 'bg-sky-400/15 text-sky-200 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="order-2 flex items-center gap-2 sm:order-3">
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
                  <span className="hidden md:inline">LIVE DATA</span>
                </>
              ) : (
                <>
                  <WifiOff className="h-3 w-3" />
                  <span className="hidden md:inline">AUTO SYNC</span>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => void refreshOverview()}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-400/15 bg-[#151C28] px-2.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-slate-400/30 hover:text-slate-100 disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin text-sky-400' : ''}`} />
              <span className="hidden sm:inline">Perbarui</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto flex w-full max-w-[1400px] flex-1 flex-col gap-5 p-4 sm:p-6">
        {activeView === 'overview' && (
          <>
            <MacroBenchmarksBar
              assets={assets}
              sentiment={initialSentiment}
              onSelectAsset={handleInspectAsset}
            />
            <SectorOverviewCards
              assets={assets}
              wsConnected={wsConnected}
              lastUpdatedLabel={lastUpdatedLabel}
              onSelectAsset={handleInspectAsset}
            />
            <MarketDataTable
              assets={assets}
              selectedSymbol={activeAsset.symbol}
              favorites={favorites}
              tickFlash={tickFlash}
              onSelectAsset={handleInspectAsset}
              onToggleFavorite={toggleFavorite}
            />
          </>
        )}

        {activeView === 'analytics' && (
          <AssetAnalyticsView
            assets={assets}
            activeAsset={activeAsset}
            candles={candles}
            timeframe={timeframe}
            candleSource={candleSource}
            chartLoading={chartLoading}
            isStarred={favorites.includes(activeAsset.symbol)}
            onSelectAsset={handleSelectAssetInAnalytics}
            onTimeframeChange={handleTimeframeChange}
            onToggleFavorite={toggleFavorite}
          />
        )}

        {activeView === 'rates' && <CrossRatesView assets={assets} />}
      </main>

      <footer className="border-t border-slate-400/10 bg-[#0F141C]">
        <div className="mx-auto flex max-w-[1400px] flex-col items-center justify-between gap-2 px-4 py-4 text-center text-[11px] text-slate-500 sm:flex-row sm:px-6 sm:text-left">
          <p>
            Seluruh data pasar &amp; statistik disediakan untuk tujuan informasi dan referensi.
            Bukan merupakan nasihat keuangan atau ajakan transaksi.
          </p>
          <p className="font-mono text-slate-400">RYUWI Market Data · Crafted by Rasya</p>
        </div>
      </footer>
    </div>
  );
}
