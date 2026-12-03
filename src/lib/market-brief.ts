import type { EconomicEvent, GlossaryTerm, MarketAsset } from './types';

export const BENCHMARK_HINTS: Record<string, string> = {
  IHSG: 'Indeks Harga Saham Gabungan — cerminan rata-rata pergerakan seluruh saham di Bursa Efek Indonesia.',
  SPX: 'S&P 500 — indeks 500 perusahaan terbesar di Amerika Serikat, acuan utama pasar saham global.',
  IXIC: 'NASDAQ Composite — indeks bursa AS yang banyak berisi perusahaan teknologi besar (Apple, NVIDIA, Microsoft).',
  USDIDR: 'Kurs Dolar AS terhadap Rupiah — makin tinggi angkanya berarti Rupiah sedang melemah terhadap Dolar AS.',
  EURUSD: 'Pasangan mata uang paling aktif di dunia: berapa Dolar AS yang dibutuhkan untuk membeli 1 Euro.',
  DXY: 'US Dollar Index — pengukur kekuatan Dolar AS dibanding 6 mata uang utama dunia. DXY naik biasanya menekan Rupiah & Emas.',
  XAUUSD: 'Harga Emas Dunia per troy ounce dalam USD — sering dijadikan aset lindung nilai (safe haven) saat pasar cemas.',
};

export const MARKET_GLOSSARY: GlossaryTerm[] = [
  {
    term: 'IHSG (IDX Composite)',
    short: 'Indeks utama yang mengukur kinerja gabungan seluruh saham di Bursa Efek Indonesia.',
    detail:
      'Jika IHSG naik, mayoritas saham berkapitalisasi besar di Indonesia sedang menguat. Investor memakai IHSG sebagai barometer cepat kesehatan pasar modal domestik.',
    category: 'Saham IDX',
  },
  {
    term: 'Blue Chip',
    short: 'Saham perusahaan besar, mapan, dan likuid seperti BBCA, BBRI, BMRI, TLKM, atau ASII.',
    detail:
      'Saham blue chip umumnya punya laporan keuangan stabil dan rutin membagikan dividen, sehingga sering jadi patokan investor pemula maupun institusi.',
    category: 'Saham IDX',
  },
  {
    term: 'Emiten',
    short: 'Perusahaan yang menjual saham atau obligasinya ke publik melalui bursa efek.',
    detail:
      'Setiap perusahaan yang punya kode 4 huruf di BEI (seperti BBCA atau TLKM) disebut emiten. Kinerja laba emiten sangat memengaruhi harga sahamnya.',
    category: 'Saham IDX',
  },
  {
    term: 'S&P 500',
    short: 'Indeks 500 perusahaan terbesar di Amerika Serikat — acuan utama pasar saham dunia.',
    detail:
      'Saat S&P 500 menguat signifikan, sentimen positif biasanya ikut menular ke bursa Asia termasuk IHSG pada hari perdagangan berikutnya.',
    category: 'Saham Global',
  },
  {
    term: 'NASDAQ',
    short: 'Indeks bursa AS yang didominasi perusahaan teknologi dan AI (NVDA, AAPL, MSFT).',
    detail:
      'NASDAQ cenderung lebih sensitif terhadap perubahan suku bunga The Fed dibanding indeks saham tradisional.',
    category: 'Saham Global',
  },
  {
    term: 'DXY (Indeks Dolar AS)',
    short: 'Ukuran kekuatan Dolar AS terhadap keranjang 6 mata uang utama dunia (Euro, Yen, Pound, dll).',
    detail:
      'Ketika DXY menguat, mata uang negara berkembang seperti Rupiah dan harga Emas biasanya cenderung mendapat tekanan.',
    category: 'Forex',
  },
  {
    term: 'USD/IDR',
    short: 'Nilai tukar 1 Dolar Amerika Serikat dalam Rupiah.',
    detail:
      'Jika USD/IDR naik dari Rp15.800 ke Rp16.000, artinya Dolar menguat dan Rupiah melemah. Ini berdampak langsung pada emiten importir maupun eksportir.',
    category: 'Forex',
  },
  {
    term: 'Spread',
    short: 'Selisih antara harga beli (ask) dan harga jual (bid) di pasar forex atau saham.',
    detail:
      'Semakin ramai dan likuid suatu pasangan mata uang (seperti EUR/USD), biasanya spread-nya semakin tipis.',
    category: 'Forex',
  },
  {
    term: 'BI Rate',
    short: 'Suku bunga acuan yang ditetapkan Bank Indonesia setiap bulan lewat Rapat Dewan Gubernur (RDG).',
    detail:
      'BI Rate naik bertujuan menjaga inflasi dan menstabilkan Rupiah, sementara BI Rate turun biasanya mendorong kredit dan menjadi sentimen positif bagi saham.',
    category: 'Makro',
  },
  {
    term: 'The Fed & FOMC',
    short: 'Bank sentral Amerika Serikat (Federal Reserve) dan komite penentu suku bunganya.',
    detail:
      'Keputusan FOMC adalah salah satu penggerak terbesar pasar saham global, emas, dan kurs Rupiah karena Dolar AS merupakan mata uang cadangan utama dunia.',
    category: 'Makro',
  },
  {
    term: 'Hawkish & Dovish',
    short: 'Hawkish = cenderung menahan/menaikkan suku bunga; Dovish = cenderung menurunkan suku bunga.',
    detail:
      'Pernyataan bank sentral yang hawkish biasanya menguatkan mata uangnya tetapi menekan saham, sedangkan nada dovish cenderung disukai pasar saham.',
    category: 'Makro',
  },
  {
    term: 'Inflasi (CPI)',
    short: 'Indeks Harga Konsumen yang mengukur seberapa cepat harga barang dan jasa naik.',
    detail:
      'Jika inflasi AS (US CPI) lebih tinggi dari perkiraan, pasar khawatir The Fed akan menunda penurunan suku bunga, sehingga Dolar menguat dan saham bisa terkoreksi.',
    category: 'Makro',
  },
  {
    term: 'Yield Obligasi',
    short: 'Imbal hasil surat utang negara (misal US Treasury 10 Tahun atau SBN Indonesia).',
    detail:
      'Lonjakan yield obligasi AS sering membuat dana asing keluar sementara dari pasar saham negara berkembang menuju aset Dolar yang lebih aman.',
    category: 'Makro',
  },
  {
    term: 'Safe Haven',
    short: 'Aset tempat berlindung saat pasar bergejolak, seperti Emas (XAU), Dolar AS, atau Yen.',
    detail:
      'Ketika muncul berita geopolitik atau kekhawatiran resesi, investor biasanya memindahkan dana ke aset safe haven.',
    category: 'Makro',
  },
];

export const ECONOMIC_CALENDAR: EconomicEvent[] = [
  {
    id: 'bi-rate',
    title: 'RDG Bank Indonesia (Keputusan BI Rate)',
    region: 'Indonesia',
    impact: 'Tinggi',
    scheduleLabel: 'Rutin Bulanan · 14:20 WIB',
    whyItMatters:
      'Menentukan arah bunga kredit perbankan (BBCA, BBRI, BMRI) dan menjaga stabilitas nilai tukar Rupiah.',
    affectedMarkets: ['IHSG', 'USD/IDR', 'Saham Bank'],
  },
  {
    id: 'us-cpi',
    title: 'Rilis Inflasi AS (US CPI)',
    region: 'Amerika Serikat',
    impact: 'Tinggi',
    scheduleLabel: 'Pertengahan Bulan · 19:30 / 20:30 WIB',
    whyItMatters:
      'Inflasi AS yang mendingin membuka ruang penurunan suku bunga The Fed — biasanya positif bagi S&P 500, Emas, dan Rupiah.',
    affectedMarkets: ['S&P 500', 'DXY', 'USD/IDR', 'EMAS'],
  },
  {
    id: 'fomc',
    title: 'Keputusan Suku Bunga The Fed (FOMC)',
    region: 'Amerika Serikat',
    impact: 'Tinggi',
    scheduleLabel: '8x per Tahun · 01:00 / 02:00 WIB',
    whyItMatters:
      'Sinyal hawkish atau dovish dari ketua The Fed langsung menggerakkan Dolar AS, obligasi global, dan arus dana asing ke IDX.',
    affectedMarkets: ['DXY', 'EUR/USD', 'NASDAQ', 'IHSG'],
  },
  {
    id: 'us-nfp',
    title: 'Data Tenaga Kerja AS (Non-Farm Payrolls)',
    region: 'Amerika Serikat',
    impact: 'Tinggi',
    scheduleLabel: 'Jumat Pertama Tiap Bulan · 19:30 / 20:30 WIB',
    whyItMatters:
      'Mengukur seberapa kuat ekonomi AS dan memicu volatilitas cepat di seluruh pasangan Forex utama (EUR/USD, GBP/USD, USD/JPY).',
    affectedMarkets: ['EUR/USD', 'USD/JPY', 'DXY'],
  },
  {
    id: 'id-trade',
    title: 'Neraca Perdagangan & Inflasi Indonesia (BPS)',
    region: 'Indonesia',
    impact: 'Menengah',
    scheduleLabel: 'Awal & Tengah Bulan · 11:00 WIB',
    whyItMatters:
      'Surplus ekspor yang solid membantu menopang cadangan devisa dan menahan pelemahan Rupiah.',
    affectedMarkets: ['IHSG', 'USD/IDR'],
  },
];

export interface DailyBriefing {
  mood: 'Cenderung Menguat' | 'Beragam / Selektif' | 'Cenderung Tertekan';
  moodTone: 'bull' | 'neutral' | 'bear';
  headline: string;
  summary: string;
  keyPoints: string[];
}

export function buildDailyBriefing(assets: MarketAsset[]): DailyBriefing {
  const bySym = new Map(assets.map((a) => [a.symbol, a]));
  const ihsg = bySym.get('IHSG');
  const spx = bySym.get('SPX');
  const usdidr = bySym.get('USDIDR');
  const dxy = bySym.get('DXY');
  const gold = bySym.get('XAUUSD');

  const idxAssets = assets.filter((a) => a.category === 'idx');
  const upIdx = idxAssets.filter((a) => a.changePercent > 0).length;

  const ihsgChg = ihsg?.changePercent ?? 0;
  const spxChg = spx?.changePercent ?? 0;
  const score = (ihsgChg >= 0.2 ? 1 : ihsgChg <= -0.2 ? -1 : 0) + (spxChg >= 0.2 ? 1 : spxChg <= -0.2 ? -1 : 0);

  let mood: DailyBriefing['mood'] = 'Beragam / Selektif';
  let moodTone: DailyBriefing['moodTone'] = 'neutral';
  if (score >= 1) {
    mood = 'Cenderung Menguat';
    moodTone = 'bull';
  } else if (score <= -1) {
    mood = 'Cenderung Tertekan';
    moodTone = 'bear';
  }

  const ihsgText = ihsg
    ? `IHSG berada di ${ihsg.price.toLocaleString('en-US', { maximumFractionDigits: 2 })} (${ihsg.changePercent >= 0 ? '+' : ''}${ihsg.changePercent.toFixed(2)}%)`
    : 'IHSG bergerak selektif';

  const rupiahText = usdidr
    ? `Rupiah berada di kisaran Rp ${Math.round(usdidr.price).toLocaleString('en-US')} per Dolar AS`
    : 'nilai tukar Rupiah terpantau stabil';

  const spxText = spx
    ? `acuan Wall Street S&P 500 ${spx.changePercent >= 0 ? 'menguat' : 'melemah'} ${Math.abs(spx.changePercent).toFixed(2)}%`
    : 'pasar saham global bergerak moderat';

  const headline =
    moodTone === 'bull'
      ? 'Sentimen saham domestik dan global cenderung konstruktif hari ini.'
      : moodTone === 'bear'
        ? 'Pasar saham bergerak hati-hati sambil mencermati sentimen makro & kurs.'
        : 'Pergerakan pasar campuran — investor selektif mencermati berita makro & emiten.';

  const summary = `${ihsgText}, sementara ${rupiahText}. Dari pasar global, ${spxText}${
    dxy ? ` dengan Indeks Dolar (DXY) di level ${dxy.price.toFixed(2)}` : ''
  }.`;

  const keyPoints: string[] = [
    `Saham unggulan IDX: ${upIdx} dari ${idxAssets.length} emiten pantauan berada di zona hijau.`,
  ];

  if (usdidr && dxy) {
    keyPoints.push(
      `Pantauan Forex: USD/IDR di Rp ${Math.round(usdidr.price).toLocaleString('en-US')} saat DXY ${dxy.changePercent >= 0 ? 'menguat' : 'melandai'} (${dxy.changePercent >= 0 ? '+' : ''}${dxy.changePercent.toFixed(2)}%).`
    );
  }
  if (gold) {
    keyPoints.push(
      `Aset lindung nilai: Emas dunia (XAU/USD) di $${gold.price.toLocaleString('en-US', { maximumFractionDigits: 2 })} (${gold.changePercent >= 0 ? '+' : ''}${gold.changePercent.toFixed(2)}%).`
    );
  }

  return { mood, moodTone, headline, summary, keyPoints };
}

export function formatRelativeWib(isoDate: string, nowMs = Date.now()): string {
  const ts = Date.parse(isoDate);
  if (!Number.isFinite(ts)) return 'Baru saja';

  const diffMin = Math.max(0, Math.floor((nowMs - ts) / 60_000));
  let relative = 'Baru saja';
  if (diffMin >= 1 && diffMin < 60) {
    relative = `${diffMin} menit lalu`;
  } else if (diffMin >= 60 && diffMin < 1440) {
    relative = `${Math.floor(diffMin / 60)} jam lalu`;
  } else if (diffMin >= 1440) {
    relative = `${Math.floor(diffMin / 1440)} hari lalu`;
  }

  const wibTime = new Date(ts).toLocaleTimeString('en-GB', {
    timeZone: 'Asia/Jakarta',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  return `${relative} · ${wibTime} WIB`;
}
