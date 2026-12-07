import { NextResponse } from 'next/server';
import { getMarketCandles, WATCHLIST_DEFINITIONS } from '@/lib/market-data';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import type { Timeframe } from '@/lib/types';

export const dynamic = 'force-dynamic';

const VALID_TF: Timeframe[] = ['15m', '1h', '4h', '1d'];
const VALID_SYMBOLS = new Set(WATCHLIST_DEFINITIONS.map((d) => d.symbol));

export async function GET(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`candles:${ip}`, 60, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Terlalu banyak permintaan. Coba lagi sebentar lagi.' },
      {
        status: 429,
        headers: { 'Retry-After': String(rl.retryAfterSeconds) },
      }
    );
  }

  const { searchParams } = new URL(request.url);
  const symbol = (searchParams.get('symbol') || 'IHSG').trim();
  if (!VALID_SYMBOLS.has(symbol)) {
    return NextResponse.json({ error: 'Simbol instrumen tidak dikenal.' }, { status: 400 });
  }

  const tfParam = (searchParams.get('interval') || '1d') as Timeframe;
  const interval: Timeframe = VALID_TF.includes(tfParam) ? tfParam : '1d';

  const data = await getMarketCandles(symbol, interval);
  return NextResponse.json(
    { symbol, interval, ...data },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60',
      },
    }
  );
}
