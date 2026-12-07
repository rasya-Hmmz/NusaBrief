'use client';

import { useMemo, useRef } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Download, Newspaper, Star } from 'lucide-react';
import type { Candle, MarketAsset, NewsArticle, Timeframe } from '@/lib/types';
import {
  computeTechnicalSummary,
  formatAssetPrice,
  formatCompactNumber,
} from '@/lib/trading-math';
import {
  buildBeginnerAssetInsight,
  explainNewsImpact,
  formatRelativeWib,
} from '@/lib/market-brief';
import { CleanPriceChart } from './CleanPriceChart';
import { safeCsvCell } from '@/lib/security';

interface AssetAnalyticsViewProps {
  assets: MarketAsset[];
  activeAsset: MarketAsset;
  articles: NewsArticle[];
  candles: Candle[];
  timeframe: Timeframe;
  candleSource: string;
  chartLoading: boolean;
  isStarred: boolean;
  onSelectAsset: (symbol: string) => void;
  onTimeframeChange: (tf: Timeframe) => void;
  onToggleFavorite: (symbol: string) => void;
  onOpenArticle: (article: NewsArticle) => void;
}

function formatWibDateTime(unixMs: number, dateOnly = false): string {
  if (dateOnly) {
    return new Date(unixMs).toLocaleDateString('id-ID', {
      timeZone: 'Asia/Jakarta',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }
  return new Date(unixMs).toLocaleString('en-GB', {
    timeZone: 'Asia/Jakarta',
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function AssetAnalyticsView({
  assets,
  activeAsset,
  articles,
  candles,
  timeframe,
  candleSource,
  chartLoading,
  isStarred,
  onSelectAsset,
  onTimeframeChange,
  onToggleFavorite,
  onOpenArticle,
}: AssetAnalyticsViewProps) {
  const chipScrollRef = useRef<HTMLDivElement | null>(null);
  const scrollChips = (dir: -1 | 1) => {
    chipScrollRef.current?.scrollBy({ left: dir * 280, behavior: 'smooth' });
  };

  const stats = useMemo(() => computeTechnicalSummary(candles), [candles]);
  const insight = useMemo(
    () => buildBeginnerAssetInsight(activeAsset, candles, stats),
    [activeAsset, candles, stats]
  );
  const recentCandles = useMemo(() => [...candles].reverse().slice(0, 20), [candles]);

  const { relatedNews, isDirectMatch } = useMemo(() => {
    const symKey = activeAsset.displaySymbol.toUpperCase();
    const nameToken = activeAsset.name.split(' ')[0]?.toLowerCase() ?? '';

    const direct = articles.filter(
      (a) =>
        a.relatedSymbols.some((s) => s.toUpperCase() === symKey) ||
        a.title.toUpperCase().includes(symKey) ||
        (nameToken.length >= 4 && a.title.toLowerCase().includes(nameToken))
    );

    if (direct.length > 0) {
      return { relatedNews: direct.slice(0, 3), isDirectMatch: true };
    }

    const fallbackCat =
      activeAsset.category === 'idx'
        ? 'idx'
        : activeAsset.category === 'global'
          ? 'global'
          : activeAsset.category === 'forex'
            ? 'forex'
            : null;

    const sectorNews = fallbackCat
      ? articles.filter((a) => a.category === fallbackCat)
      : articles;

    return {
      relatedNews: (sectorNews.length > 0 ? sectorNews : articles).slice(0, 3),
      isDirectMatch: false,
    };
  }, [activeAsset, articles]);

  const periodStats = useMemo(() => {
    if (candles.length === 0) return null;
    const avgClose = candles.reduce((s, c) => s + c.close, 0) / candles.length;
    return { avgClose };
  }, [candles]);

  const handleExportOhlcv = () => {
    const header = 'TimestampUTC,TimestampWIB,Open,High,Low,Close,Volume';
    const rows = candles.map((c) =>
      [
        safeCsvCell(new Date(c.time).toISOString()),
        safeCsvCell(`${formatWibDateTime(c.time)} WIB`),
        safeCsvCell(c.open),
        safeCsvCell(c.high),
        safeCsvCell(c.low),
        safeCsvCell(c.close),
        safeCsvCell(c.volume),
      ].join(',')
    );
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeAsset.symbol}-${timeframe}-history.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Instrument Switcher Strip */}
      <div className="editorial-card flex items-center gap-2 rounded-2xl p-2">
        <span className="shrink-0 pl-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#6E6960]">
          Pilih Aset
        </span>
        <button
          type="button"
          onClick={() => scrollChips(-1)}
          aria-label="Geser daftar aset ke kiri"
          className="hidden h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#E5E0D6] bg-[#FAF8F4] text-[#4E4A44] transition hover:border-[#141311] hover:text-[#141311] sm:inline-flex"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </button>
        <div
          ref={chipScrollRef}
          className="flex flex-1 items-center gap-1.5 overflow-x-auto py-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {assets.map((item) => {
            const active = item.symbol === activeAsset.symbol;
            return (
              <button
                key={item.symbol}
                type="button"
                onClick={() => onSelectAsset(item.symbol)}
                className={`shrink-0 rounded-lg px-3 py-1.5 font-mono text-xs transition ${
                  active
                    ? 'bg-[#141311] font-semibold text-[#FAF8F4] shadow-xs'
                    : 'bg-[#F5F3EE] text-[#3C3934] hover:bg-[#EAE5DC]'
                }`}
              >
                {item.displaySymbol}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => scrollChips(1)}
          aria-label="Geser daftar aset ke kanan"
          className="hidden h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#E5E0D6] bg-[#FAF8F4] text-[#4E4A44] transition hover:border-[#141311] hover:text-[#141311] sm:inline-flex"
        >
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Active Asset Masthead */}
      <section className="editorial-card flex flex-wrap items-end justify-between gap-4 rounded-2xl p-5 sm:p-6">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="font-serif text-3xl font-bold tracking-tight text-[#171614]">
              {activeAsset.displaySymbol}
            </h2>
            <span className="border border-[#D6CEC0] bg-[#FBF8F2] px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#4A463F]">
              {activeAsset.exchange}
            </span>
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#6F695F]">
              Sumber: {activeAsset.dataSource}
              {activeAsset.marketTime
                ? ` · Bursa ${formatWibDateTime(Date.parse(activeAsset.marketTime))} WIB`
                : ''}
            </span>
            <button
              type="button"
              onClick={() => onToggleFavorite(activeAsset.symbol)}
              aria-label="Favoritkan aset"
              className="p-1 text-[#8C857B] transition hover:text-[#8B2635]"
            >
              <Star
                className={`h-4 w-4 ${isStarred ? 'fill-[#8B2635] text-[#8B2635]' : ''}`}
              />
            </button>
          </div>
          <p className="mt-1 text-sm text-[#4A463F]">{activeAsset.name}</p>
        </div>

        <div className="text-left sm:text-right">
          <div className="font-mono text-3xl font-bold tracking-tight text-[#171614] tabular-nums">
            {formatAssetPrice(activeAsset.price, activeAsset.category, activeAsset.quoteCurrency)}
          </div>
          <div className="mt-0.5 flex items-center gap-2 sm:justify-end">
            <span
              className={`font-mono text-xs font-bold tabular-nums ${
                activeAsset.changePercent >= 0 ? 'text-[#166534]' : 'text-[#991B1B]'
              }`}
            >
              {activeAsset.changePercent >= 0 ? '+' : ''}
              {activeAsset.changePercent.toFixed(2)}%
            </span>
            <span className="text-[11px] text-[#6F695F]">24 jam terakhir</span>
          </div>
        </div>
      </section>

      {/* Plain-Indonesian 10-Second Beginner Analysis */}
      <section className="editorial-card relative overflow-hidden rounded-2xl p-5 pl-6 sm:p-6 sm:pl-7">
        <span aria-hidden="true" className="absolute inset-y-0 left-0 w-[3px] bg-[#9B1C31]" />
        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#8B2635]">
          Ringkasan Analisis 10 Detik (Bahasa Sederhana)
        </p>
        <p className="text-balance mt-2 font-serif text-lg font-bold leading-snug text-[#171614]">
          {insight.headline}
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4 border-t border-[#EAE5DC] pt-4 md:grid-cols-2 xl:grid-cols-4 xl:divide-x xl:divide-[#EAE5DC]">
          <div className="xl:pr-4">
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#6F695F]">
              Arah Tren
            </p>
            <p
              className={`mt-1 font-mono text-xs font-bold ${
                insight.trend.tone === 'bull'
                  ? 'text-[#166534]'
                  : insight.trend.tone === 'bear'
                    ? 'text-[#991B1B]'
                    : 'text-[#141311]'
              }`}
            >
              {insight.trend.label}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-[#3F3B35]">
              {insight.trend.explanation}
            </p>
          </div>

          <div className="xl:px-4">
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#6F695F]">
              Momentum
            </p>
            <p
              className={`mt-1 font-mono text-xs font-bold ${
                insight.momentum.tone === 'bull'
                  ? 'text-[#166534]'
                  : insight.momentum.tone === 'bear'
                    ? 'text-[#991B1B]'
                    : 'text-[#141311]'
              }`}
            >
              {insight.momentum.label}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-[#3F3B35]">
              {insight.momentum.explanation}
            </p>
          </div>

          <div className="xl:px-4">
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#6F695F]">
              Guncangan
            </p>
            <p className="mt-1 font-mono text-xs font-bold text-[#8B2635]">
              {insight.volatility.label}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-[#3F3B35]">
              {insight.volatility.explanation}
            </p>
          </div>

          <div className="xl:pl-4">
            <div className="flex items-baseline justify-between gap-2">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#6F695F]">
                Posisi Harian
              </p>
              <span className="font-mono text-xs font-bold text-[#171614] tabular-nums">
                {insight.pricePosition.pct}%
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#EDE6D8]">
              <div
                className="h-full rounded-full bg-[#3C3934]"
                style={{ width: `${insight.pricePosition.pct}%` }}
              />
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#3F3B35]">
              <strong className="text-[#171614]">{insight.pricePosition.label}.</strong>{' '}
              {insight.pricePosition.explanation}
            </p>
          </div>
        </div>

        <p className="mt-4 border-t border-[#EAE5DC] pt-3 text-xs leading-relaxed text-[#4A463F]">
          <strong className="text-[#171614]">Catatan Pemula:</strong> {insight.beginnerTip}
        </p>
      </section>

      {/* Clean Price Chart + Explained Key Levels */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <CleanPriceChart
            asset={activeAsset}
            candles={candles}
            timeframe={timeframe}
            onTimeframeChange={onTimeframeChange}
            loading={chartLoading}
            source={candleSource}
          />
        </div>

        <section className="editorial-card flex flex-col justify-between rounded-2xl p-5 xl:col-span-4">
          <div>
            <div className="border-b border-[#171614] pb-2">
              <h3 className="font-serif text-lg font-bold text-[#171614]">
                Angka Penting &amp; Artinya
              </h3>
              <p className="text-[11px] text-[#6F695F]">
                Dihitung dari {candles.length} data grafik ({timeframe})
              </p>
            </div>

            <dl className="mt-4 grid grid-cols-2 gap-3 font-mono text-xs tabular-nums">
              <div className="border-b border-[#D6CEC0] pb-2.5">
                <dt className="font-sans text-[11px] text-[#6F695F]">Tertinggi 24J</dt>
                <dd className="mt-1 font-bold text-[#166534]">
                  {formatAssetPrice(activeAsset.high24h, activeAsset.category, activeAsset.quoteCurrency)}
                </dd>
              </div>
              <div className="border-b border-[#D6CEC0] pb-2.5">
                <dt className="font-sans text-[11px] text-[#6F695F]">Terendah 24J</dt>
                <dd className="mt-1 font-bold text-[#991B1B]">
                  {formatAssetPrice(activeAsset.low24h, activeAsset.category, activeAsset.quoteCurrency)}
                </dd>
              </div>
              <div className="border-b border-[#D6CEC0] pb-2.5">
                <dt className="font-sans text-[11px] text-[#6F695F]">Harga Rata-Rata</dt>
                <dd className="mt-1 font-bold text-[#171614]">
                  {periodStats
                    ? formatAssetPrice(periodStats.avgClose, activeAsset.category, activeAsset.quoteCurrency)
                    : '—'}
                </dd>
              </div>
              <div className="border-b border-[#D6CEC0] pb-2.5">
                <dt className="font-sans text-[11px] text-[#6F695F]">Volume 24J</dt>
                <dd className="mt-1 font-bold text-[#171614]">
                  {formatCompactNumber(activeAsset.volume24h)}
                </dd>
              </div>
            </dl>

            {activeAsset.fiftyTwoWeekLow != null && activeAsset.fiftyTwoWeekHigh != null && (
              <div className="mt-4 rounded-xl border border-[#EAE5DC] bg-[#FAF8F4] p-3">
                {(() => {
                  const lo = activeAsset.fiftyTwoWeekLow!;
                  const hi = activeAsset.fiftyTwoWeekHigh!;
                  const pct52 =
                    hi > lo
                      ? Math.round(Math.max(0, Math.min(100, ((activeAsset.price - lo) / (hi - lo)) * 100)))
                      : 50;
                  return (
                    <>
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-[#141311]">Rentang 1 Tahun (52 Minggu)</span>
                        <span className="font-mono font-bold text-[#9B1C31]">{pct52}%</span>
                      </div>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E5E0D6]">
                        <div className="h-full rounded-full bg-[#141311]" style={{ width: `${pct52}%` }} />
                      </div>
                      <div className="mt-1.5 flex items-center justify-between font-mono text-[10px] text-[#6E6960] tabular-nums">
                        <span>
                          Terendah: {formatAssetPrice(lo, activeAsset.category, activeAsset.quoteCurrency)}
                        </span>
                        <span>
                          Tertinggi: {formatAssetPrice(hi, activeAsset.category, activeAsset.quoteCurrency)}
                        </span>
                      </div>
                    </>
                  );
                })()}
              </div>
            )}
          </div>

          {stats && (
            <div className="mt-4 rounded-xl border border-[#EAE5DC] bg-[#FAF8F4] p-3.5">
              <p className="text-xs font-bold text-[#171614]">
                Batas Harga Harian (Support &amp; Resistance)
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-[#4A463F]">
                <strong className="text-[#166534]">Batas Bawah</strong> = area pembeli sering
                masuk. <strong className="text-[#991B1B]">Batas Atas</strong> = area kenaikan
                sering tertahan.
              </p>

              <div className="mt-3 grid grid-cols-3 gap-2 border-t border-[#D6CEC0] pt-2.5 font-mono text-[11px] tabular-nums">
                <div>
                  <span className="font-sans text-[10px] font-semibold text-[#166534]">
                    Batas Bawah
                  </span>
                  <p className="mt-0.5 font-bold text-[#171614]">
                    {formatAssetPrice(stats.pivots.s1, activeAsset.category, activeAsset.quoteCurrency)}
                  </p>
                </div>
                <div>
                  <span className="font-sans text-[10px] font-semibold text-[#6F695F]">
                    Titik Tengah
                  </span>
                  <p className="mt-0.5 font-bold text-[#171614]">
                    {formatAssetPrice(stats.pivots.pivot, activeAsset.category, activeAsset.quoteCurrency)}
                  </p>
                </div>
                <div>
                  <span className="font-sans text-[10px] font-semibold text-[#991B1B]">
                    Batas Atas
                  </span>
                  <p className="mt-0.5 font-bold text-[#171614]">
                    {formatAssetPrice(stats.pivots.r1, activeAsset.category, activeAsset.quoteCurrency)}
                  </p>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Related News Directly Linked to Active Asset */}
      {relatedNews.length > 0 && (
        <section className="editorial-card rounded-2xl p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EAE5DC] pb-3.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FAF8F4] text-[#9B1C31] ring-1 ring-[#E5E0D6]">
                <Newspaper className="h-4 w-4" />
              </div>
              <div>
                <h3 className="font-serif text-lg font-bold text-[#141311]">
                  {isDirectMatch
                    ? `Berita Terbaru Terkait ${activeAsset.displaySymbol}`
                    : `Berita Sektor Terkait ${activeAsset.displaySymbol}`}
                </h3>
                <p className="text-[11px] text-[#6E6960]">
                  Baca berita pemicunya sambil mencocokkan dengan pergerakan grafik di atas
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            {relatedNews.map((article) => {
              const impact = explainNewsImpact(article);
              return (
                <article
                  key={article.id}
                  className="group flex flex-col justify-between rounded-xl border border-[#EAE5DC] bg-[#FAF8F4] p-4 transition hover:border-[#141311] hover:bg-white"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded bg-white px-2 py-0.5 text-[10px] font-semibold text-[#4E4A44] ring-1 ring-[#EAE5DC]">
                        {article.topic}
                      </span>
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-semibold ${
                          impact.tone === 'bull'
                            ? 'bg-[#E6F4EA] text-[#14532D]'
                            : impact.tone === 'bear'
                              ? 'bg-[#FCEAEA] text-[#991B1B]'
                              : 'bg-white text-[#6E6960]'
                        }`}
                      >
                        {impact.sentimentLabel}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenArticle(article)}
                      className="mt-2.5 block text-left"
                    >
                      <h4 className="text-balance line-clamp-2 font-serif text-base font-bold leading-snug text-[#141311] group-hover:text-[#9B1C31]">
                        {article.title}
                      </h4>
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#EAE5DC] pt-2.5 text-[11px] text-[#6E6960]">
                    <span className="truncate font-medium text-[#3C3934]">
                      {article.source} · {formatRelativeWib(article.publishedAt)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenArticle(article)}
                      className="inline-flex shrink-0 items-center gap-0.5 font-semibold text-[#9B1C31] hover:underline"
                    >
                      Pahami
                      <ArrowUpRight className="h-3 w-3" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Historical Price Dataset Table */}
      <section className="editorial-card rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-3 pb-3">
          <div>
            <h3 className="font-serif text-xl font-bold text-[#171614]">
              Tabel Riwayat Harga ({activeAsset.displaySymbol} · {timeframe})
            </h3>
            <p className="text-xs text-[#6F695F]">
              Catatan harga historis dalam WIB (UTC+7) · Menampilkan {recentCandles.length} dari{' '}
              {candles.length} data
            </p>
          </div>

          <button
            type="button"
            onClick={handleExportOhlcv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#141311] bg-[#FAF8F4] px-3 py-1.5 text-xs font-semibold text-[#141311] transition hover:bg-[#141311] hover:text-[#FAF8F4]"
          >
            <Download className="h-3.5 w-3.5" />
            Unduh Riwayat CSV
          </button>
        </div>

        <div className="max-h-[348px] overflow-auto rounded-xl border border-[#EAE5DC] bg-white">
          <table className="w-full min-w-[680px] border-collapse text-left">
            <thead className="sticky top-0 bg-[#EDE6D8]">
              <tr className="border-b border-[#D6CEC0] font-mono text-[10px] uppercase tracking-wider text-[#4A463F]">
                <th className="py-2.5 pl-3 pr-3">
                  {timeframe === '1d' ? 'Tanggal' : 'Waktu (WIB)'}
                </th>
                <th className="px-3 py-2.5 text-right">Pembukaan</th>
                <th className="px-3 py-2.5 text-right">Tertinggi</th>
                <th className="px-3 py-2.5 text-right">Terendah</th>
                <th className="px-3 py-2.5 text-right">Penutupan</th>
                <th className="px-3 py-2.5 text-right">Perubahan</th>
                <th className="py-2.5 pl-3 pr-3 text-right">Volume</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAE5DC] font-mono text-xs tabular-nums">
              {recentCandles.map((c, idx) => {
                const barChange = c.open > 0 ? ((c.close - c.open) / c.open) * 100 : 0;
                const isUp = barChange >= 0;
                return (
                  <tr key={`${c.time}-${idx}`} className="hover:bg-[#FAF8F4]">
                    <td className="py-2.5 pl-3 pr-3 text-[#4A463F]">
                      {formatWibDateTime(c.time, timeframe === '1d')}
                    </td>
                    <td className="px-3 py-2 text-right text-[#4A463F]">
                      {formatAssetPrice(c.open, activeAsset.category, activeAsset.quoteCurrency)}
                    </td>
                    <td className="px-3 py-2 text-right text-[#166534]">
                      {formatAssetPrice(c.high, activeAsset.category, activeAsset.quoteCurrency)}
                    </td>
                    <td className="px-3 py-2 text-right text-[#991B1B]">
                      {formatAssetPrice(c.low, activeAsset.category, activeAsset.quoteCurrency)}
                    </td>
                    <td className="px-3 py-2 text-right font-bold text-[#171614]">
                      {formatAssetPrice(c.close, activeAsset.category, activeAsset.quoteCurrency)}
                    </td>
                    <td
                      className={`px-3 py-2 text-right font-semibold ${
                        isUp ? 'text-[#166534]' : 'text-[#991B1B]'
                      }`}
                    >
                      {isUp ? '+' : ''}
                      {barChange.toFixed(2)}%
                    </td>
                    <td className="py-2 pl-3 pr-3 text-right text-[#6F695F]">
                      {formatCompactNumber(c.volume)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
