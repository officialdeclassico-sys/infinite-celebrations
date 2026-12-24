export interface AutoCarouselState {
  isReducedMotion: boolean;
  isVisible: boolean;
  isHovered: boolean;
  isDragging: boolean;
  isTouching: boolean;
  isFocusPaused: boolean;
  manualIdleUntil: number;
  loopWidth: number;
  containerWidth: number;
}

export const COMING_UP_SCROLL_SPEED_PX_PER_SEC = 40;
export const COMING_UP_MANUAL_IDLE_DELAY_MS = 1400;
export const COMING_UP_MAX_FRAME_DELTA_MS = 64;

export function createInitialCarouselState(): AutoCarouselState {
  return {
    isReducedMotion: false,
    isVisible: true,
    isHovered: false,
    isDragging: false,
    isTouching: false,
    isFocusPaused: false,
    manualIdleUntil: 0,
    loopWidth: 0,
    containerWidth: 0,
  };
}

export function shouldAdvanceAutoScroll(
  state: AutoCarouselState,
  nowMs: number,
): boolean {
  if (state.isReducedMotion || !state.isVisible) {
    return false;
  }
  if (state.loopWidth <= 0 || state.containerWidth <= 0) {
    return false;
  }
  if (state.isHovered || state.isDragging || state.isTouching || state.isFocusPaused) {
    return false;
  }
  return nowMs >= state.manualIdleUntil;
}

/**
 * Normalizes a continuous horizontal scroll offset strictly into `[0, loopWidth)`
 * so both forward auto-scroll and backward manual scroll wrap seamlessly without
 * jumps or blank frames.
 */
export function normalizeLoopScrollLeft(
  scrollLeft: number,
  loopWidth: number,
): number {
  if (loopWidth <= 0 || !Number.isFinite(scrollLeft)) {
    return 0;
  }
  const mod = scrollLeft % loopWidth;
  return mod < 0 ? mod + loopWidth : mod;
}

export function stepAutoScrollOffset(
  currentOffset: number,
  deltaMs: number,
  loopWidth: number,
  speedPxPerSec: number = COMING_UP_SCROLL_SPEED_PX_PER_SEC,
): number {
  if (loopWidth <= 0) {
    return 0;
  }
  const safeDelta = Math.min(COMING_UP_MAX_FRAME_DELTA_MS, Math.max(0, deltaMs));
  const next = currentOffset + (speedPxPerSec * safeDelta) / 1000;
  return normalizeLoopScrollLeft(next, loopWidth);
}

/**
 * Ensures there is always at least enough trailing cloned width after the primary
 * track so the viewport never exposes an empty edge before `scrollLeft` wraps at
 * `loopWidth`.
 */
export function computeVisualCloneCount(
  loopWidth: number,
  containerWidth: number,
): number {
  if (loopWidth <= 0) {
    return 1;
  }
  if (containerWidth <= loopWidth) {
    return 1;
  }
  return Math.max(1, Math.ceil(containerWidth / loopWidth));
}
