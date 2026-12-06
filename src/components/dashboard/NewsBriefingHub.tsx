'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Bookmark, BookmarkCheck, CalendarClock, Search, X } from 'lucide-react';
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
  { id: 'idx', label: 'Saham Indonesia' },
  { id: 'global', label: 'Saham Global' },
  { id: 'forex', label: 'Forex & Rupiah' },
  { id: 'saved', label: 'Tersimpan' },
];

const CATEGORY_META: Record<
  NewsCategory,
  { label: string; pillCls: string; coverBg: string; accentText: string }
> = {
  idx: {
    label: 'Saham IDX',
    pillCls: 'bg-[#E6F4EA] text-[#14532D]',
    coverBg: 'from-[#1B3328] via-[#15251E] to-[#111915]',
    accentText: 'text-emerald-300',
  },
  global: {
    label: 'Saham Global',
    pillCls: 'bg-[#E8EFF8] text-[#1E3A5F]',
    coverBg: 'from-[#1D283A] via-[#161E2B] to-[#11161F]',
    accentText: 'text-sky-300',
  },
  forex: {
    label: 'Forex',
    pillCls: 'bg-[#FBF1DF] text-[#7C3F00]',
    coverBg: 'from-[#36241B] via-[#261B15] to-[#191310]',
    accentText: 'text-amber-300',
  },
};

function ArticleCover({
  article,
  featured = false,
}: {
  article: NewsArticle;
  featured?: boolean;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const meta = CATEGORY_META[article.category];
  const hasPhoto = Boolean(article.imageUrl) && !imgFailed;

  if (hasPhoto) {
    return (
      <div
        className={`relative overflow-hidden bg-[#EAE5DC] ${
          featured ? 'aspect-[16/9] w-full' : 'aspect-[16/10] w-full'
        }`}
      >
        <img
          src={article.imageUrl}
          alt={article.title}
          loading={featured ? 'eager' : 'lazy'}
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover outline-1 -outline-offset-1 outline-black/10 transition duration-500 group-hover:scale-[1.03]"
        />
        <span
          className={`absolute left-3 top-3 rounded-md px-2 py-0.5 text-[10px] font-bold tracking-wide shadow-xs ${meta.pillCls}`}
        >
          {meta.label}
        </span>
      </div>
    );
  }

  return (
    <div
      className={`editorial-dot-grid relative flex flex-col justify-between overflow-hidden bg-gradient-to-br ${meta.coverBg} p-4 text-[#FAF8F4] ${
        featured ? 'aspect-[16/8.5] w-full sm:p-6' : 'aspect-[16/9] w-full'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className={`font-mono text-[10px] font-bold uppercase tracking-[0.16em] ${meta.accentText}`}>
          {meta.label} · {article.topic}
        </span>
        <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[9px] uppercase text-white/80">
          {article.language}
        </span>
      </div>

      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-wider text-white/55">
            {article.source}
          </p>
          <p
            className={`mt-0.5 font-serif font-bold tracking-tight text-white/95 ${
              featured ? 'text-2xl sm:text-3xl' : 'text-lg'
            }`}
          >
            {article.relatedSymbols[0] ?? meta.label}
          </p>
        </div>

        {article.relatedSymbols.length > 0 && (
          <div className="flex gap-1">
            {article.relatedSymbols.slice(0, 2).map((sym) => (
              <span
                key={sym}
                className="rounded border border-white/15 bg-white/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-white"
              >
                {sym}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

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
    <div className="flex flex-col gap-7">
      {/* 1. Signature Charcoal Editorial Briefing Hero */}
      <section className="editorial-dot-grid relative overflow-hidden rounded-2xl bg-[#161513] p-5 text-[#FAF8F4] shadow-md sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-md bg-[#9B1C31] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#FAF8F4]">
                Ringkasan Pasar Hari Ini
              </span>
              <span
                className={`rounded-md px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${
                  briefing.moodTone === 'bull'
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : briefing.moodTone === 'bear'
                      ? 'bg-rose-500/20 text-rose-300'
                      : 'bg-amber-500/20 text-amber-200'
                }`}
              >
                {briefing.mood}
              </span>
            </div>

            <h2 className="text-balance mt-3 font-serif text-2xl font-bold leading-snug text-[#FAF8F4] sm:text-3xl">
              {briefing.headline}
            </h2>
            <p className="text-pretty mt-2 text-sm leading-relaxed text-[#C9C3B8]">
              {briefing.summary}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!showGuide && (
              <button
                type="button"
                onClick={reopenGuide}
                className="rounded-lg border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-[#E5E0D6] transition hover:bg-white/[0.12]"
              >
                Panduan Pemula
              </button>
            )}
            <button
              type="button"
              onClick={onOpenGlossary}
              className="rounded-lg bg-[#FAF8F4] px-3.5 py-1.5 text-xs font-semibold text-[#141311] transition hover:bg-[#EAE5DC]"
            >
              Kamus Istilah →
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-2.5 border-t border-white/10 pt-4 md:grid-cols-3">
          {briefing.keyPoints.map((point) => (
            <div
              key={point}
              className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-xs leading-relaxed text-[#D8D3C8]"
            >
              {point}
            </div>
          ))}
        </div>
      </section>

      {/* 2. Dismissible 3-Step Beginner Guide (Clean White Card) */}
      {showGuide && (
        <section className="editorial-card rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#9B1C31]">
              Baru Pertama Kali di Saham &amp; Forex? Mulai dari 3 Langkah Ini
            </p>
            <button
              type="button"
              onClick={dismissGuide}
              aria-label="Sembunyikan panduan pemula"
              className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs text-[#6E6960] transition hover:bg-[#F5F3EE] hover:text-[#141311]"
            >
              <span>Tutup</span>
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
            <div className="rounded-xl bg-[#FAF8F4] p-3.5 ring-1 ring-[#EAE5DC]">
              <span className="font-mono text-[10px] font-bold text-[#9B1C31]">LANGKAH 01</span>
              <p className="mt-1 text-xs font-bold text-[#141311]">Cek Cuaca Pasar di Atas</p>
              <p className="mt-1 text-xs leading-relaxed text-[#4E4A44]">
                Lihat IHSG, S&amp;P 500, dan USD/IDR. Klik ikon <strong>?</strong> kapan saja kalau
                lupa arti indikatornya.
              </p>
            </div>
            <div className="rounded-xl bg-[#FAF8F4] p-3.5 ring-1 ring-[#EAE5DC]">
              <span className="font-mono text-[10px] font-bold text-[#15803D]">LANGKAH 02</span>
              <p className="mt-1 text-xs font-bold text-[#141311]">Baca Berita &amp; Dampaknya</p>
              <p className="mt-1 text-xs leading-relaxed text-[#4E4A44]">
                Klik berita mana saja untuk membaca <strong>Artinya Buat Pasar</strong> + kamus
                istilah otomatis di dalamnya.
              </p>
            </div>
            <div className="rounded-xl bg-[#FAF8F4] p-3.5 ring-1 ring-[#EAE5DC]">
              <span className="font-mono text-[10px] font-bold text-[#1E3A5F]">LANGKAH 03</span>
              <p className="mt-1 text-xs font-bold text-[#141311]">Analisis &amp; Simulasi Lot</p>
              <p className="mt-1 text-xs leading-relaxed text-[#4E4A44]">
                Klik simbol saham/kurs (mis. <strong>BBCA</strong>) untuk analisis 10 detik, atau
                coba tab <strong>Simulasi Pemula</strong>.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* 3. Front Page Split: Lead Story Card (7 cols) + Agenda Ekonomi Card (5 cols) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Lead Story */}
        <article className="editorial-card group flex flex-col overflow-hidden rounded-2xl lg:col-span-7">
          {featured && featuredImpact ? (
            <>
              <button
                type="button"
                onClick={() => onOpenArticle(featured)}
                className="block w-full text-left"
              >
                <ArticleCover article={featured} featured />
              </button>

              <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-[#141311] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#FAF8F4]">
                        Sorotan Utama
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
                      aria-label="Simpan berita utama"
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
                    className="mt-3 block text-left"
                  >
                    <h3 className="text-balance font-serif text-2xl font-bold leading-snug text-[#141311] transition group-hover:text-[#9B1C31]">
                      {featured.title}
                    </h3>
                  </button>

                  <p className="text-pretty mt-2.5 text-sm leading-relaxed text-[#4E4A44]">
                    {featured.summary}
                  </p>

                  {/* Artinya Buat Pasar */}
                  <div className="mt-4 rounded-xl border-l-4 border-[#9B1C31] bg-[#FAF8F4] px-4 py-3 ring-1 ring-[#EAE5DC]">
                    <p className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#9B1C31]">
                      Artinya Buat Pasar (Bahasa Sederhana)
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#3C3934]">
                      {featuredImpact.takeaway}
                    </p>
                  </div>

                  {featured.relatedSymbols.length > 0 && (
                    <div className="mt-4 flex flex-wrap items-center gap-1.5">
                      <span className="text-xs text-[#6E6960]">Aset terkait:</span>
                      {featured.relatedSymbols.map((sym) => (
                        <button
                          key={sym}
                          type="button"
                          onClick={() => handleSymbolClick(sym)}
                          className="rounded-md border border-[#E5E0D6] bg-[#FAF8F4] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#141311] transition hover:border-[#141311] hover:bg-[#141311] hover:text-white"
                        >
                          {sym}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#EAE5DC] pt-4 text-xs">
                  <div className="text-[#6E6960]">
                    <span className="font-semibold text-[#141311]">{featured.source}</span>
                    <span className="mx-1.5">·</span>
                    <span className="font-mono text-[11px]">
                      {formatRelativeWib(featured.publishedAt)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenArticle(featured)}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#141311] px-3.5 py-1.5 text-xs font-semibold text-[#FAF8F4] transition hover:bg-[#9B1C31]"
                  >
                    Baca Ringkas &amp; Istilah
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center p-12 text-center">
              <p className="font-serif text-lg font-bold text-[#141311]">
                Belum ada berita untuk filter ini.
              </p>
              <p className="mt-1 text-xs text-[#6E6960]">
                Ubah filter bahasa ke <strong>Semua</strong> atau pilih kategori lain di bawah.
              </p>
            </div>
          )}
        </article>

        {/* Agenda Ekonomi Penting */}
        <aside className="editorial-card flex flex-col rounded-2xl p-5 sm:p-6 lg:col-span-5">
          <div className="flex items-center justify-between border-b border-[#EAE5DC] pb-3.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FAF8F4] text-[#9B1C31] ring-1 ring-[#E5E0D6]">
                <CalendarClock className="h-4 w-4" />
              </div>
              <div>
                <h3 className="font-serif text-lg font-bold text-[#141311]">
                  Agenda Ekonomi Penting
                </h3>
                <p className="text-[11px] text-[#6E6960]">
                  Katalis rutin penggerak IHSG, saham global, &amp; Rupiah
                </p>
              </div>
            </div>
          </div>

          <div className="mt-3 flex flex-1 flex-col divide-y divide-[#EFECE4]">
            {ECONOMIC_CALENDAR.map((ev) => (
              <div key={ev.id} className="py-3 first:pt-1 last:pb-0">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-bold text-[#141311]">{ev.title}</p>
                  <span
                    className={`shrink-0 rounded-md px-2 py-0.5 text-[10px] font-bold ${
                      ev.impact === 'Tinggi'
                        ? 'bg-[#FCEAEA] text-[#991B1B]'
                        : 'bg-[#FBF1DF] text-[#7C3F00]'
                    }`}
                  >
                    Dampak {ev.impact}
                  </span>
                </div>
                <p className="mt-0.5 font-mono text-[10px] text-[#6E6960]">
                  {ev.region} · {ev.scheduleLabel}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#4E4A44]">{ev.whyItMatters}</p>
              </div>
            ))}
          </div>
        </aside>
      </div>

      {/* 4. Curated News Directory */}
      <section className="flex flex-col gap-5">
        <div className="editorial-card rounded-2xl p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#141311]">
                Berita &amp; Informasi Pasar Terupdate
              </h2>
              <p className="mt-0.5 text-xs text-[#6E6960]">
                Sumber aktif: {sourcesActive.slice(0, 5).join(', ')}
                {sourcesActive.length > 5 ? ` +${sourcesActive.length - 5} lainnya` : ''}
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6E6960]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari IHSG, BBCA, The Fed, Rupiah..."
                className="editorial-input w-full rounded-xl py-2 pl-9 pr-3 text-xs placeholder:text-[#8C857B]"
              />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#EFECE4] pt-3.5">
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
                        : 'bg-[#F5F3EE] text-[#4E4A44] hover:bg-[#EAE5DC] hover:text-[#141311]'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span className="font-mono text-[10px] opacity-75">{count}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1 rounded-lg bg-[#F5F3EE] p-1 text-[11px]">
              {(
                [
                  { id: 'id', label: 'Indonesia' },
                  { id: 'en', label: 'Global (EN)' },
                  { id: 'all', label: 'Semua' },
                ] as Array<{ id: LanguageFilter; label: string }>
              ).map((lang) => (
                <button
                  key={lang.id}
                  type="button"
                  onClick={() => setLanguage(lang.id)}
                  className={`rounded-md px-2.5 py-1 font-semibold transition ${
                    language === lang.id
                      ? 'bg-white text-[#141311] shadow-xs'
                      : 'text-[#6E6960] hover:text-[#141311]'
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Magazine 3-Column News Grid */}
        {gridArticles.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {gridArticles.map((article) => {
              const isSaved = bookmarkedIds.includes(article.id);
              const impact = explainNewsImpact(article);

              return (
                <article
                  key={article.id}
                  className="editorial-card group flex flex-col overflow-hidden rounded-2xl transition duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <button
                    type="button"
                    onClick={() => onOpenArticle(article)}
                    className="block w-full text-left"
                  >
                    <ArticleCover article={article} />
                  </button>

                  <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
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
                        <h3 className="text-balance line-clamp-2 font-serif text-lg font-bold leading-snug text-[#141311] transition group-hover:text-[#9B1C31]">
                          {article.title}
                        </h3>
                      </button>

                      <p className="text-pretty mt-2 line-clamp-3 text-xs leading-relaxed text-[#4E4A44]">
                        {article.summary}
                      </p>

                      {article.relatedSymbols.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {article.relatedSymbols.map((sym) => (
                            <button
                              key={sym}
                              type="button"
                              onClick={() => handleSymbolClick(sym)}
                              className="rounded border border-[#E5E0D6] bg-[#FAF8F4] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#3C3934] transition hover:border-[#141311] hover:bg-[#141311] hover:text-white"
                            >
                              {sym}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#EFECE4] pt-3 text-[11px] text-[#6E6960]">
                      <div className="truncate">
                        <span className="font-semibold text-[#141311]">{article.source}</span>
                        <span className="mx-1.5">·</span>
                        <span className="font-mono text-[10px]">
                          {formatRelativeWib(article.publishedAt)}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onOpenArticle(article)}
                        className="shrink-0 font-semibold text-[#9B1C31] hover:underline"
                      >
                        Pahami →
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          !featured && (
            <div className="editorial-card rounded-2xl py-12 text-center text-xs text-[#6E6960]">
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
