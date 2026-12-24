export type ReviewSortOption = 'newest' | 'oldest' | 'highest' | 'lowest';

export type ReviewPublicationStatus = 'published' | 'draft' | 'archived';
export type ReviewModerationStatus = 'approved' | 'pending' | 'rejected';

export interface ReviewMediaAttachment {
  id: string;
  type: 'image';
  url: string;
  name: string;
}

export interface CustomerReview {
  id: string;
  customerName: string;
  rating: number;
  message: string;
  mediaAttachments: ReviewMediaAttachment[];
  createdAt: string;
  relativeDateLabel?: string;
  publicationStatus: ReviewPublicationStatus;
  moderationStatus: ReviewModerationStatus;
  isDemoSample?: boolean;
}

export interface VideoTestimonial {
  id: string;
  title: string;
  theme: 'birthday' | 'love' | 'friends';
  thumbnailUrl?: string;
  videoUrl?: string;
}

export interface ReviewFormInput {
  customerName: string;
  rating: number;
  message: string;
  attachment?: ReviewMediaAttachment | null;
}

export interface ReviewValidationErrors {
  customerName?: string;
  rating?: string;
  message?: string;
  attachment?: string;
}

export interface ReviewSubmissionResult {
  status: 'success' | 'error';
  mode: 'backend' | 'local-demo';
  message: string;
  review?: CustomerReview;
}

export interface ReviewBackendAdapter {
  isConfigured: () => boolean;
  fetchApprovedReviews: () => Promise<CustomerReview[]>;
  createReview: (input: {
    customerName: string;
    rating: number;
    message: string;
    mediaAttachments: ReviewMediaAttachment[];
  }) => Promise<CustomerReview>;
}

export const REVIEWS_HERO_CONTENT = {
  heading: 'What Our Users Say',
  subtitle: 'Real stories. Real happiness.',
  addReviewLabel: 'Add Review',
} as const;

export const INITIAL_VIDEO_TESTIMONIALS: readonly VideoTestimonial[] = [
  {
    id: 'video-birthday-surprise',
    title: 'My Birthday Surprise ❤️',
    theme: 'birthday',
  },
  {
    id: 'video-special-love-story',
    title: 'A Special Love Story 💕',
    theme: 'love',
  },
  {
    id: 'video-best-friends-forever',
    title: 'Best Friends Forever ⭐',
    theme: 'friends',
  },
] as const;

/**
 * Demonstration sample reviews shown when no backend reviews exist yet.
 * Replaceable when live backend data or user-submitted demonstration reviews are saved.
 */
export const DEMO_SAMPLE_REVIEWS: readonly CustomerReview[] = [
  {
    id: 'demo-priya-sharma',
    customerName: 'Priya Sharma',
    rating: 5,
    message:
      'Absolutely loved the experience! It made my birthday so special. Highly recommended! ❤️',
    mediaAttachments: [],
    createdAt: '2026-12-07T10:00:00.000Z',
    relativeDateLabel: '2 weeks ago',
    publicationStatus: 'published',
    moderationStatus: 'approved',
    isDemoSample: true,
  },
  {
    id: 'demo-arjun-mehta',
    customerName: 'Arjun Mehta',
    rating: 5,
    message:
      'Super creative and easy to personalise. My girlfriend absolutely loved it! ❤️',
    mediaAttachments: [],
    createdAt: '2026-11-21T10:00:00.000Z',
    relativeDateLabel: '1 month ago',
    publicationStatus: 'published',
    moderationStatus: 'approved',
    isDemoSample: true,
  },
  {
    id: 'demo-sneha-kapoor',
    customerName: 'Sneha Kapoor',
    rating: 5,
    message:
      'Beautiful designs, smooth experience and amazing support. Worth every penny! ✨',
    mediaAttachments: [],
    createdAt: '2026-11-18T10:00:00.000Z',
    relativeDateLabel: '1 month ago',
    publicationStatus: 'published',
    moderationStatus: 'approved',
    isDemoSample: true,
  },
  {
    id: 'demo-rohan-verma',
    customerName: 'Rohan Verma',
    rating: 5,
    message: 'Truly magical! The memories are priceless. ❤️',
    mediaAttachments: [],
    createdAt: '2026-11-14T10:00:00.000Z',
    relativeDateLabel: '1 month ago',
    publicationStatus: 'published',
    moderationStatus: 'approved',
    isDemoSample: true,
  },
  {
    id: 'demo-ananya-desai',
    customerName: 'Ananya Desai',
    rating: 5,
    message:
      'A wonderful way to celebrate special moments. Absolutely in love with it! 💕',
    mediaAttachments: [],
    createdAt: '2026-10-21T10:00:00.000Z',
    relativeDateLabel: '2 months ago',
    publicationStatus: 'published',
    moderationStatus: 'approved',
    isDemoSample: true,
  },
] as const;

const LOCAL_DEMO_STORAGE_KEY = 'ic_reviews_demo_v1';
const CONTROL_CHARS_REGEX = /[\u0000-\u001F\u007F]/;
export const DEFAULT_REVIEWS_PAGE_SIZE = 10;

export function sanitizeReviewText(raw: string): string {
  return raw.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
}

export function validateReviewForm(input: ReviewFormInput): {
  isValid: boolean;
  errors: ReviewValidationErrors;
  sanitizedName: string;
  sanitizedMessage: string;
} {
  const errors: ReviewValidationErrors = {};
  const sanitizedName = sanitizeReviewText(input.customerName);
  const sanitizedMessage = sanitizeReviewText(input.message);

  if (CONTROL_CHARS_REGEX.test(input.customerName)) {
    errors.customerName = 'Name contains unsupported control characters.';
  } else if (!sanitizedName) {
    errors.customerName = 'Please enter your name.';
  } else if (sanitizedName.length < 2) {
    errors.customerName = 'Name must be at least 2 characters.';
  } else if (sanitizedName.length > 80) {
    errors.customerName = 'Name must be 80 characters or fewer.';
  }

  if (!Number.isInteger(input.rating) || input.rating < 1 || input.rating > 5) {
    errors.rating = 'Please select a star rating between 1 and 5.';
  }

  if (!sanitizedMessage) {
    errors.message = 'Please enter your review message.';
  } else if (sanitizedMessage.length < 5) {
    errors.message = 'Review message must be at least 5 characters.';
  } else if (sanitizedMessage.length > 800) {
    errors.message = 'Review message must be 800 characters or fewer.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitizedName,
    sanitizedMessage,
  };
}

export function filterApprovedPublicReviews(
  reviews: readonly CustomerReview[],
): CustomerReview[] {
  return reviews.filter(
    (review) =>
      review.publicationStatus === 'published' &&
      review.moderationStatus === 'approved',
  );
}

export function sortReviews(
  reviews: readonly CustomerReview[],
  sortBy: ReviewSortOption,
): CustomerReview[] {
  const copy = [...reviews];
  copy.sort((a, b) => {
    const timeA = Date.parse(a.createdAt) || 0;
    const timeB = Date.parse(b.createdAt) || 0;

    switch (sortBy) {
      case 'newest':
        return timeB - timeA;
      case 'oldest':
        return timeA - timeB;
      case 'highest':
        return b.rating !== a.rating ? b.rating - a.rating : timeB - timeA;
      case 'lowest':
        return a.rating !== b.rating ? a.rating - b.rating : timeB - timeA;
    }
  });
  return copy;
}

export function paginateReviews(
  reviews: readonly CustomerReview[],
  page: number,
  pageSize: number = DEFAULT_REVIEWS_PAGE_SIZE,
): {
  items: CustomerReview[];
  hasMore: boolean;
  totalCount: number;
} {
  const safePage = Math.max(1, page);
  const safeSize = Math.max(1, pageSize);
  const limit = safePage * safeSize;
  return {
    items: reviews.slice(0, limit),
    hasMore: reviews.length > limit,
    totalCount: reviews.length,
  };
}

export function formatReviewDateLabel(review: CustomerReview, nowMs: number = Date.now()): string {
  if (review.relativeDateLabel) {
    return review.relativeDateLabel;
  }

  const createdMs = Date.parse(review.createdAt);
  if (Number.isNaN(createdMs)) {
    return 'Recently';
  }

  const diffMs = Math.max(0, nowMs - createdMs);
  const diffMinutes = Math.floor(diffMs / 60000);
  if (diffMinutes < 1) return 'Just now';
  if (diffMinutes < 60) return `${diffMinutes} min ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return diffHours === 1 ? '1 hour ago' : `${diffHours} hours ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return diffDays === 1 ? '1 day ago' : `${diffDays} days ago`;
  const diffWeeks = Math.floor(diffDays / 7);
  if (diffWeeks < 5) return diffWeeks === 1 ? '1 week ago' : `${diffWeeks} weeks ago`;
  const diffMonths = Math.floor(diffDays / 30);
  return diffMonths <= 1 ? '1 month ago' : `${diffMonths} months ago`;
}

export function loadLocalDemoReviews(): CustomerReview[] {
  if (typeof window === 'undefined' || !window.localStorage) {
    return [...DEMO_SAMPLE_REVIEWS];
  }

  try {
    const raw = window.localStorage.getItem(LOCAL_DEMO_STORAGE_KEY);
    if (!raw) {
      return [...DEMO_SAMPLE_REVIEWS];
    }
    const parsed = JSON.parse(raw) as CustomerReview[];
    if (!Array.isArray(parsed)) {
      return [...DEMO_SAMPLE_REVIEWS];
    }
    return [...parsed, ...DEMO_SAMPLE_REVIEWS];
  } catch {
    return [...DEMO_SAMPLE_REVIEWS];
  }
}

export function saveLocalDemoReview(review: CustomerReview): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }

  try {
    const raw = window.localStorage.getItem(LOCAL_DEMO_STORAGE_KEY);
    const existing = raw ? (JSON.parse(raw) as CustomerReview[]) : [];
    const safeExisting = Array.isArray(existing) ? existing : [];
    window.localStorage.setItem(
      LOCAL_DEMO_STORAGE_KEY,
      JSON.stringify([review, ...safeExisting]),
    );
  } catch {
    // Ignore storage quota issues in local demo mode
  }
}

export const defaultReviewAdapter: ReviewBackendAdapter = {
  isConfigured: () => false,
  fetchApprovedReviews: async () => filterApprovedPublicReviews(loadLocalDemoReviews()),
  createReview: async () => {
    throw new Error('Backend review service is not configured.');
  },
};

export async function loadApprovedReviews(
  adapter: ReviewBackendAdapter = defaultReviewAdapter,
): Promise<{
  reviews: CustomerReview[];
  isLocalDemoMode: boolean;
}> {
  if (!adapter.isConfigured()) {
    return {
      reviews: filterApprovedPublicReviews(loadLocalDemoReviews()),
      isLocalDemoMode: true,
    };
  }

  const remote = await adapter.fetchApprovedReviews();
  return {
    reviews: filterApprovedPublicReviews(remote),
    isLocalDemoMode: false,
  };
}

export async function submitReview(
  input: ReviewFormInput,
  adapter: ReviewBackendAdapter = defaultReviewAdapter,
): Promise<ReviewSubmissionResult> {
  const validation = validateReviewForm(input);
  if (!validation.isValid) {
    return {
      status: 'error',
      mode: adapter.isConfigured() ? 'backend' : 'local-demo',
      message: 'Please fix the highlighted fields before submitting.',
    };
  }

  const mediaAttachments = input.attachment ? [input.attachment] : [];

  if (!adapter.isConfigured()) {
    const demoReview: CustomerReview = {
      id: `demo-user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      customerName: validation.sanitizedName,
      rating: input.rating,
      message: validation.sanitizedMessage,
      mediaAttachments,
      createdAt: new Date().toISOString(),
      publicationStatus: 'published',
      moderationStatus: 'approved',
      isDemoSample: false,
    };

    saveLocalDemoReview(demoReview);

    return {
      status: 'success',
      mode: 'local-demo',
      message:
        'Review saved in temporary local demonstration mode (backend service not configured yet).',
      review: demoReview,
    };
  }

  try {
    const created = await adapter.createReview({
      customerName: validation.sanitizedName,
      rating: input.rating,
      message: validation.sanitizedMessage,
      mediaAttachments,
    });

    return {
      status: 'success',
      mode: 'backend',
      message: 'Thank you! Your review has been submitted.',
      review: created,
    };
  } catch (err) {
    return {
      status: 'error',
      mode: 'backend',
      message:
        err instanceof Error && err.message
          ? err.message
          : 'Unable to submit your review right now. Please try again.',
    };
  }
}
