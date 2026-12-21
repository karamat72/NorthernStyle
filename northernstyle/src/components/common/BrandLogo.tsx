interface BrandLogoProps {
  variant?: 'light' | 'dark';
  showTagline?: boolean;
  compact?: boolean;
}

/**
 * Gold sculpted S ribbon emblem with StyleNest wordmark matching the provided reference image.
 */
export function BrandLogo({ variant = 'light', showTagline = true, compact = false }: BrandLogoProps) {
  const isLight = variant === 'light';

  return (
    <div className="inline-flex items-center gap-2.5 select-none shrink-0">
      <svg
        width={compact ? 38 : 44}
        height={compact ? 38 : 44}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
      >
        <path
          d="M46 16C42 10 34 8 25 10C15 12 11 19 14 26C17 33 27 33 36 36C44 38 47 44 43 50C38 56 26 57 18 52"
          stroke="url(#snGoldMain)"
          strokeWidth="8.5"
          strokeLinecap="round"
        />
        <path
          d="M47 22C42 15 32 13 24 16C18 18 16 22 18 26"
          stroke="url(#snGoldShine)"
          strokeWidth="3.2"
          strokeLinecap="round"
          opacity="0.85"
        />
        <path
          d="M17 45C22 51 32 52 39 48C44 45 45 41 42 37"
          stroke="url(#snGoldShine)"
          strokeWidth="2.8"
          strokeLinecap="round"
          opacity="0.7"
        />
        <defs>
          <linearGradient id="snGoldMain" x1="12" y1="8" x2="48" y2="56" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FBE28A" />
            <stop offset="0.45" stopColor="#E0B84C" />
            <stop offset="1" stopColor="#A67C23" />
          </linearGradient>
          <linearGradient id="snGoldShine" x1="16" y1="12" x2="48" y2="48" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FFF4C7" />
            <stop offset="1" stopColor="#C9992D" />
          </linearGradient>
        </defs>
      </svg>

      <div className="flex flex-col leading-none">
        <span
          className={`font-display font-bold tracking-tight whitespace-nowrap ${
            compact ? 'text-[22px]' : 'text-[26px]'
          } ${isLight ? 'text-white' : 'text-[#0B0B0D]'}`}
        >
          StyleNest
        </span>
        {showTagline && (
          <span
            className={`text-[11px] font-medium tracking-[0.01em] mt-1 whitespace-nowrap ${
              isLight ? 'text-neutral-300' : 'text-neutral-600'
            }`}
          >
            Shop Smart, Live Better
          </span>
        )}
      </div>
    </div>
  );
}
