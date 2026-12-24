import type {AppRouteScreen} from './celebrations';

export type AuthProviderId = 'password' | 'google.com' | 'apple.com';

export interface LoginFormInput {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface SignUpFormInput {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  termsAccepted: boolean;
}

export interface LoginValidationErrors {
  email?: string;
  password?: string;
}

export interface SignUpValidationErrors {
  fullName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  termsAccepted?: string;
}

export interface ForgotPasswordValidationErrors {
  email?: string;
}

export interface AuthErrorInfo {
  code: string;
  message: string;
  isCancellation?: boolean;
  isNotConfigured?: boolean;
  needsAccountLink?: boolean;
}

const CONTROL_CHARS_REGEX = /[\u0000-\u001F\u007F]/g;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ALLOWED_PROVIDER_IDS: readonly AuthProviderId[] = [
  'password',
  'google.com',
  'apple.com',
];

const SAFE_RETURN_ROUTES: readonly AppRouteScreen[] = [
  'home',
  'explore',
  'moments',
  'profile',
  'reviews',
  'birthday-celebrations',
  'personalize',
  'contact',
];

export function stripAuthControlChars(raw: string): string {
  return raw.replace(CONTROL_CHARS_REGEX, '');
}

export function normalizeEmailInput(raw: string): string {
  return stripAuthControlChars(raw).trim().toLowerCase();
}

export function isValidEmailFormat(raw: string): boolean {
  const normalized = normalizeEmailInput(raw);
  if (!normalized || normalized.length > 254) {
    return false;
  }
  return EMAIL_REGEX.test(normalized);
}

export function validateLoginForm(input: LoginFormInput): {
  isValid: boolean;
  errors: LoginValidationErrors;
  normalizedEmail: string;
} {
  const errors: LoginValidationErrors = {};
  const normalizedEmail = normalizeEmailInput(input.email);

  if (!normalizedEmail) {
    errors.email = 'Please enter your email address.';
  } else if (!isValidEmailFormat(normalizedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!input.password) {
    errors.password = 'Please enter your password.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    normalizedEmail,
  };
}

export function validateForgotPasswordEmail(rawEmail: string): {
  isValid: boolean;
  errors: ForgotPasswordValidationErrors;
  normalizedEmail: string;
} {
  const errors: ForgotPasswordValidationErrors = {};
  const normalizedEmail = normalizeEmailInput(rawEmail);

  if (!normalizedEmail) {
    errors.email = 'Please enter your registered email address.';
  } else if (!isValidEmailFormat(normalizedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    normalizedEmail,
  };
}

export function validateSignUpForm(input: SignUpFormInput): {
  isValid: boolean;
  errors: SignUpValidationErrors;
  sanitizedName: string;
  normalizedEmail: string;
} {
  const errors: SignUpValidationErrors = {};
  const sanitizedName = stripAuthControlChars(input.fullName).trim();
  const normalizedEmail = normalizeEmailInput(input.email);

  if (!sanitizedName) {
    errors.fullName = 'Please enter your full name.';
  } else if (sanitizedName.length < 2) {
    errors.fullName = 'Full name must be at least 2 characters.';
  } else if (sanitizedName.length > 80) {
    errors.fullName = 'Full name must be 80 characters or fewer.';
  }

  if (!normalizedEmail) {
    errors.email = 'Please enter your email address.';
  } else if (!isValidEmailFormat(normalizedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!input.password) {
    errors.password = 'Please create a password.';
  } else if (input.password.length < 8) {
    errors.password = 'Password must be at least 8 characters.';
  } else if (input.password.length > 128) {
    errors.password = 'Password must be 128 characters or fewer.';
  }

  if (!input.confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.';
  } else if (input.password !== input.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  if (!input.termsAccepted) {
    errors.termsAccepted =
      'Please agree to the Terms & Conditions and Privacy Policy to continue.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitizedName,
    normalizedEmail,
  };
}

/**
 * Ensures post-authentication redirects only target known internal app screens.
 */
export function resolveSafeReturnRoute(
  candidate: AppRouteScreen | string | null | undefined,
  fallback: AppRouteScreen = 'profile',
): AppRouteScreen {
  if (!candidate) {
    return fallback;
  }
  return SAFE_RETURN_ROUTES.includes(candidate as AppRouteScreen)
    ? (candidate as AppRouteScreen)
    : fallback;
}

/**
 * Restricts profile photo URLs to empty string or HTTPS URLs only.
 */
export function sanitizePhotoUrl(raw: string | null | undefined): string {
  if (!raw) {
    return '';
  }
  const trimmed = raw.trim();
  if (trimmed.length > 1024) {
    return '';
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' ? trimmed : '';
  } catch {
    return '';
  }
}

/**
 * Filters, deduplicates, and bounds provider IDs to match Firestore security rules.
 */
export function normalizeProviderIds(
  providerIds: readonly (string | null | undefined)[],
  fallbackProvider: AuthProviderId = 'password',
): AuthProviderId[] {
  const unique = new Set<AuthProviderId>();
  for (const id of providerIds) {
    if (id && ALLOWED_PROVIDER_IDS.includes(id as AuthProviderId)) {
      unique.add(id as AuthProviderId);
    }
  }
  if (unique.size === 0) {
    unique.add(fallbackProvider);
  }
  return Array.from(unique).slice(0, 10);
}

export function isAllowedProviderId(value: string): value is AuthProviderId {
  return ALLOWED_PROVIDER_IDS.includes(value as AuthProviderId);
}

/**
 * Maps Firebase Auth error codes to clear, safe, user-facing messages
 * without leaking internal stack traces or enumerating arbitrary accounts.
 */
export function mapFirebaseAuthError(error: unknown): AuthErrorInfo {
  const code =
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    typeof (error as {code?: unknown}).code === 'string'
      ? (error as {code: string}).code
      : 'auth/unknown';

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return {
        code,
        message: 'Incorrect email or password. Please check your details and try again.',
      };
    case 'auth/invalid-email':
      return {
        code,
        message: 'Please enter a valid email address.',
      };
    case 'auth/email-already-in-use':
      return {
        code,
        message: 'An account with this email already exists. Try logging in instead.',
      };
    case 'auth/weak-password':
      return {
        code,
        message: 'Please choose a stronger password (at least 8 characters).',
      };
    case 'auth/user-disabled':
      return {
        code,
        message: 'This account has been disabled. Please contact support for help.',
      };
    case 'auth/too-many-requests':
      return {
        code,
        message: 'Too many attempts. Please wait a moment and try again.',
      };
    case 'auth/network-request-failed':
      return {
        code,
        message: 'Network error. Please check your connection and try again.',
      };
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
    case 'auth/user-cancelled':
      return {
        code,
        message: 'Sign-in was cancelled before finishing.',
        isCancellation: true,
      };
    case 'auth/popup-blocked':
      return {
        code,
        message: 'Pop-up was blocked by your browser. Please allow pop-ups and try again.',
      };
    case 'auth/account-exists-with-different-credential':
      return {
        code,
        message:
          'An account already exists with this email using a different sign-in method. Sign in with your existing method to link your accounts.',
        needsAccountLink: true,
      };
    case 'auth/operation-not-allowed':
      return {
        code,
        message:
          'This sign-in method is not enabled yet in Firebase Authentication. Enable it in the Firebase Console and try again.',
        isNotConfigured: true,
      };
    case 'auth/unauthorized-domain':
      return {
        code,
        message:
          'This domain is not yet authorized in Firebase Authentication settings.',
        isNotConfigured: true,
      };
    case 'auth/configuration-not-found':
      return {
        code,
        message:
          'Authentication is not fully configured for this project yet. Check Firebase Console settings.',
        isNotConfigured: true,
      };
    default:
      return {
        code,
        message: 'We could not complete your request right now. Please try again.',
      };
  }
}

export const AUTH_PRIVACY_SAFE_RESET_MESSAGE =
  'If an account exists for that email address, we have sent password reset instructions. Please check your inbox and spam folder.';
