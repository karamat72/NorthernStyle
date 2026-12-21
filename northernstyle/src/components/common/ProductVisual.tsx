import { useState } from 'react';
import type { ProductVisualKind } from '../../types/store';

interface ProductVisualProps {
  src?: string;
  alt: string;
  visualKind?: ProductVisualKind;
  visualAccent?: string;
  visualLabel?: string;
  className?: string;
}

/**
 * Resilient studio product renderer:
 * Renders high-resolution photography when available, falling back seamlessly to
 * custom-crafted studio product illustrations so zero broken image frames ever appear.
 */
export function ProductVisual({
  src,
  alt,
  visualKind = 'photo',
  visualAccent = '#2B2E35',
  visualLabel,
  className = '',
}: ProductVisualProps) {
  const [imgError, setImgError] = useState(false);

  if (src && !imgError) {
    return (
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  return (
    <div
      className={`relative w-full h-full flex flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#F5F5F7] via-[#ECECEE] to-[#E2E2E6] ${className}`}
      role="img"
      aria-label={alt}
    >
      {/* Subtle studio spotlight */}
      <div
        className="absolute inset-0 opacity-45 pointer-events-none"
        style={{
          background: `radial-gradient(circle at 50% 38%, rgba(255,255,255,0.9) 0%, transparent 65%)`,
        }}
      />

      {/* Floor reflection shadow */}
      <div className="absolute bottom-5 w-32 h-3 rounded-full bg-black/10 blur-md" />

      <div className="relative z-10 w-[62%] max-w-[168px] aspect-square flex items-center justify-center">
        {visualKind === 'watch' && (
          <svg viewBox="0 0 180 180" className="w-full h-full drop-shadow-xl">
            <rect x="70" y="6" width="40" height="44" rx="5" fill="#1E1F24" />
            <rect x="74" y="6" width="32" height="44" fill="#2A2B31" />
            <rect x="70" y="130" width="40" height="44" rx="5" fill="#1E1F24" />
            <rect x="74" y="130" width="32" height="44" fill="#2A2B31" />
            <rect x="134" y="83" width="10" height="14" rx="2" fill="#D4AF37" />
            <rect x="130" y="56" width="7" height="10" rx="2" fill="#B89028" transform="rotate(25 130 56)" />
            <rect x="130" y="114" width="7" height="10" rx="2" fill="#B89028" transform="rotate(-25 130 114)" />
            <circle cx="90" cy="90" r="48" fill="url(#watchBezel)" stroke="#D4AF37" strokeWidth="4" />
            <circle cx="90" cy="90" r="41" fill="#101114" />
            <circle cx="90" cy="90" r="37" fill="none" stroke="#D4AF37" strokeWidth="0.8" strokeDasharray="2 7.7" />
            <circle cx="72" cy="90" r="9" fill="#181A1F" stroke="#3D3422" strokeWidth="1" />
            <circle cx="108" cy="90" r="9" fill="#181A1F" stroke="#3D3422" strokeWidth="1" />
            <circle cx="90" cy="109" r="9" fill="#181A1F" stroke="#3D3422" strokeWidth="1" />
            <line x1="90" y1="90" x2="90" y2="62" stroke="#F0C969" strokeWidth="3.2" strokeLinecap="round" />
            <line x1="90" y1="90" x2="112" y2="78" stroke="#F5F2EA" strokeWidth="2.4" strokeLinecap="round" />
            <line x1="90" y1="90" x2="73" y2="108" stroke="#D4AF37" strokeWidth="1.2" strokeLinecap="round" />
            <circle cx="90" cy="90" r="4" fill="#D4AF37" />
            <defs>
              <linearGradient id="watchBezel" x1="42" y1="42" x2="138" y2="138">
                <stop stopColor="#3B3D44" />
                <stop offset="1" stopColor="#141519" />
              </linearGradient>
            </defs>
          </svg>
        )}

        {visualKind === 'sunglasses' && (
          <svg viewBox="0 0 220 120" className="w-full h-full drop-shadow-lg">
            <path d="M12 40 L208 40" stroke="#D4AF37" strokeWidth="4" strokeLinecap="round" />
            <path
              d="M22 36 C26 28 76 28 88 38 C94 42 94 74 78 82 C60 90 34 86 24 72 Z"
              fill="#1E1F23"
              stroke="#D4AF37"
              strokeWidth="2.5"
            />
            <path
              d="M198 36 C194 28 144 28 132 38 C126 42 126 74 142 82 C160 90 186 86 196 72 Z"
              fill="#1E1F23"
              stroke="#D4AF37"
              strokeWidth="2.5"
            />
            <path d="M29 44 C34 39 74 39 83 45 C87 52 84 71 74 76 C58 83 38 80 30 68 Z" fill="url(#lensGrad)" />
            <path d="M191 44 C186 39 146 39 137 45 C133 52 136 71 146 76 C162 83 182 80 190 68 Z" fill="url(#lensGrad)" />
            <path d="M90 48 Q110 38 130 48" fill="none" stroke="#D4AF37" strokeWidth="4" />
            <path d="M36 48 L52 72" stroke="rgba(255,255,255,0.28)" strokeWidth="4" strokeLinecap="round" />
            <path d="M148 48 L164 72" stroke="rgba(255,255,255,0.28)" strokeWidth="4" strokeLinecap="round" />
            <defs>
              <linearGradient id="lensGrad" x1="0" y1="0" x2="0" y2="1">
                <stop stopColor="#3B3D42" />
                <stop offset="1" stopColor="#0E0F12" />
              </linearGradient>
            </defs>
          </svg>
        )}

        {visualKind === 'perfume' && (
          <svg viewBox="0 0 180 190" className="w-full h-full drop-shadow-xl">
            <rect x="68" y="20" width="44" height="32" rx="4" fill="#15161A" stroke="#D4AF37" strokeWidth="1.5" />
            <rect x="78" y="52" width="24" height="10" fill="#D4AF37" />
            <rect x="38" y="62" width="104" height="108" rx="14" fill="url(#flacon)" stroke="#2F3B4D" strokeWidth="2" />
            <rect x="44" y="68" width="12" height="96" rx="5" fill="rgba(255,255,255,0.12)" />
            <rect x="58" y="88" width="64" height="52" rx="4" fill="#0B0B0D" stroke="#D4AF37" strokeWidth="1.4" />
            <text x="90" y="108" textAnchor="middle" fill="#F0C969" fontSize="9.5" fontWeight="700" letterSpacing="1.6">
              OUD NOIR
            </text>
            <text x="90" y="122" textAnchor="middle" fill="#D4D4D8" fontSize="6.5" letterSpacing="1.4">
              EXTRAIT DE PARFUM
            </text>
            <text x="90" y="133" textAnchor="middle" fill="#9CA3AF" fontSize="5.8" letterSpacing="1.2">
              100 ML
            </text>
            <defs>
              <linearGradient id="flacon" x1="38" y1="62" x2="142" y2="170">
                <stop stopColor="#1B283A" />
                <stop offset="0.5" stopColor="#0E141D" />
                <stop offset="1" stopColor="#07090D" />
              </linearGradient>
            </defs>
          </svg>
        )}

        {visualKind === 'backpack' && (
          <svg viewBox="0 0 180 190" className="w-full h-full drop-shadow-xl">
            <path d="M68 38 C68 18 112 18 112 38" fill="none" stroke="#18191D" strokeWidth="8" strokeLinecap="round" />
            <rect x="42" y="38" width="96" height="128" rx="22" fill="#1B1C20" />
            <path d="M42 74 Q90 62 138 74 L138 144 Q138 166 116 166 L64 166 Q42 166 42 144 Z" fill="#232429" />
            <rect x="54" y="104" width="72" height="50" rx="10" fill="#17181C" stroke="#2D2F36" strokeWidth="1.5" />
            <line x1="60" y1="112" x2="120" y2="112" stroke="#D4AF37" strokeWidth="2.4" strokeLinecap="round" />
            <line x1="62" y1="78" x2="118" y2="78" stroke="#D4AF37" strokeWidth="2" strokeLinecap="round" />
            <rect x="81" y="54" width="18" height="10" rx="2" fill="#D4AF37" />
            <text x="90" y="61" textAnchor="middle" fill="#0B0B0D" fontSize="6" fontWeight="800">NS</text>
          </svg>
        )}

        {visualKind === 'hoodie' && (
          <svg viewBox="0 0 190 190" className="w-full h-full drop-shadow-lg">
            <path
              d="M66 42 Q95 16 124 42 L158 68 L148 116 L130 112 L130 158 L60 158 L60 112 L42 116 L32 68 Z"
              fill={visualAccent}
              stroke="rgba(0,0,0,0.12)"
              strokeWidth="2"
            />
            <path d="M74 42 Q95 62 116 42" fill="none" stroke="rgba(0,0,0,0.18)" strokeWidth="4" />
            <line x1="87" y1="54" x2="87" y2="86" stroke="#2E2924" strokeWidth="2" strokeLinecap="round" />
            <line x1="103" y1="54" x2="103" y2="86" stroke="#2E2924" strokeWidth="2" strokeLinecap="round" />
            <path d="M68 116 L122 116 L128 144 L62 144 Z" fill="rgba(0,0,0,0.06)" />
            <rect x="60" y="152" width="70" height="8" rx="2" fill="rgba(0,0,0,0.08)" />
          </svg>
        )}

        {visualKind === 'shirt' && (
          <svg viewBox="0 0 190 180" className="w-full h-full drop-shadow-lg">
            <path
              d="M68 30 L122 30 L158 56 L142 86 L126 76 L126 154 L64 154 L64 76 L48 86 L32 56 Z"
              fill={visualAccent}
            />
            <path d="M74 30 Q95 48 116 30" fill="#EAEAEF" />
            <path d="M74 30 Q95 48 116 30" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="3" />
            <line x1="64" y1="146" x2="126" y2="146" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" strokeDasharray="3 3" />
          </svg>
        )}

        {visualKind === 'jeans' && (
          <svg viewBox="0 0 180 190" className="w-full h-full drop-shadow-lg">
            <path
              d="M54 24 L126 24 L132 164 L98 164 L90 74 L82 164 L48 164 Z"
              fill={visualAccent}
            />
            <rect x="54" y="24" width="72" height="14" rx="2" fill="#1A2636" />
            <circle cx="90" cy="31" r="2.6" fill="#D4AF37" />
            <line x1="90" y1="38" x2="90" y2="68" stroke="rgba(255,255,255,0.18)" strokeWidth="1.6" />
            <path d="M56 50 Q69 52 74 38" fill="none" stroke="#C89B54" strokeWidth="1.6" />
            <path d="M124 50 Q111 52 106 38" fill="none" stroke="#C89B54" strokeWidth="1.6" />
          </svg>
        )}

        {visualKind === 'kids' && (
          <svg viewBox="0 0 190 190" className="w-full h-full drop-shadow-lg">
            <path
              d="M68 38 Q95 16 122 38 L154 62 L144 102 L128 98 L128 144 L62 144 L62 98 L46 102 L36 62 Z"
              fill={visualAccent}
            />
            <circle cx="95" cy="88" r="18" fill="#5D4632" />
            <circle cx="81" cy="73" r="7" fill="#5D4632" />
            <circle cx="109" cy="73" r="7" fill="#5D4632" />
            <circle cx="95" cy="91" r="8" fill="#C9A885" />
            <circle cx="89" cy="85" r="2" fill="#1A1715" />
            <circle cx="101" cy="85" r="2" fill="#1A1715" />
            <circle cx="95" cy="90" r="2.2" fill="#1A1715" />
          </svg>
        )}

        {visualKind === 'home' && (
          <svg viewBox="0 0 180 190" className="w-full h-full drop-shadow-lg">
            <line x1="90" y1="88" x2="62" y2="20" stroke="#2D2823" strokeWidth="3.2" strokeLinecap="round" />
            <line x1="90" y1="88" x2="78" y2="16" stroke="#423B34" strokeWidth="3" strokeLinecap="round" />
            <line x1="90" y1="88" x2="102" y2="18" stroke="#2D2823" strokeWidth="3.2" strokeLinecap="round" />
            <line x1="90" y1="88" x2="118" y2="26" stroke="#534B42" strokeWidth="2.8" strokeLinecap="round" />
            <rect x="76" y="72" width="28" height="16" rx="3" fill="#D4AF37" />
            <path
              d="M66 88 L114 88 L128 158 Q128 168 118 168 L62 168 Q52 168 52 158 Z"
              fill={visualAccent}
            />
            <rect x="64" y="116" width="52" height="32" rx="2" fill="#17181B" stroke="#D4AF37" strokeWidth="1" />
            <text x="90" y="135" textAnchor="middle" fill="#F0C969" fontSize="6.8" letterSpacing="1.6">
              CEDAR
            </text>
          </svg>
        )}

        {visualKind === 'photo' && (
          <div className="flex flex-col items-center justify-center text-center gap-2 text-neutral-500">
            <div className="w-12 h-12 rounded-xl bg-neutral-200 flex items-center justify-center font-display font-bold text-neutral-700">
              NS
            </div>
            <span className="text-xs font-medium">{alt}</span>
          </div>
        )}
      </div>

      {visualLabel && (
        <span className="relative z-10 mt-1 text-[11px] font-medium tracking-[0.08em] uppercase text-neutral-500">
          {visualLabel}
        </span>
      )}
    </div>
  );
}
