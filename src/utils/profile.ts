export interface UserProfile {
  uid: string;
  displayName: string;
  phoneNumber: string;
  termsAccepted: boolean;
  termsAcceptedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProfileFormInput {
  name: string;
  mobileNumber: string;
  termsAccepted: boolean;
}

export interface ProfileValidationErrors {
  name?: string;
  mobileNumber?: string;
  termsAccepted?: string;
}

export interface ProfileSubmissionResult {
  status: 'success' | 'error';
  message: string;
  profile?: UserProfile;
}

export interface ProfileBackendAdapter {
  isConfigured: () => boolean;
  getAuthenticatedUid: () => string | null;
  loadExistingProfile: (uid: string) => Promise<UserProfile | null>;
  saveProfile: (input: {
    uid: string;
    displayName: string;
    phoneNumber: string;
    termsAccepted: boolean;
  }) => Promise<UserProfile>;
}

const CONTROL_CHARS_REGEX = /[\u0000-\u001F\u007F]/;

/**
 * Removes ASCII control characters and trims outer whitespace from user name input.
 */
export function sanitizeNameInput(raw: string): string {
  return raw.replace(/[\u0000-\u001F\u007F]/g, '').trim();
}

/**
 * Strips control characters from raw input while typing without collapsing internal spaces.
 */
export function stripControlCharacters(raw: string): string {
  return raw.replace(/[\u0000-\u001F\u007F]/g, '');
}

/**
 * Normalizes international phone number input to a clean dialable string.
 */
export function normalizeInternationalPhone(raw: string): string {
  const cleaned = stripControlCharacters(raw).trim();
  const hasLeadingPlus = cleaned.startsWith('+');
  const digitsOnly = cleaned.replace(/\D/g, '');
  if (!digitsOnly) {
    return '';
  }
  return hasLeadingPlus ? `+${digitsOnly}` : digitsOnly;
}

/**
 * Validates international mobile numbers (7 to 15 digits, optional leading '+',
 * allowing spaces, hyphens, parentheses, and dots as visual separators).
 */
export function isValidInternationalPhone(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed || CONTROL_CHARS_REGEX.test(trimmed)) {
    return false;
  }

  // Only allow digits, optional leading '+', spaces, hyphens, parentheses, and dots
  if (!/^\+?[\d\s().-]+$/.test(trimmed)) {
    return false;
  }

  // '+' may only appear once at the very beginning
  if (trimmed.indexOf('+', 1) !== -1) {
    return false;
  }

  const digitsOnly = trimmed.replace(/\D/g, '');
  // ITU-T E.164 international phone numbers contain between 7 and 15 digits
  return digitsOnly.length >= 7 && digitsOnly.length <= 15;
}

export function validateProfileForm(input: ProfileFormInput): {
  isValid: boolean;
  errors: ProfileValidationErrors;
  sanitizedName: string;
  normalizedPhone: string;
} {
  const errors: ProfileValidationErrors = {};
  const rawNameTrimmed = input.name.trim();

  if (CONTROL_CHARS_REGEX.test(input.name)) {
    errors.name = 'Name contains unsupported control characters.';
  } else if (!rawNameTrimmed) {
    errors.name = 'Please enter your name.';
  } else if (rawNameTrimmed.length < 2) {
    errors.name = 'Name must be at least 2 characters.';
  } else if (rawNameTrimmed.length > 80) {
    errors.name = 'Name must be 80 characters or fewer.';
  }

  const trimmedPhone = input.mobileNumber.trim();
  if (!trimmedPhone) {
    errors.mobileNumber = 'Please enter your mobile number.';
  } else if (!isValidInternationalPhone(trimmedPhone)) {
    errors.mobileNumber =
      'Please enter a valid international mobile number (7–15 digits, optional + country code).';
  }

  if (!input.termsAccepted) {
    errors.termsAccepted =
      'You must agree to the Terms & Conditions and Privacy Policy to continue.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitizedName: sanitizeNameInput(input.name),
    normalizedPhone: normalizeInternationalPhone(input.mobileNumber),
  };
}

export const defaultProfileAdapter: ProfileBackendAdapter = {
  isConfigured: () => false,
  getAuthenticatedUid: () => null,
  loadExistingProfile: async () => null,
  saveProfile: async () => {
    throw new Error(
      'Authentication and profile backend services are not configured yet.',
    );
  },
};

export async function submitProfileCreation(
  input: ProfileFormInput,
  adapter: ProfileBackendAdapter = defaultProfileAdapter,
): Promise<ProfileSubmissionResult> {
  const validation = validateProfileForm(input);
  if (!validation.isValid) {
    return {
      status: 'error',
      message: 'Please fix the highlighted fields before continuing.',
    };
  }

  if (!adapter.isConfigured()) {
    return {
      status: 'error',
      message:
        'Profile could not be saved because authentication and database services are not configured yet. Your details have been preserved.',
    };
  }

  const uid = adapter.getAuthenticatedUid();
  if (!uid) {
    return {
      status: 'error',
      message:
        'Please sign in with an authenticated creator account before creating a profile.',
    };
  }

  try {
    const existing = await adapter.loadExistingProfile(uid);
    if (existing) {
      return {
        status: 'success',
        message: 'Your existing profile has been loaded.',
        profile: existing,
      };
    }

    const saved = await adapter.saveProfile({
      uid,
      displayName: validation.sanitizedName,
      phoneNumber: validation.normalizedPhone,
      termsAccepted: input.termsAccepted,
    });

    return {
      status: 'success',
      message: 'Profile created successfully.',
      profile: saved,
    };
  } catch (err) {
    return {
      status: 'error',
      message:
        err instanceof Error && err.message
          ? err.message
          : 'Unable to save your profile right now. Please try again.',
    };
  }
}
