export interface HorizontalEdgeFadeState {
  canScrollLeft: boolean;
  canScrollRight: boolean;
  hasOverflow: boolean;
}

export function computeHorizontalEdgeFadeState(
  scrollLeft: number,
  scrollWidth: number,
  clientWidth: number,
  thresholdPx = 2,
): HorizontalEdgeFadeState {
  if (
    !Number.isFinite(scrollLeft) ||
    !Number.isFinite(scrollWidth) ||
    !Number.isFinite(clientWidth) ||
    clientWidth <= 0 ||
    scrollWidth <= 0
  ) {
    return {
      canScrollLeft: false,
      canScrollRight: false,
      hasOverflow: false,
    };
  }

  const maxScrollLeft = Math.max(0, scrollWidth - clientWidth);
  const hasOverflow = maxScrollLeft > thresholdPx;
  if (!hasOverflow) {
    return {
      canScrollLeft: false,
      canScrollRight: false,
      hasOverflow: false,
    };
  }

  const clampedScrollLeft = Math.max(0, Math.min(maxScrollLeft, scrollLeft));
  return {
    canScrollLeft: clampedScrollLeft > thresholdPx,
    canScrollRight: maxScrollLeft - clampedScrollLeft > thresholdPx,
    hasOverflow: true,
  };
}

export function syncHorizontalEdgeFadeAttributes(element: HTMLElement | null): void {
  if (!element) return;
  const state = computeHorizontalEdgeFadeState(
    element.scrollLeft,
    element.scrollWidth,
    element.clientWidth,
  );
  const nextLeft = state.canScrollLeft ? 'true' : 'false';
  const nextRight = state.canScrollRight ? 'true' : 'false';

  if (element.dataset.fadeLeft !== nextLeft) {
    element.dataset.fadeLeft = nextLeft;
  }
  if (element.dataset.fadeRight !== nextRight) {
    element.dataset.fadeRight = nextRight;
  }
}

export function attachHorizontalEdgeFade(element: HTMLElement | null): () => void {
  if (!element) return () => {};

  const sync = () => syncHorizontalEdgeFadeAttributes(element);
  sync();

  const rafId =
    typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function'
      ? window.requestAnimationFrame(sync)
      : null;

  element.addEventListener('scroll', sync, {passive: true});
  window.addEventListener('resize', sync);

  let observerRafId: number | null = null;
  const scheduleSync = () => {
    if (observerRafId !== null || typeof window === 'undefined' || typeof window.requestAnimationFrame !== 'function') {
      return;
    }
    observerRafId = window.requestAnimationFrame(() => {
      observerRafId = null;
      sync();
    });
  };

  let resizeObserver: ResizeObserver | null = null;
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(scheduleSync);
    resizeObserver.observe(element);
    for (const child of Array.from(element.children)) {
      resizeObserver.observe(child);
    }
  }

  return () => {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
    }
    if (observerRafId !== null) {
      window.cancelAnimationFrame(observerRafId);
    }
    element.removeEventListener('scroll', sync);
    window.removeEventListener('resize', sync);
    resizeObserver?.disconnect();
  };
}
