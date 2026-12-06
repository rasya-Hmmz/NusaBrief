# RYUWI Market Brief

Publikasi berita dan pusat informasi pasar terupdate untuk **Saham Indonesia (IDX)**, **Saham Global**, dan **Forex** — dirancang khusus agar mudah dipahami pembaca baru maupun investor aktif, dengan tampilan editorial majalah finansial modern.

Crafted by **Rasya**.

---

## Fitur Utama

- **Ringkasan Pasar Hari Ini (Bahasa Indonesia Natural)** — Menerjemahkan pergerakan live **IHSG**, **S&P 500**, **USD/IDR**, **EUR/USD**, **DXY**, dan **Emas Dunia (XAU/USD)** menjadi ringkasan singkat + strip ticker dengan mini sparkline dan tombol penjelasan `?`.
- **9 Sumber Berita Live Terverifikasi (`/api/news`)** — Mengumpulkan RSS resmi secara paralel dan auto-update dari **CNBC Indonesia**, **CNN Indonesia Ekonomi**, **Antara Ekonomi**, **Google News ID**, **CNBC US Markets**, **CNBC Finance**, **Google News Global**, **Investing.com Forex**, dan **Google News FX** lengkap dengan ekstraksi thumbnail, sanitasi HTML, deduplikasi, dan waktu rilis **WIB**.
- **Panel Baca Cepat, Detektor Istilah & Salin Ringkasan** — Klik berita mana saja untuk membaca kotak *"Artinya Buat Pasar & Pemula"*, klik istilah asing yang otomatis terdeteksi di dalam berita (`IHSG`, `DXY`, `BI Rate`, `FOMC`, `Yield`, dll.), lihat harga aset terkait, simpan bookmark, atau **Salin Ringkasan** 1 klik untuk dibagikan.
- **Analisis 10 Detik (Bahasa Sederhana) + Berita Terkait Aset** — Tab **Saham & Forex** menerjemahkan grafik & indikator (Tren, Momentum, Tingkat Guncangan, Posisi Harian, Batas Bawah/Atas) ke bahasa sehari-hari, lengkap dengan 3 berita pemicu terbaru tepat di bawah grafik dan ekspor riwayat CSV.
- **Perbandingan Cepat 2 Aset** — Bandingkan 2 instrumen berdampingan (preset `BBCA vs BBRI`, `IHSG vs S&P 500`, `NVDA vs AAPL`, `USD/IDR vs EUR/USD`, atau pilih bebas) lengkap dengan perbandingan modal 1 lot IDX.
- **Simulasi Pemula (Kalkulator Lot IDX & Nabung Rutin DCA)** — Hitung harga 1 lot (`100 lembar`), estimasi untung/rugi bersih setelah fee sekuritas standar IDX (`0,15%` beli / `0,25%` jual), harga impas (BEP), serta simulasi menabung saham rutin bulanan (DCA).
- **Kurs & Jadwal Bursa Dunia (WIB)** — Konverter kurs live (`USD, IDR, EUR, GBP, JPY, AUD`), matriks cross-rate, dan status jam buka bursa dunia dalam **WIB**.

---

## Tech Stack & Keamanan

- **Framework:** Next.js 15 (App Router), React 19, TypeScript
- **Styling & Tipografi:** Tailwind CSS v4, Newsreader (Serif), Plus Jakarta Sans, JetBrains Mono, Lucide Icons
- **Live Data:** Server-side RSS/Atom XML parser (zero paid API keys), Yahoo Finance Chart API, Open ER FX API
- **Security Headers:** `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, dan validasi ketat URL `http/https`
- **Testing:** Vitest (`14/14` unit tests di `tests/news-brief.test.ts` & `tests/trading-math.test.ts`)

---

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Buka [http://localhost:4002](http://localhost:4002).

## Verifikasi

```bash
npm test
npm run typecheck
npm run build
```

---

*Seluruh berita, data pasar, dan simulasi disajikan untuk tujuan informasi dan edukasi. Bukan nasihat keuangan atau ajakan transaksi.*
