import { NextResponse } from 'next/server';
import { getMarketOverview } from '@/lib/market-data';

export const dynamic = 'force-dynamic';

export async function GET() {
  const data = await getMarketOverview();
  return NextResponse.json(data);
}
