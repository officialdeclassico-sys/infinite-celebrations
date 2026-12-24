import React, {useId} from 'react';
import type {TemplateArtworkTheme} from '../utils/templates';

interface TemplateArtworkProps {
  theme: TemplateArtworkTheme;
  previewImageUrl?: string;
  customHeadline?: string;
  customRecipient?: string;
  customMessage?: string;
  customPhotoUrl?: string;
  showCustomOverlay?: boolean;
  className?: string;
}

export const TemplateArtwork: React.FC<TemplateArtworkProps> = ({
  theme,
  previewImageUrl,
  customHeadline,
  customRecipient,
  customMessage,
  customPhotoUrl,
  showCustomOverlay = false,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const headlineText = (customHeadline ?? 'Happy Birthday').trim() || 'Happy Birthday';
  const headlineParts = headlineText.split(/\s+/);
  const firstLine = headlineParts.length > 1 ? headlineParts.slice(0, -1).join(' ') : headlineText;
  const secondLine = headlineParts.length > 1 ? headlineParts[headlineParts.length - 1] : '';

  if (previewImageUrl) {
    return (
      <div className={`relative h-full w-full overflow-hidden ${className}`}>
        <img
          src={previewImageUrl}
          alt={headlineText}
          className="h-full w-full object-cover"
        />
        {showCustomOverlay && (customRecipient || customMessage) ? (
          <div className="pointer-events-none absolute inset-x-3 bottom-3 rounded-[12px] bg-[#102342]/75 px-3 py-2 text-center text-white backdrop-blur-sm">
            {customRecipient ? (
              <p className="text-[12px] font-bold tracking-tight">For {customRecipient}</p>
            ) : null}
            {customMessage ? (
              <p className="mt-0.5 line-clamp-2 text-[10.5px] font-medium text-white/90">
                {customMessage}
              </p>
            ) : null}
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div className={`relative h-full w-full overflow-hidden ${className}`}>
      {theme === 'birthday-classic' && (
        <svg
          viewBox="0 0 240 320"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="h-full w-full"
        >
          <defs>
            <radialGradient id={`${uid}-bg`} cx="50%" cy="56%" r="68%">
              <stop offset="0%" stopColor="#6D3816" />
              <stop offset="48%" stopColor="#381A0D" />
              <stop offset="100%" stopColor="#140906" />
            </radialGradient>
            <radialGradient id={`${uid}-glow`} cx="50%" cy="55%" r="50%">
              <stop offset="0%" stopColor="#FFD873" stopOpacity="0.88" />
              <stop offset="50%" stopColor="#F59B23" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#D46B10" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`${uid}-cake`} x1="120" y1="224" x2="120" y2="294" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#72361D" />
              <stop offset="55%" stopColor="#4F2110" />
              <stop offset="100%" stopColor="#341309" />
            </linearGradient>
            <linearGradient id={`${uid}-drip`} x1="120" y1="220" x2="120" y2="262" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#562210" />
              <stop offset="100%" stopColor="#2E0F06" />
            </linearGradient>
            <filter id={`${uid}-neon`} x="-25%" y="-25%" width="150%" height="150%">
              <feGaussianBlur stdDeviation="2.6" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <rect width="240" height="320" fill={`url(#${uid}-bg)`} />

          {/* Warm golden bokeh lights framing top and sides */}
          {[
            [24, 34, 13, 0.28],
            [42, 66, 9, 0.34],
            [18, 128, 15, 0.24],
            [30, 178, 12, 0.3],
            [208, 42, 16, 0.26],
            [220, 96, 11, 0.32],
            [212, 152, 14, 0.28],
            [196, 198, 9, 0.34],
            [68, 22, 7, 0.32],
            [156, 20, 8, 0.28],
            [52, 208, 10, 0.34],
            [182, 212, 10, 0.32],
          ].map(([cx, cy, r, op], i) => (
            <circle key={i} cx={cx} cy={cy} r={r} fill="#FFB647" opacity={op} />
          ))}

          {/* Candle warm ambient glow */}
          <ellipse cx="120" cy="182" rx="95" ry="52" fill={`url(#${uid}-glow)`} />

          {/* Glowing Neon Script "Happy Birthday" + Heart */}
          <g filter={`url(#${uid}-neon)`}>
            <text
              x="120"
              y="76"
              textAnchor="middle"
              fill="#FFEAB0"
              stroke="#FFB84D"
              strokeWidth="0.6"
              fontFamily="'Georgia', 'Times New Roman', serif"
              fontStyle="italic"
              fontWeight="600"
              fontSize="31"
            >
              {firstLine}
            </text>
            {secondLine ? (
              <text
                x="120"
                y="112"
                textAnchor="middle"
                fill="#FFEAB0"
                stroke="#FFB84D"
                strokeWidth="0.6"
                fontFamily="'Georgia', 'Times New Roman', serif"
                fontStyle="italic"
                fontWeight="600"
                fontSize="32"
              >
                {secondLine}
              </text>
            ) : null}
            <path
              d="M126 128C123.6 128 121.6 129.4 120 131.5C118.4 129.4 116.4 128 114 128C110.2 128 107.4 130.9 107.4 134.8C107.4 140.9 116.2 146.5 120 149C123.8 146.5 132.6 140.9 132.6 134.8C132.6 130.9 129.8 128 126 128Z"
              stroke="#FFE39E"
              strokeWidth="2.1"
              fill="none"
            />
          </g>

          {/* Table reflection & Golden platter */}
          <rect x="0" y="286" width="240" height="34" fill="#2A1107" opacity="0.72" />
          <ellipse cx="120" cy="291" rx="94" ry="15" fill="#D48B36" />
          <ellipse cx="120" cy="288" rx="88" ry="12" fill="#F2B35A" />

          {/* Chocolate drip cake */}
          <path d="M52 228C52 216 188 216 188 228V282C188 294 52 294 52 282V228Z" fill={`url(#${uid}-cake)`} />
          <ellipse cx="120" cy="227" rx="68" ry="15" fill="#8A4524" />
          <path
            d="M52 229C58 242 64 252 68 238C72 226 76 262 82 260C88 258 92 232 98 244C104 256 108 264 114 242C120 226 126 262 132 256C138 250 142 230 148 244C154 258 160 256 164 238C170 224 176 250 182 240L188 229C188 219 52 219 52 229Z"
            fill={`url(#${uid}-drip)`}
          />
          {/* Colorful berries & sugar pearls */}
          <circle cx="78" cy="222" r="4.5" fill="#E53935" />
          <circle cx="94" cy="225" r="4" fill="#3B82F6" />
          <circle cx="110" cy="221" r="4.6" fill="#FF6B8B" />
          <circle cx="129" cy="222" r="4.5" fill="#E53935" />
          <circle cx="148" cy="224" r="4.2" fill="#3B82F6" />
          <circle cx="163" cy="221" r="4" fill="#FBBF24" />

          {/* 6 glowing birthday candles */}
          {[74, 92, 110, 128, 146, 164].map((cx, idx) => {
            const topY = idx % 2 === 0 ? 184 : 178;
            const stripeColor = ['#FFE17D', '#FF7AA2', '#7BD0FF', '#FFE17D', '#FF7AA2', '#7BD0FF'][idx];
            return (
              <g key={cx}>
                <rect x={cx - 3.6} y={topY} width="7.2" height={224 - topY} rx="3" fill={stripeColor} />
                <path d={`M${cx - 3} ${topY + 9}L${cx + 3} ${topY + 13}`} stroke="#FFFDF5" strokeWidth="1.6" opacity="0.82" />
                <path d={`M${cx - 3} ${topY + 19}L${cx + 3} ${topY + 23}`} stroke="#FFFDF5" strokeWidth="1.6" opacity="0.82" />
                <ellipse cx={cx} cy={topY - 8} rx="12" ry="13" fill="#FFCB52" opacity="0.34" />
                <path
                  d={`M${cx} ${topY - 19}C${cx + 4.8} ${topY - 11} ${cx + 5} ${topY - 4} ${cx} ${topY - 1.5}C${cx - 5} ${topY - 4} ${cx - 4.8} ${topY - 11} ${cx} ${topY - 19}Z`}
                  fill="#FF981A"
                />
                <path
                  d={`M${cx} ${topY - 13}C${cx + 2.4} ${topY - 8} ${cx + 2.4} ${topY - 4} ${cx} ${topY - 2}C${cx - 2.4} ${topY - 4} ${cx - 2.4} ${topY - 8} ${cx} ${topY - 13}Z`}
                  fill="#FFFBE0"
                />
              </g>
            );
          })}
        </svg>
      )}

      {theme === 'birthday-dreamy' && (
        <svg
          viewBox="0 0 240 320"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="h-full w-full"
        >
          <defs>
            <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="240" y2="320" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FCE1EE" />
              <stop offset="48%" stopColor="#E6EEFD" />
              <stop offset="100%" stopColor="#FCDDE9" />
            </linearGradient>
            <radialGradient id={`${uid}-pinkBalloon`} cx="35%" cy="30%" r="65%">
              <stop offset="0%" stopColor="#FFD0E4" />
              <stop offset="55%" stopColor="#FF6FA9" />
              <stop offset="100%" stopColor="#E03B82" />
            </radialGradient>
            <radialGradient id={`${uid}-blueBalloon`} cx="35%" cy="30%" r="65%">
              <stop offset="0%" stopColor="#CBEAFF" />
              <stop offset="55%" stopColor="#5BB6FF" />
              <stop offset="100%" stopColor="#2684E6" />
            </radialGradient>
            <linearGradient id={`${uid}-portraitBg`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F8DFC9" />
              <stop offset="100%" stopColor="#DFB395" />
            </linearGradient>
            <filter id={`${uid}-polaroidShadow`} x="-15%" y="-15%" width="135%" height="135%">
              <feDropShadow dx="0" dy="7" stdDeviation="6" floodColor="#B593B8" floodOpacity="0.42" />
            </filter>
          </defs>

          <rect width="240" height="320" fill={`url(#${uid}-sky)`} />

          {/* Left & right glossy floating balloons */}
          <ellipse cx="16" cy="48" rx="30" ry="37" fill={`url(#${uid}-pinkBalloon)`} />
          <ellipse cx="14" cy="118" rx="28" ry="34" fill={`url(#${uid}-blueBalloon)`} />
          <ellipse cx="20" cy="194" rx="24" ry="29" fill={`url(#${uid}-blueBalloon)`} opacity="0.88" />
          <ellipse cx="22" cy="264" rx="30" ry="37" fill={`url(#${uid}-pinkBalloon)`} />

          <ellipse cx="226" cy="58" rx="26" ry="33" fill={`url(#${uid}-pinkBalloon)`} />
          <ellipse cx="232" cy="132" rx="24" ry="30" fill={`url(#${uid}-blueBalloon)`} opacity="0.9" />
          <ellipse cx="226" cy="214" rx="30" ry="37" fill={`url(#${uid}-pinkBalloon)`} />
          <ellipse cx="168" cy="24" rx="18" ry="22" fill={`url(#${uid}-pinkBalloon)`} opacity="0.45" />
          <ellipse cx="48" cy="306" rx="22" ry="25" fill={`url(#${uid}-blueBalloon)`} opacity="0.72" />

          {/* Soft pink/navy decorative heart accents */}
          <path d="M196 32C194 32 192.5 33.2 191.8 34.8C191.1 33.2 189.6 32 187.6 32C184.7 32 182.6 34.3 182.6 37.3C182.6 42 189.3 46.3 191.8 48.2C194.3 46.3 201 42 201 37.3C201 34.3 198.9 32 196 32Z" fill="#EC6EA2" opacity="0.7" />
          <path d="M214 68C212.5 68 211.3 69 210.8 70.3C210.3 69 209.1 68 207.6 68C205.3 68 203.7 69.8 203.7 72.1C203.7 75.8 208.9 79.2 210.8 80.7C212.7 79.2 217.9 75.8 217.9 72.1C217.9 69.8 216.3 68 214 68Z" stroke="#DB538C" strokeWidth="1.4" fill="none" />
          <path d="M142 290C140 290 138.6 291.2 138 292.7C137.4 291.2 136 290 134 290C131.3 290 129.3 292.2 129.3 295C129.3 299.4 135.7 303.4 138 305.2C140.3 303.4 146.7 299.4 146.7 295C146.7 292.2 144.7 290 142 290Z" fill="#C68AA8" opacity="0.65" />

          {/* Deep navy script "Happy Birthday" + Heart */}
          <text
            x="124"
            y="46"
            textAnchor="middle"
            fill="#1D3678"
            fontFamily="'Georgia', 'Times New Roman', serif"
            fontStyle="italic"
            fontWeight="700"
            fontSize="27"
          >
            {firstLine}
          </text>
          {secondLine ? (
            <text
              x="124"
              y="78"
              textAnchor="middle"
              fill="#1D3678"
              fontFamily="'Georgia', 'Times New Roman', serif"
              fontStyle="italic"
              fontWeight="700"
              fontSize="28"
            >
              {secondLine}
            </text>
          ) : null}
          <path
            d="M128 92C125.9 92 124.2 93.3 123 95C121.8 93.3 120.1 92 118 92C114.8 92 112.4 94.5 112.4 97.8C112.4 103 119.8 107.8 123 110C126.2 107.8 133.6 103 133.6 97.8C133.6 94.5 131.2 92 128 92Z"
            stroke="#1D3678"
            strokeWidth="2.1"
            fill="none"
          />

          {/* Tilted White Polaroid Photo Frame */}
          <g transform="translate(46 116) rotate(-4)" filter={`url(#${uid}-polaroidShadow)`}>
            <rect x="0" y="0" width="146" height="162" rx="6" fill="#FFFFFF" />
            <rect x="11" y="12" width="124" height="122" rx="2" fill={`url(#${uid}-portraitBg)`} />
            {!customPhotoUrl ? (
              <g>
                {/* Warm sunlit celebratory portrait inside Polaroid */}
                <circle cx="104" cy="36" r="22" fill="#FFF2DC" opacity="0.55" />
                {/* Dark flowing hair */}
                <path d="M40 76C40 44 62 28 76 28C92 28 110 46 110 78L108 116H38L40 76Z" fill="#2A1915" />
                {/* Cozy pink sweater shoulders */}
                <path d="M22 134C24 106 44 94 74 94C104 94 124 106 126 134H22Z" fill="#F2B4C2" />
                {/* Smiling face */}
                <ellipse cx="75" cy="64" rx="21" ry="25" fill="#F5C9AA" />
                {/* Happy closed-eye smile */}
                <path d="M62 60Q66 57 70 60" stroke="#47281F" strokeWidth="2.1" strokeLinecap="round" fill="none" />
                <path d="M80 60Q84 57 88 60" stroke="#47281F" strokeWidth="2.1" strokeLinecap="round" fill="none" />
                <path d="M66 72Q75 81 84 72" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" fill="none" />
                {/* Hands resting on cheeks */}
                <ellipse cx="54" cy="81" rx="8" ry="12" transform="rotate(-18 54 81)" fill="#F3C1A0" />
                <ellipse cx="96" cy="81" rx="8" ry="12" transform="rotate(18 96 81)" fill="#F3C1A0" />
              </g>
            ) : null}
          </g>
        </svg>
      )}

      {theme === 'birthday-magical' && (
        <svg
          viewBox="0 0 240 320"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="h-full w-full"
        >
          <defs>
            <linearGradient id={`${uid}-twilight`} x1="120" y1="0" x2="120" y2="320" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0A316B" />
              <stop offset="46%" stopColor="#2E5493" />
              <stop offset="72%" stopColor="#B86B5E" />
              <stop offset="100%" stopColor="#FFAE36" />
            </linearGradient>
            <radialGradient id={`${uid}-sun`} cx="50%" cy="88%" r="55%">
              <stop offset="0%" stopColor="#FFF0A8" stopOpacity="0.95" />
              <stop offset="48%" stopColor="#FF9F33" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#FF6B2B" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`${uid}-lantern`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFB042" />
              <stop offset="55%" stopColor="#FF7A22" />
              <stop offset="100%" stopColor="#FFF1A8" />
            </linearGradient>
          </defs>

          <rect width="240" height="320" fill={`url(#${uid}-twilight)`} />
          <circle cx="120" cy="285" r="120" fill={`url(#${uid}-sun)`} />

          {/* Sparkling night stars */}
          <circle cx="38" cy="30" r="1.4" fill="#FFFFFF" opacity="0.7" />
          <circle cx="88" cy="18" r="1.6" fill="#FFFFFF" opacity="0.8" />
          <circle cx="182" cy="28" r="1.5" fill="#FFFFFF" opacity="0.75" />
          <circle cx="210" cy="72" r="1.3" fill="#FFF3BD" opacity="0.7" />

          {/* Floating paper sky lanterns */}
          {[
            {x: 28, y: 42, scale: 1.05},
            {x: 204, y: 152, scale: 0.72},
            {x: 22, y: 162, scale: 0.65},
            {x: 154, y: 168, scale: 0.42},
            {x: 68, y: 184, scale: 0.36},
            {x: 190, y: 204, scale: 0.35},
            {x: 44, y: 222, scale: 0.42},
            {x: 122, y: 214, scale: 0.3},
          ].map((l, idx) => (
            <g key={idx} transform={`translate(${l.x} ${l.y}) scale(${l.scale})`}>
              <ellipse cx="0" cy="0" rx="20" ry="26" fill="#FFAA38" opacity="0.26" />
              <path
                d="M-12 -14C-12 -20 12 -20 12 -14L9 13C9 16 -9 16 -9 13Z"
                fill={`url(#${uid}-lantern)`}
              />
              <ellipse cx="0" cy="12" rx="6" ry="3" fill="#FFF8D2" />
            </g>
          ))}

          {/* Glowing white script "Happy Birthday" + Heart */}
          <text
            x="120"
            y="84"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="'Georgia', 'Times New Roman', serif"
            fontStyle="italic"
            fontWeight="600"
            fontSize="30"
          >
            {firstLine}
          </text>
          {secondLine ? (
            <text
              x="120"
              y="118"
              textAnchor="middle"
              fill="#FFFFFF"
              fontFamily="'Georgia', 'Times New Roman', serif"
              fontStyle="italic"
              fontWeight="600"
              fontSize="31"
            >
              {secondLine}
            </text>
          ) : null}
          <path
            d="M126 134C123.6 134 121.6 135.4 120 137.5C118.4 135.4 116.4 134 114 134C110.2 134 107.4 136.9 107.4 140.8C107.4 146.9 116.2 152.5 120 155C123.8 152.5 132.6 146.9 132.6 140.8C132.6 136.9 129.8 134 126 134Z"
            stroke="#FFFFFF"
            strokeWidth="2.1"
            fill="none"
          />

          {/* Heart balloon bouquet held by silhouettes */}
          <g stroke="#2B1418" strokeWidth="1.2">
            <line x1="168" y1="242" x2="154" y2="196" />
            <line x1="168" y1="242" x2="168" y2="188" />
            <line x1="168" y1="242" x2="182" y2="196" />
          </g>
          {[
            [154, 192],
            [168, 184],
            [182, 192],
          ].map(([bx, by], i) => (
            <path
              key={i}
              d={`M${bx + 5} ${by - 7}C${bx + 3} ${by - 7} ${bx + 1} ${by - 5.8} ${bx} ${by - 4}C${bx - 1} ${by - 5.8} ${bx - 3} ${by - 7} ${bx - 5} ${by - 7}C${bx - 8.5} ${by - 7} ${bx - 11} ${by - 4.4} ${bx - 11} ${by - 1}C${bx - 11} ${by + 4.4} ${bx - 3} ${by + 9.4} ${bx} ${by + 11.4}C${bx + 3} ${by + 9.4} ${bx + 11} ${by + 4.4} ${bx + 11} ${by - 1}C${bx + 11} ${by - 4.4} ${bx + 8.5} ${by - 7} ${bx + 5} ${by - 7}Z`}
              fill="#2B1115"
            />
          ))}

          {/* Silhouetted mother & child watching sunset lanterns */}
          <g fill="#190E14">
            <circle cx="106" cy="214" r="11" />
            <path d="M90 258C91 236 96 227 106 227C116 227 121 236 122 258L124 320H88L90 258Z" />
            <circle cx="152" cy="228" r="9.5" />
            <path d="M139 266C140 248 144 239 152 239C160 239 164 248 165 266L166 320H138L139 266Z" />
            {/* Holding hands */}
            <path d="M119 252Q129 266 140 258" stroke="#190E14" strokeWidth="5.5" strokeLinecap="round" fill="none" />
          </g>
        </svg>
      )}

      {(theme === 'birthday-sweet' || theme === 'generic-celebration') && (
        <svg
          viewBox="0 0 240 320"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="h-full w-full"
        >
          <defs>
            <linearGradient id={`${uid}-sky`} x1="120" y1="0" x2="120" y2="320" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#DCEBFF" />
              <stop offset="56%" stopColor="#F0F7FF" />
              <stop offset="100%" stopColor="#CFE3FC" />
            </linearGradient>
            <radialGradient id={`${uid}-blueBalloon`} cx="35%" cy="30%" r="65%">
              <stop offset="0%" stopColor="#D6F0FF" />
              <stop offset="55%" stopColor="#65B8FF" />
              <stop offset="100%" stopColor="#2683E6" />
            </radialGradient>
            <radialGradient id={`${uid}-silverBalloon`} cx="35%" cy="30%" r="65%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="60%" stopColor="#D6E6F9" />
              <stop offset="100%" stopColor="#9ABCE5" />
            </radialGradient>
            <linearGradient id={`${uid}-cakeIcing`} x1="120" y1="226" x2="120" y2="292" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#8FD4FF" />
              <stop offset="100%" stopColor="#46A1F5" />
            </linearGradient>
          </defs>

          <rect width="240" height="320" fill={`url(#${uid}-sky)`} />

          {/* Pastel blue & pearl balloons framing sides */}
          <ellipse cx="14" cy="52" rx="30" ry="37" fill={`url(#${uid}-blueBalloon)`} />
          <ellipse cx="44" cy="34" rx="22" ry="27" fill={`url(#${uid}-silverBalloon)`} opacity="0.88" />
          <ellipse cx="20" cy="128" rx="32" ry="39" fill={`url(#${uid}-blueBalloon)`} />
          <ellipse cx="44" cy="186" rx="20" ry="24" fill={`url(#${uid}-silverBalloon)`} opacity="0.82" />
          <ellipse cx="16" cy="242" rx="26" ry="32" fill={`url(#${uid}-blueBalloon)`} />

          <ellipse cx="226" cy="54" rx="24" ry="30" fill={`url(#${uid}-silverBalloon)`} opacity="0.85" />
          <ellipse cx="224" cy="126" rx="28" ry="34" fill={`url(#${uid}-blueBalloon)`} />
          <ellipse cx="204" cy="186" rx="22" ry="27" fill={`url(#${uid}-silverBalloon)`} opacity="0.88" />
          <ellipse cx="230" cy="236" rx="28" ry="34" fill={`url(#${uid}-blueBalloon)`} />

          {/* Soft blue heart outlines */}
          {[
            [188, 72, 0.55],
            [204, 100, 0.5],
            [168, 122, 0.45],
            [56, 152, 0.45],
          ].map(([hx, hy, op], i) => (
            <path
              key={i}
              d={`M${hx + 4} ${hy - 4}C${hx + 2.5} ${hy - 4} ${hx + 1} ${hy - 3} ${hx} ${hy - 1.8}C${hx - 1} ${hy - 3} ${hx - 2.5} ${hy - 4} ${hx - 4} ${hy - 4}C${hx - 6.6} ${hy - 4} ${hx - 8.5} ${hy - 2} ${hx - 8.5} ${hy + 0.6}C${hx - 8.5} ${hy + 4.8} ${hx - 2.4} ${hy + 8.5} ${hx} ${hy + 10}C${hx + 2.4} ${hy + 8.5} ${hx + 8.5} ${hy + 4.8} ${hx + 8.5} ${hy + 0.6}C${hx + 8.5} ${hy - 2} ${hx + 6.6} ${hy - 4} ${hx + 4} ${hy - 4}Z`}
              stroke="#64A7E8"
              strokeWidth="1.5"
              fill="none"
              opacity={op}
            />
          ))}

          {/* Navy script "Happy Birthday" */}
          <text
            x="120"
            y="62"
            textAnchor="middle"
            fill="#1D3678"
            fontFamily="'Georgia', 'Times New Roman', serif"
            fontStyle="italic"
            fontWeight="700"
            fontSize="28"
          >
            {firstLine}
          </text>
          {secondLine ? (
            <text
              x="120"
              y="98"
              textAnchor="middle"
              fill="#1D3678"
              fontFamily="'Georgia', 'Times New Roman', serif"
              fontStyle="italic"
              fontWeight="700"
              fontSize="29"
            >
              {secondLine}
            </text>
          ) : null}

          {/* Blueberries & pedestal plate */}
          <ellipse cx="120" cy="296" rx="86" ry="13" fill="#B5D3F4" opacity="0.72" />
          <ellipse cx="120" cy="292" rx="76" ry="10" fill="#FFFFFF" />

          {/* Frosted white & blue drip cake */}
          <path d="M56 226C56 214 184 214 184 226V282C184 294 56 294 56 282V226Z" fill={`url(#${uid}-cakeIcing)`} />
          <path
            d="M56 226C56 214 184 214 184 226V250C178 264 170 250 164 256C158 264 150 248 144 260C138 270 130 250 122 260C114 270 106 250 98 258C90 266 82 248 74 256C66 264 60 250 56 248Z"
            fill="#FFFFFF"
          />
          <ellipse cx="120" cy="224" rx="64" ry="13" fill="#FFFDF9" />

          {/* Whipped cream dollops & blueberries */}
          {[74, 96, 120, 144, 166].map((cx, i) => (
            <g key={cx}>
              <circle cx={cx} cy={222} r="8" fill="#FFFFFF" stroke="#E5F1FC" strokeWidth="1" />
              {i !== 2 ? <circle cx={cx + 8} cy={218} r="4.5" fill="#23488F" /> : null}
            </g>
          ))}
          <circle cx="52" cy="293" r="5" fill="#23488F" />
          <circle cx="64" cy="296" r="4" fill="#3B6AC2" />
          <circle cx="178" cy="296" r="4.5" fill="#23488F" />
          <circle cx="188" cy="292" r="5" fill="#3B6AC2" />

          {/* Central striped blue lit candle */}
          <rect x="115" y="168" width="10" height="54" rx="4" fill="#4BA8FA" />
          <path d="M115.5 178L124.5 184M115.5 190L124.5 196M115.5 202L124.5 208" stroke="#FFFFFF" strokeWidth="2.4" />
          <ellipse cx="120" cy="154" rx="15" ry="17" fill="#FFE484" opacity="0.45" />
          <path
            d="M120 142C125.5 151 125.5 159 120 162C114.5 159 114.5 151 120 142Z"
            fill="#FFA726"
          />
          <path
            d="M120 149C122.6 154 122.6 159 120 161C117.4 159 117.4 154 120 149Z"
            fill="#FFFAD1"
          />
        </svg>
      )}

      {/* Custom Uploaded Photo Overlay (inside Polaroid for dreamy theme, framed badge for others) */}
      {customPhotoUrl ? (
        theme === 'birthday-dreamy' ? (
          <div
            className="pointer-events-none absolute overflow-hidden rounded-[2px] shadow-sm"
            style={{
              left: '23.5%',
              top: '39.6%',
              width: '52%',
              height: '38%',
              transform: 'rotate(-4deg)',
            }}
          >
            <img
              src={customPhotoUrl}
              alt={customRecipient ? `${customRecipient} memory` : 'Custom celebration photo'}
              className="h-full w-full object-cover"
            />
          </div>
        ) : (
          <div className="pointer-events-none absolute left-1/2 top-[53%] h-[27%] w-[36%] -translate-x-1/2 -translate-y-1/2 -rotate-3 rounded-[6px] bg-white p-1 shadow-lg">
            <img
              src={customPhotoUrl}
              alt={customRecipient ? `${customRecipient} memory` : 'Custom celebration photo'}
              className="h-full w-full rounded-[3px] object-cover"
            />
          </div>
        )
      ) : null}

      {/* Live Customization Banner shown during Preview & Personalization */}
      {showCustomOverlay && (customRecipient || customMessage) ? (
        <div className="pointer-events-none absolute inset-x-2.5 bottom-2.5 rounded-[12px] bg-[#102342]/78 px-3 py-2 text-center text-white backdrop-blur-sm">
          {customRecipient ? (
            <p className="text-[12px] font-bold tracking-normal text-[#8FD4FF]">
              For&nbsp;{customRecipient}
            </p>
          ) : null}
          {customMessage ? (
            <p className="mt-0.5 line-clamp-2 text-[10.5px] leading-snug text-white/95">
              {customMessage}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};
