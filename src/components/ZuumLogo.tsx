
import React from 'react';

interface ZuumLogoProps {
  variant?: 'dark' | 'light' | 'lime';
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
}

export const ZuumLogo: React.FC<ZuumLogoProps> = ({
  variant = 'dark',
  size = 'md',
  showWordmark = true,
}) => {
  const boxSize =
    size === 'sm'
      ? 'w-8 h-8 rounded-lg'
      : size === 'lg'
      ? 'w-14 h-14 rounded-2xl'
      : 'w-10 h-10 rounded-xl';

  const textSize =
    size === 'sm'
      ? 'text-lg'
      : size === 'lg'
      ? 'text-3xl'
      : 'text-xl';

  const boxBg =
    variant === 'lime'
      ? 'bg-[#B7F500] text-[#080808]'
      : variant === 'light'
      ? 'bg-white text-[#080808]'
      : 'bg-[#080808] text-[#B7F500]';

  const wordColor =
    variant === 'light' ? 'text-white' : 'text-[#080808]';

  return (
    <div className="inline-flex items-center gap-2.5 select-none shrink-0">
      <div
        className={`${boxSize} ${boxBg} flex items-center justify-center shadow-sm shrink-0`}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 32 32"
          fill="none"
          className={
            size === 'sm'
              ? 'w-5 h-5'
              : size === 'lg'
              ? 'w-8 h-8'
              : 'w-6 h-6'
          }
        >
          <path
            d="M7 8.5H23.5L13.2 20.5H25L22.8 23.5H7.5L17.8 11.5H5.8L7 8.5Z"
            fill="currentColor"
          />
          <path
            d="M21 5L26 8.5L23.5 11.5"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {showWordmark && (
        <span
          className={`font-display font-extrabold tracking-tight ${textSize} ${wordColor} whitespace-nowrap`}
        >
          ZUUM
        </span>
      )}
    </div>
  );
};
