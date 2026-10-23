import React from 'react';

/**
 * BrandLogo - Composant de marque officiel IMOYA
 * 
 * @param {'dark' | 'light'} variant - 'dark' pour fonds clairs/ivoire, 'light' pour fonds sombres/verts
 * @param {'sm' | 'md' | 'lg' | 'xl'} size - Dimension globale du logo
 * @param {boolean} showText - Afficher le logotype textuel IMOYA
 * @param {boolean} showSlogan - Afficher le slogan officiel "L'immobilier à votre portée."
 * @param {string} className - Classes CSS additionnelles
 */
export default function BrandLogo({
  variant = 'dark',
  size = 'md',
  showText = true,
  showSlogan = false,
  className = '',
}) {
  const isDark = variant === 'dark';

  // Palette officielle IMOYA
  const primaryColor = isDark ? '#123C32' : '#FFFFFF';
  const secondaryColor = isDark ? '#28665A' : '#E7E8E3';
  const accentColor = '#E5C78B'; // Or doux intemporel
  const textColor = isDark ? '#123C32' : '#FFFFFF';
  const sloganColor = isDark ? '#55605B' : '#D0D4CE';

  // Tailles du symbole SVG
  const symbolDimensions = {
    sm: { width: 32, height: 32 },
    md: { width: 40, height: 40 },
    lg: { width: 52, height: 52 },
    xl: { width: 68, height: 68 },
  }[size] || { width: 40, height: 40 };

  // Tailles typographiques
  const textStyles = {
    sm: { text: 'text-lg', slogan: 'text-[9px]' },
    md: { text: 'text-xl', slogan: 'text-[11px]' },
    lg: { text: 'text-2xl', slogan: 'text-xs' },
    xl: { text: 'text-3xl', slogan: 'text-sm' },
  }[size] || { text: 'text-xl', slogan: 'text-[11px]' };

  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      {/* SYMBOLE GÉOMÉTRIQUE ARCHITECTURAL IMOYA */}
      <svg
        width={symbolDimensions.width}
        height={symbolDimensions.height}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 transition-transform duration-300 hover:scale-105"
        aria-hidden="true"
      >
        <defs>
          {/* Dégradé toiture & structure */}
          <linearGradient id={`imoyaGrad-${variant}`} x1="15" y1="20" x2="85" y2="85" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={primaryColor} />
            <stop offset="100%" stopColor={secondaryColor} />
          </linearGradient>

          {/* Dégradé or doux de la clé / porte */}
          <linearGradient id={`goldGrad-${variant}`} x1="40" y1="45" x2="60" y2="75" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F5DC9E" />
            <stop offset="50%" stopColor="#E5C78B" />
            <stop offset="100%" stopColor="#C9A867" />
          </linearGradient>

          {/* Ombre portée subtile */}
          <filter id={`softShadow-${variant}`} x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity={isDark ? "0.15" : "0.3"} floodColor={primaryColor} />
          </filter>
        </defs>

        {/* Cadre doux extérieur arrondi */}
        <rect
          x="4"
          y="4"
          width="92"
          height="92"
          rx="24"
          fill={isDark ? '#F4F1EA' : '#17473C'}
          stroke={accentColor}
          strokeWidth="1.5"
          strokeOpacity="0.4"
        />

        {/* Lignes géométriques - Toiture stylisée */}
        <path
          d="M24 45L50 22L76 45"
          stroke={`url(#imoyaGrad-${variant})`}
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Murs & structure géométrique */}
        <path
          d="M32 45V74C32 76.2 33.8 78 36 78H64C66.2 78 68 76.2 68 74V45"
          stroke={`url(#imoyaGrad-${variant})`}
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Cœur symbolique : Porte dorée stylisée en trou de serrure sécurisée (ACD / Foncier) */}
        <path
          d="M45 78V60C45 57.2 47.2 55 50 55C52.8 55 55 57.2 55 60V78"
          fill={`url(#goldGrad-${variant})`}
        />
        <circle
          cx="50"
          cy="50"
          r="4.5"
          fill={`url(#goldGrad-${variant})`}
        />

        {/* Accent géométrique or sur le faîte du toit */}
        <polygon
          points="50,15 54,22 46,22"
          fill={accentColor}
        />
      </svg>

      {/* TYPOGRAPHIE OFFICIELLE DE MARQUE */}
      {showText && (
        <div className="flex flex-col justify-center">
          <div className="flex items-center gap-1.5 leading-none">
            <span
              className={`font-black tracking-[0.2em] uppercase font-sans ${textStyles.text}`}
              style={{ color: textColor }}
            >
              IMOYA
            </span>
            <span
              className="w-1.5 h-1.5 rounded-full inline-block"
              style={{ backgroundColor: accentColor }}
            />
          </div>
          {showSlogan && (
            <span
              className={`font-medium tracking-wide mt-1 leading-none ${textStyles.slogan}`}
              style={{ color: sloganColor }}
            >
              L'immobilier à votre portée.
            </span>
          )}
        </div>
      )}
    </div>
  );
}
