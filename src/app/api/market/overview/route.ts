import { NextResponse } from 'next/server';
import { getMarketOverview } from '@/lib/market-data';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`overview:${ip}`, 60, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Terlalu banyak permintaan. Coba lagi sebentar lagi.' },
      {
        status: 429,
        headers: { 'Retry-After': String(rl.retryAfterSeconds) },
      }
    );
  }

  const data = await getMarketOverview();
  return NextResponse.json(data, {
    headers: {
      'Cache-Control': 'public, s-maxage=20, stale-while-revalidate=40',
    },
  });
}
