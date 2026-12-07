'use client';

import { useEffect, useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { MARKET_GLOSSARY } from '@/lib/market-brief';
import type { GlossaryTerm } from '@/lib/types';

interface GlossaryDrawerProps {
  open: boolean;
  onClose: () => void;
}

type GlossaryFilter = 'Semua' | GlossaryTerm['category'];

const CATEGORIES: GlossaryFilter[] = ['Semua', 'Saham IDX', 'Saham Global', 'Forex', 'Makro'];

export function GlossaryDrawer({ open, onClose }: GlossaryDrawerProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<GlossaryFilter>('Semua');

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MARKET_GLOSSARY.filter((item) => {
      if (category !== 'Semua' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.term.toLowerCase().includes(q) ||
        item.short.toLowerCase().includes(q) ||
        item.detail.toLowerCase().includes(q)
      );
    });
  }, [query, category]);

  if (!open) return null;

  return (
    <div
      className="animate-backdrop-enter fixed inset-0 z-50 flex justify-end bg-[#141311]/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Kamus Istilah Pasar"
      onClick={onClose}
    >
      <div
        className="animate-drawer-enter flex h-full w-full max-w-lg flex-col bg-[#FFFFFF] text-[#141311] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#EAE5DC] px-6 py-4">
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#9B1C31]">
              Referensi Pembaca
            </p>
            <h2 className="mt-0.5 font-serif text-xl font-bold text-[#141311]">
              Kamus Istilah Pasar
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup kamus"
            className="rounded-lg p-1.5 text-[#6E6960] transition hover:bg-[#F5F3EE] hover:text-[#141311]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="border-b border-[#EAE5DC] bg-[#FAF8F4] px-6 py-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6E6960]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari istilah: IHSG, DXY, Hawkish, BI Rate..."
              className="editorial-input w-full rounded-xl py-2 pl-9 pr-3 text-xs placeholder:text-[#8C857B]"
            />
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                  category === cat
                    ? 'bg-[#141311] text-[#FAF8F4]'
                    : 'bg-[#EFECE4] text-[#4E4A44] hover:text-[#141311]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto px-6 py-5">
          {items.map((item) => (
            <article
              key={item.term}
              className="rounded-xl border border-[#EAE5DC] bg-[#FAF8F4] p-4"
            >
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-serif text-base font-bold text-[#141311]">{item.term}</h3>
                <span className="rounded bg-white px-2 py-0.5 font-mono text-[10px] font-semibold text-[#9B1C31] ring-1 ring-[#EAE5DC]">
                  {item.category}
                </span>
              </div>
              <p className="mt-1.5 text-xs font-semibold text-[#141311]">{item.short}</p>
              <p className="mt-1 text-xs leading-relaxed text-[#4E4A44]">{item.detail}</p>
            </article>
          ))}

          {items.length === 0 && (
            <p className="py-10 text-center text-xs text-[#6E6960]">
              Istilah &ldquo;{query}&rdquo; tidak ditemukan di kamus.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
