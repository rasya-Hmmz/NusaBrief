import Link from 'next/link';
import { ArrowLeft, Terminal } from 'lucide-react';

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#0B0E14] px-6 text-center">
      <div className="terminal-panel max-w-md rounded-2xl p-8">
        <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-emerald-500/25 bg-emerald-500/10 text-emerald-400">
          <Terminal className="h-5 w-5" />
        </div>
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-slate-400">
          404 · Route Not Found
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-100">
          Ticker or terminal view not found
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-400">
          The page you requested does not exist on RYUWI Terminal. Return to the live market
          workspace to monitor Crypto, Stocks, and Forex.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl border border-sky-400/30 bg-sky-400/10 px-4 py-2.5 text-sm font-medium text-sky-300 transition hover:bg-sky-400/20"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Terminal
        </Link>
      </div>
    </main>
  );
}
