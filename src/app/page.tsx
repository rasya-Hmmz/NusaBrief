import { getMarketCandles, getMarketOverview } from '@/lib/market-data';
import { DashboardClient } from '@/components/dashboard/DashboardClient';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [overview, initialCandleData] = await Promise.all([
    getMarketOverview(),
    getMarketCandles('BTCUSDT', '1h'),
  ]);

  return (
    <DashboardClient
      initialAssets={overview.assets}
      initialCandles={initialCandleData.candles}
      initialCandleSource={initialCandleData.isLive ? 'live' : 'snapshot'}
    />
  );
}
