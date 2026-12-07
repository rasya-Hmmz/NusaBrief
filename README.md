# NusaBrief

**NusaBrief** adalah pusat informasi pasar, indeks headline resmi, dan alat analisis data finansial publik untuk **Saham Indonesia (IDX)**, **Saham Global (US)**, dan **Forex** (tanpa Crypto). Dibangun dengan arsitektur server-side aggregation, kebijakan *zero third-party asset hotlinking*, serta pertahanan keamanan berlapis (*defense-in-depth*).

Crafted by **Rasya**.

---

## Ringkasan Fitur

- **Indeks Headline & Briefing Pasar (`/api/news`)** — Mengindeks tautan resmi secara paralel dari **9 sumber terverifikasi (`HTTP 200`)**: CNBC Indonesia, CNN Indonesia Ekonomi, Antara Ekonomi, Google News ID, CNBC US Markets, CNBC Finance, Google News Global, Investing.com FX, dan Google News FX. Tanpa hotlinking gambar eksternal dan tanpa menyalin isi artikel penerbit.
- **Data Pasar Live 28 Instrumen (`/api/market/overview` & `/api/market/candles`)**:
  - **8 Indeks & Komoditas:** IHSG (`^JKSE`), S&P 500, NASDAQ, Nikkei 225, Hang Seng, DXY, Emas (`XAU/USD`), Minyak WTI.
  - **8 Saham Blue-Chip IDX:** BBCA, BBRI, BMRI, BBNI, TLKM, ASII, ICBP, UNTR.
  - **6 Saham Global US:** NVDA, AAPL, MSFT, GOOGL, AMZN, TSLA.
  - **6 Pasangan Forex:** USD/IDR, SGD/IDR, EUR/USD, GBP/USD, USD/JPY, AUD/USD.
- **Analisis 10 Detik (Bahasa Sederhana)** — Menerjemahkan tren, momentum RSI, volatilitas, posisi rentang 52 minggu, serta level Support/Resistance ke bahasa Indonesia yang mudah dipahami pemula, lengkap dengan ekspor riwayat CSV.
- **Perbandingan 2 Aset & Direktori 28 Instrumen** — Bandingkan performa & modal 1 lot IDX secara berdampingan, atau filter/sort seluruh 28 instrumen dan unduh dataset CSV.
- **Simulasi Pemula (Kalkulator Lot IDX & DCA)** — Hitung modal 1 lot (`100 lembar`), estimasi hasil bersih setelah fee sekuritas (`0,15%` beli / `0,25%` jual), harga impas (BEP), dan proyeksi nabung saham rutin bulanan (DCA).
- **Kurs & Jadwal Bursa Dunia (WIB)** — Konverter 7 mata uang (`USD, IDR, SGD, EUR, GBP, JPY, AUD`), matriks cross-rate presisi adaptif, dan status jam buka bursa global dalam WIB (`UTC+7`).
- **UX Ergonomis & Mode Malam** — Sinkronisasi URL (`?tab=...&asset=...`) + dukungan Back/Forward browser, pencarian cepat `Ctrl+K` / `/`, paginasi headline per 12 item, kamus istilah otomatis, toast konfirmasi, dan Mode Malam matte.

---

## Arsitektur Keamanan & Anti-Abuse

NusaBrief dirancang dengan prinsip *defense-in-depth* untuk deployment publik:

- **Strict Content-Security-Policy (CSP)** — Memblokir `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'`, serta membatasi `img-src` & `connect-src` hanya ke `'self'` sehingga tidak ada kebocoran request klien ke domain eksternal.
- **HTTP Security Headers Lengkap (`next.config.ts`)** — `poweredByHeader: false`, `Strict-Transport-Security` (HSTS 2 tahun + preload), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Resource-Policy: same-origin`, `Referrer-Policy`, dan `Permissions-Policy`.
- **Memory-Bounded Rate Limiting (`src/lib/rate-limit.ts`)** — Sliding-window rate limiter per IP di semua endpoint API (`/api/news`, `/api/market/overview`, `/api/market/candles`) dengan batas kapasitas bucket (`MAX_RATE_LIMIT_BUCKETS = 5,000`) untuk mencegah serangan OOM DoS via *spoofed IP*, serta cooldown `20 detik` untuk force-refresh RSS.
- **Strict Input Validation & Allowlisting** — Endpoint `/api/market/candles` memvalidasi `symbol` terhadap daftar 28 instrumen resmi (`HTTP 400` untuk simbol tak dikenal) dan membatasi `interval` ke `15m | 1h | 4h | 1d`.
- **Sanitasi RSS & CSV Formula Injection Protection (CWE-1236)** — Seluruh URL eksternal divalidasi ketat hanya protokol `http:`/`https:`, HTML/script dibersihkan di server, dan seluruh ekspor CSV dilindungi `safeCsvCell()` agar payload `=`, `+`, `-`, `@` dinetralkan.
- **Zero Third-Party Asset Hotlinking** — Tidak memuat tag `<img>` dari domain berita pihak ketiga dan tidak menerbitkan ulang paragraf artikel media lain.

---

## Tech Stack

- **Framework:** Next.js 15 (App Router), React 19, TypeScript (Strict)
- **Styling & Tipografi:** Tailwind CSS v4, Newsreader (Serif), Plus Jakarta Sans, JetBrains Mono, Lucide Icons
- **Data Layer:** Server-side RSS/Atom XML parser, Yahoo Finance Chart API, Open ER FX API (zero paid API keys)
- **Testing:** Vitest (`tests/trading-math.test.ts`, `tests/news-brief.test.ts`, `tests/security.test.ts`)

---

## Menjalankan & Verifikasi Lokal

```bash
npm install
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000).

```bash
npm test
npm run typecheck
npm run build
```

---

*Seluruh data harga, indeks headline, dan simulasi disajikan untuk tujuan informasi dan edukasi publik. Bukan nasihat keuangan atau ajakan transaksi.*
