import React from 'react';

export const HeroGiftIllustration: React.FC<{className?: string}> = ({className = ''}) => (
  <svg
    viewBox="0 0 240 210"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={className}
  >
    <defs>
      <radialGradient id="cloudSoft" cx="50%" cy="40%" r="60%">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="70%" stopColor="#F1F7FF" />
        <stop offset="100%" stopColor="#DCEBFB" />
      </radialGradient>
      <linearGradient id="boxFront" x1="65" y1="90" x2="175" y2="185" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="65%" stopColor="#EEF5FE" />
        <stop offset="100%" stopColor="#DCEAF9" />
      </linearGradient>
      <linearGradient id="lidTop" x1="55" y1="68" x2="185" y2="110" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="100%" stopColor="#E6F0FC" />
      </linearGradient>
      <linearGradient id="ribbonMain" x1="90" y1="30" x2="150" y2="185" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#58BEFF" />
        <stop offset="48%" stopColor="#1B94F2" />
        <stop offset="100%" stopColor="#0D72D0" />
      </linearGradient>
      <linearGradient id="ribbonLoopLeft" x1="65" y1="35" x2="120" y2="85" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#6EC7FF" />
        <stop offset="100%" stopColor="#1287EA" />
      </linearGradient>
      <linearGradient id="ribbonLoopRight" x1="175" y1="35" x2="120" y2="85" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#72C9FF" />
        <stop offset="100%" stopColor="#1287EA" />
      </linearGradient>
      <linearGradient id="starGold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#FFE169" />
        <stop offset="100%" stopColor="#F5A623" />
      </linearGradient>
      <filter id="giftShadow" x="-15%" y="-15%" width="130%" height="135%">
        <feDropShadow dx="0" dy="8" stdDeviation="7" floodColor="#98BAE3" floodOpacity="0.45" />
      </filter>
      <filter id="elemShadow" x="-25%" y="-25%" width="150%" height="150%">
        <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="#8AB0DC" floodOpacity="0.4" />
      </filter>
    </defs>

    {/* Soft clouds base */}
    <ellipse cx="62" cy="176" rx="44" ry="20" fill="url(#cloudSoft)" />
    <ellipse cx="182" cy="178" rx="42" ry="18" fill="url(#cloudSoft)" />
    <ellipse cx="122" cy="182" rx="68" ry="22" fill="url(#cloudSoft)" />
    <circle cx="88" cy="166" r="24" fill="#F8FBFF" opacity="0.9" />
    <circle cx="158" cy="168" r="22" fill="#F8FBFF" opacity="0.9" />

    {/* Gift box */}
    <g filter="url(#giftShadow)">
      {/* Box base */}
      <rect x="66" y="102" width="108" height="72" rx="14" fill="url(#boxFront)" />
      {/* Subtle side shade */}
      <path d="M126 102H160C167.732 102 174 108.268 174 116V160C174 167.732 167.732 174 160 174H126V102Z" fill="#DCEAF9" opacity="0.55" />
      {/* Horizontal subtle ribbon */}
      <rect x="66" y="130" width="108" height="16" fill="url(#ribbonMain)" opacity="0.88" />
      {/* Vertical ribbon */}
      <rect x="110" y="102" width="20" height="72" fill="url(#ribbonMain)" />

      {/* Box lid */}
      <rect x="58" y="78" width="124" height="30" rx="10" fill="url(#lidTop)" />
      <rect x="58" y="99" width="124" height="9" rx="4" fill="#D5E6F9" opacity="0.65" />
      {/* Lid ribbon */}
      <rect x="109" y="78" width="22" height="30" rx="3" fill="url(#ribbonMain)" />

      {/* Satin bow loops */}
      <path
        d="M118 80C102 80 74 71 74 52C74 40 87 34 99 41C110 47 116 64 118 80Z"
        fill="url(#ribbonLoopLeft)"
      />
      <path
        d="M115 76C101 74 84 66 84 54C84 47 92 44 99 48C107 53 112 65 115 76Z"
        fill="#82D1FF"
        opacity="0.45"
      />
      <path
        d="M122 80C138 80 166 71 166 52C166 40 153 34 141 41C130 47 124 64 122 80Z"
        fill="url(#ribbonLoopRight)"
      />
      <path
        d="M125 76C139 74 156 66 156 54C156 47 148 44 141 48C133 53 128 65 125 76Z"
        fill="#8CD5FF"
        opacity="0.45"
      />
      {/* Bow knot */}
      <rect x="109" y="69" width="22" height="14" rx="7" fill="#178DF0" />
      <rect x="112" y="71" width="16" height="5" rx="2.5" fill="#70CAFF" opacity="0.6" />
    </g>

    {/* Decorative stars & confetti (no three-line marks) */}
    <g filter="url(#elemShadow)">
      {/* Top gold star */}
      <path
        d="M121 20L124.2 26.8L131.6 27.8L126.2 33L127.5 40.3L121 36.8L114.5 40.3L115.8 33L110.4 27.8L117.8 26.8L121 20Z"
        fill="url(#starGold)"
      />
      {/* Left gold star */}
      <path
        d="M40 72L42.8 77.6L49 78.5L44.5 82.8L45.6 89L40 86L34.4 89L35.5 82.8L31 78.5L37.2 77.6L40 72Z"
        fill="url(#starGold)"
      />
      {/* Yellow swirl confetti right */}
      <path
        d="M196 86C202 83 206 89 203 95C200 100 207 104 212 100"
        stroke="url(#starGold)"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      {/* Blue curved confetti top-right */}
      <path
        d="M188 47C194 46 199 51 198 57"
        stroke="#41AEFC"
        strokeWidth="4"
        strokeLinecap="round"
      />
      {/* Glossy dots */}
      <circle cx="163" cy="34" r="4" fill="#2A9AF5" />
      <circle cx="38" cy="116" r="4.5" fill="#2E9EF7" />
      <circle cx="204" cy="128" r="3.5" fill="#F8B838" />
      <circle cx="192" cy="144" r="4.5" fill="#2295F2" />
    </g>
  </svg>
);

export const AboutUsIcon: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <defs>
      <linearGradient id="infoBlue" x1="8" y1="8" x2="40" y2="40" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#4BB6FF" />
        <stop offset="100%" stopColor="#1287EA" />
      </linearGradient>
    </defs>
    <circle cx="24" cy="24" r="17" fill="#DCECFD" />
    <circle cx="24" cy="24" r="13.5" stroke="url(#infoBlue)" strokeWidth="2.6" fill="#F6FAFF" />
    <circle cx="24" cy="17.5" r="2" fill="#1287EA" />
    <path d="M24 22.5V31.5" stroke="#1287EA" strokeWidth="2.8" strokeLinecap="round" />
  </svg>
);

export const ContactUsIcon: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <defs>
      <linearGradient id="contactBlue" x1="8" y1="10" x2="40" y2="38" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#4BB6FF" />
        <stop offset="100%" stopColor="#1287EA" />
      </linearGradient>
    </defs>
    <path
      d="M11 14C11 11.7909 12.7909 10 15 10H33C35.2091 10 37 11.7909 37 14V28C37 30.2091 35.2091 32 33 32H21L14 38V32H15C12.7909 32 11 30.2091 11 28V14Z"
      fill="#DCECFD"
    />
    <path
      d="M11 14.5C11 12.567 12.567 11 14.5 11H33.5C35.433 11 37 12.567 37 14.5V27.5C37 29.433 35.433 31 33.5 31H20.5L14 36.5V31H14.5C12.567 31 11 29.433 11 27.5V14.5Z"
      stroke="url(#contactBlue)"
      strokeWidth="2.5"
      strokeLinejoin="round"
      fill="#F6FAFF"
    />
    <circle cx="19" cy="21" r="1.75" fill="#1287EA" />
    <circle cx="24" cy="21" r="1.75" fill="#1287EA" />
    <circle cx="29" cy="21" r="1.75" fill="#1287EA" />
  </svg>
);

export const FaqsIcon: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <defs>
      <linearGradient id="faqBlue" x1="8" y1="8" x2="40" y2="40" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#4BB6FF" />
        <stop offset="100%" stopColor="#1287EA" />
      </linearGradient>
    </defs>
    <circle cx="24" cy="24" r="17" fill="#DCECFD" />
    <circle cx="24" cy="24" r="13.5" stroke="url(#faqBlue)" strokeWidth="2.6" fill="#F6FAFF" />
    <path
      d="M20.2 19.3C20.6 17.3 22.2 16 24.3 16C26.7 16 28.4 17.5 28.4 19.6C28.4 21.3 27.3 22.3 25.8 23.1C24.5 23.8 24 24.5 24 25.8V26.4"
      stroke="#1287EA"
      strokeWidth="2.6"
      strokeLinecap="round"
    />
    <circle cx="24" cy="30.8" r="1.8" fill="#1287EA" />
  </svg>
);

export const ReviewsIcon: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <defs>
      <linearGradient id="starBlue" x1="10" y1="8" x2="38" y2="38" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#58BEFF" />
        <stop offset="100%" stopColor="#1287EA" />
      </linearGradient>
    </defs>
    <path
      d="M24 8.5L28.6 17.8L38.9 19.3L31.4 26.5L33.2 36.8L24 31.9L14.8 36.8L16.6 26.5L9.1 19.3L19.4 17.8L24 8.5Z"
      fill="#DCECFD"
      stroke="url(#starBlue)"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    <path
      d="M24 12.2L27.4 19.1L35 20.2L29.5 25.5L30.8 33.1L24 29.5L17.2 33.1L18.5 25.5L13 20.2L20.6 19.1L24 12.2Z"
      fill="url(#starBlue)"
      opacity="0.22"
    />
  </svg>
);

export const BirthdayCakeIllustration: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 88 80" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <defs>
      <linearGradient id="cakeBody" x1="18" y1="36" x2="70" y2="68" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#8FD0FF" />
        <stop offset="100%" stopColor="#429EF3" />
      </linearGradient>
      <linearGradient id="cakeFrost" x1="20" y1="28" x2="68" y2="48" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="100%" stopColor="#DFEEFE" />
      </linearGradient>
    </defs>
    {/* Plate shadow */}
    <ellipse cx="44" cy="68" rx="30" ry="6" fill="#C4DCF5" />
    <ellipse cx="44" cy="66" rx="28" ry="5" fill="#F8FBFF" />
    {/* Bottom tier */}
    <rect x="20" y="45" width="48" height="21" rx="8" fill="url(#cakeBody)" />
    {/* Top tier */}
    <rect x="24" y="34" width="40" height="16" rx="6" fill="#70C0FF" />
    {/* White dripping icing */}
    <path
      d="M24 38C24 34.7 26.7 32 30 32H58C61.3 32 64 34.7 64 38V41C64 43.2 61.2 44 60 41.5C58.8 39 56.2 42.5 55 44.5C53.6 46.8 50.8 45.2 50 42.2C49.2 39.2 46 42.5 44.5 45C43 47.4 40 45.2 39 42C38 39.2 35 42.2 33.8 44.5C32.4 46.8 29.6 45 28.8 42.4C28 40 24 41.8 24 38Z"
      fill="url(#cakeFrost)"
    />
    {/* 3 Candles */}
    <rect x="31.5" y="19" width="4" height="14" rx="2" fill="#F8A8C8" />
    <rect x="42" y="16" width="4" height="17" rx="2" fill="#F8A8C8" />
    <rect x="52.5" y="19" width="4" height="14" rx="2" fill="#F8A8C8" />
    {/* Flames */}
    <path d="M33.5 10C35.2 12.6 35.8 15.2 33.5 17C31.2 15.2 31.8 12.6 33.5 10Z" fill="#FFBE3D" />
    <path d="M44 7C45.9 9.8 46.5 12.5 44 14.5C41.5 12.5 42.1 9.8 44 7Z" fill="#FFBE3D" />
    <path d="M54.5 10C56.2 12.6 56.8 15.2 54.5 17C52.2 15.2 52.8 12.6 54.5 10Z" fill="#FFBE3D" />
  </svg>
);

export const AnniversaryHeartsIllustration: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 88 80" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <defs>
      <linearGradient id="heartGrad" x1="16" y1="20" x2="72" y2="64" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#6BC4FF" />
        <stop offset="100%" stopColor="#1486EA" />
      </linearGradient>
    </defs>
    <ellipse cx="44" cy="67" rx="24" ry="4.5" fill="#C9DFF6" opacity="0.7" />
    {/* Back heart */}
    <path
      d="M52 29C48.5 29 45.6 31 44.3 33.8C43 31 40.1 29 36.6 29C31.4 29 27.5 33.1 27.5 38.4C27.5 46.8 39 54.5 44.3 58C49.6 54.5 61.1 46.8 61.1 38.4C61.1 33.1 57.2 29 52 29Z"
      transform="translate(8, 2)"
      stroke="url(#heartGrad)"
      strokeWidth="4.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="#E9F4FF"
      fillOpacity="0.65"
    />
    {/* Front heart */}
    <path
      d="M44.5 27C41 27 38.1 29 36.8 31.8C35.5 29 32.6 27 29.1 27C23.9 27 20 31.1 20 36.4C20 44.8 31.5 52.5 36.8 56C42.1 52.5 53.6 44.8 53.6 36.4C53.6 31.1 49.7 27 44.5 27Z"
      stroke="url(#heartGrad)"
      strokeWidth="4.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="#F3F9FF"
      fillOpacity="0.75"
    />
  </svg>
);

export const FriendshipPolaroidsIllustration: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 88 80" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <defs>
      <linearGradient id="sunsetSmall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#FFD28E" />
        <stop offset="55%" stopColor="#FFA778" />
        <stop offset="100%" stopColor="#6A93C5" />
      </linearGradient>
    </defs>
    <ellipse cx="44" cy="68" rx="28" ry="4.5" fill="#C9DFF6" opacity="0.75" />
    {/* Back Polaroid */}
    <g transform="translate(38 14) rotate(10)">
      <rect x="0" y="0" width="34" height="40" rx="3.5" fill="#FFFFFF" stroke="#D9E8F8" strokeWidth="1.2" />
      <rect x="3.5" y="3.5" width="27" height="24" rx="1.5" fill="#CBE2FB" />
      <path d="M3.5 21C10 17 20 17 30.5 21V27.5H3.5V21Z" fill="#7AB3E8" />
    </g>
    {/* Front Polaroid */}
    <g transform="translate(15 16) rotate(-7)">
      <rect x="0" y="0" width="44" height="48" rx="4" fill="#FFFFFF" stroke="#D3E4F7" strokeWidth="1.4" />
      <rect x="4" y="4" width="36" height="30" rx="2" fill="url(#sunsetSmall)" />
      <circle cx="22" cy="17" r="5" fill="#FFF3C4" opacity="0.85" />
      {/* Silhouettes */}
      <circle cx="16.5" cy="21" r="3.2" fill="#2A3A57" />
      <path d="M11.5 34C11.5 28.5 14 25.5 16.5 25.5C19 25.5 21.5 28.5 21.5 34H11.5Z" fill="#2A3A57" />
      <circle cx="27" cy="21.5" r="3" fill="#2A3A57" />
      <path d="M22.5 34C22.5 29 24.7 26 27 26C29.3 26 31.5 29 31.5 34H22.5Z" fill="#2A3A57" />
      {/* Tiny blue heart */}
      <path
        d="M35.5 39C34.7 39 34 39.5 33.7 40.1C33.4 39.5 32.7 39 31.9 39C30.7 39 29.8 39.9 29.8 41.1C29.8 43 32.4 44.7 33.7 45.5C35 44.7 37.6 43 37.6 41.1C37.6 39.9 36.7 39 35.5 39Z"
        fill="#1D92F0"
      />
    </g>
  </svg>
);

export const JustBecauseEnvelopeIllustration: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 88 80" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <defs>
      <linearGradient id="envBody" x1="16" y1="22" x2="72" y2="60" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="100%" stopColor="#E1EEFC" />
      </linearGradient>
      <linearGradient id="envHeart" x1="36" y1="34" x2="52" y2="50" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#58BEFF" />
        <stop offset="100%" stopColor="#1287EA" />
      </linearGradient>
    </defs>
    <ellipse cx="44" cy="66" rx="26" ry="4.5" fill="#C9DFF6" opacity="0.75" />
    <rect x="16" y="23" width="56" height="37" rx="7" fill="url(#envBody)" stroke="#D4E5F8" strokeWidth="1.5" />
    <path d="M17.5 25L44 43L70.5 25" stroke="#C5DCF5" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M18 58L34 42" stroke="#D2E3F7" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M70 58L54 42" stroke="#D2E3F7" strokeWidth="1.8" strokeLinecap="round" />
    {/* Heart seal */}
    <path
      d="M48.5 35.5C46.3 35.5 44.7 36.8 44 38.4C43.3 36.8 41.7 35.5 39.5 35.5C36.4 35.5 34 38 34 41.2C34 46.2 40.9 50.8 44 52.9C47.1 50.8 54 46.2 54 41.2C54 38 51.6 35.5 48.5 35.5Z"
      fill="url(#envHeart)"
    />
  </svg>
);

export const CalendarTileIllustration: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <rect x="6" y="8" width="24" height="22" rx="5" stroke="#188FEF" strokeWidth="2.4" fill="#F2F8FF" />
    <path d="M6 14.5H30" stroke="#188FEF" strokeWidth="2.2" />
    <path d="M12.5 5.5V10.5" stroke="#188FEF" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M23.5 5.5V10.5" stroke="#188FEF" strokeWidth="2.4" strokeLinecap="round" />
    <circle cx="12.5" cy="19.5" r="1.6" fill="#188FEF" />
    <circle cx="18" cy="19.5" r="1.6" fill="#188FEF" />
    <circle cx="23.5" cy="19.5" r="1.6" fill="#188FEF" />
    <circle cx="12.5" cy="24.5" r="1.6" fill="#188FEF" />
    <circle cx="18" cy="24.5" r="1.6" fill="#188FEF" />
    <circle cx="23.5" cy="24.5" r="1.6" fill="#188FEF" />
  </svg>
);

export const MemoriesPolaroidsIllustration: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 184 140" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <defs>
      <linearGradient id="memSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#C4D8EE" />
        <stop offset="42%" stopColor="#FFE1B5" />
        <stop offset="72%" stopColor="#F8AE88" />
        <stop offset="100%" stopColor="#658EC2" />
      </linearGradient>
      <linearGradient id="memPalmSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#B8D4EF" />
        <stop offset="60%" stopColor="#FBE6C9" />
        <stop offset="100%" stopColor="#94B5DC" />
      </linearGradient>
      <filter id="photoShadow" x="-12%" y="-12%" width="124%" height="128%">
        <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#A7C3E4" floodOpacity="0.45" />
      </filter>
    </defs>

    {/* Right tilted palm-tree Polaroid */}
    <g transform="translate(88 26) rotate(12)" filter="url(#photoShadow)">
      <rect x="0" y="0" width="76" height="86" rx="6" fill="#FFFFFF" stroke="#E0ECFA" strokeWidth="1.5" />
      <rect x="6" y="7" width="64" height="54" rx="2" fill="url(#memPalmSky)" />
      {/* Beach & ocean */}
      <path d="M6 46H70V61H6V46Z" fill="#7CA3CF" opacity="0.7" />
      {/* Palm silhouette */}
      <path d="M36 61C38 45 43 32 47 22" stroke="#24354F" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M47 22C38 18 30 21 25 26" stroke="#24354F" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M47 22C42 14 36 12 29 14" stroke="#24354F" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M47 22C55 17 62 19 66 25" stroke="#24354F" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M47 22C54 24 60 29 62 35" stroke="#24354F" strokeWidth="2.4" strokeLinecap="round" />
    </g>

    {/* Left tilted sunset Polaroid */}
    <g transform="translate(18 22) rotate(-7)" filter="url(#photoShadow)">
      <rect x="0" y="0" width="96" height="104" rx="7" fill="#FFFFFF" stroke="#DCE9F8" strokeWidth="1.5" />
      <rect x="8" y="9" width="80" height="68" rx="3" fill="url(#memSky)" />
      {/* Sun glow & reflection */}
      <circle cx="48" cy="40" r="10" fill="#FFF7D6" opacity="0.92" />
      <path d="M8 54H88V77H8V54Z" fill="#5D84B5" opacity="0.75" />
      <path d="M34 57H62M38 62H58M42 67H54" stroke="#FFE1AE" strokeWidth="2" strokeLinecap="round" opacity="0.85" />
      {/* Blue heart outline in Polaroid bottom border */}
      <path
        d="M80 83.5C78.4 83.5 77.2 84.5 76.7 85.7C76.2 84.5 75 83.5 73.4 83.5C71.1 83.5 69.3 85.3 69.3 87.6C69.3 91.2 74.4 94.6 76.7 96.1C79 94.6 84.1 91.2 84.1 87.6C84.1 85.3 82.3 83.5 80 83.5Z"
        stroke="#1B92F0"
        strokeWidth="2.2"
        fill="#E6F2FF"
      />
    </g>

    {/* Cream masking tape on top */}
    <rect
      x="43"
      y="9"
      width="42"
      height="15"
      rx="2"
      transform="rotate(-5 43 9)"
      fill="#F6E9C9"
      opacity="0.92"
    />

    {/* Delicate blue outline heart accent above-right (NO three-line marks) */}
    <path
      d="M150 22C147.8 22 146 23.4 145.3 25.1C144.6 23.4 142.8 22 140.6 22C137.6 22 135.3 24.4 135.3 27.4C135.3 32.1 142.1 36.6 145.3 38.6C148.5 36.6 155.3 32.1 155.3 27.4C155.3 24.4 153 22 150 22Z"
      stroke="#1A92F2"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      transform="rotate(14 145 30)"
    />
  </svg>
);

export const ProfileGiftIllustration: React.FC<{className?: string}> = ({className = ''}) => (
  <svg
    viewBox="0 0 260 220"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={className}
  >
    <defs>
      <radialGradient id="profHalo" cx="50%" cy="46%" r="50%">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
        <stop offset="72%" stopColor="#F5FAFF" stopOpacity="0.55" />
        <stop offset="100%" stopColor="#E6F1FC" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="profCloud" cx="50%" cy="35%" r="65%">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="72%" stopColor="#EFF6FE" />
        <stop offset="100%" stopColor="#D7E8FA" />
      </radialGradient>
      <linearGradient id="profBoxLeft" x1="78" y1="88" x2="132" y2="176" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="100%" stopColor="#EBF3FD" />
      </linearGradient>
      <linearGradient id="profBoxRight" x1="130" y1="88" x2="184" y2="176" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F3F8FF" />
        <stop offset="100%" stopColor="#D7E7F8" />
      </linearGradient>
      <linearGradient id="profLidTop" x1="70" y1="68" x2="190" y2="112" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="100%" stopColor="#E6F1FD" />
      </linearGradient>
      <linearGradient id="profRibbon" x1="96" y1="30" x2="164" y2="180" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#5EC1FF" />
        <stop offset="50%" stopColor="#1D95F2" />
        <stop offset="100%" stopColor="#0D73D1" />
      </linearGradient>
      <linearGradient id="profStarGold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#FFE26B" />
        <stop offset="100%" stopColor="#F5A623" />
      </linearGradient>
      <filter id="profGiftShadow" x="-16%" y="-14%" width="132%" height="136%">
        <feDropShadow dx="0" dy="9" stdDeviation="8" floodColor="#99BCE4" floodOpacity="0.46" />
      </filter>
      <filter id="profSparkShadow" x="-25%" y="-25%" width="150%" height="150%">
        <feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="#8DB3DE" floodOpacity="0.38" />
      </filter>
    </defs>

    {/* Soft circular halo behind gift */}
    <circle cx="130" cy="108" r="84" fill="url(#profHalo)" />

    {/* Fluffy soft clouds */}
    <ellipse cx="64" cy="176" rx="44" ry="20" fill="url(#profCloud)" />
    <ellipse cx="196" cy="176" rx="44" ry="20" fill="url(#profCloud)" />
    <ellipse cx="130" cy="184" rx="76" ry="24" fill="url(#profCloud)" />
    <circle cx="88" cy="166" r="24" fill="#F9FCFF" opacity="0.92" />
    <circle cx="172" cy="166" r="24" fill="#F9FCFF" opacity="0.92" />

    {/* Angled isometric-style 3D Gift Box */}
    <g filter="url(#profGiftShadow)">
      {/* Left face */}
      <path d="M74 96L130 116V180L74 158V96Z" fill="url(#profBoxLeft)" />
      {/* Right face */}
      <path d="M130 116L186 96V158L130 180V116Z" fill="url(#profBoxRight)" />
      {/* Ribbon on left face */}
      <path d="M95 103.5L110 109V172L95 166.2V103.5Z" fill="url(#profRibbon)" />
      {/* Ribbon on right face */}
      <path d="M150 109L165 103.5V166.2L150 172V109Z" fill="url(#profRibbon)" />

      {/* Lid top diamond */}
      <path d="M130 62L192 84L130 106L68 84L130 62Z" fill="url(#profLidTop)" />
      {/* Lid left edge */}
      <path d="M68 84L130 106V122L68 100V84Z" fill="#F6FAFF" />
      {/* Lid right edge */}
      <path d="M130 106L192 84V100L130 122V106Z" fill="#DCEAF9" />

      {/* Lid ribbons */}
      <path d="M96 74L158 96L143 101.5L81 79.5L96 74Z" fill="url(#profRibbon)" />
      <path d="M164 74L102 96L117 101.5L179 79.5L164 74Z" fill="url(#profRibbon)" />
      <path d="M90 92L106 97.6V113.5L90 108V92Z" fill="url(#profRibbon)" />
      <path d="M154 97.6L170 92V108L154 113.5V97.6Z" fill="url(#profRibbon)" />

      {/* Glossy Bow Loops */}
      <path
        d="M128 80C111 80 82 70 82 51C82 39 95 33 108 40C119 46 125 63 128 80Z"
        fill="url(#profRibbon)"
      />
      <path
        d="M124 75C110 73 92 65 92 53C92 46 100 43 108 47C116 52 121 64 124 75Z"
        fill="#88D4FF"
        opacity="0.45"
      />
      <path
        d="M132 80C149 80 178 70 178 51C178 39 165 33 152 40C141 46 135 63 132 80Z"
        fill="url(#profRibbon)"
      />
      <path
        d="M136 75C150 73 168 65 168 53C168 46 160 43 152 47C144 52 139 64 136 75Z"
        fill="#88D4FF"
        opacity="0.45"
      />
      {/* Bow center knot */}
      <rect x="119" y="68" width="22" height="14" rx="7" fill="#178DF0" />
      <rect x="122" y="70" width="16" height="5" rx="2.5" fill="#78CEFF" opacity="0.65" />
    </g>

    {/* Celebratory stars, spheres & confetti ribbon */}
    <g filter="url(#profSparkShadow)">
      {/* Top-right golden star */}
      <path
        d="M196 20L199.8 27.9L208.5 29.1L202.2 35.2L203.7 43.8L196 39.7L188.3 43.8L189.8 35.2L183.5 29.1L192.2 27.9L196 20Z"
        fill="url(#profStarGold)"
      />
      {/* Mid-left golden star */}
      <path
        d="M44 96L47.3 102.7L54.7 103.8L49.3 109L50.6 116.4L44 112.9L37.4 116.4L38.7 109L33.3 103.8L40.7 102.7L44 96Z"
        fill="url(#profStarGold)"
      />
      {/* Right yellow swirl confetti */}
      <path
        d="M210 62C220 58 226 67 220 75C214 82 222 90 230 85"
        stroke="url(#profStarGold)"
        strokeWidth="6"
        strokeLinecap="round"
      />
      {/* Glossy spheres */}
      <circle cx="48" cy="134" r="5" fill="#2A9BF5" />
      <circle cx="222" cy="116" r="5" fill="#2899F4" />
      <circle cx="198" cy="134" r="6" fill="url(#profStarGold)" />
    </g>
  </svg>
);

export const ExploreCakeIllustration: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 132 106" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <defs>
      <linearGradient id="expCakeTierBottom" x1="30" y1="54" x2="102" y2="86" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#66BEFF" />
        <stop offset="55%" stopColor="#2698F3" />
        <stop offset="100%" stopColor="#127DE0" />
      </linearGradient>
      <linearGradient id="expCakeIcing" x1="30" y1="36" x2="102" y2="62" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="100%" stopColor="#DCECFB" />
      </linearGradient>
      <linearGradient id="expCakeStar" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#FFE169" />
        <stop offset="100%" stopColor="#F5A623" />
      </linearGradient>
      <filter id="expCakeShadow" x="-15%" y="-15%" width="130%" height="140%">
        <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#98BAE3" floodOpacity="0.45" />
      </filter>
    </defs>

    {/* Plate */}
    <ellipse cx="66" cy="87" rx="44" ry="9" fill="#C7DFF6" opacity="0.85" />
    <ellipse cx="66" cy="84" rx="40" ry="7.5" fill="#FFFFFF" />

    <g filter="url(#expCakeShadow)">
      {/* Cake cylinder */}
      <path d="M32 50H100V77C100 82 85 85 66 85C47 85 32 82 32 77V50Z" fill="url(#expCakeTierBottom)" />
      {/* White middle cream stripe */}
      <path d="M32 65C43 69 89 69 100 65V71C89 75 43 75 32 71V65Z" fill="#EDF6FF" opacity="0.95" />
      {/* Top frosting cap & scalloped drips */}
      <ellipse cx="66" cy="48" rx="34" ry="10" fill="url(#expCakeIcing)" />
      <path
        d="M32 48C32 54 36 59 40 59C44 59 45 53 49 53C53 53 55 61 59 61C63 61 65 54 69 54C73 54 75 61 79 61C83 61 85 53 89 53C93 53 95 58 98 56C100 54 100 51 100 48H32Z"
        fill="#69C1FF"
      />
      <ellipse cx="66" cy="46" rx="33" ry="8.5" fill="#52B5FF" opacity="0.92" />
      <ellipse cx="66" cy="44.5" rx="28" ry="6" fill="#8CD4FF" opacity="0.55" />

      {/* 5 Candles */}
      {[42, 54, 66, 78, 90].map((cx, index) => {
        const topY = index % 2 === 0 ? 25 : 22;
        return (
          <g key={cx}>
            <rect x={cx - 2.6} y={topY} width="5.2" height={45 - topY} rx="2.4" fill="#EBF5FF" stroke="#7CC6FF" strokeWidth="1" />
            <path d={`M${cx - 2.2} ${topY + 5}L${cx + 2.2} ${topY + 8}`} stroke="#2C9DF5" strokeWidth="1.5" />
            <path d={`M${cx - 2.2} ${topY + 11}L${cx + 2.2} ${topY + 14}`} stroke="#2C9DF5" strokeWidth="1.5" />
            <ellipse cx={cx} cy={topY - 4} rx="4" ry="5.5" fill="#FFE68A" opacity="0.55" />
            <path
              d={`M${cx} ${topY - 9}C${cx + 2.5} ${topY - 5.8} ${cx + 3} ${topY - 2.4} ${cx} ${topY - 0.6}C${cx - 3} ${topY - 2.4} ${cx - 2.5} ${topY - 5.8} ${cx} ${topY - 9}Z`}
              fill="#FFB830"
            />
          </g>
        );
      })}
    </g>

    {/* Stars & dots */}
    <path d="M22 33L24.2 37.6L29.3 38.3L25.6 41.9L26.5 47L22 44.6L17.5 47L18.4 41.9L14.7 38.3L19.8 37.6L22 33Z" fill="url(#expCakeStar)" />
    <path d="M111 27L113.5 32.1L119.1 32.9L115 36.8L116 42.4L111 39.8L106 42.4L107 36.8L102.9 32.9L108.5 32.1L111 27Z" fill="url(#expCakeStar)" />
    <circle cx="29" cy="21" r="2.6" fill="#52B5FF" />
    <circle cx="107" cy="57" r="2.4" fill="#F9BE45" />
  </svg>
);

export const ExploreHeartsIllustration: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 132 106" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <defs>
      <linearGradient id="expHeartLeft" x1="28" y1="22" x2="76" y2="74" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#75CBFF" />
        <stop offset="50%" stopColor="#2698F3" />
        <stop offset="100%" stopColor="#0E72D2" />
      </linearGradient>
      <linearGradient id="expHeartRight" x1="56" y1="36" x2="106" y2="86" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#64C2FF" />
        <stop offset="55%" stopColor="#1D90EE" />
        <stop offset="100%" stopColor="#0C6ECA" />
      </linearGradient>
      <filter id="expHeartShadow" x="-16%" y="-16%" width="132%" height="140%">
        <feDropShadow dx="0" dy="6" stdDeviation="5.5" floodColor="#90B7E3" floodOpacity="0.48" />
      </filter>
    </defs>

    <ellipse cx="66" cy="86" rx="34" ry="6" fill="#C9DFF6" opacity="0.7" />
    <path
      d="M21 53C18 42 35 30 66 36C98 42 118 57 110 69C104 77 86 78 65 73"
      stroke="#84CEFF"
      strokeWidth="2.4"
      strokeLinecap="round"
      opacity="0.72"
    />

    <g filter="url(#expHeartShadow)">
      <g transform="translate(26, 20) rotate(-8 26 24)">
        <path
          d="M36 6C31.2 6 27.3 8.8 25.5 12.6C23.7 8.8 19.8 6 15 6C7.8 6 2.5 11.7 2.5 19.1C2.5 31 18.4 41.7 25.5 46.5C32.6 41.7 48.5 31 48.5 19.1C48.5 11.7 43.2 6 36 6Z"
          fill="url(#expHeartLeft)"
        />
        <ellipse cx="14" cy="16" rx="5.5" ry="3.2" transform="rotate(-28 14 16)" fill="#B5E5FF" opacity="0.65" />
      </g>

      <g transform="translate(56, 36) rotate(8 24 22)">
        <path
          d="M35 6C30.4 6 26.6 8.7 24.9 12.3C23.2 8.7 19.4 6 14.8 6C7.8 6 2.7 11.5 2.7 18.6C2.7 30 18 40.3 24.9 44.9C31.8 40.3 47.1 30 47.1 18.6C47.1 11.5 42 6 35 6Z"
          fill="url(#expHeartRight)"
        />
        <ellipse cx="14" cy="15.5" rx="5" ry="3" transform="rotate(-25 14 15.5)" fill="#ACE0FF" opacity="0.65" />
      </g>
    </g>

    {/* Small colorful heart & dot accents */}
    <path d="M29 20C27.5 20 26.4 20.9 26 22C25.6 20.9 24.5 20 23 20C21.1 20 19.6 21.6 19.6 23.6C19.6 26.8 23.9 29.7 26 31C28.1 29.7 32.4 26.8 32.4 23.6C32.4 21.6 30.9 20 29 20Z" fill="#FF6E91" />
    <path d="M98 18C96.7 18 95.7 18.8 95.3 19.8C94.9 18.8 93.9 18 92.6 18C90.9 18 89.6 19.4 89.6 21.2C89.6 24 93.4 26.5 95.3 27.6C97.2 26.5 101 24 101 21.2C101 19.4 99.7 18 98 18Z" fill="#FF7396" />
    <path d="M40 76C39 76 38.2 76.6 37.9 77.4C37.6 76.6 36.8 76 35.8 76C34.5 76 33.4 77.1 33.4 78.5C33.4 80.7 36.4 82.7 37.9 83.6C39.4 82.7 42.4 80.7 42.4 78.5C42.4 77.1 41.3 76 40 76Z" fill="#FF6B8E" />
    <circle cx="107" cy="40" r="2.6" fill="#77CAFF" />
    <circle cx="24" cy="54" r="2.3" fill="#FFD15C" />
  </svg>
);

export const ExploreFriendshipHighFiveIllustration: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 132 106" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <defs>
      <radialGradient id="expFriendHead" cx="38%" cy="32%" r="68%">
        <stop offset="0%" stopColor="#8ED6FF" />
        <stop offset="55%" stopColor="#359FF5" />
        <stop offset="100%" stopColor="#137CE0" />
      </radialGradient>
      <linearGradient id="expFriendBody" x1="30" y1="52" x2="100" y2="88" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#66C1FF" />
        <stop offset="100%" stopColor="#147CE0" />
      </linearGradient>
      <filter id="expFriendShadow" x="-15%" y="-15%" width="130%" height="140%">
        <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#93B8E2" floodOpacity="0.45" />
      </filter>
    </defs>

    <ellipse cx="66" cy="87" rx="40" ry="6.5" fill="#C7DFF6" opacity="0.82" />

    <g filter="url(#expFriendShadow)">
      {/* Raised high-five arms meeting at center */}
      <path d="M51 62L64 34" stroke="url(#expFriendBody)" strokeWidth="9" strokeLinecap="round" />
      <path d="M81 62L68 34" stroke="url(#expFriendBody)" strokeWidth="9" strokeLinecap="round" />
      <circle cx="66" cy="31" r="5" fill="#7AC8FF" />

      {/* Left friend */}
      <path d="M24 76C24 62 32 54 42 54C50 54 55 61 55 72V82C55 84.5 50 86 41 86C29 86 24 83 24 76Z" fill="url(#expFriendBody)" />
      <circle cx="40" cy="40" r="14.5" fill="url(#expFriendHead)" />
      <circle cx="36" cy="38.5" r="1.7" fill="#102342" />
      <circle cx="44" cy="38.5" r="1.7" fill="#102342" />
      <path d="M37 43C38.5 44.8 41.5 44.8 43 43" stroke="#102342" strokeWidth="1.9" strokeLinecap="round" />

      {/* Right friend */}
      <path d="M77 72C77 61 82 54 90 54C100 54 108 62 108 76C108 83 103 86 91 86C82 86 77 84.5 77 82V72Z" fill="url(#expFriendBody)" />
      <circle cx="92" cy="40" r="14.5" fill="url(#expFriendHead)" />
      <circle cx="88" cy="38.5" r="1.7" fill="#102342" />
      <circle cx="96" cy="38.5" r="1.7" fill="#102342" />
      <path d="M89 43C90.5 44.8 93.5 44.8 95 43" stroke="#102342" strokeWidth="1.9" strokeLinecap="round" />
    </g>

    {/* Tasteful celebratory dot & sparkle accents (no three-line marks) */}
    <path d="M66 12L67.6 15.8L71.4 17.4L67.6 19L66 22.8L64.4 19L60.6 17.4L64.4 15.8L66 12Z" fill="#FFC94A" />
    <circle cx="52" cy="20" r="2.3" fill="#FF7396" />
    <circle cx="80" cy="20" r="2.3" fill="#52B6FF" />
  </svg>
);

export const ExploreWeddingRingsIllustration: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 132 106" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <defs>
      <linearGradient id="expRingA" x1="28" y1="36" x2="76" y2="82" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#89D4FF" />
        <stop offset="50%" stopColor="#2698F3" />
        <stop offset="100%" stopColor="#0E72D2" />
      </linearGradient>
      <linearGradient id="expRingB" x1="56" y1="32" x2="104" y2="82" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#A2E0FF" />
        <stop offset="52%" stopColor="#2FA0F7" />
        <stop offset="100%" stopColor="#127DE0" />
      </linearGradient>
      <linearGradient id="expDiamond" x1="72" y1="14" x2="90" y2="34" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#E6F7FF" />
        <stop offset="55%" stopColor="#72CBFF" />
        <stop offset="100%" stopColor="#2596F2" />
      </linearGradient>
      <filter id="expRingShadow" x="-15%" y="-15%" width="130%" height="140%">
        <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#92B7E2" floodOpacity="0.45" />
      </filter>
    </defs>

    <ellipse cx="66" cy="87" rx="36" ry="5.5" fill="#C7DFF6" opacity="0.75" />

    <g filter="url(#expRingShadow)">
      {/* Left interlocking ring */}
      <circle cx="51" cy="60" r="21" stroke="url(#expRingA)" strokeWidth="8" />
      <circle cx="51" cy="60" r="21" stroke="#B6E6FF" strokeWidth="1.6" opacity="0.55" />

      {/* Right interlocking ring */}
      <circle cx="79" cy="57" r="21" stroke="url(#expRingB)" strokeWidth="8" />
      <circle cx="79" cy="57" r="21" stroke="#C5ECFF" strokeWidth="1.6" opacity="0.55" />

      {/* Diamond setting on top-right ring */}
      <path d="M72 25L77 19H89L94 25L83 36L72 25Z" fill="url(#expDiamond)" stroke="#FFFFFF" strokeWidth="1.4" />
      <path d="M77 19L83 36L89 19" stroke="#FFFFFF" strokeWidth="1" opacity="0.7" />
    </g>

    {/* Subtle celebratory sparkles */}
    <path d="M29 31L30.8 35.2L35 37L30.8 38.8L29 43L27.2 38.8L23 37L27.2 35.2L29 31Z" fill="#FFC94A" />
    <path d="M107 26L108.5 29.5L112 31L108.5 32.5L107 36L105.5 32.5L102 31L105.5 29.5L107 26Z" fill="#54B7FF" />
    <circle cx="104" cy="70" r="2.5" fill="#FF7396" />
    <circle cx="26" cy="71" r="2.4" fill="#FFC94A" />
  </svg>
);

export const ExploreFamilyHomeIllustration: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 132 106" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <defs>
      <linearGradient id="expHouseRoof" x1="28" y1="18" x2="104" y2="54" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#6EC6FF" />
        <stop offset="100%" stopColor="#1280E3" />
      </linearGradient>
      <linearGradient id="expHouseBody" x1="36" y1="42" x2="96" y2="86" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="100%" stopColor="#DCECFB" />
      </linearGradient>
      <linearGradient id="expHouseHeart" x1="56" y1="48" x2="76" y2="70" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#5EC1FF" />
        <stop offset="100%" stopColor="#0E72D2" />
      </linearGradient>
      <filter id="expHouseShadow" x="-15%" y="-15%" width="130%" height="140%">
        <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#92B7E2" floodOpacity="0.45" />
      </filter>
    </defs>

    <ellipse cx="66" cy="87" rx="44" ry="6" fill="#C7DFF6" opacity="0.82" />

    <g filter="url(#expHouseShadow)">
      {/* Side cozy trees */}
      <rect x="27" y="72" width="4" height="12" rx="2" fill="#88B5E6" />
      <ellipse cx="29" cy="65" rx="9" ry="12" fill="#5FB7FF" />
      <rect x="101" y="72" width="4" height="12" rx="2" fill="#88B5E6" />
      <ellipse cx="103" cy="65" rx="9" ry="12" fill="#5FB7FF" />

      {/* House walls */}
      <path d="M36 46L66 24L96 46V81C96 83.2 94.2 85 92 85H40C37.8 85 36 83.2 36 81V46Z" fill="url(#expHouseBody)" />
      {/* Roof */}
      <path d="M27 48L66 19L105 48" stroke="url(#expHouseRoof)" strokeWidth="8.5" strokeLinecap="round" strokeLinejoin="round" />

      {/* Center glossy blue heart */}
      <path
        d="M72.5 51C69.9 51 67.7 52.5 66 54.6C64.3 52.5 62.1 51 59.5 51C55.4 51 52.5 54.2 52.5 58.3C52.5 64.9 61.7 71.1 66 73.8C70.3 71.1 79.5 64.9 79.5 58.3C79.5 54.2 76.6 51 72.5 51Z"
        fill="url(#expHouseHeart)"
      />
    </g>
  </svg>
);

export const ExploreDiyaFestivalIllustration: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 132 106" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <defs>
      <linearGradient id="expDiyaBowl" x1="32" y1="62" x2="100" y2="86" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#6EC6FF" />
        <stop offset="55%" stopColor="#2396F3" />
        <stop offset="100%" stopColor="#0E72D2" />
      </linearGradient>
      <linearGradient id="expDiyaFlame" x1="66" y1="22" x2="66" y2="60" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFF4A8" />
        <stop offset="55%" stopColor="#FFC738" />
        <stop offset="100%" stopColor="#F58E1D" />
      </linearGradient>
      <filter id="expDiyaShadow" x="-15%" y="-15%" width="130%" height="140%">
        <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#92B7E2" floodOpacity="0.45" />
      </filter>
    </defs>

    <ellipse cx="66" cy="87" rx="36" ry="5.5" fill="#C7DFF6" opacity="0.78" />

    {/* Left & right Diwali-style crackers / fireworks */}
    <g transform="translate(22 33) rotate(-26)">
      <rect x="0" y="6" width="10" height="20" rx="2.5" fill="#46AEFC" />
      <path d="M0 13L10 17M0 19L10 23" stroke="#FFFFFF" strokeWidth="2.2" />
      <path d="M5 0L10 7H0L5 0Z" fill="#FF6E91" />
    </g>
    <g transform="translate(100 30) rotate(26)">
      <rect x="0" y="6" width="10" height="20" rx="2.5" fill="#FF7396" />
      <path d="M0 13L10 17M0 19L10 23" stroke="#FFE68A" strokeWidth="2.2" />
      <path d="M5 0L10 7H0L5 0Z" fill="#329DF4" />
    </g>
    <circle cx="38" cy="24" r="2.6" fill="#FFC94A" />
    <circle cx="94" cy="22" r="2.6" fill="#FFC94A" />
    <circle cx="48" cy="19" r="2" fill="#58BEFF" />
    <circle cx="84" cy="19" r="2" fill="#FF7396" />

    <g filter="url(#expDiyaShadow)">
      {/* Golden flame glow + flame */}
      <ellipse cx="66" cy="44" rx="14" ry="18" fill="#FFE885" opacity="0.45" />
      <path d="M66 23C73 34 77 43 74 52C72 57 69 59 66 59C63 59 60 57 58 52C55 43 59 34 66 23Z" fill="url(#expDiyaFlame)" />
      <path d="M66 36C69.5 42 71 48 69 53C68 55 67 56 66 56C65 56 64 55 63 53C61 48 62.5 42 66 36Z" fill="#FFFBE0" />

      {/* Blue ornate diya bowl */}
      <path d="M32 61C34 77 47 85 66 85C85 85 98 77 100 61C90 65 42 65 32 61Z" fill="url(#expDiyaBowl)" />
      <ellipse cx="66" cy="61" rx="34" ry="7" fill="#7AC8FF" />
      <ellipse cx="66" cy="61" rx="28" ry="4.5" fill="#329BF5" />
      <path d="M44 71Q51 76 58 71T72 71T88 71" stroke="#B8E4FF" strokeWidth="1.8" strokeLinecap="round" fill="none" />
    </g>
  </svg>
);

export const ExploreEventsCalendarIllustration: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 132 106" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <defs>
      <linearGradient id="expCalHeader" x1="34" y1="22" x2="98" y2="42" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#66C1FF" />
        <stop offset="100%" stopColor="#1480E4" />
      </linearGradient>
      <linearGradient id="expCalStar" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#FFE46E" />
        <stop offset="100%" stopColor="#F5A623" />
      </linearGradient>
      <filter id="expCalShadow" x="-15%" y="-15%" width="130%" height="140%">
        <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#92B7E2" floodOpacity="0.45" />
      </filter>
    </defs>

    <ellipse cx="66" cy="87" rx="34" ry="5.5" fill="#C7DFF6" opacity="0.76" />

    <g filter="url(#expCalShadow)">
      <rect x="34" y="25" width="64" height="58" rx="11" fill="#FFFFFF" stroke="#D4E5F8" strokeWidth="1.5" />
      <path d="M34 36C34 29.9 38.9 25 45 25H87C93.1 25 98 29.9 98 36V42H34V36Z" fill="url(#expCalHeader)" />
      {/* Rings */}
      <rect x="46" y="18" width="6" height="13" rx="3" fill="#2396F3" />
      <rect x="80" y="18" width="6" height="13" rx="3" fill="#2396F3" />

      {/* Center golden star */}
      <path
        d="M66 47L70.2 55.6L79.7 57L72.8 63.7L74.5 73.1L66 68.7L57.5 73.1L59.2 63.7L52.3 57L61.8 55.6L66 47Z"
        fill="url(#expCalStar)"
      />
    </g>

    {/* Subtle sparkles */}
    <circle cx="25" cy="34" r="2.6" fill="#52B6FF" />
    <circle cx="107" cy="44" r="2.6" fill="#FFC94A" />
    <circle cx="96" cy="78" r="3.2" fill="#329DF4" />
  </svg>
);

export const ExploreGreetingsEnvelopeIllustration: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 132 106" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <defs>
      <linearGradient id="expEnvCard" x1="30" y1="30" x2="102" y2="82" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="100%" stopColor="#DCECFB" />
      </linearGradient>
      <linearGradient id="expEnvSeal" x1="56" y1="46" x2="76" y2="66" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#65C3FF" />
        <stop offset="100%" stopColor="#0E72D2" />
      </linearGradient>
      <filter id="expEnvShadow" x="-15%" y="-15%" width="130%" height="140%">
        <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#92B7E2" floodOpacity="0.45" />
      </filter>
    </defs>

    <ellipse cx="66" cy="87" rx="36" ry="5.5" fill="#C7DFF6" opacity="0.76" />

    <g filter="url(#expEnvShadow)">
      <rect x="30" y="34" width="72" height="47" rx="9" fill="url(#expEnvCard)" stroke="#B8D8F8" strokeWidth="1.6" />
      <path d="M32 36L66 59L100 36" stroke="#7CC6FF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M33 78L54 58" stroke="#BDD9F7" strokeWidth="2" strokeLinecap="round" />
      <path d="M99 78L78 58" stroke="#BDD9F7" strokeWidth="2" strokeLinecap="round" />
      <path
        d="M71.5 49C69 49 67 50.5 66 52.3C65 50.5 63 49 60.5 49C56.8 49 54 52 54 55.8C54 61.8 62.2 67.3 66 69.8C69.8 67.3 78 61.8 78 55.8C78 52 75.2 49 71.5 49Z"
        fill="url(#expEnvSeal)"
      />
    </g>

    {/* Small colorful hearts */}
    <path d="M27 25C25.5 25 24.4 25.9 24 27C23.6 25.9 22.5 25 21 25C19.1 25 17.6 26.6 17.6 28.6C17.6 31.8 21.9 34.7 24 36C26.1 34.7 30.4 31.8 30.4 28.6C30.4 26.6 28.9 25 27 25Z" fill="#FF6E91" />
    <path d="M107 20C105.5 20 104.4 20.9 104 22C103.6 20.9 102.5 20 101 20C99.1 20 97.6 21.6 97.6 23.6C97.6 26.8 101.9 29.7 104 31C106.1 29.7 110.4 26.8 110.4 23.6C110.4 21.6 108.9 20 107 20Z" fill="#FF7396" />
    <circle cx="24" cy="54" r="2.6" fill="#FF7396" />
    <circle cx="107" cy="60" r="2.4" fill="#FFC94A" />
  </svg>
);

export const ExploreGiftBoxIllustration: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 132 106" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <defs>
      <linearGradient id="expGiftBody" x1="40" y1="44" x2="92" y2="86" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="65%" stopColor="#EDF5FE" />
        <stop offset="100%" stopColor="#D7E8FA" />
      </linearGradient>
      <linearGradient id="expGiftRibbon" x1="54" y1="18" x2="78" y2="86" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#65C3FF" />
        <stop offset="52%" stopColor="#1C93F2" />
        <stop offset="100%" stopColor="#0E72D2" />
      </linearGradient>
      <linearGradient id="expGiftStar" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#FFE169" />
        <stop offset="100%" stopColor="#F5A623" />
      </linearGradient>
      <filter id="expGiftShadow" x="-15%" y="-15%" width="130%" height="140%">
        <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#95B8E2" floodOpacity="0.46" />
      </filter>
    </defs>

    <ellipse cx="66" cy="87" rx="34" ry="6" fill="#C7DFF6" opacity="0.78" />

    <g filter="url(#expGiftShadow)">
      <rect x="40" y="45" width="52" height="39" rx="7" fill="url(#expGiftBody)" />
      <rect x="61" y="45" width="10" height="39" fill="url(#expGiftRibbon)" />
      <rect x="36" y="34" width="60" height="14" rx="5" fill="#F8FBFF" />
      <rect x="36" y="44" width="60" height="4" rx="2" fill="#D4E5F9" opacity="0.7" />
      <rect x="60.5" y="34" width="11" height="14" rx="2" fill="url(#expGiftRibbon)" />
      <path d="M64 35C54 35 41 29 41 21C41 15 48 12 54 16C59 19 63 27 64 35Z" fill="url(#expGiftRibbon)" />
      <path d="M68 35C78 35 91 29 91 21C91 15 84 12 78 16C73 19 69 27 68 35Z" fill="url(#expGiftRibbon)" />
      <rect x="60.5" y="28" width="11" height="8" rx="4" fill="#178DF0" />
    </g>

    {/* Colorful confetti & stars */}
    <path d="M22 44L24.1 48.3L28.8 49L25.4 52.3L26.2 57L22 54.8L17.8 57L18.6 52.3L15.2 49L19.9 48.3L22 44Z" fill="url(#expGiftStar)" />
    <path d="M108 55L110.2 59.4L115 60.1L111.5 63.5L112.3 68.3L108 66L103.7 68.3L104.5 63.5L101 60.1L105.8 59.4L108 55Z" fill="url(#expGiftStar)" />
    <path d="M107 24L109 29.2L114.2 31.2L109 33.2L107 38.4L105 33.2L99.8 31.2L105 29.2L107 24Z" fill="#FF7396" />
    <circle cx="28" cy="29" r="3" fill="#FAD05A" />
    <circle cx="25" cy="68" r="2.6" fill="#FF7396" />
    <circle cx="101" cy="46" r="2.5" fill="#52B6FF" />
  </svg>
);

export const ExploreMemoriesPhotoIllustration: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 132 106" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <defs>
      <linearGradient id="expPhotoSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#9ED4FF" />
        <stop offset="65%" stopColor="#D6ECFF" />
        <stop offset="100%" stopColor="#F4FAFF" />
      </linearGradient>
      <linearGradient id="expPhotoBadgeHeart" x1="82" y1="54" x2="112" y2="84" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#65C3FF" />
        <stop offset="100%" stopColor="#0E76D6" />
      </linearGradient>
      <filter id="expPhotoShadow" x="-15%" y="-15%" width="130%" height="140%">
        <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#95B8E2" floodOpacity="0.45" />
      </filter>
    </defs>

    <g transform="translate(24 22) rotate(-8)" filter="url(#expPhotoShadow)">
      <rect x="0" y="0" width="70" height="60" rx="7" fill="#FFFFFF" stroke="#D9E8F8" strokeWidth="1.3" />
      <rect x="6" y="6" width="58" height="38" rx="3" fill="#D4E8FB" />
    </g>

    <g transform="translate(32 19) rotate(4)" filter="url(#expPhotoShadow)">
      <rect x="0" y="0" width="72" height="63" rx="7.5" fill="#FFFFFF" stroke="#D7E7F8" strokeWidth="1.4" />
      <rect x="6" y="6" width="60" height="41" rx="3" fill="url(#expPhotoSky)" />
      <circle cx="51" cy="17" r="5.5" fill="#FFE07A" />
      <path d="M6 47L23 26L38 42L49 30L66 47H6Z" fill="#70BFFF" />
      <path d="M6 47L21 31L33 47H6Z" fill="#4BA5F5" opacity="0.8" />
      <rect x="10" y="53" width="22" height="3" rx="1.5" fill="#D8E8FA" />
      <rect x="36" y="53" width="12" height="3" rx="1.5" fill="#E6F1FC" />
    </g>

    <g filter="url(#expPhotoShadow)">
      <path
        d="M103 57C100.2 57 97.9 58.6 96.8 60.8C95.7 58.6 93.4 57 90.6 57C86.3 57 83.2 60.4 83.2 64.8C83.2 71.8 92.6 78.1 96.8 81C101 78.1 110.4 71.8 110.4 64.8C110.4 60.4 107.3 57 103 57Z"
        fill="url(#expPhotoBadgeHeart)"
      />
      <ellipse cx="90" cy="63" rx="3" ry="1.8" transform="rotate(-25 90 63)" fill="#ACE0FF" opacity="0.7" />
    </g>

    <path d="M115 39L116.8 43.2L121 45L116.8 46.8L115 51L113.2 46.8L109 45L113.2 43.2L115 39Z" fill="#46AEFC" />
    <circle cx="114" cy="27" r="2.2" fill="#77CAFF" />
  </svg>
);

export const ExploreEmotionsHeartIllustration: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 132 106" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <defs>
      <linearGradient id="expEmoMain" x1="34" y1="22" x2="98" y2="86" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#7AD0FF" />
        <stop offset="52%" stopColor="#2698F3" />
        <stop offset="100%" stopColor="#0E72D2" />
      </linearGradient>
      <filter id="expEmoShadow" x="-15%" y="-15%" width="130%" height="140%">
        <feDropShadow dx="0" dy="6" stdDeviation="5.5" floodColor="#90B7E3" floodOpacity="0.48" />
      </filter>
    </defs>

    <ellipse cx="66" cy="87" rx="32" ry="5.5" fill="#C7DFF6" opacity="0.78" />

    <g filter="url(#expEmoShadow)">
      <path
        d="M80 28C73.6 28 68.4 31.8 66 36.8C63.6 31.8 58.4 28 52 28C42.3 28 35 35.6 35 45.4C35 61.3 56.4 75.5 66 81.8C75.6 75.5 97 61.3 97 45.4C97 35.6 89.7 28 80 28Z"
        fill="url(#expEmoMain)"
      />
      <ellipse cx="49" cy="41" rx="7" ry="4" transform="rotate(-26 49 41)" fill="#B5E5FF" opacity="0.65" />
    </g>

    {/* Expressive colorful hearts & sparkles */}
    <path d="M29 22C27.5 22 26.4 22.9 26 24C25.6 22.9 24.5 22 23 22C21.1 22 19.6 23.6 19.6 25.6C19.6 28.8 23.9 31.7 26 33C28.1 31.7 32.4 28.8 32.4 25.6C32.4 23.6 30.9 22 29 22Z" fill="#FF6E91" />
    <path d="M107 24C105.7 24 104.7 24.8 104.3 25.8C103.9 24.8 102.9 24 101.6 24C99.9 24 98.6 25.4 98.6 27.2C98.6 30 102.4 32.5 104.3 33.6C106.2 32.5 110 30 110 27.2C110 25.4 108.7 24 107 24Z" fill="#FF7396" />
    <circle cx="24" cy="60" r="2.6" fill="#FFC94A" />
    <circle cx="107" cy="62" r="2.6" fill="#46AEFC" />
    <path d="M98 73L99.5 76.5L103 78L99.5 79.5L98 83L96.5 79.5L93 78L96.5 76.5L98 73Z" fill="#46AEFC" />
  </svg>
);

export const ExploreAchievementMedalIllustration: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 132 106" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <defs>
      <linearGradient id="expMedalRim" x1="40" y1="16" x2="92" y2="70" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#7AD0FF" />
        <stop offset="55%" stopColor="#2698F3" />
        <stop offset="100%" stopColor="#0E72D2" />
      </linearGradient>
      <linearGradient id="expMedalRibbon" x1="46" y1="60" x2="86" y2="92" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#3DA4F7" />
        <stop offset="100%" stopColor="#0C67C2" />
      </linearGradient>
      <filter id="expMedalShadow" x="-15%" y="-15%" width="130%" height="140%">
        <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#92B7E2" floodOpacity="0.45" />
      </filter>
    </defs>

    <ellipse cx="66" cy="89" rx="28" ry="5" fill="#C7DFF6" opacity="0.75" />

    <g filter="url(#expMedalShadow)">
      {/* Ribbons */}
      <path d="M51 58L41 88L54 82L63 89V62H51Z" fill="url(#expMedalRibbon)" />
      <path d="M81 58L91 88L78 82L69 89V62H81Z" fill="url(#expMedalRibbon)" />

      {/* Outer scalloped medal circle */}
      <circle cx="66" cy="43" r="25" fill="url(#expMedalRim)" />
      <circle cx="66" cy="43" r="19" fill="#46AEFC" stroke="#B6E6FF" strokeWidth="1.8" />
      {/* White star emblem */}
      <path
        d="M66 29L69.9 37L78.7 38.3L72.3 44.5L73.8 53.3L66 49.1L58.2 53.3L59.7 44.5L53.3 38.3L62.1 37L66 29Z"
        fill="#FFFFFF"
      />
    </g>

    {/* Tasteful celebratory accents */}
    <path d="M27 32L29 36.2L33.5 36.8L30.2 40L31 44.5L27 42.4L23 44.5L23.8 40L20.5 36.8L25 36.2L27 32Z" fill="#FFC94A" />
    <path d="M105 32L107 36.2L111.5 36.8L108.2 40L109 44.5L105 42.4L101 44.5L101.8 40L98.5 36.8L103 36.2L105 32Z" fill="#FFC94A" />
    <circle cx="32" cy="60" r="2.6" fill="#FF7396" />
    <circle cx="101" cy="59" r="2.6" fill="#54B7FF" />
  </svg>
);

export const ReviewsHeroGiftIllustration: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 210 150" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <defs>
      <radialGradient id="revHeroHalo" cx="56%" cy="54%" r="48%">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
        <stop offset="72%" stopColor="#F1F8FF" stopOpacity="0.72" />
        <stop offset="100%" stopColor="#E6F2FF" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="revBoxFront" x1="108" y1="68" x2="152" y2="128" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#7FD3FF" />
        <stop offset="55%" stopColor="#359FF6" />
        <stop offset="100%" stopColor="#1B82E2" />
      </linearGradient>
      <linearGradient id="revBoxSide" x1="150" y1="68" x2="188" y2="126" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#5EC1FF" />
        <stop offset="100%" stopColor="#1275D6" />
      </linearGradient>
      <linearGradient id="revBoxLid" x1="104" y1="42" x2="192" y2="74" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#A6E2FF" />
        <stop offset="58%" stopColor="#4BB2FC" />
        <stop offset="100%" stopColor="#1E8AE8" />
      </linearGradient>
      <linearGradient id="revRibbon" x1="126" y1="22" x2="168" y2="126" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#8BD8FF" />
        <stop offset="45%" stopColor="#2696F2" />
        <stop offset="100%" stopColor="#0E6AC7" />
      </linearGradient>
      <linearGradient id="revHeart" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#82D4FF" />
        <stop offset="55%" stopColor="#2A9AF5" />
        <stop offset="100%" stopColor="#0E72D2" />
      </linearGradient>
      <filter id="revSoftShadow" x="-20%" y="-20%" width="145%" height="150%">
        <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#7DAEE3" floodOpacity="0.42" />
      </filter>
    </defs>

    {/* Soft white/icy circular halo matching the reference */}
    <circle cx="122" cy="76" r="68" fill="url(#revHeroHalo)" />

    {/* Floating glossy blue hearts */}
    <g filter="url(#revSoftShadow)">
      <g transform="translate(65 39) rotate(-14)">
        <path
          d="M17.5 3C15.1 3 13.1 4.4 12.2 6.3C11.3 4.4 9.3 3 6.9 3C3.2 3 0.6 5.8 0.6 9.6C0.6 15.6 8.6 21 12.2 23.4C15.8 21 23.8 15.6 23.8 9.6C23.8 5.8 21.2 3 17.5 3Z"
          fill="url(#revHeart)"
        />
        <ellipse cx="6.5" cy="8.2" rx="2.7" ry="1.5" transform="rotate(-24 6.5 8.2)" fill="#D2F0FF" opacity="0.72" />
      </g>

      <g transform="translate(36 62) rotate(-18)">
        <path
          d="M21 3.6C18.1 3.6 15.7 5.3 14.6 7.6C13.5 5.3 11.1 3.6 8.2 3.6C3.8 3.6 0.8 7 0.8 11.5C0.8 18.7 10.3 25.2 14.6 28.1C18.9 25.2 28.4 18.7 28.4 11.5C28.4 7 25.4 3.6 21 3.6Z"
          fill="url(#revHeart)"
        />
        <ellipse cx="7.8" cy="9.8" rx="3.2" ry="1.8" transform="rotate(-24 7.8 9.8)" fill="#D2F0FF" opacity="0.75" />
      </g>
    </g>

    {/* 3D tilted blue gift box */}
    <g filter="url(#revSoftShadow)" transform="translate(2, 2) rotate(5 148 80)">
      {/* Box lower body */}
      <path d="M108 66L149 74V128L108 119V66Z" fill="url(#revBoxFront)" />
      <path d="M149 74L187 64V117L149 128V74Z" fill="url(#revBoxSide)" />
      {/* Vertical ribbons */}
      <path d="M124 69L134 71V125L124 122.5V69Z" fill="url(#revRibbon)" />
      <path d="M164 70L173 67.5V120.5L164 123V70Z" fill="url(#revRibbon)" />
      {/* Lid */}
      <path d="M101 52L147 41L193 50L148 61L101 52Z" fill="#B5E8FF" />
      <path d="M101 52L148 61V75L101 66V52Z" fill="url(#revBoxLid)" />
      <path d="M148 61L193 50V64L148 75V61Z" fill="#2A95F1" />
      {/* Lid ribbon stripes */}
      <path d="M121 56L131 58V72L121 70V56Z" fill="url(#revRibbon)" />
      <path d="M165 57L174 54.5V68.5L165 71V57Z" fill="url(#revRibbon)" />
      <path d="M121 47L171 55.5L162 58L113 49.5L121 47Z" fill="#52B9FF" />
      <path d="M122 56L173 45L181 47.5L131 58.5L122 56Z" fill="#6EC7FF" />
      {/* Glossy satin bow */}
      <path
        d="M145 48C131 46 116 36 119 25C122 16 134 18 142 30C144 35 145 42 145 48Z"
        fill="url(#revRibbon)"
      />
      <path
        d="M150 48C164 44 179 34 175 23C171 14 159 17 152 29C150 35 150 42 150 48Z"
        fill="#4CB4FF"
      />
      <path
        d="M145 48C134 40 123 33 125 27C127 22 135 25 141 35"
        stroke="#B5E8FF"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.7"
      />
      <path
        d="M151 47C162 39 172 31 169 25C167 20 159 24 154 34"
        stroke="#D4F2FF"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.7"
      />
      <ellipse cx="147.5" cy="46" rx="7.5" ry="5.5" fill="#208CEB" />
    </g>

    {/* Crisp 4-point blue sparkles */}
    <path d="M51 39L52.6 43.2L56.8 44.8L52.6 46.4L51 50.6L49.4 46.4L45.2 44.8L49.4 43.2L51 39Z" fill="#52B8FF" />
    <path d="M77 83L79.6 89.4L86 92L79.6 94.6L77 101L74.4 94.6L68 92L74.4 89.4L77 83Z" fill="#329BF5" />
    <path d="M193 45L195.2 50.8L201 53L195.2 55.2L193 61L190.8 55.2L185 53L190.8 50.8L193 45Z" fill="#46AEFC" />
    <path d="M195 79L197 84L202 86L197 88L195 93L193 88L188 86L193 84L195 79Z" fill="#2D96F2" />
  </svg>
);

export const ReviewBirthdayCakeThumbnail: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 220 220" preserveAspectRatio="xMidYMid slice" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <defs>
      <radialGradient id="vidCakeBg" cx="50%" cy="42%" r="65%">
        <stop offset="0%" stopColor="#6B3A24" />
        <stop offset="52%" stopColor="#3B1D14" />
        <stop offset="100%" stopColor="#1B0D0B" />
      </radialGradient>
      <radialGradient id="vidCandleHalo" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#FFF7B8" stopOpacity="0.95" />
        <stop offset="45%" stopColor="#FFB636" stopOpacity="0.48" />
        <stop offset="100%" stopColor="#FF8C1A" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="vidCakeFrosting" x1="110" y1="98" x2="110" y2="178" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFDF9" />
        <stop offset="55%" stopColor="#F5E5D7" />
        <stop offset="100%" stopColor="#DFC4B2" />
      </linearGradient>
    </defs>

    <rect width="220" height="220" fill="url(#vidCakeBg)" />

    {/* Warm festive bokeh lights */}
    <circle cx="28" cy="48" r="14" fill="#FFB94E" opacity="0.22" />
    <circle cx="192" cy="42" r="18" fill="#FF9A3C" opacity="0.2" />
    <circle cx="182" cy="116" r="12" fill="#FFD36E" opacity="0.24" />
    <circle cx="34" cy="126" r="10" fill="#FFD36E" opacity="0.25" />
    <circle cx="62" cy="28" r="6" fill="#FFE8A3" opacity="0.4" />
    <circle cx="164" cy="26" r="7" fill="#FFE8A3" opacity="0.35" />

    {/* Glowing aura behind candles */}
    <ellipse cx="110" cy="72" rx="82" ry="48" fill="url(#vidCandleHalo)" />

    {/* Cake plate */}
    <ellipse cx="110" cy="177" rx="84" ry="16" fill="#C9A286" opacity="0.55" />
    <ellipse cx="110" cy="174" rx="76" ry="12" fill="#F8ECE2" />

    {/* Tiered birthday cake */}
    <path d="M52 126C52 117 168 117 168 126V166C168 176 52 176 52 166V126Z" fill="url(#vidCakeFrosting)" />
    <ellipse cx="110" cy="124" rx="58" ry="13" fill="#FFF7F0" />
    <path
      d="M52 128Q64 146 76 132T100 135T124 134T148 133T168 128"
      fill="#FFF2E6"
      opacity="0.9"
    />
    {/* Colorful sprinkles */}
    <circle cx="72" cy="148" r="2.2" fill="#FF6B91" />
    <circle cx="94" cy="154" r="2.2" fill="#52B6FF" />
    <circle cx="118" cy="149" r="2.2" fill="#FFB938" />
    <circle cx="144" cy="153" r="2.2" fill="#FF7396" />
    <circle cx="131" cy="161" r="2.1" fill="#5ED19B" />

    {/* Lit birthday candles */}
    {[68, 86, 102, 118, 134, 152].map((cx, index) => {
      const topY = index % 2 === 0 ? 74 : 68;
      const bodyColor = ['#FF7B9C', '#FFD05B', '#67C3FF', '#FFA45B', '#FF7B9C', '#FFD05B'][index];
      return (
        <g key={cx}>
          <rect x={cx - 3.5} y={topY} width="7" height={121 - topY} rx="3" fill={bodyColor} />
          <path d={`M${cx - 3} ${topY + 10}L${cx + 3} ${topY + 14}`} stroke="#FFFFFF" strokeWidth="1.4" opacity="0.65" />
          <ellipse cx={cx} cy={topY - 7} rx="12" ry="13" fill="#FFC54D" opacity="0.26" />
          <path
            d={`M${cx} ${topY - 16}C${cx + 4.8} ${topY - 9} ${cx + 5} ${topY - 3} ${cx} ${topY - 1}C${cx - 5} ${topY - 3} ${cx - 4.8} ${topY - 9} ${cx} ${topY - 16}Z`}
            fill="#FFAE2B"
          />
          <path
            d={`M${cx} ${topY - 11}C${cx + 2.2} ${topY - 6.5} ${cx + 2.2} ${topY - 3} ${cx} ${topY - 1.5}C${cx - 2.2} ${topY - 3} ${cx - 2.2} ${topY - 6.5} ${cx} ${topY - 11}Z`}
            fill="#FFFAD1"
          />
        </g>
      );
    })}
  </svg>
);

export const ReviewLoveSunsetThumbnail: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 220 220" preserveAspectRatio="xMidYMid slice" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <defs>
      <linearGradient id="vidLoveSky" x1="110" y1="0" x2="110" y2="148" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#9C5646" />
        <stop offset="44%" stopColor="#E68B46" />
        <stop offset="78%" stopColor="#FFD27A" />
        <stop offset="100%" stopColor="#FFF0B5" />
      </linearGradient>
      <linearGradient id="vidLoveSea" x1="110" y1="136" x2="110" y2="220" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F5A65B" />
        <stop offset="42%" stopColor="#824F4D" />
        <stop offset="100%" stopColor="#261B26" />
      </linearGradient>
      <radialGradient id="vidLoveSun" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#FFFDF0" />
        <stop offset="42%" stopColor="#FFE17D" />
        <stop offset="100%" stopColor="#FF9B40" stopOpacity="0" />
      </radialGradient>
    </defs>

    <rect width="220" height="142" fill="url(#vidLoveSky)" />
    <rect y="138" width="220" height="82" fill="url(#vidLoveSea)" />

    {/* Setting sun & warm reflection */}
    <circle cx="110" cy="112" r="56" fill="url(#vidLoveSun)" />
    <circle cx="110" cy="114" r="22" fill="#FFF7D6" opacity="0.95" />
    <ellipse cx="110" cy="154" rx="28" ry="5" fill="#FFE79E" opacity="0.72" />
    <ellipse cx="110" cy="166" rx="38" ry="4" fill="#FFD17A" opacity="0.45" />
    <ellipse cx="110" cy="178" rx="22" ry="3" fill="#FFC266" opacity="0.35" />

    {/* Backlit couple silhouette */}
    <g fill="#261519">
      {/* Left partner */}
      <circle cx="88" cy="79" r="15.5" />
      <path d="M56 156C58 118 71 99 88 99C102 99 109 114 111 138L108 176H54L56 156Z" />
      {/* Right partner */}
      <circle cx="129" cy="73" r="16.5" />
      <path d="M107 138C109 112 118 94 133 94C150 94 162 114 165 154L167 176H105L107 138Z" />
      {/* Embracing arms */}
      <path d="M98 116C110 112 122 114 131 124" stroke="#261519" strokeWidth="13" strokeLinecap="round" />
    </g>
  </svg>
);

export const ReviewFriendsSunsetThumbnail: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 220 220" preserveAspectRatio="xMidYMid slice" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <defs>
      <linearGradient id="vidFriendsSky" x1="110" y1="0" x2="110" y2="220" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#897BB8" />
        <stop offset="46%" stopColor="#D89186" />
        <stop offset="78%" stopColor="#F5BD77" />
        <stop offset="100%" stopColor="#432833" />
      </linearGradient>
      <radialGradient id="vidFriendsSun" cx="50%" cy="62%" r="48%">
        <stop offset="0%" stopColor="#FFF5CC" stopOpacity="0.95" />
        <stop offset="50%" stopColor="#FFBA66" stopOpacity="0.45" />
        <stop offset="100%" stopColor="#FF9654" stopOpacity="0" />
      </radialGradient>
    </defs>

    <rect width="220" height="220" fill="url(#vidFriendsSky)" />
    <circle cx="110" cy="126" r="88" fill="url(#vidFriendsSun)" />

    {/* Joyful silhouettes of friends with raised arms */}
    <g fill="#251822">
      {/* Friend 1 (left) */}
      <circle cx="34" cy="128" r="11.5" />
      <path d="M16 198C18 158 24 143 35 143C46 143 52 158 54 198H16Z" />
      <path d="M25 152L11 106" stroke="#251822" strokeWidth="7" strokeLinecap="round" />
      <path d="M44 150L57 104" stroke="#251822" strokeWidth="7" strokeLinecap="round" />

      {/* Friend 2 */}
      <circle cx="72" cy="119" r="12" />
      <path d="M52 198C54 152 61 135 73 135C85 135 92 152 94 198H52Z" />
      <path d="M62 145L51 96" stroke="#251822" strokeWidth="7" strokeLinecap="round" />
      <path d="M83 144L97 92" stroke="#251822" strokeWidth="7" strokeLinecap="round" />

      {/* Friend 3 (center) */}
      <circle cx="114" cy="114" r="12.5" />
      <path d="M92 198C94 149 101 131 114 131C127 131 135 149 137 198H92Z" />
      <path d="M102 142L90 88" stroke="#251822" strokeWidth="7.5" strokeLinecap="round" />
      <path d="M126 141L142 86" stroke="#251822" strokeWidth="7.5" strokeLinecap="round" />

      {/* Friend 4 */}
      <circle cx="156" cy="120" r="12" />
      <path d="M135 198C137 154 144 137 156 137C168 137 175 154 177 198H135Z" />
      <path d="M146 147L133 98" stroke="#251822" strokeWidth="7" strokeLinecap="round" />
      <path d="M167 146L182 96" stroke="#251822" strokeWidth="7" strokeLinecap="round" />

      {/* Friend 5 (right) */}
      <circle cx="192" cy="128" r="11" />
      <path d="M174 198C176 159 182 144 192 144C202 144 208 159 210 198H174Z" />
      <path d="M184 152L173 108" stroke="#251822" strokeWidth="6.5" strokeLinecap="round" />
      <path d="M201 152L213 108" stroke="#251822" strokeWidth="6.5" strokeLinecap="round" />
    </g>
  </svg>
);

export const MyMomentsSubtitleHeartIcon: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 24 22" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <defs>
      <linearGradient id="mmSubHeartGrad" x1="4" y1="2" x2="20" y2="20" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#7AD1FF" />
        <stop offset="52%" stopColor="#2698F3" />
        <stop offset="100%" stopColor="#0E72D2" />
      </linearGradient>
    </defs>
    <path
      d="M17.2 1.8C14.8 1.8 12.9 3.2 12 5.1C11.1 3.2 9.2 1.8 6.8 1.8C3.1 1.8 0.5 4.7 0.5 8.5C0.5 14.5 8.4 19.9 12 21.8C15.6 19.9 23.5 14.5 23.5 8.5C23.5 4.7 20.9 1.8 17.2 1.8Z"
      fill="url(#mmSubHeartGrad)"
    />
    <ellipse cx="6.2" cy="7.2" rx="2.8" ry="1.6" transform="rotate(-26 6.2 7.2)" fill="#D2F0FF" opacity="0.72" />
  </svg>
);

export const MyMomentsHeaderPolaroidsIllustration: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 216 146" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <defs>
      <linearGradient id="mmPolSky1" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#7D75C8" />
        <stop offset="48%" stopColor="#D48FB5" />
        <stop offset="100%" stopColor="#FFD194" />
      </linearGradient>
      <linearGradient id="mmPolSky2" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#92D7FF" />
        <stop offset="65%" stopColor="#54B5FC" />
        <stop offset="100%" stopColor="#288CEB" />
      </linearGradient>
      <linearGradient id="mmPolHeartBlue" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#86D5FF" />
        <stop offset="55%" stopColor="#2C9AF5" />
        <stop offset="100%" stopColor="#0E72D2" />
      </linearGradient>
      <linearGradient id="mmPolHeartPink" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#FF9EC2" />
        <stop offset="55%" stopColor="#FF5F9E" />
        <stop offset="100%" stopColor="#D93678" />
      </linearGradient>
      <filter id="mmPolShadow" x="-18%" y="-18%" width="140%" height="145%">
        <feDropShadow dx="0" dy="7" stdDeviation="6" floodColor="#8EB4DE" floodOpacity="0.48" />
      </filter>
    </defs>

    {/* Back Polaroid: sunset cake with glowing candles */}
    <g transform="translate(56 26) rotate(-13)" filter="url(#mmPolShadow)">
      <rect x="0" y="0" width="84" height="94" rx="10" fill="#FFFFFF" stroke="#DCEBFA" strokeWidth="1.4" />
      <rect x="7" y="7" width="70" height="68" rx="4" fill="url(#mmPolSky1)" />
      {/* Glow & cake */}
      <ellipse cx="42" cy="36" rx="26" ry="18" fill="#FFF3BD" opacity="0.6" />
      <ellipse cx="42" cy="70" rx="26" ry="8" fill="#FDECE1" />
      <rect x="24" y="54" width="36" height="16" rx="4" fill="#FFF8F2" />
      <rect x="31" y="39" width="3.5" height="15" rx="1.5" fill="#FF799E" />
      <rect x="40" y="36" width="3.5" height="18" rx="1.5" fill="#FFD15C" />
      <rect x="49" y="40" width="3.5" height="14" rx="1.5" fill="#6EC6FF" />
      <circle cx="32.7" cy="35" r="2.6" fill="#FFBA3B" />
      <circle cx="41.7" cy="32" r="2.8" fill="#FFBA3B" />
      <circle cx="50.7" cy="36" r="2.5" fill="#FFBA3B" />
    </g>

    {/* Front Polaroid: sky-blue gift box */}
    <g transform="translate(124 44) rotate(14)" filter="url(#mmPolShadow)">
      <rect x="0" y="0" width="68" height="78" rx="9" fill="#FFFFFF" stroke="#DCEBFA" strokeWidth="1.4" />
      <rect x="6" y="6" width="56" height="55" rx="3.5" fill="url(#mmPolSky2)" />
      {/* Blue gift box inside */}
      <ellipse cx="34" cy="54" rx="18" ry="4" fill="#1C7AD4" opacity="0.4" />
      <rect x="19" y="31" width="30" height="22" rx="4" fill="#70CAFF" />
      <rect x="31" y="31" width="6" height="22" fill="#2A95F2" />
      <rect x="17" y="25" width="34" height="8" rx="3" fill="#92D9FF" />
      <rect x="31" y="25" width="6" height="8" fill="#1F88E6" />
      <path d="M33 25C27 25 22 21 24 18C26 15 31 19 33 25Z" fill="#54BAFF" />
      <path d="M35 25C41 25 46 21 44 18C42 15 37 19 35 25Z" fill="#54BAFF" />
    </g>

    {/* Floating glossy blue & pink hearts */}
    <g filter="url(#mmPolShadow)">
      <g transform="translate(28 40) rotate(-14)">
        <path d="M13 2C11.2 2 9.7 3 9 4.5C8.3 3 6.8 2 5 2C2.3 2 0.4 4.1 0.4 6.9C0.4 11.4 6.4 15.5 9 17.2C11.6 15.5 17.6 11.4 17.6 6.9C17.6 4.1 15.7 2 13 2Z" fill="url(#mmPolHeartBlue)" />
        <ellipse cx="4.8" cy="5.8" rx="2.1" ry="1.2" transform="rotate(-24 4.8 5.8)" fill="#D2F0FF" opacity="0.72" />
      </g>

      <g transform="translate(12 68) rotate(-12)">
        <path d="M19 3C16.4 3 14.2 4.5 13.2 6.6C12.2 4.5 10 3 7.4 3C3.4 3 0.7 6.1 0.7 10.2C0.7 16.7 9.4 22.6 13.2 25.1C17 22.6 25.7 16.7 25.7 10.2C25.7 6.1 23 3 19 3Z" fill="url(#mmPolHeartBlue)" />
        <ellipse cx="7.2" cy="8.5" rx="3" ry="1.7" transform="rotate(-24 7.2 8.5)" fill="#D2F0FF" opacity="0.74" />
      </g>

      <g transform="translate(154 22) rotate(12)">
        <path d="M17 2.8C14.7 2.8 12.7 4.1 11.8 6C10.9 4.1 8.9 2.8 6.6 2.8C3.1 2.8 0.6 5.6 0.6 9.3C0.6 15.1 8.4 20.4 11.8 22.7C15.2 20.4 23 15.1 23 9.3C23 5.6 20.5 2.8 17 2.8Z" fill="url(#mmPolHeartPink)" />
        <ellipse cx="6.5" cy="7.8" rx="2.7" ry="1.5" transform="rotate(-24 6.5 7.8)" fill="#FFD9E8" opacity="0.76" />
      </g>

      <g transform="translate(186 78) rotate(10)">
        <path d="M11 1.8C9.5 1.8 8.2 2.7 7.6 3.9C7 2.7 5.7 1.8 4.2 1.8C1.9 1.8 0.3 3.6 0.3 6C0.3 9.8 5.4 13.2 7.6 14.7C9.8 13.2 14.9 9.8 14.9 6C14.9 3.6 13.3 1.8 11 1.8Z" fill="url(#mmPolHeartBlue)" />
      </g>
    </g>

    {/* Crisp 4-point blue sparkles */}
    <path d="M15 48L16.5 51.8L20.3 53.3L16.5 54.8L15 58.6L13.5 54.8L9.7 53.3L13.5 51.8L15 48Z" fill="#54B8FF" />
    <path d="M44 102L45.8 106.5L50.3 108.3L45.8 110.1L44 114.6L42.2 110.1L37.7 108.3L42.2 106.5L44 102Z" fill="#4EB4FF" />
    <path d="M192 46L193.6 50.2L197.8 51.8L193.6 53.4L192 57.6L190.4 53.4L186.2 51.8L190.4 50.2L192 46Z" fill="#46AEFC" />
    <path d="M190 107L191.6 111L195.6 112.6L191.6 114.2L190 118.2L188.4 114.2L184.4 112.6L188.4 111L190 107Z" fill="#3B9FF7" />
  </svg>
);

export const MyMomentsEmptyGiftIllustration: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 240 190" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <defs>
      <radialGradient id="mmEmptyGlow" cx="50%" cy="68%" r="48%">
        <stop offset="0%" stopColor="#BFDDFB" stopOpacity="0.58" />
        <stop offset="70%" stopColor="#D7EAFB" stopOpacity="0.24" />
        <stop offset="100%" stopColor="#E6F1FC" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="mmGiftBodyLeft" x1="72" y1="88" x2="118" y2="152" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#8FD9FF" />
        <stop offset="60%" stopColor="#4BB6FD" />
        <stop offset="100%" stopColor="#2692EC" />
      </linearGradient>
      <linearGradient id="mmGiftBodyRight" x1="120" y1="88" x2="168" y2="152" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#72CBFF" />
        <stop offset="100%" stopColor="#1B82E2" />
      </linearGradient>
      <linearGradient id="mmGiftLid" x1="66" y1="64" x2="174" y2="96" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#B8EAFF" />
        <stop offset="55%" stopColor="#66C5FF" />
        <stop offset="100%" stopColor="#2B9AF5" />
      </linearGradient>
      <linearGradient id="mmGiftWhiteRibbon" x1="106" y1="30" x2="134" y2="152" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="68%" stopColor="#ECF5FF" />
        <stop offset="100%" stopColor="#CEE4FA" />
      </linearGradient>
      <linearGradient id="mmGiftBowBlue" x1="88" y1="24" x2="152" y2="74" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#ACE5FF" />
        <stop offset="55%" stopColor="#4BB5FD" />
        <stop offset="100%" stopColor="#1B84E5" />
      </linearGradient>
      <linearGradient id="mmEmptyHeart" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#92DCFF" />
        <stop offset="52%" stopColor="#38A3F7" />
        <stop offset="100%" stopColor="#1275D6" />
      </linearGradient>
      <filter id="mmEmptyShadow" x="-18%" y="-18%" width="140%" height="145%">
        <feDropShadow dx="0" dy="8" stdDeviation="6.5" floodColor="#7DAFE4" floodOpacity="0.45" />
      </filter>
    </defs>

    {/* Soft floor halo shadow */}
    <ellipse cx="120" cy="154" rx="76" ry="18" fill="url(#mmEmptyGlow)" />

    {/* Floating glossy blue hearts */}
    <g filter="url(#mmEmptyShadow)">
      {/* Top-left heart */}
      <g transform="translate(50 28) rotate(-14)">
        <path d="M21 3.4C18.1 3.4 15.7 5 14.6 7.4C13.5 5 11.1 3.4 8.2 3.4C3.8 3.4 0.8 6.8 0.8 11.3C0.8 18.5 10.3 25 14.6 27.9C18.9 25 28.4 18.5 28.4 11.3C28.4 6.8 25.4 3.4 21 3.4Z" fill="url(#mmEmptyHeart)" />
        <ellipse cx="7.6" cy="9.6" rx="3.2" ry="1.8" transform="rotate(-24 7.6 9.6)" fill="#D6F2FF" opacity="0.76" />
      </g>

      {/* Top-right heart */}
      <g transform="translate(158 18) rotate(14)">
        <path d="M23 3.8C19.8 3.8 17.2 5.6 16 8.2C14.8 5.6 12.2 3.8 9 3.8C4.2 3.8 0.9 7.5 0.9 12.5C0.9 20.4 11.3 27.5 16 30.7C20.7 27.5 31.1 20.4 31.1 12.5C31.1 7.5 27.8 3.8 23 3.8Z" fill="url(#mmEmptyHeart)" />
        <ellipse cx="8.4" cy="10.6" rx="3.5" ry="2" transform="rotate(-24 8.4 10.6)" fill="#D6F2FF" opacity="0.76" />
      </g>

      {/* Lower-right heart */}
      <g transform="translate(178 96) rotate(12)">
        <path d="M16.5 2.7C14.2 2.7 12.3 4 11.5 5.8C10.7 4 8.8 2.7 6.5 2.7C3 2.7 0.6 5.4 0.6 9C0.6 14.7 8.1 19.8 11.5 22C14.9 19.8 22.4 14.7 22.4 9C22.4 5.4 20 2.7 16.5 2.7Z" fill="url(#mmEmptyHeart)" />
        <ellipse cx="6" cy="7.6" rx="2.5" ry="1.4" transform="rotate(-24 6 7.6)" fill="#D6F2FF" opacity="0.74" />
      </g>
    </g>

    {/* Crisp 4-point blue sparkles */}
    <path d="M48 72L50.8 79.2L58 82L50.8 84.8L48 92L45.2 84.8L38 82L45.2 79.2L48 72Z" fill="#4EB4FF" />
    <path d="M188 64L190.8 71.2L198 74L190.8 76.8L188 84L185.2 76.8L178 74L185.2 71.2L188 64Z" fill="#46AEFC" />

    {/* Centered 3D Blue Gift Box with White Ribbon & Blue Bow */}
    <g filter="url(#mmEmptyShadow)">
      {/* Box main body */}
      <rect x="74" y="88" width="92" height="64" rx="12" fill="url(#mmGiftBodyLeft)" />
      <path d="M120 88H154C160.6 88 166 93.4 166 100V140C166 146.6 160.6 152 154 152H120V88Z" fill="url(#mmGiftBodyRight)" opacity="0.55" />
      {/* Subtle vertical shadow under lid */}
      <rect x="74" y="88" width="92" height="7" fill="#1776D1" opacity="0.18" />

      {/* Crisp white vertical ribbon on box */}
      <rect x="111" y="88" width="18" height="64" fill="url(#mmGiftWhiteRibbon)" />

      {/* Gift box lid */}
      <rect x="66" y="67" width="108" height="23" rx="9" fill="url(#mmGiftLid)" />
      <rect x="68" y="68" width="104" height="5" rx="2.5" fill="#D5F3FF" opacity="0.65" />

      {/* Crisp white vertical ribbon on lid */}
      <rect x="110" y="67" width="20" height="23" rx="2" fill="#FFFFFF" />

      {/* Glossy blue satin bow on top */}
      <path
        d="M117 69C98 69 80 57 84 42C87 30 102 33 113 49C116 55 117 62 117 69Z"
        fill="url(#mmGiftBowBlue)"
      />
      <path
        d="M123 69C142 69 160 57 156 42C153 30 138 33 127 49C124 55 123 62 123 69Z"
        fill="url(#mmGiftBowBlue)"
      />
      <path
        d="M116 68C101 59 90 50 93 44C95 38 104 42 111 53"
        stroke="#D4F2FF"
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity="0.72"
      />
      <path
        d="M124 68C139 59 150 50 147 44C145 38 136 42 129 53"
        stroke="#D4F2FF"
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity="0.72"
      />
      {/* Ribbon tails */}
      <path d="M114 68L102 80L109 82L118 71Z" fill="#77CEFF" />
      <path d="M126 68L138 80L131 82L122 71Z" fill="#46AEFC" />
      {/* Center bow knot */}
      <rect x="112" y="59" width="16" height="12" rx="6" fill="#52BAFF" stroke="#BAE8FF" strokeWidth="1.2" />
    </g>
  </svg>
);

export const BirthdayCelebrationsHeaderCakeIllustration: React.FC<{className?: string}> = ({
  className = '',
}) => (
  <svg
    viewBox="0 0 220 148"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={className}
  >
    <defs>
      <radialGradient id="bdayHdrHalo" cx="56%" cy="54%" r="48%">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
        <stop offset="68%" stopColor="#ECF5FF" stopOpacity="0.6" />
        <stop offset="100%" stopColor="#E4F0FC" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="bdayHdrCakeBody" x1="84" y1="68" x2="176" y2="128" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="62%" stopColor="#EDF5FF" />
        <stop offset="100%" stopColor="#D3E7FC" />
      </linearGradient>
      <linearGradient id="bdayHdrIcing" x1="82" y1="74" x2="178" y2="124" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#6BC8FF" />
        <stop offset="52%" stopColor="#1D94F3" />
        <stop offset="100%" stopColor="#0E72D2" />
      </linearGradient>
      <linearGradient id="bdayHdrHeart" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#86D5FF" />
        <stop offset="55%" stopColor="#2696F2" />
        <stop offset="100%" stopColor="#0D6ECA" />
      </linearGradient>
      <filter id="bdayHdrShadow" x="-18%" y="-18%" width="140%" height="145%">
        <feDropShadow dx="0" dy="7" stdDeviation="5.5" floodColor="#7DAFE4" floodOpacity="0.45" />
      </filter>
    </defs>

    {/* Subtle luminous halo */}
    <circle cx="132" cy="74" r="68" fill="url(#bdayHdrHalo)" />

    {/* Plate shadow */}
    <ellipse cx="132" cy="131" rx="60" ry="11" fill="#A9CCEF" opacity="0.58" />

    {/* Floating glossy blue hearts */}
    <g filter="url(#bdayHdrShadow)">
      <g transform="translate(52 14) rotate(-14)">
        <path
          d="M21 3.4C18.1 3.4 15.7 5 14.6 7.4C13.5 5 11.1 3.4 8.2 3.4C3.8 3.4 0.8 6.8 0.8 11.3C0.8 18.5 10.3 25 14.6 27.9C18.9 25 28.4 18.5 28.4 11.3C28.4 6.8 25.4 3.4 21 3.4Z"
          fill="url(#bdayHdrHeart)"
        />
        <ellipse cx="7.6" cy="9.6" rx="3.1" ry="1.7" transform="rotate(-24 7.6 9.6)" fill="#D6F2FF" opacity="0.74" />
      </g>

      <g transform="translate(36 52) rotate(-18)">
        <path
          d="M15.5 2.6C13.3 2.6 11.5 3.8 10.7 5.6C9.9 3.8 8.1 2.6 5.9 2.6C2.7 2.6 0.6 5.1 0.6 8.4C0.6 13.7 7.6 18.5 10.7 20.6C13.8 18.5 20.8 13.7 20.8 8.4C20.8 5.1 18.7 2.6 15.5 2.6Z"
          fill="url(#bdayHdrHeart)"
        />
        <ellipse cx="5.8" cy="7.2" rx="2.3" ry="1.3" transform="rotate(-24 5.8 7.2)" fill="#D6F2FF" opacity="0.74" />
      </g>

      <g transform="translate(56 84) rotate(-8)">
        <path
          d="M10.5 1.8C9 1.8 7.8 2.6 7.3 3.8C6.8 2.6 5.6 1.8 4.1 1.8C1.9 1.8 0.4 3.5 0.4 5.7C0.4 9.3 5.2 12.6 7.3 14C9.4 12.6 14.2 9.3 14.2 5.7C14.2 3.5 12.7 1.8 10.5 1.8Z"
          fill="url(#bdayHdrHeart)"
        />
      </g>

      <g transform="translate(174 8) rotate(12)">
        <path
          d="M21 3.4C18.1 3.4 15.7 5 14.6 7.4C13.5 5 11.1 3.4 8.2 3.4C3.8 3.4 0.8 6.8 0.8 11.3C0.8 18.5 10.3 25 14.6 27.9C18.9 25 28.4 18.5 28.4 11.3C28.4 6.8 25.4 3.4 21 3.4Z"
          fill="url(#bdayHdrHeart)"
        />
        <ellipse cx="7.6" cy="9.6" rx="3.1" ry="1.7" transform="rotate(-24 7.6 9.6)" fill="#D6F2FF" opacity="0.74" />
      </g>

      <g transform="translate(194 44) rotate(15)">
        <path
          d="M13 2.2C11.2 2.2 9.7 3.2 9 4.7C8.3 3.2 6.8 2.2 5 2.2C2.3 2.2 0.4 4.3 0.4 7.1C0.4 11.6 6.4 15.7 9 17.4C11.6 15.7 17.6 11.6 17.6 7.1C17.6 4.3 15.7 2.2 13 2.2Z"
          fill="url(#bdayHdrHeart)"
        />
      </g>
    </g>

    {/* Crisp 4-point sparkles */}
    <path d="M81 40L83 45L88 47L83 49L81 54L79 49L74 47L79 45L81 40Z" fill="#46AEFC" />
    <path d="M40 78L41.8 82.4L46.2 84.2L41.8 86L40 90.4L38.2 86L33.8 84.2L38.2 82.4L40 78Z" fill="#52B8FF" />
    <path d="M192 80L194 84.8L198.8 86.8L194 88.8L192 93.6L190 88.8L185.2 86.8L190 84.8L192 80Z" fill="#46AEFC" />

    {/* Frosted white & blue birthday cake */}
    <g filter="url(#bdayHdrShadow)">
      {/* Pedestal plate */}
      <ellipse cx="132" cy="127" rx="54" ry="8.5" fill="#EAF4FF" stroke="#CBE1F8" strokeWidth="1.4" />
      {/* Cake body */}
      <path d="M84 74C84 65 180 65 180 74V119C180 128 84 128 84 119V74Z" fill="url(#bdayHdrCakeBody)" />
      {/* Top icing ellipse */}
      <ellipse cx="132" cy="72" rx="48" ry="11" fill="#FFFFFF" stroke="#D9ECFF" strokeWidth="1.2" />

      {/* Scalloped bright blue icing bands */}
      <path
        d="M84 77Q92 88 100 79T116 80T132 80T148 80T164 79T180 77V72C180 78 84 78 84 72Z"
        fill="url(#bdayHdrIcing)"
      />
      <path
        d="M84 102Q92 112 100 103T116 104T132 104T148 104T164 103T180 102V118C180 126 84 126 84 118Z"
        fill="url(#bdayHdrIcing)"
      />

      {/* White piping pearls along bottom border */}
      {[92, 104, 118, 132, 146, 160, 172].map((px) => (
        <circle key={px} cx={px} cy={121} r="2.1" fill="#E3F2FF" />
      ))}

      {/* 4 lit blue striped candles */}
      {[104, 122, 142, 160].map((cx, index) => {
        const topY = index === 1 || index === 2 ? 32 : 36;
        return (
          <g key={cx}>
            <rect x={cx - 4} y={topY} width="8" height={70 - topY} rx="3.5" fill="#4DB5FF" />
            <path d={`M${cx - 3.5} ${topY + 8}L${cx + 3.5} ${topY + 12}`} stroke="#FFFFFF" strokeWidth="1.8" opacity="0.82" />
            <path d={`M${cx - 3.5} ${topY + 17}L${cx + 3.5} ${topY + 21}`} stroke="#FFFFFF" strokeWidth="1.8" opacity="0.82" />
            <ellipse cx={cx} cy={topY - 9} rx="12" ry="13" fill="#FFD35C" opacity="0.32" />
            <path
              d={`M${cx} ${topY - 21}C${cx + 5.5} ${topY - 12} ${cx + 5.5} ${topY - 4} ${cx} ${topY - 1.5}C${cx - 5.5} ${topY - 4} ${cx - 5.5} ${topY - 12} ${cx} ${topY - 21}Z`}
              fill="#FFA726"
            />
            <path
              d={`M${cx} ${topY - 14}C${cx + 2.5} ${topY - 8.5} ${cx + 2.5} ${topY - 4} ${cx} ${topY - 2}C${cx - 2.5} ${topY - 4} ${cx - 2.5} ${topY - 8.5} ${cx} ${topY - 14}Z`}
              fill="#FFF9C4"
            />
          </g>
        );
      })}
    </g>
  </svg>
);

export const ContactEnvelopeHeaderIllustration: React.FC<{className?: string}> = ({
  className = '',
}) => (
  <svg
    viewBox="0 0 220 156"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={className}
  >
    <defs>
      <radialGradient id="cntHalo" cx="55%" cy="54%" r="48%">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
        <stop offset="68%" stopColor="#EBF5FF" stopOpacity="0.62" />
        <stop offset="100%" stopColor="#E4F0FC" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="cntEnvBack" x1="108" y1="22" x2="188" y2="128" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#8FD9FF" />
        <stop offset="55%" stopColor="#359FF6" />
        <stop offset="100%" stopColor="#1479DC" />
      </linearGradient>
      <linearGradient id="cntEnvFront" x1="108" y1="62" x2="186" y2="132" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#72CBFF" />
        <stop offset="55%" stopColor="#2696F2" />
        <stop offset="100%" stopColor="#0E72D2" />
      </linearGradient>
      <linearGradient id="cntCardGrad" x1="114" y1="24" x2="176" y2="96" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="100%" stopColor="#EAF3FE" />
      </linearGradient>
      <linearGradient id="cntUserSil" x1="130" y1="36" x2="162" y2="82" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#257CE0" />
        <stop offset="100%" stopColor="#0E3B82" />
      </linearGradient>
      <linearGradient id="cntHeart" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#8AD6FF" />
        <stop offset="55%" stopColor="#2696F2" />
        <stop offset="100%" stopColor="#0D6ECA" />
      </linearGradient>
      <linearGradient id="cntSpeech" x1="56" y1="20" x2="94" y2="56" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#8ED9FF" />
        <stop offset="55%" stopColor="#38A3F7" />
        <stop offset="100%" stopColor="#1479DC" />
      </linearGradient>
      <filter id="cntShadow" x="-18%" y="-18%" width="142%" height="145%">
        <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#7DAFE4" floodOpacity="0.45" />
      </filter>
    </defs>

    {/* Luminous icy halo */}
    <circle cx="132" cy="78" r="70" fill="url(#cntHalo)" />

    {/* Floor shadow */}
    <ellipse cx="144" cy="138" rx="46" ry="8" fill="#A9CCEF" opacity="0.58" />

    {/* Floating glossy speech bubble top-left of envelope */}
    <g filter="url(#cntShadow)">
      <ellipse cx="75" cy="39" rx="20" ry="16" fill="url(#cntSpeech)" />
      <path d="M84 51L94 56L90 46Z" fill="#1C82E2" />
      <circle cx="66.5" cy="39" r="2.4" fill="#FFFFFF" />
      <circle cx="75" cy="39" r="2.4" fill="#FFFFFF" />
      <circle cx="83.5" cy="39" r="2.4" fill="#FFFFFF" />
    </g>

    {/* Floating glossy blue hearts */}
    <g filter="url(#cntShadow)">
      <g transform="translate(76 80) rotate(-14)">
        <path
          d="M14.5 2.4C12.5 2.4 10.8 3.5 10.1 5.1C9.4 3.5 7.7 2.4 5.7 2.4C2.6 2.4 0.5 4.7 0.5 7.8C0.5 12.7 7.1 17.2 10.1 19.2C13.1 17.2 19.7 12.7 19.7 7.8C19.7 4.7 17.6 2.4 14.5 2.4Z"
          fill="url(#cntHeart)"
        />
        <ellipse cx="5.4" cy="6.6" rx="2.1" ry="1.2" transform="rotate(-24 5.4 6.6)" fill="#D6F2FF" opacity="0.74" />
      </g>

      <g transform="translate(184 14) rotate(12)">
        <path
          d="M18 3C15.5 3 13.4 4.4 12.5 6.4C11.6 4.4 9.5 3 7 3C3.2 3 0.7 5.8 0.7 9.7C0.7 15.8 8.8 21.4 12.5 23.8C16.2 21.4 24.3 15.8 24.3 9.7C24.3 5.8 21.8 3 18 3Z"
          fill="url(#cntHeart)"
        />
        <ellipse cx="6.6" cy="8.2" rx="2.6" ry="1.5" transform="rotate(-24 6.6 8.2)" fill="#D6F2FF" opacity="0.76" />
      </g>

      <g transform="translate(194 60) rotate(14)">
        <path
          d="M16 2.6C13.8 2.6 11.9 3.9 11.1 5.6C10.3 3.9 8.4 2.6 6.2 2.6C2.8 2.6 0.6 5.1 0.6 8.6C0.6 14 7.8 18.9 11.1 21.1C14.4 18.9 21.6 14 21.6 8.6C21.6 5.1 19.4 2.6 16 2.6Z"
          fill="url(#cntHeart)"
        />
        <ellipse cx="5.8" cy="7.2" rx="2.3" ry="1.3" transform="rotate(-24 5.8 7.2)" fill="#D6F2FF" opacity="0.76" />
      </g>
    </g>

    {/* Crisp 4-point blue sparkles */}
    <path d="M68 65L69.5 68.8L73.3 70.3L69.5 71.8L68 75.6L66.5 71.8L62.7 70.3L66.5 68.8L68 65Z" fill="#52B8FF" />
    <path d="M202 114L204 119L209 121L204 123L202 128L200 123L195 121L200 119L202 114Z" fill="#329BF5" />

    {/* Tilted 3D Blue Envelope containing White Contact Card with Profile Silhouette */}
    <g filter="url(#cntShadow)" transform="translate(0 4) rotate(-11 144 82)">
      {/* Envelope inner pocket */}
      <path
        d="M98 62L144 36L190 62V114C190 119.5 185.5 124 180 124H108C102.5 124 98 119.5 98 114V62Z"
        fill="url(#cntEnvBack)"
      />

      {/* White contact/profile card peeking out */}
      <rect
        x="110"
        y="25"
        width="68"
        height="72"
        rx="10"
        fill="url(#cntCardGrad)"
        stroke="#D4E8FA"
        strokeWidth="1.4"
      />
      {/* Profile user silhouette inside the card */}
      <circle cx="144" cy="48" r="10.5" fill="url(#cntUserSil)" />
      <path
        d="M126 78C126 67 134 61 144 61C154 61 162 67 162 78Z"
        fill="url(#cntUserSil)"
      />

      {/* Envelope front left, right, and bottom folded flaps */}
      <path d="M98 62L144 93L98 121V62Z" fill="#46AEFC" />
      <path d="M190 62L144 93L190 121V62Z" fill="#2A95F1" />
      <path
        d="M98 120L138 89C141.5 86.3 146.5 86.3 150 89L190 120C188.5 122.5 185.5 124 182 124H106C102.5 124 99.5 122.5 98 120Z"
        fill="url(#cntEnvFront)"
      />
      <path
        d="M101 119L140 89C142.4 87.2 145.6 87.2 148 89L187 119"
        stroke="#92D9FF"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.7"
      />
    </g>
  </svg>
);

export const ContactChatBubblesIcon: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 36 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <defs>
      <linearGradient id="cntBubbleFront" x1="2" y1="2" x2="26" y2="24" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#62C1FF" />
        <stop offset="100%" stopColor="#128DF0" />
      </linearGradient>
    </defs>
    {/* Back smaller bubble */}
    <path
      d="M22 9C28.6 9 34 13.1 34 18.2C34 20.6 32.8 22.8 30.8 24.4L32.2 29L27.4 26.8C25.8 27.3 23.9 27.5 22 27.5C16.2 27.5 11.4 24.3 10.2 20"
      fill="#1A84E3"
      opacity="0.72"
    />
    {/* Front main bubble */}
    <ellipse cx="14.5" cy="13" rx="12.5" ry="10.2" fill="url(#cntBubbleFront)" />
    <path d="M7 21.2L5 27L11.5 23.4Z" fill="#128DF0" />
    <circle cx="9.8" cy="13" r="1.7" fill="#FFFFFF" />
    <circle cx="14.5" cy="13" r="1.7" fill="#FFFFFF" />
    <circle cx="19.2" cy="13" r="1.7" fill="#FFFFFF" />
  </svg>
);

export const ContactFollowUsersIcon: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 36 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <defs>
      <linearGradient id="cntUsersBlue" x1="4" y1="2" x2="32" y2="26" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#56BAFF" />
        <stop offset="100%" stopColor="#128DF0" />
      </linearGradient>
    </defs>
    {/* Left member */}
    <circle cx="8.5" cy="9.5" r="3.6" fill="#329BF5" />
    <path d="M2 23.5C2 18.8 5 15.8 8.8 15.8C10.8 15.8 12.2 16.5 13 17.6V23.5H2Z" fill="#329BF5" />
    {/* Right member */}
    <circle cx="27.5" cy="9.5" r="3.6" fill="#329BF5" />
    <path d="M34 23.5C34 18.8 31 15.8 27.2 15.8C25.2 15.8 23.8 16.5 23 17.6V23.5H34Z" fill="#329BF5" />
    {/* Center primary member */}
    <circle cx="18" cy="7.8" r="4.5" fill="url(#cntUsersBlue)" />
    <path d="M9.5 25C9.5 19 13.1 15.4 18 15.4C22.9 15.4 26.5 19 26.5 25H9.5Z" fill="url(#cntUsersBlue)" />
  </svg>
);

export const InstagramBrandIcon: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <defs>
      <radialGradient id="igBrandGrad" cx="28%" cy="92%" r="105%">
        <stop offset="0%" stopColor="#FEDA75" />
        <stop offset="25%" stopColor="#FA7E1E" />
        <stop offset="55%" stopColor="#D62976" />
        <stop offset="80%" stopColor="#962FBF" />
        <stop offset="100%" stopColor="#4F5BD5" />
      </radialGradient>
    </defs>
    <rect x="2" y="2" width="32" height="32" rx="9" fill="url(#igBrandGrad)" />
    <rect x="8.5" y="8.5" width="19" height="19" rx="5.5" stroke="#FFFFFF" strokeWidth="2.3" />
    <circle cx="18" cy="18" r="4.5" stroke="#FFFFFF" strokeWidth="2.3" />
    <circle cx="23.4" cy="12.6" r="1.4" fill="#FFFFFF" />
  </svg>
);

export const YouTubeBrandIcon: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <rect x="2" y="6.5" width="32" height="23" rx="7" fill="#FF0000" />
    <path d="M15 13L24 18L15 23V13Z" fill="#FFFFFF" />
  </svg>
);

export const FacebookBrandIcon: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <circle cx="18" cy="18" r="15.5" fill="#1877F2" />
    <path
      d="M20.2 33.3V20.8H24.3L24.9 16H20.2V13C20.2 11.6 20.6 10.6 22.6 10.6H25.1V6.3C24.6 6.2 23.1 6.1 21.4 6.1C17.7 6.1 15.2 8.3 15.2 12.4V16H11.1V20.8H15.2V33.3C16 33.4 16.9 33.5 17.8 33.5C18.6 33.5 19.4 33.4 20.2 33.3Z"
      fill="#FFFFFF"
    />
  </svg>
);

export const XBrandIcon: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <path
      d="M26.9 5H31.5L21.4 16.5L33.2 31H24L16.7 21.6L8.4 31H3.8L14.6 18.7L3.2 5H12.6L19.1 13.6L26.9 5ZM25.3 28.4H27.8L11.2 7.5H8.5L25.3 28.4Z"
      fill="#0F1419"
    />
  </svg>
);

export const LinkedInBrandIcon: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <rect x="3" y="3" width="30" height="30" rx="6" fill="#0A66C2" />
    <circle cx="11.2" cy="11.5" r="2.1" fill="#FFFFFF" />
    <rect x="9.4" y="15.4" width="3.6" height="11.6" rx="0.6" fill="#FFFFFF" />
    <path
      d="M16.2 15.4H19.6V17C20.2 16 21.6 15 23.5 15C27 15 28 17.2 28 20.4V27H24.4V21.1C24.4 19.4 23.9 18.2 22.1 18.2C20.6 18.2 19.8 19.2 19.8 20.9V27H16.2V15.4Z"
      fill="#FFFFFF"
    />
  </svg>
);

export const ContactMailFilledIcon: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <rect x="2.2" y="4.5" width="19.6" height="15" rx="3.2" fill="#128DF0" />
    <path
      d="M4.6 7.4L12 13L19.4 7.4"
      stroke="#FFFFFF"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const FaqSupportEnvelopeIllustration: React.FC<{className?: string}> = ({
  className = '',
}) => (
  <svg
    viewBox="0 0 228 160"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={className}
  >
    <defs>
      <radialGradient id="faqHalo" cx="55%" cy="54%" r="48%">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
        <stop offset="68%" stopColor="#ECF5FF" stopOpacity="0.68" />
        <stop offset="100%" stopColor="#E4F0FC" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="faqEnvBack" x1="108" y1="24" x2="188" y2="128" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#94DCFF" />
        <stop offset="55%" stopColor="#359FF6" />
        <stop offset="100%" stopColor="#1479DC" />
      </linearGradient>
      <linearGradient id="faqEnvFront" x1="108" y1="64" x2="186" y2="134" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#72CBFF" />
        <stop offset="55%" stopColor="#2696F2" />
        <stop offset="100%" stopColor="#0E72D2" />
      </linearGradient>
      <linearGradient id="faqCardGrad" x1="112" y1="22" x2="178" y2="96" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="100%" stopColor="#EAF3FE" />
      </linearGradient>
      <linearGradient id="faqUserSil" x1="130" y1="32" x2="160" y2="72" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#2584E6" />
        <stop offset="100%" stopColor="#103C82" />
      </linearGradient>
      <linearGradient id="faqBubbleOne" x1="42" y1="22" x2="84" y2="58" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#9BE1FF" />
        <stop offset="58%" stopColor="#38A3F7" />
        <stop offset="100%" stopColor="#1479DC" />
      </linearGradient>
      <linearGradient id="faqBubbleTwo" x1="176" y1="88" x2="214" y2="118" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="100%" stopColor="#DFEEFC" />
      </linearGradient>
      <linearGradient id="faqHeart" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#8BD8FF" />
        <stop offset="55%" stopColor="#2696F2" />
        <stop offset="100%" stopColor="#0D6ECA" />
      </linearGradient>
      <filter id="faqShadow" x="-18%" y="-18%" width="142%" height="145%">
        <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#7DAFE4" floodOpacity="0.44" />
      </filter>
    </defs>

    {/* Luminous icy halo */}
    <circle cx="132" cy="80" r="70" fill="url(#faqHalo)" />

    {/* Floor shadow */}
    <ellipse cx="138" cy="141" rx="48" ry="8" fill="#A9CCEF" opacity="0.56" />

    {/* Chat Bubble 1 (top-left, light blue with help dots) */}
    <g filter="url(#faqShadow)">
      <ellipse cx="64" cy="41" rx="22" ry="17" fill="url(#faqBubbleOne)" />
      <path d="M74 54L86 59L81 48Z" fill="#1C82E2" />
      <circle cx="55.5" cy="41" r="2.4" fill="#FFFFFF" />
      <circle cx="64" cy="41" r="2.4" fill="#FFFFFF" />
      <circle cx="72.5" cy="41" r="2.4" fill="#FFFFFF" />
    </g>

    {/* Tilted 3D Open Blue Envelope with Emerging Friendly Card */}
    <g filter="url(#faqShadow)" transform="translate(-4 5) rotate(-9 138 84)">
      {/* Envelope inner back flap */}
      <path
        d="M92 64L138 37L184 64V116C184 121.5 179.5 126 174 126H102C96.5 126 92 121.5 92 116V64Z"
        fill="url(#faqEnvBack)"
      />

      {/* Emerging message/help card */}
      <rect
        x="104"
        y="22"
        width="68"
        height="76"
        rx="11"
        fill="url(#faqCardGrad)"
        stroke="#D4E8FA"
        strokeWidth="1.5"
      />
      {/* Friendly user avatar silhouette inside card */}
      <circle cx="138" cy="44" r="9.5" fill="url(#faqUserSil)" />
      <path
        d="M121 71C121 61.5 128.5 56 138 56C147.5 56 155 61.5 155 71Z"
        fill="url(#faqUserSil)"
      />
      {/* Answer text lines on card */}
      <rect x="119" y="77" width="38" height="4" rx="2" fill="#89C4F8" />
      <rect x="125" y="84" width="26" height="3.5" rx="1.75" fill="#B6DBFB" />

      {/* Envelope front flaps */}
      <path d="M92 64L138 95L92 123V64Z" fill="#46AEFC" />
      <path d="M184 64L138 95L184 123V64Z" fill="#2A95F1" />
      <path
        d="M92 122L132 91C135.5 88.3 140.5 88.3 144 91L184 122C182.5 124.5 179.5 126 176 126H100C96.5 126 93.5 124.5 92 122Z"
        fill="url(#faqEnvFront)"
      />
      <path
        d="M95 121L134 91C136.4 89.2 139.6 89.2 142 91L181 121"
        stroke="#92D9FF"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.72"
      />
    </g>

    {/* Chat Bubble 2 (bottom-right, soft white/icy-blue mini reply bubble) */}
    <g filter="url(#faqShadow)">
      <rect x="166" y="88" width="44" height="30" rx="13" fill="url(#faqBubbleTwo)" stroke="#CFE4FA" strokeWidth="1.3" />
      <path d="M174 114L168 122L182 116Z" fill="#E3F0FC" />
      <rect x="176" y="99" width="24" height="3.6" rx="1.8" fill="#128DF0" />
      <rect x="176" y="106" width="16" height="3.4" rx="1.7" fill="#77C3FC" />
    </g>

    {/* Floating glossy blue hearts */}
    <g filter="url(#faqShadow)">
      <g transform="translate(56 82) rotate(-14)">
        <path
          d="M14.5 2.4C12.5 2.4 10.8 3.5 10.1 5.1C9.4 3.5 7.7 2.4 5.7 2.4C2.6 2.4 0.5 4.7 0.5 7.8C0.5 12.7 7.1 17.2 10.1 19.2C13.1 17.2 19.7 12.7 19.7 7.8C19.7 4.7 17.6 2.4 14.5 2.4Z"
          fill="url(#faqHeart)"
        />
        <ellipse cx="5.4" cy="6.6" rx="2.1" ry="1.2" transform="rotate(-24 5.4 6.6)" fill="#D6F2FF" opacity="0.74" />
      </g>

      <g transform="translate(184 18) rotate(12)">
        <path
          d="M18 3C15.5 3 13.4 4.4 12.5 6.4C11.6 4.4 9.5 3 7 3C3.2 3 0.7 5.8 0.7 9.7C0.7 15.8 8.8 21.4 12.5 23.8C16.2 21.4 24.3 15.8 24.3 9.7C24.3 5.8 21.8 3 18 3Z"
          fill="url(#faqHeart)"
        />
        <ellipse cx="6.6" cy="8.2" rx="2.6" ry="1.5" transform="rotate(-24 6.6 8.2)" fill="#D6F2FF" opacity="0.76" />
      </g>
    </g>

    {/* Crisp 4-point icy sparkles */}
    <path d="M98 16L100 20.5L104.5 22.5L100 24.5L98 29L96 24.5L91.5 22.5L96 20.5L98 16Z" fill="#52B8FF" />
    <path d="M202 58L204 62.5L208.5 64.5L204 66.5L202 71L200 66.5L195.5 64.5L200 62.5L202 58Z" fill="#329BF5" />
    <circle cx="48" cy="68" r="2.5" fill="#77CAFF" />
  </svg>
);

export const AboutTeamHeaderIllustration: React.FC<{className?: string}> = ({
  className = '',
}) => (
  <svg
    viewBox="0 0 180 156"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={className}
  >
    <defs>
      <radialGradient id="abtTeamHalo" cx="52%" cy="54%" r="48%">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
        <stop offset="70%" stopColor="#E6F2FF" stopOpacity="0.45" />
        <stop offset="100%" stopColor="#DCECFB" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="abtPersonSideL" x1="28" y1="62" x2="72" y2="132" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#8BD8FF" />
        <stop offset="55%" stopColor="#2696F2" />
        <stop offset="100%" stopColor="#0E6CC9" />
      </linearGradient>
      <linearGradient id="abtPersonSideR" x1="108" y1="58" x2="154" y2="132" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#7FD3FF" />
        <stop offset="55%" stopColor="#1B8CEE" />
        <stop offset="100%" stopColor="#0C62BE" />
      </linearGradient>
      <linearGradient id="abtPersonCenterBody" x1="60" y1="88" x2="122" y2="140" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="70%" stopColor="#EAF4FF" />
        <stop offset="100%" stopColor="#C9E1FB" />
      </linearGradient>
      <linearGradient id="abtPersonHeadCenter" x1="76" y1="56" x2="106" y2="88" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#3B8CEE" />
        <stop offset="100%" stopColor="#113B82" />
      </linearGradient>
      <linearGradient id="abtTeamHeart" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#8CE0FF" />
        <stop offset="55%" stopColor="#2696F2" />
        <stop offset="100%" stopColor="#0D6ECA" />
      </linearGradient>
      <filter id="abtTeamShadow" x="-18%" y="-18%" width="140%" height="145%">
        <feDropShadow dx="0" dy="7" stdDeviation="5.5" floodColor="#7DAFE4" floodOpacity="0.42" />
      </filter>
    </defs>

    <circle cx="92" cy="84" r="68" fill="url(#abtTeamHalo)" />
    <ellipse cx="92" cy="140" rx="64" ry="9" fill="#B5D4F4" opacity="0.58" />

    {/* Playful splash rays top-left */}
    <path d="M22 30L32 42" stroke="#4BB5FF" strokeWidth="4" strokeLinecap="round" />
    <path d="M35 16L41 32" stroke="#76CEFF" strokeWidth="3.2" strokeLinecap="round" />
    <path d="M12 48L26 53" stroke="#76CEFF" strokeWidth="3" strokeLinecap="round" />

    {/* Floating glossy heart above the team */}
    <g filter="url(#abtTeamShadow)" transform="translate(72 10)">
      <path
        d="M27.5 4.2C23.8 4.2 20.6 6.4 19.2 9.5C17.8 6.4 14.6 4.2 10.9 4.2C5.1 4.2 1.2 8.7 1.2 14.6C1.2 24.1 13.7 32.8 19.2 36.6C24.7 32.8 37.2 24.1 37.2 14.6C37.2 8.7 33.3 4.2 27.5 4.2Z"
        fill="url(#abtTeamHeart)"
      />
      <ellipse cx="10.2" cy="12.2" rx="4.1" ry="2.2" transform="rotate(-24 10.2 12.2)" fill="#D8F3FF" opacity="0.72" />
    </g>

    {/* Left & Right Team Members */}
    <g filter="url(#abtTeamShadow)">
      <circle cx="48" cy="70" r="15.5" fill="url(#abtPersonSideL)" />
      <path d="M40 60C43 56 54 56 58 61C54 63 45 64 40 60Z" fill="#0F4698" opacity="0.35" />
      <path d="M22 127C22 104 33 91 48 91C63 91 74 104 74 127C74 132 22 132 22 127Z" fill="url(#abtPersonSideL)" />

      <circle cx="134" cy="70" r="15.5" fill="url(#abtPersonSideR)" />
      <path d="M124 61C128 56 139 56 144 61C139 64 130 64 124 61Z" fill="#0D428F" opacity="0.35" />
      <path d="M108 127C108 104 119 91 134 91C149 91 160 104 160 127C160 132 108 132 108 127Z" fill="url(#abtPersonSideR)" />
    </g>

    {/* Center Lead Member */}
    <g filter="url(#abtTeamShadow)">
      <circle cx="91" cy="74" r="18" fill="url(#abtPersonHeadCenter)" />
      <path d="M77 65C82 55 101 55 106 66C100 62 84 62 77 65Z" fill="#0E2E68" />
      <path d="M58 136C58 110 72 95 91 95C110 95 124 110 124 136C124 142 58 142 58 136Z" fill="url(#abtPersonCenterBody)" />
    </g>
  </svg>
);

export const AboutGiftStoryIllustration: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 164 138" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <defs>
      <linearGradient id="abtGiftBody" x1="40" y1="54" x2="124" y2="118" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="65%" stopColor="#EDF5FE" />
        <stop offset="100%" stopColor="#D3E7FC" />
      </linearGradient>
      <linearGradient id="abtGiftRib" x1="68" y1="20" x2="96" y2="118" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#72CCFF" />
        <stop offset="52%" stopColor="#1D94F3" />
        <stop offset="100%" stopColor="#0D6ECA" />
      </linearGradient>
      <filter id="abtGiftShadow" x="-18%" y="-18%" width="140%" height="145%">
        <feDropShadow dx="0" dy="7" stdDeviation="5.5" floodColor="#8AB2DF" floodOpacity="0.44" />
      </filter>
    </defs>

    <ellipse cx="82" cy="121" rx="48" ry="8" fill="#BDDAFA" opacity="0.7" />

    <g filter="url(#abtGiftShadow)">
      <rect x="40" y="54" width="84" height="62" rx="11" fill="url(#abtGiftBody)" />
      <rect x="74" y="54" width="16" height="62" fill="url(#abtGiftRib)" />
      <rect x="33" y="40" width="98" height="20" rx="8" fill="#FFFFFF" stroke="#DCEBFC" strokeWidth="1.2" />
      <rect x="73" y="40" width="18" height="20" rx="3" fill="url(#abtGiftRib)" />
      <path d="M78 41C63 41 44 32 45 21C46 12 58 9 67 16C74 21 77 31 78 41Z" fill="url(#abtGiftRib)" />
      <path d="M86 41C101 41 120 32 119 21C118 12 106 9 97 16C90 21 87 31 86 41Z" fill="url(#abtGiftRib)" />
      <rect x="73" y="32" width="18" height="11" rx="5.5" fill="#2A9AF5" />
    </g>

    {/* Floating hearts & 4-point sparkles matching reference */}
    <path d="M26 70C23.5 70 21.5 71.5 20.7 73.4C19.9 71.5 17.9 70 15.4 70C11.7 70 9.1 72.9 9.1 76.7C9.1 82.8 17.1 88.2 20.7 90.6C24.3 88.2 32.3 82.8 32.3 76.7C32.3 72.9 29.7 70 26 70Z" fill="#52BAFF" />
    <path d="M144 74C142 74 140.4 75.2 139.8 76.7C139.2 75.2 137.6 74 135.6 74C132.6 74 130.5 76.3 130.5 79.4C130.5 84.3 136.9 88.6 139.8 90.6C142.7 88.6 149.1 84.3 149.1 79.4C149.1 76.3 147 74 144 74Z" fill="#52BAFF" />
    <path d="M22 25L24.5 31L30.5 33.5L24.5 36L22 42L19.5 36L13.5 33.5L19.5 31L22 25Z" fill="#76CEFF" />
    <path d="M140 24L142.5 30L148.5 32.5L142.5 35L140 41L137.5 35L131.5 32.5L137.5 30L140 24Z" fill="#76CEFF" />
  </svg>
);

export const AboutOfferPhoneCakeIllustration: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 164 142" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <defs>
      <linearGradient id="abtPhoneShell" x1="36" y1="18" x2="122" y2="126" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="100%" stopColor="#DCECFB" />
      </linearGradient>
      <linearGradient id="abtPhoneScreen" x1="50" y1="28" x2="108" y2="114" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#B8E0FF" />
        <stop offset="55%" stopColor="#43A7F8" />
        <stop offset="100%" stopColor="#1B7EE0" />
      </linearGradient>
      <filter id="abtOfferShadow" x="-18%" y="-18%" width="142%" height="145%">
        <feDropShadow dx="0" dy="7" stdDeviation="5.5" floodColor="#8AB2DF" floodOpacity="0.44" />
      </filter>
    </defs>

    <ellipse cx="80" cy="127" rx="44" ry="7.5" fill="#BDDAFA" opacity="0.68" />

    {/* Playful splash accents */}
    <path d="M22 44L32 54" stroke="#6AC6FF" strokeWidth="3.8" strokeLinecap="round" />
    <path d="M16 58L28 62" stroke="#6AC6FF" strokeWidth="3.2" strokeLinecap="round" />
    <path d="M134 86L146 82" stroke="#6AC6FF" strokeWidth="3.5" strokeLinecap="round" />
    <path d="M132 98L142 99" stroke="#6AC6FF" strokeWidth="3" strokeLinecap="round" />

    <g filter="url(#abtOfferShadow)" transform="rotate(-7 82 72)">
      <rect x="42" y="18" width="76" height="108" rx="16" fill="url(#abtPhoneShell)" stroke="#CBE1F8" strokeWidth="1.5" />
      <rect x="49" y="26" width="62" height="90" rx="10" fill="url(#abtPhoneScreen)" />
      {/* Cake inside screen */}
      <ellipse cx="80" cy="100" rx="25" ry="5" fill="#DDF0FF" />
      <path d="M58 76C58 71 102 71 102 76V96C102 101 58 101 58 96V76Z" fill="#FFFFFF" />
      <path d="M58 76Q64 83 70 77T82 78T94 77T102 76V73C102 77 58 77 58 73Z" fill="#70C7FF" />
      <path d="M58 88Q64 93 70 88T82 89T94 88T102 88" stroke="#67C0FF" strokeWidth="2.2" fill="none" />
      {[68, 76, 84, 92].map((cx) => (
        <g key={cx}>
          <rect x={cx - 1.8} y="56" width="3.6" height="16" rx="1.8" fill="#63BEFF" />
          <path d={`M${cx} 48C${cx + 2.5} 52 ${cx + 2.5} 55 ${cx} 56C${cx - 2.5} 55 ${cx - 2.5} 52 ${cx} 48Z`} fill="#FFCA48" />
        </g>
      ))}
    </g>

    {/* Overlapping glossy blue heart badge */}
    <g filter="url(#abtOfferShadow)">
      <circle cx="122" cy="40" r="19" fill="#FFFFFF" stroke="#E0EEFC" strokeWidth="1.4" />
      <path
        d="M128.5 31C126.1 31 124.1 32.5 123 34.4C121.9 32.5 119.9 31 117.5 31C113.8 31 111.2 33.9 111.2 37.7C111.2 43.8 119.2 49.2 123 51.6C126.8 49.2 134.8 43.8 134.8 37.7C134.8 33.9 132.2 31 128.5 31Z"
        fill="#2496F2"
      />
    </g>
  </svg>
);

export const AboutMissionTargetIllustration: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 156 136" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <defs>
      <linearGradient id="abtTargetOuter" x1="36" y1="26" x2="112" y2="114" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#66C5FF" />
        <stop offset="58%" stopColor="#1B8CEE" />
        <stop offset="100%" stopColor="#0C62BE" />
      </linearGradient>
      <filter id="abtTargetShadow" x="-18%" y="-18%" width="142%" height="145%">
        <feDropShadow dx="0" dy="7" stdDeviation="5.5" floodColor="#8AB2DF" floodOpacity="0.44" />
      </filter>
    </defs>

    <ellipse cx="78" cy="118" rx="40" ry="7.5" fill="#BDDAFA" opacity="0.7" />
    <path d="M22 46L32 54" stroke="#6AC6FF" strokeWidth="3.8" strokeLinecap="round" />
    <path d="M16 62L28 65" stroke="#6AC6FF" strokeWidth="3.2" strokeLinecap="round" />

    <g filter="url(#abtTargetShadow)">
      <ellipse cx="74" cy="74" rx="40" ry="43" fill="url(#abtTargetOuter)" />
      <ellipse cx="72" cy="74" rx="31" ry="34" fill="#FFFFFF" />
      <ellipse cx="71" cy="74" rx="21" ry="23" fill="#2CA6FB" />
      <ellipse cx="70" cy="74" rx="11" ry="12" fill="#FFFFFF" />
      <circle cx="70" cy="74" r="5" fill="#128DF0" />

      {/* Dart arrow hitting bullseye */}
      <path d="M71 73L120 26" stroke="#1888E8" strokeWidth="5" strokeLinecap="round" />
      <path d="M114 32L118 16L129 22L123 31Z" fill="#4DB8FF" />
      <path d="M114 32L123 31L132 39L116 39Z" fill="#0F74D4" />
    </g>
  </svg>
);

export const AboutWhyShieldIllustration: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 156 142" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <defs>
      <linearGradient id="abtShieldGrad" x1="36" y1="22" x2="118" y2="122" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#6EC8FF" />
        <stop offset="55%" stopColor="#1D92F2" />
        <stop offset="100%" stopColor="#0D68C4" />
      </linearGradient>
      <filter id="abtShieldShadow" x="-18%" y="-18%" width="142%" height="145%">
        <feDropShadow dx="0" dy="7" stdDeviation="5.5" floodColor="#8AB2DF" floodOpacity="0.44" />
      </filter>
    </defs>

    <ellipse cx="78" cy="123" rx="38" ry="7.5" fill="#BDDAFA" opacity="0.7" />

    <g filter="url(#abtShieldShadow)">
      <path
        d="M78 20L120 35V69C120 96 102 114 78 123C54 114 36 96 36 69V35L78 20Z"
        fill="#EAF4FF"
        stroke="#FFFFFF"
        strokeWidth="2.4"
      />
      <path
        d="M78 27L113 40V68.5C113 91 98 106.5 78 114.5C58 106.5 43 91 43 68.5V40L78 27Z"
        fill="url(#abtShieldGrad)"
      />
      <path
        d="M78 46L84.4 59L98.8 61.1L88.4 71.2L90.8 85.5L78 78.8L65.2 85.5L67.6 71.2L57.2 61.1L71.6 59L78 46Z"
        fill="#FFFFFF"
      />
    </g>

    <path d="M126 16C123.8 16 122 17.3 121.3 19C120.6 17.3 118.8 16 116.6 16C113.3 16 111 18.6 111 22C111 27.4 118.1 32.2 121.3 34.4C124.5 32.2 131.6 27.4 131.6 22C131.6 18.6 129.3 16 126 16Z" fill="#5EC2FF" />
  </svg>
);

export const AboutRibbonHeartBannerIllustration: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 180 112" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <defs>
      <linearGradient id="abtRibStream" x1="16" y1="68" x2="164" y2="36" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#9EDBFF" />
        <stop offset="50%" stopColor="#2698F3" />
        <stop offset="100%" stopColor="#84D3FF" />
      </linearGradient>
      <linearGradient id="abtRibHeart" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#84D5FF" />
        <stop offset="55%" stopColor="#2494F0" />
        <stop offset="100%" stopColor="#0C68C4" />
      </linearGradient>
      <filter id="abtRibShadow" x="-18%" y="-18%" width="142%" height="145%">
        <feDropShadow dx="0" dy="5" stdDeviation="4" floodColor="#7DAFE4" floodOpacity="0.4" />
      </filter>
    </defs>

    {/* Flowing ribbon loop forming a heart */}
    <path
      d="M16 74C38 80 56 76 74 62C92 48 102 36 102 26C102 18 92 16 86 24C80 16 70 18 70 26C70 40 94 56 116 66C136 75 152 72 166 56"
      stroke="url(#abtRibStream)"
      strokeWidth="6.5"
      strokeLinecap="round"
      fill="none"
    />

    {/* Left & right glossy blue hearts */}
    <g filter="url(#abtRibShadow)">
      <g transform="translate(22 46) rotate(-14)">
        <path
          d="M21 3.4C18.1 3.4 15.7 5 14.6 7.4C13.5 5 11.1 3.4 8.2 3.4C3.8 3.4 0.8 6.8 0.8 11.3C0.8 18.5 10.3 25 14.6 27.9C18.9 25 28.4 18.5 28.4 11.3C28.4 6.8 25.4 3.4 21 3.4Z"
          fill="url(#abtRibHeart)"
        />
        <ellipse cx="7.6" cy="9.6" rx="3.1" ry="1.7" transform="rotate(-24 7.6 9.6)" fill="#D6F2FF" opacity="0.74" />
      </g>

      <g transform="translate(128 52) rotate(12)">
        <path
          d="M18.5 3C16 3 13.8 4.4 12.9 6.5C12 4.4 9.8 3 7.3 3C3.4 3 0.7 6 0.7 9.9C0.7 16.2 9.1 21.9 12.9 24.4C16.7 21.9 25.1 16.2 25.1 9.9C25.1 6 22.4 3 18.5 3Z"
          fill="url(#abtRibHeart)"
        />
        <ellipse cx="6.8" cy="8.4" rx="2.7" ry="1.5" transform="rotate(-24 6.8 8.4)" fill="#D6F2FF" opacity="0.74" />
      </g>
    </g>

    {/* Soft ambient small hearts */}
    <path d="M56 26C54.6 26 53.5 26.8 53 27.9C52.5 26.8 51.4 26 50 26C48 26 46.5 27.6 46.5 29.7C46.5 33 50.9 35.9 53 37.3C55.1 35.9 59.5 33 59.5 29.7C59.5 27.6 58 26 56 26Z" fill="#B5DCFF" />
    <path d="M135 28C133.6 28 132.5 28.8 132 29.9C131.5 28.8 130.4 28 129 28C127 28 125.5 29.6 125.5 31.7C125.5 35 129.9 37.9 132 39.3C134.1 37.9 138.5 35 138.5 31.7C138.5 29.6 137 28 135 28Z" fill="#B5DCFF" />
  </svg>
);

export const ComingUpCalendarHeadingIcon: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <rect x="4" y="6.5" width="24" height="21.5" rx="5.5" stroke="#188CF2" strokeWidth="2.4" fill="#F2F8FF" />
    <path d="M4 12.5H28" stroke="#188CF2" strokeWidth="2.2" />
    <path d="M10.5 3.5V8" stroke="#188CF2" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M21.5 3.5V8" stroke="#188CF2" strokeWidth="2.4" strokeLinecap="round" />
    <path
      d="M16 15.2L17.4 18L20.5 18.45L18.25 20.65L18.78 23.75L16 22.28L13.22 23.75L13.75 20.65L11.5 18.45L14.6 18L16 15.2Z"
      fill="#188CF2"
    />
  </svg>
);

export const ComingUpBirthdayCakeIcon: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <defs>
      <linearGradient id="cuCakeBody" x1="12" y1="26" x2="44" y2="46" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#66C6FF" />
        <stop offset="60%" stopColor="#1D92F2" />
        <stop offset="100%" stopColor="#0E6DCE" />
      </linearGradient>
      <linearGradient id="cuCakeTop" x1="14" y1="22" x2="42" y2="33" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#A8E2FF" />
        <stop offset="100%" stopColor="#46AEFC" />
      </linearGradient>
    </defs>
    <ellipse cx="28" cy="46.5" rx="18.5" ry="3.2" fill="#A5D2FA" />
    <rect x="12" y="25.5" width="32" height="19.5" rx="5.5" fill="url(#cuCakeBody)" />
    <path d="M12 27.5C12 25 14 23.5 17 23.5H39C42 23.5 44 25 44 27.5V30.5C41.5 33.2 38.2 33 36.2 30.8C34.1 33.2 30.4 33.2 28 30.6C25.6 33.2 21.9 33.2 19.8 30.8C17.8 33 14.5 33.2 12 30.5V27.5Z" fill="url(#cuCakeTop)" />
    {[19.5, 28, 36.5].map((cx) => (
      <g key={cx}>
        <rect x={cx - 1.5} y="15.5" width="3" height="8.5" rx="1.5" fill="#46B4FF" />
        <path
          d={`M${cx} 9.8C${cx + 2.2} 12.2 ${cx + 2.2} 14.6 ${cx} 15.6C${cx - 2.2} 14.6 ${cx - 2.2} 12.2 ${cx} 9.8Z`}
          fill="#4CC3FF"
        />
        <circle cx={cx} cy="13.4" r="0.9" fill="#E3F6FF" />
      </g>
    ))}
  </svg>
);

export const ComingUpAnniversaryRingsIcon: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <defs>
      <linearGradient id="cuRingGrad" x1="12" y1="22" x2="44" y2="46" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#6ECBFF" />
        <stop offset="55%" stopColor="#2094F3" />
        <stop offset="100%" stopColor="#0E6DCE" />
      </linearGradient>
    </defs>
    <circle cx="22.5" cy="34.5" r="10.5" stroke="url(#cuRingGrad)" strokeWidth="4.2" fill="none" />
    <circle cx="33.5" cy="34.5" r="10.5" stroke="#5AC0FF" strokeWidth="4.2" fill="none" opacity="0.92" />
    <path
      d="M32.6 11.5C30.4 11.5 28.7 12.8 28 14.6C27.3 12.8 25.6 11.5 23.4 11.5C20.2 11.5 18 14 18 17.3C18 22.4 24.9 27.1 28 29.2C31.1 27.1 38 22.4 38 17.3C38 14 35.8 11.5 32.6 11.5Z"
      fill="url(#cuRingGrad)"
    />
    <ellipse cx="23.2" cy="16" rx="2.1" ry="1.1" transform="rotate(-24 23.2 16)" fill="#CBEFFF" opacity="0.85" />
  </svg>
);

export const ComingUpFriendStarIcon: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <defs>
      <linearGradient id="cuStarGrad" x1="14" y1="10" x2="42" y2="46" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#82D7FF" />
        <stop offset="52%" stopColor="#2699F5" />
        <stop offset="100%" stopColor="#0E70D0" />
      </linearGradient>
    </defs>
    <path
      d="M28 9.8C29.1 9.8 30.1 10.4 30.6 11.4L35.2 20.6L45.3 22.1C47.4 22.4 48.2 25 46.7 26.5L39.4 33.6L41.1 43.7C41.5 45.8 39.3 47.4 37.4 46.4L28 41.5L18.6 46.4C16.7 47.4 14.5 45.8 14.9 43.7L16.6 33.6L9.3 26.5C7.8 25 8.6 22.4 10.7 22.1L20.8 20.6L25.4 11.4C25.9 10.4 26.9 9.8 28 9.8Z"
      fill="url(#cuStarGrad)"
    />
    <path d="M27.8 14.2L23.5 21.8L29.5 20.4L27.8 14.2Z" fill="#B5E8FF" opacity="0.55" />
  </svg>
);

export const ComingUpPartyPopperIcon: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <defs>
      <linearGradient id="cuPopperCone" x1="12" y1="24" x2="31" y2="44" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#6ECBFF" />
        <stop offset="60%" stopColor="#1E91F0" />
        <stop offset="100%" stopColor="#0D69C8" />
      </linearGradient>
    </defs>
    {/* Cone */}
    <path d="M12.5 43.5L20 21L35 36L12.5 43.5Z" fill="url(#cuPopperCone)" stroke="#1584E4" strokeWidth="1.2" strokeLinejoin="round" />
    <path d="M18.2 26.4L29.6 37.8" stroke="#9CE0FF" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M15.4 34.4L21.6 40.6" stroke="#9CE0FF" strokeWidth="2.1" strokeLinecap="round" />
    {/* Confetti bursts */}
    <path d="M29.5 21C31 16 34 13.5 38 12.5" stroke="#4BB6FF" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M35.5 25.5C39 24.2 42 22.2 44.5 19" stroke="#2494F0" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M38.5 32.5C41.5 33 44.2 32.5 46.8 31" stroke="#6AC7FF" strokeWidth="2.4" strokeLinecap="round" />
    <circle cx="29" cy="12" r="2" fill="#63C3FF" />
    <circle cx="44" cy="26" r="2" fill="#2A9BF5" />
    <circle cx="40.5" cy="15.5" r="1.6" fill="#8CD8FF" />
    <rect x="33" y="18" width="4" height="2.4" rx="1" transform="rotate(-32 33 18)" fill="#188AF0" />
    <rect x="42" y="34" width="4" height="2.4" rx="1" transform="rotate(24 42 34)" fill="#58BDFF" />
  </svg>
);

export const ComingUpGiftSparkleIcon: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <defs>
      <linearGradient id="cuGiftBox" x1="14" y1="22" x2="42" y2="45" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#77D0FF" />
        <stop offset="58%" stopColor="#1D92F2" />
        <stop offset="100%" stopColor="#0D68C4" />
      </linearGradient>
    </defs>
    <rect x="13" y="25" width="30" height="20" rx="5" fill="url(#cuGiftBox)" />
    <rect x="11" y="19" width="34" height="8" rx="3.5" fill="#5FC3FF" />
    <rect x="25.5" y="19" width="5" height="26" fill="#DDF3FF" />
    <path d="M27.5 19C22.5 19 18 15.5 19 12.2C20 9.4 24.4 9.5 27.5 15.5Z" fill="#2A9AF5" />
    <path d="M28.5 19C33.5 19 38 15.5 37 12.2C36 9.4 31.6 9.5 28.5 15.5Z" fill="#2A9AF5" />
  </svg>
);

export const ComingUpFamilyHomeIcon: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <defs>
      <linearGradient id="cuFamilyRoof" x1="12" y1="14" x2="44" y2="30" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#72CDFF" />
        <stop offset="100%" stopColor="#1280E4" />
      </linearGradient>
    </defs>
    <path d="M14 26L28 14L42 26V43C42 44.7 40.7 46 39 46H17C15.3 46 14 44.7 14 43V26Z" fill="#E8F4FF" stroke="#85C7FC" strokeWidth="1.6" />
    <path d="M10 27L28 12L46 27" stroke="url(#cuFamilyRoof)" strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M31.6 28.5C30 28.5 28.7 29.5 28 30.8C27.3 29.5 26 28.5 24.4 28.5C22 28.5 20.4 30.4 20.4 32.8C20.4 36.7 25.6 40.2 28 41.8C30.4 40.2 35.6 36.7 35.6 32.8C35.6 30.4 34 28.5 31.6 28.5Z" fill="#1E91F2" />
  </svg>
);

export const ComingUpEventsCalendarIcon: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <rect x="12" y="14" width="32" height="30" rx="6" fill="#F2F8FF" stroke="#7FC4FC" strokeWidth="2" />
    <path d="M12 20C12 16.7 14.7 14 18 14H38C41.3 14 44 16.7 44 20V23H12V20Z" fill="#1E91F2" />
    <rect x="19" y="10" width="3.5" height="7.5" rx="1.75" fill="#1E91F2" />
    <rect x="33.5" y="10" width="3.5" height="7.5" rx="1.75" fill="#1E91F2" />
    <path d="M28 27L30.2 31.4L35 32.1L31.5 35.5L32.3 40.2L28 38L23.7 40.2L24.5 35.5L21 32.1L25.8 31.4L28 27Z" fill="#2A9BF6" />
  </svg>
);

export const ComingUpGreetingsEnvelopeIcon: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <rect x="10" y="17" width="36" height="24" rx="5.5" fill="#EBF5FF" stroke="#5FB7FF" strokeWidth="2" />
    <path d="M12 19L28 31L44 19" stroke="#2294F3" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M31.5 27C30 27 28.8 27.9 28 29C27.2 27.9 26 27 24.5 27C22.4 27 21 28.6 21 30.8C21 34.1 25.8 37.3 28 38.7C30.2 37.3 35 34.1 35 30.8C35 28.6 33.6 27 31.5 27Z" fill="#188CF2" />
  </svg>
);

export const ComingUpMemoriesCameraIcon: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <rect x="12" y="13" width="32" height="30" rx="5.5" fill="#FFFFFF" stroke="#9ACAF8" strokeWidth="1.8" />
    <rect x="16" y="17" width="24" height="17" rx="3" fill="#CBE6FF" />
    <path d="M16 34L23 25L29 31L34 26L40 34H16Z" fill="#2A9AF5" />
    <circle cx="34" cy="22" r="2.4" fill="#6AC8FF" />
    <rect x="20" y="37.5" width="16" height="2.4" rx="1.2" fill="#A6CEF6" />
  </svg>
);

export const ComingUpEmotionsHeartIcon: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <defs>
      <linearGradient id="cuHeartGrad" x1="14" y1="14" x2="42" y2="44" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#7AD1FF" />
        <stop offset="55%" stopColor="#1F92F2" />
        <stop offset="100%" stopColor="#0C69C8" />
      </linearGradient>
    </defs>
    <path
      d="M36 14C32.2 14 29.5 16.1 28 19.2C26.5 16.1 23.8 14 20 14C14.8 14 11 18.2 11 23.8C11 33 23.2 41.3 28 44.6C32.8 41.3 45 33 45 23.8C45 18.2 41.2 14 36 14Z"
      fill="url(#cuHeartGrad)"
    />
    <ellipse cx="19.5" cy="22" rx="4" ry="2.2" transform="rotate(-26 19.5 22)" fill="#D8F3FF" opacity="0.72" />
  </svg>
);

export const ComingUpAchievementTrophyIcon: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <defs>
      <linearGradient id="cuMedalGrad" x1="16" y1="12" x2="40" y2="44" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#7CD2FF" />
        <stop offset="55%" stopColor="#1E91F0" />
        <stop offset="100%" stopColor="#0C68C6" />
      </linearGradient>
    </defs>
    <path d="M21 10H35L32 23H24L21 10Z" fill="#6EC7FF" />
    <circle cx="28" cy="31" r="12.5" fill="url(#cuMedalGrad)" stroke="#E3F2FF" strokeWidth="1.8" />
    <path d="M28 24L30 28L34.4 28.6L31.2 31.7L32 36L28 33.9L24 36L24.8 31.7L21.6 28.6L26 28L28 24Z" fill="#FFFFFF" />
  </svg>
);

export const AddReminderHeaderIllustration: React.FC<{className?: string}> = ({className = ''}) => (
  <svg viewBox="0 0 184 134" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
    <defs>
      <linearGradient id="arCalHead" x1="42" y1="18" x2="128" y2="46" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#7CD5FF" />
        <stop offset="55%" stopColor="#2698F3" />
        <stop offset="100%" stopColor="#0F71D4" />
      </linearGradient>
      <linearGradient id="arCalSheet" x1="46" y1="40" x2="132" y2="112" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="72%" stopColor="#EAF4FF" />
        <stop offset="100%" stopColor="#D6E9FD" />
      </linearGradient>
      <linearGradient id="arStarGrad" x1="72" y1="52" x2="104" y2="90" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#82D8FF" />
        <stop offset="55%" stopColor="#2494F0" />
        <stop offset="100%" stopColor="#0F6FD2" />
      </linearGradient>
      <linearGradient id="arBellGrad" x1="116" y1="42" x2="162" y2="98" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#8EE0FF" />
        <stop offset="52%" stopColor="#2A9BF6" />
        <stop offset="100%" stopColor="#0E70D2" />
      </linearGradient>
      <filter id="arSoftShadow" x="-15%" y="-15%" width="140%" height="145%">
        <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#7DAFE4" floodOpacity="0.4" />
      </filter>
    </defs>

    {/* Ground soft glow shadow */}
    <ellipse cx="96" cy="118" rx="54" ry="8" fill="#BCD9F8" opacity="0.72" />

    {/* Motion curve accents matching Add Reminder screenshot */}
    <path d="M24 38C28 32 34 28 40 27" stroke="#6AC7FF" strokeWidth="3.2" strokeLinecap="round" />
    <path d="M18 52C21 47 26 44 31 43" stroke="#85D4FF" strokeWidth="2.6" strokeLinecap="round" />
    <circle cx="156" cy="24" r="3" fill="#6AC7FF" />
    <path d="M162 48C166 53 168 59 167 66" stroke="#6AC7FF" strokeWidth="2.8" strokeLinecap="round" />

    {/* Tilted 3D Star Calendar */}
    <g transform="rotate(-8 88 64)" filter="url(#arSoftShadow)">
      <rect x="40" y="24" width="90" height="84" rx="18" fill="url(#arCalSheet)" stroke="#FFFFFF" strokeWidth="2" />
      <path d="M40 42C40 32.1 48.1 24 58 24H112C121.9 24 130 32.1 130 42V48H40V42Z" fill="url(#arCalHead)" />
      {/* Binding rings */}
      <rect x="59" y="13" width="9" height="19" rx="4.5" fill="#7FD7FF" stroke="#FFFFFF" strokeWidth="1.6" />
      <rect x="102" y="13" width="9" height="19" rx="4.5" fill="#7FD7FF" stroke="#FFFFFF" strokeWidth="1.6" />
      {/* Center glossy blue star */}
      <path
        d="M85 57L90.4 68L102.5 69.8L93.8 78.3L95.8 90.3L85 84.6L74.2 90.3L76.2 78.3L67.5 69.8L79.6 68L85 57Z"
        fill="url(#arStarGrad)"
      />
      <path d="M84.6 62L79.8 71L86.4 69.6L84.6 62Z" fill="#BFEAFF" opacity="0.58" />
    </g>

    {/* Overlapping Glossy Notification Bell */}
    <g transform="translate(106 42) rotate(12)" filter="url(#arSoftShadow)">
      <circle cx="28" cy="8" r="4.5" fill="#7AD4FF" />
      <path
        d="M28 11C17.5 11 11 18.8 11 29.5V39L5 46.5C4.2 47.6 5 49.2 6.4 49.2H49.6C51 49.2 51.8 47.6 51 46.5L45 39V29.5C45 18.8 38.5 11 28 11Z"
        fill="url(#arBellGrad)"
      />
      <path d="M21 51.5C22.4 55.2 25 57 28 57C31 57 33.6 55.2 35 51.5H21Z" fill="#188AF0" />
      <ellipse cx="19" cy="24" rx="3.2" ry="6.5" transform="rotate(-14 19 24)" fill="#BCEBFF" opacity="0.6" />
    </g>
  </svg>
);
