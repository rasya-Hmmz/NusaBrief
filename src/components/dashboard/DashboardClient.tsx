'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Calculator,
  Globe2,
  Newspaper,
  RefreshCw,
} from 'lucide-react';
import type { Candle, MarketAsset, NewsArticle, Timeframe } from '@/lib/types';
import { BenchmarkStrip } from './BenchmarkStrip';
import { NewsBriefingHub } from './NewsBriefingHub';
import { NewsReaderDrawer } from './NewsReaderDrawer';
import { GlossaryDrawer } from './GlossaryDrawer';
import { MarketDataTable } from './MarketDataTable';
import { AssetAnalyticsView } from './AssetAnalyticsView';
import { CrossRatesView } from './CrossRatesView';
import { SimulatorView } from './SimulatorView';

interface DashboardClientProps {
  initialAssets: MarketAsset[];
  initialArticles: NewsArticle[];
  initialSources: string[];
  initialCandles: Candle[];
  initialCandleSource: string;
}

type DashboardView = 'news' | 'markets' | 'rates' | 'simulator';

const FAVORITES_KEY = 'ryuwi_data_favorites_v2';
const BOOKMARKS_KEY = 'ryuwi_news_bookmarks_v1';

const NAV_TABS: Array<{ id: DashboardView; label: string; icon: typeof Newspaper }> = [
  { id: 'news', label: 'Berita & Briefing', icon: Newspaper },
  { id: 'markets', label: 'Saham & Forex', icon: BarChart3 },
  { id: 'simulator', label: 'Simulasi Pemula', icon: Calculator },
  { id: 'rates', label: 'Kurs & Jadwal', icon: Globe2 },
];

function formatWibClock(date: Date): string {
  return (
    date.toLocaleTimeString('en-GB', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }) + ' WIB'
  );
}

export function DashboardClient({
  initialAssets,
  initialArticles,
  initialSources,
  initialCandles,
  initialCandleSource,
}: DashboardClientProps) {
  const [activeView, setActiveView] = useState<DashboardView>('news');
  const [assets, setAssets] = useState<MarketAsset[]>(initialAssets);
  const [articles, setArticles] = useState<NewsArticle[]>(initialArticles);
  const [sourcesActive, setSourcesActive] = useState<string[]>(initialSources);

  const [selectedSymbol, setSelectedSymbol] = useState<string>('IHSG');
  const [showChartPanel, setShowChartPanel] = useState<boolean>(true);
  const [timeframe, setTimeframe] = useState<Timeframe>('1d');
  const [candles, setCandles] = useState<Candle[]>(initialCandles);
  const [candleSource, setCandleSource] = useState<string>(initialCandleSource);
  const [chartLoading, setChartLoading] = useState(false);

  const [favorites, setFavorites] = useState<string[]>([
    'IHSG',
    'BBCA.JK',
    'BBRI.JK',
    'NVDA',
    'USDIDR',
  ]);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([]);
  const [readingArticle, setReadingArticle] = useState<NewsArticle | null>(null);
  const [glossaryOpen, setGlossaryOpen] = useState<boolean>(false);

  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdatedLabel, setLastUpdatedLabel] = useState<string>('Live');

  useEffect(() => {
    setLastUpdatedLabel(formatWibClock(new Date()));
    try {
      const savedFavs = window.localStorage.getItem(FAVORITES_KEY);
      if (savedFavs) {
        const parsed = JSON.parse(savedFavs);
        if (Array.isArray(parsed)) setFavorites(parsed);
      }
      const savedBm = window.localStorage.getItem(BOOKMARKS_KEY);
      if (savedBm) {
        const parsed = JSON.parse(savedBm);
        if (Array.isArray(parsed)) setBookmarkedIds(parsed);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleFavorite = (symbol: string) => {
    const next = favorites.includes(symbol)
      ? favorites.filter((s) => s !== symbol)
      : [...favorites, symbol];
    setFavorites(next);
    try {
      window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
  };

  const toggleBookmark = (id: string) => {
    const next = bookmarkedIds.includes(id)
      ? bookmarkedIds.filter((b) => b !== id)
      : [...bookmarkedIds, id];
    setBookmarkedIds(next);
    try {
      window.localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
  };

  const refreshAll = useCallback(async (forceNews = false) => {
    setRefreshing(true);
    try {
      const [marketRes, newsRes] = await Promise.all([
        fetch('/api/market/overview', { cache: 'no-store' }),
        fetch(forceNews ? '/api/news?refresh=1' : '/api/news', { cache: 'no-store' }),
      ]);

      if (marketRes.ok) {
        const mJson = (await marketRes.json()) as { assets?: MarketAsset[] };
        if (Array.isArray(mJson.assets) && mJson.assets.length > 0) {
          setAssets(mJson.assets);
        }
      }

      if (newsRes.ok) {
        const nJson = (await newsRes.json()) as {
          articles?: NewsArticle[];
          sourcesActive?: string[];
        };
        if (Array.isArray(nJson.articles) && nJson.articles.length > 0) {
          setArticles(nJson.articles);
        }
        if (Array.isArray(nJson.sourcesActive)) {
          setSourcesActive(nJson.sourcesActive);
        }
      }

      setLastUpdatedLabel(formatWibClock(new Date()));
    } catch {
      // Keep current state
    } finally {
      setRefreshing(false);
    }
  }, []);

  // Gentle auto-sync every 60 seconds
  useEffect(() => {
    const id = window.setInterval(() => {
      void refreshAll(false);
    }, 60_000);
    return () => window.clearInterval(id);
  }, [refreshAll]);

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
    setShowChartPanel(true);
    setActiveView('markets');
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

  const activeAsset = useMemo(
    () => assets.find((a) => a.symbol === selectedSymbol) ?? assets[0],
    [assets, selectedSymbol]
  );

  if (!activeAsset) return null;

  return (
    <div className="flex min-h-screen flex-col bg-[#0F141C] text-[#E6ECF5]">
      {/* Editorial Header */}
      <header className="sticky top-0 z-30 border-b border-slate-400/10 bg-[#0F141C]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-sky-400/30 bg-sky-400/10 text-sky-300">
              <Newspaper className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-semibold tracking-tight text-slate-100 sm:text-base">
                  RYUWI Market Brief
                </h1>
                <span className="hidden rounded-md border border-emerald-400/25 bg-emerald-400/10 px-1.5 py-0.5 font-mono text-[10px] text-emerald-300 sm:inline">
                  IDX · GLOBAL · FX
                </span>
              </div>
              <p className="hidden text-[11px] text-slate-400 sm:block">
                Berita &amp; Informasi Saham Indonesia, Global, dan Forex yang Mudah Dipahami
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
            <span className="hidden font-mono text-[11px] text-slate-500 lg:inline">
              Update {lastUpdatedLabel}
            </span>

            <button
              type="button"
              onClick={() => setGlossaryOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/25 bg-sky-400/10 px-2.5 py-1.5 text-xs font-medium text-sky-200 transition hover:bg-sky-400/20"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Kamus</span>
            </button>

            <button
              type="button"
              onClick={() => void refreshAll(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-400/15 bg-[#151C28] px-2.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-slate-400/30 hover:text-slate-100 disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin text-sky-400' : ''}`}
              />
              <span className="hidden sm:inline">Perbarui</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto flex w-full max-w-[1400px] flex-1 flex-col gap-5 p-4 sm:p-6">
        {(activeView === 'news' || activeView === 'markets') && (
          <BenchmarkStrip assets={assets} onSelectAsset={handleInspectAsset} />
        )}

        {activeView === 'news' && (
          <NewsBriefingHub
            assets={assets}
            articles={articles}
            sourcesActive={sourcesActive}
            bookmarkedIds={bookmarkedIds}
            onToggleBookmark={toggleBookmark}
            onOpenArticle={setReadingArticle}
            onInspectAsset={handleInspectAsset}
            onOpenGlossary={() => setGlossaryOpen(true)}
          />
        )}

        {activeView === 'markets' && (
          <div className="flex flex-col gap-5">
            {showChartPanel && (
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
            <MarketDataTable
              assets={assets}
              selectedSymbol={activeAsset.symbol}
              favorites={favorites}
              tickFlash={{}}
              onSelectAsset={handleInspectAsset}
              onToggleFavorite={toggleFavorite}
            />
          </div>
        )}

        {activeView === 'simulator' && <SimulatorView assets={assets} />}

        {activeView === 'rates' && <CrossRatesView assets={assets} />}
      </main>

      <footer className="border-t border-slate-400/10 bg-[#0F141C]">
        <div className="mx-auto flex max-w-[1400px] flex-col items-center justify-between gap-2 px-4 py-4 text-center text-[11px] text-slate-500 sm:flex-row sm:px-6 sm:text-left">
          <p>
            Seluruh berita &amp; data pasar disajikan untuk tujuan informasi dan edukasi. Bukan
            nasihat keuangan atau ajakan transaksi.
          </p>
          <p className="font-mono text-slate-400">RYUWI Market Brief · Crafted by Rasya</p>
        </div>
      </footer>

      {/* Slide-over Drawers */}
      <NewsReaderDrawer
        article={readingArticle}
        assets={assets}
        isBookmarked={readingArticle ? bookmarkedIds.includes(readingArticle.id) : false}
        onClose={() => setReadingArticle(null)}
        onToggleBookmark={toggleBookmark}
        onInspectAsset={handleInspectAsset}
      />

      <GlossaryDrawer open={glossaryOpen} onClose={() => setGlossaryOpen(false)} />
    </div>
  );
}
