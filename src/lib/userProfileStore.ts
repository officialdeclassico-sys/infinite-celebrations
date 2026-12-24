import type {User} from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Timestamp,
} from 'firebase/firestore';
import {
  normalizeProviderIds,
  sanitizePhotoUrl,
  type AuthProviderId,
} from '../utils/auth';
import {sanitizeNameInput} from '../utils/profile';
import {db, handleFirestoreError, OperationType} from './firebase';

export interface NotificationPreferences {
  emailReminders: boolean;
  celebrationUpdates: boolean;
}

export interface CustomerProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string;
  phoneNumber: string;
  providerIds: AuthProviderId[];
  termsAccepted: boolean;
  termsAcceptedAt: string;
  notificationPreferences: NotificationPreferences;
  createdAt?: Timestamp | string | null;
  updatedAt?: Timestamp | string | null;
}

const DEFAULT_NOTIFICATIONS: NotificationPreferences = {
  emailReminders: true,
  celebrationUpdates: true,
};

function sanitizeDisplayName(raw: string | null | undefined, fallbackEmail: string): string {
  const cleaned = raw ? sanitizeNameInput(raw).slice(0, 80) : '';
  if (cleaned.length >= 1) {
    return cleaned;
  }
  const emailPrefix = fallbackEmail.split('@')[0]?.trim() ?? '';
  const cleanedPrefix = sanitizeNameInput(emailPrefix).slice(0, 80);
  return cleanedPrefix.length >= 1 ? cleanedPrefix : 'Celebration Guest';
}

function normalizeEmail(raw: string | null | undefined): string {
  return (raw ?? '').trim().toLowerCase().slice(0, 254);
}

function toCustomerProfile(
  uid: string,
  data: Record<string, unknown>,
  authUser: User,
): CustomerProfile {
  const email =
    typeof data.email === 'string' ? normalizeEmail(data.email) : normalizeEmail(authUser.email);
  const rawProviders = Array.isArray(data.providerIds)
    ? data.providerIds.filter((item): item is string => typeof item === 'string')
    : [];
  const mergedProviders = normalizeProviderIds([
    ...rawProviders,
    ...authUser.providerData.map((p) => p.providerId),
  ]);

  const rawPrefs = data.notificationPreferences;
  const notificationPreferences: NotificationPreferences =
    rawPrefs && typeof rawPrefs === 'object'
      ? {
          emailReminders:
            typeof (rawPrefs as {emailReminders?: unknown}).emailReminders === 'boolean'
              ? Boolean((rawPrefs as {emailReminders: boolean}).emailReminders)
              : true,
          celebrationUpdates:
            typeof (rawPrefs as {celebrationUpdates?: unknown}).celebrationUpdates === 'boolean'
              ? Boolean((rawPrefs as {celebrationUpdates: boolean}).celebrationUpdates)
              : true,
        }
      : DEFAULT_NOTIFICATIONS;

  return {
    uid,
    displayName:
      typeof data.displayName === 'string' && data.displayName.trim().length > 0
        ? data.displayName.trim().slice(0, 80)
        : sanitizeDisplayName(authUser.displayName, email),
    email,
    photoURL:
      typeof data.photoURL === 'string'
        ? sanitizePhotoUrl(data.photoURL)
        : sanitizePhotoUrl(authUser.photoURL),
    phoneNumber: typeof data.phoneNumber === 'string' ? data.phoneNumber.slice(0, 24) : '',
    providerIds: mergedProviders,
    termsAccepted: Boolean(data.termsAccepted),
    termsAcceptedAt:
      typeof data.termsAcceptedAt === 'string' ? data.termsAcceptedAt.slice(0, 64) : '',
    notificationPreferences,
    createdAt: (data.createdAt as Timestamp | string | null | undefined) ?? null,
    updatedAt: (data.updatedAt as Timestamp | string | null | undefined) ?? null,
  };
}

export async function fetchCustomerProfile(user: User): Promise<CustomerProfile | null> {
  const path = `users/${user.uid}`;
  try {
    const ref = doc(db, 'users', user.uid);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      return null;
    }
    return toCustomerProfile(user.uid, snap.data(), user);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

/**
 * Retrieves an existing customer profile without overwriting saved data,
 * or creates one keyed by the Firebase Auth UID on first sign-in / sign-up.
 */
export async function ensureCustomerProfile(
  user: User,
  options?: {
    displayName?: string;
    phoneNumber?: string;
    termsAccepted?: boolean;
    fallbackProvider?: AuthProviderId;
  },
): Promise<CustomerProfile> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);

  const existing = await fetchCustomerProfile(user);
  const currentProviders = normalizeProviderIds(
    user.providerData.map((p) => p.providerId),
    options?.fallbackProvider ?? 'password',
  );

  if (existing) {
    const mergedProviders = normalizeProviderIds([
      ...existing.providerIds,
      ...currentProviders,
    ]);
    const hasNewProvider =
      mergedProviders.length !== existing.providerIds.length ||
      mergedProviders.some((p, i) => p !== existing.providerIds[i]);
    const nextPhotoUrl = existing.photoURL || sanitizePhotoUrl(user.photoURL);
    const shouldSyncPhoto = nextPhotoUrl !== existing.photoURL;
    const nextEmail = existing.email || normalizeEmail(user.email);
    const shouldSyncEmail = nextEmail !== existing.email;

    if (hasNewProvider || shouldSyncPhoto || shouldSyncEmail) {
      try {
        await updateDoc(ref, {
          providerIds: mergedProviders,
          photoURL: nextPhotoUrl,
          email: nextEmail,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
      return {
        ...existing,
        providerIds: mergedProviders,
        photoURL: nextPhotoUrl,
        email: nextEmail,
      };
    }

    return existing;
  }

  const email = normalizeEmail(user.email);
  const displayName = sanitizeDisplayName(options?.displayName ?? user.displayName, email);
  const photoURL = sanitizePhotoUrl(user.photoURL);
  const phoneNumber = (options?.phoneNumber ?? '').trim().slice(0, 24);
  const termsAccepted = Boolean(options?.termsAccepted);
  const termsAcceptedAt = termsAccepted ? new Date().toISOString() : '';

  const payload = {
    uid: user.uid,
    displayName,
    email,
    photoURL,
    phoneNumber,
    providerIds: currentProviders,
    termsAccepted,
    termsAcceptedAt,
    notificationPreferences: DEFAULT_NOTIFICATIONS,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(ref, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  return {
    uid: user.uid,
    displayName,
    email,
    photoURL,
    phoneNumber,
    providerIds: currentProviders,
    termsAccepted,
    termsAcceptedAt,
    notificationPreferences: DEFAULT_NOTIFICATIONS,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export async function updateCustomerProfileFields(
  user: User,
  updates: {
    displayName?: string;
    phoneNumber?: string;
    termsAccepted?: boolean;
    notificationPreferences?: NotificationPreferences;
  },
): Promise<CustomerProfile> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  const existing = await ensureCustomerProfile(user);

  const nextDisplayName =
    updates.displayName !== undefined
      ? sanitizeDisplayName(updates.displayName, existing.email)
      : existing.displayName;
  const nextPhone =
    updates.phoneNumber !== undefined
      ? updates.phoneNumber.trim().slice(0, 24)
      : existing.phoneNumber;
  const nextTerms =
    updates.termsAccepted !== undefined ? updates.termsAccepted : existing.termsAccepted;
  const nextTermsAt =
    nextTerms && !existing.termsAcceptedAt ? new Date().toISOString() : existing.termsAcceptedAt;
  const nextPrefs = updates.notificationPreferences ?? existing.notificationPreferences;

  try {
    await updateDoc(ref, {
      displayName: nextDisplayName,
      phoneNumber: nextPhone,
      termsAccepted: nextTerms,
      termsAcceptedAt: nextTermsAt,
      notificationPreferences: nextPrefs,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }

  return {
    ...existing,
    displayName: nextDisplayName,
    phoneNumber: nextPhone,
    termsAccepted: nextTerms,
    termsAcceptedAt: nextTermsAt,
    notificationPreferences: nextPrefs,
  };
}
