import type {ExploreCategoryId} from './explore';
import {
  LOCAL_DEMO_MOMENT_USER_ID,
  saveCustomerMoment,
  type MomentBackendAdapter,
  type SavedMoment,
  defaultMomentAdapter,
} from './moments';

export type TemplatePublicationStatus = 'published' | 'draft' | 'archived';

export type TemplateArtworkTheme =
  | 'birthday-classic'
  | 'birthday-dreamy'
  | 'birthday-magical'
  | 'birthday-sweet'
  | 'generic-celebration';

export interface TemplateTextFieldConfig {
  id: string;
  label: string;
  defaultValue: string;
  maxLength: number;
  multiline?: boolean;
}

export interface TemplatePhotoSlotConfig {
  id: string;
  label: string;
  required: boolean;
}

export interface TemplateAudioTrack {
  id: string;
  title: string;
  durationLabel: string;
  category: ExploreCategoryId;
}

export interface TemplateLockedStyleConfig {
  backgroundStyle: string;
  animationPreset: string;
  decorativeElements: readonly string[];
  layoutLocked: true;
}

export interface CelebrationTemplate {
  id: string;
  title: string;
  description: string;
  category: ExploreCategoryId;
  artworkTheme: TemplateArtworkTheme;
  previewImageUrl?: string;
  priceInr: number;
  originalPriceInr?: number;
  publicationStatus: TemplatePublicationStatus;
  editableTextFields: readonly TemplateTextFieldConfig[];
  photoSlots: readonly TemplatePhotoSlotConfig[];
  availableAudioTracks: readonly TemplateAudioTrack[];
  lockedStyleConfig: TemplateLockedStyleConfig;
}

export interface TemplatePersonalizationDraft {
  templateId: string;
  userId: string;
  textValues: Record<string, string>;
  photoUrls: Record<string, string>;
  selectedAudioId: string;
  updatedAt: string;
}

export interface TemplateBackendAdapter {
  isConfigured: () => boolean;
  getAuthenticatedUserId: () => string | null;
  fetchPublishedTemplatesByCategory: (
    category: ExploreCategoryId,
  ) => Promise<CelebrationTemplate[]>;
  fetchWishlistIds: (userId: string) => Promise<string[]>;
  toggleWishlistItem: (userId: string, templateId: string) => Promise<string[]>;
  loadPersonalizationDraft: (
    userId: string,
    templateId: string,
  ) => Promise<TemplatePersonalizationDraft | null>;
  savePersonalizationDraft: (
    draft: TemplatePersonalizationDraft,
  ) => Promise<TemplatePersonalizationDraft>;
}

export const BIRTHDAY_PAGE_HEADER = {
  title: 'Birthday Celebrations',
  subtitle: "Make someone's birthday unforgettable.",
  subtitleEmoji: '💙',
} as const;

export const BIRTHDAY_AUDIO_LIBRARY: readonly TemplateAudioTrack[] = [
  {
    id: 'audio-bday-warm-piano',
    title: 'Warm Candlelight Piano',
    durationLabel: '0:45',
    category: 'birthday-celebrations',
  },
  {
    id: 'audio-bday-acoustic',
    title: 'Happy Birthday Acoustic',
    durationLabel: '0:52',
    category: 'birthday-celebrations',
  },
  {
    id: 'audio-bday-chimes',
    title: 'Joyful Celebration Chimes',
    durationLabel: '0:38',
    category: 'birthday-celebrations',
  },
  {
    id: 'audio-none',
    title: 'No Background Music',
    durationLabel: 'Muted',
    category: 'birthday-celebrations',
  },
] as const;

/**
 * Initial demonstration records used when no admin-managed backend catalog is connected.
 * Architecture supports any ExploreCategoryId so Love, Friendship, Weddings, and Festivals
 * share the exact same model and personalization pipeline.
 */
export const DEMO_TEMPLATES_CATALOG: readonly CelebrationTemplate[] = [
  {
    id: 'tpl-bday-classic-wishes',
    title: 'Classic Birthday Wishes',
    description: 'Simple. Beautiful. Heartfelt.',
    category: 'birthday-celebrations',
    artworkTheme: 'birthday-classic',
    priceInr: 299,
    publicationStatus: 'published',
    editableTextFields: [
      {
        id: 'headline',
        label: 'Greeting Headline',
        defaultValue: 'Happy Birthday',
        maxLength: 40,
      },
      {
        id: 'recipient',
        label: 'Recipient Name',
        defaultValue: 'Sarah',
        maxLength: 40,
      },
      {
        id: 'message',
        label: 'Personal Wish',
        defaultValue: 'Wishing you a year filled with warmth, laughter, and unforgettable memories.',
        maxLength: 240,
        multiline: true,
      },
    ],
    photoSlots: [
      {
        id: 'photo-main',
        label: 'Featured Memory Photo',
        required: false,
      },
    ],
    availableAudioTracks: BIRTHDAY_AUDIO_LIBRARY,
    lockedStyleConfig: {
      backgroundStyle: 'Golden Candlelight Bokeh',
      animationPreset: 'Floating Glow Sparks',
      decorativeElements: ['Neon Script Header', 'Glowing Heart', 'Lit Chocolate Cake'],
      layoutLocked: true,
    },
  },
  {
    id: 'tpl-bday-dreamy-card',
    title: 'Dreamy Birthday Card',
    description: 'Celebrate with love.',
    category: 'birthday-celebrations',
    artworkTheme: 'birthday-dreamy',
    priceInr: 199,
    publicationStatus: 'published',
    editableTextFields: [
      {
        id: 'headline',
        label: 'Greeting Headline',
        defaultValue: 'Happy Birthday',
        maxLength: 40,
      },
      {
        id: 'recipient',
        label: 'Recipient Name',
        defaultValue: 'Priya',
        maxLength: 40,
      },
      {
        id: 'message',
        label: 'Personal Wish',
        defaultValue: 'May every moment today feel as bright and joyful as your smile.',
        maxLength: 240,
        multiline: true,
      },
    ],
    photoSlots: [
      {
        id: 'photo-polaroid',
        label: 'Polaroid Portrait Photo',
        required: false,
      },
    ],
    availableAudioTracks: BIRTHDAY_AUDIO_LIBRARY,
    lockedStyleConfig: {
      backgroundStyle: 'Pastel Pink & Sky Balloons',
      animationPreset: 'Gentle Balloon Drift',
      decorativeElements: ['Tilted Polaroid Frame', 'Blue & Pink Hearts', 'Script Title'],
      layoutLocked: true,
    },
  },
  {
    id: 'tpl-bday-magical-moment',
    title: 'Magical Birthday Moment',
    description: 'A memory forever.',
    category: 'birthday-celebrations',
    artworkTheme: 'birthday-magical',
    priceInr: 499,
    publicationStatus: 'published',
    editableTextFields: [
      {
        id: 'headline',
        label: 'Greeting Headline',
        defaultValue: 'Happy Birthday',
        maxLength: 40,
      },
      {
        id: 'recipient',
        label: 'Recipient Name',
        defaultValue: 'Ananya',
        maxLength: 40,
      },
      {
        id: 'message',
        label: 'Personal Wish',
        defaultValue: 'Here is to chasing dreams under golden skies and cherishing every milestone.',
        maxLength: 240,
        multiline: true,
      },
    ],
    photoSlots: [
      {
        id: 'photo-keepsake',
        label: 'Keepsake Photo',
        required: false,
      },
    ],
    availableAudioTracks: BIRTHDAY_AUDIO_LIBRARY,
    lockedStyleConfig: {
      backgroundStyle: 'Golden Sunset Sky Lanterns',
      animationPreset: 'Rising Lantern Glow',
      decorativeElements: ['Floating Sky Lanterns', 'Heart Balloons', 'Glowing Script'],
      layoutLocked: true,
    },
  },
  {
    id: 'tpl-bday-sweet-surprise',
    title: 'Sweet Birthday Surprise',
    description: 'Spread happiness.',
    category: 'birthday-celebrations',
    artworkTheme: 'birthday-sweet',
    priceInr: 99,
    publicationStatus: 'published',
    editableTextFields: [
      {
        id: 'headline',
        label: 'Greeting Headline',
        defaultValue: 'Happy Birthday',
        maxLength: 40,
      },
      {
        id: 'recipient',
        label: 'Recipient Name',
        defaultValue: 'Arjun',
        maxLength: 40,
      },
      {
        id: 'message',
        label: 'Personal Wish',
        defaultValue: 'Sending sweet wishes and endless smiles on your special day!',
        maxLength: 240,
        multiline: true,
      },
    ],
    photoSlots: [
      {
        id: 'photo-memory',
        label: 'Celebration Photo',
        required: false,
      },
    ],
    availableAudioTracks: BIRTHDAY_AUDIO_LIBRARY,
    lockedStyleConfig: {
      backgroundStyle: 'Sky-Blue Balloons & Whipped Cake',
      animationPreset: 'Soft Sparkle Confetti',
      decorativeElements: ['Pastel Blue Balloons', 'Berry Cream Cake', 'Single Lit Candle'],
      layoutLocked: true,
    },
  },
] as const;

const WISHLIST_STORAGE_KEY = 'ic_template_wishlist_v1';
const DRAFT_STORAGE_KEY = 'ic_template_drafts_v1';

export function formatInrPrice(priceInr: number): string {
  return `₹${Math.round(priceInr)}`;
}

export function filterPublishedTemplatesByCategory(
  templates: readonly CelebrationTemplate[],
  category: ExploreCategoryId,
): CelebrationTemplate[] {
  return templates.filter(
    (tpl) => tpl.publicationStatus === 'published' && tpl.category === category,
  );
}

export function buildInitialPersonalizationDraft(
  template: CelebrationTemplate,
  userId: string = LOCAL_DEMO_MOMENT_USER_ID,
): TemplatePersonalizationDraft {
  const textValues: Record<string, string> = {};
  for (const field of template.editableTextFields) {
    textValues[field.id] = field.defaultValue;
  }

  return {
    templateId: template.id,
    userId,
    textValues,
    photoUrls: {},
    selectedAudioId: template.availableAudioTracks[0]?.id ?? 'audio-none',
    updatedAt: new Date().toISOString(),
  };
}

function readLocalWishlistMap(): Record<string, string[]> {
  if (typeof window === 'undefined' || !window.localStorage) return {};
  try {
    const raw = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, string[]>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeLocalWishlistMap(map: Record<string, string[]>): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore quota issues in local demo mode
  }
}

function readLocalDraftsMap(): Record<string, TemplatePersonalizationDraft> {
  if (typeof window === 'undefined' || !window.localStorage) return {};
  try {
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, TemplatePersonalizationDraft>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeLocalDraftsMap(map: Record<string, TemplatePersonalizationDraft>): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore quota issues in local demo mode
  }
}

export const defaultTemplateAdapter: TemplateBackendAdapter = {
  isConfigured: () => false,
  getAuthenticatedUserId: () => LOCAL_DEMO_MOMENT_USER_ID,
  fetchPublishedTemplatesByCategory: async (category: ExploreCategoryId) =>
    filterPublishedTemplatesByCategory(DEMO_TEMPLATES_CATALOG, category),
  fetchWishlistIds: async (userId: string) => {
    const map = readLocalWishlistMap();
    return Array.isArray(map[userId]) ? map[userId] : [];
  },
  toggleWishlistItem: async (userId: string, templateId: string) => {
    const map = readLocalWishlistMap();
    const current = Array.isArray(map[userId]) ? map[userId] : [];
    const exists = current.includes(templateId);
    const next = exists
      ? current.filter((id) => id !== templateId)
      : [templateId, ...current];
    writeLocalWishlistMap({...map, [userId]: next});
    return next;
  },
  loadPersonalizationDraft: async (userId: string, templateId: string) => {
    const map = readLocalDraftsMap();
    return map[`${userId}:${templateId}`] ?? null;
  },
  savePersonalizationDraft: async (draft: TemplatePersonalizationDraft) => {
    const map = readLocalDraftsMap();
    const updated: TemplatePersonalizationDraft = {
      ...draft,
      updatedAt: new Date().toISOString(),
    };
    writeLocalDraftsMap({
      ...map,
      [`${draft.userId}:${draft.templateId}`]: updated,
    });
    return updated;
  },
};

export async function loadCategoryTemplatesAndWishlist(
  category: ExploreCategoryId,
  adapter: TemplateBackendAdapter = defaultTemplateAdapter,
): Promise<{
  templates: CelebrationTemplate[];
  wishlistIds: string[];
  userId: string | null;
  isLocalDemoMode: boolean;
}> {
  const userId = adapter.getAuthenticatedUserId();
  const templates = await adapter.fetchPublishedTemplatesByCategory(category);
  const wishlistIds = userId ? await adapter.fetchWishlistIds(userId) : [];

  return {
    templates: filterPublishedTemplatesByCategory(templates, category),
    wishlistIds,
    userId,
    isLocalDemoMode: !adapter.isConfigured(),
  };
}

export async function toggleTemplateWishlist(
  templateId: string,
  adapter: TemplateBackendAdapter = defaultTemplateAdapter,
): Promise<{
  status: 'success' | 'error';
  wishlistIds?: string[];
  message?: string;
}> {
  const userId = adapter.getAuthenticatedUserId();
  if (!userId) {
    return {
      status: 'error',
      message: 'Please sign in to save templates to your wishlist.',
    };
  }
  const wishlistIds = await adapter.toggleWishlistItem(userId, templateId);
  return {status: 'success', wishlistIds};
}

export async function publishTemplateToMoment(
  template: CelebrationTemplate,
  draft: TemplatePersonalizationDraft,
  momentAdapter: MomentBackendAdapter = defaultMomentAdapter,
): Promise<{status: 'success' | 'error'; message: string; moment?: SavedMoment}> {
  const recipient = (draft.textValues.recipient ?? '').trim();
  const customTitle = recipient
    ? `${template.title} for ${recipient}`
    : template.title;
  const firstPhoto = Object.values(draft.photoUrls).find(Boolean);

  return saveCustomerMoment(
    {
      experienceId: template.id,
      title: customTitle,
      category: template.category,
      thumbnailUrl: firstPhoto ?? template.previewImageUrl,
      publicationStatus: 'published',
      shareUrl: `https://infinitecelebrations.app/m/${template.id}-${Date.now().toString(36)}`,
    },
    momentAdapter,
  );
}
