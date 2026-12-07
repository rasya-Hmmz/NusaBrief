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
                width: 58,
                height: 58,
                borderRadius: 15,
                background: 'linear-gradient(135deg, #AD223A 0%, #771223 100%)',
                border: '1px solid rgba(250, 248, 244, 0.22)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <svg width="42" height="42" viewBox="0 0 36 36" fill="none">
                <path
                  d="M10.5 25.5V11.2L22.2 25.5H25.5V13.8"
                  stroke="#FAF8F4"
                  strokeWidth="2.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M22.2 13.4L25.5 10.1L28.1 12.7"
                  stroke="#F3C98B"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="10.5" cy="25.5" r="1.45" fill="#F3C98B" />
              </svg>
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
