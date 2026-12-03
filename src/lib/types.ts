export type AssetCategory = 'macro' | 'crypto' | 'stocks' | 'forex';

export type Timeframe = '15m' | '1h' | '4h' | '1d';

export interface MarketAsset {
  symbol: string;
  displaySymbol: string;
  name: string;
  category: AssetCategory;
  exchange: string;
  dataSource: string;
  price: number;
  changePercent: number;
  high24h: number;
  low24h: number;
  volume24h: number;
  quoteCurrency: string;
  binanceStream?: string;
  yahooSymbol?: string;
  isLive: boolean;
  updatedAt: string;
}

export interface Candle {
  time: number; // unix ms
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface MarketSentiment {
  value: number; // 0-100
  classification: string;
  previousValue: number;
  weekAgoValue: number;
  history: Array<{ value: number; classification: string; timestamp: string }>;
  source: string;
  isLive: boolean;
  updatedAt: string;
}

export interface PriceAlert {
  id: string;
  symbol: string;
  displaySymbol: string;
  condition: 'above' | 'below';
  targetPrice: number;
  triggered: boolean;
  createdAt: string;
}
