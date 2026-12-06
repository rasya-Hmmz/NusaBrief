import type { AssetCategory, Candle, MarketAsset, Timeframe } from './types';

interface AssetDefinition {
  symbol: string;
  displaySymbol: string;
  name: string;
  category: AssetCategory;
  exchange: string;
  quoteCurrency: string;
  yahooSymbol?: string;
  fallbackPrice: number;
  fallbackChange: number;
  fallbackVolume: number;
}

export const WATCHLIST_DEFINITIONS: AssetDefinition[] = [
  // Macro Benchmarks & Commodities (8 Live Verified via Yahoo Finance)
  {
    symbol: 'IHSG',
    displaySymbol: 'IHSG',
    name: 'Indeks Harga Saham Gabungan (IDX)',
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
    name: 'S&P 500 Index (Wall Street)',
    category: 'macro',
    exchange: 'US Index',
    quoteCurrency: 'PTS',
    yahooSymbol: '^GSPC',
    fallbackPrice: 5985.4,
    fallbackChange: 0.56,
    fallbackVolume: 0,
  },
  {
    symbol: 'IXIC',
    displaySymbol: 'NASDAQ',
    name: 'NASDAQ Composite Index',
    category: 'macro',
    exchange: 'US Index',
    quoteCurrency: 'PTS',
    yahooSymbol: '^IXIC',
    fallbackPrice: 19240.8,
    fallbackChange: 0.84,
    fallbackVolume: 0,
  },
  {
    symbol: 'N225',
    displaySymbol: 'NIKKEI 225',
    name: 'Nikkei 225 Index (Jepang)',
    category: 'macro',
    exchange: 'TSE',
    quoteCurrency: 'PTS',
    yahooSymbol: '^N225',
    fallbackPrice: 39200,
    fallbackChange: 0.35,
    fallbackVolume: 0,
  },
  {
    symbol: 'HSI',
    displaySymbol: 'HANG SENG',
    name: 'Hang Seng Index (Hong Kong)',
    category: 'macro',
    exchange: 'HKEX',
    quoteCurrency: 'PTS',
    yahooSymbol: '^HSI',
    fallbackPrice: 20450,
    fallbackChange: -0.22,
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
    fallbackPrice: 105.0,
    fallbackChange: -0.14,
    fallbackVolume: 0,
  },
  {
    symbol: 'XAUUSD',
    displaySymbol: 'EMAS',
    name: 'Emas Dunia (XAU/USD)',
    category: 'macro',
    exchange: 'COMEX',
    quoteCurrency: 'USD',
    yahooSymbol: 'GC=F',
    fallbackPrice: 2648.5,
    fallbackChange: 0.68,
    fallbackVolume: 0,
  },
  {
    symbol: 'WTI',
    displaySymbol: 'MINYAK WTI',
    name: 'Minyak Mentah Dunia (WTI Crude)',
    category: 'macro',
    exchange: 'NYMEX',
    quoteCurrency: 'USD',
    yahooSymbol: 'CL=F',
    fallbackPrice: 72.4,
    fallbackChange: 0.45,
    fallbackVolume: 0,
  },

  // Saham Indonesia (8 IDX Blue Chips Multi-Sektor via Yahoo Finance)
  {
    symbol: 'BBCA.JK',
    displaySymbol: 'BBCA',
    name: 'Bank Central Asia Tbk',
    category: 'idx',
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
    name: 'Bank Rakyat Indonesia Tbk',
    category: 'idx',
    exchange: 'IDX',
    quoteCurrency: 'IDR',
    yahooSymbol: 'BBRI.JK',
    fallbackPrice: 4480,
    fallbackChange: -0.44,
    fallbackVolume: 142_000_000,
  },
  {
    symbol: 'BMRI.JK',
    displaySymbol: 'BMRI',
    name: 'Bank Mandiri (Persero) Tbk',
    category: 'idx',
    exchange: 'IDX',
    quoteCurrency: 'IDR',
    yahooSymbol: 'BMRI.JK',
    fallbackPrice: 6325,
    fallbackChange: 0.96,
    fallbackVolume: 88_400_000,
  },
  {
    symbol: 'BBNI.JK',
    displaySymbol: 'BBNI',
    name: 'Bank Negara Indonesia Tbk',
    category: 'idx',
    exchange: 'IDX',
    quoteCurrency: 'IDR',
    yahooSymbol: 'BBNI.JK',
    fallbackPrice: 4950,
    fallbackChange: 0.4,
    fallbackVolume: 52_000_000,
  },
  {
    symbol: 'TLKM.JK',
    displaySymbol: 'TLKM',
    name: 'Telkom Indonesia Tbk',
    category: 'idx',
    exchange: 'IDX',
    quoteCurrency: 'IDR',
    yahooSymbol: 'TLKM.JK',
    fallbackPrice: 2780,
    fallbackChange: 1.09,
    fallbackVolume: 96_000_000,
  },
  {
    symbol: 'ASII.JK',
    displaySymbol: 'ASII',
    name: 'Astra International Tbk',
    category: 'idx',
    exchange: 'IDX',
    quoteCurrency: 'IDR',
    yahooSymbol: 'ASII.JK',
    fallbackPrice: 5075,
    fallbackChange: 0.5,
    fallbackVolume: 41_200_000,
  },
  {
    symbol: 'ICBP.JK',
    displaySymbol: 'ICBP',
    name: 'Indofood CBP Sukses Makmur Tbk',
    category: 'idx',
    exchange: 'IDX',
    quoteCurrency: 'IDR',
    yahooSymbol: 'ICBP.JK',
    fallbackPrice: 11250,
    fallbackChange: 0.22,
    fallbackVolume: 8_400_000,
  },
  {
    symbol: 'UNTR.JK',
    displaySymbol: 'UNTR',
    name: 'United Tractors Tbk',
    category: 'idx',
    exchange: 'IDX',
    quoteCurrency: 'IDR',
    yahooSymbol: 'UNTR.JK',
    fallbackPrice: 26400,
    fallbackChange: 0.65,
    fallbackVolume: 3_900_000,
  },

  // Saham Global (6 US Mega-Cap via Yahoo Finance)
  {
    symbol: 'NVDA',
    displaySymbol: 'NVDA',
    name: 'NVIDIA Corporation',
    category: 'global',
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
    category: 'global',
    exchange: 'NASDAQ',
    quoteCurrency: 'USD',
    yahooSymbol: 'AAPL',
    fallbackPrice: 234.4,
    fallbackChange: 0.62,
    fallbackVolume: 48_000_000,
  },
  {
    symbol: 'MSFT',
    displaySymbol: 'MSFT',
    name: 'Microsoft Corporation',
    category: 'global',
    exchange: 'NASDAQ',
    quoteCurrency: 'USD',
    yahooSymbol: 'MSFT',
    fallbackPrice: 428.9,
    fallbackChange: 0.78,
    fallbackVolume: 22_400_000,
  },
  {
    symbol: 'GOOGL',
    displaySymbol: 'GOOGL',
    name: 'Alphabet Inc. (Google)',
    category: 'global',
    exchange: 'NASDAQ',
    quoteCurrency: 'USD',
    yahooSymbol: 'GOOGL',
    fallbackPrice: 185.2,
    fallbackChange: 0.54,
    fallbackVolume: 24_800_000,
  },
  {
    symbol: 'AMZN',
    displaySymbol: 'AMZN',
    name: 'Amazon.com, Inc.',
    category: 'global',
    exchange: 'NASDAQ',
    quoteCurrency: 'USD',
    yahooSymbol: 'AMZN',
    fallbackPrice: 210.35,
    fallbackChange: 1.12,
    fallbackVolume: 39_600_000,
  },
  {
    symbol: 'TSLA',
    displaySymbol: 'TSLA',
    name: 'Tesla, Inc.',
    category: 'global',
    exchange: 'NASDAQ',
    quoteCurrency: 'USD',
    yahooSymbol: 'TSLA',
    fallbackPrice: 352.1,
    fallbackChange: -1.34,
    fallbackVolume: 82_000_000,
  },

  // Forex (6 Live Pairs: Rupiah + Major FX via Yahoo Finance + Open ER fallback)
  {
    symbol: 'USDIDR',
    displaySymbol: 'USD/IDR',
    name: 'Dolar AS / Rupiah',
    category: 'forex',
    exchange: 'FX Spot',
    quoteCurrency: 'IDR',
    yahooSymbol: 'IDR=X',
    fallbackPrice: 15940,
    fallbackChange: 0.14,
    fallbackVolume: 0,
  },
  {
    symbol: 'SGDIDR',
    displaySymbol: 'SGD/IDR',
    name: 'Dolar Singapura / Rupiah',
    category: 'forex',
    exchange: 'FX Spot',
    quoteCurrency: 'IDR',
    yahooSymbol: 'SGDIDR=X',
    fallbackPrice: 11920,
    fallbackChange: 0.11,
    fallbackVolume: 0,
  },
  {
    symbol: 'EURUSD',
    displaySymbol: 'EUR/USD',
    name: 'Euro / Dolar AS',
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
    name: 'Poundsterling / Dolar AS',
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
    name: 'Dolar AS / Yen Jepang',
    category: 'forex',
    exchange: 'FX Spot',
    quoteCurrency: 'USD',
    yahooSymbol: 'JPY=X',
    fallbackPrice: 150.45,
    fallbackChange: 0.31,
    fallbackVolume: 0,
  },
  {
    symbol: 'AUDUSD',
    displaySymbol: 'AUD/USD',
    name: 'Dolar Australia / Dolar AS',
    category: 'forex',
    exchange: 'FX Spot',
    quoteCurrency: 'USD',
    yahooSymbol: 'AUDUSD=X',
    fallbackPrice: 0.6512,
    fallbackChange: 0.19,
    fallbackVolume: 0,
  },
];

async function fetchWithTimeout(url: string, timeoutMs = 5000): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; RYUWI-MarketBrief/1.0)' },
      cache: 'no-store',
    });
  } finally {
    clearTimeout(timer);
  }
}

async function fetchYahooQuote(yahooSymbol: string): Promise<Partial<MarketAsset> | null> {
  try {
    const res = await fetchWithTimeout(
      `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(yahooSymbol)}?interval=1d&range=1mo`
    );
    if (!res.ok) return null;
    const json = await res.json();
    const result = json?.chart?.result?.[0];
    const meta = result?.meta;
    if (!meta || typeof meta.regularMarketPrice !== 'number') return null;

    const price = Number(meta.regularMarketPrice);
    const closesRaw: unknown[] = result?.indicators?.quote?.[0]?.close ?? [];
    const validCloses = closesRaw
      .filter((v): v is number => typeof v === 'number' && Number.isFinite(v) && v > 0);

    // Accurate previous trading day close from history or meta
    const prevFromHistory =
      validCloses.length >= 2 ? validCloses[validCloses.length - 2] : undefined;
    const prev = Number(
      meta.previousClose || prevFromHistory || meta.chartPreviousClose || price
    );
    const changePercent = prev > 0 ? ((price - prev) / prev) * 100 : 0;

    const sparkline = validCloses.slice(-10);
    if (sparkline.length > 0 && sparkline[sparkline.length - 1] !== price) {
      sparkline.push(price);
    }

    const marketTime =
      typeof meta.regularMarketTime === 'number'
        ? new Date(meta.regularMarketTime * 1000).toISOString()
        : undefined;

    return {
      price,
      previousClose: prev,
      changePercent: Number(changePercent.toFixed(2)),
      high24h: Number(meta.regularMarketDayHigh || price * 1.012),
      low24h: Number(meta.regularMarketDayLow || price * 0.988),
      fiftyTwoWeekHigh:
        typeof meta.fiftyTwoWeekHigh === 'number' ? Number(meta.fiftyTwoWeekHigh) : undefined,
      fiftyTwoWeekLow:
        typeof meta.fiftyTwoWeekLow === 'number' ? Number(meta.fiftyTwoWeekLow) : undefined,
      volume24h: Number(meta.regularMarketVolume || 0),
      sparkline: sparkline.length >= 2 ? sparkline : undefined,
      marketTime,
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
  if (cachedOverview && now - cachedOverview.fetchedAt < 20_000) {
    return {
      assets: cachedOverview.data,
      liveCount: cachedOverview.data.filter((a) => a.isLive).length,
      updatedAt: new Date(cachedOverview.fetchedAt).toISOString(),
    };
  }

  const yahooDefs = WATCHLIST_DEFINITIONS.filter((d) => d.yahooSymbol);
  const [fxRates, ...yahooResults] = await Promise.all([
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
    let live = yahooMap.get(def.symbol);

    // Secondary live FX fallback via Open ER API if Yahoo FX didn't respond
    if (!live && def.category === 'forex' && fxRates) {
      let fxPrice: number | null = null;
      if (def.symbol === 'USDIDR' && fxRates.IDR) fxPrice = fxRates.IDR;
      if (def.symbol === 'SGDIDR' && fxRates.IDR && fxRates.SGD) fxPrice = fxRates.IDR / fxRates.SGD;
      if (def.symbol === 'EURUSD' && fxRates.EUR) fxPrice = 1 / fxRates.EUR;
      if (def.symbol === 'GBPUSD' && fxRates.GBP) fxPrice = 1 / fxRates.GBP;
      if (def.symbol === 'USDJPY' && fxRates.JPY) fxPrice = fxRates.JPY;
      if (def.symbol === 'AUDUSD' && fxRates.AUD) fxPrice = 1 / fxRates.AUD;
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
      def.category === 'forex'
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
      yahooSymbol: def.yahooSymbol,
      price,
      previousClose: live?.previousClose,
      changePercent: Number((live?.changePercent ?? def.fallbackChange).toFixed(2)),
      high24h: live?.high24h ?? Number((price * 1.018).toFixed(4)),
      low24h: live?.low24h ?? Number((price * 0.982).toFixed(4)),
      fiftyTwoWeekHigh: live?.fiftyTwoWeekHigh,
      fiftyTwoWeekLow: live?.fiftyTwoWeekLow,
      volume24h: live?.volume24h ?? def.fallbackVolume,
      sparkline: live?.sparkline,
      marketTime: live?.marketTime,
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

  if (def.yahooSymbol) {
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
