'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUp, BookOpen, CheckCircle2, Moon, RefreshCw, Search, Sun, WifiOff } from 'lucide-react';
import type { Candle, MarketAsset, NewsArticle, Timeframe } from '@/lib/types';
import { BenchmarkStrip } from './BenchmarkStrip';
import { NewsBriefingHub } from './NewsBriefingHub';
import { NewsReaderDrawer } from './NewsReaderDrawer';
import { GlossaryDrawer } from './GlossaryDrawer';
import { CommandSearchModal } from './CommandSearchModal';
import { AboutSourcesModal } from './AboutSourcesModal';
import { MarketDataTable } from './MarketDataTable';
import { AssetAnalyticsView } from './AssetAnalyticsView';
import { AssetCompareCard } from './AssetCompareCard';
import { SectorPulseStrip } from './SectorPulseStrip';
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

const FAVORITES_KEY = 'nusabrief_favorites_v1';
const BOOKMARKS_KEY = 'nusabrief_bookmarks_v1';
const THEME_KEY = 'nusabrief_theme_v1';

const NAV_TABS: Array<{ id: DashboardView; label: string; shortLabel: string }> = [
  { id: 'news', label: 'Berita & Briefing', shortLabel: 'Briefing' },
  { id: 'markets', label: 'Saham & Forex', shortLabel: 'Pasar' },
  { id: 'simulator', label: 'Simulasi Pemula', shortLabel: 'Simulasi' },
  { id: 'rates', label: 'Kurs & Jadwal Bursa', shortLabel: 'Kurs' },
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
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [aboutOpen, setAboutOpen] = useState<boolean>(false);
  const [nightMode, setNightMode] = useState<boolean>(false);

  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdatedLabel, setLastUpdatedLabel] = useState<string>('');
  const [todayLabel, setTodayLabel] = useState<string>('Edisi Pasar Hari Ini');
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [toast, setToast] = useState<{ message: string; tone: 'ok' | 'warn' } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string, tone: 'ok' | 'warn' = 'ok') => {
    setToast({ message, tone });
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const syncUrl = useCallback((view: DashboardView, symbol: string) => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams();
    if (view !== 'news') params.set('tab', view);
    if (view === 'markets' && symbol !== 'IHSG') params.set('asset', symbol);
    const qs = params.toString();
    const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    if (`${window.location.pathname}${window.location.search}` !== nextUrl) {
      window.history.pushState({ view, symbol }, '', nextUrl);
    }
  }, []);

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
      const savedTheme = window.localStorage.getItem(THEME_KEY);
      if (savedTheme === 'night') setNightMode(true);
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Global keyboard shortcuts: Ctrl+K or "/" for Quick Search, Esc to close modals/drawers
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
        return;
      }

      if (e.key === 'Escape') {
        if (searchOpen) setSearchOpen(false);
        else if (readingArticle) setReadingArticle(null);
        else if (glossaryOpen) setGlossaryOpen(false);
        else if (aboutOpen) setAboutOpen(false);
        return;
      }

      if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const target = e.target as HTMLElement | null;
        const tag = target?.tagName?.toLowerCase();
        if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) {
          return;
        }
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [aboutOpen, glossaryOpen, readingArticle, searchOpen]);

  // Lock background scroll when any drawer or modal is open
  const anyOverlayOpen = Boolean(readingArticle) || glossaryOpen || searchOpen || aboutOpen;
  useEffect(() => {
    if (!anyOverlayOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [anyOverlayOpen]);

  // Honest offline/online connection notifications
  useEffect(() => {
    const onOffline = () => showToast('Koneksi terputus — menampilkan data terakhir', 'warn');
    const onOnline = () => showToast('Koneksi kembali aktif', 'ok');
    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
    return () => {
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('online', onOnline);
    };
  }, [showToast]);

  // Show floating scroll-to-top button after scrolling down
  useEffect(() => {
    const onScroll = () => {
      setShowScrollTop(window.scrollY > 420);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.classList.toggle('theme-night', nightMode);
    return () => {
      document.body.classList.remove('theme-night');
    };
  }, [nightMode]);

  const toggleNightMode = () => {
    const next = !nightMode;
    setNightMode(next);
    try {
      window.localStorage.setItem(THEME_KEY, next ? 'night' : 'day');
    } catch {
      // Ignore
    }
    showToast(next ? 'Mode Malam aktif' : 'Mode Siang aktif');
  };

  const toggleFavorite = (symbol: string) => {
    const exists = favorites.includes(symbol);
    const next = exists ? favorites.filter((s) => s !== symbol) : [...favorites, symbol];
    setFavorites(next);
    try {
      window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
    const label = assets.find((a) => a.symbol === symbol)?.displaySymbol ?? symbol;
    showToast(exists ? `${label} dihapus dari Favorit` : `${label} ditambahkan ke Favorit`);
  };

  const toggleBookmark = (id: string) => {
    const exists = bookmarkedIds.includes(id);
    const next = exists ? bookmarkedIds.filter((b) => b !== id) : [...bookmarkedIds, id];
    setBookmarkedIds(next);
    try {
      window.localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
    showToast(exists ? 'Headline dihapus dari Tersimpan' : 'Headline disimpan');
  };

  const refreshAll = useCallback(async (forceNews = false) => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      if (forceNews) {
        showToast('Koneksi offline — menampilkan data terakhir', 'warn');
      }
      return;
    }

    setRefreshing(true);
    try {
      const [marketRes, newsRes] = await Promise.all([
        fetch('/api/market/overview', { cache: 'no-store' }),
        fetch(forceNews ? '/api/news?refresh=1' : '/api/news', { cache: 'no-store' }),
      ]);

      let updatedAny = false;
      if (marketRes.ok) {
        const mJson = (await marketRes.json()) as { assets?: MarketAsset[] };
        if (Array.isArray(mJson.assets) && mJson.assets.length > 0) {
          setAssets(mJson.assets);
          updatedAny = true;
        }
      }

      if (newsRes.ok) {
        const nJson = (await newsRes.json()) as {
          articles?: NewsArticle[];
          sourcesActive?: string[];
        };
        if (Array.isArray(nJson.articles) && nJson.articles.length > 0) {
          setArticles(nJson.articles);
          updatedAny = true;
        }
        if (Array.isArray(nJson.sourcesActive)) {
          setSourcesActive(nJson.sourcesActive);
        }
      }

      if (updatedAny) {
        const updatedStamp = formatWibClock(new Date());
        setLastUpdatedLabel(updatedStamp);
        if (forceNews) {
          showToast(`Data & berita diperbarui · ${updatedStamp}`, 'ok');
        }
      } else if (forceNews) {
        showToast('Gagal memuat pembaruan — menampilkan data terakhir', 'warn');
      }
    } catch {
      if (forceNews) {
        showToast('Gagal terhubung — menampilkan data terakhir', 'warn');
      }
    } finally {
      setRefreshing(false);
    }
  }, [showToast]);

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

  // Sync initial URL query params (?tab=...&asset=...) and browser Back/Forward navigation
  useEffect(() => {
    const applyFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get('tab') as DashboardView | null;
      const validTab: DashboardView =
        tabParam && ['news', 'markets', 'simulator', 'rates'].includes(tabParam)
          ? tabParam
          : 'news';
      const assetParam = params.get('asset');
      const matchedAsset = assetParam
        ? assets.find(
            (a) =>
              a.symbol.toLowerCase() === assetParam.toLowerCase() ||
              a.displaySymbol.toLowerCase() === assetParam.toLowerCase()
          )
        : null;

      setActiveView(validTab);
      if (matchedAsset) {
        setSelectedSymbol(matchedAsset.symbol);
        if (matchedAsset.symbol !== 'IHSG') {
          void fetchCandlesFor(matchedAsset.symbol, timeframe);
        }
      }
    };

    applyFromUrl();
    window.addEventListener('popstate', applyFromUrl);
    return () => window.removeEventListener('popstate', applyFromUrl);
    // Run once on mount + listen to popstate
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleTabChange = (nextView: DashboardView) => {
    setActiveView(nextView);
    syncUrl(nextView, selectedSymbol);
    if (typeof window !== 'undefined' && window.scrollY > 120) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleInspectAsset = (symbol: string) => {
    setSelectedSymbol(symbol);
    setActiveView('markets');
    syncUrl('markets', symbol);
    void fetchCandlesFor(symbol, timeframe);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSelectAssetInAnalytics = (symbol: string) => {
    if (symbol === selectedSymbol) return;
    setSelectedSymbol(symbol);
    syncUrl('markets', symbol);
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
    <div
      className={`flex min-h-screen w-full flex-col overflow-x-clip bg-[#F5F3EE] text-[#141311] transition-colors duration-200 ${
        nightMode ? 'theme-night' : ''
      }`}
    >
      {/* Sleek Single-Row Charcoal Editorial Masthead */}
      <header className="no-print sticky top-0 z-30 border-b border-white/10 bg-[#141311] text-[#F5F3EE] shadow-sm">
        <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-4 px-4 py-3 sm:px-6">
          {/* Brand */}
          <div className="flex shrink-0 items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#9B1C31] font-serif text-base font-bold text-[#FAF8F4]">
              N
            </div>
            <div className="flex items-center gap-2">
              <h1 className="font-serif text-lg font-bold tracking-tight text-[#FAF8F4] sm:text-xl">
                NusaBrief
              </h1>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 font-mono text-[9px] font-semibold tracking-wider text-[#D8D3C8]">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                <span className="hidden lg:inline">
                  {assets.filter((a) => a.isLive).length}/{assets.length}{' '}
                </span>
                LIVE
              </span>
            </div>
          </div>

          {/* Center Navigation (Desktop) */}
          <nav
            aria-label="Navigasi utama"
            className="hidden items-center gap-1 md:flex"
          >
            {NAV_TABS.map((tab) => {
              const isActive = activeView === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleTabChange(tab.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    isActive
                      ? 'bg-white/12 text-[#FAF8F4]'
                      : 'text-[#A8A297] hover:bg-white/[0.05] hover:text-[#FAF8F4]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Pencarian cepat (Ctrl+K)"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] px-2.5 py-1.5 text-xs font-medium text-[#D8D3C8] transition hover:bg-white/[0.12] hover:text-white"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden lg:inline">Cari</span>
              <kbd className="hidden rounded bg-white/10 px-1 py-0.5 font-mono text-[9px] text-[#B6B0A4] xl:inline">
                Ctrl K
              </kbd>
            </button>

            <button
              type="button"
              onClick={toggleNightMode}
              aria-label={nightMode ? 'Ganti ke Mode Siang' : 'Ganti ke Mode Malam'}
              title={nightMode ? 'Mode Siang (Gading)' : 'Mode Malam (Arang)'}
              className="inline-flex items-center justify-center rounded-lg border border-white/15 bg-white/[0.06] p-1.5 text-[#D8D3C8] transition hover:bg-white/[0.12] hover:text-white"
            >
              {nightMode ? <Sun className="h-3.5 w-3.5 text-amber-300" /> : <Moon className="h-3.5 w-3.5" />}
            </button>

            <button
              type="button"
              onClick={() => setGlossaryOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] px-2.5 py-1.5 text-xs font-medium text-[#F5F3EE] transition hover:bg-white/[0.12]"
            >
              <BookOpen className="h-3.5 w-3.5 text-[#E5A3AD]" />
              <span className="hidden sm:inline">Kamus</span>
            </button>

            <button
              type="button"
              onClick={() => void refreshAll(true)}
              disabled={refreshing}
              aria-label="Perbarui data dan berita"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.08] px-2.5 py-1.5 text-xs font-medium text-[#FAF8F4] transition hover:bg-white/[0.16] disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin text-[#E5A3AD]' : ''}`} />
              <span className="hidden sm:inline">Perbarui</span>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Strip — 4 Equal Columns, Zero Clipping */}
        <div className="border-t border-white/10 bg-[#1A1916] md:hidden">
          <nav
            aria-label="Navigasi mobile"
            className="grid grid-cols-4 gap-1 px-2.5 py-1.5"
          >
            {NAV_TABS.map((tab) => {
              const isActive = activeView === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleTabChange(tab.id)}
                  className={`rounded-lg py-1.5 text-center text-[11px] font-semibold transition ${
                    isActive
                      ? 'bg-white/15 text-[#FAF8F4]'
                      : 'text-[#A8A297] hover:text-[#FAF8F4]'
                  }`}
                >
                  {tab.shortLabel}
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
      <main
        key={activeView}
        className="animate-view-enter mx-auto flex w-full max-w-[1320px] flex-1 flex-col gap-7 px-4 py-6 sm:px-6 sm:py-8"
      >
        {activeView === 'news' && (
          <NewsBriefingHub
            assets={assets}
            articles={articles}
            sourcesActive={sourcesActive}
            favorites={favorites}
            bookmarkedIds={bookmarkedIds}
            todayLabel={todayLabel}
            onToggleBookmark={toggleBookmark}
            onOpenArticle={setReadingArticle}
            onInspectAsset={handleInspectAsset}
            onOpenGlossary={() => setGlossaryOpen(true)}
          />
        )}

        {activeView === 'markets' && (
          <div className="flex flex-col gap-7">
            <SectorPulseStrip assets={assets} onSelectAsset={handleSelectAssetInAnalytics} />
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
      <footer className="no-print mt-10 border-t border-[#E5E0D6] bg-[#FFFFFF]">
        <div className="mx-auto flex max-w-[1320px] flex-col items-center justify-between gap-2 px-4 py-5 text-center text-xs text-[#6E6960] sm:flex-row sm:px-6 sm:text-left">
          <p>
            Seluruh berita, data harga, dan simulasi disajikan untuk informasi dan edukasi publik.
            Bukan nasihat keuangan atau ajakan transaksi.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            {lastUpdatedLabel && (
              <span className="font-mono text-[11px] text-[#6E6960]">
                Update {lastUpdatedLabel}
              </span>
            )}
            <button
              type="button"
              onClick={() => setAboutOpen(true)}
              className="font-semibold text-[#9B1C31] underline-offset-4 hover:underline"
            >
              Tentang &amp; Sumber Data
            </button>
            <p className="font-serif text-sm font-bold text-[#141311]">
              NusaBrief · Crafted by Rasya
            </p>
          </div>
        </div>
      </footer>

      {/* Floating Scroll-to-Top Button */}
      {showScrollTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Kembali ke atas"
          title="Kembali ke atas"
          className="no-print animate-toast-enter fixed bottom-5 right-5 z-30 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E5E0D6] bg-[#141311] text-[#FAF8F4] shadow-lg transition hover:bg-[#9B1C31]"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      )}

      {/* Non-Intrusive Feedback Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="no-print animate-toast-enter fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/15 bg-[#141311] px-4 py-2 text-xs font-medium text-[#FAF8F4] shadow-lg"
        >
          {toast.tone === 'warn' ? (
            <WifiOff className="h-3.5 w-3.5 shrink-0 text-amber-400" />
          ) : (
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
          )}
          <span className="whitespace-nowrap">{toast.message}</span>
        </div>
      )}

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

      <CommandSearchModal
        open={searchOpen}
        assets={assets}
        articles={articles}
        onClose={() => setSearchOpen(false)}
        onSelectAsset={handleInspectAsset}
        onOpenArticle={setReadingArticle}
        onOpenGlossary={() => setGlossaryOpen(true)}
      />

      <AboutSourcesModal
        open={aboutOpen}
        liveAssetCount={assets.filter((a) => a.isLive).length}
        totalAssetCount={assets.length}
        sourcesActiveCount={sourcesActive.length}
        lastUpdatedLabel={lastUpdatedLabel}
        onClose={() => setAboutOpen(false)}
      />
    </div>
  );
}
