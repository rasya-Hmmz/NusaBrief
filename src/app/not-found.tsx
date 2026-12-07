import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#F5F3EE] px-6 text-center text-[#141311]">
      <div className="editorial-card max-w-md rounded-2xl p-8">
        <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[#9B1C31] font-serif text-xl font-bold text-[#FAF8F4]">
          N
        </div>
        <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#9B1C31]">
          404 · Halaman Tidak Ditemukan
        </p>
        <h1 className="mt-2 font-serif text-2xl font-bold tracking-tight text-[#141311]">
          Halaman tidak tersedia
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#4E4A44]">
          Halaman yang kamu cari tidak ditemukan di NusaBrief. Kembali ke beranda untuk melihat
          berita pasar, data saham IDX &amp; global, dan kurs forex terbaru.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#141311] px-4 py-2.5 text-xs font-semibold text-[#FAF8F4] transition hover:bg-[#9B1C31]"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke NusaBrief
        </Link>
      </div>
    </main>
  );
}
