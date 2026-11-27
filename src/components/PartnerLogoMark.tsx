import { useState } from 'react';
import type { ClientPartnerItem } from '../types/site';

export function PartnerLogoMark({ partner }: { partner: ClientPartnerItem }) {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="bg-white border border-[#101820]/10 p-6 sm:p-8 flex flex-col justify-between min-h-[136px] transition-colors hover:border-[#159CC4]/60">
      <div className="flex items-center justify-center flex-1 py-2">
        {partner.logoUrl && !imgError ? (
          <img
            src={partner.logoUrl}
            alt={`${partner.name} logo`}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="max-h-14 max-w-[180px] object-contain"
          />
        ) : (
          <span className="font-display text-lg sm:text-xl font-semibold tracking-tight text-[#101820] text-center">
            {partner.name}
          </span>
        )}
      </div>
      <div className="pt-4 mt-4 border-t border-[#101820]/8 text-center">
        <p className="text-xs text-[#101820]/60">{partner.relationshipType}</p>
      </div>
    </div>
  );
}
