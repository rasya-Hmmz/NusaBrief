'use client';

import { useEffect, useMemo, useState } from 'react';
import { BookOpen, Search, X } from 'lucide-react';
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
      className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Kamus Istilah Pasar"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-lg flex-col border-l border-slate-400/15 bg-[#111722] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-400/10 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-sky-400/30 bg-sky-400/10 text-sky-300">
              <BookOpen className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-100">Kamus Istilah Pasar</h2>
              <p className="text-[11px] text-slate-400">
                Penjelasan singkat istilah saham &amp; forex dalam bahasa sehari-hari
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup kamus"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="border-b border-slate-400/10 px-5 py-3.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari istilah: IHSG, DXY, Hawkish, BI Rate..."
              className="data-input w-full rounded-xl py-2 pl-9 pr-3 text-xs placeholder:text-slate-500"
            />
          </div>

          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
                  category === cat
                    ? 'border-sky-400/35 bg-sky-400/15 text-sky-200'
                    : 'border-slate-400/10 bg-[#0D1119] text-slate-400 hover:text-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 space-y-2.5 overflow-y-auto px-5 py-4">
          {items.map((item) => (
            <article
              key={item.term}
              className="rounded-xl border border-slate-400/10 bg-[#151C28] p-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold text-slate-100">{item.term}</h3>
                <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] text-slate-400">
                  {item.category}
                </span>
              </div>
              <p className="mt-1.5 text-xs font-medium text-sky-200/90">{item.short}</p>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-400">{item.detail}</p>
            </article>
          ))}

          {items.length === 0 && (
            <p className="py-8 text-center text-xs text-slate-500">
              Istilah &ldquo;{query}&rdquo; tidak ditemukan di kamus.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
