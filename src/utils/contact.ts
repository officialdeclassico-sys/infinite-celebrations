import {
  isValidInternationalPhone,
  normalizeInternationalPhone,
  sanitizeNameInput,
  stripControlCharacters,
} from './profile';

export type ContactSubmissionStatus = 'New' | 'In Progress' | 'Resolved';

export type SocialPlatformId =
  | 'instagram'
  | 'youtube'
  | 'facebook'
  | 'x'
  | 'linkedin';

export interface SocialPlatformConfig {
  id: SocialPlatformId;
  label: string;
  url: string | null;
}

export interface ContactAdminConfig {
  contactEmail: string | null;
  socialUrls: Record<SocialPlatformId, string | null>;
  formSubmissionsEnabled: boolean;
}

export interface ContactFormInput {
  name: string;
  email: string;
  contactNumber: string;
  subject: string;
  message: string;
  websiteHoneypot?: string;
}

export interface ContactValidationErrors {
  name?: string;
  email?: string;
  contactNumber?: string;
  subject?: string;
  message?: string;
}

export interface ContactSubmissionRecord {
  id: string;
  name: string;
  email: string;
  contactNumber: string;
  subject: string;
  message: string;
  createdAt: string;
  status: ContactSubmissionStatus;
}

export interface ContactSubmissionResult {
  status: 'success' | 'error';
  message: string;
  submission?: ContactSubmissionRecord;
}

export interface ContactBackendAdapter {
  isConfigured: () => boolean;
  getIntegrationPointDescription: () => string;
  fetchAdminConfig: () => Promise<ContactAdminConfig>;
  submitMessage: (payload: {
    name: string;
    email: string;
    contactNumber: string;
    subject: string;
    message: string;
  }) => Promise<ContactSubmissionRecord>;
}

export const CONTACT_SUBJECT_OPTIONS = [
  'General Inquiry',
  'Technical Support',
  'Account & Profile',
  'Billing & Payments',
  'Templates & Personalization',
  'Partnership & Collaboration',
  'Feedback & Suggestions',
  'Other',
] as const;

export const SOCIAL_PLATFORM_ORDER: readonly {
  id: SocialPlatformId;
  label: string;
}[] = [
  {id: 'instagram', label: 'Instagram'},
  {id: 'youtube', label: 'YouTube'},
  {id: 'facebook', label: 'Facebook'},
  {id: 'x', label: 'X'},
  {id: 'linkedin', label: 'LinkedIn'},
] as const;

export const CONTACT_PAGE_COPY = {
  heading: 'Contact Us',
  subtitle: "We'd love to hear from you",
  subtitleEmoji: '💙',
  emailCardHeading: 'Email Us',
  emailCardSubtitle: 'Drop us an email anytime.',
  emailUnconfiguredLabel: 'Admin email not configured',
  formHeading: 'Send Us a Message',
  formSubtitle: "We'll get back to you as soon as possible.",
  followHeading: 'Follow Us',
  followSubtitle: 'Stay connected for more magical moments!',
} as const;

const CONTROL_CHARS_REGEX = /[\u0000-\u001F\u007F]/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ADMIN_CONFIG_STORAGE_KEY = 'ic_contact_admin_config_v1';

export function isValidEmailAddress(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 254 || CONTROL_CHARS_REGEX.test(trimmed)) {
    return false;
  }
  return EMAIL_REGEX.test(trimmed);
}

export function sanitizeMessageInput(raw: string): string {
  return raw
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim();
}

export function sanitizeExternalHttpUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function sanitizeConfiguredEmail(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  return isValidEmailAddress(trimmed) ? trimmed : null;
}

export function normalizeContactAdminConfig(
  raw?: Partial<ContactAdminConfig> | null,
): ContactAdminConfig {
  return {
    contactEmail: sanitizeConfiguredEmail(raw?.contactEmail),
    socialUrls: {
      instagram: sanitizeExternalHttpUrl(raw?.socialUrls?.instagram),
      youtube: sanitizeExternalHttpUrl(raw?.socialUrls?.youtube),
      facebook: sanitizeExternalHttpUrl(raw?.socialUrls?.facebook),
      x: sanitizeExternalHttpUrl(raw?.socialUrls?.x),
      linkedin: sanitizeExternalHttpUrl(raw?.socialUrls?.linkedin),
    },
    formSubmissionsEnabled: raw?.formSubmissionsEnabled ?? true,
  };
}

function readRuntimeAdminConfig(): ContactAdminConfig {
  let storedConfig: Partial<ContactAdminConfig> | null = null;
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      const raw = window.localStorage.getItem(ADMIN_CONFIG_STORAGE_KEY);
      if (raw) {
        storedConfig = JSON.parse(raw) as Partial<ContactAdminConfig>;
      }
    } catch {
      storedConfig = null;
    }
  }

  const env =
    typeof import.meta !== 'undefined' &&
    typeof import.meta.env === 'object' &&
    import.meta.env !== null
      ? (import.meta.env as Record<string, string | undefined>)
      : {};

  return normalizeContactAdminConfig({
    contactEmail: storedConfig?.contactEmail ?? env.VITE_CONTACT_EMAIL ?? null,
    socialUrls: {
      instagram:
        storedConfig?.socialUrls?.instagram ?? env.VITE_SOCIAL_INSTAGRAM_URL ?? null,
      youtube: storedConfig?.socialUrls?.youtube ?? env.VITE_SOCIAL_YOUTUBE_URL ?? null,
      facebook:
        storedConfig?.socialUrls?.facebook ?? env.VITE_SOCIAL_FACEBOOK_URL ?? null,
      x: storedConfig?.socialUrls?.x ?? env.VITE_SOCIAL_X_URL ?? null,
      linkedin:
        storedConfig?.socialUrls?.linkedin ?? env.VITE_SOCIAL_LINKEDIN_URL ?? null,
    },
    formSubmissionsEnabled: storedConfig?.formSubmissionsEnabled ?? true,
  });
}

export function validateContactForm(input: ContactFormInput): {
  isValid: boolean;
  isSpamTriggered: boolean;
  errors: ContactValidationErrors;
  sanitized: {
    name: string;
    email: string;
    contactNumber: string;
    subject: string;
    message: string;
  };
} {
  const errors: ContactValidationErrors = {};
  const isSpamTriggered = Boolean(input.websiteHoneypot?.trim());

  const cleanName = sanitizeNameInput(input.name);
  if (CONTROL_CHARS_REGEX.test(input.name)) {
    errors.name = 'Name contains unsupported control characters.';
  } else if (!cleanName) {
    errors.name = 'Please enter your name.';
  } else if (cleanName.length < 2) {
    errors.name = 'Name must be at least 2 characters.';
  } else if (cleanName.length > 80) {
    errors.name = 'Name must be 80 characters or fewer.';
  }

  const cleanEmail = stripControlCharacters(input.email).trim();
  if (!cleanEmail) {
    errors.email = 'Please enter your email address.';
  } else if (!isValidEmailAddress(cleanEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  const rawPhone = input.contactNumber.trim();
  if (!rawPhone) {
    errors.contactNumber = 'Please enter your contact number.';
  } else if (!isValidInternationalPhone(rawPhone)) {
    errors.contactNumber =
      'Please enter a valid international phone number (7–15 digits, optional + country code).';
  }

  const trimmedSubject = stripControlCharacters(input.subject).trim();
  const resolvedSubject = trimmedSubject || 'General Inquiry';
  if (
    trimmedSubject &&
    !CONTACT_SUBJECT_OPTIONS.includes(
      trimmedSubject as (typeof CONTACT_SUBJECT_OPTIONS)[number],
    )
  ) {
    errors.subject = 'Please select a valid subject.';
  }

  const cleanMessage = sanitizeMessageInput(input.message);
  if (!cleanMessage) {
    errors.message = 'Please enter your message.';
  } else if (cleanMessage.length < 10) {
    errors.message = 'Please provide at least 10 characters in your message.';
  } else if (cleanMessage.length > 2000) {
    errors.message = 'Message must be 2,000 characters or fewer.';
  }

  return {
    isValid: Object.keys(errors).length === 0 && !isSpamTriggered,
    isSpamTriggered,
    errors,
    sanitized: {
      name: cleanName,
      email: cleanEmail.toLowerCase(),
      contactNumber: normalizeInternationalPhone(rawPhone),
      subject: resolvedSubject,
      message: cleanMessage,
    },
  };
}

export const defaultContactAdapter: ContactBackendAdapter = {
  isConfigured: () => {
    const env =
      typeof import.meta !== 'undefined' &&
      typeof import.meta.env === 'object' &&
      import.meta.env !== null
        ? (import.meta.env as Record<string, string | undefined>)
        : {};
    return Boolean(env.VITE_CONTACT_API_ENDPOINT?.trim());
  },
  getIntegrationPointDescription: () =>
    'Contact message endpoint (VITE_CONTACT_API_ENDPOINT / ContactBackendAdapter) is not configured yet.',
  fetchAdminConfig: async () => readRuntimeAdminConfig(),
  submitMessage: async (payload) => {
    const env =
      typeof import.meta !== 'undefined' &&
      typeof import.meta.env === 'object' &&
      import.meta.env !== null
        ? (import.meta.env as Record<string, string | undefined>)
        : {};
    const endpoint = env.VITE_CONTACT_API_ENDPOINT?.trim();
    if (!endpoint) {
      throw new Error(
        'Message could not be sent because the contact backend endpoint is not configured yet. Your details have been preserved.',
      );
    }

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({
        ...payload,
        createdAt: new Date().toISOString(),
        status: 'New' satisfies ContactSubmissionStatus,
      }),
    });

    if (!response.ok) {
      throw new Error(
        'Unable to send your message right now. Please try again later.',
      );
    }

    return (await response.json()) as ContactSubmissionRecord;
  },
};

export async function submitContactMessage(
  input: ContactFormInput,
  adapter: ContactBackendAdapter = defaultContactAdapter,
): Promise<ContactSubmissionResult> {
  const validation = validateContactForm(input);
  if (validation.isSpamTriggered) {
    return {
      status: 'error',
      message: 'Submission could not be processed. Please try again.',
    };
  }
  if (!validation.isValid) {
    return {
      status: 'error',
      message: 'Please fix the highlighted fields before sending.',
    };
  }

  if (!adapter.isConfigured()) {
    return {
      status: 'error',
      message:
        'Your message could not be delivered yet because the backend contact endpoint (VITE_CONTACT_API_ENDPOINT / ContactBackendAdapter) is not configured. Your message has been preserved.',
    };
  }

  try {
    const submission = await adapter.submitMessage(validation.sanitized);
    return {
      status: 'success',
      message: "Thank you! Your message has been sent and we'll get back to you soon.",
      submission,
    };
  } catch (err) {
    return {
      status: 'error',
      message:
        err instanceof Error && err.message
          ? err.message
          : 'Unable to send your message right now. Please try again.',
    };
  }
}
