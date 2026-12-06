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
      className="fixed inset-0 z-50 flex justify-end bg-[#171614]/50"
      role="dialog"
      aria-modal="true"
      aria-label="Kamus Istilah Pasar"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-lg flex-col border-l-2 border-[#171614] bg-[#FBF8F2] text-[#171614] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#D6CEC0] px-6 py-4">
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#8B2635]">
              Referensi Pembaca
            </p>
            <h2 className="mt-0.5 font-serif text-xl font-bold text-[#171614]">
              Kamus Istilah Pasar
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup kamus"
            className="p-1 text-[#6F695F] transition hover:text-[#171614]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="border-b border-[#D6CEC0] bg-[#F6F1E7] px-6 py-3.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6F695F]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari istilah: IHSG, DXY, Hawkish, BI Rate..."
              className="editorial-input w-full py-2 pl-9 pr-3 text-xs placeholder:text-[#8C857B]"
            />
          </div>

          <div className="mt-3 flex flex-wrap gap-3">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`border-b-2 pb-1 text-[11px] font-semibold transition ${
                  category === cat
                    ? 'border-[#8B2635] text-[#8B2635]'
                    : 'border-transparent text-[#6F695F] hover:text-[#171614]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 divide-y divide-[#D6CEC0] overflow-y-auto px-6">
          {items.map((item) => (
            <article key={item.term} className="py-4">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-serif text-base font-bold text-[#171614]">{item.term}</h3>
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#8B2635]">
                  {item.category}
                </span>
              </div>
              <p className="mt-1 text-xs font-semibold text-[#3F3B35]">{item.short}</p>
              <p className="mt-1 text-xs leading-relaxed text-[#6F695F]">{item.detail}</p>
            </article>
          ))}

          {items.length === 0 && (
            <p className="py-10 text-center text-xs text-[#6F695F]">
              Istilah &ldquo;{query}&rdquo; tidak ditemukan di kamus.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
