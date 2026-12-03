import { describe, expect, it } from 'vitest';
import {
  classifyNewsTopic,
  detectRelatedSymbols,
  isSafeHttpUrl,
  parseRssItems,
  stripHtml,
} from '@/lib/news-feed';
import { buildDailyBriefing, formatRelativeWib } from '@/lib/market-brief';
import type { MarketAsset } from '@/lib/types';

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
});
