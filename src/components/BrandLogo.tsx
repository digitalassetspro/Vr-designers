import { useState } from 'react';

export const VR_LOGO_PNG = '/src/assets/images/vr-designers-logo.png?v=2';

interface BrandLogoProps {
  variant?: 'on-light' | 'on-dark';
  size?: 'header' | 'footer';
  className?: string;
}

export function BrandLogo({
  variant = 'on-dark',
  size = 'header',
  className = '',
}: BrandLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const isDarkSurface = variant === 'on-dark';

  if (imgFailed) {
    return (
      <span
        className={`inline-flex items-center whitespace-nowrap shrink-0 font-display text-lg font-bold tracking-[-0.02em] ${className}`}
        style={{ color: isDarkSurface ? '#FAF7F0' : '#061B3A' }}
      >
        VR <span className="ml-1 text-[#D9A52E]">DESIGNERS</span>
      </span>
    );
  }

  return (
    <img
      src={VR_LOGO_PNG}
      alt="VR Designers — Construction & Interiors"
      loading="eager"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      className={`block w-auto shrink-0 object-contain select-none ${
        size === 'footer'
          ? 'h-12 sm:h-14'
          : 'h-9 sm:h-11 lg:h-12'
      } ${className}`}
    />
  );
}
