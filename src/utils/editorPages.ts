import {
  createBalloonGamePage,
  createScratchGamePage,
  createUniqueGameId,
  duplicateBalloonSlide,
  duplicateScratchSlide,
} from './celebrationGames';
import type {
  AudioConfig,
  BackgroundConfig,
  BalloonGameConfig,
  CanvasElement,
  CanvasPage,
  DesignDocument,
  ScratchGameConfig,
} from './editorTypes';

export const BUILTIN_TRACK_DURATIONS_SEC: Record<string, number> = {
  'audio-romantic-piano': 42,
  'audio-bday-warm-piano': 45,
  'audio-bday-acoustic': 52,
  'audio-bday-chimes': 38,
};

export const MIN_TRIM_SEGMENT_SEC = 1;
export const MAX_PAGES_PER_DESIGN = 20;

export function formatAudioTime(seconds: number): string {
  const safe = Math.max(0, Number.isFinite(seconds) ? seconds : 0);
  const mins = Math.floor(safe / 60);
  const secs = Math.floor(safe % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function formatAudioTimePrecise(seconds: number): string {
  const safe = Math.max(0, Number.isFinite(seconds) ? seconds : 0);
  const mins = Math.floor(safe / 60);
  const secs = (safe % 60).toFixed(1).padStart(4, '0');
  return `${mins}:${secs}`;
}

export function normalizeAudioConfig(audio: AudioConfig): AudioConfig {
  const fallbackDuration =
    audio.trackId && BUILTIN_TRACK_DURATIONS_SEC[audio.trackId]
      ? BUILTIN_TRACK_DURATIONS_SEC[audio.trackId]
      : 30;
  const durationSec =
    typeof audio.durationSec === 'number' &&
    Number.isFinite(audio.durationSec) &&
    audio.durationSec > 0
      ? audio.durationSec
      : fallbackDuration;
  const trimStartSec = Math.max(
    0,
    Math.min(durationSec - MIN_TRIM_SEGMENT_SEC, audio.trimStartSec ?? 0),
  );
  const rawEnd = typeof audio.trimEndSec === 'number' ? audio.trimEndSec : durationSec;
  const trimEndSec = Math.max(
    Math.min(durationSec, trimStartSec + MIN_TRIM_SEGMENT_SEC),
    Math.min(durationSec, rawEnd),
  );
  const segmentLen = Math.max(MIN_TRIM_SEGMENT_SEC, trimEndSec - trimStartSec);
  const maxFade = Math.min(5, segmentLen / 2);

  return {
    ...audio,
    muted: Boolean(audio.muted),
    loop: audio.loop ?? true,
    durationSec,
    durationLabel: audio.trackId ? formatAudioTime(durationSec) : 'Muted',
    trimStartSec,
    trimEndSec,
    fadeInSec: Math.max(0, Math.min(maxFade, audio.fadeInSec ?? 0)),
    fadeOutSec: Math.max(0, Math.min(maxFade, audio.fadeOutSec ?? 0)),
    playbackStartOffsetSec: Math.max(0, Math.min(60, audio.playbackStartOffsetSec ?? 0)),
    waveformPeaks: Array.isArray(audio.waveformPeaks)
      ? [...audio.waveformPeaks]
      : undefined,
  };
}

function cloneElementsDeep(elements: CanvasElement[]): CanvasElement[] {
  return elements.map((el) => ({...el}));
}

function cloneBackground(bg: BackgroundConfig): BackgroundConfig {
  return {...bg};
}

function cloneAspectRatio(ratio?: {width: number; height: number}): {
  width: number;
  height: number;
} {
  return {
    width: ratio && Number.isFinite(ratio.width) && ratio.width > 0 ? ratio.width : 3,
    height: ratio && Number.isFinite(ratio.height) && ratio.height > 0 ? ratio.height : 4,
  };
}

function makeUniqueId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function cloneBalloonGame(config?: BalloonGameConfig): BalloonGameConfig | undefined {
  if (!config) return undefined;
  return {
    sounds: {...config.sounds},
    slides: config.slides.map((slide) => ({
      ...slide,
      background: {...slide.background},
      balloons: slide.balloons.map((b) => ({
        ...b,
        surprise: {...b.surprise},
      })),
    })),
  };
}

function cloneScratchGame(config?: ScratchGameConfig): ScratchGameConfig | undefined {
  if (!config) return undefined;
  return {
    sounds: {...config.sounds},
    slides: config.slides.map((slide) => ({
      ...slide,
      background: {...slide.background},
      hiddenContent: {...slide.hiddenContent},
    })),
  };
}

/**
 * Ensures every page carries sequential 0-based `order` matching its array position.
 */
function reindexPages(pages: CanvasPage[], fallbackRatio: {width: number; height: number}): CanvasPage[] {
  return pages.map((page, index) => ({
    ...page,
    order: index,
    pageType: page.pageType ?? 'standard',
    name: page.name && page.name.trim().length > 0 ? page.name : `Page ${index + 1}`,
    aspectRatio: cloneAspectRatio(page.aspectRatio ?? fallbackRatio),
    background: cloneBackground(page.background),
    elements: cloneElementsDeep(page.elements),
    audio: normalizeAudioConfig(page.audio),
    ...(page.balloonGame ? {balloonGame: cloneBalloonGame(page.balloonGame)} : {}),
    ...(page.scratchGame ? {scratchGame: cloneScratchGame(page.scratchGame)} : {}),
  }));
}

export function ensureDocumentPages(doc: DesignDocument): DesignDocument {
  const normalizedAudio = normalizeAudioConfig(doc.audio);
  const audioScope = doc.audioScope ?? 'continuous';
  const ratio = cloneAspectRatio(doc.aspectRatio);

  if (Array.isArray(doc.pages) && doc.pages.length > 0) {
    // Sort by explicit order when present while preserving array order on ties
    const withIndexed = doc.pages.map((p, idx) => ({
      page: p,
      sortKey: typeof p.order === 'number' && Number.isFinite(p.order) ? p.order : idx,
      idx,
    }));
    withIndexed.sort((a, b) => a.sortKey - b.sortKey || a.idx - b.idx);

    const pages = reindexPages(
      withIndexed.map(({page}) => ({
        ...page,
        audio: normalizeAudioConfig(page.audio ?? normalizedAudio),
      })),
      ratio,
    );

    const activePage = pages.find((p) => p.id === doc.activePageId) ?? pages[0];
    return {
      ...doc,
      aspectRatio: cloneAspectRatio(activePage.aspectRatio ?? ratio),
      audioScope,
      pages,
      activePageId: activePage.id,
      background: cloneBackground(activePage.background),
      elements: cloneElementsDeep(activePage.elements),
      audio:
        audioScope === 'continuous'
          ? normalizedAudio
          : normalizeAudioConfig(activePage.audio),
    };
  }

  const initialPage: CanvasPage = {
    id: 'page-1',
    name: 'Page 1',
    order: 0,
    aspectRatio: ratio,
    background: cloneBackground(doc.background),
    elements: cloneElementsDeep(doc.elements),
    audio: normalizedAudio,
  };

  return {
    ...doc,
    aspectRatio: ratio,
    audioScope,
    pages: [initialPage],
    activePageId: initialPage.id,
    audio: normalizedAudio,
  };
}

/**
 * Syncs edits made to top-level doc.elements / doc.background / doc.audio
 * back into the active page record inside doc.pages so every page stays independent.
 */
export function commitActivePageSnapshot(doc: DesignDocument): DesignDocument {
  const ensured = ensureDocumentPages(doc);
  const pages = ensured.pages!;
  const activeId = ensured.activePageId!;
  const ratio = cloneAspectRatio(doc.aspectRatio ?? ensured.aspectRatio);
  const normalizedDocAudio = normalizeAudioConfig(doc.audio);

  const nextPages = pages.map((page, index) => {
    if (page.id !== activeId) {
      return {...page, order: index};
    }
    return {
      ...page,
      order: index,
      pageType: page.pageType ?? 'standard',
      aspectRatio: cloneAspectRatio(page.aspectRatio ?? ratio),
      background: cloneBackground(doc.background),
      elements: cloneElementsDeep(doc.elements),
      audio: ensured.audioScope === 'per-page' ? normalizedDocAudio : page.audio,
      ...(page.balloonGame ? {balloonGame: cloneBalloonGame(page.balloonGame)} : {}),
      ...(page.scratchGame ? {scratchGame: cloneScratchGame(page.scratchGame)} : {}),
    };
  });

  return {
    ...doc,
    aspectRatio: ratio,
    audioScope: ensured.audioScope,
    pages: nextPages,
    activePageId: activeId,
    background: cloneBackground(doc.background),
    elements: cloneElementsDeep(doc.elements),
    audio: normalizedDocAudio,
  };
}

export function getPagesList(doc: DesignDocument): CanvasPage[] {
  return ensureDocumentPages(doc).pages ?? [];
}

export function selectDocumentPage(
  doc: DesignDocument,
  targetPageId: string,
): DesignDocument {
  const synced = commitActivePageSnapshot(doc);
  const pages = synced.pages!;
  const target = pages.find((p) => p.id === targetPageId);
  if (!target) return synced;

  return {
    ...synced,
    activePageId: target.id,
    aspectRatio: cloneAspectRatio(target.aspectRatio ?? synced.aspectRatio),
    background: cloneBackground(target.background),
    elements: cloneElementsDeep(target.elements),
    audio:
      synced.audioScope === 'per-page'
        ? normalizeAudioConfig(target.audio)
        : normalizeAudioConfig(synced.audio),
  };
}

/**
 * Adds ONE genuinely blank page using the exact same canvas dimensions,
 * with a unique page ID, clean white background, and empty elements list.
 * Existing pages are never modified.
 */
export function addNewDocumentPage(doc: DesignDocument): {
  document: DesignDocument;
  newPageId: string;
} {
  const synced = commitActivePageSnapshot(doc);
  const pages = synced.pages!;
  if (pages.length >= MAX_PAGES_PER_DESIGN) {
    return {document: synced, newPageId: synced.activePageId!};
  }

  const ratio = cloneAspectRatio(synced.aspectRatio);
  const nextNumber = pages.length + 1;
  const newPageId = makeUniqueId('page');

  const blankPage: CanvasPage = {
    id: newPageId,
    name: `Page ${nextNumber}`,
    order: pages.length,
    aspectRatio: ratio,
    background: {
      color: '#FFFFFF',
      accentColor: '#E6F0FB',
      style: 'solid',
    },
    elements: [],
    audio:
      synced.audioScope === 'per-page'
        ? normalizeAudioConfig({
            trackId: null,
            title: null,
            src: null,
            isUploaded: false,
            volume: synced.audio.volume,
            muted: false,
            loop: true,
            durationLabel: 'Muted',
            durationSec: 30,
            trimStartSec: 0,
            trimEndSec: 30,
            fadeInSec: 0,
            fadeOutSec: 0,
            playbackStartOffsetSec: 0,
          })
        : normalizeAudioConfig(synced.audio),
  };

  const nextPages = reindexPages([...pages, blankPage], ratio);
  return {
    document: {
      ...synced,
      pages: nextPages,
      activePageId: newPageId,
      aspectRatio: ratio,
      background: cloneBackground(blankPage.background),
      elements: [],
      audio:
        synced.audioScope === 'per-page'
          ? normalizeAudioConfig(blankPage.audio)
          : normalizeAudioConfig(synced.audio),
      updatedAt: new Date().toISOString(),
    },
    newPageId,
  };
}

/**
 * Duplicates the selected page immediately after the original,
 * generating fresh unique IDs for the page and every cloned element.
 */
export function duplicateDocumentPage(
  doc: DesignDocument,
  pageId: string,
): {document: DesignDocument; duplicatedPageId: string} {
  const synced = commitActivePageSnapshot(doc);
  const pages = synced.pages!;
  if (pages.length >= MAX_PAGES_PER_DESIGN) {
    return {document: synced, duplicatedPageId: pageId};
  }
  const sourceIndex = pages.findIndex((p) => p.id === pageId);
  if (sourceIndex === -1) {
    return {document: synced, duplicatedPageId: synced.activePageId!};
  }

  const ratio = cloneAspectRatio(synced.aspectRatio);
  const source = pages[sourceIndex];
  const duplicatedPageId = makeUniqueId('page');
  const clonedElements = source.elements.map((el) => ({
    ...el,
    id: makeUniqueId(el.type),
  }));

  const clonedPage: CanvasPage = {
    id: duplicatedPageId,
    name: `${source.name} Copy`,
    order: sourceIndex + 1,
    pageType: source.pageType ?? 'standard',
    aspectRatio: cloneAspectRatio(source.aspectRatio ?? ratio),
    background: cloneBackground(source.background),
    elements: clonedElements,
    audio: normalizeAudioConfig(source.audio),
    ...(source.balloonGame
      ? {
          balloonGame: {
            sounds: {...source.balloonGame.sounds},
            slides: source.balloonGame.slides.map((s) => duplicateBalloonSlide(s)),
          },
        }
      : {}),
    ...(source.scratchGame
      ? {
          scratchGame: {
            sounds: {...source.scratchGame.sounds},
            slides: source.scratchGame.slides.map((s) => duplicateScratchSlide(s)),
          },
        }
      : {}),
  };

  const nextPages = reindexPages(
    [
      ...pages.slice(0, sourceIndex + 1),
      clonedPage,
      ...pages.slice(sourceIndex + 1),
    ],
    ratio,
  );

  return {
    document: {
      ...synced,
      pages: nextPages,
      activePageId: duplicatedPageId,
      aspectRatio: cloneAspectRatio(clonedPage.aspectRatio),
      background: cloneBackground(clonedPage.background),
      elements: cloneElementsDeep(clonedPage.elements),
      audio:
        synced.audioScope === 'per-page'
          ? normalizeAudioConfig(clonedPage.audio)
          : normalizeAudioConfig(synced.audio),
      updatedAt: new Date().toISOString(),
    },
    duplicatedPageId,
  };
}

/**
 * Deletes only the specified page (never deleting the final remaining page),
 * selects a valid neighbor, and recalculates sequential page orders.
 */
export function deleteDocumentPage(
  doc: DesignDocument,
  pageId: string,
): DesignDocument {
  const synced = commitActivePageSnapshot(doc);
  const pages = synced.pages!;
  if (pages.length <= 1) return synced;

  const deleteIdx = pages.findIndex((p) => p.id === pageId);
  if (deleteIdx === -1) return synced;

  const ratio = cloneAspectRatio(synced.aspectRatio);
  const remaining = reindexPages(
    pages.filter((p) => p.id !== pageId),
    ratio,
  );
  const nextActive =
    synced.activePageId === pageId
      ? remaining[Math.max(0, Math.min(remaining.length - 1, deleteIdx - 1))]
      : remaining.find((p) => p.id === synced.activePageId) ?? remaining[0];

  return {
    ...synced,
    pages: remaining,
    activePageId: nextActive.id,
    aspectRatio: cloneAspectRatio(nextActive.aspectRatio ?? ratio),
    background: cloneBackground(nextActive.background),
    elements: cloneElementsDeep(nextActive.elements),
    audio:
      synced.audioScope === 'per-page'
        ? normalizeAudioConfig(nextActive.audio)
        : normalizeAudioConfig(synced.audio),
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Reorders pages in the underlying collection and recalculates sequential `order`.
 */
export function reorderDocumentPages(
  doc: DesignDocument,
  fromIndex: number,
  toIndex: number,
): DesignDocument {
  const synced = commitActivePageSnapshot(doc);
  const pages = [...synced.pages!];
  if (
    fromIndex === toIndex ||
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= pages.length ||
    toIndex >= pages.length
  ) {
    return synced;
  }

  const ratio = cloneAspectRatio(synced.aspectRatio);
  const [moved] = pages.splice(fromIndex, 1);
  pages.splice(toIndex, 0, moved);

  const reindexed = reindexPages(pages, ratio);
  return {
    ...synced,
    pages: reindexed,
    updatedAt: new Date().toISOString(),
  };
}

export function setDocumentAudioScope(
  doc: DesignDocument,
  scope: 'continuous' | 'per-page',
): DesignDocument {
  const synced = commitActivePageSnapshot(doc);
  if (synced.audioScope === scope) return synced;

  if (scope === 'per-page') {
    const pages = synced.pages!.map((p, index) => ({
      ...p,
      order: index,
      audio: normalizeAudioConfig(synced.audio),
    }));
    const active = pages.find((p) => p.id === synced.activePageId) ?? pages[0];
    return {
      ...synced,
      audioScope: 'per-page',
      pages,
      audio: normalizeAudioConfig(active.audio),
      updatedAt: new Date().toISOString(),
    };
  }

  return {
    ...synced,
    audioScope: 'continuous',
    audio: normalizeAudioConfig(synced.audio),
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Adds a new interactive Balloon Burst or Scratch Card page directly into the
 * multi-page celebration document and selects it.
 */
export function addGameDocumentPage(
  doc: DesignDocument,
  gameType: 'balloon-burst' | 'scratch-card',
): {document: DesignDocument; newPageId: string} {
  const synced = commitActivePageSnapshot(doc);
  const pages = synced.pages!;
  if (pages.length >= MAX_PAGES_PER_DESIGN) {
    return {document: synced, newPageId: synced.activePageId!};
  }

  const ratio = cloneAspectRatio(synced.aspectRatio);
  const pageAudio =
    synced.audioScope === 'per-page'
      ? normalizeAudioConfig({
          trackId: null,
          title: null,
          src: null,
          isUploaded: false,
          volume: synced.audio.volume,
          muted: false,
          loop: true,
          durationLabel: 'Muted',
          durationSec: 30,
          trimStartSec: 0,
          trimEndSec: 30,
          fadeInSec: 0,
          fadeOutSec: 0,
          playbackStartOffsetSec: 0,
        })
      : normalizeAudioConfig(synced.audio);

  const gamePage =
    gameType === 'balloon-burst'
      ? createBalloonGamePage(pages.length, ratio, pageAudio)
      : createScratchGamePage(pages.length, ratio, pageAudio);

  // Guarantee unique page ID across the document
  if (pages.some((p) => p.id === gamePage.id)) {
    gamePage.id = createUniqueGameId(`page-${gameType}`);
  }

  const nextPages = reindexPages([...pages, gamePage], ratio);
  return {
    document: {
      ...synced,
      pages: nextPages,
      activePageId: gamePage.id,
      aspectRatio: ratio,
      background: cloneBackground(gamePage.background),
      elements: [],
      audio:
        synced.audioScope === 'per-page'
          ? normalizeAudioConfig(gamePage.audio)
          : normalizeAudioConfig(synced.audio),
      updatedAt: new Date().toISOString(),
    },
    newPageId: gamePage.id,
  };
}

/**
 * Updates the active page's Balloon Burst or Scratch Card config immutably.
 */
export function updateActivePageGameConfig(
  doc: DesignDocument,
  patch: {balloonGame?: BalloonGameConfig; scratchGame?: ScratchGameConfig},
): DesignDocument {
  const synced = commitActivePageSnapshot(doc);
  const activeId = synced.activePageId!;
  const nextPages = synced.pages!.map((page) => {
    if (page.id !== activeId) return page;
    return {
      ...page,
      ...(patch.balloonGame ? {balloonGame: cloneBalloonGame(patch.balloonGame)} : {}),
      ...(patch.scratchGame ? {scratchGame: cloneScratchGame(patch.scratchGame)} : {}),
    };
  });
  return {
    ...synced,
    pages: nextPages,
    updatedAt: new Date().toISOString(),
  };
}

