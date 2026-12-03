import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export interface DepthLevel {
  price: number;
  qty: number;
  total: number;
}

export interface OrderBookData {
  symbol: string;
  bids: DepthLevel[];
  asks: DepthLevel[];
  spread: number;
  spreadBps: number;
  bidVolume: number;
  askVolume: number;
  buyPressurePct: number;
  isLive: boolean;
  updatedAt: string;
}

const ALLOWED_CRYPTO = new Set([
  'BTCUSDT',
  'ETHUSDT',
  'SOLUSDT',
  'BNBUSDT',
  'XRPUSDT',
  'DOGEUSDT',
]);

async function fetchBinanceDepth(symbol: string): Promise<OrderBookData | null> {
  const endpoints = [
    `https://api.binance.com/api/v3/depth?symbol=${symbol}&limit=8`,
    `https://data-api.binance.vision/api/v3/depth?symbol=${symbol}&limit=8`,
  ];

  for (const url of endpoints) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3500);
      const res = await fetch(url, {
        signal: controller.signal,
        cache: 'no-store',
      });
      clearTimeout(timeout);
      if (!res.ok) continue;

      const raw = (await res.json()) as {
        bids?: Array<[string, string]>;
        asks?: Array<[string, string]>;
      };

      if (!Array.isArray(raw.bids) || !Array.isArray(raw.asks) || raw.bids.length === 0) {
        continue;
      }

      let bidCum = 0;
      const bids: DepthLevel[] = raw.bids.slice(0, 6).map(([p, q]) => {
        const price = Number(p);
        const qty = Number(q);
        bidCum += qty;
        return { price, qty, total: Number(bidCum.toFixed(4)) };
      });

      let askCum = 0;
      const asks: DepthLevel[] = raw.asks.slice(0, 6).map(([p, q]) => {
        const price = Number(p);
        const qty = Number(q);
        askCum += qty;
        return { price, qty, total: Number(askCum.toFixed(4)) };
      });

      const bestBid = bids[0]?.price ?? 0;
      const bestAsk = asks[0]?.price ?? 0;
      const spread = bestAsk > bestBid ? Number((bestAsk - bestBid).toFixed(6)) : 0;
      const mid = (bestAsk + bestBid) / 2;
      const spreadBps = mid > 0 ? Number(((spread / mid) * 10_000).toFixed(2)) : 0;
      const totalVol = bidCum + askCum;
      const buyPressurePct =
        totalVol > 0 ? Number(((bidCum / totalVol) * 100).toFixed(1)) : 50;

      return {
        symbol,
        bids,
        asks,
        spread,
        spreadBps,
        bidVolume: Number(bidCum.toFixed(4)),
        askVolume: Number(askCum.toFixed(4)),
        buyPressurePct,
        isLive: true,
        updatedAt: new Date().toISOString(),
      };
    } catch {
      // Try next endpoint
    }
  }
  return null;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const symbol = (searchParams.get('symbol') || 'BTCUSDT').trim().toUpperCase();

  if (!ALLOWED_CRYPTO.has(symbol)) {
    return NextResponse.json(
      { error: 'Order book depth is available for live crypto pairs only.' },
      { status: 400 }
    );
  }

  const live = await fetchBinanceDepth(symbol);
  if (live) {
    return NextResponse.json(live);
  }

  return NextResponse.json(
    {
      symbol,
      bids: [],
      asks: [],
      spread: 0,
      spreadBps: 0,
      bidVolume: 0,
      askVolume: 0,
      buyPressurePct: 50,
      isLive: false,
      updatedAt: new Date().toISOString(),
    } satisfies OrderBookData,
    { status: 200 }
  );
}
