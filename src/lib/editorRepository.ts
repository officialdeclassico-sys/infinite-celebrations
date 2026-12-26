import {getApp, getApps} from 'firebase/app';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import {
  getDownloadURL,
  getStorage,
  ref as storageRef,
  uploadBytesResumable,
} from 'firebase/storage';
import {auth, db, handleFirestoreError, isFirebaseConfigured, OperationType} from './firebase';
import type {DesignDocument, UploadedMediaAsset} from '../utils/editorTypes';

const LOCAL_DESIGNS_KEY = 'ic_editor_designs_v1';
const DESIGNS_COLLECTION = 'templateDesigns';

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

/**
 * Saves bounded metadata ONLY to Firestore (/templateDesigns/{designId})
 * when the user is signed in and Firebase is configured.
 * Full editable layer state + offline recovery lives in localStorage.
 */
export async function syncDesignMetadataToFirestore(
  design: DesignDocument,
): Promise<{synced: boolean; reason?: string}> {
  const uid = auth.currentUser?.uid;
  if (!isFirebaseConfigured || !uid) {
    return {synced: false, reason: 'local-only'};
  }

  const designId = sanitizeDocId(`${uid}_${design.templateId}`);
  const docRef = doc(db, DESIGNS_COLLECTION, designId);
  const headlineEl = design.elements.find((el) => el.type === 'text');
  const textPreview =
    headlineEl && headlineEl.type === 'text'
      ? headlineEl.content.replace(/\s+/g, ' ').trim().slice(0, 240)
      : design.title.slice(0, 240);

  const validBgHex = /^#[0-9a-fA-F]{3,8}$/.test(design.background.color)
    ? design.background.color
    : '#FF3677';

  try {
    const existingSnap = await getDoc(docRef);
    if (existingSnap.exists()) {
      await setDoc(
        docRef,
        {
          id: designId,
          userId: uid,
          templateId: sanitizeDocId(design.templateId),
          title: design.title.slice(0, 100) || 'Untitled Design',
          category: design.category.slice(0, 64) || 'custom',
          backgroundColor: validBgHex,
          backgroundStyle: design.background.style,
          elementCount: Math.min(200, design.elements.length),
          textPreview,
          createdAt: existingSnap.data().createdAt ?? serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
        {merge: false},
      );
    } else {
      await setDoc(docRef, {
        id: designId,
        userId: uid,
        templateId: sanitizeDocId(design.templateId),
        title: design.title.slice(0, 100) || 'Untitled Design',
        category: design.category.slice(0, 64) || 'custom',
        backgroundColor: validBgHex,
        backgroundStyle: design.background.style,
        elementCount: Math.min(200, design.elements.length),
        textPreview,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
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
