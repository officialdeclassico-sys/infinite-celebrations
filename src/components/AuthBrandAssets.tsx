import React from 'react';

export const InfiniteCelebrationsHeartLogo: React.FC<{className?: string}> = ({
  className = '',
}) => (
  <svg
    viewBox="0 0 64 56"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={className}
  >
    <defs>
      <linearGradient id="icLogoHeartGrad" x1="8" y1="6" x2="56" y2="50" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#3BB3FF" />
        <stop offset="55%" stopColor="#128DF0" />
        <stop offset="100%" stopColor="#0A70D4" />
      </linearGradient>
    </defs>
    {/* Heart outline matching the reference logo */}
    <path
      d="M32 47.5C30.8 47.5 11.5 34.8 11.5 21.4C11.5 14.3 16.9 9.5 23 9.5C27 9.5 30.3 11.8 32 15.1C33.7 11.8 37 9.5 41 9.5C47.1 9.5 52.5 14.3 52.5 21.4C52.5 34.8 33.2 47.5 32 47.5Z"
      stroke="url(#icLogoHeartGrad)"
      strokeWidth="3.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Subtle secondary inner sweep */}
    <path
      d="M17.2 21.2C17.2 17.5 19.8 14.8 23.2 14.8"
      stroke="#67C8FF"
      strokeWidth="2.1"
      strokeLinecap="round"
      opacity="0.85"
    />
    {/* Top-right 4-point sparkle inside heart */}
    <path
      d="M41.5 14.8L42.8 18.2L46.2 19.5L42.8 20.8L41.5 24.2L40.2 20.8L36.8 19.5L40.2 18.2L41.5 14.8Z"
      fill="#1A95F5"
    />
    {/* Bottom-left sparkle accent */}
    <path
      d="M10.5 39.2L11.6 42L14.4 43.1L11.6 44.2L10.5 47L9.4 44.2L6.6 43.1L9.4 42L10.5 39.2Z"
      fill="#128DF0"
    />
    {/* Bottom-right sparkle accent */}
    <path
      d="M52 38L53.2 41L56.2 42.2L53.2 43.4L52 46.4L50.8 43.4L47.8 42.2L50.8 41L52 38Z"
      fill="#128DF0"
    />
    {/* Tiny dot accents */}
    <circle cx="51" cy="11.5" r="2.2" fill="#32A2F7" />
    <circle cx="14.5" cy="9.5" r="1.7" fill="#52B7FF" />
  </svg>
);

export const LoginGiftIllustration: React.FC<{className?: string}> = ({
  className = '',
}) => (
  <svg
    viewBox="0 0 280 184"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={className}
  >
    <defs>
      <radialGradient id="lgHalo" cx="50%" cy="48%" r="48%">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
        <stop offset="68%" stopColor="#EEF5FE" stopOpacity="0.45" />
        <stop offset="100%" stopColor="#E4EFFC" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="lgGroundShadow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#8DB4E0" stopOpacity="0.4" />
        <stop offset="70%" stopColor="#A9C6E6" stopOpacity="0.16" />
        <stop offset="100%" stopColor="#DCEBFA" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="lgFaceLeft" x1="90" y1="88" x2="144" y2="156" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="100%" stopColor="#E5F0FD" />
      </linearGradient>
      <linearGradient id="lgFaceRight" x1="142" y1="88" x2="196" y2="156" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#EEF5FE" />
        <stop offset="100%" stopColor="#D3E4F8" />
      </linearGradient>
      <linearGradient id="lgLidTop" x1="88" y1="54" x2="198" y2="96" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="100%" stopColor="#E3EFFD" />
      </linearGradient>
      <linearGradient id="lgRibbon" x1="100" y1="22" x2="180" y2="160" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#66C5FF" />
        <stop offset="48%" stopColor="#1D95F5" />
        <stop offset="100%" stopColor="#0C72D8" />
      </linearGradient>
      <linearGradient id="lgRibbonDark" x1="120" y1="30" x2="168" y2="148" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#35A6FC" />
        <stop offset="100%" stopColor="#0B6BC8" />
      </linearGradient>
      <linearGradient id="lgHeartGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#6BC8FF" />
        <stop offset="100%" stopColor="#1486EC" />
      </linearGradient>
      <filter id="lgGiftDrop" x="-16%" y="-14%" width="132%" height="136%">
        <feDropShadow dx="0" dy="8" stdDeviation="7" floodColor="#8DB4E0" floodOpacity="0.34" />
      </filter>
      <filter id="lgHeartDrop" x="-30%" y="-30%" width="160%" height="160%">
        <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="#7DAFE3" floodOpacity="0.36" />
      </filter>
    </defs>

    {/* Soft luminous halo */}
    <ellipse cx="140" cy="96" rx="112" ry="74" fill="url(#lgHalo)" />
    {/* Soft grounded shadow */}
    <ellipse cx="140" cy="158" rx="64" ry="13" fill="url(#lgGroundShadow)" />

    {/* 3D Blue-and-White Gift Box matching reference */}
    <g filter="url(#lgGiftDrop)">
      {/* Box base left & right faces */}
      <path d="M91 92L144 109V162L91 144V92Z" fill="url(#lgFaceLeft)" />
      <path d="M144 109L193 92V144L144 162V109Z" fill="url(#lgFaceRight)" />

      {/* Vertical glossy blue ribbons on faces */}
      <path d="M111 98.5L125 103V155.5L111 150.8V98.5Z" fill="url(#lgRibbon)" />
      <path d="M161 103L175 98.2V150.5L161 155.5V103Z" fill="url(#lgRibbonDark)" />

      {/* Lid underside subtle shadow */}
      <path d="M84 89L144 109L200 89L144 97L84 89Z" fill="#AFC9E6" opacity="0.5" />

      {/* Box lid top & sides */}
      <path d="M144 55L200 74L144 94L84 74L144 55Z" fill="url(#lgLidTop)" />
      <path d="M84 74L144 94V108L84 88V74Z" fill="#F5FAFF" />
      <path d="M144 94L200 74V88L144 108V94Z" fill="#D8E8FA" />

      {/* Lid crossing ribbons */}
      <path d="M112 65L173 85L158 90L98 70L112 65Z" fill="url(#lgRibbon)" />
      <path d="M174 65L113 85L128 90L188 70L174 65Z" fill="url(#lgRibbonDark)" />
      <path d="M107 82L122 87V100.5L107 95.5V82Z" fill="url(#lgRibbon)" />
      <path d="M163 87L178 82V95.5L163 100.5V87Z" fill="url(#lgRibbonDark)" />

      {/* Satin sculpted bow */}
      <path
        d="M141 69C124 68 95 57 98 39C100 27 115 24 127 33C135 40 139 55 141 69Z"
        fill="url(#lgRibbon)"
      />
      <path
        d="M137 64C123 62 108 54 108 42C108 35 116 34 123 39C131 44 135 55 137 64Z"
        fill="#9AD9FF"
        opacity="0.45"
      />
      <path
        d="M145 69C162 68 190 57 187 39C185 27 170 24 158 33C150 40 146 55 145 69Z"
        fill="url(#lgRibbon)"
      />
      <path
        d="M149 64C163 62 177 54 177 42C177 35 169 34 162 39C154 44 150 55 149 64Z"
        fill="#9AD9FF"
        opacity="0.42"
      />
      {/* Back inner bow folds */}
      <path
        d="M138 64C129 53 121 43 122 33C123 26 131 24 137 31C141 36 142 50 138 64Z"
        fill="url(#lgRibbonDark)"
        opacity="0.88"
      />
      <path
        d="M148 64C157 53 165 43 164 33C163 26 155 24 149 31C145 36 144 50 148 64Z"
        fill="url(#lgRibbonDark)"
        opacity="0.88"
      />
      {/* Center bow knot */}
      <rect x="132" y="59" width="22" height="14" rx="7" fill="#168BF2" />
      <rect x="135" y="61" width="16" height="4.5" rx="2.25" fill="#8CD5FF" opacity="0.72" />
    </g>

    {/* Subtle floating blue hearts & droplets matching screenshot */}
    <g filter="url(#lgHeartDrop)">
      {/* Left main heart */}
      <path
        d="M66 64C62.8 64 60.4 66 59.5 68.1C58.6 66 56.2 64 53 64C48.2 64 44.5 67.8 44.5 72.7C44.5 80.5 55.6 87.8 59.5 90.4C63.4 87.8 74.5 80.5 74.5 72.7C74.5 67.8 70.8 64 66 64Z"
        transform="rotate(-14 59 77)"
        fill="url(#lgHeartGrad)"
      />
      <ellipse cx="52" cy="70" rx="3.2" ry="1.8" transform="rotate(-34 52 70)" fill="#B5E5FF" opacity="0.65" />

      {/* Left lower small heart */}
      <path
        d="M78 124C76.2 124 74.8 125.1 74.3 126.3C73.8 125.1 72.4 124 70.6 124C67.9 124 65.8 126.1 65.8 128.9C65.8 133.2 72.1 137.3 74.3 138.8C76.5 137.3 82.8 133.2 82.8 128.9C82.8 126.1 80.7 124 78 124Z"
        transform="rotate(-12 74 131)"
        fill="url(#lgHeartGrad)"
      />

      {/* Right floating heart */}
      <path
        d="M229 58C225.8 58 223.4 60 222.5 62.1C221.6 60 219.2 58 216 58C211.2 58 207.5 61.8 207.5 66.7C207.5 74.5 218.6 81.8 222.5 84.4C226.4 81.8 237.5 74.5 237.5 66.7C237.5 61.8 233.8 58 229 58Z"
        transform="rotate(14 222 71)"
        fill="url(#lgHeartGrad)"
      />
      <ellipse cx="216" cy="64" rx="3" ry="1.6" transform="rotate(-18 216 64)" fill="#B5E5FF" opacity="0.65" />

      {/* Subtle blue burst droplets */}
      <path d="M84 36L89 48" stroke="#1E96F5" strokeWidth="4.2" strokeLinecap="round" />
      <path d="M74 52L82 55" stroke="#53B9FF" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M196 34L191 46" stroke="#1E96F5" strokeWidth="4.2" strokeLinecap="round" />
      <path d="M206 46L198 51" stroke="#53B9FF" strokeWidth="3.2" strokeLinecap="round" />
    </g>
  </svg>
);

export const FloatingAuthHearts: React.FC = () => (
  <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
    {/* Top-right soft translucent heart */}
    <svg
      viewBox="0 0 60 56"
      fill="none"
      className="absolute -right-2 top-3 h-14 w-14 rotate-[10deg] opacity-35 sm:right-6 sm:h-16 sm:w-16"
    >
      <path
        d="M42 10C37 10 32.5 13 30 17C27.5 13 23 10 18 10C10.5 10 5 15.8 5 23.2C5 35.6 22.8 46.8 30 51C37.2 46.8 55 35.6 55 23.2C55 15.8 49.5 10 42 10Z"
        fill="#A9CEFA"
      />
    </svg>
    {/* Mid-left soft translucent heart */}
    <svg
      viewBox="0 0 60 56"
      fill="none"
      className="absolute left-3 top-[102px] h-11 w-11 -rotate-[12deg] opacity-30 sm:left-10 sm:h-14 sm:w-14"
    >
      <path
        d="M42 10C37 10 32.5 13 30 17C27.5 13 23 10 18 10C10.5 10 5 15.8 5 23.2C5 35.6 22.8 46.8 30 51C37.2 46.8 55 35.6 55 23.2C55 15.8 49.5 10 42 10Z"
        fill="#9DC7FA"
      />
    </svg>
    {/* Mid-right soft translucent heart */}
    <svg
      viewBox="0 0 60 56"
      fill="none"
      className="absolute -right-1 top-[118px] h-10 w-10 rotate-[14deg] opacity-28 sm:right-12 sm:h-12 sm:w-12"
    >
      <path
        d="M42 10C37 10 32.5 13 30 17C27.5 13 23 10 18 10C10.5 10 5 15.8 5 23.2C5 35.6 22.8 46.8 30 51C37.2 46.8 55 35.6 55 23.2C55 15.8 49.5 10 42 10Z"
        fill="#A9CEFA"
      />
    </svg>
  </div>
);

export const GoogleLogoIcon: React.FC<{className?: string}> = ({className = 'h-5 w-5'}) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
    <path
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      fill="#4285F4"
    />
    <path
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      fill="#34A853"
    />
    <path
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      fill="#FBBC05"
    />
    <path
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      fill="#EA4335"
    />
  </svg>
);

export const AppleLogoIcon: React.FC<{className?: string}> = ({className = 'h-5 w-5'}) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
    <path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
  </svg>
);
