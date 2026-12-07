import { useId } from 'react';

interface NusaBriefLogoProps {
  size?: number;
  className?: string;
}

/**
 * Bespoke architectural SVG emblem for NusaBrief:
 * Deep claret editorial tile + warm-ivory geometric "N" monogram + ascending champagne-gold peak node.
 */
export function NusaBriefLogo({ size = 34, className = '' }: NusaBriefLogoProps) {
  const gradId = useId();

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <defs>
        <linearGradient id={gradId} x1="2" y1="2" x2="34" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#AD223A" />
          <stop offset="100%" stopColor="#771223" />
        </linearGradient>
      </defs>

      {/* Editorial Claret Emblem Base */}
      <rect x="1" y="1" width="34" height="34" rx="9" fill={`url(#${gradId})`} />
      <rect
        x="1.5"
        y="1.5"
        width="33"
        height="33"
        rx="8.5"
        stroke="#FAF8F4"
        strokeOpacity="0.22"
        strokeWidth="1"
      />

      {/* Architectural "N" Monogram */}
      <path
        d="M10.5 25.5V11.2L22.2 25.5H25.5V13.8"
        stroke="#FAF8F4"
        strokeWidth="2.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Champagne-Gold Ascending Market Peak Accent */}
      <path
        d="M22.2 13.4L25.5 10.1L28.1 12.7"
        stroke="#F3C98B"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="10.5" cy="25.5" r="1.45" fill="#F3C98B" />
    </svg>
  );
}
