import QRCode from 'qrcode';

export const PUBLIC_BRAND_BASE_URL = 'https://infinitecelebrations.com/';
export const MIN_SLUG_LENGTH = 3;
export const MAX_SLUG_LENGTH = 48;
export const PIN_ALGO_ID = 'pbkdf2-sha256-120k';
const PIN_PBKDF2_ITERATIONS = 120_000;

export const RESERVED_SLUGS = new Set([
  'admin',
  'administrator',
  'superadmin',
  'login',
  'signin',
  'signup',
  'register',
  'logout',
  'forgot-password',
  'reset-password',
  'profile',
  'account',
  'settings',
  'explore',
  'moments',
  'my-moments',
  'home',
  'about',
  'about-us',
  'contact',
  'contact-us',
  'faqs',
  'faq',
  'help',
  'support',
  'reviews',
  'birthday',
  'birthday-celebrations',
  'personalize',
  'editor',
  'publish',
  'preview',
  'api',
  'app',
  'www',
  'static',
  'assets',
  'terms',
  'privacy',
  'pricing',
  'offers',
  'templates',
  'null',
  'undefined',
]);

export const SLUG_TAKEN_MESSAGE =
  'This link is already taken. Please choose another name.';

/**
 * Sanitizes a raw custom link slug to lowercase alphanumeric + single hyphens.
 */
export function sanitizeSlug(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, MAX_SLUG_LENGTH)
    .replace(/-+$/g, '');
}

/**
 * Sanitizes live input while typing so users can type a trailing hyphen before the next word.
 */
export function sanitizeSlugInput(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-+/, '')
    .slice(0, MAX_SLUG_LENGTH);
}

export function validateSlug(slug: string): {valid: boolean; error?: string} {
  if (!slug) {
    return {valid: false, error: 'Please enter a custom link name.'};
  }
  if (!/^[a-z0-9-]+$/.test(slug)) {
    return {
      valid: false,
      error: 'Use only lowercase letters, numbers, and hyphens.',
    };
  }
  if (slug.startsWith('-') || slug.endsWith('-') || slug.includes('--')) {
    return {
      valid: false,
      error: 'Link cannot start, end, or repeat hyphens.',
    };
  }
  if (slug.length < MIN_SLUG_LENGTH) {
    return {
      valid: false,
      error: `Link name must be at least ${MIN_SLUG_LENGTH} characters.`,
    };
  }
  if (slug.length > MAX_SLUG_LENGTH) {
    return {
      valid: false,
      error: `Link name must be ${MAX_SLUG_LENGTH} characters or fewer.`,
    };
  }
  if (RESERVED_SLUGS.has(slug)) {
    return {
      valid: false,
      error: SLUG_TAKEN_MESSAGE,
    };
  }
  return {valid: true};
}

/**
 * Generates candidate alternative slugs from a taken base slug.
 * Callers MUST verify each candidate's actual backend availability before displaying.
 */
export function buildCandidateSlugs(baseSlug: string): string[] {
  const clean = sanitizeSlug(baseSlug) || 'my-moment';
  const year = new Date().getFullYear();
  const candidates = [
    `${clean}-${year}`,
    `${clean}-celebration`,
    `birthday-for-${clean}`,
    `${clean}-special`,
    `celebrate-${clean}`,
    `${clean}-wishes`,
    `${clean}-moment`,
  ];

  const unique: string[] = [];
  for (const raw of candidates) {
    const candidate = sanitizeSlug(raw);
    if (
      candidate !== clean &&
      validateSlug(candidate).valid &&
      !unique.includes(candidate)
    ) {
      unique.push(candidate);
    }
  }
  return unique;
}

/**
 * Builds an unguessable, non-sequential celebration slug for QR publishing.
 * Contains zero Firebase UIDs or internal database document IDs.
 */
export function generateOpaqueCelebrationSlug(): string {
  const alphabet = 'abcdefghjkmnpqrstuvwxyz23456789';
  const bytes = new Uint8Array(12);
  if (typeof globalThis.crypto !== 'undefined' && globalThis.crypto.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  let suffix = '';
  for (let i = 0; i < bytes.length; i += 1) {
    suffix += alphabet[bytes[i] % alphabet.length];
  }
  return `c-${suffix}`;
}

export function buildBrandDisplayUrl(slug: string): string {
  return `${PUBLIC_BRAND_BASE_URL}${sanitizeSlug(slug)}`;
}

/**
 * Returns the live shareable URL inside the running app so QR scans & previews work directly.
 */
export function buildLiveShareUrl(slug: string): string {
  const safeSlug = sanitizeSlug(slug);
  if (typeof window === 'undefined') {
    return `${PUBLIC_BRAND_BASE_URL}${safeSlug}`;
  }
  return `${window.location.origin}${window.location.pathname}#c/${encodeURIComponent(safeSlug)}`;
}

export function sanitizePinInput(raw: string): string {
  return raw.replace(/\D/g, '').slice(0, 4);
}

export function validateFourDigitPin(
  pin: string,
  confirmPin: string,
): {valid: boolean; error?: string} {
  if (!/^\d{4}$/.test(pin)) {
    return {valid: false, error: 'Please enter a 4-digit numeric secret code.'};
  }
  if (!/^\d{4}$/.test(confirmPin)) {
    return {valid: false, error: 'Please confirm your 4-digit secret code.'};
  }
  if (pin !== confirmPin) {
    return {valid: false, error: 'Secret codes do not match. Please try again.'};
  }
  return {valid: true};
}

function bytesToBase64(bytes: Uint8Array): string {
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(bytes).toString('base64');
  }
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array {
  if (typeof Buffer !== 'undefined') {
    return new Uint8Array(Buffer.from(b64, 'base64'));
  }
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

/**
 * Derives a salted PBKDF2-SHA256 hash of a 4-digit PIN using Web Crypto.
 * Never returns or persists the plaintext PIN.
 */
export async function hashPinWithSalt(
  pin: string,
  existingSaltBase64?: string,
): Promise<{salt: string; hash: string; algo: string}> {
  if (!/^\d{4}$/.test(pin)) {
    throw new Error('Secret code must be exactly 4 numeric digits.');
  }

  const subtle = globalThis.crypto?.subtle;
  if (!subtle) {
    throw new Error('Secure cryptography is unavailable in this browser.');
  }

  const saltBytes = existingSaltBase64
    ? base64ToBytes(existingSaltBase64)
    : globalThis.crypto.getRandomValues(new Uint8Array(16));
  const saltBuffer = saltBytes.buffer.slice(
    saltBytes.byteOffset,
    saltBytes.byteOffset + saltBytes.byteLength,
  ) as ArrayBuffer;

  const keyMaterial = await subtle.importKey(
    'raw',
    new TextEncoder().encode(pin),
    'PBKDF2',
    false,
    ['deriveBits'],
  );

  const derivedBits = await subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBuffer,
      iterations: PIN_PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    256,
  );

  return {
    salt: bytesToBase64(saltBytes),
    hash: bytesToBase64(new Uint8Array(derivedBits)),
    algo: PIN_ALGO_ID,
  };
}

export async function verifyPinHash(
  pin: string,
  saltBase64: string,
  expectedHashBase64: string,
): Promise<boolean> {
  if (!/^\d{4}$/.test(pin) || !saltBase64 || !expectedHashBase64) {
    return false;
  }
  try {
    const derived = await hashPinWithSalt(pin, saltBase64);
    return constantTimeEqual(derived.hash, expectedHashBase64);
  } catch {
    return false;
  }
}

/**
 * Generates a real, scannable high-resolution QR code PNG data URL.
 */
export async function generateQrCodeDataUrl(url: string): Promise<string> {
  return QRCode.toDataURL(url, {
    width: 512,
    margin: 2,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#0F2445',
      light: '#FFFFFF',
    },
  });
}
