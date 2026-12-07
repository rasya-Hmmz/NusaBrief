import { ImageResponse } from 'next/og';

export const alt = 'NusaBrief — Berita & Informasi Saham Indonesia, Global & Forex';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: '#141311',
          color: '#FAF8F4',
          padding: '64px 72px',
          fontFamily: 'Georgia, serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: 14,
                background: '#9B1C31',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 32,
                fontWeight: 700,
                color: '#FAF8F4',
              }}
            >
              N
            </div>
            <span style={{ fontSize: 34, fontWeight: 700, letterSpacing: '-0.02em' }}>
              NusaBrief
            </span>
          </div>
          <span
            style={{
              fontFamily: 'monospace',
              fontSize: 16,
              letterSpacing: '0.16em',
              color: '#E5A3AD',
              textTransform: 'uppercase',
            }}
          >
            IDX · GLOBAL · FOREX
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 960 }}>
          <div style={{ fontSize: 56, fontWeight: 700, lineHeight: 1.15 }}>
            Berita &amp; Informasi Pasar yang Mudah Dipahami.
          </div>
          <div
            style={{
              fontFamily: 'sans-serif',
              fontSize: 24,
              color: '#C9C3B8',
              lineHeight: 1.45,
            }}
          >
            Pantau IHSG, saham Indonesia &amp; global, kurs Forex, analisis 10 detik, kamus istilah,
            dan simulasi pemula dalam satu layar.
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid rgba(250,248,244,0.18)',
            paddingTop: 24,
            fontFamily: 'monospace',
            fontSize: 16,
            color: '#A8A297',
          }}
        >
          <span>28 INSTRUMEN LIVE · 9 SUMBER BERITA RESMI · WIB</span>
          <span style={{ color: '#FAF8F4' }}>Crafted by Rasya</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
