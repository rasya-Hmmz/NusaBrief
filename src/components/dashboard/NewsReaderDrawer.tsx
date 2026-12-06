'use client';

import { useEffect, useMemo, useState } from 'react';
import { Bookmark, BookmarkCheck, BookOpen, ExternalLink, X } from 'lucide-react';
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
      className="fixed inset-0 z-50 flex justify-end bg-[#171614]/50"
      role="dialog"
      aria-modal="true"
      aria-label="Panel Baca Cepat Berita"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-xl flex-col border-l-2 border-[#171614] bg-[#FBF8F2] text-[#171614] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-[#D6CEC0] px-6 py-4">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-wider">
            <span className="font-bold text-[#8B2635]">{CATEGORY_LABEL[article.category]}</span>
            <span className="text-[#B8AFA0]">/</span>
            <span className="text-[#4A463F]">{article.topic}</span>
            <span className="text-[#B8AFA0]">/</span>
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
            onClick={onClose}
            aria-label="Tutup panel baca"
            className="p-1 text-[#6F695F] transition hover:text-[#171614]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          <div className="text-xs text-[#6F695F]">
            <span className="font-semibold text-[#171614]">{article.source}</span>
            <span className="mx-1.5">·</span>
            <span className="font-mono text-[11px]">{formatRelativeWib(article.publishedAt)}</span>
          </div>

          <h2 className="mt-3 font-serif text-2xl font-bold leading-snug text-[#171614]">
            {article.title}
          </h2>

          {/* Plain-Indonesian Takeaway for Beginners */}
          <div className="mt-5 border-l-4 border-[#8B2635] bg-[#EDE6D8] px-4 py-3.5">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#8B2635]">
              Artinya Buat Pasar &amp; Pemula
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-[#171614]">{impact.takeaway}</p>
            <p className="mt-2 border-t border-[#D6CEC0] pt-2 text-[11px] text-[#3F3B35]">
              <strong>Yang bisa dipantau:</strong> {impact.watchHint}
            </p>
          </div>

          {/* Original RSS Summary */}
          <div className="mt-5 border-t border-[#D6CEC0] pt-4">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#6F695F]">
              Kutipan Ringkasan {article.source} ({article.language.toUpperCase()})
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[#3F3B35]">{article.summary}</p>
          </div>

          {/* Detected Glossary Terms */}
          {detectedTerms.length > 0 && (
            <div className="mt-6 border-t border-[#D6CEC0] pt-4">
              <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#171614]">
                <BookOpen className="h-3.5 w-3.5 text-[#8B2635]" />
                <span>Istilah di Berita Ini (Klik untuk lihat arti)</span>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {detectedTerms.map((g) => {
                  const active = expandedTerm === g.term;
                  return (
                    <button
                      key={g.term}
                      type="button"
                      onClick={() => setExpandedTerm(active ? null : g.term)}
                      className={`border px-2.5 py-1 text-xs font-medium transition ${
                        active
                          ? 'border-[#171614] bg-[#171614] text-[#FBF8F2]'
                          : 'border-[#D6CEC0] bg-[#F6F1E7] text-[#171614] hover:border-[#171614]'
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
                    <div className="mt-3 border border-[#D6CEC0] bg-[#F6F1E7] p-3.5 text-xs">
                      <p className="font-serif text-sm font-bold text-[#8B2635]">{chosen.term}</p>
                      <p className="mt-1 font-medium text-[#171614]">{chosen.short}</p>
                      <p className="mt-1 text-[11px] leading-relaxed text-[#4A463F]">
                        {chosen.detail}
                      </p>
                    </div>
                  );
                })()}
            </div>
          )}

          {/* Related Live Market Quotes */}
          {matchedAssets.length > 0 && (
            <div className="mt-6 border-t border-[#D6CEC0] pt-4">
              <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#171614]">
                Pergerakan Aset Terkait
              </p>
              <div className="mt-2.5 divide-y divide-[#D6CEC0] border border-[#D6CEC0] bg-[#F6F1E7]">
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
                      className="flex w-full items-center justify-between px-3.5 py-2.5 text-left transition hover:bg-[#EDE6D8]"
                    >
                      <div>
                        <p className="font-mono text-xs font-bold text-[#171614]">
                          {asset.displaySymbol}
                        </p>
                        <p className="text-[11px] text-[#6F695F]">{asset.name}</p>
                      </div>
                      <div className="text-right font-mono tabular-nums">
                        <p className="text-xs font-bold text-[#171614]">
                          {formatAssetPrice(asset.price, asset.category, asset.quoteCurrency)}
                        </p>
                        <p
                          className={`text-[11px] font-semibold ${
                            isUp ? 'text-[#166534]' : 'text-[#991B1B]'
                          }`}
                        >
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

          <p className="mt-6 text-[11px] leading-relaxed text-[#6F695F]">
            Catatan: Penjelasan konteks di atas disusun untuk membantu pemahaman pembaca umum,
            bukan rekomendasi beli atau jual.
          </p>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between gap-3 border-t border-[#D6CEC0] bg-[#F6F1E7] px-6 py-4">
          <button
            type="button"
            onClick={() => onToggleBookmark(article.id)}
            className={`inline-flex items-center gap-1.5 border px-3.5 py-2 text-xs font-semibold transition ${
              isBookmarked
                ? 'border-[#8B2635] bg-[#8B2635]/10 text-[#8B2635]'
                : 'border-[#D6CEC0] bg-[#FBF8F2] text-[#3F3B35] hover:border-[#171614] hover:text-[#171614]'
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
            className="inline-flex items-center gap-1.5 bg-[#171614] px-4 py-2 text-xs font-semibold text-[#FBF8F2] transition hover:bg-[#8B2635]"
          >
            Baca di {article.source}
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
