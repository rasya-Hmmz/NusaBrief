import type {
  NewsArticle,
  NewsCategory,
  NewsFeedResponse,
  NewsLanguage,
  NewsTopic,
} from './types';

interface FeedSourceConfig {
  name: string;
  url: string;
  defaultCategory: NewsCategory;
  language: NewsLanguage;
  maxItems: number;
}

const FEED_SOURCES: FeedSourceConfig[] = [
  {
    name: 'CNBC Indonesia',
    url: 'https://www.cnbcindonesia.com/market/rss',
    defaultCategory: 'idx',
    language: 'id',
    maxItems: 10,
  },
  {
    name: 'CNN Indonesia',
    url: 'https://www.cnnindonesia.com/ekonomi/rss',
    defaultCategory: 'idx',
    language: 'id',
    maxItems: 8,
  },
  {
    name: 'Antara Ekonomi',
    url: 'https://www.antaranews.com/rss/ekonomi.xml',
    defaultCategory: 'idx',
    language: 'id',
    maxItems: 6,
  },
  {
    name: 'Google News ID',
    url: 'https://news.google.com/rss/search?q=IHSG+OR+saham+IDX+OR+kurs+rupiah+Bank+Indonesia&hl=id&gl=ID&ceid=ID:id',
    defaultCategory: 'idx',
    language: 'id',
    maxItems: 6,
  },
  {
    name: 'CNBC Markets',
    url: 'https://search.cnbc.com/rs/search/combinedcms/view.xml?partnerId=wrss01&id=15839135',
    defaultCategory: 'global',
    language: 'en',
    maxItems: 8,
  },
  {
    name: 'CNBC Finance',
    url: 'https://search.cnbc.com/rs/search/combinedcms/view.xml?partnerId=wrss01&id=10000664',
    defaultCategory: 'global',
    language: 'en',
    maxItems: 6,
  },
  {
    name: 'Google News Global',
    url: 'https://news.google.com/rss/search?q=Wall+Street+OR+S%26P+500+OR+NASDAQ+stocks+earnings&hl=en-US&gl=US&ceid=US:en',
    defaultCategory: 'global',
    language: 'en',
    maxItems: 6,
  },
  {
    name: 'Investing.com FX',
    url: 'https://www.investing.com/rss/news_1.rss',
    defaultCategory: 'forex',
    language: 'en',
    maxItems: 8,
  },
  {
    name: 'Google News FX',
    url: 'https://news.google.com/rss/search?q=forex+USD+IDR+OR+EUR+USD+OR+Federal+Reserve+currency&hl=en-US&gl=US&ceid=US:en',
    defaultCategory: 'forex',
    language: 'en',
    maxItems: 8,
  },
];

export function decodeHtmlEntities(input: string): string {
  return input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, num: string) => {
      const code = Number(num);
      return Number.isFinite(code) ? String.fromCharCode(code) : '';
    })
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex: string) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCharCode(code) : '';
    });
}

export function stripHtml(input: string): string {
  return decodeHtmlEntities(input)
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function isSafeHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function classifyNewsTopic(text: string, category: NewsCategory): NewsTopic {
  const t = text.toLowerCase();
  if (
    /\b(the fed|fomc|powell|bi rate|bank indonesia|ecb|boj|suku bunga|interest rate|central bank|hawkish|dovish)\b/i.test(
      t
    )
  ) {
    return 'Bank Sentral';
  }
  if (
    /\b(rupiah|usd\/idr|eur\/usd|gbp\/usd|usd\/jpy|forex|valas|kurs|dolar|dollar|dxy|yen|euro|pound)\b/i.test(
      t
    )
  ) {
    return 'Rupiah & FX';
  }
  if (/\b(emas|gold|xau|minyak|oil|crude|batu bara|nikel|komoditas|commodity)\b/i.test(t)) {
    return 'Komoditas';
  }
  if (
    /\b(emiten|laba|dividen|ipo|bbca|bbri|bmri|tlkm|asii|nvda|aapl|msft|tsla|amzn|earnings|revenue|saham)\b/i.test(
      t
    )
  ) {
    return 'Emiten';
  }
  if (/\b(inflasi|cpi|pdb|gdp|nfp|pengangguran|unemployment|resesi|ekonomi|macro|yield)\b/i.test(t)) {
    return 'Makro';
  }
  return category === 'forex' ? 'Rupiah & FX' : category === 'global' ? 'Pasar Global' : 'Makro';
}

export function detectRelatedSymbols(text: string): string[] {
  const rules: Array<{ symbol: string; pattern: RegExp }> = [
    { symbol: 'IHSG', pattern: /\b(ihsg|idx|bei|bursa efek indonesia)\b/i },
    { symbol: 'BBCA', pattern: /\b(bbca|bank central asia|bca)\b/i },
    { symbol: 'BBRI', pattern: /\b(bbri|bank rakyat indonesia|bri)\b/i },
    { symbol: 'BMRI', pattern: /\b(bmri|bank mandiri)\b/i },
    { symbol: 'TLKM', pattern: /\b(tlkm|telkom indonesia)\b/i },
    { symbol: 'ASII', pattern: /\b(asii|astra international)\b/i },
    { symbol: 'S&P 500', pattern: /\b(s&p 500|spx|wall street)\b/i },
    { symbol: 'NASDAQ', pattern: /\b(nasdaq|ixic)\b/i },
    { symbol: 'NVDA', pattern: /\b(nvda|nvidia)\b/i },
    { symbol: 'AAPL', pattern: /\b(aapl|apple)\b/i },
    { symbol: 'MSFT', pattern: /\b(msft|microsoft)\b/i },
    { symbol: 'TSLA', pattern: /\b(tsla|tesla)\b/i },
    { symbol: 'AMZN', pattern: /\b(amzn|amazon)\b/i },
    { symbol: 'USD/IDR', pattern: /\b(rupiah|usd\/idr|usdidr|kurs dolar)\b/i },
    { symbol: 'EUR/USD', pattern: /\b(eur\/usd|eurusd|euro)\b/i },
    { symbol: 'GBP/USD', pattern: /\b(gbp\/usd|gbpusd|pound|sterling)\b/i },
    { symbol: 'USD/JPY', pattern: /\b(usd\/jpy|usdjpy|yen|boj)\b/i },
    { symbol: 'DXY', pattern: /\b(dxy|dollar index|indeks dolar)\b/i },
    { symbol: 'EMAS', pattern: /\b(emas|gold|xau)\b/i },
  ];

  const found: string[] = [];
  for (const rule of rules) {
    if (rule.pattern.test(text)) {
      found.push(rule.symbol);
    }
    if (found.length >= 3) break;
  }
  return found;
}

function refineCategory(text: string, defaultCategory: NewsCategory): NewsCategory {
  const t = text.toLowerCase();
  if (
    defaultCategory === 'idx' &&
    /\b(usd\/idr|eur\/usd|gbp\/usd|usd\/jpy|forex|valas|kurs rupiah|dolar as)\b/i.test(t) &&
    !/\b(ihsg|bbca|bbri|bmri|tlkm|asii|emiten|saham)\b/i.test(t)
  ) {
    return 'forex';
  }
  return defaultCategory;
}

function extractTag(block: string, tagName: string): string {
  const match = block.match(new RegExp(`<${tagName}[^>]*>([\\s\\S]*?)<\\/${tagName}>`, 'i'));
  return match ? match[1].trim() : '';
}

function extractAtomLink(block: string): string {
  const hrefMatch = block.match(/<link[^>]+href=["']([^"']+)["'][^>]*\/?>/i);
  if (hrefMatch) return hrefMatch[1].trim();
  return extractTag(block, 'link');
}

function makeStableId(source: string, title: string): string {
  const base = `${source}:${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 64)}`;
  let hash = 0;
  for (let i = 0; i < base.length; i += 1) {
    hash = (hash * 31 + base.charCodeAt(i)) >>> 0;
  }
  return `${source.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${hash.toString(36)}`;
}

const TRUSTED_AGGREGATOR_PUBLISHERS = [
  'cnbc',
  'cnn indonesia',
  'antara',
  'kontan',
  'bisnis',
  'kompas',
  'detik',
  'tempo',
  'katadata',
  'investor.id',
  'emitennews',
  'idn financials',
  'bloomberg',
  'reuters',
  'wall street journal',
  'wsj',
  'financial times',
  'yahoo finance',
  'investing.com',
  'marketwatch',
  'barron',
  'nasdaq',
  'the economist',
  'forex.com',
  'fxempire',
  'tradingview',
  'bank indonesia',
  'bei',
  'idx',
];

function isTrustedGoogleNewsPublisher(sourceName: string): boolean {
  const lower = sourceName.toLowerCase();
  return TRUSTED_AGGREGATOR_PUBLISHERS.some((allowed) => lower.includes(allowed));
}

export function parseRssItems(
  xml: string,
  config: Pick<FeedSourceConfig, 'name' | 'defaultCategory' | 'language' | 'maxItems'>
): NewsArticle[] {
  const itemMatches = xml.match(/<item\b[\s\S]*?<\/item>/gi) ?? [];
  const entryMatches = itemMatches.length > 0 ? [] : (xml.match(/<entry\b[\s\S]*?<\/entry>/gi) ?? []);
  const blocks = itemMatches.length > 0 ? itemMatches : entryMatches;

  const isGoogleAggregator = config.name.startsWith('Google News');
  const articles: NewsArticle[] = [];

  for (const block of blocks) {
    if (articles.length >= config.maxItems) break;
    const rawTitle = extractTag(block, 'title');
    const rawLink = itemMatches.length > 0 ? extractTag(block, 'link') : extractAtomLink(block);
    const rawDesc =
      extractTag(block, 'description') ||
      extractTag(block, 'summary') ||
      extractTag(block, 'content');
    const rawDate =
      extractTag(block, 'pubDate') ||
      extractTag(block, 'published') ||
      extractTag(block, 'updated') ||
      extractTag(block, 'dc:date');

    let title = stripHtml(rawTitle);
    let source = config.name;

    // Google News titles often end with " - Publisher Name"
    if (isGoogleAggregator && title.includes(' - ')) {
      const idx = title.lastIndexOf(' - ');
      const maybePub = title.slice(idx + 3).trim();
      if (maybePub.length > 1 && maybePub.length < 40) {
        source = maybePub;
        title = title.slice(0, idx).trim();
      }
    }

    // Filter out unverified/obscure blogs from Google News wildcard feeds
    if (isGoogleAggregator && !isTrustedGoogleNewsPublisher(source)) {
      continue;
    }

    const url = decodeHtmlEntities(rawLink).trim();
    if (!title || title.length < 12 || !isSafeHttpUrl(url)) continue;

    let summary = stripHtml(rawDesc);
    if (!summary || summary.length < 20 || summary === title) {
      summary =
        config.language === 'id'
          ? `Laporan terbaru dari ${source} terkait perkembangan pasar terkini. Buka panel baca untuk ringkasan konteks atau lanjut ke sumber resmi.`
          : `Latest market update reported by ${source}. Open the quick reader for related market context or continue to the original publisher.`;
    } else if (summary.length > 260) {
      summary = `${summary.slice(0, 257).trimEnd()}...`;
    }

    const parsedMs = Date.parse(stripHtml(rawDate));
    const publishedAt = Number.isFinite(parsedMs)
      ? new Date(parsedMs).toISOString()
      : new Date().toISOString();

    const combinedText = `${title} ${summary}`;
    const category = refineCategory(combinedText, config.defaultCategory);
    const topic = classifyNewsTopic(combinedText, category);
    const relatedSymbols = detectRelatedSymbols(combinedText);

    articles.push({
      id: makeStableId(source, title),
      title,
      summary,
      url,
      source,
      category,
      topic,
      language: config.language,
      publishedAt,
      relatedSymbols,
      isLive: true,
    });
  }

  return articles;
}

async function fetchFeed(config: FeedSourceConfig): Promise<NewsArticle[]> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5500);
  try {
    const res = await fetch(config.url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; NusaBrief/1.0)',
        Accept: 'application/rss+xml, application/xml, text/xml, */*',
      },
      cache: 'no-store',
    });
    if (!res.ok) return [];
    const xml = await res.text();
    return parseRssItems(xml, config);
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

function getFallbackArticles(): NewsArticle[] {
  const now = Date.now();
  return [
    {
      id: 'fallback-idx-1',
      title: 'IHSG Bergerak Selektif di Tengah Penantian Arah Suku Bunga Bank Indonesia',
      summary:
        'Pelaku pasar domestik mencermati saham perbankan berkapitalisasi besar seperti BBCA, BBRI, dan BMRI sambil menunggu sinyal kebijakan moneter BI Rate dan aliran dana asing.',
      url: 'https://www.cnbcindonesia.com/market',
      source: 'Briefing Snapshot',
      category: 'idx',
      topic: 'Bank Sentral',
      language: 'id',
      publishedAt: new Date(now - 18 * 60_000).toISOString(),
      relatedSymbols: ['IHSG', 'BBCA', 'BBRI'],
      isLive: false,
    },
    {
      id: 'fallback-fx-1',
      title: 'Rupiah dan Mata Uang Asia Cermati Pergerakan Indeks Dolar AS (DXY)',
      summary:
        'Pergerakan USD/IDR masih sangat dipengaruhi ekspektasi arah suku bunga The Fed serta rilis data inflasi Amerika Serikat yang menjadi patokan pasar valas global.',
      url: 'https://www.fxstreet.com/news',
      source: 'Briefing Snapshot',
      category: 'forex',
      topic: 'Rupiah & FX',
      language: 'id',
      publishedAt: new Date(now - 35 * 60_000).toISOString(),
      relatedSymbols: ['USD/IDR', 'DXY'],
      isLive: false,
    },
    {
      id: 'fallback-global-1',
      title: 'Wall Street Focuses on Mega-Cap Tech Earnings and US Treasury Yields',
      summary:
        'S&P 500 and NASDAQ traders weigh semiconductor demand led by NVDA alongside upcoming inflation prints that shape Federal Reserve rate-cut expectations.',
      url: 'https://finance.yahoo.com/',
      source: 'Briefing Snapshot',
      category: 'global',
      topic: 'Pasar Global',
      language: 'en',
      publishedAt: new Date(now - 50 * 60_000).toISOString(),
      relatedSymbols: ['S&P 500', 'NASDAQ', 'NVDA'],
      isLive: false,
    },
  ];
}

let cachedNews: { data: NewsFeedResponse; fetchedAt: number } | null = null;
const NEWS_CACHE_TTL_MS = 3 * 60_000;

export async function getMarketNews(forceRefresh = false): Promise<NewsFeedResponse> {
  const now = Date.now();
  if (!forceRefresh && cachedNews && now - cachedNews.fetchedAt < NEWS_CACHE_TTL_MS) {
    return cachedNews.data;
  }

  const results = await Promise.all(FEED_SOURCES.map((src) => fetchFeed(src)));
  const combined = results.flat();

  // Deduplicate by normalized title
  const seen = new Set<string>();
  const deduped: NewsArticle[] = [];
  for (const item of combined) {
    const key = item.title.toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 60);
    if (seen.has(key)) continue;
    seen.add(key);
    deduped.push(item);
  }

  deduped.sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));

  const articles = deduped.length > 0 ? deduped.slice(0, 48) : getFallbackArticles();
  const sourcesActive = Array.from(new Set(articles.map((a) => a.source)));

  const response: NewsFeedResponse = {
    articles,
    sourcesActive,
    liveCount: articles.filter((a) => a.isLive).length,
    updatedAt: new Date(now).toISOString(),
  };

  cachedNews = { data: response, fetchedAt: now };
  return response;
}
