import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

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
  title: 'RYUWI Market Brief — Berita & Info Saham Indonesia, Global & Forex',
  description:
    'Dashboard berita dan pusat informasi pasar terupdate untuk Saham Indonesia (IDX), Saham Global, dan Forex yang mudah dipahami, dilengkapi ringkasan harian, agenda ekonomi, dan kamus istilah pasar.',
  authors: [{ name: 'Rasya' }],
  creator: 'Rasya',
};

export const viewport: Viewport = {
  themeColor: '#0F141C',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${plusJakarta.variable} ${jetbrainsMono.variable} dark`}>
      <body className="min-h-screen bg-[#0F141C] text-[#E6ECF5] antialiased selection:bg-sky-500/25 selection:text-sky-200">
        {children}
      </body>
    </html>
  );
}
