import React from 'react';

export default function BrandLogo({
  variant = 'dark',
  size = 'md',
  showText = true,
  showSlogan = false,
  className = '',
}) {
  const sizeMap = {
    sm: { icon: 24, text: 'text-base', slogan: 'text-[9px]', gap: 'gap-2' },
    md: { icon: 32, text: 'text-xl', slogan: 'text-[10px]', gap: 'gap-2.5' },
    lg: { icon: 42, text: 'text-2xl', slogan: 'text-xs', gap: 'gap-3' },
    xl: { icon: 54, text: 'text-3xl', slogan: 'text-sm', gap: 'gap-3.5' },
  };

  const currentSize = sizeMap[size] || sizeMap.md;
  const isLight = variant === 'light';

  const primaryColor = isLight ? '#FFFFFF' : '#123C32';
  const accentColor = '#E5C78B'; // Or doux
  const textColor = isLight ? 'text-white' : 'text-[#123C32]';
  const sloganColor = isLight ? 'text-[#E5C78B]' : 'text-[#28665A]';

  return (
    <div className={`inline-flex items-center ${currentSize.gap} select-none ${className}`}>
      {/* Symbole SVG ultra-épuré */}
      <svg
        width={currentSize.icon}
        height={currentSize.icon}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 transition-transform duration-200 hover:scale-105"
      >
        {/* Toit linéaire fin et précis (Or doux) */}
        <path
          d="M6 14L16 6L26 14"
          stroke={accentColor}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Arche contemporaine / Structure (Vert profond ou Blanc) */}
        <path
          d="M10 26V16.5C10 13.5 12.5 11 16 11C19.5 11 22 13.5 22 16.5V26"
          stroke={primaryColor}
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* Point focal discret au centre */}
        <circle
          cx="16"
          cy="18"
          r="1.5"
          fill={accentColor}
        />
      </svg>

      {/* Typographie moderne à fort interlettrage */}
      {showText && (
        <div className="flex flex-col justify-center leading-none">
          <span
            className={`font-bold tracking-[0.22em] uppercase ${currentSize.text} ${textColor}`}
            style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
          >
            IMOYA
          </span>
          {showSlogan && (
            <span
              className={`font-medium tracking-wider mt-1 ${currentSize.slogan} ${sloganColor}`}
            >
              L'immobilier à votre portée.
            </span>
          )}
        </div>
      )}
    </div>
  );
}
