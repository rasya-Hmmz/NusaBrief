'use client';

import { useEffect, useMemo, useState } from 'react';
import { Bookmark, BookmarkCheck, BookOpen, Check, Copy, ExternalLink, X } from 'lucide-react';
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
  const [imgFailed, setImgFailed] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setExpandedTerm(null);
    setImgFailed(false);
    setCopied(false);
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

  const handleCopySummary = async () => {
    const shareText = [
      article.title,
      `Sumber: ${article.source} (${formatRelativeWib(article.publishedAt)})`,
      '',
      `Artinya Buat Pasar: ${impact.takeaway}`,
      '',
      `Baca selengkapnya: ${article.url}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#141311]/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Panel Baca Cepat Berita"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-xl flex-col bg-[#FFFFFF] text-[#141311] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-[#EAE5DC] px-6 py-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-[#141311] px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[#FAF8F4]">
              {CATEGORY_LABEL[article.category]}
            </span>
            <span className="rounded-md bg-[#F5F3EE] px-2 py-0.5 text-[11px] font-semibold text-[#4E4A44]">
              {article.topic}
            </span>
            <span
              className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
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
            onClick={onClose}
            aria-label="Tutup panel baca"
            className="rounded-lg p-1.5 text-[#6E6960] transition hover:bg-[#F5F3EE] hover:text-[#141311]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {article.imageUrl && !imgFailed && (
            <div className="mb-5 overflow-hidden rounded-xl bg-[#EAE5DC]">
              <img
                src={article.imageUrl}
                alt={article.title}
                onError={() => setImgFailed(true)}
                className="aspect-[16/9] w-full object-cover outline-1 -outline-offset-1 outline-black/10"
              />
            </div>
          )}

          <div className="text-xs text-[#6E6960]">
            <span className="font-semibold text-[#141311]">{article.source}</span>
            <span className="mx-1.5">·</span>
            <span className="font-mono text-[11px]">{formatRelativeWib(article.publishedAt)}</span>
          </div>

          <h2 className="text-balance mt-2.5 font-serif text-2xl font-bold leading-snug text-[#141311]">
            {article.title}
          </h2>

          {/* Plain-Indonesian Takeaway */}
          <div className="mt-5 rounded-xl border-l-4 border-[#9B1C31] bg-[#FAF8F4] px-4 py-3.5 ring-1 ring-[#EAE5DC]">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#9B1C31]">
              Artinya Buat Pasar &amp; Pemula
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-[#141311]">{impact.takeaway}</p>
            <p className="mt-2 border-t border-[#EAE5DC] pt-2 text-[11px] text-[#4E4A44]">
              <strong>Yang bisa dipantau:</strong> {impact.watchHint}
            </p>
          </div>

          {/* Original RSS Summary */}
          <div className="mt-5 rounded-xl bg-[#F5F3EE] p-4">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#6E6960]">
              Ringkasan {article.source} ({article.language.toUpperCase()})
            </p>
            <p className="text-pretty mt-2 text-sm leading-relaxed text-[#3C3934]">
              {article.summary}
            </p>
          </div>

          {/* Detected Glossary Terms */}
          {detectedTerms.length > 0 && (
            <div className="mt-5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#141311]">
                <BookOpen className="h-3.5 w-3.5 text-[#9B1C31]" />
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
                      className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                        active
                          ? 'border-[#141311] bg-[#141311] text-white'
                          : 'border-[#E5E0D6] bg-[#FAF8F4] text-[#141311] hover:border-[#141311]'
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
                    <div className="mt-3 rounded-xl border border-[#E5E0D6] bg-[#FAF8F4] p-3.5 text-xs">
                      <p className="font-serif text-sm font-bold text-[#9B1C31]">{chosen.term}</p>
                      <p className="mt-1 font-semibold text-[#141311]">{chosen.short}</p>
                      <p className="mt-1 text-[11px] leading-relaxed text-[#4E4A44]">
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
              <p className="text-xs font-bold text-[#141311]">Pergerakan Aset Terkait</p>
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
                      className="flex items-center justify-between rounded-xl border border-[#E5E0D6] bg-[#FAF8F4] px-3.5 py-2.5 text-left transition hover:border-[#141311] hover:bg-white"
                    >
                      <div>
                        <p className="font-mono text-xs font-bold text-[#141311]">
                          {asset.displaySymbol}
                        </p>
                        <p className="text-[11px] text-[#6E6960]">{asset.name}</p>
                      </div>
                      <div className="text-right font-mono tabular-nums">
                        <p className="text-xs font-bold text-[#141311]">
                          {formatAssetPrice(asset.price, asset.category, asset.quoteCurrency)}
                        </p>
                        <p
                          className={`text-[11px] font-semibold ${
                            isUp ? 'text-[#15803D]' : 'text-[#B91C1C]'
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

          <p className="mt-6 text-[11px] leading-relaxed text-[#6E6960]">
            Catatan: Penjelasan konteks di atas disusun untuk membantu pemahaman pembaca umum,
            bukan rekomendasi beli atau jual.
          </p>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[#EAE5DC] bg-[#FAF8F4] px-6 py-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleBookmark(article.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                isBookmarked
                  ? 'border-[#9B1C31]/30 bg-[#FCEAEA] text-[#9B1C31]'
                  : 'border-[#E5E0D6] bg-white text-[#3C3934] hover:border-[#141311] hover:text-[#141311]'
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
                  Simpan
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => void handleCopySummary()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E0D6] bg-white px-3 py-2 text-xs font-semibold text-[#3C3934] transition hover:border-[#141311] hover:text-[#141311]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#15803D]" />
                  <span className="text-[#15803D]">Tersalin</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Salin Ringkasan</span>
                </>
              )}
            </button>
          </div>

          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#141311] px-4 py-2 text-xs font-semibold text-[#FAF8F4] transition hover:bg-[#9B1C31]"
          >
            Baca di {article.source}
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
