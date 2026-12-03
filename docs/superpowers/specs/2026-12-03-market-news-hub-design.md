# RYUWI Market Brief — Editorial News & Market Information Hub

Design doc. 2026-12-03.

## Intent & Why

Transform `E:\Antigrevity-project-3` (currently a numeric-first market data portal) into a **live, easy-to-understand news and market information dashboard** focused exclusively on **Indonesian Stocks (IDX), Global Stocks (US/World), and Forex**.

**Why:** Most financial dashboards dump raw ticker soup, cryptic abbreviations, and uncurated RSS links that overwhelm everyday readers. Users should open this dashboard and understand within 10 seconds:
1. What is happening in IDX, Global Stocks, and Forex right now (in plain Indonesian).
2. Which headline matters most and what topic/market it affects.
3. What unfamiliar financial terms mean without leaving the page.

## Goals

- **News-First Experience:** The primary landing view is `Berita & Briefing` (curated live news + plain-language market summary), backed by live price/index context.
- **100% Focused Scope:** Cover **Saham Indonesia (IDX)**, **Saham Global (US & indeks utama)**, and **Forex (USD/IDR & major pairs)**. Remove Crypto assets, Binance WebSocket streams, and crypto Fear & Greed sentiment to keep the domain cohesive.
- **Human-Friendly Readability:**
  - Auto-generated plain-Indonesian **"Kondisi Pasar Hari Ini"** summary card translating live IHSG, S&P 500, USD/IDR, DXY, and Gold moves into clear sentences.
  - Clean news cards with category badge (`Saham IDX`, `Saham Global`, `Forex`), topic tag (`Bank Sentral`, `Emiten`, `Rupiah`, `Makro`, `Komoditas`), source name, language badge (`ID`/`EN`), and **WIB** timestamp.
  - **Reader Drawer (Panel Baca Cepat):** Clicking any news item opens a clean side/modal reader showing full headline, summary excerpt, detected related symbols/topics, and a direct button to read the full article on the official publisher site.
- **Live & Resilient Sources:** Fetch live RSS/Atom feeds server-side via `/api/news` (zero paid API keys required), parse cleanly without heavy dependencies, deduplicate, sort by publish date, and fall back gracefully if any single feed times out.
- **Retain Clean Supporting Views:** Keep streamlined `Data Saham & Forex` (directory + clean area chart & stats, minus Crypto) and `Kurs & Jadwal Bursa` (FX converter + IDX/Tokyo/London/NY market hours in WIB).

## Non-Goals

- No user login/accounts or backend database (bookmarks live in `localStorage`).
- No scraping behind paywalls or reproducing full copyrighted articles (show headline, RSS summary snippet, metadata, and link out to the original publisher).
- No trading execution, buy/sell signals, candlesticks, order books, or crypto tracking.
- No AI-generated fake news or paid LLM API calls required at runtime.

## Anti-Goals

- **"Sekadar web jadi" (Generic RSS dump):** A wall of identical uncategorized links with raw English timestamps and no market context.
- **Jargon overload:** Showing `DXY`, `Hawkish`, `BI Rate`, `IHSG`, or `Spread` without helping newcomers understand what they mean.
- **Broken or empty states:** A blank screen when an upstream RSS feed is temporarily slow or blocked.

## Constraints

- Existing codebase at `E:\Antigrevity-project-3` (Next.js 15 App Router, React 19, TypeScript, Tailwind CSS v4, Lucide icons, Vitest).
- Must run cleanly locally (`npm run dev` on port `4002`) and deploy seamlessly to **Vercel** (zero external DB, zero required secret API keys).
- All timestamps displayed in **WIB (`Asia/Jakarta`)** with relative time ("12 menit lalu", "2 jam lalu").
- Safe HTML/XML sanitization: strip HTML tags and decode entities from RSS summaries; validate external URLs (`https://` / `http://` only) before rendering links.

## Approaches Considered

1. **Approach 1 — Editorial Market Briefing Hub (Chosen)**
   - News-first landing page with a compact top benchmark strip (IHSG, S&P 500, USD/IDR, EUR/USD, DXY, Gold), a plain-Indonesian "Kondisi Pasar Hari Ini" summary block, categorized live news feed with Reader Drawer, plus streamlined `Data Saham & Forex` and `Kurs & Jadwal Bursa` tabs.
   - *Tradeoff:* Requires careful UI hierarchy and server-side news categorization/tagging, but delivers the highest clarity and approachability.
2. **Approach 2 — Split News + Live Market Command View**
   - 65/35 permanent split screen with live news on the left and sticky quotes on the right.
   - *Tradeoff:* Faster for experienced traders, but feels crowded on laptops/mobile and leans too close to a terminal.
3. **Approach 3 — Daily Digest Ringkas (Newsletter Style)**
   - Only 5–8 top stories per day with minimal live data.
   - *Tradeoff:* Very calm for beginners, but lacks the feel of a live, continuously updated information dashboard.

## Layout & Information Architecture

```text
+-------------------------------------------------------------------+
| RYUWI Market Brief | [Berita & Briefing] [Saham & Forex] [Kurs]   |
|                    | [Kamus Pasar]  [Perbarui]                    |
+-------------------------------------------------------------------+
| Compact Benchmark Strip (6 live pills, clickable):                |
| IHSG | S&P 500 | USD/IDR | EUR/USD | DXY | Emas (XAU)             |
+-------------------------------------------------------------------+
| KONDISI PASAR HARI INI (Plain-Indonesian Auto Briefing)           |
| "IHSG menguat +0,42% ke 7.248 sementara Rupiah berada di Rp15.890 |
|  per USD. Pasar global mencermati arah suku bunga..."             |
| [Featured Top Story Card]           [Agenda Ekonomi Penting]      |
+-------------------------------------------------------------------+
| Filter: [Semua] [Saham IDX] [Saham Global] [Forex] [Tersimpan]    |
| Search: [Cari berita, emiten (BBCA, NVDA), atau mata uang...]     |
+-------------------------------------------------------------------+
| Curated News Grid (2–3 cols)                                      |
| +-------------------------+ +-------------------------+           |
| | [Saham IDX] [Emiten] ID | | [Forex] [Bank Sentral]  |           |
| | Headline jelas...       | | Headline jelas...       |           |
| | Ringkasan 2 baris...    | | Ringkasan 2 baris...    |           |
| | CNBC Indonesia · 14m    | | FXStreet · 25m          |           |
| +-------------------------+ +-------------------------+           |
+-------------------------------------------------------------------+
  (Clicking a card opens the slide-over Reader Drawer with summary,
   related market context, glossary hints, and "Baca di Sumber Asli")
```

## Live News Sources (RSS/Atom, Server-Side Aggregated)

Fetched in parallel with `AbortSignal.timeout(5500)` and cached briefly (`revalidate` / 3-minute in-memory TTL):

- **Saham Indonesia (IDX & Rupiah — ID):**
  - CNBC Indonesia Market RSS (`https://www.cnbcindonesia.com/market/rss`)
  - Antara News Ekonomi RSS (`https://www.antaranews.com/rss/ekonomi.xml`)
  - Google News ID query fallback (`Saham IDX IHSG OR Bank Indonesia Rupiah`)
- **Saham Global (US & World — EN):**
  - Yahoo Finance Top/Market RSS (`https://finance.yahoo.com/news/rssindex`)
  - MarketWatch Top Stories RSS (`https://feeds.content.marketwatch.com/marketwatch/topstories/`)
- **Forex & Makro (Global — EN/ID):**
  - FXStreet News RSS (`https://www.fxstreet.com/rss/news`)
  - Investing / Google News Forex fallback (`Forex USD IDR EUR USD Federal Reserve`)

If all upstream feeds fail (e.g., offline dev), serve a clearly labeled fallback briefing snapshot (`isLive: false`) so the UI never breaks.

## Proposed Value-Add Features (Marked for User Confirmation)

1. **Agenda Ekonomi Penting (Economic Calendar Highlights):** Compact card listing key recurring/upcoming macro catalysts (BI Rate, FOMC/The Fed, US CPI, NFP, PDB Indonesia) with a 1-sentence plain-Indonesian note explaining *why it moves IHSG or USD/IDR*.
2. **Simpan Bacaan (Bookmarks):** Bookmark button on every news card (persisted in `localStorage`) + `Tersimpan` filter tab so readers can save articles for later.
3. **Kamus Pasar Mini + Tooltip Istilah:** Header button opening a searchable mini glossary drawer (~15 essential terms: `IHSG`, `Blue Chip`, `DXY`, `Hawkish/Dovish`, `BI Rate`, `Spread`, `Yield`, `Inflasi CPI`, etc.) plus inline `?` info tooltips on key benchmark labels.
4. **Penanda Sumber & Bahasa Transparan (`ID` / `EN`) + Filter Bahasa:** Clear source attribution, `ID` / `EN` badge, and quick toggle (`Semua Bahasa`, `Indonesia`, `Global EN`) so readers who only want Indonesian news can filter in 1 click.

## What Is Left to the Builder

- Exact Tailwind spacing, card typography scale, and dark obsidian/slate surface tokens matching the existing `RYUWI` visual language.
- Exact keyword rules for automatic topic tagging (`Bank Sentral`, `Emiten`, `Rupiah`, `Makro`, `Komoditas`) and related-ticker detection (`BBCA`, `BBRI`, `IHSG`, `NVDA`, `USD/IDR`, etc.).
- Unit tests (Vitest) for the RSS XML parser, HTML entity sanitizer, topic/category classifier, and plain-Indonesian market briefing generator.
