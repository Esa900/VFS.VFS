import { useState } from 'react';
import { Globe2 } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackLabel,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-[#E9EEF5] bg-meridian-light text-[#334155] p-6 text-center ${className}`}
      >
        <Globe2 className="w-8 h-8 text-[#1A5684] mb-3" strokeWidth={1.5} />
        {fallbackLabel && (
          <span className="text-sm font-medium tracking-tight text-[#0A1628]">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
