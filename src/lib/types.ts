export type AssetCategory = 'macro' | 'idx' | 'global' | 'forex';

export type Timeframe = '15m' | '1h' | '4h' | '1d';

export interface MarketAsset {
  symbol: string;
  displaySymbol: string;
  name: string;
  category: AssetCategory;
  exchange: string;
  dataSource: string;
  price: number;
  previousClose?: number;
  changePercent: number;
  high24h: number;
  low24h: number;
  fiftyTwoWeekHigh?: number;
  fiftyTwoWeekLow?: number;
  volume24h: number;
  quoteCurrency: string;
  yahooSymbol?: string;
  sparkline?: number[];
  marketTime?: string;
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

export type NewsCategory = 'idx' | 'global' | 'forex';

export type NewsLanguage = 'id' | 'en';

export type NewsTopic =
  | 'Bank Sentral'
  | 'Emiten'
  | 'Rupiah & FX'
  | 'Makro'
  | 'Komoditas'
  | 'Pasar Global';

export interface NewsArticle {
  id: string;
  title: string;
  summary: string;
  url: string;
  imageUrl?: string;
  source: string;
  category: NewsCategory;
  topic: NewsTopic;
  language: NewsLanguage;
  publishedAt: string;
  relatedSymbols: string[];
  isLive: boolean;
}

export interface NewsFeedResponse {
  articles: NewsArticle[];
  sourcesActive: string[];
  liveCount: number;
  updatedAt: string;
}

export interface GlossaryTerm {
  term: string;
  short: string;
  detail: string;
  category: 'Saham IDX' | 'Saham Global' | 'Forex' | 'Makro';
}

export interface EconomicEvent {
  id: string;
  title: string;
  region: 'Indonesia' | 'Amerika Serikat' | 'Zona Euro' | 'Jepang';
  impact: 'Tinggi' | 'Menengah';
  scheduleLabel: string;
  whyItMatters: string;
  affectedMarkets: string[];
}
