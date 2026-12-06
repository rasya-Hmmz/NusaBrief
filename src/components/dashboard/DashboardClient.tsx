'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { BookOpen, RefreshCw } from 'lucide-react';
import type { Candle, MarketAsset, NewsArticle, Timeframe } from '@/lib/types';
import { BenchmarkStrip } from './BenchmarkStrip';
import { NewsBriefingHub } from './NewsBriefingHub';
import { NewsReaderDrawer } from './NewsReaderDrawer';
import { GlossaryDrawer } from './GlossaryDrawer';
import { MarketDataTable } from './MarketDataTable';
import { AssetAnalyticsView } from './AssetAnalyticsView';
import { AssetCompareCard } from './AssetCompareCard';
import { CrossRatesView } from './CrossRatesView';
import { SimulatorView } from './SimulatorView';

interface DashboardClientProps {
  initialAssets: MarketAsset[];
  initialArticles: NewsArticle[];
  initialSources: string[];
  initialCandles: Candle[];
  initialCandleSource: string;
}

type DashboardView = 'news' | 'markets' | 'simulator' | 'rates';

const FAVORITES_KEY = 'ryuwi_data_favorites_v2';
const BOOKMARKS_KEY = 'ryuwi_news_bookmarks_v1';

const NAV_TABS: Array<{ id: DashboardView; label: string }> = [
  { id: 'news', label: 'Berita & Briefing' },
  { id: 'markets', label: 'Saham & Forex' },
  { id: 'simulator', label: 'Simulasi Pemula' },
  { id: 'rates', label: 'Kurs & Jadwal Bursa' },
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

function formatEditorialDate(date: Date): string {
  return date.toLocaleDateString('id-ID', {
    timeZone: 'Asia/Jakarta',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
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
  const [lastUpdatedLabel, setLastUpdatedLabel] = useState<string>('');
  const [todayLabel, setTodayLabel] = useState<string>('Edisi Pasar Hari Ini');

  useEffect(() => {
    const now = new Date();
    setLastUpdatedLabel(formatWibClock(now));
    setTodayLabel(formatEditorialDate(now));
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
    <div className="flex min-h-screen flex-col bg-[#F5F3EE] text-[#141311]">
      {/* High-Contrast Charcoal Editorial Masthead */}
      <header className="sticky top-0 z-30 bg-[#141311] text-[#F5F3EE] shadow-md">
        <div className="border-b border-white/10">
          <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
            {/* Brand */}
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#9B1C31] font-serif text-lg font-bold text-[#FAF8F4]">
                R
              </div>
              <div>
                <div className="flex items-center gap-2.5">
                  <h1 className="font-serif text-xl font-bold tracking-tight text-[#FAF8F4] sm:text-2xl">
                    RYUWI Market Brief
                  </h1>
                  <span className="hidden items-center gap-1.5 rounded-full bg-white/10 px-2 py-0.5 font-mono text-[10px] text-[#D8D3C8] sm:inline-flex">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    LIVE
                  </span>
                </div>
                <p className="hidden text-[11px] text-[#A8A297] sm:block">
                  {todayLabel}
                  {lastUpdatedLabel ? ` · Pembaruan ${lastUpdatedLabel}` : ''}
                </p>
              </div>
            </div>

            {/* Right Controls */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setGlossaryOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-[#F5F3EE] transition hover:bg-white/[0.12]"
              >
                <BookOpen className="h-3.5 w-3.5 text-[#E5A3AD]" />
                <span>Kamus Pasar</span>
              </button>

              <button
                type="button"
                onClick={() => void refreshAll(true)}
                disabled={refreshing}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#FAF8F4] px-3 py-1.5 text-xs font-semibold text-[#141311] transition hover:bg-[#EAE5DC] disabled:opacity-60"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin text-[#9B1C31]' : ''}`} />
                <span className="hidden sm:inline">Perbarui</span>
              </button>
            </div>
          </div>
        </div>

        {/* Navigation Strip */}
        <div className="border-b border-white/10 bg-[#1A1916]">
          <nav
            aria-label="Navigasi utama"
            className="mx-auto flex max-w-[1320px] items-center gap-1 overflow-x-auto px-4 sm:px-6"
          >
            {NAV_TABS.map((tab) => {
              const isActive = activeView === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveView(tab.id)}
                  className={`relative shrink-0 px-3.5 py-2.5 text-xs font-semibold tracking-wide transition ${
                    isActive ? 'text-[#FAF8F4]' : 'text-[#A8A297] hover:text-[#FAF8F4]'
                  }`}
                >
                  {tab.label}
                  {isActive && (
                    <span className="absolute inset-x-2 bottom-0 h-[2.5px] rounded-t-full bg-[#C93B52]" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Dark Live Sparkline Ticker Bar */}
      {(activeView === 'news' || activeView === 'markets') && (
        <BenchmarkStrip assets={assets} onSelectAsset={handleInspectAsset} />
      )}

      {/* Main Ivory Reading Canvas */}
      <main className="mx-auto flex w-full max-w-[1320px] flex-1 flex-col gap-7 px-4 py-6 sm:px-6 sm:py-8">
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
          <div className="flex flex-col gap-7">
            <AssetAnalyticsView
              assets={assets}
              activeAsset={activeAsset}
              articles={articles}
              candles={candles}
              timeframe={timeframe}
              candleSource={candleSource}
              chartLoading={chartLoading}
              isStarred={favorites.includes(activeAsset.symbol)}
              onSelectAsset={handleSelectAssetInAnalytics}
              onTimeframeChange={handleTimeframeChange}
              onToggleFavorite={toggleFavorite}
              onOpenArticle={setReadingArticle}
            />
            <AssetCompareCard assets={assets} onInspectAsset={handleInspectAsset} />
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

      {/* Editorial Footer */}
      <footer className="mt-10 border-t border-[#E5E0D6] bg-[#FFFFFF]">
        <div className="mx-auto flex max-w-[1320px] flex-col items-center justify-between gap-2 px-4 py-5 text-center text-xs text-[#6E6960] sm:flex-row sm:px-6 sm:text-left">
          <p>
            Seluruh berita, data harga, dan simulasi disajikan untuk informasi dan edukasi publik.
            Bukan nasihat keuangan atau ajakan transaksi.
          </p>
          <p className="font-serif text-sm font-bold text-[#141311]">
            RYUWI Market Brief · Crafted by Rasya
          </p>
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
