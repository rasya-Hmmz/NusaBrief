'use client';

import { useEffect } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  Clock,
  ExternalLink,
  TrendingDown,
  TrendingUp,
  X,
} from 'lucide-react';
import type { MarketAsset, NewsArticle } from '@/lib/types';
import { formatRelativeWib } from '@/lib/market-brief';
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
  useEffect(() => {
    if (!article) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [article, onClose]);

  if (!article) return null;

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
            <span className="rounded-md border border-slate-400/15 bg-[#0D1119] px-1.5 py-0.5 font-mono text-[10px] uppercase text-slate-400">
              {article.language}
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

          <div className="mt-4 rounded-xl border border-slate-400/10 bg-[#151C28] p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-sky-300">
              Ringkasan Berita
            </p>
            <p className="mt-2 text-sm leading-relaxed text-slate-200">{article.summary}</p>
          </div>

          {matchedAssets.length > 0 && (
            <div className="mt-5">
              <p className="text-xs font-semibold text-slate-300">
                Pergerakan Pasar Terkait Berita Ini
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
            Ringkasan di atas diambil langsung dari feed RSS resmi {article.source}. Untuk membaca
            isi laporan secara utuh beserta grafik/kutipan lengkap, silakan buka halaman penerbit
            asli di bawah.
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
