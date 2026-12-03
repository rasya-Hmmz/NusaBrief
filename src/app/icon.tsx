import { ImageResponse } from 'next/og';

export const size = {
  width: 32,
  height: 32,
};
export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#0B0E14',
          borderRadius: 8,
          border: '1.5px solid #22C58B',
          color: '#E6ECF5',
          fontSize: 18,
          fontWeight: 700,
          letterSpacing: '-0.04em',
        }}
      >
        R
      </div>
    ),
    { ...size }
  );
}
