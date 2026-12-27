import valentineCouplePortrait from '../assets/images/valentine_couple_portrait_1798267597023.jpg';
import {createBalloonGamePage, createScratchGamePage} from './celebrationGames';
import type {
  CanvasElement,
  CanvasPage,
  ColorSwatchOption,
  DesignDocument,
  ImageElement,
  ShapeElement,
  TextElement,
} from './editorTypes';
import type {CelebrationTemplate} from './templates';

export const VALENTINE_TEMPLATE_ID = 'tpl-valentines-day';

/**
 * Exact swatch sequences aligned with the approved mobile reference.
 */
export const TEXT_COLOR_SWATCHES: readonly ColorSwatchOption[] = [
  {id: 'txt-crimson', hex: '#F61A4D', label: 'Crimson Pink'},
  {id: 'txt-black', hex: '#000000', label: 'Jet Black'},
  {id: 'txt-white', hex: '#FFFFFF', label: 'Pure White'},
  {id: 'txt-purple', hex: '#9E00C9', label: 'Royal Purple'},
  {id: 'txt-blue', hex: '#0C6FF9', label: 'Bright Blue'},
  {id: 'txt-orange', hex: '#FA881D', label: 'Sunset Orange'},
  {id: 'txt-yellow', hex: '#FDDD33', label: 'Golden Yellow'},
  {id: 'txt-green', hex: '#08C76E', label: 'Emerald Green'},
  {id: 'txt-mint', hex: '#1DE5C3', label: 'Mint Aqua'},
  {id: 'txt-navy', hex: '#102342', label: 'Deep Navy'},
  {id: 'txt-coral', hex: '#FF5D73', label: 'Coral Rose'},
  {id: 'txt-gold', hex: '#D49A1A', label: 'Warm Gold'},
] as const;

export const ELEMENT_COLOR_SWATCHES: readonly ColorSwatchOption[] = [
  {id: 'el-crimson', hex: '#F61A4D', label: 'Crimson Red'},
  {id: 'el-pink', hex: '#FF91B8', label: 'Blush Pink'},
  {id: 'el-purple', hex: '#9E00C9', label: 'Royal Purple'},
  {id: 'el-blue', hex: '#0C6FF9', label: 'Bright Blue'},
  {id: 'el-orange', hex: '#FA881D', label: 'Sunset Orange'},
  {id: 'el-yellow', hex: '#FDDD33', label: 'Golden Yellow'},
  {id: 'el-green', hex: '#08C76E', label: 'Emerald Green'},
  {id: 'el-mint', hex: '#1DE5C3', label: 'Mint Aqua'},
  {id: 'el-rose', hex: '#FF4E7E', label: 'Glossy Rose'},
  {id: 'el-sky', hex: '#5EB8FF', label: 'Sky Blue'},
  {id: 'el-white', hex: '#FFFFFF', label: 'Pure White'},
] as const;

export const BACKGROUND_COLOR_SWATCHES: readonly ColorSwatchOption[] = [
  {id: 'bg-hot-pink', hex: '#FF3677', label: 'Valentine Pink'},
  {id: 'bg-blush', hex: '#FFD0DF', label: 'Soft Blush'},
  {id: 'bg-lavender', hex: '#D6B8FA', label: 'Dreamy Lavender'},
  {id: 'bg-sky', hex: '#A9DCFC', label: 'Icy Sky'},
  {id: 'bg-cream', hex: '#FFF4D8', label: 'Warm Cream'},
  {id: 'bg-mint', hex: '#9EF7C4', label: 'Pastel Mint'},
  {id: 'bg-peach', hex: '#FFD3BA', label: 'Soft Peach'},
  {id: 'bg-navy', hex: '#152A4A', label: 'Midnight Navy'},
  {id: 'bg-ruby', hex: '#C2184E', label: 'Deep Ruby'},
  {id: 'bg-white', hex: '#FFFFFF', label: 'Crisp White'},
] as const;

export const BUILTIN_EDITOR_AUDIO_TRACKS = [
  {
    id: 'audio-romantic-piano',
    title: 'Romantic Candlelight Piano',
    durationLabel: '0:42',
    mood: 'Warm & Romantic',
  },
  {
    id: 'audio-bday-warm-piano',
    title: 'Warm Candlelight Piano',
    durationLabel: '0:45',
    mood: 'Gentle Celebration',
  },
  {
    id: 'audio-bday-acoustic',
    title: 'Happy Birthday Acoustic',
    durationLabel: '0:52',
    mood: 'Bright & Cheerful',
  },
  {
    id: 'audio-bday-chimes',
    title: 'Joyful Celebration Chimes',
    durationLabel: '0:38',
    mood: 'Sparkling & Soft',
  },
  {
    id: 'audio-none',
    title: 'No Background Music',
    durationLabel: 'Muted',
    mood: 'Silent',
  },
] as const;

export function createTextElement(
  partial: Partial<TextElement> & Pick<TextElement, 'id' | 'name' | 'content' | 'x' | 'y' | 'width' | 'height'>,
): TextElement {
  return {
    type: 'text',
    rotation: 0,
    opacity: 1,
    zIndex: 20,
    fontFamily: 'Poppins',
    fontSize: 16,
    fontWeight: 600,
    color: '#FFFFFF',
    bold: false,
    italic: false,
    underline: false,
    strikethrough: false,
    textAlign: 'center',
    textCase: 'none',
    letterSpacing: 0,
    lineHeight: 1.25,
    visible: true,
    ...partial,
  };
}

export function createValentineDesignDocument(
  ownerId: string | null = null,
): DesignDocument {
  const now = new Date().toISOString();
  const elements: CanvasElement[] = [
    // Bottom scalloped clouds
    {
      id: 'el-clouds',
      type: 'shape',
      name: 'Bottom Scallop Clouds',
      kind: 'cloud-scallop',
      x: 0,
      y: 86,
      width: 100,
      height: 14,
      rotation: 0,
      opacity: 1,
      zIndex: 3,
      color: '#FFC0D5',
      secondaryColor: '#FFA0C2',
      colorable: true,
      locked: true,
    },
    // Flat pastel hearts
    {
      id: 'el-heart-flat-left',
      type: 'shape',
      name: 'Soft Heart Left',
      kind: 'heart-flat',
      x: 13,
      y: 41,
      width: 9.5,
      height: 7.5,
      rotation: -14,
      opacity: 0.92,
      zIndex: 6,
      color: '#FFD1E1',
      colorable: true,
    },
    {
      id: 'el-heart-flat-right',
      type: 'shape',
      name: 'Soft Heart Right',
      kind: 'heart-flat',
      x: 80.5,
      y: 43,
      width: 10,
      height: 8,
      rotation: 12,
      opacity: 0.92,
      zIndex: 6,
      color: '#FFD1E1',
      colorable: true,
    },
    // Glossy 3D hearts around polaroid frame
    {
      id: 'el-heart-glossy-top-left',
      type: 'shape',
      name: 'Glossy Heart Top Left',
      kind: 'heart-glossy',
      x: 7,
      y: 24,
      width: 26,
      height: 20,
      rotation: -22,
      opacity: 1,
      zIndex: 7,
      color: '#F61A4D',
      secondaryColor: '#FF7FA8',
      colorable: true,
    },
    {
      id: 'el-heart-glossy-top-right',
      type: 'shape',
      name: 'Glossy Heart Top Right',
      kind: 'heart-glossy',
      x: 63,
      y: 20,
      width: 28,
      height: 21,
      rotation: 20,
      opacity: 1,
      zIndex: 7,
      color: '#F61A4D',
      secondaryColor: '#FF7FA8',
      colorable: true,
    },
    {
      id: 'el-heart-glossy-bottom-left',
      type: 'shape',
      name: 'Glossy Heart Bottom Left',
      kind: 'heart-glossy',
      x: 7,
      y: 55,
      width: 26,
      height: 20,
      rotation: -28,
      opacity: 1,
      zIndex: 7,
      color: '#F61A4D',
      secondaryColor: '#FF7FA8',
      colorable: true,
    },
    {
      id: 'el-heart-glossy-bottom-right',
      type: 'shape',
      name: 'Glossy Heart Bottom Right',
      kind: 'heart-glossy',
      x: 62,
      y: 58,
      width: 28,
      height: 21,
      rotation: 12,
      opacity: 1,
      zIndex: 13,
      color: '#F61A4D',
      secondaryColor: '#FF7FA8',
      colorable: true,
    },
    // Tilted polaroid photo
    {
      id: 'img-couple-polaroid',
      type: 'image',
      name: 'Couple Polaroid Photo',
      src: valentineCouplePortrait,
      alt: 'Romantic couple smiling while holding a red gift box',
      x: 22.5,
      y: 24.5,
      width: 55,
      height: 45,
      rotation: 7,
      opacity: 1,
      zIndex: 10,
      fit: 'cover',
      cropX: 50,
      cropY: 28,
      frameStyle: 'polaroid',
      frameColor: '#FFFFFF',
      borderRadius: 2,
    } satisfies ImageElement,
    // Small glossy heart pinned to polaroid top-left corner
    {
      id: 'el-heart-pin',
      type: 'shape',
      name: 'Pin Heart',
      kind: 'heart-glossy',
      x: 31,
      y: 21.5,
      width: 13.5,
      height: 10.5,
      rotation: 6,
      opacity: 1,
      zIndex: 14,
      color: '#F61A4D',
      secondaryColor: '#FF8FB3',
      colorable: true,
    } satisfies ShapeElement,
    // Divider with heart above footer
    {
      id: 'el-divider-heart',
      type: 'shape',
      name: 'Divider Line',
      kind: 'divider-line',
      x: 27,
      y: 78.5,
      width: 46,
      height: 5.5,
      rotation: 0,
      opacity: 0.95,
      zIndex: 12,
      color: '#FFFFFF',
      colorable: true,
    } satisfies ShapeElement,
    // Text layers
    createTextElement({
      id: 'txt-kicker',
      name: 'Subtitle Kicker',
      content: '—  LET’S CELEBRATE  —',
      x: 10,
      y: 7.2,
      width: 80,
      height: 5,
      fontFamily: 'Poppins',
      fontSize: 10.5,
      fontWeight: 600,
      bold: false,
      letterSpacing: 0.14,
      color: '#FFFFFF',
      zIndex: 20,
    }),
    createTextElement({
      id: 'txt-headline',
      name: 'Main Headline',
      content: 'VALENTINE’S DAY',
      x: 6,
      y: 11.8,
      width: 88,
      height: 9.5,
      fontFamily: 'Poppins',
      fontSize: 28,
      fontWeight: 800,
      bold: true,
      letterSpacing: 0.04,
      lineHeight: 1.05,
      color: '#FFFFFF',
      textShadow: '0 2px 10px rgba(176, 10, 62, 0.25)',
      zIndex: 21,
    }),
    createTextElement({
      id: 'txt-datetime',
      name: 'Date & Time',
      content: '14TH FEB 2023  |  6 PM',
      x: 10,
      y: 73.2,
      width: 80,
      height: 5,
      fontFamily: 'Poppins',
      fontSize: 12.5,
      fontWeight: 700,
      bold: true,
      letterSpacing: 0.08,
      color: '#FFFFFF',
      zIndex: 22,
    }),
    createTextElement({
      id: 'txt-footer',
      name: 'Venue Details',
      content: 'Really Great Company,\n+123-456-7890\n123 Anywhere St., Any City, ST 12345',
      x: 10,
      y: 84,
      width: 80,
      height: 11,
      fontFamily: 'Poppins',
      fontSize: 9.5,
      fontWeight: 500,
      bold: false,
      lineHeight: 1.32,
      color: '#FFFFFF',
      zIndex: 23,
    }),
  ];

  return {
    id: `design-${VALENTINE_TEMPLATE_ID}`,
    templateId: VALENTINE_TEMPLATE_ID,
    title: 'Valentine’s Day Template',
    category: 'love-relationships',
    aspectRatio: {width: 3, height: 4},
    background: {
      color: '#FF3677',
      accentColor: '#FF86AE',
      style: 'bokeh',
    },
    elements,
    audio: {
      trackId: 'audio-romantic-piano',
      title: 'Romantic Candlelight Piano',
      src: null,
      isUploaded: false,
      volume: 0.65,
      durationLabel: '0:42',
    },
    uploadedAssets: [],
    updatedAt: now,
    ownerId,
    version: 1,
  };
}

export function createDesignDocumentFromTemplate(
  template: CelebrationTemplate,
  ownerId: string | null = null,
): DesignDocument {
  if (template.id === VALENTINE_TEMPLATE_ID) {
    return createValentineDesignDocument(ownerId);
  }

  const now = new Date().toISOString();
  const paletteByTheme: Record<
    CelebrationTemplate['artworkTheme'],
    {bg: string; accent: string; element: string; text: string}
  > = {
    'birthday-classic': {
      bg: '#1A2D4F',
      accent: '#3F6AA8',
      element: '#FDDD33',
      text: '#FFFFFF',
    },
    'birthday-dreamy': {
      bg: '#FF3677',
      accent: '#FF98BE',
      element: '#F61A4D',
      text: '#FFFFFF',
    },
    'birthday-magical': {
      bg: '#4A2B7D',
      accent: '#8D61C6',
      element: '#FA881D',
      text: '#FFFFFF',
    },
    'birthday-sweet': {
      bg: '#1E82E8',
      accent: '#78C2FF',
      element: '#FF91B8',
      text: '#FFFFFF',
    },
    'generic-celebration': {
      bg: '#FF3677',
      accent: '#FF86AE',
      element: '#F61A4D',
      text: '#FFFFFF',
    },
  };

  const palette = paletteByTheme[template.artworkTheme];
  const headline =
    template.editableTextFields.find((f) => f.id === 'headline')?.defaultValue ??
    'HAPPY BIRTHDAY';
  const recipient =
    template.editableTextFields.find((f) => f.id === 'recipient')?.defaultValue ??
    'Sarah';
  const message =
    template.editableTextFields.find((f) => f.id === 'message')?.defaultValue ??
    'Wishing you a joyful day filled with unforgettable memories.';

  const elements: CanvasElement[] = [
    {
      id: 'el-clouds',
      type: 'shape',
      name: 'Bottom Scallop Clouds',
      kind: 'cloud-scallop',
      x: 0,
      y: 86,
      width: 100,
      height: 14,
      rotation: 0,
      opacity: 0.9,
      zIndex: 3,
      color: '#FFFFFF',
      secondaryColor: palette.accent,
      colorable: true,
      locked: true,
    },
    {
      id: 'el-accent-top-left',
      type: 'shape',
      name: 'Corner Accent Left',
      kind: template.artworkTheme === 'birthday-dreamy' ? 'heart-glossy' : 'balloon',
      x: 8,
      y: 23,
      width: 24,
      height: 22,
      rotation: -18,
      opacity: 1,
      zIndex: 6,
      color: palette.element,
      secondaryColor: '#FFFFFF',
      colorable: true,
    },
    {
      id: 'el-accent-top-right',
      type: 'shape',
      name: 'Corner Accent Right',
      kind: template.artworkTheme === 'birthday-dreamy' ? 'heart-glossy' : 'sparkle-star',
      x: 69,
      y: 22,
      width: 22,
      height: 18,
      rotation: 16,
      opacity: 1,
      zIndex: 6,
      color: palette.element,
      secondaryColor: '#FFFFFF',
      colorable: true,
    },
    {
      id: 'el-accent-bottom-left',
      type: 'shape',
      name: 'Lower Accent Left',
      kind: 'heart-flat',
      x: 11,
      y: 57,
      width: 12,
      height: 9,
      rotation: -16,
      opacity: 0.9,
      zIndex: 6,
      color: palette.element,
      colorable: true,
    },
    {
      id: 'el-accent-bottom-right',
      type: 'shape',
      name: 'Lower Accent Right',
      kind: 'balloon',
      x: 71,
      y: 55,
      width: 21,
      height: 20,
      rotation: 12,
      opacity: 1,
      zIndex: 13,
      color: palette.element,
      secondaryColor: '#FFFFFF',
      colorable: true,
    },
    {
      id: 'img-polaroid-main',
      type: 'image',
      name: 'Featured Photo',
      src: template.previewImageUrl ?? valentineCouplePortrait,
      alt: `${template.title} portrait photo`,
      x: 23,
      y: 26,
      width: 54,
      height: 43,
      rotation: 5,
      opacity: 1,
      zIndex: 10,
      fit: 'cover',
      cropX: 50,
      cropY: 28,
      frameStyle: 'polaroid',
      frameColor: '#FFFFFF',
      borderRadius: 2,
    },
    {
      id: 'el-divider',
      type: 'shape',
      name: 'Divider Line',
      kind: 'divider-line',
      x: 28,
      y: 78.5,
      width: 44,
      height: 5,
      rotation: 0,
      opacity: 0.95,
      zIndex: 12,
      color: '#FFFFFF',
      colorable: true,
    },
    createTextElement({
      id: 'txt-kicker',
      name: 'Celebration Kicker',
      content: '—  LET’S CELEBRATE  —',
      x: 10,
      y: 7.2,
      width: 80,
      height: 5,
      fontFamily: 'Poppins',
      fontSize: 10.5,
      fontWeight: 600,
      letterSpacing: 0.14,
      color: palette.text,
      zIndex: 20,
    }),
    createTextElement({
      id: 'txt-headline',
      name: 'Main Headline',
      content: headline.toUpperCase(),
      x: 6,
      y: 12,
      width: 88,
      height: 9,
      fontFamily: 'Poppins',
      fontSize: 27,
      fontWeight: 800,
      bold: true,
      letterSpacing: 0.03,
      lineHeight: 1.08,
      color: palette.text,
      textShadow: '0 2px 10px rgba(0, 0, 0, 0.2)',
      zIndex: 21,
    }),
    createTextElement({
      id: 'txt-recipient',
      name: 'Recipient Name',
      content: `FOR ${recipient.toUpperCase()}`,
      x: 10,
      y: 72.5,
      width: 80,
      height: 5,
      fontFamily: 'Poppins',
      fontSize: 13.5,
      fontWeight: 700,
      bold: true,
      letterSpacing: 0.08,
      color: palette.text,
      zIndex: 22,
    }),
    createTextElement({
      id: 'txt-message',
      name: 'Personal Message',
      content: message,
      x: 11,
      y: 84,
      width: 78,
      height: 11,
      fontFamily: 'Poppins',
      fontSize: 9.5,
      fontWeight: 500,
      lineHeight: 1.32,
      color: palette.text,
      zIndex: 23,
    }),
  ];

  const defaultTrack = template.availableAudioTracks[0];
  const baseAudio = {
    trackId: defaultTrack?.id ?? null,
    title: defaultTrack?.title ?? null,
    src: null,
    isUploaded: false,
    volume: 0.65,
    durationLabel: defaultTrack?.durationLabel ?? '0:42',
  };

  const isBirthdayTemplate =
    template.category === 'birthday-celebrations' || template.id.startsWith('tpl-bday-');

  let birthdayPages: CanvasPage[] | undefined;
  if (isBirthdayTemplate) {
    const ratio = {width: 3, height: 4};
    const makeStandardPage = (
      id: string,
      name: string,
      order: number,
      bg: {color: string; accentColor: string; style: 'solid' | 'bokeh' | 'gradient' | 'pastel-dots'},
      kicker: string,
      title: string,
      body: string,
    ): CanvasPage => ({
      id,
      name,
      order,
      pageType: 'standard',
      aspectRatio: {...ratio},
      background: bg,
      audio: {...baseAudio},
      elements: [
        createTextElement({
          id: `${id}-kicker`,
          name: 'Page Kicker',
          content: kicker,
          x: 10,
          y: 12,
          width: 80,
          height: 5,
          fontFamily: 'Poppins',
          fontSize: 10.5,
          fontWeight: 700,
          letterSpacing: 0.14,
          color: '#FFFFFF',
          zIndex: 10,
        }),
        createTextElement({
          id: `${id}-title`,
          name: 'Page Headline',
          content: title,
          x: 8,
          y: 19,
          width: 84,
          height: 11,
          fontFamily: 'Poppins',
          fontSize: 25,
          fontWeight: 800,
          bold: true,
          lineHeight: 1.1,
          color: '#FFFFFF',
          textShadow: '0 2px 10px rgba(16,35,66,0.22)',
          zIndex: 11,
        }),
        createTextElement({
          id: `${id}-body`,
          name: 'Personal Story',
          content: body,
          x: 10,
          y: 38,
          width: 80,
          height: 36,
          fontFamily: 'Poppins',
          fontSize: 13.5,
          fontWeight: 500,
          lineHeight: 1.55,
          color: '#FFFFFF',
          zIndex: 12,
        }),
      ],
    });

    birthdayPages = [
      {
        id: 'page-1-candle',
        name: 'Blow the Candle',
        order: 0,
        pageType: 'standard',
        aspectRatio: {...ratio},
        background: {
          color: palette.bg,
          accentColor: palette.accent,
          style: 'bokeh',
        },
        elements,
        audio: {...baseAudio},
      },
      makeStandardPage(
        'page-2-memories',
        'Our Memories',
        1,
        {color: '#1E3A6E', accentColor: '#60A5FA', style: 'bokeh'},
        '—  CHAPTER 2  —',
        'OUR MEMORIES',
        'Add your favorite photos and video moments together to celebrate every smile and unforgettable day.',
      ),
      makeStandardPage(
        'page-3-journey',
        'Our Journey',
        2,
        {color: '#3B2C78', accentColor: '#A78BFA', style: 'gradient'},
        '—  CHAPTER 3  —',
        'OUR JOURNEY',
        'From the very first laugh to every milestone since — here is to the memories that brought us here.',
      ),
      makeStandardPage(
        'page-4-message',
        'A Message From Me',
        3,
        {color: '#0D5E9E', accentColor: '#7DD3FC', style: 'pastel-dots'},
        '—  CHAPTER 4  —',
        'A MESSAGE FROM ME',
        `Dear ${recipient},\n\nThank you for filling every day with warmth, kindness, and laughter. Wishing you your brightest year yet!`,
      ),
      makeStandardPage(
        'page-5-letter',
        'A Letter For You',
        4,
        {color: '#881B53', accentColor: '#F472B6', style: 'gradient'},
        '—  CHAPTER 5  —',
        'A LETTER FOR YOU',
        `${message}\n\nKeep dreaming big and never stop shining. Happy Birthday!`,
      ),
      createBalloonGamePage(5, ratio, baseAudio),
      createScratchGamePage(6, ratio, baseAudio),
    ];
  }

  return {
    id: `design-${template.id}`,
    templateId: template.id,
    title: template.title,
    category: template.category,
    aspectRatio: {width: 3, height: 4},
    background: {
      color: palette.bg,
      accentColor: palette.accent,
      style: 'bokeh',
    },
    elements,
    audio: baseAudio,
    ...(birthdayPages
      ? {
          pages: birthdayPages,
          activePageId: birthdayPages[0].id,
        }
      : {}),
    uploadedAssets: [],
    updatedAt: now,
    ownerId,
    version: 1,
  };
}

/**
 * Pure helper: updates ONLY text color on the selected text element.
 */
export function applyTextColorToDocument(
  doc: DesignDocument,
  selectedElementId: string | null,
  hex: string,
): DesignDocument {
  const targetId =
    selectedElementId && doc.elements.some((e) => e.id === selectedElementId && e.type === 'text')
      ? selectedElementId
      : doc.elements.find((e) => e.type === 'text')?.id;
  if (!targetId) return doc;
  return {
    ...doc,
    elements: doc.elements.map((el) =>
      el.id === targetId && el.type === 'text' ? {...el, color: hex} : el,
    ),
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Pure helper: updates ONLY shape/decorative elements without touching text or background.
 */
export function applyElementColorToDocument(
  doc: DesignDocument,
  selectedElementId: string | null,
  hex: string,
): DesignDocument {
  const selectedShape = doc.elements.find(
    (e): e is ShapeElement => e.id === selectedElementId && e.type === 'shape' && e.colorable,
  );
  if (selectedShape) {
    return {
      ...doc,
      elements: doc.elements.map((el) =>
        el.id === selectedShape.id && el.type === 'shape' ? {...el, color: hex} : el,
      ),
      updatedAt: new Date().toISOString(),
    };
  }
  // If no specific shape is selected, update all colorable decorative shapes (excluding text & background)
  return {
    ...doc,
    elements: doc.elements.map((el) =>
      el.type === 'shape' && el.colorable && el.kind !== 'divider-line'
        ? {...el, color: hex}
        : el,
    ),
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Pure helper: updates ONLY the canvas background without changing text or shape colors.
 */
export function applyBackgroundColorToDocument(
  doc: DesignDocument,
  hex: string,
): DesignDocument {
  return {
    ...doc,
    background: {
      ...doc.background,
      color: hex,
    },
    updatedAt: new Date().toISOString(),
  };
}
