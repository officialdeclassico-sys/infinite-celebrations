import {
  doc,
  getDoc,
  runTransaction,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import {
  buildCandidateSlugs,
  buildLiveShareUrl,
  generateOpaqueCelebrationSlug,
  generateQrCodeDataUrl,
  hashPinWithSalt,
  PIN_ALGO_ID,
  RESERVED_SLUGS,
  sanitizeSlug,
  SLUG_TAKEN_MESSAGE,
  validateFourDigitPin,
  validateSlug,
  verifyPinHash,
} from '../utils/celebrationPublish';
import {ensureDocumentPages, MAX_PAGES_PER_DESIGN, normalizeAudioConfig} from '../utils/editorPages';
import type {
  AudioConfig,
  AudioScope,
  CanvasElement,
  CanvasPage,
  DesignDocument,
} from '../utils/editorTypes';
import {auth, db, isFirebaseConfigured} from './firebase';

const PUBLISHED_SLUGS_COLLECTION = 'publishedSlugs';
const USER_PUBLICATIONS_COLLECTION = 'userPublications';
const PUBLISHED_CELEBRATIONS_COLLECTION = 'publishedCelebrations';

const MAX_PUBLIC_PAGES_JSON_CHARS = 180_000;
const MAX_PUBLIC_AUDIO_JSON_CHARS = 4_000;
const PIN_LOCK_STORAGE_PREFIX = 'ic_pin_lock_v1_';
const MAX_PIN_ATTEMPTS = 5;
const PIN_LOCKOUT_MS = 5 * 60 * 1000; // 5 minutes

export type PublishMethod = 'qr' | 'custom-link';

export interface SlugAvailabilityResult {
  slug: string;
  available: boolean;
  reason?: string;
}

export interface PublishedCelebrationRecord {
  slug: string;
  title: string;
  category: string;
  audioScope: AudioScope;
  pages: CanvasPage[];
  audio: AudioConfig;
  pinEnabled: boolean;
  pinSalt?: string;
  pinHash?: string;
  pinAlgo?: string;
  isPublished: boolean;
  publishedAt: string;
  updatedAt: string;
}

export interface PublishCelebrationResult {
  success: boolean;
  slug?: string;
  method?: PublishMethod;
  liveUrl?: string;
  qrDataUrl?: string;
  pinEnabled?: boolean;
  error?: string;
  suggestions?: string[];
}

export interface PinLockState {
  locked: boolean;
  remainingAttempts: number;
  lockUntilMs: number | null;
  secondsLeft: number;
}

function sanitizeDocId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
}

function sanitizePublicSurpriseMedia(url?: string): string | undefined {
  if (!url) return undefined;
  if (url.startsWith('blob:') || (url.startsWith('data:') && url.length > 150_000)) {
    return undefined;
  }
  return url;
}

function serializePagesForPublic(pages: CanvasPage[]): string {
  const safePages = pages.slice(0, MAX_PAGES_PER_DESIGN).map((page, index) => ({
    id: sanitizeDocId(page.id || `page-${index + 1}`),
    name: (page.name || `Page ${index + 1}`).slice(0, 80),
    order: index,
    pageType:
      page.pageType === 'balloon-burst' || page.pageType === 'scratch-card'
        ? page.pageType
        : 'standard',
    aspectRatio: {
      width: Math.max(1, Math.min(100, Math.round(page.aspectRatio?.width ?? 3))),
      height: Math.max(1, Math.min(100, Math.round(page.aspectRatio?.height ?? 4))),
    },
    background: page.background,
    elements: page.elements.map((el): CanvasElement => {
      if (
        (el.type === 'image' || el.type === 'video') &&
        (el.src.startsWith('blob:') ||
          (el.src.startsWith('data:') && el.src.length > 150_000))
      ) {
        return {...el, src: ''};
      }
      return el;
    }),
    audio: sanitizeAudioObject(page.audio),
    ...(page.pageType === 'balloon-burst' && page.balloonGame
      ? {
          balloonGame: {
            sounds: {...page.balloonGame.sounds},
            slides: page.balloonGame.slides.map((s) => ({
              ...s,
              balloons: s.balloons.map((b) => ({
                ...b,
                surprise: {
                  ...b.surprise,
                  mediaUrl: sanitizePublicSurpriseMedia(b.surprise.mediaUrl),
                },
              })),
            })),
          },
        }
      : {}),
    ...(page.pageType === 'scratch-card' && page.scratchGame
      ? {
          scratchGame: {
            sounds: {...page.scratchGame.sounds},
            slides: page.scratchGame.slides.map((s) => ({
              ...s,
              hiddenContent: {
                ...s.hiddenContent,
                mediaUrl: sanitizePublicSurpriseMedia(s.hiddenContent.mediaUrl),
              },
            })),
          },
        }
      : {}),
  }));

  const fullJson = JSON.stringify(safePages);
  if (fullJson.length <= MAX_PUBLIC_PAGES_JSON_CHARS) {
    return fullJson;
  }

  // Fallback: strip all inline data URIs so Firestore publish still succeeds cleanly
  const compactPages = safePages.map((page) => ({
    ...page,
    elements: page.elements.map((el): CanvasElement => {
      if (
        (el.type === 'image' || el.type === 'video') &&
        (el.src.startsWith('blob:') || el.src.startsWith('data:'))
      ) {
        return {...el, src: ''};
      }
      return el;
    }),
    ...(page.balloonGame
      ? {
          balloonGame: {
            ...page.balloonGame,
            slides: page.balloonGame.slides.map((s) => ({
              ...s,
              balloons: s.balloons.map((b) => ({
                ...b,
                surprise: {
                  ...b.surprise,
                  mediaUrl:
                    b.surprise.mediaUrl &&
                    (b.surprise.mediaUrl.startsWith('blob:') ||
                      b.surprise.mediaUrl.startsWith('data:'))
                      ? undefined
                      : b.surprise.mediaUrl,
                },
              })),
            })),
          },
        }
      : {}),
    ...(page.scratchGame
      ? {
          scratchGame: {
            ...page.scratchGame,
            slides: page.scratchGame.slides.map((s) => ({
              ...s,
              hiddenContent: {
                ...s.hiddenContent,
                mediaUrl:
                  s.hiddenContent.mediaUrl &&
                  (s.hiddenContent.mediaUrl.startsWith('blob:') ||
                    s.hiddenContent.mediaUrl.startsWith('data:'))
                    ? undefined
                    : s.hiddenContent.mediaUrl,
              },
            })),
          },
        }
      : {}),
  }));
  return JSON.stringify(compactPages).slice(0, MAX_PUBLIC_PAGES_JSON_CHARS);
}

function sanitizeAudioObject(audio: AudioConfig): AudioConfig {
  const normalized = normalizeAudioConfig(audio);
  const safeSrc =
    normalized.src &&
    !normalized.src.startsWith('blob:') &&
    !normalized.src.startsWith('data:')
      ? normalized.src.slice(0, 1024)
      : null;

  return {
    ...normalized,
    src: safeSrc,
    waveformPeaks: Array.isArray(normalized.waveformPeaks)
      ? normalized.waveformPeaks.slice(0, 56).map((v) => Number(v.toFixed(2)))
      : undefined,
  };
}

function serializeAudioForPublic(audio: AudioConfig): string {
  const json = JSON.stringify(sanitizeAudioObject(audio));
  return json.length <= MAX_PUBLIC_AUDIO_JSON_CHARS ? json : '{}';
}

/**
 * Real backend slug availability check against Firestore /publishedSlugs/{slug}.
 * Zero private customer info (UID, email, title, designId) is ever read or returned.
 */
export async function checkSlugAvailability(
  rawSlug: string,
  allowOwnedByCurrentUser = true,
): Promise<SlugAvailabilityResult> {
  const slug = sanitizeSlug(rawSlug);
  const validation = validateSlug(slug);
  if (!validation.valid) {
    return {slug, available: false, reason: validation.error};
  }

  if (RESERVED_SLUGS.has(slug)) {
    return {slug, available: false, reason: SLUG_TAKEN_MESSAGE};
  }

  if (!isFirebaseConfigured) {
    return {
      slug,
      available: false,
      reason: 'Publishing service is unavailable right now.',
    };
  }

  try {
    const slugRef = doc(db, PUBLISHED_SLUGS_COLLECTION, slug);
    const snap = await getDoc(slugRef);
    if (!snap.exists()) {
      return {slug, available: true};
    }

    const data = snap.data();
    const expiresAt = data?.expiresAt;
    if (
      data?.status === 'reserved' &&
      expiresAt instanceof Timestamp &&
      expiresAt.toMillis() < Date.now()
    ) {
      return {slug, available: true};
    }

    // If the signed-in user already owns this slug, allow them to republish/update it.
    const uid = auth.currentUser?.uid;
    if (allowOwnedByCurrentUser && uid) {
      try {
        const pubSnap = await getDoc(doc(db, USER_PUBLICATIONS_COLLECTION, slug));
        if (pubSnap.exists() && pubSnap.data()?.userId === uid) {
          return {slug, available: true};
        }
      } catch {
        // Non-owner read denied by security rules — simply report taken without leaking info.
      }
    }

    return {slug, available: false, reason: SLUG_TAKEN_MESSAGE};
  } catch {
    return {
      slug,
      available: false,
      reason: 'Unable to verify link availability right now. Please try again.',
    };
  }
}

/**
 * Generates alternative slug suggestions and returns ONLY those confirmed available
 * by the Firestore backend.
 */
export async function getAvailableSlugSuggestions(
  baseSlug: string,
  limitCount = 3,
): Promise<string[]> {
  const candidates = buildCandidateSlugs(baseSlug);
  const results = await Promise.all(
    candidates.map(async (candidate) => {
      const check = await checkSlugAvailability(candidate, false);
      return check.available ? candidate : null;
    }),
  );
  return results.filter((item): item is string => Boolean(item)).slice(0, limitCount);
}

/**
 * Atomically reserves the slug, records private ownership mapping, and publishes the
 * celebration document to the public collection (with optional salted PBKDF2 PIN hash).
 */
export async function publishCelebrationAtomic(params: {
  design: DesignDocument;
  method: PublishMethod;
  customSlug?: string;
  pinEnabled: boolean;
  pin?: string;
  confirmPin?: string;
}): Promise<PublishCelebrationResult> {
  const uid = auth.currentUser?.uid;
  if (!isFirebaseConfigured) {
    return {success: false, error: 'Publishing service is not configured.'};
  }
  if (!uid) {
    return {
      success: false,
      error: 'Please sign in to publish and share your celebration.',
    };
  }

  const ensured = ensureDocumentPages(params.design);
  const pages = ensured.pages ?? [];
  if (pages.length === 0) {
    return {success: false, error: 'Add at least one page before publishing.'};
  }

  let slug: string;
  if (params.method === 'custom-link') {
    slug = sanitizeSlug(params.customSlug ?? '');
    const slugCheck = validateSlug(slug);
    if (!slugCheck.valid) {
      return {success: false, error: slugCheck.error};
    }
  } else {
    slug = generateOpaqueCelebrationSlug();
  }

  let pinFields: {
    pinEnabled: boolean;
    pinSalt?: string;
    pinHash?: string;
    pinAlgo?: string;
  } = {pinEnabled: false};

  if (params.method === 'qr' && params.pinEnabled) {
    const pinValidation = validateFourDigitPin(
      params.pin ?? '',
      params.confirmPin ?? '',
    );
    if (!pinValidation.valid) {
      return {success: false, error: pinValidation.error};
    }
    const derived = await hashPinWithSalt(params.pin ?? '');
    pinFields = {
      pinEnabled: true,
      pinSalt: derived.salt,
      pinHash: derived.hash,
      pinAlgo: PIN_ALGO_ID,
    };
  }

  const pagesJson = serializePagesForPublic(pages);
  const audioJson = serializeAudioForPublic(ensured.audio);
  const audioScope: AudioScope =
    ensured.audioScope === 'per-page' ? 'per-page' : 'continuous';
  const designId = sanitizeDocId(`${uid}_${ensured.templateId}`);
  const templateId = sanitizeDocId(ensured.templateId);
  const safeTitle = (ensured.title || 'Infinite Celebration').trim().slice(0, 100);
  const safeCategory = (ensured.category || 'celebration').trim().slice(0, 64);

  const slugRef = doc(db, PUBLISHED_SLUGS_COLLECTION, slug);
  const userPubRef = doc(db, USER_PUBLICATIONS_COLLECTION, slug);
  const publicRef = doc(db, PUBLISHED_CELEBRATIONS_COLLECTION, slug);

  try {
    await runTransaction(db, async (tx) => {
      const existingSlugSnap = await tx.get(slugRef);
      const existingUserPubSnap = await tx.get(userPubRef);
      const existingPublicSnap = await tx.get(publicRef);

      let isOwnedByMe = false;
      if (existingUserPubSnap.exists()) {
        if (existingUserPubSnap.data()?.userId === uid) {
          isOwnedByMe = true;
        } else {
          throw new Error('SLUG_TAKEN');
        }
      }

      if (existingSlugSnap.exists() && !isOwnedByMe) {
        const sData = existingSlugSnap.data();
        const isExpiredReservation =
          sData?.status === 'reserved' &&
          sData?.expiresAt instanceof Timestamp &&
          sData.expiresAt.toMillis() < Date.now();
        if (!isExpiredReservation) {
          throw new Error('SLUG_TAKEN');
        }
      }

      const now = serverTimestamp();

      // 1. Public zero-PII slug lock record
      tx.set(slugRef, {
        slug,
        status: 'published',
        createdAt: existingSlugSnap.exists()
          ? (existingSlugSnap.data()?.createdAt ?? now)
          : now,
      });

      // 2. Private owner-only publication record
      tx.set(userPubRef, {
        slug,
        userId: uid,
        designId,
        templateId,
        status: 'published',
        createdAt: existingUserPubSnap.exists()
          ? (existingUserPubSnap.data()?.createdAt ?? now)
          : now,
        updatedAt: now,
      });

      // 3. Public celebration payload (strictly zero UID/email/designId/plaintext PIN)
      const publicPayload: Record<string, unknown> = {
        slug,
        title: safeTitle,
        category: safeCategory,
        audioScope,
        pagesJson,
        audioJson,
        pinEnabled: pinFields.pinEnabled,
        isPublished: true,
        publishedAt: existingPublicSnap.exists()
          ? (existingPublicSnap.data()?.publishedAt ?? now)
          : now,
        updatedAt: now,
      };
      if (pinFields.pinEnabled && pinFields.pinSalt && pinFields.pinHash) {
        publicPayload.pinSalt = pinFields.pinSalt;
        publicPayload.pinHash = pinFields.pinHash;
        publicPayload.pinAlgo = pinFields.pinAlgo ?? PIN_ALGO_ID;
      }

      tx.set(publicRef, publicPayload, {merge: false});
    });

    const liveUrl = buildLiveShareUrl(slug);
    const qrDataUrl = await generateQrCodeDataUrl(liveUrl);

    return {
      success: true,
      slug,
      method: params.method,
      liveUrl,
      qrDataUrl,
      pinEnabled: pinFields.pinEnabled,
    };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (msg === 'SLUG_TAKEN' || msg.includes('permission-denied')) {
      if (params.method === 'custom-link') {
        const suggestions = await getAvailableSlugSuggestions(slug);
        return {
          success: false,
          error: SLUG_TAKEN_MESSAGE,
          suggestions,
        };
      }
      return {
        success: false,
        error: 'Could not publish right now. Please try again.',
      };
    }
    return {
      success: false,
      error: 'Could not publish your celebration. Check your connection and try again.',
    };
  }
}

/**
 * Loads a published celebration by slug for the public viewer route.
 * Unpublished or missing slugs always return null.
 */
export async function loadPublishedCelebrationBySlug(
  rawSlug: string,
): Promise<PublishedCelebrationRecord | null> {
  const slug = sanitizeSlug(rawSlug);
  if (!validateSlug(slug).valid || !isFirebaseConfigured) {
    return null;
  }

  try {
    const snap = await getDoc(doc(db, PUBLISHED_CELEBRATIONS_COLLECTION, slug));
    if (!snap.exists()) return null;
    const data = snap.data();
    if (data?.isPublished !== true) return null;

    let pages: CanvasPage[] = [];
    try {
      const parsed = JSON.parse(String(data.pagesJson ?? '[]'));
      if (Array.isArray(parsed)) {
        pages = parsed as CanvasPage[];
      }
    } catch {
      pages = [];
    }

    let audio: AudioConfig = normalizeAudioConfig({
      trackId: null,
      title: null,
      src: null,
      isUploaded: false,
      volume: 0.8,
      durationLabel: 'Muted',
    });
    try {
      const parsedAudio = JSON.parse(String(data.audioJson ?? '{}'));
      if (parsedAudio && typeof parsedAudio === 'object') {
        audio = normalizeAudioConfig({
          ...audio,
          ...(parsedAudio as Partial<AudioConfig>),
        });
      }
    } catch {
      // Fallback muted audio
    }

    const publishedAt =
      data.publishedAt && typeof data.publishedAt.toDate === 'function'
        ? data.publishedAt.toDate().toISOString()
        : new Date().toISOString();
    const updatedAt =
      data.updatedAt && typeof data.updatedAt.toDate === 'function'
        ? data.updatedAt.toDate().toISOString()
        : publishedAt;

    return {
      slug: String(data.slug ?? slug),
      title: String(data.title ?? 'Infinite Celebration'),
      category: String(data.category ?? 'celebration'),
      audioScope: data.audioScope === 'per-page' ? 'per-page' : 'continuous',
      pages,
      audio,
      pinEnabled: data.pinEnabled === true,
      pinSalt: typeof data.pinSalt === 'string' ? data.pinSalt : undefined,
      pinHash: typeof data.pinHash === 'string' ? data.pinHash : undefined,
      pinAlgo: typeof data.pinAlgo === 'string' ? data.pinAlgo : undefined,
      isPublished: true,
      publishedAt,
      updatedAt,
    };
  } catch {
    return null;
  }
}

export function getPinLockState(slug: string): PinLockState {
  if (typeof window === 'undefined' || !window.localStorage) {
    return {locked: false, remainingAttempts: MAX_PIN_ATTEMPTS, lockUntilMs: null, secondsLeft: 0};
  }
  try {
    const raw = window.localStorage.getItem(`${PIN_LOCK_STORAGE_PREFIX}${sanitizeSlug(slug)}`);
    if (!raw) {
      return {locked: false, remainingAttempts: MAX_PIN_ATTEMPTS, lockUntilMs: null, secondsLeft: 0};
    }
    const parsed = JSON.parse(raw) as {attempts?: number; lockUntilMs?: number | null};
    const now = Date.now();
    if (parsed.lockUntilMs && parsed.lockUntilMs > now) {
      return {
        locked: true,
        remainingAttempts: 0,
        lockUntilMs: parsed.lockUntilMs,
        secondsLeft: Math.ceil((parsed.lockUntilMs - now) / 1000),
      };
    }
    if (parsed.lockUntilMs && parsed.lockUntilMs <= now) {
      clearPinAttempts(slug);
      return {locked: false, remainingAttempts: MAX_PIN_ATTEMPTS, lockUntilMs: null, secondsLeft: 0};
    }
    const attempts = Math.max(0, Math.min(MAX_PIN_ATTEMPTS, Number(parsed.attempts ?? 0)));
    return {
      locked: false,
      remainingAttempts: Math.max(0, MAX_PIN_ATTEMPTS - attempts),
      lockUntilMs: null,
      secondsLeft: 0,
    };
  } catch {
    return {locked: false, remainingAttempts: MAX_PIN_ATTEMPTS, lockUntilMs: null, secondsLeft: 0};
  }
}

export function recordFailedPinAttempt(slug: string): PinLockState {
  const current = getPinLockState(slug);
  const nextAttempts = Math.min(MAX_PIN_ATTEMPTS, MAX_PIN_ATTEMPTS - current.remainingAttempts + 1);
  const shouldLock = nextAttempts >= MAX_PIN_ATTEMPTS;
  const lockUntilMs = shouldLock ? Date.now() + PIN_LOCKOUT_MS : null;

  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(
        `${PIN_LOCK_STORAGE_PREFIX}${sanitizeSlug(slug)}`,
        JSON.stringify({attempts: nextAttempts, lockUntilMs}),
      );
    } catch {
      // ignore storage quota errors
    }
  }

  return {
    locked: shouldLock,
    remainingAttempts: Math.max(0, MAX_PIN_ATTEMPTS - nextAttempts),
    lockUntilMs,
    secondsLeft: shouldLock ? Math.ceil(PIN_LOCKOUT_MS / 1000) : 0,
  };
}

export function clearPinAttempts(slug: string): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.removeItem(`${PIN_LOCK_STORAGE_PREFIX}${sanitizeSlug(slug)}`);
  } catch {
    // ignore
  }
}

/**
 * Verifies a 4-digit secret code against the salted PBKDF2 hash with attempt rate limiting.
 */
export async function verifyCelebrationPin(
  record: PublishedCelebrationRecord,
  enteredPin: string,
): Promise<{ok: boolean; error?: string; lockState: PinLockState}> {
  const lockState = getPinLockState(record.slug);
  if (lockState.locked) {
    return {
      ok: false,
      error: `Too many incorrect attempts. Try again in ${Math.ceil(lockState.secondsLeft / 60)} min.`,
      lockState,
    };
  }
  if (!/^\d{4}$/.test(enteredPin)) {
    return {
      ok: false,
      error: 'Please enter all 4 digits.',
      lockState,
    };
  }
  if (!record.pinSalt || !record.pinHash) {
    return {
      ok: false,
      error: 'Unable to verify secret code right now.',
      lockState,
    };
  }

  const matched = await verifyPinHash(enteredPin, record.pinSalt, record.pinHash);
  if (matched) {
    clearPinAttempts(record.slug);
    return {
      ok: true,
      lockState: getPinLockState(record.slug),
    };
  }

  const updated = recordFailedPinAttempt(record.slug);
  return {
    ok: false,
    error: updated.locked
      ? 'Too many incorrect attempts. Please wait 5 minutes before trying again.'
      : `Incorrect secret code. ${updated.remainingAttempts} ${updated.remainingAttempts === 1 ? 'attempt' : 'attempts'} remaining.`,
    lockState: updated,
  };
}
