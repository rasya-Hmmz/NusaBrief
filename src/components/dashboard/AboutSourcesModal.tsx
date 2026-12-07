'use client';

import { useEffect } from 'react';
import { ShieldCheck, X } from 'lucide-react';

interface AboutSourcesModalProps {
  open: boolean;
  liveAssetCount: number;
  totalAssetCount: number;
  sourcesActiveCount: number;
  lastUpdatedLabel: string;
  onClose: () => void;
}

export function AboutSourcesModal({
  open,
  liveAssetCount,
  totalAssetCount,
  sourcesActiveCount,
  lastUpdatedLabel,
  onClose,
}: AboutSourcesModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="animate-backdrop-enter fixed inset-0 z-50 flex items-center justify-center bg-[#141311]/60 px-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Tentang & Sumber Data NusaBrief"
      onClick={onClose}
    >
      <div
        className="animate-modal-enter editorial-card max-h-[82vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-[#FFFFFF] p-6 text-[#141311] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#EAE5DC] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#9B1C31] font-serif text-lg font-bold text-[#FAF8F4]">
              N
            </div>
            <div>
              <h2 className="font-serif text-xl font-bold text-[#141311]">
                Tentang &amp; Sumber Data NusaBrief
              </h2>
              <p className="text-xs text-[#6E6960]">
                Transparansi feed berita, harga bursa, dan metodologi analisis
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal tentang"
            className="rounded-lg p-1.5 text-[#6E6960] hover:bg-[#F5F3EE] hover:text-[#141311]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-4 text-xs leading-relaxed text-[#3C3934]">
          {/* Real-Time Data Validity Status */}
          <div className="grid grid-cols-3 gap-2.5 rounded-xl border border-[#EAE5DC] bg-[#FAF8F4] p-3.5 text-center">
            <div>
              <p className="font-mono text-base font-bold text-[#15803D] tabular-nums">
                {liveAssetCount}/{totalAssetCount}
              </p>
              <p className="mt-0.5 text-[10px] font-semibold text-[#6E6960]">Harga Live</p>
            </div>
            <div className="border-x border-[#EAE5DC] px-2">
              <p className="font-mono text-base font-bold text-[#141311] tabular-nums">
                {sourcesActiveCount}
              </p>
              <p className="mt-0.5 text-[10px] font-semibold text-[#6E6960]">Sumber Aktif</p>
            </div>
            <div>
              <p className="font-mono text-xs font-bold text-[#9B1C31] tabular-nums">
                {lastUpdatedLabel || 'Live'}
              </p>
              <p className="mt-1 text-[10px] font-semibold text-[#6E6960]">Sinkronisasi</p>
            </div>
          </div>

          <div>
            <h3 className="font-serif text-sm font-bold text-[#141311]">
              1. Sumber Berita Live (9 Feed Resmi)
            </h3>
            <p className="mt-1">
              Berita diambil langsung secara otomatis dari RSS resmi:{' '}
              <strong>CNBC Indonesia</strong>, <strong>CNN Indonesia Ekonomi</strong>,{' '}
              <strong>Antara Ekonomi</strong>, <strong>Google News ID</strong>,{' '}
              <strong>CNBC US Markets</strong>, <strong>CNBC Finance</strong>,{' '}
              <strong>Google News Global</strong>, <strong>Investing.com Forex</strong>, dan{' '}
              <strong>Google News FX</strong>. Seluruh tautan mengarah langsung ke penerbit asli.
            </p>
          </div>

          <div>
            <h3 className="font-serif text-sm font-bold text-[#141311]">
              2. Sumber Harga &amp; Kurs Live (28 Instrumen)
            </h3>
            <p className="mt-1">
              Data indeks (IHSG, S&amp;P 500, NASDAQ, Nikkei, Hang Seng, DXY), komoditas (Emas,
              Minyak WTI), 8 saham blue-chip IDX, 6 saham global, serta 6 pasangan Forex utama
              diambil dari <strong>Yahoo Finance Chart API</strong> dan{' '}
              <strong>Open ER FX API</strong>, lengkap dengan rentang 52 minggu dan jam pembaruan
              bursa dalam WIB.
            </p>
          </div>

          <div>
            <h3 className="font-serif text-sm font-bold text-[#141311]">
              3. Metodologi Analisis 10 Detik &amp; Simulasi
            </h3>
            <p className="mt-1">
              Analisis tren, momentum (RSI 14), tingkat guncangan (ATR 14), dan batas harga harian
              (Pivot S1/R1) dihitung murni secara matematis dari data harga historis. Kalkulator lot
              IDX menggunakan standar 1 lot = 100 lembar dengan estimasi biaya sekuritas beli 0,15%
              dan jual 0,25%.
            </p>
          </div>

          <div>
            <h3 className="font-serif text-sm font-bold text-[#141311]">
              4. Kebijakan Hak Cipta &amp; Aset Pihak Ketiga
            </h3>
            <p className="mt-1">
              NusaBrief <strong>tidak memuat (hotlink) gambar/foto milik media lain</strong> dan{' '}
              <strong>tidak menyalin atau menerbitkan ulang isi artikel</strong>. Kami hanya
              mengindeks judul resmi, waktu rilis, serta kategori informasi publik dan mengarahkan
              pembaca langsung ke situs resmi masing-masing penerbit. Seluruh hak cipta berita
              sepenuhnya milik penerbit aslinya.
            </p>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-[#EAE5DC] bg-[#FAF8F4] p-3.5">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" />
            <p className="text-[11px] text-[#4E4A44]">
              <strong>Disclaimer Edukasi:</strong> NusaBrief adalah platform informasi &amp;
              edukasi pasar. Seluruh konten, ringkasan, dan simulasi bukan merupakan rekomendasi
              beli/jual efek maupun nasihat keuangan. Keputusan investasi sepenuhnya tanggung jawab
              masing-masing pengguna.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
