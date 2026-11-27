export const OFFICIAL_LOGO_PATH = '/assets/aistudio/DESIGN_PROCUREMENT_LOGO__1__001_eb5df9a0.png';

export function OfficialLogo({ size = 'header' }: { size?: 'header' | 'footer' | 'md' }) {
  const dimensions =
    size === 'footer'
      ? { box: 'w-[176px] h-[54px]', imgHeight: 'h-[156px]' }
      : size === 'md'
        ? { box: 'w-[164px] h-[50px]', imgHeight: 'h-[144px]' }
        : { box: 'w-[144px] sm:w-[158px] h-[44px]', imgHeight: 'h-[126px] sm:h-[138px]' };

  return (
    <span className={`relative inline-block overflow-hidden shrink-0 ${dimensions.box}`}>
      <img
        src={OFFICIAL_LOGO_PATH}
        alt="Design Procurement Ltd."
        referrerPolicy="no-referrer"
        className={`absolute left-1/2 top-[47%] -translate-x-1/2 -translate-y-1/2 ${dimensions.imgHeight} w-auto max-w-none pointer-events-none select-none`}
      />
    </span>
  );
}

export function BrandMark({ light = false }: { light?: boolean }) {
  const strokePrimary = light ? '#FFFFFF' : '#159CC4';
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect x="2" y="2" width="5" height="5" fill="#7ECFF2" />
      <path
        d="M7 7H27V27H7V7Z"
        stroke={strokePrimary}
        strokeWidth="3"
      />
    </svg>
  );
}
