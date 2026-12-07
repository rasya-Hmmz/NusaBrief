'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Newspaper, Search, TrendingUp, X } from 'lucide-react';
import type { MarketAsset, NewsArticle } from '@/lib/types';
import { formatRelativeWib, MARKET_GLOSSARY } from '@/lib/market-brief';
import { formatAssetPrice } from '@/lib/trading-math';

interface CommandSearchModalProps {
  open: boolean;
  assets: MarketAsset[];
  articles: NewsArticle[];
  onClose: () => void;
  onSelectAsset: (symbol: string) => void;
  onOpenArticle: (article: NewsArticle) => void;
  onOpenGlossary: () => void;
}

export function CommandSearchModal({
  open,
  assets,
  articles,
  onClose,
  onSelectAsset,
  onOpenArticle,
  onOpenGlossary,
}: CommandSearchModalProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    const t = window.setTimeout(() => inputRef.current?.focus(), 20);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const { matchedAssets, matchedArticles, matchedTerms } = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return {
        matchedAssets: assets.slice(0, 5),
        matchedArticles: articles.slice(0, 4),
        matchedTerms: MARKET_GLOSSARY.slice(0, 3),
      };
    }

    return {
      matchedAssets: assets
        .filter(
          (a) =>
            a.displaySymbol.toLowerCase().includes(q) ||
            a.name.toLowerCase().includes(q) ||
            a.exchange.toLowerCase().includes(q)
        )
        .slice(0, 6),
      matchedArticles: articles
        .filter(
          (n) =>
            n.title.toLowerCase().includes(q) ||
            n.summary.toLowerCase().includes(q) ||
            n.source.toLowerCase().includes(q) ||
            n.topic.toLowerCase().includes(q) ||
            n.relatedSymbols.some((s) => s.toLowerCase().includes(q))
        )
        .slice(0, 5),
      matchedTerms: MARKET_GLOSSARY.filter(
        (g) =>
          g.term.toLowerCase().includes(q) ||
          g.short.toLowerCase().includes(q) ||
          g.detail.toLowerCase().includes(q)
      ).slice(0, 4),
    };
  }, [assets, articles, query]);

  if (!open) return null;

  const hasAny =
    matchedAssets.length > 0 || matchedArticles.length > 0 || matchedTerms.length > 0;

  return (
    <div
      className="animate-backdrop-enter fixed inset-0 z-50 flex items-start justify-center bg-[#141311]/60 px-4 pt-16 backdrop-blur-[2px] sm:pt-24"
      role="dialog"
      aria-modal="true"
      aria-label="Pencarian Cepat NusaBrief"
      onClick={onClose}
    >
      <div
        className="animate-modal-enter editorial-card flex max-h-[75vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-[#FFFFFF] text-[#141311] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Header */}
        <div className="flex items-center gap-3 border-b border-[#EAE5DC] px-4 py-3.5">
          <Search className="h-4 w-4 shrink-0 text-[#9B1C31]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari saham (BBCA, NVDA), kurs (USD/IDR), berita, atau istilah (BI Rate, DXY)..."
            className="w-full bg-transparent text-sm text-[#141311] outline-none placeholder:text-[#8C857B]"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pencarian"
            className="rounded-md p-1 text-[#6E6960] hover:bg-[#F5F3EE] hover:text-[#141311]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Results */}
        <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-5">
          {/* 1. Assets */}
          {matchedAssets.length > 0 && (
            <div>
              <p className="mb-2 flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#6E6960]">
                <TrendingUp className="h-3.5 w-3.5 text-[#9B1C31]" />
                <span>Saham, Indeks &amp; Forex Live</span>
              </p>
              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {matchedAssets.map((a) => {
                  const isUp = a.changePercent >= 0;
                  return (
                    <button
                      key={a.symbol}
                      type="button"
                      onClick={() => {
                        onClose();
                        onSelectAsset(a.symbol);
                      }}
                      className="flex items-center justify-between rounded-xl border border-[#EAE5DC] bg-[#FAF8F4] px-3 py-2 text-left transition hover:border-[#141311]"
                    >
                      <div className="min-w-0 pr-2">
                        <p className="font-mono text-xs font-bold text-[#141311]">
                          {a.displaySymbol}
                        </p>
                        <p className="truncate text-[11px] text-[#6E6960]">{a.name}</p>
                      </div>
                      <div className="shrink-0 text-right font-mono tabular-nums">
                        <p className="text-xs font-bold text-[#141311]">
                          {formatAssetPrice(a.price, a.category, a.quoteCurrency)}
                        </p>
                        <p
                          className={`text-[10px] font-semibold ${
                            isUp ? 'text-[#15803D]' : 'text-[#B91C1C]'
                          }`}
                        >
                          {isUp ? '+' : ''}
                          {a.changePercent.toFixed(2)}%
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 2. News */}
          {matchedArticles.length > 0 && (
            <div>
              <p className="mb-2 flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#6E6960]">
                <Newspaper className="h-3.5 w-3.5 text-[#9B1C31]" />
                <span>Berita Terbaru</span>
              </p>
              <div className="divide-y divide-[#EFECE4] rounded-xl border border-[#EAE5DC] bg-[#FAF8F4]">
                {matchedArticles.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenArticle(n);
                    }}
                    className="flex w-full flex-col gap-0.5 px-3.5 py-2.5 text-left transition hover:bg-[#EAE5DC]/60"
                  >
                    <p className="line-clamp-1 font-serif text-sm font-bold text-[#141311]">
                      {n.title}
                    </p>
                    <p className="text-[11px] text-[#6E6960]">
                      {n.source} · {n.topic} · {formatRelativeWib(n.publishedAt)}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 3. Glossary */}
          {matchedTerms.length > 0 && (
            <div>
              <div className="mb-2 flex items-center justify-between">
                <p className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#6E6960]">
                  <BookOpen className="h-3.5 w-3.5 text-[#9B1C31]" />
                  <span>Kamus Istilah Pasar</span>
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenGlossary();
                  }}
                  className="text-[11px] font-semibold text-[#9B1C31] hover:underline"
                >
                  Lihat semua kamus →
                </button>
              </div>
              <div className="space-y-1.5">
                {matchedTerms.map((g) => (
                  <div
                    key={g.term}
                    className="rounded-xl border border-[#EAE5DC] bg-[#FAF8F4] px-3.5 py-2.5"
                  >
                    <p className="font-serif text-xs font-bold text-[#141311]">{g.term}</p>
                    <p className="mt-0.5 text-xs text-[#4E4A44]">{g.short}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!hasAny && (
            <p className="py-10 text-center text-xs text-[#6E6960]">
              Tidak ditemukan hasil untuk &ldquo;{query}&rdquo;. Coba kata kunci seperti{' '}
              <strong>BBCA</strong>, <strong>IHSG</strong>, <strong>Rupiah</strong>, atau{' '}
              <strong>BI Rate</strong>.
            </p>
          )}
        </div>

        {/* Footer Hints */}
        <div className="flex items-center justify-between border-t border-[#EAE5DC] bg-[#FAF8F4] px-4 py-2.5 text-[11px] text-[#6E6960]">
          <span>Pencarian gabungan: Saham · Forex · Berita · Kamus</span>
          <span className="font-mono text-[10px]">ESC untuk tutup</span>
        </div>
      </div>
    </div>
  );
}
