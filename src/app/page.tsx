import { getMarketCandles, getMarketOverview } from '@/lib/market-data';
import { TerminalClient } from '@/components/terminal/TerminalClient';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [overview, initialCandleData] = await Promise.all([
    getMarketOverview(),
    getMarketCandles('BTCUSDT', '1h'),
  ]);

  return (
    <TerminalClient
      initialAssets={overview.assets}
      initialCandles={initialCandleData.candles}
      initialCandleSource={initialCandleData.isLive ? 'live' : 'snapshot'}
    />
  );
}
