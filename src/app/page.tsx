import { getMarketCandles, getMarketOverview } from '@/lib/market-data';
import { getMarketNews } from '@/lib/news-feed';
import { DashboardClient } from '@/components/dashboard/DashboardClient';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [overview, newsFeed, initialCandleData] = await Promise.all([
    getMarketOverview(),
    getMarketNews(),
    getMarketCandles('IHSG', '1d'),
  ]);

  return (
    <DashboardClient
      initialAssets={overview.assets}
      initialArticles={newsFeed.articles}
      initialSources={newsFeed.sourcesActive}
      initialCandles={initialCandleData.candles}
      initialCandleSource={initialCandleData.isLive ? 'live' : 'snapshot'}
    />
  );
}
