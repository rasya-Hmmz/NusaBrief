import type { Metadata, Viewport } from 'next';
import { Newsreader, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const newsreader = Newsreader({
  subsets: ['latin'],
  variable: '--font-serif',
  display: 'swap',
  style: ['normal', 'italic'],
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://nusabrief.vercel.app'),
  title: 'NusaBrief — Berita & Informasi Saham Indonesia, Global & Forex',
  description:
    'Publikasi berita dan pusat informasi pasar terupdate untuk Saham Indonesia (IDX), Saham Global, dan Forex yang mudah dipahami, dilengkapi ringkasan harian, agenda ekonomi, simulasi pemula, dan kamus pasar.',
  keywords: [
    'berita saham indonesia',
    'IHSG hari ini',
    'saham IDX',
    'kurs USD IDR',
    'berita forex',
    'belajar saham pemula',
    'kalkulator lot saham',
    'NusaBrief',
  ],
  authors: [{ name: 'Rasya' }],
  creator: 'Rasya',
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    siteName: 'NusaBrief',
    title: 'NusaBrief — Berita & Informasi Saham Indonesia, Global & Forex',
    description:
      'Pantau IHSG, saham Indonesia & global, kurs Forex, analisis 10 detik, kamus istilah, dan simulasi pemula dalam satu layar.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'NusaBrief — Berita & Informasi Saham Indonesia, Global & Forex',
    description:
      'Berita pasar terupdate dan analisis sederhana untuk Saham IDX, Saham Global, dan Forex.',
  },
};

export const viewport: Viewport = {
  themeColor: '#F6F1E7',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${newsreader.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-[#F6F1E7] text-[#171614] antialiased selection:bg-[#8B2635]/15 selection:text-[#8B2635]">
        {children}
      </body>
    </html>
  );
}
