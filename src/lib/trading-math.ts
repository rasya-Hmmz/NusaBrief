import type { AssetCategory, Candle } from './types';

export interface PositionRiskInput {
  accountBalance: number;
  riskPercent: number;
  entryPrice: number;
  stopLoss: number;
  takeProfit: number;
}

export interface PositionRiskResult {
  ok: true;
  direction: 'LONG' | 'SHORT';
  riskAmount: number;
  stopDistance: number;
  stopDistancePercent: number;
  positionSizeUnits: number;
  positionValue: number;
  potentialProfit: number;
  riskRewardRatio: number;
}

export function calculatePositionRisk(
  input: PositionRiskInput
): PositionRiskResult | { ok: false; error: string } {
  const { accountBalance, riskPercent, entryPrice, stopLoss, takeProfit } = input;

  if (accountBalance <= 0 || Number.isNaN(accountBalance)) {
    return { ok: false, error: 'Account balance must be greater than 0' };
  }
  if (riskPercent <= 0 || riskPercent > 100 || Number.isNaN(riskPercent)) {
    return { ok: false, error: 'Risk % must be between 0.1 and 100' };
  }
  if (entryPrice <= 0 || stopLoss <= 0 || takeProfit <= 0) {
    return { ok: false, error: 'Entry, Stop Loss, and Take Profit must be positive' };
  }
  if (entryPrice === stopLoss) {
    return { ok: false, error: 'Stop Loss cannot equal Entry Price' };
  }

  const direction: 'LONG' | 'SHORT' = stopLoss < entryPrice ? 'LONG' : 'SHORT';

  if (direction === 'LONG' && takeProfit <= entryPrice) {
    return { ok: false, error: 'For a LONG setup, Take Profit must be above Entry Price' };
  }
  if (direction === 'SHORT' && takeProfit >= entryPrice) {
    return { ok: false, error: 'For a SHORT setup, Take Profit must be below Entry Price' };
  }

  const riskAmount = accountBalance * (riskPercent / 100);
  const stopDistance = Math.abs(entryPrice - stopLoss);
  const rewardDistance = Math.abs(takeProfit - entryPrice);
  const stopDistancePercent = (stopDistance / entryPrice) * 100;
  const positionSizeUnits = riskAmount / stopDistance;
  const positionValue = positionSizeUnits * entryPrice;
  const potentialProfit = positionSizeUnits * rewardDistance;
  const riskRewardRatio = rewardDistance / stopDistance;

  return {
    ok: true,
    direction,
    riskAmount: Number(riskAmount.toFixed(2)),
    stopDistance: Number(stopDistance.toFixed(6)),
    stopDistancePercent: Number(stopDistancePercent.toFixed(2)),
    positionSizeUnits: Number(positionSizeUnits.toFixed(4)),
    positionValue: Number(positionValue.toFixed(2)),
    potentialProfit: Number(potentialProfit.toFixed(2)),
    riskRewardRatio: Number(riskRewardRatio.toFixed(2)),
  };
}

export function computeMovingAverage(candles: Candle[], period: number): Array<number | null> {
  if (period <= 0) return candles.map(() => null);
  const result: Array<number | null> = [];
  let sum = 0;

  for (let i = 0; i < candles.length; i += 1) {
    sum += candles[i].close;
    if (i >= period) {
      sum -= candles[i - period].close;
    }
    if (i >= period - 1) {
      result.push(Number((sum / period).toFixed(6)));
    } else {
      result.push(null);
    }
  }
  return result;
}

export function formatAssetPrice(
  price: number,
  category: AssetCategory,
  quoteCurrency = 'USD'
): string {
  if (!Number.isFinite(price)) return '—';

  if (quoteCurrency === 'IDR') {
    return `Rp ${Math.round(price).toLocaleString('en-US')}`;
  }

  if (quoteCurrency === 'PTS') {
    return price.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  if (category === 'forex') {
    if (price >= 100) return price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return price.toFixed(4);
  }

  if (price >= 1000) {
    return `$${price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  if (price >= 1) {
    return `$${price.toFixed(2)}`;
  }
  return `$${price.toFixed(4)}`;
}

export function formatCompactNumber(value: number): string {
  if (!Number.isFinite(value) || value === 0) return '—';
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(2)}B`;
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(2)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`;
  return value.toFixed(0);
}

export interface TechnicalSummary {
  rsi14: number;
  rsiSignal: 'Overbought' | 'Oversold' | 'Bullish' | 'Bearish' | 'Neutral';
  macd: {
    line: number;
    signal: number;
    histogram: number;
    bias: 'Bullish' | 'Bearish' | 'Neutral';
  };
  ema20: number;
  ema50: number;
  emaTrend: 'Bullish' | 'Bearish' | 'Neutral';
  atr14: number;
  atrPercent: number;
  bollinger: {
    upper: number;
    middle: number;
    lower: number;
    percentB: number;
  };
  pivots: {
    pivot: number;
    r1: number;
    r2: number;
    s1: number;
    s2: number;
  };
  volumeRatio: number;
  bias: {
    label: 'Strong Buy' | 'Buy' | 'Neutral' | 'Sell' | 'Strong Sell';
    bullishCount: number;
    bearishCount: number;
    neutralCount: number;
  };
}

export function computeEMASeries(values: number[], period: number): number[] {
  if (values.length === 0) return [];
  const k = 2 / (period + 1);
  const result: number[] = [values[0]];
  for (let i = 1; i < values.length; i += 1) {
    result.push(values[i] * k + result[i - 1] * (1 - k));
  }
  return result;
}

export function computeRSI(candles: Candle[], period = 14): number {
  if (candles.length < 2) return 50;
  const lookback = Math.min(period, candles.length - 1);
  let gains = 0;
  let losses = 0;

  for (let i = candles.length - lookback; i < candles.length; i += 1) {
    const diff = candles[i].close - candles[i - 1].close;
    if (diff > 0) gains += diff;
    else losses += Math.abs(diff);
  }

  const avgGain = gains / lookback;
  const avgLoss = losses / lookback;
  if (avgLoss === 0) return avgGain === 0 ? 50 : 100;
  const rs = avgGain / avgLoss;
  return Number((100 - 100 / (1 + rs)).toFixed(2));
}

export function computeATR(candles: Candle[], period = 14): number {
  if (candles.length < 2) return 0;
  const trs: number[] = [];
  for (let i = 1; i < candles.length; i += 1) {
    const cur = candles[i];
    const prevClose = candles[i - 1].close;
    const tr = Math.max(
      cur.high - cur.low,
      Math.abs(cur.high - prevClose),
      Math.abs(cur.low - prevClose)
    );
    trs.push(tr);
  }
  const slice = trs.slice(-Math.min(period, trs.length));
  const avg = slice.reduce((acc, v) => acc + v, 0) / (slice.length || 1);
  return Number(avg.toFixed(6));
}

export function computeTechnicalSummary(candles: Candle[]): TechnicalSummary | null {
  if (candles.length < 5) return null;

  const closes = candles.map((c) => c.close);
  const lastCandle = candles[candles.length - 1];
  const lastPrice = lastCandle.close;

  // RSI (14)
  const rsi14 = computeRSI(candles, 14);
  const rsiSignal: TechnicalSummary['rsiSignal'] =
    rsi14 >= 70
      ? 'Overbought'
      : rsi14 <= 30
        ? 'Oversold'
        : rsi14 >= 55
          ? 'Bullish'
          : rsi14 <= 45
            ? 'Bearish'
            : 'Neutral';

  // MACD (12, 26, 9)
  const ema12 = computeEMASeries(closes, 12);
  const ema26 = computeEMASeries(closes, 26);
  const macdLineSeries = ema12.map((v, i) => v - ema26[i]);
  const signalSeries = computeEMASeries(macdLineSeries, 9);
  const macdLine = macdLineSeries[macdLineSeries.length - 1] ?? 0;
  const macdSignal = signalSeries[signalSeries.length - 1] ?? 0;
  const macdHist = macdLine - macdSignal;
  const macdBias: 'Bullish' | 'Bearish' | 'Neutral' =
    macdHist > 0 ? 'Bullish' : macdHist < 0 ? 'Bearish' : 'Neutral';

  // EMA 20 vs EMA 50
  const ema20Series = computeEMASeries(closes, 20);
  const ema50Series = computeEMASeries(closes, 50);
  const ema20 = ema20Series[ema20Series.length - 1] ?? lastPrice;
  const ema50 = ema50Series[ema50Series.length - 1] ?? lastPrice;
  const emaTrend: 'Bullish' | 'Bearish' | 'Neutral' =
    ema20 > ema50 && lastPrice >= ema20
      ? 'Bullish'
      : ema20 < ema50 && lastPrice <= ema20
        ? 'Bearish'
        : 'Neutral';

  // ATR (14)
  const atr14 = computeATR(candles, 14);
  const atrPercent = lastPrice > 0 ? Number(((atr14 / lastPrice) * 100).toFixed(2)) : 0;

  // Bollinger Bands (20, 2)
  const bbWindow = closes.slice(-Math.min(20, closes.length));
  const middle = bbWindow.reduce((a, b) => a + b, 0) / bbWindow.length;
  const variance =
    bbWindow.reduce((acc, v) => acc + (v - middle) ** 2, 0) / bbWindow.length;
  const stdDev = Math.sqrt(variance);
  const upper = middle + 2 * stdDev;
  const lower = middle - 2 * stdDev;
  const percentB =
    upper !== lower
      ? Number((((lastPrice - lower) / (upper - lower)) * 100).toFixed(1))
      : 50;

  // Classic Pivot Points from recent session window (last 24 bars)
  const pivotWindow = candles.slice(-Math.min(24, candles.length));
  const sessionHigh = Math.max(...pivotWindow.map((c) => c.high));
  const sessionLow = Math.min(...pivotWindow.map((c) => c.low));
  const sessionClose = pivotWindow[pivotWindow.length - 1].close;
  const pivot = (sessionHigh + sessionLow + sessionClose) / 3;
  const r1 = 2 * pivot - sessionLow;
  const s1 = 2 * pivot - sessionHigh;
  const r2 = pivot + (sessionHigh - sessionLow);
  const s2 = pivot - (sessionHigh - sessionLow);

  // Volume Ratio (latest vs 20-bar avg)
  const volWindow = candles.slice(-Math.min(20, candles.length));
  const avgVol = volWindow.reduce((acc, c) => acc + c.volume, 0) / (volWindow.length || 1);
  const volumeRatio = avgVol > 0 ? Number((lastCandle.volume / avgVol).toFixed(2)) : 1;

  // Transparent Composite Bias (4 factors: RSI, MACD, EMA Trend, Price vs Pivot)
  const votes: Array<'bull' | 'bear' | 'neutral'> = [
    rsi14 >= 55 && rsi14 < 70
      ? 'bull'
      : rsi14 <= 45 && rsi14 > 30
        ? 'bear'
        : rsi14 <= 30
          ? 'bull' // oversold rebound zone
          : rsi14 >= 70
            ? 'bear' // overbought caution
            : 'neutral',
    macdBias === 'Bullish' ? 'bull' : macdBias === 'Bearish' ? 'bear' : 'neutral',
    emaTrend === 'Bullish' ? 'bull' : emaTrend === 'Bearish' ? 'bear' : 'neutral',
    lastPrice > pivot ? 'bull' : lastPrice < pivot ? 'bear' : 'neutral',
  ];

  const bullishCount = votes.filter((v) => v === 'bull').length;
  const bearishCount = votes.filter((v) => v === 'bear').length;
  const neutralCount = votes.filter((v) => v === 'neutral').length;

  let label: TechnicalSummary['bias']['label'] = 'Neutral';
  if (bullishCount >= 4) label = 'Strong Buy';
  else if (bullishCount >= 3) label = 'Buy';
  else if (bearishCount >= 4) label = 'Strong Sell';
  else if (bearishCount >= 3) label = 'Sell';

  return {
    rsi14,
    rsiSignal,
    macd: {
      line: Number(macdLine.toFixed(6)),
      signal: Number(macdSignal.toFixed(6)),
      histogram: Number(macdHist.toFixed(6)),
      bias: macdBias,
    },
    ema20: Number(ema20.toFixed(6)),
    ema50: Number(ema50.toFixed(6)),
    emaTrend,
    atr14,
    atrPercent,
    bollinger: {
      upper: Number(upper.toFixed(6)),
      middle: Number(middle.toFixed(6)),
      lower: Number(lower.toFixed(6)),
      percentB,
    },
    pivots: {
      pivot: Number(pivot.toFixed(6)),
      r1: Number(r1.toFixed(6)),
      r2: Number(r2.toFixed(6)),
      s1: Number(s1.toFixed(6)),
      s2: Number(s2.toFixed(6)),
    },
    volumeRatio,
    bias: {
      label,
      bullishCount,
      bearishCount,
      neutralCount,
    },
  };
}
