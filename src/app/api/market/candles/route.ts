import { NextResponse } from 'next/server';
import { getMarketCandles } from '@/lib/market-data';
import type { Timeframe } from '@/lib/types';

export const dynamic = 'force-dynamic';

const VALID_TF: Timeframe[] = ['15m', '1h', '4h', '1d'];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const symbol = (searchParams.get('symbol') || 'BTCUSDT').trim();
  const tfParam = (searchParams.get('interval') || '1h') as Timeframe;
  const interval: Timeframe = VALID_TF.includes(tfParam) ? tfParam : '1h';

  const data = await getMarketCandles(symbol, interval);
  return NextResponse.json({ symbol, interval, ...data });
}
