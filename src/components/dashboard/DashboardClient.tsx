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
    <div className="flex min-h-screen flex-col bg-[#F6F1E7] text-[#171614]">
      {/* Editorial Broadsheet Masthead */}
      <header className="bg-[#F6F1E7]">
        {/* Top Utility Strip */}
        <div className="border-b border-[#D6CEC0]">
          <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-2 px-4 py-2 text-[11px] text-[#6F695F] sm:px-6">
            <div className="flex items-center gap-2">
              <span className="font-medium text-[#3F3B35]">{todayLabel}</span>
              {lastUpdatedLabel && (
                <>
                  <span>·</span>
                  <span className="font-mono">Pembaruan {lastUpdatedLabel}</span>
                </>
              )}
            </div>

            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setGlossaryOpen(true)}
                className="inline-flex items-center gap-1.5 font-medium text-[#171614] underline-offset-4 transition hover:text-[#8B2635] hover:underline"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Kamus Istilah Pasar</span>
              </button>

              <button
                type="button"
                onClick={() => void refreshAll(true)}
                disabled={refreshing}
                className="inline-flex items-center gap-1.5 font-medium text-[#3F3B35] transition hover:text-[#171614] disabled:opacity-50"
              >
                <RefreshCw className={`h-3 w-3 ${refreshing ? 'animate-spin text-[#8B2635]' : ''}`} />
                <span>Perbarui</span>
              </button>
            </div>
          </div>
        </div>

        {/* Masthead Title */}
        <div className="mx-auto max-w-[1320px] px-4 py-5 text-center sm:px-6 sm:py-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#8B2635]">
            Saham Indonesia (IDX) · Pasar Global · Valuta Asing
          </p>
          <h1 className="mt-1 font-serif text-3xl font-bold tracking-tight text-[#171614] sm:text-4xl">
            RYUWI Market Brief
          </h1>
          <p className="mt-1 text-xs text-[#6F695F]">
            Berita pasar terupdate dan analisis sederhana yang mudah dipahami pembaca Indonesia
          </p>
        </div>

        {/* Section Navigation Bar (Sticky) */}
        <div className="sticky top-0 z-30 border-y-2 border-t border-b-[#171614] border-t-[#D6CEC0] bg-[#F6F1E7]/95 backdrop-blur-xs">
          <nav
            aria-label="Navigasi utama"
            className="mx-auto flex max-w-[1320px] items-center justify-start gap-6 overflow-x-auto px-4 sm:justify-center sm:px-6"
          >
            {NAV_TABS.map((tab) => {
              const isActive = activeView === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveView(tab.id)}
                  className={`shrink-0 border-b-2 py-3 text-xs font-semibold uppercase tracking-[0.08em] transition ${
                    isActive
                      ? 'border-[#8B2635] text-[#8B2635]'
                      : 'border-transparent text-[#4A463F] hover:text-[#171614]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Broadsheet Container */}
      <main className="mx-auto flex w-full max-w-[1320px] flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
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
          <div className="flex flex-col gap-8">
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

      {/* Editorial Colophon Footer */}
      <footer className="mt-8 border-t-2 border-[#171614] bg-[#EDE6D8]/60">
        <div className="mx-auto flex max-w-[1320px] flex-col items-center justify-between gap-2 px-4 py-5 text-center text-[11px] text-[#6F695F] sm:flex-row sm:px-6 sm:text-left">
          <p>
            Seluruh berita, data harga, dan simulasi disediakan untuk tujuan informasi dan edukasi
            publik. Bukan nasihat keuangan atau ajakan transaksi.
          </p>
          <p className="font-serif text-xs font-semibold text-[#171614]">
            RYUWI Market Brief · Disusun oleh Rasya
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
