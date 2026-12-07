'use client';

import { RefreshCw } from 'lucide-react';

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#F5F3EE] px-6 text-center text-[#141311]">
      <div className="editorial-card max-w-md rounded-2xl p-8">
        <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[#9B1C31] font-serif text-xl font-bold text-[#FAF8F4]">
          N
        </div>
        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#9B1C31]">
          Gangguan Sementara
        </p>
        <h1 className="mt-2 font-serif text-2xl font-bold text-[#141311]">
          Gagal memuat data pasar
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#4E4A44]">
          Koneksi ke sumber berita atau data bursa sedang melambat. Klik tombol di bawah untuk
          memuat ulang NusaBrief.
        </p>
        <button
          type="button"
          onClick={() => reset()}
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#141311] px-4 py-2.5 text-xs font-semibold text-[#FAF8F4] transition hover:bg-[#9B1C31]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Muat Ulang Halaman
        </button>
      </div>
    </main>
  );
}
