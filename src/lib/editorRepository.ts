import {getApp, getApps} from 'firebase/app';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  getDownloadURL,
  getStorage,
  ref as storageRef,
  uploadBytesResumable,
} from 'firebase/storage';
import {auth, db, handleFirestoreError, isFirebaseConfigured, OperationType} from './firebase';
import {ensureDocumentPages, MAX_PAGES_PER_DESIGN, normalizeAudioConfig} from '../utils/editorPages';
import type {
  AudioConfig,
  AudioScope,
  BackgroundStyleKind,
  BalloonGameConfig,
  CanvasElement,
  CanvasPage,
  DesignDocument,
  PageType,
  ScratchGameConfig,
  UploadedMediaAsset,
} from '../utils/editorTypes';

const LOCAL_DESIGNS_KEY = 'ic_editor_designs_v1';
const DESIGNS_COLLECTION = 'templateDesigns';
const PAGES_SUBCOLLECTION = 'pages';
const MAX_ELEMENTS_JSON_CHARS = 60_000;
const MAX_AUDIO_JSON_CHARS = 4_000;
const MAX_GAME_CONFIG_JSON_CHARS = 120_000;

function safeStorageKey(templateId: string, userId: string | null): string {
  const owner = userId && userId.trim().length > 0 ? userId : 'local-guest';
  return `${owner}__${templateId}`;
}

function readLocalDesignsMap(): Record<string, DesignDocument> {
  if (typeof window === 'undefined' || !window.localStorage) return {};
  try {
    const raw = window.localStorage.getItem(LOCAL_DESIGNS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, DesignDocument>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeLocalDesignsMap(map: Record<string, DesignDocument>): boolean {
  if (typeof window === 'undefined' || !window.localStorage) return false;
  try {
    window.localStorage.setItem(LOCAL_DESIGNS_KEY, JSON.stringify(map));
    return true;
  } catch {
    return false;
  }
}

/**
 * Strips huge inline data URIs when persisting backup copy so localStorage never crashes.
 */
function stripOversizedDataUrls(docState: DesignDocument): DesignDocument {
  const isTooLargeDataUrl = (url: string) =>
    url.startsWith('data:') && url.length > 650_000;

  return {
    ...docState,
    uploadedAssets: docState.uploadedAssets.filter((a) => !isTooLargeDataUrl(a.url)),
  };
}

export function loadLocalEditorDesign(
  templateId: string,
  userId: string | null,
): DesignDocument | null {
  const map = readLocalDesignsMap();
  return map[safeStorageKey(templateId, userId)] ?? null;
}

export function saveLocalEditorDesign(
  design: DesignDocument,
  userId: string | null,
): boolean {
  const map = readLocalDesignsMap();
  const key = safeStorageKey(design.templateId, userId);
  const ok = writeLocalDesignsMap({
    ...map,
    [key]: {
      ...design,
      ownerId: userId,
      updatedAt: new Date().toISOString(),
    },
  });
  if (ok) return true;
  // Retry after stripping oversized data URLs
  return writeLocalDesignsMap({
    ...map,
    [key]: stripOversizedDataUrls({
      ...design,
      ownerId: userId,
      updatedAt: new Date().toISOString(),
    }),
  });
}

function sanitizeDocId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
}

function sanitizeElementsForFirestore(elements: CanvasElement[]): string {
  const stripped = elements.map((el) => {
    if ((el.type === 'image' || el.type === 'video') && (el.src.startsWith('blob:') || (el.src.startsWith('data:') && el.src.length > 1024))) {
      return {...el, src: ''};
    }
    return el;
  });
  const json = JSON.stringify(stripped);
  return json.length <= MAX_ELEMENTS_JSON_CHARS ? json : '[]';
}

function sanitizeAudioForFirestore(audio: AudioConfig): string {
  const normalized = normalizeAudioConfig(audio);
  const safeSrc =
    normalized.src && !normalized.src.startsWith('blob:') && !normalized.src.startsWith('data:')
      ? normalized.src.slice(0, 1024)
      : null;
  const compact: AudioConfig = {
    ...normalized,
    src: safeSrc,
    waveformPeaks: Array.isArray(normalized.waveformPeaks)
      ? normalized.waveformPeaks.slice(0, 56).map((v) => Number(v.toFixed(2)))
      : undefined,
  };
  const json = JSON.stringify(compact);
  return json.length <= MAX_AUDIO_JSON_CHARS ? json : '{}';
}

function sanitizeMediaUrlForFirestore(url?: string): string | undefined {
  if (!url) return undefined;
  if (url.startsWith('blob:') || (url.startsWith('data:') && url.length > 1024)) {
    return undefined;
  }
  return url;
}

function sanitizeGameConfigForFirestore(page: CanvasPage): string | null {
  if (page.pageType === 'balloon-burst' && page.balloonGame) {
    const cleaned: BalloonGameConfig = {
      sounds: {...page.balloonGame.sounds},
      slides: page.balloonGame.slides.map((s) => ({
        ...s,
        balloons: s.balloons.map((b) => ({
          ...b,
          surprise: {
            ...b.surprise,
            mediaUrl: sanitizeMediaUrlForFirestore(b.surprise.mediaUrl),
          },
        })),
      })),
    };
    const json = JSON.stringify(cleaned);
    return json.length <= MAX_GAME_CONFIG_JSON_CHARS ? json : null;
  }
  if (page.pageType === 'scratch-card' && page.scratchGame) {
    const cleaned: ScratchGameConfig = {
      sounds: {...page.scratchGame.sounds},
      slides: page.scratchGame.slides.map((s) => ({
        ...s,
        hiddenContent: {
          ...s.hiddenContent,
          mediaUrl: sanitizeMediaUrlForFirestore(s.hiddenContent.mediaUrl),
        },
      })),
    };
    const json = JSON.stringify(cleaned);
    return json.length <= MAX_GAME_CONFIG_JSON_CHARS ? json : null;
  }
  return null;
}

function validHex(raw: string | undefined, fallback: string): string {
  return raw && /^#[0-9a-fA-F]{3,8}$/.test(raw) ? raw : fallback;
}

/**
 * Saves bounded metadata to Firestore (/templateDesigns/{designId})
 * AND persists the full page collection inside /templateDesigns/{designId}/pages/{pageId}
 * (stripping transient blob:/data: media payloads to respect the 1MB doc limit).
 * Full offline recovery including local data URLs stays in localStorage.
 */
export async function syncDesignMetadataToFirestore(
  design: DesignDocument,
): Promise<{synced: boolean; reason?: string}> {
  const uid = auth.currentUser?.uid;
  if (!isFirebaseConfigured || !uid) {
    return {synced: false, reason: 'local-only'};
  }

  const ensured = ensureDocumentPages(design);
  const pages = (ensured.pages ?? []).slice(0, MAX_PAGES_PER_DESIGN);
  const designId = sanitizeDocId(`${uid}_${ensured.templateId}`);
  const docRef = doc(db, DESIGNS_COLLECTION, designId);
  const headlineEl = ensured.elements.find((el) => el.type === 'text');
  const textPreview =
    headlineEl && headlineEl.type === 'text'
      ? headlineEl.content.replace(/\s+/g, ' ').trim().slice(0, 240)
      : ensured.title.slice(0, 240);

  const validBgHex = validHex(ensured.background.color, '#FF3677');
  const pageCount = Math.max(1, Math.min(MAX_PAGES_PER_DESIGN, pages.length));
  const audioScope: AudioScope = ensured.audioScope === 'per-page' ? 'per-page' : 'continuous';
  const activePageId = sanitizeDocId(ensured.activePageId ?? pages[0]?.id ?? 'page-1');

  try {
    const existingSnap = await getDoc(docRef);
    const basePayload = {
      id: designId,
      userId: uid,
      templateId: sanitizeDocId(ensured.templateId),
      title: ensured.title.slice(0, 100) || 'Untitled Design',
      category: ensured.category.slice(0, 64) || 'custom',
      backgroundColor: validBgHex,
      backgroundStyle: ensured.background.style,
      elementCount: Math.min(200, ensured.elements.length),
      pageCount,
      activePageId,
      audioScope,
      textPreview,
      createdAt: existingSnap.exists()
        ? (existingSnap.data().createdAt ?? serverTimestamp())
        : serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(docRef, basePayload, {merge: false});

    // Persist complete page collection in subcollection & prune removed pages
    const pagesColRef = collection(db, DESIGNS_COLLECTION, designId, PAGES_SUBCOLLECTION);
    const existingPagesSnap = await getDocs(
      query(pagesColRef, where('userId', '==', uid), limit(MAX_PAGES_PER_DESIGN + 10)),
    );
    const keepIds = new Set<string>();
    const batch = writeBatch(db);

    pages.forEach((page, index) => {
      const safePageId = sanitizeDocId(page.id);
      keepIds.add(safePageId);
      const pageRef = doc(pagesColRef, safePageId);
      const safeGameConfigJson = sanitizeGameConfigForFirestore(page);
      const safePageType: PageType =
        page.pageType === 'balloon-burst' || page.pageType === 'scratch-card'
          ? page.pageType
          : 'standard';
      const pagePayload: Record<string, unknown> = {
        id: safePageId,
        designId,
        userId: uid,
        name: (page.name || `Page ${index + 1}`).slice(0, 80),
        order: index,
        pageType: safePageType,
        aspectWidth: Math.max(1, Math.min(100, Math.round(page.aspectRatio?.width ?? 3))),
        aspectHeight: Math.max(1, Math.min(100, Math.round(page.aspectRatio?.height ?? 4))),
        backgroundColor: validHex(page.background.color, '#FFFFFF'),
        backgroundAccentColor: validHex(page.background.accentColor, '#E6F0FB'),
        backgroundStyle: page.background.style,
        elementsJson: sanitizeElementsForFirestore(page.elements),
        audioJson: sanitizeAudioForFirestore(page.audio),
        updatedAt: serverTimestamp(),
      };
      if (safeGameConfigJson) {
        pagePayload.gameConfigJson = safeGameConfigJson;
      }
      batch.set(pageRef, pagePayload, {merge: false});
    });

    existingPagesSnap.forEach((snap) => {
      if (!keepIds.has(snap.id)) {
        batch.delete(snap.ref);
      }
    });

    await batch.commit();
    return {synced: true};
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.includes('permission-denied') || message.includes('Missing or insufficient')) {
      try {
        handleFirestoreError(error, OperationType.WRITE, `${DESIGNS_COLLECTION}/${designId}`);
      } catch {
        return {synced: false, reason: 'permission-denied'};
      }
    }
    return {synced: false, reason: 'offline'};
  }
}

/**
 * Loads persisted multi-page metadata + pages subcollection from Firestore when signed in.
 */
export async function loadDesignFromFirestore(
  templateId: string,
): Promise<{
  pages: CanvasPage[];
  activePageId?: string;
  audioScope?: AudioScope;
  updatedAt: string;
} | null> {
  const uid = auth.currentUser?.uid;
  if (!isFirebaseConfigured || !uid) return null;

  const designId = sanitizeDocId(`${uid}_${templateId}`);
  const docRef = doc(db, DESIGNS_COLLECTION, designId);
  try {
    const snap = await getDoc(docRef);
    if (!snap.exists()) return null;
    const data = snap.data();

    const pagesColRef = collection(db, DESIGNS_COLLECTION, designId, PAGES_SUBCOLLECTION);
    const pagesSnap = await getDocs(
      query(pagesColRef, where('userId', '==', uid), limit(MAX_PAGES_PER_DESIGN)),
    );
    if (pagesSnap.empty) return null;

    const loadedPages: CanvasPage[] = [];
    pagesSnap.forEach((pSnap) => {
      const p = pSnap.data();
      let elements: CanvasElement[] = [];
      let audio: AudioConfig = normalizeAudioConfig({
        trackId: null,
        title: null,
        src: null,
        isUploaded: false,
        volume: 0.8,
        durationLabel: 'Muted',
      });
      try {
        const parsedEl = JSON.parse(String(p.elementsJson ?? '[]'));
        if (Array.isArray(parsedEl)) elements = parsedEl as CanvasElement[];
      } catch {
        elements = [];
      }
      try {
        const parsedAudio = JSON.parse(String(p.audioJson ?? '{}'));
        if (parsedAudio && typeof parsedAudio === 'object') {
          audio = normalizeAudioConfig({...audio, ...(parsedAudio as Partial<AudioConfig>)});
        }
      } catch {
        // Use fallback muted audio
      }

      const pageType: PageType =
        p.pageType === 'balloon-burst' || p.pageType === 'scratch-card'
          ? p.pageType
          : 'standard';
      let balloonGame: BalloonGameConfig | undefined;
      let scratchGame: ScratchGameConfig | undefined;
      if (typeof p.gameConfigJson === 'string' && p.gameConfigJson.length > 2) {
        try {
          const parsedGame = JSON.parse(p.gameConfigJson);
          if (pageType === 'balloon-burst' && parsedGame && Array.isArray(parsedGame.slides)) {
            balloonGame = parsedGame as BalloonGameConfig;
          } else if (pageType === 'scratch-card' && parsedGame && Array.isArray(parsedGame.slides)) {
            scratchGame = parsedGame as ScratchGameConfig;
          }
        } catch {
          // Ignore malformed game config
        }
      }

      loadedPages.push({
        id: String(p.id ?? pSnap.id),
        name: String(p.name ?? 'Page'),
        order: typeof p.order === 'number' ? p.order : loadedPages.length,
        pageType,
        aspectRatio: {
          width: typeof p.aspectWidth === 'number' ? p.aspectWidth : 3,
          height: typeof p.aspectHeight === 'number' ? p.aspectHeight : 4,
        },
        background: {
          color: validHex(String(p.backgroundColor ?? '#FFFFFF'), '#FFFFFF'),
          accentColor: validHex(String(p.backgroundAccentColor ?? '#E6F0FB'), '#E6F0FB'),
          style: (['solid', 'bokeh', 'gradient', 'pastel-dots'].includes(String(p.backgroundStyle))
            ? String(p.backgroundStyle)
            : 'solid') as BackgroundStyleKind,
        },
        elements,
        audio,
        ...(balloonGame ? {balloonGame} : {}),
        ...(scratchGame ? {scratchGame} : {}),
      });
    });

    loadedPages.sort((a, b) => a.order - b.order);
    const ts = data.updatedAt && typeof data.updatedAt.toDate === 'function'
      ? data.updatedAt.toDate().toISOString()
      : new Date(0).toISOString();

    return {
      pages: loadedPages,
      activePageId: typeof data.activePageId === 'string' ? data.activePageId : loadedPages[0]?.id,
      audioScope: data.audioScope === 'per-page' ? 'per-page' : 'continuous',
      updatedAt: ts,
    };
  } catch {
    return null;
  }
}

export interface MediaUploadOptions {
  file: File;
  kind: 'image' | 'video' | 'audio';
  templateId: string;
  onProgress?: (percent: number) => void;
}

const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50 MB
const MAX_AUDIO_BYTES = 15 * 1024 * 1024; // 15 MB

export function validateEditorMediaFile(
  file: File,
  kind: 'image' | 'video' | 'audio',
): string | null {
  if (kind === 'image') {
    if (!file.type.startsWith('image/')) {
      return 'Please select a valid image file (PNG, JPG, or WebP).';
    }
    if (file.size > MAX_IMAGE_BYTES) {
      return 'Image must be smaller than 10 MB.';
    }
  } else if (kind === 'video') {
    if (!file.type.startsWith('video/')) {
      return 'Please select a valid video file (MP4, WebM, or MOV).';
    }
    if (file.size > MAX_VIDEO_BYTES) {
      return 'Video must be smaller than 50 MB.';
    }
  } else {
    if (!file.type.startsWith('audio/')) {
      return 'Please select a valid audio file (MP3, WAV, M4A, or OGG).';
    }
    if (file.size > MAX_AUDIO_BYTES) {
      return 'Audio file must be smaller than 15 MB.';
    }
  }
  return null;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read file.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsDataURL(file);
  });
}

/**
 * Uploads editor media to Firebase Storage when authenticated and configured,
 * with a clean local fallback (Data URL for small images / Object URL for video & audio)
 * so uploads work reliably in offline or unauthenticated sessions.
 */
export async function uploadEditorMediaAsset(
  options: MediaUploadOptions,
): Promise<{asset?: UploadedMediaAsset; error?: string; usedLocalFallback?: boolean}> {
  const {file, kind, templateId, onProgress} = options;
  const validationError = validateEditorMediaFile(file, kind);
  if (validationError) {
    return {error: validationError};
  }

  const assetId = `${kind}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
  const uid = auth.currentUser?.uid;

  if (isFirebaseConfigured && uid && getApps().length > 0) {
    try {
      const storage = getStorage(getApp());
      const path = `editor-media/${uid}/${sanitizeDocId(templateId)}/${assetId}-${safeName}`;
      const fileRef = storageRef(storage, path);
      const task = uploadBytesResumable(fileRef, file, {contentType: file.type});

      const downloadUrl = await new Promise<string>((resolve, reject) => {
        const timeout = window.setTimeout(() => {
          task.cancel();
          reject(new Error('Upload timed out'));
        }, 15_000);

        task.on(
          'state_changed',
          (snapshot) => {
            if (snapshot.totalBytes > 0 && onProgress) {
              const pct = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
              onProgress(pct);
            }
          },
          (err) => {
            window.clearTimeout(timeout);
            reject(err);
          },
          async () => {
            window.clearTimeout(timeout);
            try {
              const url = await getDownloadURL(task.snapshot.ref);
              resolve(url);
            } catch (err) {
              reject(err);
            }
          },
        );
      });

      onProgress?.(100);
      return {
        asset: {
          id: assetId,
          kind,
          name: file.name,
          url: downloadUrl,
          storagePath: path,
          sizeBytes: file.size,
          mimeType: file.type,
          uploadedAt: new Date().toISOString(),
        },
        usedLocalFallback: false,
      };
    } catch {
      // Gracefully fall through to local media handling if Storage rules/CORS aren't ready
    }
  }

  onProgress?.(35);
  try {
    const localUrl =
      kind === 'image' && file.size <= 3 * 1024 * 1024
        ? await readFileAsDataUrl(file)
        : URL.createObjectURL(file);
    onProgress?.(100);
    return {
      asset: {
        id: assetId,
        kind,
        name: file.name,
        url: localUrl,
        sizeBytes: file.size,
        mimeType: file.type,
        uploadedAt: new Date().toISOString(),
      },
      usedLocalFallback: true,
    };
  } catch {
    return {error: 'Could not process the selected file. Please try another file.'};
  }
}
