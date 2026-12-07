import type { Candle, EconomicEvent, GlossaryTerm, MarketAsset, NewsArticle } from './types';
import type { TechnicalSummary } from './trading-math';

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
  const score =
    (ihsgChg >= 0.2 ? 1 : ihsgChg <= -0.2 ? -1 : 0) +
    (spxChg >= 0.2 ? 1 : spxChg <= -0.2 ? -1 : 0);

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

export interface NewsBeginnerContext {
  sentimentLabel: 'Sentimen Positif' | 'Perlu Waspada' | 'Informasi Netral';
  tone: 'bull' | 'bear' | 'neutral';
  takeaway: string;
  watchHint: string;
}

export function explainNewsImpact(article: NewsArticle): NewsBeginnerContext {
  const text = `${article.title} ${article.summary}`.toLowerCase();

  const bullishCue =
    /\b(menguat|naik|rekor|surplus|dividen|laba naik|tumbuh|rally|surge|beats|gain|rebound|dovish|pangkas suku bunga|rate cut)\b/i.test(
      text
    );
  const bearishCue =
    /\b(melemah|turun|anjlok|tertekan|koreksi|defisit|rugi|resesi|inflasi naik|fall|drop|plunge|hawkish|tumbles|pressure|slump)\b/i.test(
      text
    );

  let sentimentLabel: NewsBeginnerContext['sentimentLabel'] = 'Informasi Netral';
  let tone: NewsBeginnerContext['tone'] = 'neutral';
  if (bullishCue && !bearishCue) {
    sentimentLabel = 'Sentimen Positif';
    tone = 'bull';
  } else if (bearishCue && !bullishCue) {
    sentimentLabel = 'Perlu Waspada';
    tone = 'bear';
  }

  let takeaway =
    'Berita ini memberi gambaran kondisi pasar terbaru agar kamu tahu sentimen apa yang sedang diperhatikan pelaku pasar.';
  let watchHint = 'Cek pergerakan indeks acuan (IHSG & S&P 500) di strip atas sebagai konfirmasi.';

  switch (article.topic) {
    case 'Bank Sentral':
      takeaway =
        'Kebijakan suku bunga (BI Rate / The Fed) menentukan biaya pinjaman dan aliran dana asing. Suku bunga turun biasanya ramah bagi saham, sedangkan suku bunga tinggi menguatkan mata uangnya.';
      watchHint = 'Pantau efeknya di saham perbankan IDX (BBCA, BBRI, BMRI) dan kurs USD/IDR.';
      break;
    case 'Rupiah & FX':
      takeaway =
        'Pergerakan kurs mata uang memengaruhi biaya impor, laba eksportir, dan daya tarik investasi asing. Jika Dolar AS (DXY) menguat, Rupiah biasanya cenderung tertekan.';
      watchHint = 'Bandingkan pergerakan USD/IDR dan DXY di tab Kurs & Jadwal Bursa.';
      break;
    case 'Emiten':
      takeaway =
        'Kabar kinerja perusahaan (laba, dividen, atau aksi korporasi) langsung memengaruhi minat beli pada saham terkait dan sering ikut menggerakkan sektor sejenis.';
      watchHint =
        article.relatedSymbols.length > 0
          ? `Klik simbol ${article.relatedSymbols.join(', ')} untuk melihat tren harganya secara sederhana.`
          : 'Buka tab Saham & Forex untuk melihat apakah harga saham terkait ikut bergerak.';
      break;
    case 'Komoditas':
      takeaway =
        'Harga komoditas seperti Emas dan energi sering naik saat pasar mencari aset aman (safe haven) atau saat pasokan ketat — berdampak langsung ke emiten komoditas Indonesia.';
      watchHint = 'Pantau harga Emas (XAU/USD) dan IHSG untuk melihat arah aliran dana.';
      break;
    case 'Makro':
      takeaway =
        'Data makro (inflasi, pertumbuhan ekonomi, tenaga kerja) menjadi dasar keputusan bank sentral dan menentukan apakah investor berani masuk ke saham atau memilih aset aman.';
      watchHint = 'Cocokkan berita ini dengan daftar Agenda Ekonomi Penting di halaman utama.';
      break;
    case 'Pasar Global':
      takeaway =
        'Pergerakan bursa besar dunia (Wall Street / S&P 500 / NASDAQ) sering menjadi acuan arah pembukaan bursa Asia termasuk IHSG keesokan harinya.';
      watchHint = 'Lihat S&P 500 dan NASDAQ di tab Saham & Forex untuk cek tren globalnya.';
      break;
  }

  return { sentimentLabel, tone, takeaway, watchHint };
}

const GLOSSARY_MATCHERS: Array<{ termName: string; pattern: RegExp }> = [
  { termName: 'IHSG (IDX Composite)', pattern: /\b(ihsg|idx|bei)\b/i },
  { termName: 'Blue Chip', pattern: /\b(blue chip|bbca|bbri|bmri|tlkm|asii)\b/i },
  { termName: 'Emiten', pattern: /\b(emiten|dividen|laba|earnings)\b/i },
  { termName: 'S&P 500', pattern: /\b(s&p 500|spx|wall street)\b/i },
  { termName: 'NASDAQ', pattern: /\b(nasdaq|nvda|nvidia|aapl|apple|msft)\b/i },
  { termName: 'DXY (Indeks Dolar AS)', pattern: /\b(dxy|indeks dolar|dollar index)\b/i },
  { termName: 'USD/IDR', pattern: /\b(rupiah|usd\/idr|usdidr|kurs)\b/i },
  { termName: 'BI Rate', pattern: /\b(bi rate|bank indonesia|rdg)\b/i },
  { termName: 'The Fed & FOMC', pattern: /\b(the fed|fomc|federal reserve|powell)\b/i },
  { termName: 'Hawkish & Dovish', pattern: /\b(hawkish|dovish|suku bunga|interest rate)\b/i },
  { termName: 'Inflasi (CPI)', pattern: /\b(inflasi|cpi|inflation)\b/i },
  { termName: 'Yield Obligasi', pattern: /\b(yield|obligasi|treasury|sbn)\b/i },
  { termName: 'Safe Haven', pattern: /\b(safe haven|emas|gold|xau)\b/i },
];

export function detectGlossaryTermsInText(text: string): GlossaryTerm[] {
  const matched: GlossaryTerm[] = [];
  for (const matcher of GLOSSARY_MATCHERS) {
    if (matcher.pattern.test(text)) {
      const found = MARKET_GLOSSARY.find((g) => g.term === matcher.termName);
      if (found) matched.push(found);
    }
    if (matched.length >= 4) break;
  }
  return matched;
}

export interface BeginnerAssetInsight {
  headline: string;
  trend: {
    label: 'Tren Menguat' | 'Tren Mendatar' | 'Tren Melemah';
    tone: 'bull' | 'neutral' | 'bear';
    explanation: string;
  };
  momentum: {
    label: string;
    tone: 'bull' | 'neutral' | 'bear';
    explanation: string;
  };
  volatility: {
    label: 'Tenang' | 'Sedang' | 'Cukup Berfluktuasi';
    explanation: string;
  };
  pricePosition: {
    pct: number;
    label: string;
    explanation: string;
  };
  beginnerTip: string;
}

export function buildBeginnerAssetInsight(
  asset: MarketAsset,
  candles: Candle[],
  stats: TechnicalSummary | null
): BeginnerAssetInsight {
  const span = asset.high24h - asset.low24h;
  const pct =
    span > 0 ? Math.round(Math.max(0, Math.min(100, ((asset.price - asset.low24h) / span) * 100))) : 50;

  let posLabel = 'Di Tengah Rentang Harian';
  let posExp = 'Harga saat ini berada di area tengah antara titik terendah dan tertinggi 24 jam terakhir.';
  if (pct >= 75) {
    posLabel = 'Dekat Harga Tertinggi Hari Ini';
    posExp = 'Harga sedang berada dekat puncak hariannya — minat beli cukup kuat, tapi tetap perhatikan potensi koreksi singkat.';
  } else if (pct <= 25) {
    posLabel = 'Dekat Harga Terendah Hari Ini';
    posExp = 'Harga sedang dekat batas bawah hariannya — pasar masih cenderung hati-hati terhadap instrumen ini.';
  }

  let trendLabel: BeginnerAssetInsight['trend']['label'] = 'Tren Mendatar';
  let trendTone: BeginnerAssetInsight['trend']['tone'] = 'neutral';
  let trendExp = 'Pergerakan harga masih bergerak di kisaran rata-rata terbarunya tanpa arah naik atau turun yang ekstrem.';

  if (stats?.emaTrend === 'Bullish' || (!stats && asset.changePercent > 0.3)) {
    trendLabel = 'Tren Menguat';
    trendTone = 'bull';
    trendExp = 'Harga bergerak di atas rata-rata jangka pendeknya, menandakan dorongan beli lebih dominan belakangan ini.';
  } else if (stats?.emaTrend === 'Bearish' || (!stats && asset.changePercent < -0.3)) {
    trendLabel = 'Tren Melemah';
    trendTone = 'bear';
    trendExp = 'Harga berada di bawah rata-rata jangka pendeknya, menandakan tekanan jual sedang lebih terasa.';
  }

  const rsi = stats?.rsi14 ?? 50;
  let momLabel = 'Wajar / Seimbang';
  let momTone: BeginnerAssetInsight['momentum']['tone'] = 'neutral';
  let momExp = `Skor momentum (RSI ${rsi.toFixed(0)}/100) berada di area normal — belum terlalu mahal atau terlalu murah secara teknikal.`;

  if (rsi >= 70) {
    momLabel = 'Ramai Dibeli (Jenuh Beli)';
    momTone = 'bear';
    momExp = `Skor momentum tinggi (RSI ${rsi.toFixed(0)}/100). Kenaikan sudah cukup cepat sehingga rawan terjadi jeda atau koreksi ringan.`;
  } else if (rsi <= 30) {
    momLabel = 'Banyak Dijual (Jenuh Jual)';
    momTone = 'bull';
    momExp = `Skor momentum rendah (RSI ${rsi.toFixed(0)}/100). Penurunan sudah cukup dalam dan sering mulai dilirik pembeli jika sentimen membaik.`;
  } else if (rsi >= 55) {
    momLabel = 'Cenderung Positif';
    momTone = 'bull';
    momExp = `Skor momentum (RSI ${rsi.toFixed(0)}/100) menunjukkan minat beli yang sehat tanpa terlihat berlebihan.`;
  } else if (rsi <= 45) {
    momLabel = 'Cenderung Lemah';
    momTone = 'bear';
    momExp = `Skor momentum (RSI ${rsi.toFixed(0)}/100) menunjukkan pembeli masih menunggu kepastian berita sebelum masuk.`;
  }

  const atrPct = stats?.atrPercent ?? 0.6;
  let volLabel: BeginnerAssetInsight['volatility']['label'] = 'Tenang';
  let volExp = `Rata-rata guncangan harga sekitar ±${atrPct.toFixed(2)}% per sesi — tergolong stabil dan tidak terlalu liar.`;
  if (atrPct >= 2.0) {
    volLabel = 'Cukup Berfluktuasi';
    volExp = `Rata-rata guncangan harga sekitar ±${atrPct.toFixed(2)}% per sesi — pergerakan cepat, cocok dipantau dengan hati-hati.`;
  } else if (atrPct >= 0.8) {
    volLabel = 'Sedang';
    volExp = `Rata-rata guncangan harga sekitar ±${atrPct.toFixed(2)}% per sesi — pergerakan normal untuk instrumen aktif.`;
  }

  const firstClose = candles[0]?.close ?? asset.price;
  const lastClose = candles[candles.length - 1]?.close ?? asset.price;
  const periodDiff = firstClose > 0 ? ((lastClose - firstClose) / firstClose) * 100 : asset.changePercent;

  const headline = `${asset.displaySymbol} (${asset.name}) sedang berada dalam ${trendLabel.toLowerCase()} dengan perubahan ${periodDiff >= 0 ? '+' : ''}${periodDiff.toFixed(2)}% pada periode grafik ini dan tingkat guncangan ${volLabel.toLowerCase()}.`;

  const beginnerTip =
    asset.category === 'forex'
      ? 'Tips pemula: Di pasar Forex, perubahan 0.5%–1% dalam sehari sudah tergolong besar. Selalu cek berita Bank Sentral (BI / The Fed) sebelum mengambil kesimpulan.'
      : asset.category === 'idx' || asset.symbol === 'IHSG'
        ? 'Tips pemula: Jangan hanya melihat naik-turun 1 hari. Gabungkan tren grafik di sini dengan berita emiten, aliran dana asing, dan arah IHSG di tab Berita & Briefing.'
        : 'Tips pemula: Aset global sangat sensitif terhadap rilis inflasi AS (CPI) dan laporan laba perusahaan. Gunakan grafik ini sebagai konteks arah, bukan sinyal beli/jual instan.';

  return {
    headline,
    trend: { label: trendLabel, tone: trendTone, explanation: trendExp },
    momentum: { label: momLabel, tone: momTone, explanation: momExp },
    volatility: { label: volLabel, explanation: volExp },
    pricePosition: { pct, label: posLabel, explanation: posExp },
    beginnerTip,
  };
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

export interface IdxLotResult {
  shares: number;
  pricePerLot: number;
  grossBuy: number;
  buyFee: number;
  totalBuyCost: number;
  targetPrice: number;
  grossSell: number;
  sellFee: number;
  netSellProceeds: number;
  netProfit: number;
  netProfitPercent: number;
  breakEvenPrice: number;
}

export function calculateIdxLotScenario(
  sharePrice: number,
  lots: number,
  changePercent: number,
  buyFeeRate = 0.0015,
  sellFeeRate = 0.0025
): IdxLotResult {
  const safePrice = Math.max(1, Number.isFinite(sharePrice) ? sharePrice : 0);
  const safeLots = Math.max(1, Math.floor(Number.isFinite(lots) ? lots : 1));
  const safeChange = Number.isFinite(changePercent) ? changePercent : 0;

  const shares = safeLots * 100;
  const pricePerLot = safePrice * 100;
  const grossBuy = safePrice * shares;
  const buyFee = Math.round(grossBuy * buyFeeRate);
  const totalBuyCost = grossBuy + buyFee;

  const targetPrice = Math.max(1, Math.round(safePrice * (1 + safeChange / 100)));
  const grossSell = targetPrice * shares;
  const sellFee = Math.round(grossSell * sellFeeRate);
  const netSellProceeds = grossSell - sellFee;

  const netProfit = netSellProceeds - totalBuyCost;
  const netProfitPercent = totalBuyCost > 0 ? Number(((netProfit / totalBuyCost) * 100).toFixed(2)) : 0;
  const breakEvenPrice = Math.ceil((safePrice * (1 + buyFeeRate)) / (1 - sellFeeRate));

  return {
    shares,
    pricePerLot,
    grossBuy,
    buyFee,
    totalBuyCost,
    targetPrice,
    grossSell,
    sellFee,
    netSellProceeds,
    netProfit,
    netProfitPercent,
    breakEvenPrice,
  };
}

export interface DcaSimulationResult {
  months: number;
  totalContributed: number;
  projectedValue: number;
  estimatedGrowth: number;
  growthPercent: number;
  yearlySnapshots: Array<{ year: number; contributed: number; value: number }>;
}

export function calculateDcaSimulation(
  monthlyAmount: number,
  years: number,
  annualReturnPercent: number
): DcaSimulationResult {
  const safeMonthly = Math.max(0, Number.isFinite(monthlyAmount) ? monthlyAmount : 0);
  const safeYears = Math.max(1, Math.min(30, Math.floor(Number.isFinite(years) ? years : 1)));
  const safeAnnual = Number.isFinite(annualReturnPercent) ? annualReturnPercent : 0;

  const months = safeYears * 12;
  const monthlyRate = safeAnnual / 100 / 12;

  let balance = 0;
  let contributed = 0;
  const yearlySnapshots: Array<{ year: number; contributed: number; value: number }> = [];

  for (let m = 1; m <= months; m += 1) {
    contributed += safeMonthly;
    balance = (balance + safeMonthly) * (1 + monthlyRate);
    if (m % 12 === 0) {
      yearlySnapshots.push({
        year: m / 12,
        contributed: Math.round(contributed),
        value: Math.round(balance),
      });
    }
  }

  const projectedValue = Math.round(balance);
  const totalContributed = Math.round(contributed);
  const estimatedGrowth = projectedValue - totalContributed;
  const growthPercent =
    totalContributed > 0 ? Number(((estimatedGrowth / totalContributed) * 100).toFixed(1)) : 0;

  return {
    months,
    totalContributed,
    projectedValue,
    estimatedGrowth,
    growthPercent,
    yearlySnapshots,
  };
}

export function buildShareableBriefingText(
  assets: MarketAsset[],
  articles: NewsArticle[],
  dateLabel: string
): string {
  const briefing = buildDailyBriefing(assets);
  const pick = (sym: string) => assets.find((a) => a.symbol === sym);
  const fmt = (sym: string, label: string, prefix = '') => {
    const a = pick(sym);
    if (!a) return null;
    const sign = a.changePercent >= 0 ? '+' : '';
    const priceStr =
      a.quoteCurrency === 'IDR'
        ? `Rp ${Math.round(a.price).toLocaleString('id-ID')}`
        : `${prefix}${a.price.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
    return `• ${label}: ${priceStr} (${sign}${a.changePercent.toFixed(2)}%)`;
  };

  const quotes = [
    fmt('IHSG', 'IHSG'),
    fmt('SPX', 'S&P 500'),
    fmt('USDIDR', 'USD/IDR'),
    fmt('XAUUSD', 'Emas Dunia', '$'),
  ].filter((x): x is string => Boolean(x));

  const topHeadlines = articles
    .slice(0, 3)
    .map((a, idx) => `${idx + 1}. ${a.title} (${a.source})`);

  return [
    `NusaBrief — Ringkasan Pasar (${dateLabel})`,
    `Cuaca Pasar: ${briefing.mood}`,
    '',
    briefing.summary,
    '',
    'Indikator Utama:',
    ...quotes,
    ...(topHeadlines.length > 0 ? ['', 'Sorotan Berita:', ...topHeadlines] : []),
    '',
    '— Disusun via NusaBrief',
  ].join('\n');
}
