import {
  EXPLORE_CATEGORY_FILTERS,
  type ExploreCategoryFilterId,
  type ExploreCategoryId,
} from './explore';

export type MomentPublicationStatus = 'published' | 'draft';

export interface SavedMoment {
  id: string;
  userId: string;
  experienceId: string;
  title: string;
  category: ExploreCategoryId;
  thumbnailUrl?: string;
  createdAt: string;
  publicationStatus: MomentPublicationStatus;
  shareUrl?: string;
}

export interface CreateMomentInput {
  userId: string;
  experienceId: string;
  title: string;
  category: ExploreCategoryId;
  thumbnailUrl?: string;
  publicationStatus?: MomentPublicationStatus;
  shareUrl?: string;
}

export interface MomentBackendAdapter {
  isConfigured: () => boolean;
  getAuthenticatedUserId: () => string | null;
  fetchMomentsByUser: (userId: string) => Promise<SavedMoment[]>;
  saveMoment: (input: CreateMomentInput) => Promise<SavedMoment>;
  deleteMoment: (momentId: string, userId: string) => Promise<void>;
}

export const MY_MOMENTS_CONTENT = {
  heading: 'My Moments',
  subtitle: 'Your special memories, forever',
  subtitleEmoji: '💙',
  emptyHeading: 'No Moments Yet!',
  emptyDescription: 'Create unforgettable memories with Infinite Celebrations.',
  createButtonLabel: 'Create a Moment',
} as const;

export const LOCAL_DEMO_MOMENT_USER_ID = 'local-demo-user';
const LOCAL_MOMENTS_STORAGE_KEY = 'ic_moments_demo_v1';

export function getMomentCategoryLabel(category: ExploreCategoryFilterId): string {
  return (
    EXPLORE_CATEGORY_FILTERS.find((filter) => filter.id === category)?.label ??
    'Celebration'
  );
}

/**
 * Enforces both authenticated customer ownership and category filtering.
 * Never returns moments belonging to a different customer.
 */
export function filterMomentsByCategoryAndUser(
  moments: readonly SavedMoment[],
  activeUserId: string,
  activeCategory: ExploreCategoryFilterId,
): SavedMoment[] {
  if (!activeUserId) {
    return [];
  }

  return moments
    .filter((moment) => {
      if (moment.userId !== activeUserId) {
        return false;
      }
      return activeCategory === 'all' || moment.category === activeCategory;
    })
    .sort((a, b) => {
      const timeA = Date.parse(a.createdAt) || 0;
      const timeB = Date.parse(b.createdAt) || 0;
      return timeB - timeA;
    });
}

export function formatMomentDate(isoDate: string): string {
  const parsed = Date.parse(isoDate);
  if (Number.isNaN(parsed)) {
    return 'Saved moment';
  }
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(parsed));
}

function readLocalDemoMoments(): SavedMoment[] {
  if (typeof window === 'undefined' || !window.localStorage) {
    return [];
  }
  try {
    const raw = window.localStorage.getItem(LOCAL_MOMENTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedMoment[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalDemoMoments(moments: SavedMoment[]): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }
  try {
    window.localStorage.setItem(LOCAL_MOMENTS_STORAGE_KEY, JSON.stringify(moments));
  } catch {
    // Ignore storage quota errors in local demonstration mode
  }
}

export const defaultMomentAdapter: MomentBackendAdapter = {
  isConfigured: () => false,
  getAuthenticatedUserId: () => LOCAL_DEMO_MOMENT_USER_ID,
  fetchMomentsByUser: async (userId: string) =>
    readLocalDemoMoments().filter((moment) => moment.userId === userId),
  saveMoment: async (input: CreateMomentInput) => {
    const newMoment: SavedMoment = {
      id: `moment-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      userId: input.userId,
      experienceId: input.experienceId,
      title: input.title.trim(),
      category: input.category,
      thumbnailUrl: input.thumbnailUrl,
      createdAt: new Date().toISOString(),
      publicationStatus: input.publicationStatus ?? 'published',
      shareUrl: input.shareUrl,
    };
    const existing = readLocalDemoMoments();
    writeLocalDemoMoments([newMoment, ...existing]);
    return newMoment;
  },
  deleteMoment: async (momentId: string, userId: string) => {
    const existing = readLocalDemoMoments();
    const next = existing.filter(
      (moment) => !(moment.id === momentId && moment.userId === userId),
    );
    writeLocalDemoMoments(next);
  },
};

export async function loadCustomerMoments(
  adapter: MomentBackendAdapter = defaultMomentAdapter,
): Promise<{
  userId: string | null;
  moments: SavedMoment[];
  isLocalDemoMode: boolean;
}> {
  const isLocalDemoMode = !adapter.isConfigured();
  const userId = adapter.getAuthenticatedUserId();

  if (!userId) {
    return {
      userId: null,
      moments: [],
      isLocalDemoMode,
    };
  }

  const fetched = await adapter.fetchMomentsByUser(userId);
  return {
    userId,
    moments: filterMomentsByCategoryAndUser(fetched, userId, 'all'),
    isLocalDemoMode,
  };
}

export async function saveCustomerMoment(
  input: Omit<CreateMomentInput, 'userId'>,
  adapter: MomentBackendAdapter = defaultMomentAdapter,
): Promise<{status: 'success' | 'error'; message: string; moment?: SavedMoment}> {
  const userId = adapter.getAuthenticatedUserId();
  if (!userId) {
    return {
      status: 'error',
      message: 'Please sign in before saving a celebration moment.',
    };
  }

  const cleanTitle = input.title.trim();
  if (!cleanTitle) {
    return {
      status: 'error',
      message: 'Experience title is required to save a moment.',
    };
  }

  try {
    const saved = await adapter.saveMoment({
      ...input,
      userId,
      title: cleanTitle,
    });
    return {
      status: 'success',
      message: 'Moment saved to My Moments.',
      moment: saved,
    };
  } catch (err) {
    return {
      status: 'error',
      message:
        err instanceof Error && err.message
          ? err.message
          : 'Unable to save your moment right now.',
    };
  }
}

export async function deleteCustomerMoment(
  moment: SavedMoment,
  adapter: MomentBackendAdapter = defaultMomentAdapter,
): Promise<{status: 'success' | 'error'; message: string}> {
  const activeUserId = adapter.getAuthenticatedUserId();
  if (!activeUserId || moment.userId !== activeUserId) {
    return {
      status: 'error',
      message: 'You can only delete your own saved moments.',
    };
  }

  try {
    await adapter.deleteMoment(moment.id, activeUserId);
    return {
      status: 'success',
      message: 'Moment deleted.',
    };
  } catch (err) {
    return {
      status: 'error',
      message:
        err instanceof Error && err.message
          ? err.message
          : 'Unable to delete this moment right now.',
    };
  }
}
