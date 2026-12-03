import { getMarketCandles, getMarketOverview, getMarketSentiment } from '@/lib/market-data';
import { DashboardClient } from '@/components/dashboard/DashboardClient';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [overview, sentiment, initialCandleData] = await Promise.all([
    getMarketOverview(),
    getMarketSentiment(),
    getMarketCandles('BTCUSDT', '1h'),
  ]);

  return (
    <DashboardClient
      initialAssets={overview.assets}
      initialSentiment={sentiment}
      initialCandles={initialCandleData.candles}
      initialCandleSource={initialCandleData.isLive ? 'live' : 'snapshot'}
    />
  );
}
