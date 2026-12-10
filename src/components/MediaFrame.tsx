import { useEffect, useRef, useState } from 'react';
import { Camera } from 'lucide-react';

interface MediaFrameProps {
  src: string;
  alt: string;
  fallbackTitle: string;
  className?: string;
  imgClassName?: string;
  objectPosition?: string;
  loading?: 'eager' | 'lazy';
  onLoaded?: () => void;
}

export function MediaFrame({
  src,
  alt,
  fallbackTitle,
  className = '',
  imgClassName = '',
  objectPosition,
  loading = 'lazy',
  onLoaded,
}: MediaFrameProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const onLoadedRef = useRef(onLoaded);
  onLoadedRef.current = onLoaded;
  const [hasError, setHasError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setHasError(false);
    const imgEl = imgRef.current;
    if (imgEl && imgEl.complete && imgEl.naturalWidth > 0) {
      setIsLoaded(true);
      onLoadedRef.current?.();
    } else {
      setIsLoaded(false);
    }
  }, [src]);

  if (hasError || !src) {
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
    <div className={`relative overflow-hidden bg-[#0A0A0D] ${className}`}>
      {!isLoaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 skeleton-shimmer"
        />
      )}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        loading={loading}
        referrerPolicy="no-referrer"
        onLoad={() => {
          setIsLoaded(true);
          onLoadedRef.current?.();
        }}
        onError={() => {
          setHasError(true);
          onLoadedRef.current?.();
        }}
        style={objectPosition ? { objectPosition } : undefined}
        className={`w-full h-full object-cover transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isLoaded ? 'opacity-100' : 'opacity-0'
        } ${imgClassName}`}
      />
    </div>
  );
}
