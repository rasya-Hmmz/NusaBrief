# RYUWI Terminal — Live Multi-Asset Market Intelligence

An eye-friendly, real-time trading terminal for **Crypto**, **Global & IDX Stocks**, and **Forex**, crafted by **Rasya**.

## Features
- **Live Multi-Asset Feeds**: Real-time Binance WebSocket tick streaming for Crypto (`BTC`, `ETH`, `SOL`, `BNB`, `XRP`, `DOGE`) + live REST feeds for US & IDX Stocks (`NVDA`, `AAPL`, `TSLA`, `BBCA`, `BBRI`, `TLKM`) and Forex (`USD/IDR`, `EUR/USD`, `GBP/USD`, `USD/JPY`), with graceful fallback snapshots.
- **Interactive Candlestick & Area Chart**: `15m / 1h / 4h / 1d` timeframes, toggleable `MA7` & `MA25` overlays, volume histogram, and hover OHLCV crosshair HUD.
- **Position Size & Risk/Reward Calculator**: Instant `LONG / SHORT` detection, 1-click *Use Live* price sync, quick risk presets (`0.5% / 1% / 2% / 3%`), exact unit sizing, and visual Risk vs. Reward bar.
- **Price Alerts & Watchlist**: Starred favorites and `Above / Below` price alerts persisted in `localStorage`, with live in-app toast notifications when price levels trigger.
- **Eye-Friendly Trader Dark Theme**: Deep slate-charcoal `#0B0E14` canvas, muted emerald `#22C58B` / coral `#F05252` accents, crisp `1px` hairlines, and `JetBrains Mono` `tabular-nums` alignment.

## Run Locally
```bash
npm install
npm run dev
```
Open [http://localhost:4002](http://localhost:4002).

## Verification
```bash
npm test
npm run typecheck
npm run build
```

---
*Market data is provided for informational and educational purposes only. Not financial advice.*
