# RYUWI Data — Live Multi-Asset Market Data & Analytics Dashboard

An accurate, eye-friendly market data hub for **Crypto**, **Global & IDX Stocks**, and **Forex**, crafted by **Rasya**.

## Key Capabilities
- **Verified Multi-Source Feeds**: Real-time Binance Spot WebSocket for Crypto (`BTC`, `ETH`, `SOL`, `BNB`, `XRP`, `DOGE`), live Yahoo Finance feeds for US & IDX Stocks (`NVDA`, `AAPL`, `TSLA`, `BBCA`, `BBRI`, `TLKM`), and live FX rates (`USD/IDR`, `EUR/USD`, `GBP/USD`, `USD/JPY`) with feed health tracking and graceful snapshot fallbacks.
- **Sector Breakdown & Market Overview**: Live performance comparison across Crypto, Equities, and Forex, market breadth, USD/IDR benchmark, and 1-click **CSV / JSON dataset export**.
- **Sortable Multi-Asset Data Table**: Filter by asset class, gainers/losers, or favorites; sort by price, 24h change, volume, intraday swing, or day range position.
- **Asset Deep-Dive Analytics & Historical OHLCV**: Interactive candlestick/area chart (`15m / 1h / 4h / 1d`, `MA7 / MA25`), quantitative statistics (`RSI 14`, `MACD`, `EMA 20/50`, `ATR 14`, `Bollinger %B`, `Pivot S/R`), and exportable historical OHLCV table in WIB (`UTC+7`).
- **Live FX & Crypto Cross-Rate Converter**: Instant live conversion and cross-rate matrix across `IDR`, `USD`, `EUR`, `GBP`, `JPY`, `BTC`, and `ETH`, plus global exchange session hours in WIB.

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
*Market data and statistical indicators are provided for informational and educational purposes only. Not financial advice.*
