'use client';

import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  Check,
  Compass,
  Copy,
  ExternalLink,
  Search,
  Star,
  X,
} from 'lucide-react';
import type { MarketAsset, NewsArticle, NewsCategory, NewsLanguage } from '@/lib/types';
import {
  buildDailyBriefing,
  buildShareableBriefingText,
  ECONOMIC_CALENDAR,
  explainNewsImpact,
  formatRelativeWib,
} from '@/lib/market-brief';
import { formatAssetPrice } from '@/lib/trading-math';

interface NewsBriefingHubProps {
  assets: MarketAsset[];
  articles: NewsArticle[];
  sourcesActive: string[];
  favorites: string[];
  bookmarkedIds: string[];
  todayLabel?: string;
  onToggleBookmark: (id: string) => void;
  onOpenArticle: (article: NewsArticle) => void;
  onInspectAsset: (symbol: string) => void;
  onOpenGlossary: () => void;
}

type CategoryFilter = 'all' | NewsCategory | 'saved';
type LanguageFilter = 'all' | NewsLanguage;
type SidebarTab = 'briefing' | 'calendar';

const CATEGORY_TABS: Array<{ id: CategoryFilter; label: string }> = [
  { id: 'all', label: 'Semua' },
  { id: 'idx', label: 'Saham IDX' },
  { id: 'global', label: 'Saham Global' },
  { id: 'forex', label: 'Forex & Rupiah' },
  { id: 'saved', label: 'Tersimpan' },
];

const CATEGORY_META: Record<NewsCategory, { label: string; pillCls: string }> = {
  idx: { label: 'Saham IDX', pillCls: 'bg-[#E6F4EA] text-[#14532D]' },
  global: { label: 'Saham Global', pillCls: 'bg-[#E8EFF8] text-[#1E3A5F]' },
  forex: { label: 'Forex', pillCls: 'bg-[#FBF1DF] text-[#7C3F00]' },
};

export function NewsBriefingHub({
  assets,
  articles,
  sourcesActive,
  favorites,
  bookmarkedIds,
  todayLabel,
  onToggleBookmark,
  onOpenArticle,
  onInspectAsset,
  onOpenGlossary,
}: NewsBriefingHubProps) {
  const hasIndonesianNews = useMemo(() => articles.some((a) => a.language === 'id'), [articles]);

  const [category, setCategory] = useState<CategoryFilter>('all');
  const [language, setLanguage] = useState<LanguageFilter>(hasIndonesianNews ? 'id' : 'all');
  const [query, setQuery] = useState('');
  const [sidebarTab, setSidebarTab] = useState<SidebarTab>('briefing');
  const [showGuide, setShowGuide] = useState(false);
  const [copiedBriefing, setCopiedBriefing] = useState(false);
  const [visibleCount, setVisibleCount] = useState(12);

  const briefing = useMemo(() => buildDailyBriefing(assets), [assets]);

  const assetByDisplay = useMemo(() => {
    const map = new Map<string, MarketAsset>();
    for (const a of assets) {
      map.set(a.displaySymbol.toUpperCase(), a);
      map.set(a.symbol.toUpperCase(), a);
    }
    return map;
  }, [assets]);

  const handleCategoryChange = (next: CategoryFilter) => {
    setCategory(next);
    setVisibleCount(12);
    if ((next === 'global' || next === 'forex') && language === 'id') {
      const hasIdInCat = articles.some((a) => a.category === next && a.language === 'id');
      if (!hasIdInCat) setLanguage('all');
    }
  };

  const filteredArticles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((item) => {
      if (category === 'saved' && !bookmarkedIds.includes(item.id)) return false;
      if (category !== 'all' && category !== 'saved' && item.category !== category) return false;
      if (language !== 'all' && item.language !== language) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.source.toLowerCase().includes(q) ||
        item.topic.toLowerCase().includes(q) ||
        item.relatedSymbols.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [articles, bookmarkedIds, category, language, query]);

  const handleCopyDailyBriefing = async () => {
    const text = buildShareableBriefingText(
      assets,
      filteredArticles.length > 0 ? filteredArticles : articles,
      todayLabel || 'Hari Ini'
    );
    try {
      await navigator.clipboard.writeText(text);
      setCopiedBriefing(true);
      window.setTimeout(() => setCopiedBriefing(false), 2200);
    } catch {
      // Clipboard unavailable
    }
  };

  const featured = filteredArticles[0] ?? null;
  const featuredImpact = useMemo(
    () => (featured ? explainNewsImpact(featured) : null),
    [featured]
  );
  const leadSubStories = featured && filteredArticles.length >= 4 ? filteredArticles.slice(1, 3) : [];
  const wireArticles = featured
    ? filteredArticles.slice(1 + leadSubStories.length)
    : [];
  const visibleWireArticles = wireArticles.slice(0, visibleCount);
  const remainingWireCount = Math.max(0, wireArticles.length - visibleWireArticles.length);

  const favoriteAssets = useMemo(
    () =>
      favorites
        .map((sym) => assets.find((a) => a.symbol === sym))
        .filter((a): a is MarketAsset => Boolean(a))
        .slice(0, 6),
    [assets, favorites]
  );

  const handleSymbolClick = (displaySym: string) => {
    const matched = assetByDisplay.get(displaySym.toUpperCase());
    if (matched) onInspectAsset(matched.symbol);
  };

  return (
    <div className="flex flex-col gap-7">
      {/* 1. Slim Editorial Dateline & Beginner Guide Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2DCD1] pb-3 text-xs">
        <div className="flex flex-wrap items-center gap-2.5">
          {todayLabel && <span className="font-semibold text-[#141311]">{todayLabel}</span>}
          <span className="text-[#C7C0B3]">·</span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
              briefing.moodTone === 'bull'
                ? 'bg-[#E6F4EA] text-[#14532D]'
                : briefing.moodTone === 'bear'
                  ? 'bg-[#FCEAEA] text-[#991B1B]'
                  : 'bg-[#FBF1DF] text-[#7C3F00]'
            }`}
          >
            Cuaca Pasar: {briefing.mood}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setShowGuide((v) => !v)}
          className="inline-flex items-center gap-1.5 font-semibold text-[#9B1C31] transition hover:underline"
        >
          <Compass className="h-3.5 w-3.5" />
          <span>
            {showGuide ? 'Tutup Panduan Pemula' : 'Baru di saham & forex? Panduan 3 Langkah'}
          </span>
        </button>
      </div>

      {/* Expandable 3-Step Beginner Guide */}
      {showGuide && (
        <section className="animate-guide-enter editorial-card -mt-2 rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#9B1C31]">
              Panduan 3 Langkah Membaca Data Pasar
            </p>
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="rounded-md p-1 text-[#6E6960] hover:bg-[#F5F3EE] hover:text-[#141311]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
            <div className="rounded-xl bg-[#FAF8F4] p-3.5 ring-1 ring-[#EAE5DC]">
              <span className="font-mono text-[10px] font-bold text-[#9B1C31]">01 · CUACA PASAR</span>
              <p className="mt-1 text-xs leading-relaxed text-[#3C3934]">
                Cek strip <strong>IHSG, S&amp;P 500, dan USD/IDR</strong> di atas. Klik ikon{' '}
                <strong>?</strong> kapan saja kalau lupa artinya.
              </p>
            </div>
            <div className="rounded-xl bg-[#FAF8F4] p-3.5 ring-1 ring-[#EAE5DC]">
              <span className="font-mono text-[10px] font-bold text-[#15803D]">
                02 · HEADLINE &amp; KONTEKS
              </span>
              <p className="mt-1 text-xs leading-relaxed text-[#3C3934]">
                Klik headline mana saja untuk membaca <strong>Artinya Buat Pasar</strong> + kamus
                istilah otomatis, lalu lanjut ke sumber resmi.
              </p>
            </div>
            <div className="rounded-xl bg-[#FAF8F4] p-3.5 ring-1 ring-[#EAE5DC]">
              <span className="font-mono text-[10px] font-bold text-[#1E3A5F]">
                03 · ANALISIS &amp; SIMULASI
              </span>
              <p className="mt-1 text-xs leading-relaxed text-[#3C3934]">
                Klik kode saham (mis. <strong>BBCA</strong>) untuk analisis 10 detik &amp; rentang
                52 minggu, atau coba tab <strong>Simulasi Pemula</strong>.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* 2. Above-the-Fold Intelligence Hero: Data-Driven Lead Spotlight (8 cols) + Briefing/Calendar Sidebar (4 cols) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Data-First Lead Spotlight (Zero third-party images) */}
        <article className="editorial-card flex flex-col justify-between overflow-hidden rounded-2xl lg:col-span-8">
          <div className="h-[3px] w-full bg-[#9B1C31]" />

          {featured && featuredImpact ? (
            <div className="flex flex-1 flex-col justify-between p-5 sm:p-7">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-[#141311] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#FAF8F4]">
                      Sorotan Indeks
                    </span>
                    <span
                      className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${CATEGORY_META[featured.category].pillCls}`}
                    >
                      {CATEGORY_META[featured.category].label}
                    </span>
                    <span className="rounded-md bg-[#F5F3EE] px-2 py-0.5 text-[11px] font-medium text-[#3C3934]">
                      {featured.topic}
                    </span>
                    <span
                      className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                        featuredImpact.tone === 'bull'
                          ? 'bg-[#E6F4EA] text-[#14532D]'
                          : featuredImpact.tone === 'bear'
                            ? 'bg-[#FCEAEA] text-[#991B1B]'
                            : 'bg-[#F5F3EE] text-[#5C574F]'
                      }`}
                    >
                      {featuredImpact.sentimentLabel}
                    </span>
                  </div>

                  <button
                    type="button"
                    aria-label="Simpan headline utama"
                    onClick={() => onToggleBookmark(featured.id)}
                    className={`rounded-lg p-1.5 transition ${
                      bookmarkedIds.includes(featured.id)
                        ? 'bg-[#FCEAEA] text-[#9B1C31]'
                        : 'text-[#8C857B] hover:bg-[#F5F3EE] hover:text-[#141311]'
                    }`}
                  >
                    {bookmarkedIds.includes(featured.id) ? (
                      <BookmarkCheck className="h-4 w-4" />
                    ) : (
                      <Bookmark className="h-4 w-4" />
                    )}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenArticle(featured)}
                  className="mt-4 block text-left"
                >
                  <h2 className="text-balance font-serif text-2xl font-bold leading-snug text-[#141311] transition hover:text-[#9B1C31] sm:text-3xl">
                    {featured.title}
                  </h2>
                </button>

                {/* NusaBrief's Own Plain-Indonesian Context (No republished third-party paragraphs) */}
                <div className="relative mt-5 overflow-hidden rounded-xl border border-[#EAE5DC] bg-[#FAF8F4] py-3.5 pl-5 pr-4">
                  <span aria-hidden="true" className="absolute inset-y-0 left-0 w-[3px] bg-[#9B1C31]" />
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#9B1C31]">
                    Konteks Pasar NusaBrief (Bahasa Sederhana)
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#2C2925]">
                    {featuredImpact.takeaway}
                  </p>
                  <p className="mt-2 text-xs text-[#6E6960]">
                    <strong className="text-[#141311]">Pantauan:</strong> {featuredImpact.watchHint}
                  </p>
                </div>

                {/* Live Related Market Data Pills */}
                {featured.relatedSymbols.length > 0 && (
                  <div className="mt-5 flex flex-wrap gap-2">
                    {featured.relatedSymbols.map((sym) => {
                      const liveAsset = assetByDisplay.get(sym.toUpperCase());
                      const isUp = (liveAsset?.changePercent ?? 0) >= 0;
                      return (
                        <button
                          key={sym}
                          type="button"
                          onClick={() => handleSymbolClick(sym)}
                          className="inline-flex items-center gap-2 rounded-lg border border-[#E5E0D6] bg-[#FAF8F4] px-3 py-1.5 font-mono text-xs transition hover:border-[#141311] hover:bg-white"
                        >
                          <span className="font-bold text-[#141311]">{sym}</span>
                          {liveAsset && (
                            <>
                              <span className="text-[#4E4A44] tabular-nums">
                                {formatAssetPrice(
                                  liveAsset.price,
                                  liveAsset.category,
                                  liveAsset.quoteCurrency
                                )}
                              </span>
                              <span
                                className={`text-[11px] font-bold tabular-nums ${
                                  isUp ? 'text-[#15803D]' : 'text-[#B91C1C]'
                                }`}
                              >
                                {isUp ? '+' : ''}
                                {liveAsset.changePercent.toFixed(2)}%
                              </span>
                            </>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
                {/* Secondary Front-Page Wire (eliminates dead whitespace, balances sidebar) */}
                {leadSubStories.length > 0 && (
                  <div className="mt-5 border-t border-[#EFECE4] pt-4">
                    <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#6E6960]">
                      Sorotan Cepat Lainnya
                    </p>
                    <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {leadSubStories.map((sub) => (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() => onOpenArticle(sub)}
                          className="group flex flex-col justify-between rounded-xl border border-[#EAE5DC] bg-[#FAF8F4] p-3 text-left transition hover:border-[#141311]/35 hover:bg-white"
                        >
                          <p className="text-pretty font-serif text-sm font-bold leading-snug text-[#141311] transition group-hover:text-[#9B1C31]">
                            {sub.title}
                          </p>
                          <p className="mt-2 font-mono text-[10px] text-[#6E6960]">
                            <span className="font-semibold text-[#3C3934]">{sub.source}</span>
                            <span className="mx-1.5">·</span>
                            {formatRelativeWib(sub.publishedAt)}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#EAE5DC] pt-4 text-xs">
                <div className="text-[#6E6960]">
                  <span>Sumber: </span>
                  <span className="font-semibold text-[#141311]">{featured.source}</span>
                  <span className="mx-1.5">·</span>
                  <span className="font-mono text-[11px]">
                    {formatRelativeWib(featured.publishedAt)}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenArticle(featured)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#E5E0D6] bg-[#FAF8F4] px-3 py-1.5 text-xs font-semibold text-[#141311] transition hover:border-[#141311]"
                  >
                    Konteks &amp; Istilah
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                  <a
                    href={featured.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg bg-[#141311] px-3.5 py-1.5 text-xs font-semibold text-[#FAF8F4] transition hover:bg-[#9B1C31]"
                  >
                    Sumber Resmi
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center p-12 text-center">
              <p className="font-serif text-lg font-bold text-[#141311]">
                Belum ada headline untuk filter ini.
              </p>
              <p className="mt-1 text-xs text-[#6E6960]">
                Ubah filter bahasa ke <strong>Semua</strong> atau pilih kategori lain di bawah.
              </p>
            </div>
          )}
        </article>

        {/* Unified Editorial Sidebar: Ringkasan Pasar + Agenda Ekonomi */}
        <aside className="flex flex-col overflow-hidden rounded-2xl bg-[#171614] text-[#FAF8F4] shadow-md lg:col-span-4">
          <div className="grid grid-cols-2 border-b border-white/10 bg-[#1F1E1B] p-1.5">
            <button
              type="button"
              data-preserve-light={sidebarTab === 'briefing' ? 'true' : undefined}
              onClick={() => setSidebarTab('briefing')}
              className={`rounded-lg py-2 text-xs font-semibold transition ${
                sidebarTab === 'briefing'
                  ? 'bg-[#FAF8F4] text-[#141311] shadow-xs'
                  : 'text-[#A8A297] hover:text-white'
              }`}
            >
              Ringkasan Hari Ini
            </button>
            <button
              type="button"
              data-preserve-light={sidebarTab === 'calendar' ? 'true' : undefined}
              onClick={() => setSidebarTab('calendar')}
              className={`rounded-lg py-2 text-xs font-semibold transition ${
                sidebarTab === 'calendar'
                  ? 'bg-[#FAF8F4] text-[#141311] shadow-xs'
                  : 'text-[#A8A297] hover:text-white'
              }`}
            >
              Agenda Ekonomi
            </button>
          </div>

          {sidebarTab === 'briefing' ? (
            <div className="editorial-dot-grid flex flex-1 flex-col justify-between p-5 sm:p-6">
              <div>
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#E5A3AD]">
                  Intisari Data Pasar
                </p>
                <h3 className="text-balance mt-2 font-serif text-xl font-bold leading-snug text-[#FAF8F4]">
                  {briefing.headline}
                </h3>
                <p className="text-pretty mt-2.5 text-xs leading-relaxed text-[#C9C3B8]">
                  {briefing.summary}
                </p>

                <div className="mt-5 space-y-2.5 border-t border-white/10 pt-4">
                  {briefing.keyPoints.map((point) => (
                    <div
                      key={point}
                      className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-xs leading-relaxed text-[#E2DDD4]"
                    >
                      {point}
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4 text-xs">
                <button
                  type="button"
                  onClick={() => void handleCopyDailyBriefing()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] px-2.5 py-1.5 text-[11px] font-semibold text-[#FAF8F4] transition hover:bg-white/[0.14]"
                >
                  {copiedBriefing ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      <span className="text-emerald-300">Briefing Tersalin!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Salin Briefing</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={onOpenGlossary}
                  className="font-semibold text-[#F3B5BF] transition hover:text-white"
                >
                  Kamus →
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-1 flex-col divide-y divide-white/10 overflow-y-auto p-5">
              {ECONOMIC_CALENDAR.map((ev) => (
                <div key={ev.id} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-bold text-[#FAF8F4]">{ev.title}</p>
                    <span
                      className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase ${
                        ev.impact === 'Tinggi'
                          ? 'bg-rose-500/20 text-rose-300'
                          : 'bg-amber-500/20 text-amber-200'
                      }`}
                    >
                      {ev.impact}
                    </span>
                  </div>
                  <p className="mt-0.5 font-mono text-[10px] text-[#9E988D]">
                    {ev.region} · {ev.scheduleLabel}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#C9C3B8]">{ev.whyItMatters}</p>
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>

      {/* 2b. Active Personal Watchlist Strip ("Pantauan Saya") */}
      {favoriteAssets.length > 0 && (
        <section
          aria-label="Pantauan Saya"
          className="editorial-card flex flex-wrap items-center gap-2 rounded-2xl px-4 py-3"
        >
          <span className="inline-flex shrink-0 items-center gap-1.5 pr-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#9B1C31]">
            <Star className="h-3.5 w-3.5 fill-[#9B1C31] text-[#9B1C31]" />
            Pantauan Saya
          </span>
          <div className="flex flex-1 flex-wrap items-center gap-2">
            {favoriteAssets.map((item) => {
              const isUp = item.changePercent >= 0;
              return (
                <button
                  key={item.symbol}
                  type="button"
                  onClick={() => onInspectAsset(item.symbol)}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#EAE5DC] bg-[#FAF8F4] px-2.5 py-1 font-mono text-xs transition hover:border-[#141311] hover:bg-white"
                >
                  <span className="font-bold text-[#141311]">{item.displaySymbol}</span>
                  <span className="text-[#4E4A44] tabular-nums">
                    {formatAssetPrice(item.price, item.category, item.quoteCurrency)}
                  </span>
                  <span
                    className={`text-[11px] font-bold tabular-nums ${
                      isUp ? 'text-[#15803D]' : 'text-[#B91C1C]'
                    }`}
                  >
                    {isUp ? '+' : ''}
                    {item.changePercent.toFixed(2)}%
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* 3. Structured Headline Wire Index (Zero blog cards, zero third-party photos) */}
      <section className="flex flex-col gap-5 pt-2">
        <div className="flex flex-col gap-4 border-b border-[#DFD9CE] pb-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#141311]">
                Indeks Headline &amp; Sumber Informasi Pasar
              </h2>
              <p className="mt-0.5 text-xs text-[#6E6960]">
                Tautan resmi terindeks langsung dari {sourcesActive.slice(0, 5).join(', ')}
                {sourcesActive.length > 5 ? ` +${sourcesActive.length - 5} lainnya` : ''} · Tanpa
                memuat aset pihak ketiga
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6E6960]" />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setVisibleCount(12);
                }}
                placeholder="Cari IHSG, BBCA, The Fed, Rupiah..."
                className="editorial-input w-full rounded-xl py-2 pl-9 pr-3 text-xs placeholder:text-[#8C857B]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {CATEGORY_TABS.map((tab) => {
                const count =
                  tab.id === 'saved'
                    ? bookmarkedIds.length
                    : tab.id === 'all'
                      ? articles.length
                      : articles.filter((a) => a.category === tab.id).length;
                const active = category === tab.id;

                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleCategoryChange(tab.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'bg-[#141311] text-[#FAF8F4] shadow-xs'
                        : 'bg-white text-[#4E4A44] ring-1 ring-[#E5E0D6] hover:text-[#141311]'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span className="font-mono text-[10px] opacity-70">{count}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#6E6960]">
                Bahasa
              </span>
              <div className="flex items-center gap-1 rounded-lg bg-[#EAE5DC] p-0.5 text-[11px]">
                {(
                  [
                    { id: 'id', label: 'ID' },
                    { id: 'en', label: 'EN' },
                    { id: 'all', label: 'Semua' },
                  ] as Array<{ id: LanguageFilter; label: string }>
                ).map((lang) => (
                  <button
                    key={lang.id}
                    type="button"
                    onClick={() => {
                      setLanguage(lang.id);
                      setVisibleCount(12);
                    }}
                    className={`rounded-md px-2.5 py-1 font-semibold transition ${
                      language === lang.id
                        ? 'bg-white text-[#141311] shadow-xs'
                        : 'text-[#5C574F] hover:text-[#141311]'
                    }`}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Clean 2-Column Data Wire Grid */}
        {visibleWireArticles.length > 0 ? (
          <>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {visibleWireArticles.map((article) => {
              const isSaved = bookmarkedIds.includes(article.id);
              const impact = explainNewsImpact(article);
              const catMeta = CATEGORY_META[article.category];

              return (
                <article
                  key={article.id}
                  className="editorial-card group flex flex-col justify-between rounded-xl p-4 hover:-translate-y-0.5 hover:border-[#141311]/40 sm:p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`rounded px-2 py-0.5 text-[10px] font-bold ${catMeta.pillCls}`}
                        >
                          {catMeta.label}
                        </span>
                        <span className="rounded bg-[#F5F3EE] px-2 py-0.5 text-[10px] font-semibold text-[#4E4A44]">
                          {article.topic}
                        </span>
                        <span
                          className={`rounded px-2 py-0.5 text-[10px] font-semibold ${
                            impact.tone === 'bull'
                              ? 'bg-[#E6F4EA] text-[#14532D]'
                              : impact.tone === 'bear'
                                ? 'bg-[#FCEAEA] text-[#991B1B]'
                                : 'bg-[#F5F3EE] text-[#6E6960]'
                          }`}
                        >
                          {impact.sentimentLabel}
                        </span>
                      </div>

                      <button
                        type="button"
                        aria-label={`Simpan ${article.title}`}
                        onClick={() => onToggleBookmark(article.id)}
                        className={`rounded-md p-1 transition ${
                          isSaved
                            ? 'text-[#9B1C31]'
                            : 'text-[#A0988C] hover:bg-[#F5F3EE] hover:text-[#141311]'
                        }`}
                      >
                        {isSaved ? (
                          <BookmarkCheck className="h-3.5 w-3.5" />
                        ) : (
                          <Bookmark className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenArticle(article)}
                      className="mt-2.5 block text-left"
                    >
                      <h3 className="text-balance font-serif text-base font-bold leading-snug text-[#141311] transition group-hover:text-[#9B1C31] sm:text-lg">
                        {article.title}
                      </h3>
                    </button>

                    {article.relatedSymbols.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {article.relatedSymbols.map((sym) => (
                          <button
                            key={sym}
                            type="button"
                            onClick={() => handleSymbolClick(sym)}
                            className="rounded border border-[#E5E0D6] bg-[#FAF8F4] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#3C3934] transition hover:border-[#141311] hover:bg-[#141311] hover:text-white"
                          >
                            {sym}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#EFECE4] pt-3 text-[11px] text-[#6E6960]">
                    <div className="truncate">
                      <span className="font-semibold text-[#141311]">{article.source}</span>
                      <span className="mx-1.5">·</span>
                      <span className="font-mono text-[10px]">
                        {formatRelativeWib(article.publishedAt)}
                      </span>
                    </div>

                    <div className="flex shrink-0 items-center gap-3">
                      <button
                        type="button"
                        onClick={() => onOpenArticle(article)}
                        className="font-semibold text-[#9B1C31] hover:underline"
                      >
                        Konteks →
                      </button>
                      <a
                        href={article.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Buka sumber resmi ${article.source}`}
                        className="inline-flex items-center gap-0.5 font-semibold text-[#4E4A44] hover:text-[#141311]"
                      >
                        Sumber
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
            </div>

            {remainingWireCount > 0 && (
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + 12)}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#141311] bg-white px-5 py-2.5 text-xs font-semibold text-[#141311] transition hover:bg-[#141311] hover:text-[#FAF8F4]"
                >
                  Muat {Math.min(12, remainingWireCount)} headline lagi
                  <span className="font-mono text-[10px] opacity-70">
                    ({remainingWireCount} tersisa)
                  </span>
                </button>
                {remainingWireCount > 12 && (
                  <button
                    type="button"
                    onClick={() => setVisibleCount(wireArticles.length)}
                    className="rounded-xl px-3.5 py-2.5 text-xs font-semibold text-[#6E6960] transition hover:text-[#141311]"
                  >
                    Tampilkan semua
                  </button>
                )}
              </div>
            )}
          </>
        ) : (
          !featured && (
            <div className="editorial-card rounded-2xl py-12 text-center text-xs text-[#6E6960]">
              {category === 'saved'
                ? 'Belum ada headline tersimpan. Klik ikon bookmark pada headline mana saja untuk menyimpannya.'
                : 'Tidak ada headline yang cocok dengan filter ini. Coba pilih bahasa "Semua".'}
            </div>
          )
        )}
      </section>
    </div>
  );
}
