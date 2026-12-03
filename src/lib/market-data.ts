import type { AssetCategory, Candle, MarketAsset, MarketSentiment, Timeframe } from './types';

interface AssetDefinition {
  symbol: string;
  displaySymbol: string;
  name: string;
  category: AssetCategory;
  exchange: string;
  quoteCurrency: string;
  binanceStream?: string;
  yahooSymbol?: string;
  fallbackPrice: number;
  fallbackChange: number;
  fallbackVolume: number;
}

export const WATCHLIST_DEFINITIONS: AssetDefinition[] = [
  // Macro Benchmarks & Commodities (Yahoo Finance)
  {
    symbol: 'IHSG',
    displaySymbol: 'IHSG',
    name: 'IDX Composite Index',
    category: 'macro',
    exchange: 'IDX',
    quoteCurrency: 'PTS',
    yahooSymbol: '^JKSE',
    fallbackPrice: 7248.6,
    fallbackChange: 0.42,
    fallbackVolume: 0,
  },
  {
    symbol: 'SPX',
    displaySymbol: 'S&P 500',
    name: 'S&P 500 Index',
    category: 'macro',
    exchange: 'US Index',
    quoteCurrency: 'PTS',
    yahooSymbol: '^GSPC',
    fallbackPrice: 5985.4,
    fallbackChange: 0.56,
    fallbackVolume: 0,
  },
  {
    symbol: 'DXY',
    displaySymbol: 'DXY',
    name: 'US Dollar Index',
    category: 'macro',
    exchange: 'ICE',
    quoteCurrency: 'PTS',
    yahooSymbol: 'DX-Y.NYB',
    fallbackPrice: 106.35,
    fallbackChange: -0.14,
    fallbackVolume: 0,
  },
  {
    symbol: 'XAUUSD',
    displaySymbol: 'GOLD',
    name: 'Gold Spot (XAU/USD)',
    category: 'macro',
    exchange: 'COMEX',
    quoteCurrency: 'USD',
    yahooSymbol: 'GC=F',
    fallbackPrice: 2648.5,
    fallbackChange: 0.68,
    fallbackVolume: 0,
  },

  // Crypto (Live Binance WebSocket + REST)
  {
    symbol: 'BTCUSDT',
    displaySymbol: 'BTC/USDT',
    name: 'Bitcoin',
    category: 'crypto',
    exchange: 'Binance',
    quoteCurrency: 'USD',
    binanceStream: 'btcusdt',
    fallbackPrice: 94250,
    fallbackChange: 2.18,
    fallbackVolume: 28_400_000_000,
  },
  {
    symbol: 'ETHUSDT',
    displaySymbol: 'ETH/USDT',
    name: 'Ethereum',
    category: 'crypto',
    exchange: 'Binance',
    quoteCurrency: 'USD',
    binanceStream: 'ethusdt',
    fallbackPrice: 3420,
    fallbackChange: 1.64,
    fallbackVolume: 14_200_000_000,
  },
  {
    symbol: 'SOLUSDT',
    displaySymbol: 'SOL/USDT',
    name: 'Solana',
    category: 'crypto',
    exchange: 'Binance',
    quoteCurrency: 'USD',
    binanceStream: 'solusdt',
    fallbackPrice: 214.5,
    fallbackChange: 3.42,
    fallbackVolume: 4_850_000_000,
  },
  {
    symbol: 'BNBUSDT',
    displaySymbol: 'BNB/USDT',
    name: 'BNB',
    category: 'crypto',
    exchange: 'Binance',
    quoteCurrency: 'USD',
    binanceStream: 'bnbusdt',
    fallbackPrice: 668.2,
    fallbackChange: 0.94,
    fallbackVolume: 1_920_000_000,
  },
  {
    symbol: 'XRPUSDT',
    displaySymbol: 'XRP/USDT',
    name: 'XRP',
    category: 'crypto',
    exchange: 'Binance',
    quoteCurrency: 'USD',
    binanceStream: 'xrpusdt',
    fallbackPrice: 2.38,
    fallbackChange: -1.12,
    fallbackVolume: 3_600_000_000,
  },
  {
    symbol: 'DOGEUSDT',
    displaySymbol: 'DOGE/USDT',
    name: 'Dogecoin',
    category: 'crypto',
    exchange: 'Binance',
    quoteCurrency: 'USD',
    binanceStream: 'dogeusdt',
    fallbackPrice: 0.342,
    fallbackChange: -0.78,
    fallbackVolume: 2_140_000_000,
  },

  // Stocks (US + IDX Indonesia via Yahoo Finance)
  {
    symbol: 'NVDA',
    displaySymbol: 'NVDA',
    name: 'NVIDIA Corp.',
    category: 'stocks',
    exchange: 'NASDAQ',
    quoteCurrency: 'USD',
    yahooSymbol: 'NVDA',
    fallbackPrice: 138.6,
    fallbackChange: 1.85,
    fallbackVolume: 215_000_000,
  },
  {
    symbol: 'AAPL',
    displaySymbol: 'AAPL',
    name: 'Apple Inc.',
    category: 'stocks',
    exchange: 'NASDAQ',
    quoteCurrency: 'USD',
    yahooSymbol: 'AAPL',
    fallbackPrice: 234.4,
    fallbackChange: 0.62,
    fallbackVolume: 48_000_000,
  },
  {
    symbol: 'TSLA',
    displaySymbol: 'TSLA',
    name: 'Tesla Inc.',
    category: 'stocks',
    exchange: 'NASDAQ',
    quoteCurrency: 'USD',
    yahooSymbol: 'TSLA',
    fallbackPrice: 352.1,
    fallbackChange: -1.34,
    fallbackVolume: 82_000_000,
  },
  {
    symbol: 'BBCA.JK',
    displaySymbol: 'BBCA',
    name: 'Bank Central Asia',
    category: 'stocks',
    exchange: 'IDX',
    quoteCurrency: 'IDR',
    yahooSymbol: 'BBCA.JK',
    fallbackPrice: 10150,
    fallbackChange: 0.74,
    fallbackVolume: 64_500_000,
  },
  {
    symbol: 'BBRI.JK',
    displaySymbol: 'BBRI',
    name: 'Bank Rakyat Indonesia',
    category: 'stocks',
    exchange: 'IDX',
    quoteCurrency: 'IDR',
    yahooSymbol: 'BBRI.JK',
    fallbackPrice: 4480,
    fallbackChange: -0.44,
    fallbackVolume: 142_000_000,
  },
  {
    symbol: 'TLKM.JK',
    displaySymbol: 'TLKM',
    name: 'Telkom Indonesia',
    category: 'stocks',
    exchange: 'IDX',
    quoteCurrency: 'IDR',
    yahooSymbol: 'TLKM.JK',
    fallbackPrice: 2780,
    fallbackChange: 1.09,
    fallbackVolume: 96_000_000,
  },

  // Forex (Live Open ER / Yahoo FX)
  {
    symbol: 'USDIDR',
    displaySymbol: 'USD/IDR',
    name: 'US Dollar / Rupiah',
    category: 'forex',
    exchange: 'FX Spot',
    quoteCurrency: 'IDR',
    yahooSymbol: 'IDR=X',
    fallbackPrice: 15940,
    fallbackChange: 0.14,
    fallbackVolume: 0,
  },
  {
    symbol: 'EURUSD',
    displaySymbol: 'EUR/USD',
    name: 'Euro / US Dollar',
    category: 'forex',
    exchange: 'FX Spot',
    quoteCurrency: 'USD',
    yahooSymbol: 'EURUSD=X',
    fallbackPrice: 1.0542,
    fallbackChange: -0.18,
    fallbackVolume: 0,
  },
  {
    symbol: 'GBPUSD',
    displaySymbol: 'GBP/USD',
    name: 'British Pound / USD',
    category: 'forex',
    exchange: 'FX Spot',
    quoteCurrency: 'USD',
    yahooSymbol: 'GBPUSD=X',
    fallbackPrice: 1.2684,
    fallbackChange: 0.22,
    fallbackVolume: 0,
  },
  {
    symbol: 'USDJPY',
    displaySymbol: 'USD/JPY',
    name: 'US Dollar / Yen',
    category: 'forex',
    exchange: 'FX Spot',
    quoteCurrency: 'USD',
    yahooSymbol: 'JPY=X',
    fallbackPrice: 150.45,
    fallbackChange: 0.31,
    fallbackVolume: 0,
  },
];

async function fetchWithTimeout(url: string, timeoutMs = 4500): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'RYUWI-Terminal/1.0' },
      cache: 'no-store',
    });
  } finally {
    clearTimeout(timer);
  }
}

async function fetchBinanceTickers(): Promise<Map<string, Partial<MarketAsset>>> {
  const map = new Map<string, Partial<MarketAsset>>();
  const cryptoSymbols = WATCHLIST_DEFINITIONS.filter((d) => d.category === 'crypto').map(
    (d) => d.symbol
  );
  try {
    const encoded = encodeURIComponent(JSON.stringify(cryptoSymbols));
    const res = await fetchWithTimeout(
      `https://api.binance.com/api/v3/ticker/24hr?symbols=${encoded}`
    );
    if (!res.ok) return map;
    const rows = (await res.json()) as Array<{
      symbol: string;
      lastPrice: string;
      priceChangePercent: string;
      highPrice: string;
      lowPrice: string;
      quoteVolume: string;
    }>;
    for (const r of rows) {
      map.set(r.symbol, {
        price: Number(r.lastPrice),
        changePercent: Number(r.priceChangePercent),
        high24h: Number(r.highPrice),
        low24h: Number(r.lowPrice),
        volume24h: Number(r.quoteVolume),
        isLive: true,
      });
    }
  } catch {
    // fallback handled gracefully
  }
  return map;
}

async function fetchYahooQuote(yahooSymbol: string): Promise<Partial<MarketAsset> | null> {
  try {
    const res = await fetchWithTimeout(
      `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(yahooSymbol)}?interval=1d&range=5d`
    );
    if (!res.ok) return null;
    const json = await res.json();
    const meta = json?.chart?.result?.[0]?.meta;
    if (!meta || typeof meta.regularMarketPrice !== 'number') return null;

    const price = Number(meta.regularMarketPrice);
    const prev = Number(meta.chartPreviousClose || meta.previousClose || price);
    const changePercent = prev > 0 ? ((price - prev) / prev) * 100 : 0;

    return {
      price,
      changePercent: Number(changePercent.toFixed(2)),
      high24h: Number(meta.regularMarketDayHigh || price * 1.012),
      low24h: Number(meta.regularMarketDayLow || price * 0.988),
      volume24h: Number(meta.regularMarketVolume || 0),
      isLive: true,
    };
  } catch {
    return null;
  }
}

async function fetchForexFallbackRates(): Promise<Record<string, number> | null> {
  try {
    const res = await fetchWithTimeout('https://open.er-api.com/v6/latest/USD');
    if (!res.ok) return null;
    const json = await res.json();
    return json?.rates ?? null;
  } catch {
    return null;
  }
}

let cachedOverview: { data: MarketAsset[]; fetchedAt: number } | null = null;

export async function getMarketOverview(): Promise<{
  assets: MarketAsset[];
  liveCount: number;
  updatedAt: string;
}> {
  const now = Date.now();
  if (cachedOverview && now - cachedOverview.fetchedAt < 15_000) {
    return {
      assets: cachedOverview.data,
      liveCount: cachedOverview.data.filter((a) => a.isLive).length,
      updatedAt: new Date(cachedOverview.fetchedAt).toISOString(),
    };
  }

  const yahooDefs = WATCHLIST_DEFINITIONS.filter((d) => d.yahooSymbol);
  const [binanceMap, fxRates, ...yahooResults] = await Promise.all([
    fetchBinanceTickers(),
    fetchForexFallbackRates(),
    ...yahooDefs.map((d) => fetchYahooQuote(d.yahooSymbol!)),
  ]);

  const yahooMap = new Map<string, Partial<MarketAsset>>();
  yahooDefs.forEach((def, idx) => {
    const res = yahooResults[idx];
    if (res) yahooMap.set(def.symbol, res);
  });

  const nowIso = new Date().toISOString();
  const assets: MarketAsset[] = WATCHLIST_DEFINITIONS.map((def) => {
    let live = def.category === 'crypto' ? binanceMap.get(def.symbol) : yahooMap.get(def.symbol);

    // Secondary live FX fallback via Open ER API if Yahoo FX didn't respond
    if (!live && def.category === 'forex' && fxRates) {
      let fxPrice: number | null = null;
      if (def.symbol === 'USDIDR' && fxRates.IDR) fxPrice = fxRates.IDR;
      if (def.symbol === 'EURUSD' && fxRates.EUR) fxPrice = 1 / fxRates.EUR;
      if (def.symbol === 'GBPUSD' && fxRates.GBP) fxPrice = 1 / fxRates.GBP;
      if (def.symbol === 'USDJPY' && fxRates.JPY) fxPrice = fxRates.JPY;
      if (fxPrice) {
        live = {
          price: fxPrice,
          changePercent: def.fallbackChange,
          high24h: fxPrice * 1.004,
          low24h: fxPrice * 0.996,
          volume24h: 0,
          isLive: true,
        };
      }
    }

    const price = live?.price ?? def.fallbackPrice;
    const dataSource =
      def.category === 'crypto'
        ? live?.isLive
          ? 'Binance Spot'
          : 'Binance Snapshot'
        : def.category === 'forex'
          ? live?.isLive
            ? yahooMap.has(def.symbol)
              ? 'Yahoo Finance FX'
              : 'Open ER FX'
            : 'FX Reference'
          : live?.isLive
            ? 'Yahoo Finance'
            : 'Market Snapshot';

    return {
      symbol: def.symbol,
      displaySymbol: def.displaySymbol,
      name: def.name,
      category: def.category,
      exchange: def.exchange,
      dataSource,
      quoteCurrency: def.quoteCurrency,
      binanceStream: def.binanceStream,
      yahooSymbol: def.yahooSymbol,
      price,
      changePercent: Number((live?.changePercent ?? def.fallbackChange).toFixed(2)),
      high24h: live?.high24h ?? Number((price * 1.018).toFixed(4)),
      low24h: live?.low24h ?? Number((price * 0.982).toFixed(4)),
      volume24h: live?.volume24h ?? def.fallbackVolume,
      isLive: Boolean(live?.isLive),
      updatedAt: nowIso,
    };
  });

  cachedOverview = { data: assets, fetchedAt: now };
  return {
    assets,
    liveCount: assets.filter((a) => a.isLive).length,
    updatedAt: nowIso,
  };
}

function generateSyntheticCandles(basePrice: number, timeframe: Timeframe, count = 60): Candle[] {
  const stepMs =
    timeframe === '15m'
      ? 15 * 60_000
      : timeframe === '1h'
        ? 60 * 60_000
        : timeframe === '4h'
          ? 4 * 60 * 60_000
          : 24 * 60 * 60_000;
  const now = Date.now();
  const candles: Candle[] = [];
  let cursor = basePrice * 0.965;

  for (let i = count - 1; i >= 0; i -= 1) {
    const wave = Math.sin(i * 0.32) * 0.006 + Math.cos(i * 0.17) * 0.004;
    const open = cursor;
    const close = i === 0 ? basePrice : Math.max(0.0001, open * (1 + wave + 0.0006));
    const spread = Math.abs(close - open) + basePrice * 0.003;
    const high = Math.max(open, close) + spread * 0.55;
    const low = Math.max(0.0001, Math.min(open, close) - spread * 0.5);
    candles.push({
      time: now - i * stepMs,
      open,
      high,
      low,
      close,
      volume: Math.round(1200 + Math.abs(Math.sin(i * 0.9)) * 4500),
    });
    cursor = close;
  }
  return candles;
}

export async function getMarketCandles(
  symbol: string,
  timeframe: Timeframe = '1h'
): Promise<{ candles: Candle[]; isLive: boolean }> {
  const def = WATCHLIST_DEFINITIONS.find((d) => d.symbol === symbol);
  if (!def) {
    return { candles: [], isLive: false };
  }

  if (def.category === 'crypto') {
    try {
      const res = await fetchWithTimeout(
        `https://api.binance.com/api/v3/klines?symbol=${encodeURIComponent(def.symbol)}&interval=${timeframe}&limit=70`
      );
      if (res.ok) {
        const rows = (await res.json()) as Array<Array<string | number>>;
        const candles: Candle[] = rows.map((r) => ({
          time: Number(r[0]),
          open: Number(r[1]),
          high: Number(r[2]),
          low: Number(r[3]),
          close: Number(r[4]),
          volume: Number(r[5]),
        }));
        if (candles.length > 0) return { candles, isLive: true };
      }
    } catch {
      // fall through to synthetic
    }
  } else if (def.yahooSymbol) {
    try {
      const yahooInterval = timeframe === '15m' ? '15m' : timeframe === '1d' ? '1d' : '60m';
      const yahooRange = timeframe === '15m' ? '5d' : timeframe === '1d' ? '3mo' : '1mo';
      const res = await fetchWithTimeout(
        `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(def.yahooSymbol)}?interval=${yahooInterval}&range=${yahooRange}`
      );
      if (res.ok) {
        const json = await res.json();
        const result = json?.chart?.result?.[0];
        const timestamps: number[] = result?.timestamp ?? [];
        const quote = result?.indicators?.quote?.[0];
        if (timestamps.length > 0 && quote) {
          const candles: Candle[] = [];
          for (let i = 0; i < timestamps.length; i += 1) {
            const o = quote.open?.[i];
            const h = quote.high?.[i];
            const l = quote.low?.[i];
            const c = quote.close?.[i];
            if (o != null && h != null && l != null && c != null) {
              candles.push({
                time: timestamps[i] * 1000,
                open: Number(o),
                high: Number(h),
                low: Number(l),
                close: Number(c),
                volume: Number(quote.volume?.[i] ?? 0),
              });
            }
          }
          if (candles.length > 0) {
            return { candles: candles.slice(-70), isLive: true };
          }
        }
      }
    } catch {
      // fall through to synthetic
    }
  }

  return {
    candles: generateSyntheticCandles(def.fallbackPrice, timeframe, 60),
    isLive: false,
  };
}

let cachedSentiment: { data: MarketSentiment; fetchedAt: number } | null = null;

export async function getMarketSentiment(): Promise<MarketSentiment> {
  const now = Date.now();
  if (cachedSentiment && now - cachedSentiment.fetchedAt < 15 * 60_000) {
    return cachedSentiment.data;
  }

  try {
    const res = await fetchWithTimeout('https://api.alternative.me/fng/?limit=7', 4000);
    if (res.ok) {
      const json = (await res.json()) as {
        data?: Array<{
          value: string;
          value_classification: string;
          timestamp: string;
        }>;
      };
      const rows = json?.data ?? [];
      if (rows.length > 0) {
        const latest = rows[0];
        const prev = rows[1] ?? latest;
        const weekAgo = rows[rows.length - 1] ?? latest;
        const data: MarketSentiment = {
          value: Number(latest.value),
          classification: latest.value_classification,
          previousValue: Number(prev.value),
          weekAgoValue: Number(weekAgo.value),
          history: rows
            .slice()
            .reverse()
            .map((r) => ({
              value: Number(r.value),
              classification: r.value_classification,
              timestamp: new Date(Number(r.timestamp) * 1000).toISOString(),
            })),
          source: 'Alternative.me F&G',
          isLive: true,
          updatedAt: new Date().toISOString(),
        };
        cachedSentiment = { data, fetchedAt: now };
        return data;
      }
    }
  } catch {
    // Fallback below
  }

  return {
    value: 56,
    classification: 'Greed',
    previousValue: 54,
    weekAgoValue: 51,
    history: [
      { value: 51, classification: 'Neutral', timestamp: new Date(now - 6 * 86400_000).toISOString() },
      { value: 52, classification: 'Neutral', timestamp: new Date(now - 5 * 86400_000).toISOString() },
      { value: 50, classification: 'Neutral', timestamp: new Date(now - 4 * 86400_000).toISOString() },
      { value: 53, classification: 'Neutral', timestamp: new Date(now - 3 * 86400_000).toISOString() },
      { value: 55, classification: 'Greed', timestamp: new Date(now - 2 * 86400_000).toISOString() },
      { value: 54, classification: 'Neutral', timestamp: new Date(now - 1 * 86400_000).toISOString() },
      { value: 56, classification: 'Greed', timestamp: new Date(now).toISOString() },
    ],
    source: 'Sentiment Reference',
    isLive: false,
    updatedAt: new Date().toISOString(),
  };
}
