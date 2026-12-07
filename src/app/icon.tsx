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
          background: 'linear-gradient(135deg, #AD223A 0%, #771223 100%)',
          borderRadius: 8,
          border: '1px solid rgba(250, 248, 244, 0.22)',
        }}
      >
        <svg width="24" height="24" viewBox="0 0 36 36" fill="none">
          <path
            d="M10.5 25.5V11.2L22.2 25.5H25.5V13.8"
            stroke="#FAF8F4"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M22.2 13.4L25.5 10.1L28.1 12.7"
            stroke="#F3C98B"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="10.5" cy="25.5" r="1.6" fill="#F3C98B" />
        </svg>
      </div>
    ),
    { ...size }
  );
}
