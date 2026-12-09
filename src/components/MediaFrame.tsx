import { useState } from 'react';
import { Camera } from 'lucide-react';

interface MediaFrameProps {
  src: string;
  alt: string;
  fallbackTitle: string;
  className?: string;
  imgClassName?: string;
  objectPosition?: string;
  loading?: 'eager' | 'lazy';
}

export function MediaFrame({
  src,
  alt,
  fallbackTitle,
  className = '',
  imgClassName = '',
  objectPosition,
  loading = 'lazy',
}: MediaFrameProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center bg-gradient-to-br from-[#16161B] via-[#101014] to-[#0A0A0D] text-center p-6 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Camera className="w-7 h-7 text-[#D8B26E]/60 mb-3" strokeWidth={1.5} aria-hidden="true" />
        <p className="font-serif text-xl text-[#F5F4F0]/90 tracking-tight">{fallbackTitle}</p>
        <p className="text-xs text-[#9C9A93] mt-1">Deer Stories · Kerala</p>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#111115] ${className}`}>
      <img
        src={src}
        alt={alt}
        loading={loading}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        style={objectPosition ? { objectPosition } : undefined}
        className={`w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${imgClassName}`}
      />
    </div>
  );
}
