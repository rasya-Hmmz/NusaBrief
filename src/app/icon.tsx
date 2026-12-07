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
          background: '#9B1C31',
          borderRadius: 8,
          color: '#FAF8F4',
          fontSize: 19,
          fontWeight: 700,
          fontFamily: 'Georgia, serif',
        }}
      >
        N
      </div>
    ),
    { ...size }
  );
}
