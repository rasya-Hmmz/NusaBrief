'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Clock,
  ExternalLink,
  Lightbulb,
  TrendingDown,
  TrendingUp,
  X,
} from 'lucide-react';
import type { MarketAsset, NewsArticle } from '@/lib/types';
import {
  detectGlossaryTermsInText,
  explainNewsImpact,
  formatRelativeWib,
} from '@/lib/market-brief';
import { formatAssetPrice } from '@/lib/trading-math';

interface NewsReaderDrawerProps {
  article: NewsArticle | null;
  assets: MarketAsset[];
  isBookmarked: boolean;
  onClose: () => void;
  onToggleBookmark: (id: string) => void;
  onInspectAsset: (symbol: string) => void;
}

const CATEGORY_LABEL: Record<NewsArticle['category'], string> = {
  idx: 'Saham IDX',
  global: 'Saham Global',
  forex: 'Forex',
};

export function NewsReaderDrawer({
  article,
  assets,
  isBookmarked,
  onClose,
  onToggleBookmark,
  onInspectAsset,
}: NewsReaderDrawerProps) {
  const [expandedTerm, setExpandedTerm] = useState<string | null>(null);

  useEffect(() => {
    setExpandedTerm(null);
  }, [article?.id]);

  useEffect(() => {
    if (!article) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [article, onClose]);

  const impact = useMemo(() => (article ? explainNewsImpact(article) : null), [article]);
  const detectedTerms = useMemo(
    () => (article ? detectGlossaryTermsInText(`${article.title} ${article.summary}`) : []),
    [article]
  );

  if (!article || !impact) return null;

  const matchedAssets = article.relatedSymbols
    .map((sym) =>
      assets.find(
        (a) =>
          a.displaySymbol.toUpperCase() === sym.toUpperCase() ||
          a.symbol.toUpperCase() === sym.toUpperCase()
      )
    )
    .filter((a): a is MarketAsset => Boolean(a));

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Panel Baca Cepat Berita"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-xl flex-col border-l border-slate-400/15 bg-[#111722] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-slate-400/10 px-5 py-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md border border-sky-400/30 bg-sky-400/10 px-2 py-0.5 text-[11px] font-semibold text-sky-300">
              {CATEGORY_LABEL[article.category]}
            </span>
            <span className="rounded-md border border-slate-400/15 bg-slate-800/80 px-2 py-0.5 text-[11px] text-slate-300">
              {article.topic}
            </span>
            <span
              className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                impact.tone === 'bull'
                  ? 'bg-emerald-500/15 text-emerald-300'
                  : impact.tone === 'bear'
                    ? 'bg-rose-500/15 text-rose-300'
                    : 'bg-slate-800 text-slate-300'
              }`}
            >
              {impact.sentimentLabel}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panel baca"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="font-semibold text-slate-200">{article.source}</span>
            <span>·</span>
            <span className="inline-flex items-center gap-1 font-mono text-[11px]">
              <Clock className="h-3 w-3" />
              {formatRelativeWib(article.publishedAt)}
            </span>
          </div>

          <h2 className="mt-3 text-lg font-bold leading-snug text-slate-50 sm:text-xl">
            {article.title}
          </h2>

          {/* Plain-Indonesian Takeaway for Beginners */}
          <div className="mt-4 rounded-xl border border-sky-400/25 bg-sky-500/[0.08] p-4">
            <div className="flex items-center gap-1.5 text-xs font-bold text-sky-300">
              <Lightbulb className="h-4 w-4" />
              <span>Artinya Buat Pasar &amp; Pemula</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-100">{impact.takeaway}</p>
            <p className="mt-2 border-t border-sky-400/15 pt-2 text-[11px] text-sky-200/90">
              <strong>Yang bisa dipantau:</strong> {impact.watchHint}
            </p>
          </div>

          {/* Original RSS Summary */}
          <div className="mt-4 rounded-xl border border-slate-400/10 bg-[#151C28] p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Ringkasan dari {article.source} ({article.language.toUpperCase()})
            </p>
            <p className="mt-2 text-sm leading-relaxed text-slate-200">{article.summary}</p>
          </div>

          {/* Detected Glossary Terms in this Article */}
          {detectedTerms.length > 0 && (
            <div className="mt-5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
                <BookOpen className="h-3.5 w-3.5 text-sky-400" />
                <span>Istilah Pasar di Berita Ini (Klik untuk lihat artinya)</span>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {detectedTerms.map((g) => {
                  const active = expandedTerm === g.term;
                  return (
                    <button
                      key={g.term}
                      type="button"
                      onClick={() => setExpandedTerm(active ? null : g.term)}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                        active
                          ? 'border-sky-400/50 bg-sky-400/15 text-sky-200'
                          : 'border-slate-400/15 bg-[#0D1119] text-slate-300 hover:border-sky-400/35'
                      }`}
                    >
                      {g.term}
                    </button>
                  );
                })}
              </div>

              {expandedTerm &&
                (() => {
                  const chosen = detectedTerms.find((g) => g.term === expandedTerm);
                  if (!chosen) return null;
                  return (
                    <div className="mt-2.5 rounded-xl border border-slate-400/15 bg-[#0D1119] p-3 text-xs">
                      <p className="font-semibold text-sky-300">{chosen.term}</p>
                      <p className="mt-1 text-slate-200">{chosen.short}</p>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                        {chosen.detail}
                      </p>
                    </div>
                  );
                })()}
            </div>
          )}

          {/* Related Live Market Quotes */}
          {matchedAssets.length > 0 && (
            <div className="mt-5">
              <p className="text-xs font-semibold text-slate-300">
                Cek Pergerakan &amp; Analisis Aset Terkait
              </p>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {matchedAssets.map((asset) => {
                  const isUp = asset.changePercent >= 0;
                  return (
                    <button
                      key={asset.symbol}
                      type="button"
                      onClick={() => {
                        onClose();
                        onInspectAsset(asset.symbol);
                      }}
                      className="flex items-center justify-between rounded-xl border border-slate-400/10 bg-[#0D1119] px-3.5 py-2.5 text-left transition hover:border-sky-400/35"
                    >
                      <div>
                        <p className="font-mono text-xs font-semibold text-slate-100">
                          {asset.displaySymbol}
                        </p>
                        <p className="text-[11px] text-slate-400">{asset.name}</p>
                      </div>
                      <div className="text-right font-mono tabular-nums">
                        <p className="text-xs font-semibold text-slate-100">
                          {formatAssetPrice(asset.price, asset.category, asset.quoteCurrency)}
                        </p>
                        <p
                          className={`inline-flex items-center gap-0.5 text-[11px] font-medium ${
                            isUp ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          {isUp ? (
                            <TrendingUp className="h-3 w-3" />
                          ) : (
                            <TrendingDown className="h-3 w-3" />
                          )}
                          {isUp ? '+' : ''}
                          {asset.changePercent.toFixed(2)}%
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <p className="mt-5 text-[11px] leading-relaxed text-slate-500">
            Catatan: Ringkasan konteks di atas bersifat edukatif untuk membantu memahami berita,
            bukan rekomendasi beli atau jual.
          </p>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between gap-3 border-t border-slate-400/10 bg-[#0F141C] px-5 py-4">
          <button
            type="button"
            onClick={() => onToggleBookmark(article.id)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition ${
              isBookmarked
                ? 'border-amber-400/35 bg-amber-400/10 text-amber-300'
                : 'border-slate-400/15 bg-[#151C28] text-slate-300 hover:text-slate-100'
            }`}
          >
            {isBookmarked ? (
              <>
                <BookmarkCheck className="h-4 w-4" />
                Tersimpan
              </>
            ) : (
              <>
                <Bookmark className="h-4 w-4" />
                Simpan Bacaan
              </>
            )}
          </button>

          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-sky-400"
          >
            Baca di {article.source}
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
