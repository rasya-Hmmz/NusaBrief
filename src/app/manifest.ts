import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'NusaBrief — Berita & Informasi Saham Indonesia, Global & Forex',
    short_name: 'NusaBrief',
    description:
      'Pusat berita pasar, data live IHSG, saham global, kurs forex, analisis 10 detik, dan simulasi pemula.',
    start_url: '/',
    display: 'standalone',
    background_color: '#F5F3EE',
    theme_color: '#141311',
    lang: 'id',
    icons: [
      {
        src: '/icon',
        sizes: '32x32',
        type: 'image/png',
      },
    ],
  };
}
