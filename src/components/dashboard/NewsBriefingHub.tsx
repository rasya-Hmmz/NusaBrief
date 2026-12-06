'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  CalendarClock,
  Clock,
  Compass,
  Lightbulb,
  Newspaper,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import type { MarketAsset, NewsArticle, NewsCategory, NewsLanguage } from '@/lib/types';
import {
  buildDailyBriefing,
  ECONOMIC_CALENDAR,
  explainNewsImpact,
  formatRelativeWib,
} from '@/lib/market-brief';

interface NewsBriefingHubProps {
  assets: MarketAsset[];
  articles: NewsArticle[];
  sourcesActive: string[];
  bookmarkedIds: string[];
  onToggleBookmark: (id: string) => void;
  onOpenArticle: (article: NewsArticle) => void;
  onInspectAsset: (symbol: string) => void;
  onOpenGlossary: () => void;
}

type CategoryFilter = 'all' | NewsCategory | 'saved';
type LanguageFilter = 'all' | NewsLanguage;

const GUIDE_DISMISSED_KEY = 'ryuwi_beginner_guide_dismissed_v1';

const CATEGORY_TABS: Array<{ id: CategoryFilter; label: string }> = [
  { id: 'all', label: 'Semua Berita' },
  { id: 'idx', label: 'Saham Indonesia (IDX)' },
  { id: 'global', label: 'Saham Global' },
  { id: 'forex', label: 'Forex & Rupiah' },
  { id: 'saved', label: 'Tersimpan' },
];

const CATEGORY_BADGE: Record<NewsCategory, { label: string; cls: string }> = {
  idx: {
    label: 'Saham IDX',
    cls: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300',
  },
  global: {
    label: 'Saham Global',
    cls: 'border-sky-400/30 bg-sky-400/10 text-sky-300',
  },
  forex: {
    label: 'Forex',
    cls: 'border-amber-400/30 bg-amber-400/10 text-amber-300',
  },
};

export function NewsBriefingHub({
  assets,
  articles,
  sourcesActive,
  bookmarkedIds,
  onToggleBookmark,
  onOpenArticle,
  onInspectAsset,
  onOpenGlossary,
}: NewsBriefingHubProps) {
  const hasIndonesianNews = useMemo(() => articles.some((a) => a.language === 'id'), [articles]);

  const [category, setCategory] = useState<CategoryFilter>('all');
  const [language, setLanguage] = useState<LanguageFilter>(hasIndonesianNews ? 'id' : 'all');
  const [query, setQuery] = useState('');
  const [showGuide, setShowGuide] = useState(true);

  useEffect(() => {
    try {
      const dismissed = window.localStorage.getItem(GUIDE_DISMISSED_KEY);
      if (dismissed === '1') setShowGuide(false);
    } catch {
      // Ignore
    }
  }, []);

  const dismissGuide = () => {
    setShowGuide(false);
    try {
      window.localStorage.setItem(GUIDE_DISMISSED_KEY, '1');
    } catch {
      // Ignore
    }
  };

  const reopenGuide = () => {
    setShowGuide(true);
    try {
      window.localStorage.removeItem(GUIDE_DISMISSED_KEY);
    } catch {
      // Ignore
    }
  };

  const briefing = useMemo(() => buildDailyBriefing(assets), [assets]);

  const assetSymbolLookup = useMemo(() => {
    const map = new Map<string, string>();
    for (const a of assets) {
      map.set(a.displaySymbol.toUpperCase(), a.symbol);
      map.set(a.symbol.toUpperCase(), a.symbol);
    }
    return map;
  }, [assets]);

  // If user switches to Global or Forex tab while language is strictly ID, auto-open all languages so they never see an empty tab
  const handleCategoryChange = (next: CategoryFilter) => {
    setCategory(next);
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
        item.summary.toLowerCase().includes(q) ||
        item.source.toLowerCase().includes(q) ||
        item.topic.toLowerCase().includes(q) ||
        item.relatedSymbols.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [articles, bookmarkedIds, category, language, query]);

  const featured = filteredArticles[0] ?? null;
  const featuredImpact = useMemo(
    () => (featured ? explainNewsImpact(featured) : null),
    [featured]
  );
  const gridArticles = featured ? filteredArticles.slice(1) : [];

  const handleSymbolClick = (displaySym: string) => {
    const resolved = assetSymbolLookup.get(displaySym.toUpperCase());
    if (resolved) onInspectAsset(resolved);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* 0. Beginner Quick-Start 3-Step Guide (Dismissible) */}
      {showGuide && (
        <section className="rounded-2xl border border-sky-400/25 bg-gradient-to-r from-sky-500/[0.08] via-[#151C28] to-emerald-500/[0.06] p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2">
              <Compass className="h-4 w-4 text-sky-300" />
              <h2 className="text-xs font-bold uppercase tracking-wider text-sky-300">
                Baru Pertama Kali di Saham &amp; Forex? Mulai dari 3 Langkah Ini
              </h2>
            </div>
            <button
              type="button"
              onClick={dismissGuide}
              aria-label="Sembunyikan panduan pemula"
              className="inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] text-slate-400 transition hover:bg-slate-800 hover:text-slate-100"
            >
              <span>Sembunyikan</span>
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-3">
            <div className="rounded-xl border border-slate-400/10 bg-[#0D1119]/80 p-3">
              <p className="font-mono text-[10px] font-bold text-sky-300">LANGKAH 01</p>
              <p className="mt-1 text-xs font-semibold text-slate-100">Cek Cuaca Pasar di Atas</p>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                Lihat IHSG, S&amp;P 500, dan USD/IDR. Klik ikon <strong className="text-slate-200">?</strong> kapan saja kalau lupa arti angkanya.
              </p>
            </div>
            <div className="rounded-xl border border-slate-400/10 bg-[#0D1119]/80 p-3">
              <p className="font-mono text-[10px] font-bold text-emerald-300">LANGKAH 02</p>
              <p className="mt-1 text-xs font-semibold text-slate-100">Baca Berita &amp; Dampaknya</p>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                Klik <strong className="text-slate-200">Baca Ringkas</strong> di berita mana saja untuk melihat penjelasan dampak ke pasar + kamus istilah otomatis.
              </p>
            </div>
            <div className="rounded-xl border border-slate-400/10 bg-[#0D1119]/80 p-3">
              <p className="font-mono text-[10px] font-bold text-amber-300">LANGKAH 03</p>
              <p className="mt-1 text-xs font-semibold text-slate-100">Lihat Analisis Sederhana</p>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                Klik simbol saham/kurs (seperti <strong className="text-slate-200">BBCA</strong> atau <strong className="text-slate-200">USD/IDR</strong>) untuk membaca tren &amp; risiko dalam bahasa sehari-hari.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* 1. Plain-Indonesian Daily Market Briefing */}
      <section className="data-card rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-sky-400/10 px-2.5 py-0.5 text-[11px] font-semibold text-sky-300">
                <Sparkles className="h-3 w-3" />
                Ringkasan Pasar Hari Ini
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  briefing.moodTone === 'bull'
                    ? 'bg-emerald-500/15 text-emerald-300'
                    : briefing.moodTone === 'bear'
                      ? 'bg-rose-500/15 text-rose-300'
                      : 'bg-amber-500/15 text-amber-300'
                }`}
              >
                {briefing.mood}
              </span>
            </div>

            <h2 className="mt-2.5 text-base font-bold text-slate-50 sm:text-lg">
              {briefing.headline}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-300">{briefing.summary}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!showGuide && (
              <button
                type="button"
                onClick={reopenGuide}
                className="rounded-xl border border-slate-400/15 bg-[#0D1119] px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-sky-400/35 hover:text-sky-200"
              >
                Panduan Pemula
              </button>
            )}
            <button
              type="button"
              onClick={onOpenGlossary}
              className="shrink-0 rounded-xl border border-slate-400/15 bg-[#0D1119] px-3 py-2 text-xs font-medium text-sky-300 transition hover:border-sky-400/40 hover:bg-sky-400/10"
            >
              Bingung istilah pasar? Buka Kamus →
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2 border-t border-slate-400/10 pt-3.5 md:grid-cols-3">
          {briefing.keyPoints.map((point) => (
            <div
              key={point}
              className="rounded-xl border border-slate-400/10 bg-[#0D1119]/80 px-3 py-2 text-xs leading-relaxed text-slate-300"
            >
              {point}
            </div>
          ))}
        </div>
      </section>

      {/* 2. Featured Headline + Economic Calendar Highlights */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Featured Story */}
        <section className="data-card flex flex-col justify-between rounded-2xl p-5 lg:col-span-7">
          {featured && featuredImpact ? (
            <>
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-md bg-sky-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-sky-300">
                      Sorotan Utama
                    </span>
                    <span
                      className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${CATEGORY_BADGE[featured.category].cls}`}
                    >
                      {CATEGORY_BADGE[featured.category].label}
                    </span>
                    <span className="rounded-md border border-slate-400/15 bg-[#0D1119] px-2 py-0.5 text-[10px] text-slate-300">
                      {featured.topic}
                    </span>
                    <span
                      className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                        featuredImpact.tone === 'bull'
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : featuredImpact.tone === 'bear'
                            ? 'bg-rose-500/15 text-rose-300'
                            : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {featuredImpact.sentimentLabel}
                    </span>
                  </div>

                  <button
                    type="button"
                    aria-label="Simpan berita utama"
                    onClick={() => onToggleBookmark(featured.id)}
                    className={`rounded-lg p-1.5 transition ${
                      bookmarkedIds.includes(featured.id)
                        ? 'text-amber-300'
                        : 'text-slate-500 hover:text-slate-200'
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
                  className="mt-3 block text-left"
                >
                  <h3 className="text-lg font-bold leading-snug text-slate-50 transition hover:text-sky-300 sm:text-xl">
                    {featured.title}
                  </h3>
                </button>

                <p className="mt-2.5 text-sm leading-relaxed text-slate-300">{featured.summary}</p>

                {/* Plain-Indonesian "Artinya buat pemula" box */}
                <div className="mt-4 rounded-xl border border-sky-400/20 bg-sky-500/[0.06] p-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-sky-300">
                    <Lightbulb className="h-3.5 w-3.5" />
                    <span>Artinya Buat Pasar (Bahasa Sederhana)</span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-200">
                    {featuredImpact.takeaway}
                  </p>
                </div>

                {featured.relatedSymbols.length > 0 && (
                  <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] text-slate-500">Cek analisis harga terkait:</span>
                    {featured.relatedSymbols.map((sym) => (
                      <button
                        key={sym}
                        type="button"
                        onClick={() => handleSymbolClick(sym)}
                        className="rounded-md border border-slate-400/15 bg-[#0D1119] px-2 py-0.5 font-mono text-[11px] text-sky-300 transition hover:border-sky-400/40"
                      >
                        {sym}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-400/10 pt-3.5">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <span className="font-semibold text-slate-200">{featured.source}</span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1 font-mono text-[11px]">
                    <Clock className="h-3 w-3" />
                    {formatRelativeWib(featured.publishedAt)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenArticle(featured)}
                  className="inline-flex items-center gap-1 rounded-xl bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-300 transition hover:bg-sky-500/25"
                >
                  Baca Ringkas &amp; Istilah
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
              <Newspaper className="h-7 w-7 text-slate-600" />
              <p className="mt-2 text-sm font-medium text-slate-300">
                Belum ada berita untuk filter ini.
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Coba ubah filter bahasa ke <strong className="text-slate-300">Semua</strong> atau ganti kategori di bawah.
              </p>
            </div>
          )}
        </section>

        {/* Agenda Ekonomi Penting */}
        <section className="data-card flex flex-col rounded-2xl p-5 lg:col-span-5">
          <div className="flex items-center justify-between border-b border-slate-400/10 pb-3">
            <div className="flex items-center gap-2">
              <CalendarClock className="h-4 w-4 text-amber-400" />
              <div>
                <h3 className="text-sm font-semibold text-slate-100">Agenda Ekonomi Penting</h3>
                <p className="text-[11px] text-slate-400">
                  Katalis utama penggerak IHSG, saham global, dan Rupiah
                </p>
              </div>
            </div>
          </div>

          <div className="mt-3 flex flex-col gap-2.5 overflow-y-auto">
            {ECONOMIC_CALENDAR.map((ev) => (
              <div
                key={ev.id}
                className="rounded-xl border border-slate-400/10 bg-[#0D1119]/85 p-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-semibold text-slate-100">{ev.title}</p>
                  <span
                    className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                      ev.impact === 'Tinggi'
                        ? 'bg-rose-500/15 text-rose-300'
                        : 'bg-amber-500/15 text-amber-300'
                    }`}
                  >
                    Dampak {ev.impact}
                  </span>
                </div>
                <p className="mt-0.5 font-mono text-[10px] text-slate-500">
                  {ev.region} · {ev.scheduleLabel}
                </p>
                <p className="mt-1.5 text-[11px] leading-relaxed text-slate-300">
                  {ev.whyItMatters}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* 3. Filter, Language Toggle & Curated News Feed */}
      <section className="data-card rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col gap-3 border-b border-slate-400/10 pb-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-100">
                Berita &amp; Informasi Pasar Terupdate
              </h2>
              <p className="text-[11px] text-slate-400">
                Default menampilkan berita Indonesia lebih dulu · Sumber aktif:{' '}
                {sourcesActive.slice(0, 5).join(', ')}
                {sourcesActive.length > 5 ? ` +${sourcesActive.length - 5} lainnya` : ''}
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari IHSG, BBCA, The Fed, Rupiah..."
                className="data-input w-full rounded-xl py-1.5 pl-9 pr-3 text-xs placeholder:text-slate-500"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            {/* Category Tabs */}
            <div className="flex flex-wrap items-center gap-1.5">
              {CATEGORY_TABS.map((tab) => {
                const count =
                  tab.id === 'saved'
                    ? bookmarkedIds.length
                    : tab.id === 'all'
                      ? articles.length
                      : articles.filter((a) => a.category === tab.id).length;

                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleCategoryChange(tab.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                      category === tab.id
                        ? 'border-sky-400/35 bg-sky-400/15 text-sky-200'
                        : 'border-slate-400/10 bg-[#0D1119] text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span className="font-mono text-[10px] opacity-75">{count}</span>
                  </button>
                );
              })}
            </div>

            {/* Language Toggle */}
            <div className="flex items-center gap-1 rounded-lg border border-slate-400/10 bg-[#0D1119] p-0.5">
              {(
                [
                  { id: 'id', label: 'Indonesia (ID)' },
                  { id: 'en', label: 'Global (EN)' },
                  { id: 'all', label: 'Semua' },
                ] as Array<{ id: LanguageFilter; label: string }>
              ).map((lang) => (
                <button
                  key={lang.id}
                  type="button"
                  onClick={() => setLanguage(lang.id)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition ${
                    language === lang.id
                      ? 'bg-sky-400/20 text-sky-200'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Articles Grid */}
        {gridArticles.length > 0 ? (
          <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-3">
            {gridArticles.map((article) => {
              const isSaved = bookmarkedIds.includes(article.id);
              const badge = CATEGORY_BADGE[article.category];
              const impact = explainNewsImpact(article);

              return (
                <article
                  key={article.id}
                  className="group flex flex-col justify-between rounded-xl border border-slate-400/10 bg-[#0D1119]/90 p-4 transition hover:border-sky-400/35"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                        <span className="rounded-md bg-slate-800/80 px-2 py-0.5 text-[10px] text-slate-300">
                          {article.topic}
                        </span>
                        <span
                          className={`rounded-md px-1.5 py-0.5 text-[10px] font-medium ${
                            impact.tone === 'bull'
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : impact.tone === 'bear'
                                ? 'bg-rose-500/15 text-rose-300'
                                : 'bg-slate-800/60 text-slate-400'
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
                          isSaved ? 'text-amber-300' : 'text-slate-600 hover:text-slate-200'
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
                      <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-slate-100 transition group-hover:text-sky-300">
                        {article.title}
                      </h3>
                    </button>

                    <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-400">
                      {article.summary}
                    </p>

                    {article.relatedSymbols.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1">
                        {article.relatedSymbols.map((sym) => (
                          <button
                            key={sym}
                            type="button"
                            onClick={() => handleSymbolClick(sym)}
                            className="rounded border border-slate-400/10 bg-[#151C28] px-1.5 py-0.5 font-mono text-[10px] text-sky-300 hover:border-sky-400/40"
                          >
                            {sym}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-400/10 pt-3 text-[11px] text-slate-500">
                    <div className="truncate">
                      <span className="font-medium text-slate-300">{article.source}</span>
                      <span className="mx-1.5">·</span>
                      <span className="font-mono text-[10px]">
                        {formatRelativeWib(article.publishedAt)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenArticle(article)}
                      className="shrink-0 font-medium text-sky-400 hover:text-sky-300"
                    >
                      Pahami →
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          !featured && (
            <div className="py-12 text-center text-xs text-slate-500">
              {category === 'saved'
                ? 'Belum ada berita tersimpan. Klik ikon bookmark pada berita mana saja untuk menyimpannya.'
                : 'Tidak ada berita yang cocok dengan filter ini. Coba pilih bahasa "Semua".'}
            </div>
          )
        )}
      </section>
    </div>
  );
}
