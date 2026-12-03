'use client';

import { useEffect, useMemo, useState } from 'react';
import { Bell, Calculator, CheckCircle2, Crosshair, Plus, Trash2 } from 'lucide-react';
import type { MarketAsset, PriceAlert } from '@/lib/types';
import { calculatePositionRisk, formatAssetPrice } from '@/lib/trading-math';

interface TraderToolsPanelProps {
  asset: MarketAsset;
  atr14?: number;
  alerts: PriceAlert[];
  onAddAlert: (condition: 'above' | 'below', targetPrice: number) => void;
  onRemoveAlert: (id: string) => void;
}

function smartRound(value: number, asset: MarketAsset): string {
  if (asset.quoteCurrency === 'IDR') return String(Math.round(value));
  if (asset.category === 'forex') return value >= 100 ? value.toFixed(2) : value.toFixed(4);
  if (value >= 100) return value.toFixed(2);
  if (value >= 1) return value.toFixed(3);
  return value.toFixed(4);
}

export function TraderToolsPanel({
  asset,
  atr14,
  alerts,
  onAddAlert,
  onRemoveAlert,
}: TraderToolsPanelProps) {
  const [activeTab, setActiveTab] = useState<'risk' | 'alerts'>('risk');

  // Position Risk Calculator state
  const [balance, setBalance] = useState('10000');
  const [riskPct, setRiskPct] = useState('1');
  const [entry, setEntry] = useState(() => smartRound(asset.price, asset));
  const [stopLoss, setStopLoss] = useState(() => smartRound(asset.price * 0.98, asset));
  const [takeProfit, setTakeProfit] = useState(() => smartRound(asset.price * 1.04, asset));

  // Price Alert state
  const [alertCondition, setAlertCondition] = useState<'above' | 'below'>('above');
  const [alertTarget, setAlertTarget] = useState(() => smartRound(asset.price * 1.01, asset));

  // Sync sensible defaults when active asset changes
  useEffect(() => {
    setEntry(smartRound(asset.price, asset));
    setStopLoss(smartRound(asset.price * 0.98, asset));
    setTakeProfit(smartRound(asset.price * 1.04, asset));
    setAlertTarget(smartRound(asset.price * 1.01, asset));
    setAlertCondition('above');
  }, [asset.symbol]);

  const calc = useMemo(() => {
    return calculatePositionRisk({
      accountBalance: Number(balance),
      riskPercent: Number(riskPct),
      entryPrice: Number(entry),
      stopLoss: Number(stopLoss),
      takeProfit: Number(takeProfit),
    });
  }, [balance, riskPct, entry, stopLoss, takeProfit]);

  const applyLivePrice = () => {
    const p = asset.price;
    setEntry(smartRound(p, asset));
    setStopLoss(smartRound(p * 0.98, asset));
    setTakeProfit(smartRound(p * 1.04, asset));
  };

  const applyAtrSetup = () => {
    const p = asset.price;
    const stopDist = atr14 && atr14 > 0 ? atr14 * 1.5 : p * 0.02;
    setEntry(smartRound(p, asset));
    setStopLoss(smartRound(Math.max(0.0001, p - stopDist), asset));
    setTakeProfit(smartRound(p + stopDist * 2, asset));
  };

  const handleCreateAlert = (e: React.FormEvent) => {
    e.preventDefault();
    const numericTarget = Number(alertTarget);
    if (!Number.isFinite(numericTarget) || numericTarget <= 0) return;
    onAddAlert(alertCondition, numericTarget);
  };

  const activeAlertsCount = alerts.filter((a) => !a.triggered).length;

  return (
    <aside className="terminal-panel flex flex-col rounded-2xl p-4">
      {/* Tabs */}
      <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#0B0E14] p-1">
        <button
          type="button"
          onClick={() => setActiveTab('risk')}
          className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-medium transition ${
            activeTab === 'risk'
              ? 'bg-[#161D2D] text-slate-100 shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Calculator className="h-3.5 w-3.5 text-sky-400" />
          Risk &amp; Size
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('alerts')}
          className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-medium transition ${
            activeTab === 'alerts'
              ? 'bg-[#161D2D] text-slate-100 shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Bell className="h-3.5 w-3.5 text-amber-400" />
          Alerts
          {activeAlertsCount > 0 && (
            <span className="rounded-full bg-amber-400/15 px-1.5 py-0.5 font-mono text-[10px] text-amber-300">
              {activeAlertsCount}
            </span>
          )}
        </button>
      </div>

      {activeTab === 'risk' ? (
        <div className="mt-4 flex flex-col gap-3.5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-100">Position Sizing</h2>
              <p className="text-[11px] text-slate-400">
                Calculate exact units &amp; R:R for {asset.displaySymbol}
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              {atr14 && atr14 > 0 && (
                <button
                  type="button"
                  onClick={applyAtrSetup}
                  title="Auto-set Stop Loss at 1.5x ATR(14) and Take Profit at 1:2 R:R"
                  className="inline-flex items-center gap-1 rounded-lg border border-amber-400/30 bg-amber-400/10 px-2 py-1 text-[11px] font-medium text-amber-300 transition hover:bg-amber-400/20"
                >
                  1.5× ATR
                </button>
              )}
              <button
                type="button"
                onClick={applyLivePrice}
                className="inline-flex items-center gap-1 rounded-lg border border-sky-400/30 bg-sky-400/10 px-2 py-1 text-[11px] font-medium text-sky-300 transition hover:bg-sky-400/20"
              >
                <Crosshair className="h-3 w-3" />
                Live
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <label className="flex flex-col gap-1">
              <span className="text-[11px] font-medium text-slate-400">
                Capital ({asset.quoteCurrency})
              </span>
              <input
                type="number"
                step="any"
                value={balance}
                onChange={(e) => setBalance(e.target.value)}
                className="terminal-input rounded-lg px-2.5 py-2 font-mono text-xs tabular-nums"
              />
            </label>

            <div className="flex flex-col gap-1">
              <span className="text-[11px] font-medium text-slate-400">Risk %</span>
              <input
                type="number"
                step="0.1"
                value={riskPct}
                onChange={(e) => setRiskPct(e.target.value)}
                className="terminal-input rounded-lg px-2.5 py-2 font-mono text-xs tabular-nums"
              />
            </div>
          </div>

          {/* Quick Risk Presets */}
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] text-slate-500">Preset:</span>
            {['0.5', '1', '2', '3'].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setRiskPct(preset)}
                className={`rounded-md border px-2 py-0.5 font-mono text-[11px] transition ${
                  riskPct === preset
                    ? 'border-sky-400/40 bg-sky-400/15 text-sky-300'
                    : 'border-slate-400/10 bg-[#0B0E14] text-slate-400 hover:text-slate-200'
                }`}
              >
                {preset}%
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-2.5">
            <label className="flex flex-col gap-1">
              <span className="text-[11px] font-medium text-slate-400">Entry Price</span>
              <input
                type="number"
                step="any"
                value={entry}
                onChange={(e) => setEntry(e.target.value)}
                className="terminal-input rounded-lg px-2.5 py-2 font-mono text-xs tabular-nums"
              />
            </label>

            <div className="grid grid-cols-2 gap-2.5">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-medium text-rose-400/90">Stop Loss</span>
                <input
                  type="number"
                  step="any"
                  value={stopLoss}
                  onChange={(e) => setStopLoss(e.target.value)}
                  className="terminal-input rounded-lg px-2.5 py-2 font-mono text-xs tabular-nums"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-medium text-emerald-400/90">Take Profit</span>
                <input
                  type="number"
                  step="any"
                  value={takeProfit}
                  onChange={(e) => setTakeProfit(e.target.value)}
                  className="terminal-input rounded-lg px-2.5 py-2 font-mono text-xs tabular-nums"
                />
              </label>
            </div>
          </div>

          {/* Calculation Output */}
          {calc.ok ? (
            <div className="mt-1 rounded-xl border border-slate-400/10 bg-[#0B0E14]/90 p-3.5">
              <div className="flex items-center justify-between border-b border-slate-400/10 pb-2.5">
                <span
                  className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold ${
                    calc.direction === 'LONG'
                      ? 'bg-emerald-500/15 text-emerald-400'
                      : 'bg-rose-500/15 text-rose-400'
                  }`}
                >
                  {calc.direction} SETUP
                </span>
                <span className="font-mono text-xs font-semibold text-slate-200 tabular-nums">
                  R:R 1 : {calc.riskRewardRatio.toFixed(2)}
                </span>
              </div>

              {/* Risk vs Reward Visual Bar */}
              <div className="mt-3">
                <div className="flex h-2 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="bg-rose-500/80 transition-all"
                    style={{
                      width: `${Math.max(12, Math.min(88, (1 / (1 + calc.riskRewardRatio)) * 100))}%`,
                    }}
                  />
                  <div className="flex-1 bg-emerald-500/80" />
                </div>
                <div className="mt-1 flex justify-between font-mono text-[10px] tabular-nums">
                  <span className="text-rose-400">
                    Risk -{calc.riskAmount.toLocaleString('en-US')}
                  </span>
                  <span className="text-emerald-400">
                    Reward +{calc.potentialProfit.toLocaleString('en-US')}
                  </span>
                </div>
              </div>

              <dl className="mt-3 grid grid-cols-2 gap-2.5 border-t border-slate-400/10 pt-3 font-mono text-xs tabular-nums">
                <div>
                  <dt className="font-sans text-[11px] text-slate-500">Position Size</dt>
                  <dd className="mt-0.5 font-semibold text-slate-100">
                    {calc.positionSizeUnits.toLocaleString('en-US')} units
                  </dd>
                </div>
                <div>
                  <dt className="font-sans text-[11px] text-slate-500">Notional Value</dt>
                  <dd className="mt-0.5 font-semibold text-slate-100">
                    {calc.positionValue.toLocaleString('en-US')}
                  </dd>
                </div>
                <div>
                  <dt className="font-sans text-[11px] text-slate-500">Stop Distance</dt>
                  <dd className="mt-0.5 text-slate-300">{calc.stopDistancePercent}%</dd>
                </div>
                <div>
                  <dt className="font-sans text-[11px] text-slate-500">Max Loss</dt>
                  <dd className="mt-0.5 text-rose-400">
                    -{calc.riskAmount.toLocaleString('en-US')}
                  </dd>
                </div>
              </dl>
            </div>
          ) : (
            <div className="rounded-xl border border-rose-500/25 bg-rose-500/10 px-3 py-2.5 text-xs text-rose-300">
              {calc.error}
            </div>
          )}
        </div>
      ) : (
        <div className="mt-4 flex flex-col gap-3.5">
          <div>
            <h2 className="text-sm font-semibold text-slate-100">Price Alerts</h2>
            <p className="text-[11px] text-slate-400">
              Trigger an instant alert when {asset.displaySymbol} crosses your level.
            </p>
          </div>

          <form onSubmit={handleCreateAlert} className="flex flex-col gap-2.5">
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setAlertCondition('above');
                  setAlertTarget(smartRound(asset.price * 1.01, asset));
                }}
                className={`rounded-lg border py-1.5 text-xs font-medium transition ${
                  alertCondition === 'above'
                    ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                    : 'border-slate-400/10 bg-[#0B0E14] text-slate-400 hover:text-slate-200'
                }`}
              >
                Crosses Above
              </button>
              <button
                type="button"
                onClick={() => {
                  setAlertCondition('below');
                  setAlertTarget(smartRound(asset.price * 0.99, asset));
                }}
                className={`rounded-lg border py-1.5 text-xs font-medium transition ${
                  alertCondition === 'below'
                    ? 'border-rose-500/40 bg-rose-500/15 text-rose-300'
                    : 'border-slate-400/10 bg-[#0B0E14] text-slate-400 hover:text-slate-200'
                }`}
              >
                Crosses Below
              </button>
            </div>

            <div className="flex gap-2">
              <input
                type="number"
                step="any"
                value={alertTarget}
                onChange={(e) => setAlertTarget(e.target.value)}
                placeholder="Target price"
                className="terminal-input flex-1 rounded-lg px-2.5 py-2 font-mono text-xs tabular-nums"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-lg border border-sky-400/35 bg-sky-400/15 px-3 py-2 text-xs font-medium text-sky-200 transition hover:bg-sky-400/25"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </div>
          </form>

          {/* Saved Alerts List */}
          <div className="mt-1 flex max-h-[290px] flex-col gap-2 overflow-y-auto pr-0.5">
            {alerts.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-400/15 bg-[#0B0E14]/50 px-4 py-6 text-center text-xs text-slate-500">
                No alerts yet. Add a target level above to watch live price ticks.
              </div>
            ) : (
              alerts.map((alert) => (
                <div
                  key={alert.id}
                  className={`flex items-center justify-between rounded-xl border px-3 py-2.5 ${
                    alert.triggered
                      ? 'border-amber-400/30 bg-amber-400/10'
                      : 'border-slate-400/10 bg-[#0B0E14]/80'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-xs font-semibold text-slate-100">
                        {alert.displaySymbol}
                      </span>
                      <span
                        className={`rounded px-1.5 py-0.5 font-mono text-[10px] uppercase ${
                          alert.condition === 'above'
                            ? 'bg-emerald-500/15 text-emerald-400'
                            : 'bg-rose-500/15 text-rose-400'
                        }`}
                      >
                        {alert.condition}
                      </span>
                      {alert.triggered && (
                        <CheckCircle2 className="h-3.5 w-3.5 text-amber-400" />
                      )}
                    </div>
                    <p className="mt-0.5 font-mono text-xs text-slate-300 tabular-nums">
                      Target: {alert.targetPrice.toLocaleString('en-US')}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveAlert(alert.id)}
                    aria-label="Remove alert"
                    className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-800 hover:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Subtle Current Spot Reference */}
      <div className="mt-auto pt-4">
        <div className="flex items-center justify-between rounded-xl border border-slate-400/10 bg-[#0B0E14]/70 px-3 py-2 text-[11px]">
          <span className="text-slate-500">Live Spot ({asset.displaySymbol})</span>
          <span className="font-mono font-medium text-slate-200 tabular-nums">
            {formatAssetPrice(asset.price, asset.category, asset.quoteCurrency)}
          </span>
        </div>
      </div>
    </aside>
  );
}
