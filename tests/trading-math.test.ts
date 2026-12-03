import { describe, expect, it } from 'vitest';
import {
  calculatePositionRisk,
  computeMovingAverage,
  formatAssetPrice,
} from '@/lib/trading-math';
import type { Candle } from '@/lib/types';

describe('Trading math utilities', () => {
  it('computes LONG position size, risk amount, and risk:reward accurately', () => {
    const res = calculatePositionRisk({
      accountBalance: 10000,
      riskPercent: 2,
      entryPrice: 100,
      stopLoss: 95,
      takeProfit: 115,
    });

    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.direction).toBe('LONG');
    expect(res.riskAmount).toBe(200);
    expect(res.positionSizeUnits).toBe(40);
    expect(res.positionValue).toBe(4000);
    expect(res.potentialProfit).toBe(600);
    expect(res.riskRewardRatio).toBe(3);
  });

  it('computes SHORT setups and rejects invalid TP/SL directions', () => {
    const shortRes = calculatePositionRisk({
      accountBalance: 5000,
      riskPercent: 1,
      entryPrice: 200,
      stopLoss: 210,
      takeProfit: 180,
    });
    expect(shortRes.ok).toBe(true);
    if (shortRes.ok) {
      expect(shortRes.direction).toBe('SHORT');
      expect(shortRes.riskAmount).toBe(50);
      expect(shortRes.riskRewardRatio).toBe(2);
    }

    const invalid = calculatePositionRisk({
      accountBalance: 5000,
      riskPercent: 1,
      entryPrice: 200,
      stopLoss: 190,
      takeProfit: 180, // invalid for LONG
    });
    expect(invalid.ok).toBe(false);
  });

  it('computes simple moving average with nulls before period', () => {
    const candles: Candle[] = [10, 20, 30, 40, 50].map((close, idx) => ({
      time: idx * 60_000,
      open: close,
      high: close,
      low: close,
      close,
      volume: 100,
    }));

    expect(computeMovingAverage(candles, 3)).toEqual([null, null, 20, 30, 40]);
  });

  it('formats crypto, forex, and IDR prices cleanly', () => {
    expect(formatAssetPrice(16250.4, 'forex', 'IDR')).toBe('Rp 16,250');
    expect(formatAssetPrice(1.08425, 'forex', 'USD')).toBe('1.0842');
    expect(formatAssetPrice(95420.5, 'crypto', 'USD')).toBe('$95,420.50');
    expect(formatAssetPrice(0.1842, 'crypto', 'USD')).toBe('$0.1842');
  });
});
