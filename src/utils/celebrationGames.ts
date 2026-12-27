import type {
  AudioConfig,
  BalloonCountOption,
  BalloonGameConfig,
  BalloonItem,
  BalloonSlide,
  CanvasPage,
  ScratchGameConfig,
  ScratchSlide,
  ScratchSurfaceTheme,
  SurpriseContent,
  SurpriseContentType,
} from './editorTypes';

export const BALLOON_PALETTE: ReadonlyArray<{color: string; accent: string; name: string}> = [
  {color: '#FF7EB6', accent: '#FFD1E6', name: 'Blush Pink'},
  {color: '#5EB8FF', accent: '#CBE7FF', name: 'Icy Blue'},
  {color: '#B58CFF', accent: '#E5D6FF', name: 'Lavender'},
  {color: '#FFD166', accent: '#FFF1C2', name: 'Butter Gold'},
  {color: '#5EEAD4', accent: '#CCFBF1', name: 'Mint Aqua'},
  {color: '#FF9E7D', accent: '#FFE0D4', name: 'Soft Peach'},
  {color: '#F472B6', accent: '#FCE7F3', name: 'Berry Rose'},
  {color: '#60A5FA', accent: '#DBEAFE', name: 'Sky Pulse'},
  {color: '#A3E635', accent: '#ECFCCB', name: 'Fresh Lime'},
] as const;

export const SURPRISE_TYPE_META: Record<
  SurpriseContentType,
  {label: string; shortLabel: string; emoji: string}
> = {
  text: {label: 'Personal Message', shortLabel: 'Message', emoji: '💌'},
  photo: {label: 'Photograph', shortLabel: 'Photo', emoji: '📸'},
  video: {label: 'Video Memory', shortLabel: 'Video', emoji: '🎬'},
  audio: {label: 'Audio Recording', shortLabel: 'Audio', emoji: '🎵'},
  gift: {label: 'Special Gift Reveal', shortLabel: 'Gift', emoji: '🎁'},
  memory: {label: 'Personal Memory', shortLabel: 'Memory', emoji: '✨'},
  promise: {label: 'Promise or Wish', shortLabel: 'Promise', emoji: '💫'},
};

export const SCRATCH_THEME_OPTIONS: ReadonlyArray<{
  id: ScratchSurfaceTheme;
  label: string;
  previewCss: string;
  textColor: string;
}> = [
  {
    id: 'gold',
    label: 'Gold',
    previewCss: 'linear-gradient(135deg, #D49A1A 0%, #F7DC79 38%, #C68B12 72%, #FCE89C 100%)',
    textColor: '#5B3D00',
  },
  {
    id: 'silver',
    label: 'Silver',
    previewCss: 'linear-gradient(135deg, #9AA9BA 0%, #E7EEF5 40%, #96A7B8 72%, #F4F7FA 100%)',
    textColor: '#2B3E54',
  },
  {
    id: 'romantic-pink',
    label: 'Romantic Pink',
    previewCss: 'linear-gradient(135deg, #F472B6 0%, #FBCFE8 45%, #EC4899 80%, #FFD6E8 100%)',
    textColor: '#7A1647',
  },
  {
    id: 'icy-blue',
    label: 'Icy Blue',
    previewCss: 'linear-gradient(135deg, #3898FF 0%, #BFE3FF 45%, #0B7AF4 82%, #DCF0FF 100%)',
    textColor: '#063B8A',
  },
  {
    id: 'birthday-confetti',
    label: 'Confetti',
    previewCss: 'linear-gradient(135deg, #60A5FA 0%, #F472B6 50%, #FBBF24 100%)',
    textColor: '#102342',
  },
  {
    id: 'custom',
    label: 'Custom',
    previewCss: 'linear-gradient(135deg, #7C3AED 0%, #C4B5FD 55%, #6366F1 100%)',
    textColor: '#FFFFFF',
  },
];

export const DEFAULT_BALLOON_INSTRUCTIONS =
  "Six balloons, six little surprises. Pop every balloon and discover what's waiting for you!";

export const DEFAULT_SCRATCH_INSTRUCTIONS =
  'Something special is hidden here. Scratch to discover your surprise!';

export function createUniqueGameId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

const STARTER_BALLOON_SURPRISES: Array<Omit<SurpriseContent, 'id'>> = [
  {
    type: 'text',
    title: 'A Little Note',
    message: 'Every room feels warmer and brighter simply because you are in it. Happy Birthday!',
    senderName: 'With all my love',
  },
  {
    type: 'memory',
    title: 'Favorite Memory',
    message: 'Thinking back to all the laughter, late-night talks, and unforgettable adventures we shared this year.',
    mediaCaption: 'Add your favorite photo together here',
  },
  {
    type: 'audio',
    title: 'Voice Wish',
    message: 'Tap edit to attach a personal voice wish or favorite birthday song clip.',
  },
  {
    type: 'video',
    title: 'Video Moment',
    message: 'Attach a short birthday video clip to make this balloon extra unforgettable.',
  },
  {
    type: 'promise',
    title: 'A Special Promise',
    message: 'I promise we will celebrate your next milestone with cake, coffee, and a brand-new adventure of your choice.',
    senderName: 'Always cheering for you',
  },
  {
    type: 'gift',
    title: 'Final Surprise Gift!',
    message: 'You unlocked a birthday treat! Dinner and dessert on me whenever you pick the date.',
    couponCode: 'BDAY-TREAT',
  },
  {
    type: 'text',
    title: 'Extra Sparkle',
    message: 'May this new chapter bring calm mornings, bold dreams, and endless reasons to smile.',
  },
  {
    type: 'promise',
    title: 'Weekend Getaway',
    message: 'One spontaneous day trip of your choice — snacks, playlist, and photos included!',
  },
  {
    type: 'gift',
    title: 'Bonus Birthday Wish',
    message: 'Close your eyes, make one more wish, and know how deeply you are appreciated.',
    couponCode: 'MAKE-A-WISH',
  },
];

export function createDefaultBalloonItem(index: number): BalloonItem {
  const palette = BALLOON_PALETTE[index % BALLOON_PALETTE.length];
  const starter = STARTER_BALLOON_SURPRISES[index % STARTER_BALLOON_SURPRISES.length];
  return {
    id: createUniqueGameId('balloon'),
    label: `Balloon ${index + 1}`,
    color: palette.color,
    accentColor: palette.accent,
    surprise: {
      ...starter,
      id: createUniqueGameId('surprise'),
    },
  };
}

export function createDefaultBalloonSlide(
  slideNumber = 1,
  balloonCount: BalloonCountOption = 6,
): BalloonSlide {
  const balloons = Array.from({length: balloonCount}, (_, idx) =>
    createDefaultBalloonItem(idx),
  );
  return {
    id: createUniqueGameId('bslide'),
    title: slideNumber === 1 ? 'Pop Your Surprises' : `Balloon Round ${slideNumber}`,
    instructions:
      balloonCount === 6
        ? DEFAULT_BALLOON_INSTRUCTIONS
        : `${balloonCount} balloons, ${balloonCount} little surprises. Pop every balloon and discover what's waiting for you!`,
    balloonCount,
    background: {
      color: '#EAF3FE',
      accentColor: '#FFE1EE',
      style: 'pastel-dots',
    },
    animationStyle: 'float-gentle',
    balloons,
  };
}

export function createDefaultBalloonGameConfig(): BalloonGameConfig {
  return {
    slides: [createDefaultBalloonSlide(1, 6)],
    sounds: {
      pop: true,
      confetti: true,
      reveal: true,
    },
  };
}

export function syncBalloonCount(
  slide: BalloonSlide,
  nextCount: BalloonCountOption,
): BalloonSlide {
  if (slide.balloons.length === nextCount && slide.balloonCount === nextCount) {
    return slide;
  }
  const nextBalloons =
    nextCount > slide.balloons.length
      ? [
          ...slide.balloons,
          ...Array.from({length: nextCount - slide.balloons.length}, (_, offset) =>
            createDefaultBalloonItem(slide.balloons.length + offset),
          ),
        ]
      : slide.balloons.slice(0, nextCount);

  return {
    ...slide,
    balloonCount: nextCount,
    balloons: nextBalloons,
  };
}

export function duplicateBalloonSlide(slide: BalloonSlide): BalloonSlide {
  return {
    ...slide,
    id: createUniqueGameId('bslide'),
    title: `${slide.title} Copy`,
    background: {...slide.background},
    balloons: slide.balloons.map((b) => ({
      ...b,
      id: createUniqueGameId('balloon'),
      surprise: {
        ...b.surprise,
        id: createUniqueGameId('surprise'),
      },
    })),
  };
}

export function createDefaultScratchSlide(
  slideNumber = 1,
  theme: ScratchSurfaceTheme = 'gold',
): ScratchSlide {
  const presets: Record<number, {title: string; surprise: Omit<SurpriseContent, 'id'>}> = {
    1: {
      title: 'Golden Birthday Reveal',
      surprise: {
        type: 'gift',
        title: 'A Special Birthday Gift!',
        message: 'Congratulations! You just uncovered your birthday surprise — a special celebration dinner of your choice!',
        couponCode: 'CELEBRATE-2026',
        senderName: 'Happy Birthday!',
      },
    },
    2: {
      title: 'Hidden Memory',
      surprise: {
        type: 'memory',
        title: 'A Treasured Moment',
        message: 'Add a favorite photo here to turn this scratch card into an unforgettable memory reveal.',
        mediaCaption: 'Tap edit to attach a photo',
      },
    },
  };
  const chosen = presets[slideNumber] ?? {
    title: `Scratch Surprise ${slideNumber}`,
    surprise: {
      type: 'text' as SurpriseContentType,
      title: 'Just For You',
      message: 'You deserve every smile, every celebration, and every magical moment this year brings.',
    },
  };

  return {
    id: createUniqueGameId('sslide'),
    title: chosen.title,
    instructions: DEFAULT_SCRATCH_INSTRUCTIONS,
    surfaceTheme: theme,
    customSurfaceColor: '#7C3AED',
    customSurfaceLabel: 'Scratch Me',
    revealThreshold: 65,
    background: {
      color: '#EDF4FD',
      accentColor: '#FFF0D6',
      style: 'gradient',
    },
    animationStyle: 'confetti',
    hiddenContent: {
      ...chosen.surprise,
      id: createUniqueGameId('surprise'),
    },
  };
}

export function createDefaultScratchGameConfig(): ScratchGameConfig {
  return {
    slides: [createDefaultScratchSlide(1, 'gold')],
    sounds: {
      scratch: true,
      confetti: true,
      reveal: true,
    },
  };
}

export function duplicateScratchSlide(slide: ScratchSlide): ScratchSlide {
  return {
    ...slide,
    id: createUniqueGameId('sslide'),
    title: `${slide.title} Copy`,
    background: {...slide.background},
    hiddenContent: {
      ...slide.hiddenContent,
      id: createUniqueGameId('surprise'),
    },
  };
}

export function createBalloonGamePage(
  order: number,
  aspectRatio: {width: number; height: number},
  audio: AudioConfig,
): CanvasPage {
  return {
    id: createUniqueGameId('page-balloon'),
    name: 'Balloon Burst',
    order,
    pageType: 'balloon-burst',
    aspectRatio: {...aspectRatio},
    background: {
      color: '#EAF3FE',
      accentColor: '#FFE1EE',
      style: 'pastel-dots',
    },
    elements: [],
    audio: {...audio},
    balloonGame: createDefaultBalloonGameConfig(),
  };
}

export function createScratchGamePage(
  order: number,
  aspectRatio: {width: number; height: number},
  audio: AudioConfig,
): CanvasPage {
  return {
    id: createUniqueGameId('page-scratch'),
    name: 'Scratch Card',
    order,
    pageType: 'scratch-card',
    aspectRatio: {...aspectRatio},
    background: {
      color: '#EDF4FD',
      accentColor: '#FFF0D6',
      style: 'gradient',
    },
    elements: [],
    audio: {...audio},
    scratchGame: createDefaultScratchGameConfig(),
  };
}
