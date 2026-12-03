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
