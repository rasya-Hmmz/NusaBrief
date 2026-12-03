# RYUWI Market Brief

Dashboard berita dan pusat informasi pasar terupdate untuk **Saham Indonesia (IDX)**, **Saham Global**, dan **Forex** — dirancang agar mudah dipahami oleh pembaca umum maupun investor aktif.

Crafted by **Rasya**.

---

## Fitur Utama

- **Ringkasan Pasar Hari Ini (Bahasa Indonesia Natural)** — Menerjemahkan pergerakan live **IHSG**, **S&P 500**, **USD/IDR**, **DXY**, dan **Emas Dunia (XAU/USD)** menjadi ringkasan singkat lengkap dengan indikator mood pasar.
- **Aggregator Berita Live Terkurasi (`/api/news`)** — Mengumpulkan RSS resmi secara paralel dari **CNBC Indonesia**, **Antara Ekonomi**, **Google News ID**, **Yahoo Finance**, **MarketWatch**, **FXStreet**, dan **Google News FX** dengan sanitasi HTML aman, validasi URL `http/https`, deduplikasi otomatis, dan waktu rilis dalam **WIB**.
- **Klasifikasi Kategori, Topik & Bahasa** — Filter cepat untuk `Saham Indonesia (IDX)`, `Saham Global`, `Forex & Rupiah`, dan `Tersimpan`, lengkap dengan filter bahasa (`ID` / `EN`), tag topik (`Bank Sentral`, `Emiten`, `Rupiah & FX`, `Makro`, `Komoditas`, `Pasar Global`), dan pencarian instan.
- **Panel Baca Cepat (Reader Drawer)** — Klik berita mana saja untuk membaca ringkasan, melihat langsung pergerakan harga aset terkait berita tersebut, menyimpan bookmark, lalu lanjut ke artikel asli di situs penerbit.
- **Agenda Ekonomi Penting & Kamus Istilah Pasar** — Daftar katalis makro utama (*BI Rate, US CPI, FOMC The Fed, US NFP, BPS*) lengkap dengan penjelasan *kenapa itu penting*, plus **Kamus Pasar** berisi 14 istilah kunci dan tombol tooltip `?` di indikator acuan.
- **Data Saham & Forex + Konverter Kurs WIB** — Direktori 20 instrumen (Indeks & Emas, 5 blue-chip IDX, 5 mega-cap US, 5 pasangan Forex utama) dengan grafik area bersih, tabel riwayat harga, konverter kurs live (`USD, IDR, EUR, GBP, JPY, AUD`), matriks cross-rate, dan status jam buka bursa dunia dalam **WIB**.

---

## Tech Stack

- **Framework:** Next.js 15 (App Router), React 19, TypeScript
- **Styling:** Tailwind CSS v4, Lucide Icons
- **Data & Feeds:** Server-side RSS/Atom XML parser (zero paid API keys), Yahoo Finance & Open ER FX APIs
- **Testing:** Vitest (`tests/news-brief.test.ts`, `tests/trading-math.test.ts`)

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

*Seluruh berita dan data pasar disajikan untuk tujuan informasi dan edukasi. Bukan nasihat keuangan atau ajakan transaksi.*
