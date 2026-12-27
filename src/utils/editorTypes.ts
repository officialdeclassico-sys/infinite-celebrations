export type EditorTab = 'edit' | 'photo' | 'video' | 'audio' | 'preview' | 'download';

export type TextAlign = 'left' | 'center' | 'right';
export type TextTransformCase = 'none' | 'uppercase' | 'lowercase' | 'capitalize';
export type ImageFitMode = 'cover' | 'contain' | 'fill';
export type ShapeKind =
  | 'heart-glossy'
  | 'heart-flat'
  | 'cloud-scallop'
  | 'divider-line'
  | 'badge-pill'
  | 'sparkle-star'
  | 'circle-glow'
  | 'balloon';

export type BackgroundStyleKind = 'solid' | 'bokeh' | 'gradient' | 'pastel-dots';

export type ExportFormat = 'png' | 'jpeg' | 'pdf';
export type ExportQuality = 'standard' | 'high' | 'ultra';

export interface BaseCanvasElement {
  id: string;
  type: 'text' | 'image' | 'video' | 'shape';
  name: string;
  /** Position in normalized canvas percentages (0..100) relative to top-left corner */
  x: number;
  y: number;
  /** Dimensions in normalized canvas percentages (0..100) */
  width: number;
  height: number;
  rotation: number;
  opacity: number;
  zIndex: number;
  locked?: boolean;
  visible?: boolean;
}

export interface TextElement extends BaseCanvasElement {
  type: 'text';
  content: string;
  fontFamily: string;
  fontSize: number; // px relative to 360x480 logical canvas
  fontWeight: number;
  color: string;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  strikethrough: boolean;
  textAlign: TextAlign;
  textCase: TextTransformCase;
  letterSpacing: number; // em
  lineHeight: number;
  textShadow?: string;
}

export interface ImageElement extends BaseCanvasElement {
  type: 'image';
  src: string;
  alt: string;
  fit: ImageFitMode;
  cropX: number; // object-position % (0..100)
  cropY: number; // object-position % (0..100)
  frameStyle: 'none' | 'polaroid' | 'rounded' | 'circle';
  frameColor?: string;
  borderRadius: number;
}

export interface VideoElement extends BaseCanvasElement {
  type: 'video';
  src: string;
  nameLabel: string;
  muted: boolean;
  loop: boolean;
  autoplay: boolean;
  fit: ImageFitMode;
  borderRadius: number;
}

export interface ShapeElement extends BaseCanvasElement {
  type: 'shape';
  kind: ShapeKind;
  color: string;
  secondaryColor?: string;
  colorable: boolean;
}

export type CanvasElement = TextElement | ImageElement | VideoElement | ShapeElement;

export interface BackgroundConfig {
  color: string;
  accentColor: string;
  style: BackgroundStyleKind;
}

export type AudioScope = 'continuous' | 'per-page';

export interface AudioConfig {
  trackId: string | null;
  title: string | null;
  src: string | null; // null when using built-in synth track
  isUploaded: boolean;
  volume: number; // 0..1
  muted?: boolean;
  loop?: boolean;
  durationLabel: string;
  durationSec?: number;
  trimStartSec?: number;
  trimEndSec?: number;
  fadeInSec?: number;
  fadeOutSec?: number;
  playbackStartOffsetSec?: number;
  waveformPeaks?: number[];
}

export type PageType = 'standard' | 'balloon-burst' | 'scratch-card';

export type SurpriseContentType =
  | 'text'
  | 'photo'
  | 'video'
  | 'audio'
  | 'gift'
  | 'memory'
  | 'promise';

export interface SurpriseContent {
  id: string;
  type: SurpriseContentType;
  title: string;
  message: string;
  mediaUrl?: string;
  mediaCaption?: string;
  couponCode?: string;
  senderName?: string;
}

export interface BalloonItem {
  id: string;
  label: string;
  color: string;
  accentColor: string;
  surprise: SurpriseContent;
}

export type BalloonCountOption = 3 | 6 | 9;
export type BalloonAnimationStyle = 'float-gentle' | 'breeze' | 'sparkle';

export interface BalloonSlide {
  id: string;
  title: string;
  instructions: string;
  balloonCount: BalloonCountOption;
  background: BackgroundConfig;
  animationStyle: BalloonAnimationStyle;
  balloons: BalloonItem[];
}

export interface BalloonGameSounds {
  pop: boolean;
  confetti: boolean;
  reveal: boolean;
}

export interface BalloonGameConfig {
  slides: BalloonSlide[];
  sounds: BalloonGameSounds;
}

export type ScratchSurfaceTheme =
  | 'silver'
  | 'gold'
  | 'romantic-pink'
  | 'icy-blue'
  | 'birthday-confetti'
  | 'custom';

export type ScratchThresholdOption = 50 | 65 | 80;
export type ScratchAnimationStyle = 'sparkle' | 'confetti' | 'glow';

export interface ScratchSlide {
  id: string;
  title: string;
  instructions: string;
  surfaceTheme: ScratchSurfaceTheme;
  customSurfaceColor?: string;
  customSurfaceLabel?: string;
  revealThreshold: ScratchThresholdOption;
  background: BackgroundConfig;
  animationStyle: ScratchAnimationStyle;
  hiddenContent: SurpriseContent;
}

export interface ScratchGameSounds {
  scratch: boolean;
  confetti: boolean;
  reveal: boolean;
}

export interface ScratchGameConfig {
  slides: ScratchSlide[];
  sounds: ScratchGameSounds;
}

export interface CanvasPage {
  id: string;
  name: string;
  order: number;
  pageType?: PageType;
  aspectRatio: {width: number; height: number};
  background: BackgroundConfig;
  elements: CanvasElement[];
  audio: AudioConfig;
  balloonGame?: BalloonGameConfig;
  scratchGame?: ScratchGameConfig;
}

export interface UploadedMediaAsset {
  id: string;
  kind: 'image' | 'video' | 'audio';
  name: string;
  url: string;
  storagePath?: string;
  sizeBytes: number;
  mimeType: string;
  uploadedAt: string;
}

export interface DesignDocument {
  id: string;
  templateId: string;
  title: string;
  category: string;
  aspectRatio: {width: number; height: number};
  /** Always mirrors the active page's background for backwards compatibility */
  background: BackgroundConfig;
  /** Always mirrors the active page's elements for backwards compatibility */
  elements: CanvasElement[];
  /** Global soundtrack when audioScope === 'continuous', or mirrors active page audio */
  audio: AudioConfig;
  audioScope?: AudioScope;
  pages?: CanvasPage[];
  activePageId?: string;
  uploadedAssets: UploadedMediaAsset[];
  updatedAt: string;
  ownerId: string | null;
  version: number;
}

export interface DesignMetadataSummary {
  id: string;
  userId: string;
  templateId: string;
  title: string;
  category: string;
  backgroundColor: string;
  backgroundStyle: BackgroundStyleKind;
  elementCount: number;
  pageCount?: number;
  audioScope?: AudioScope;
  textPreview: string;
  thumbnailUrl?: string;
  updatedAt: string;
}

export interface ColorSwatchOption {
  id: string;
  hex: string;
  label: string;
}
