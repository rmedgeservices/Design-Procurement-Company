import { useEffect, useState } from 'react';
import { Building2 } from 'lucide-react';
import { resolveMediaUrl } from '../lib/mediaAssets';

interface ArchitecturalMediaProps {
  src?: string | null;
  alt: string;
  label?: string;
  sublabel?: string;
  className?: string;
  imgClassName?: string;
  aspectClassName?: string;
  loading?: 'lazy' | 'eager';
}

export function ArchitecturalMedia({
  src,
  alt,
  label,
  sublabel,
  className = '',
  imgClassName = 'w-full h-full object-cover',
  aspectClassName = 'aspect-[4/3]',
  loading = 'lazy',
}: ArchitecturalMediaProps) {
  const resolvedSrc = resolveMediaUrl(src);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [resolvedSrc]);

  if (!resolvedSrc || hasError) {
    return (
      <div
        className={`relative overflow-hidden bg-[#101820] text-white flex flex-col justify-between p-6 ${aspectClassName} ${className}`}
        role="img"
        aria-label={alt}
      >
        {/* Subtle architectural drafting grid */}
        <svg
          className="absolute inset-0 w-full h-full opacity-15 pointer-events-none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <pattern id="arch-grid" width="32" height="32" patternUnits="userSpaceOnUse">
              <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#B9C1C7" strokeWidth="0.6" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#arch-grid)" />
          <line x1="0" y1="100%" x2="100%" y2="0" stroke="#159CC4" strokeWidth="0.75" strokeDasharray="4 4" />
        </svg>

        <div className="relative z-10 flex items-center justify-between text-xs text-[#B9C1C7]">
          <span className="font-mono-tabular tracking-wide">Design Procurement Ltd.</span>
          <Building2 className="w-4 h-4 text-[#159CC4]" strokeWidth={1.5} />
        </div>

        <div className="relative z-10">
          {label && <p className="font-display text-lg font-semibold text-white">{label}</p>}
          <p className="text-xs text-[#B9C1C7] mt-1">
            {sublabel || 'Project photography can be uploaded via the Admin Dashboard.'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#E6E8E5] ${aspectClassName} ${className}`}>
      <img
        src={resolvedSrc}
        alt={alt}
        loading={loading}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className={imgClassName}
      />
    </div>
  );
}
