import { useState } from 'react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  loading?: 'eager' | 'lazy';
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackLabel,
  loading = 'lazy',
}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#EDE6DC] via-[#E4DAD0] to-[#D8CBBF] text-[#231F1D]/70 p-6 text-center"
      >
        <svg
          width="40"
          height="40"
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden="true"
          className="mb-3 text-[#B85D3B]/70"
        >
          <path
            d="M17 11h14l-2 5c4 3.5 6 8 6 13.5 0 6.5-4.5 11.5-11 11.5s-11-5-11-11.5c0-5.5 2-10 6-13.5l-2-5z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path d="M16 26h16" stroke="currentColor" strokeWidth="1.25" strokeOpacity="0.45" />
        </svg>
        <span className="font-serif text-base font-medium text-[#231F1D]/80">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
