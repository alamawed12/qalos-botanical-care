import React from 'react';
import { useStore } from '../../context/StoreContext';

interface BrandLogoProps {
  variant?: 'light' | 'dark' | 'gold';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showSubtitle?: boolean;
  showAmharic?: boolean;
  layout?: 'horizontal' | 'vertical';
  className?: string;
  onClick?: () => void;
}

const renderStylizedBrandName = (name: string) => {
  const idx = name.toUpperCase().indexOf('A');
  if (idx === -1) return name;
  return (
    <>
      {name.slice(0, idx)}
      <svg
        viewBox="0 0 24 22"
        className="inline-block w-[0.72em] h-[0.76em] -mt-[0.1em] mx-[0.02em]"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M 3 20 L 12 2.5 L 21 20"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {name.slice(idx + 1)}
    </>
  );
};

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'gold',
  size = 'md',
  showSubtitle = true,
  showAmharic = false,
  layout = 'horizontal',
  className = '',
  onClick,
}) => {
  const { siteSettings } = useStore();
  const isLight = variant === 'light';
  const isDark = variant === 'dark';

  const emblemColor = isDark ? '#193522' : isLight ? '#FFFFFF' : '#B49A61';
  const textColor = isDark ? 'text-forest-dark' : isLight ? 'text-white' : 'text-cream';
  const subtitleColor = isDark ? 'text-forest/75' : isLight ? 'text-cream/85' : 'text-gold/90';

  const iconSizes = {
    sm: 'w-6 h-7',
    md: 'w-7 h-8',
    lg: 'w-9 h-11',
    xl: 'w-12 h-14',
  };

  const titleSizes = {
    sm: 'text-base tracking-[0.26em]',
    md: 'text-lg sm:text-xl tracking-[0.3em]',
    lg: 'text-2xl sm:text-3xl tracking-[0.35em]',
    xl: 'text-3xl sm:text-4xl tracking-[0.38em]',
  };

  const subtitleSizes = {
    sm: 'text-[8px] tracking-[0.28em]',
    md: 'text-[9px] tracking-[0.32em]',
    lg: 'text-[10px] tracking-[0.36em]',
    xl: 'text-[11px] tracking-[0.4em]',
  };

  const brandLabel = siteSettings?.brandName || 'QALOS';
  const subtitleLabel = siteSettings?.brandSubtitle || 'BOTANICAL CARE';
  const amharicLabel = siteSettings?.brandAmharic || 'ቃ ሎ ስ';
  const customLogo = siteSettings?.customLogoUrl?.trim();

  const Emblem = () =>
    customLogo ? (
      <img
        src={customLogo}
        alt={brandLabel}
        className={`${iconSizes[size]} object-contain transition-transform duration-300 group-hover:scale-105`}
      />
    ) : (
      <svg
        viewBox="0 0 100 130"
        className={`${iconSizes[size]} transition-transform duration-300 group-hover:scale-105`}
        fill="none"
        aria-label={`${brandLabel} emblem`}
      >
        {/* Continuous pointed leaf outline matching official QALOS packaging */}
        <path
          d="M 50 16 C 30 42 25 78 50 92 C 75 78 70 42 50 16 Z"
          stroke={emblemColor}
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Vertical center vein extending above apex and curving left at base */}
        <path
          d="M 50 8 L 50 97 C 50 109 42 114 31 112"
          stroke={emblemColor}
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );

  if (layout === 'horizontal') {
    return (
      <div
        onClick={onClick}
        className={`inline-flex items-center gap-3 select-none cursor-pointer group ${className}`}
      >
        <div className="flex-shrink-0">
          <Emblem />
        </div>

        <div className="flex flex-col text-left">
          {showAmharic && (
            <span className="text-[9px] tracking-[0.2em] font-amharic text-gold/80 mb-0.5">
              {amharicLabel}
            </span>
          )}
          <span
            className={`font-sans font-light uppercase leading-none transition-colors ${titleSizes[size]} ${textColor}`}
          >
            {renderStylizedBrandName(brandLabel)}
          </span>
          {showSubtitle && (
            <span
              className={`font-sans font-medium uppercase mt-1 leading-none ${subtitleSizes[size]} ${subtitleColor}`}
            >
              {subtitleLabel}
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={onClick}
      className={`inline-flex flex-col items-center select-none cursor-pointer group ${className}`}
    >
      {showAmharic && (
        <span className="text-[10px] tracking-[0.2em] font-amharic text-gold/80 mb-1">
          {amharicLabel}
        </span>
      )}
      <Emblem />
      <div className="flex items-center justify-center mt-1.5">
        <span
          className={`font-sans font-light uppercase transition-colors ${titleSizes[size]} ${textColor}`}
        >
          {renderStylizedBrandName(brandLabel)}
        </span>
      </div>
      {showSubtitle && (
        <span
          className={`font-sans font-medium uppercase mt-1 ${subtitleSizes[size]} ${subtitleColor}`}
        >
          {subtitleLabel}
        </span>
      )}
    </div>
  );
};
