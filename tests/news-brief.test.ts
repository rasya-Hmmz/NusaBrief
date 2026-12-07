import { describe, expect, it } from 'vitest';
import {
  classifyNewsTopic,
  detectRelatedSymbols,
  isSafeHttpUrl,
  parseRssItems,
  stripHtml,
} from '@/lib/news-feed';
import {
  buildBeginnerAssetInsight,
  buildDailyBriefing,
  buildShareableBriefingText,
  calculateDcaSimulation,
  calculateIdxLotScenario,
  detectGlossaryTermsInText,
  explainNewsImpact,
  formatRelativeWib,
} from '@/lib/market-brief';
import { computeTechnicalSummary } from '@/lib/trading-math';
import { checkRateLimit } from '@/lib/rate-limit';
import type { Candle, MarketAsset, NewsArticle } from '@/lib/types';

describe('News feed parser and classifier', () => {
  it('parses RSS items, strips HTML, decodes entities, and rejects unsafe URLs', () => {
    const sampleXml = `
      <rss version="2.0"><channel>
        <item>
          <title><![CDATA[IHSG &amp; Saham BBCA Menguat Jelang RDG BI Rate]]></title>
          <link>https://www.cnbcindonesia.com/market/2026/ihsg-bbca</link>
          <description><![CDATA[<p>Indeks <b>IHSG</b> naik tipis bersama saham BBCA dan BBRI.</p>]]></description>
          <pubDate>Thu, 03 Dec 2026 08:00:00 GMT</pubDate>
        </item>
        <item>
          <title>Unsafe Link Article Should Be Ignored</title>
          <link>javascript:alert(1)</link>
          <description>Bad protocol</description>
        </item>
      </channel></rss>
    `;

    const items = parseRssItems(sampleXml, {
      name: 'CNBC Indonesia',
      defaultCategory: 'idx',
      language: 'id',
      maxItems: 5,
    });

    expect(items).toHaveLength(1);
    expect(items[0].title).toBe('IHSG & Saham BBCA Menguat Jelang RDG BI Rate');
    expect(items[0].summary).toContain('Indeks IHSG naik tipis');
    expect(items[0].summary).not.toContain('<b>');
    expect(items[0].topic).toBe('Bank Sentral');
    expect(items[0].relatedSymbols).toContain('IHSG');
    expect(items[0].relatedSymbols).toContain('BBCA');
  });

  it('validates only http and https URLs', () => {
    expect(isSafeHttpUrl('https://finance.yahoo.com/news/1')).toBe(true);
    expect(isSafeHttpUrl('http://example.com/a')).toBe(true);
    expect(isSafeHttpUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeHttpUrl('data:text/html,hi')).toBe(false);
  });

  it('classifies topics and detects related market symbols accurately', () => {
    expect(classifyNewsTopic('Rupiah melemah terhadap Dolar AS', 'idx')).toBe('Rupiah & FX');
    expect(classifyNewsTopic('NVIDIA earnings beat Wall Street forecast', 'global')).toBe('Emiten');
    expect(detectRelatedSymbols('EUR/USD rallies as DXY pulls back')).toEqual(['EUR/USD', 'DXY']);
    expect(stripHtml('<p>Harga &quot;Emas&quot; naik</p>')).toBe('Harga "Emas" naik');
  });
});

describe('Market briefing & WIB formatter', () => {
  it('generates a plain-Indonesian daily briefing from live market assets', () => {
    const sampleAssets: MarketAsset[] = [
      {
        symbol: 'IHSG',
        displaySymbol: 'IHSG',
        name: 'IDX Composite',
        category: 'macro',
        exchange: 'IDX',
        dataSource: 'Yahoo Finance',
        price: 7300,
        changePercent: 0.65,
        high24h: 7320,
        low24h: 7250,
        volume24h: 0,
        quoteCurrency: 'PTS',
        isLive: true,
        updatedAt: '2026-12-03T10:00:00Z',
      },
      {
        symbol: 'SPX',
        displaySymbol: 'S&P 500',
        name: 'S&P 500',
        category: 'macro',
        exchange: 'US Index',
        dataSource: 'Yahoo Finance',
        price: 6010,
        changePercent: 0.45,
        high24h: 6020,
        low24h: 5980,
        volume24h: 0,
        quoteCurrency: 'PTS',
        isLive: true,
        updatedAt: '2026-12-03T10:00:00Z',
      },
      {
        symbol: 'USDIDR',
        displaySymbol: 'USD/IDR',
        name: 'US Dollar / Rupiah',
        category: 'forex',
        exchange: 'FX Spot',
        dataSource: 'Yahoo Finance FX',
        price: 15920,
        changePercent: -0.1,
        high24h: 15980,
        low24h: 15900,
        volume24h: 0,
        quoteCurrency: 'IDR',
        isLive: true,
        updatedAt: '2026-12-03T10:00:00Z',
      },
    ];

    const briefing = buildDailyBriefing(sampleAssets);
    expect(briefing.mood).toBe('Cenderung Menguat');
    expect(briefing.summary).toContain('IHSG');
    expect(briefing.summary).toContain('15,920');
  });

  it('formats relative time with WIB clock', () => {
    const now = Date.parse('2026-12-03T12:30:00Z');
    const published = '2026-12-03T12:15:00Z';
    const label = formatRelativeWib(published, now);
    expect(label).toContain('15 menit lalu');
    expect(label).toContain('WIB');
  });

  it('explains news impact and detects glossary terms for beginners', () => {
    const article: NewsArticle = {
      id: 'test-1',
      title: 'IHSG Menguat Jelang Keputusan BI Rate dan Pergerakan DXY',
      summary: 'Investor mencermati sinyal suku bunga Bank Indonesia dan inflasi global.',
      url: 'https://www.cnbcindonesia.com/market/test',
      source: 'CNBC Indonesia',
      category: 'idx',
      topic: 'Bank Sentral',
      language: 'id',
      publishedAt: '2026-12-06T08:00:00Z',
      relatedSymbols: ['IHSG', 'DXY'],
      isLive: true,
    };

    const impact = explainNewsImpact(article);
    expect(impact.sentimentLabel).toBe('Sentimen Positif');
    expect(impact.takeaway).toContain('suku bunga');

    const terms = detectGlossaryTermsInText(`${article.title} ${article.summary}`);
    expect(terms.some((t) => t.term.includes('IHSG'))).toBe(true);
    expect(terms.some((t) => t.term.includes('DXY'))).toBe(true);
    expect(terms.some((t) => t.term.includes('BI Rate'))).toBe(true);
  });

  it('builds a plain-Indonesian 10-second beginner asset insight', () => {
    const asset: MarketAsset = {
      symbol: 'BBCA.JK',
      displaySymbol: 'BBCA',
      name: 'Bank Central Asia Tbk',
      category: 'idx',
      exchange: 'IDX',
      dataSource: 'Yahoo Finance',
      price: 10200,
      changePercent: 1.2,
      high24h: 10250,
      low24h: 10000,
      volume24h: 60_000_000,
      quoteCurrency: 'IDR',
      isLive: true,
      updatedAt: '2026-12-06T10:00:00Z',
    };
    const candles: Candle[] = Array.from({ length: 30 }, (_, i) => ({
      time: i * 86_400_000,
      open: 9800 + i * 12,
      high: 9850 + i * 12,
      low: 9760 + i * 12,
      close: 9820 + i * 12,
      volume: 1_000_000,
    }));

    const stats = computeTechnicalSummary(candles);
    const insight = buildBeginnerAssetInsight(asset, candles, stats);
    expect(insight.trend.label).toBe('Tren Menguat');
    expect(insight.pricePosition.pct).toBeGreaterThanOrEqual(75);
    expect(insight.beginnerTip).toContain('Tips pemula');
  });

  it('calculates IDX lot cost, net profit after broker fees, and break-even price', () => {
    const res = calculateIdxLotScenario(10000, 2, 10);
    expect(res.shares).toBe(200);
    expect(res.pricePerLot).toBe(1_000_000);
    expect(res.grossBuy).toBe(2_000_000);
    expect(res.buyFee).toBe(3000); // 0.15%
    expect(res.targetPrice).toBe(11000);
    expect(res.sellFee).toBe(5500); // 0.25%
    expect(res.netProfit).toBe(191_500);
    expect(res.breakEvenPrice).toBeGreaterThan(10000);
  });

  it('calculates DCA routine savings projection with yearly snapshots', () => {
    const dca = calculateDcaSimulation(1_000_000, 3, 12);
    expect(dca.months).toBe(36);
    expect(dca.totalContributed).toBe(36_000_000);
    expect(dca.projectedValue).toBeGreaterThan(36_000_000);
    expect(dca.estimatedGrowth).toBeGreaterThan(0);
    expect(dca.yearlySnapshots).toHaveLength(3);
  });

  it('builds a clean shareable NusaBrief daily summary text', () => {
    const assets: MarketAsset[] = [
      {
        symbol: 'IHSG',
        displaySymbol: 'IHSG',
        name: 'IDX Composite',
        category: 'macro',
        exchange: 'IDX',
        dataSource: 'Yahoo Finance',
        price: 7250,
        changePercent: 0.5,
        high24h: 7280,
        low24h: 7210,
        volume24h: 0,
        quoteCurrency: 'PTS',
        isLive: true,
        updatedAt: '2026-12-07T08:00:00Z',
      },
    ];
    const articles: NewsArticle[] = [
      {
        id: 'n1',
        title: 'IHSG Dibuka Menguat Ditopang Saham Perbankan',
        summary: 'Ringkasan',
        url: 'https://www.cnbcindonesia.com/market/1',
        source: 'CNBC Indonesia',
        category: 'idx',
        topic: 'Emiten',
        language: 'id',
        publishedAt: '2026-12-07T08:00:00Z',
        relatedSymbols: ['IHSG'],
        isLive: true,
      },
    ];

    const text = buildShareableBriefingText(assets, articles, 'Senin, 7 Desember 2026');
    expect(text).toContain('NusaBrief — Ringkasan Pasar');
    expect(text).toContain('IHSG');
    expect(text).toContain('CNBC Indonesia');
  });

  it('enforces sliding-window API rate limits cleanly', () => {
    const key = 'test-ip-bucket';
    expect(checkRateLimit(key, 2, 60_000, 1000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 60_000, 2000).allowed).toBe(true);
    const blocked = checkRateLimit(key, 2, 60_000, 3000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
    // After window expires, requests are allowed again
    expect(checkRateLimit(key, 2, 60_000, 62_000).allowed).toBe(true);
  });
});
