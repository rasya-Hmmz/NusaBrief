'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Bookmark, BookmarkCheck, Search, X } from 'lucide-react';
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

const CATEGORY_LABEL: Record<NewsCategory, string> = {
  idx: 'Saham IDX',
  global: 'Saham Global',
  forex: 'Forex',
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
    <div className="flex flex-col gap-8">
      {/* 0. Quiet Editorial Reader Guide (Dismissible) */}
      {showGuide && (
        <section className="border-y border-[#D6CEC0] bg-[#EDE6D8]/70 px-4 py-4 sm:px-5">
          <div className="flex items-center justify-between gap-3">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8B2635]">
              Panduan Singkat Pembaca Baru
            </p>
            <button
              type="button"
              onClick={dismissGuide}
              aria-label="Sembunyikan panduan pemula"
              className="inline-flex items-center gap-1 text-[11px] text-[#6F695F] hover:text-[#171614]"
            >
              <span>Tutup</span>
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-3 md:divide-x md:divide-[#D6CEC0]">
            <div className="md:pr-4">
              <p className="font-mono text-[10px] text-[#6F695F]">01 / CUACA PASAR</p>
              <p className="mt-1 text-xs leading-relaxed text-[#3F3B35]">
                Cek IHSG, S&amp;P 500, dan USD/IDR di baris atas. Klik ikon <strong>?</strong>{' '}
                kapan saja untuk membaca artinya dalam bahasa sederhana.
              </p>
            </div>
            <div className="md:px-4">
              <p className="font-mono text-[10px] text-[#6F695F]">02 / BERITA &amp; DAMPAK</p>
              <p className="mt-1 text-xs leading-relaxed text-[#3F3B35]">
                Klik berita mana saja untuk membaca <strong>Artinya Buat Pasar</strong> plus
                penjelasan istilah asing yang muncul di berita tersebut.
              </p>
            </div>
            <div className="md:pl-4">
              <p className="font-mono text-[10px] text-[#6F695F]">03 / ANALISIS &amp; SIMULASI</p>
              <p className="mt-1 text-xs leading-relaxed text-[#3F3B35]">
                Klik simbol saham atau kurs (mis. <strong>BBCA</strong>, <strong>USD/IDR</strong>)
                untuk analisis 10 detik, atau coba tab <strong>Simulasi Pemula</strong>.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* 1. Editorial Morning Briefing Band */}
      <section className="border-l-4 border-[#8B2635] bg-[#FBF8F2] px-5 py-5 shadow-[inset_0_0_0_1px_#D6CEC0]">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#8B2635]">
              Ringkasan Pasar Hari Ini
            </span>
            <span
              className={`font-mono text-[10px] font-semibold uppercase tracking-wider ${
                briefing.moodTone === 'bull'
                  ? 'text-[#166534]'
                  : briefing.moodTone === 'bear'
                    ? 'text-[#991B1B]'
                    : 'text-[#6F695F]'
              }`}
            >
              · {briefing.mood}
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs">
            {!showGuide && (
              <button
                type="button"
                onClick={reopenGuide}
                className="text-[#6F695F] underline-offset-4 hover:text-[#171614] hover:underline"
              >
                Panduan Pemula
              </button>
            )}
            <button
              type="button"
              onClick={onOpenGlossary}
              className="font-medium text-[#8B2635] underline-offset-4 hover:underline"
            >
              Buka Kamus Istilah →
            </button>
          </div>
        </div>

        <h2 className="mt-2 font-serif text-xl font-bold leading-snug text-[#171614] sm:text-2xl">
          {briefing.headline}
        </h2>
        <p className="mt-2 max-w-4xl text-sm leading-relaxed text-[#3F3B35]">{briefing.summary}</p>

        <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[#D6CEC0] pt-3.5 md:grid-cols-3 md:divide-x md:divide-[#D6CEC0]">
          {briefing.keyPoints.map((point, idx) => (
            <p
              key={point}
              className={`text-xs leading-relaxed text-[#4A463F] ${
                idx === 1 ? 'md:px-4' : idx === 2 ? 'md:pl-4' : 'md:pr-4'
              }`}
            >
              {point}
            </p>
          ))}
        </div>
      </section>

      {/* 2. Front Page: Lead Story (Left) + Economic Calendar Column (Right) */}
      <div className="grid grid-cols-1 gap-8 border-t-2 border-[#171614] pt-6 lg:grid-cols-12 lg:gap-0 lg:divide-x lg:divide-[#D6CEC0]">
        {/* Lead Story */}
        <article className="flex flex-col justify-between lg:col-span-7 lg:pr-8">
          {featured && featuredImpact ? (
            <>
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em]">
                    <span className="font-bold text-[#8B2635]">Sorotan Utama</span>
                    <span className="text-[#B8AFA0]">/</span>
                    <span className="font-semibold text-[#171614]">
                      {CATEGORY_LABEL[featured.category]}
                    </span>
                    <span className="text-[#B8AFA0]">/</span>
                    <span className="text-[#6F695F]">{featured.topic}</span>
                    <span className="text-[#B8AFA0]">/</span>
                    <span
                      className={`font-semibold ${
                        featuredImpact.tone === 'bull'
                          ? 'text-[#166534]'
                          : featuredImpact.tone === 'bear'
                            ? 'text-[#991B1B]'
                            : 'text-[#6F695F]'
                      }`}
                    >
                      {featuredImpact.sentimentLabel}
                    </span>
                  </div>

                  <button
                    type="button"
                    aria-label="Simpan berita utama"
                    onClick={() => onToggleBookmark(featured.id)}
                    className={`p-1 transition ${
                      bookmarkedIds.includes(featured.id)
                        ? 'text-[#8B2635]'
                        : 'text-[#8C857B] hover:text-[#171614]'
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
                  <h3 className="font-serif text-2xl font-bold leading-tight text-[#171614] transition hover:text-[#8B2635] sm:text-3xl">
                    {featured.title}
                  </h3>
                </button>

                <p className="mt-3 text-sm leading-relaxed text-[#3F3B35]">{featured.summary}</p>

                {/* Editorial Pull-Quote: Artinya Buat Pasar */}
                <div className="mt-5 border-l-2 border-[#171614] bg-[#EDE6D8]/70 px-4 py-3">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#171614]">
                    Artinya Buat Pasar (Bahasa Sederhana)
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#3F3B35]">
                    {featuredImpact.takeaway}
                  </p>
                </div>

                {featured.relatedSymbols.length > 0 && (
                  <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                    <span className="text-[#6F695F]">Aset terkait:</span>
                    {featured.relatedSymbols.map((sym) => (
                      <button
                        key={sym}
                        type="button"
                        onClick={() => handleSymbolClick(sym)}
                        className="border border-[#D6CEC0] bg-[#FBF8F2] px-2 py-0.5 font-mono text-[11px] font-medium text-[#171614] transition hover:border-[#171614] hover:text-[#8B2635]"
                      >
                        {sym}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#D6CEC0] pt-4 text-xs">
                <div className="text-[#6F695F]">
                  <span className="font-semibold text-[#171614]">{featured.source}</span>
                  <span className="mx-1.5">·</span>
                  <span className="font-mono text-[11px]">
                    {formatRelativeWib(featured.publishedAt)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenArticle(featured)}
                  className="inline-flex items-center gap-1 font-semibold text-[#8B2635] underline-offset-4 hover:underline"
                >
                  Baca Ringkas &amp; Istilah
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </>
          ) : (
            <div className="py-12 text-center">
              <p className="font-serif text-lg text-[#3F3B35]">
                Belum ada berita untuk filter ini.
              </p>
              <p className="mt-1 text-xs text-[#6F695F]">
                Ubah filter bahasa ke <strong>Semua</strong> atau pilih kategori lain di bawah.
              </p>
            </div>
          )}
        </article>

        {/* Agenda Ekonomi Penting Column */}
        <aside className="flex flex-col lg:col-span-5 lg:pl-8">
          <div className="border-b border-[#171614] pb-2">
            <h3 className="font-serif text-lg font-bold text-[#171614]">Agenda Ekonomi Penting</h3>
            <p className="text-[11px] text-[#6F695F]">
              Katalis rutin penggerak IHSG, saham global, dan Rupiah
            </p>
          </div>

          <div className="divide-y divide-[#D6CEC0]">
            {ECONOMIC_CALENDAR.map((ev) => (
              <div key={ev.id} className="py-3">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-xs font-bold text-[#171614]">{ev.title}</p>
                  <span
                    className={`shrink-0 font-mono text-[10px] font-semibold uppercase ${
                      ev.impact === 'Tinggi' ? 'text-[#8B2635]' : 'text-[#6F695F]'
                    }`}
                  >
                    Dampak {ev.impact}
                  </span>
                </div>
                <p className="mt-0.5 font-mono text-[10px] text-[#6F695F]">
                  {ev.region} · {ev.scheduleLabel}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#4A463F]">{ev.whyItMatters}</p>
              </div>
            ))}
          </div>
        </aside>
      </div>

      {/* 3. Broadsheet News Directory & Filters */}
      <section className="border-t-2 border-[#171614] pt-6">
        <div className="flex flex-col gap-4 border-b border-[#D6CEC0] pb-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#171614]">
                Berita &amp; Laporan Pasar Terbaru
              </h2>
              <p className="mt-0.5 text-xs text-[#6F695F]">
                Sumber terverifikasi: {sourcesActive.slice(0, 5).join(', ')}
                {sourcesActive.length > 5 ? ` +${sourcesActive.length - 5} lainnya` : ''}
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6F695F]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari IHSG, BBCA, The Fed, Rupiah..."
                className="editorial-input w-full py-1.5 pl-9 pr-3 text-xs placeholder:text-[#8C857B]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Underlined Category Tabs */}
            <div className="flex flex-wrap items-center gap-5">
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
                    className={`inline-flex items-baseline gap-1.5 border-b-2 pb-1.5 text-xs font-semibold transition ${
                      active
                        ? 'border-[#8B2635] text-[#8B2635]'
                        : 'border-transparent text-[#4A463F] hover:text-[#171614]'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span className="font-mono text-[10px] opacity-70">{count}</span>
                  </button>
                );
              })}
            </div>

            {/* Clean Editorial Language Switcher */}
            <div className="flex items-center gap-1 border border-[#D6CEC0] bg-[#FBF8F2] p-0.5 text-[11px]">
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
                  className={`px-2.5 py-1 font-medium transition ${
                    language === lang.id
                      ? 'bg-[#171614] text-[#FBF8F2]'
                      : 'text-[#4A463F] hover:text-[#171614]'
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 3-Column Broadsheet Grid */}
        {gridArticles.length > 0 ? (
          <div className="mt-2 grid grid-cols-1 gap-x-8 md:grid-cols-2 lg:grid-cols-3">
            {gridArticles.map((article) => {
              const isSaved = bookmarkedIds.includes(article.id);
              const impact = explainNewsImpact(article);

              return (
                <article
                  key={article.id}
                  className="group flex flex-col justify-between border-b border-[#D6CEC0] py-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider">
                        <span className="font-bold text-[#8B2635]">
                          {CATEGORY_LABEL[article.category]}
                        </span>
                        <span className="text-[#B8AFA0]">·</span>
                        <span className="text-[#6F695F]">{article.topic}</span>
                        <span className="text-[#B8AFA0]">·</span>
                        <span
                          className={`font-semibold ${
                            impact.tone === 'bull'
                              ? 'text-[#166534]'
                              : impact.tone === 'bear'
                                ? 'text-[#991B1B]'
                                : 'text-[#6F695F]'
                          }`}
                        >
                          {impact.sentimentLabel}
                        </span>
                      </div>

                      <button
                        type="button"
                        aria-label={`Simpan ${article.title}`}
                        onClick={() => onToggleBookmark(article.id)}
                        className={`p-0.5 transition ${
                          isSaved ? 'text-[#8B2635]' : 'text-[#A0988C] hover:text-[#171614]'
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
                      className="mt-2 block text-left"
                    >
                      <h3 className="line-clamp-2 font-serif text-lg font-bold leading-snug text-[#171614] transition group-hover:text-[#8B2635]">
                        {article.title}
                      </h3>
                    </button>

                    <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[#4A463F]">
                      {article.summary}
                    </p>

                    {article.relatedSymbols.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {article.relatedSymbols.map((sym) => (
                          <button
                            key={sym}
                            type="button"
                            onClick={() => handleSymbolClick(sym)}
                            className="border border-[#D6CEC0] bg-[#FBF8F2] px-1.5 py-0.5 font-mono text-[10px] text-[#3F3B35] hover:border-[#171614] hover:text-[#8B2635]"
                          >
                            {sym}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 text-[11px] text-[#6F695F]">
                    <div className="truncate">
                      <span className="font-semibold text-[#3F3B35]">{article.source}</span>
                      <span className="mx-1.5">·</span>
                      <span className="font-mono text-[10px]">
                        {formatRelativeWib(article.publishedAt)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenArticle(article)}
                      className="shrink-0 font-semibold text-[#8B2635] underline-offset-4 hover:underline"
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
            <div className="py-12 text-center text-xs text-[#6F695F]">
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
