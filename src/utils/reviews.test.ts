import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEMO_SAMPLE_REVIEWS,
  INITIAL_VIDEO_TESTIMONIALS,
  filterApprovedPublicReviews,
  formatReviewDateLabel,
  paginateReviews,
  sortReviews,
  submitReview,
  validateReviewForm,
  type CustomerReview,
  type ReviewBackendAdapter,
} from './reviews';

test('Reviews catalog contains the 3 video testimonials and 5 sample reviews in order', () => {
  assert.deepEqual(
    INITIAL_VIDEO_TESTIMONIALS.map((v) => v.title),
    [
      'My Birthday Surprise ❤️',
      'A Special Love Story 💕',
      'Best Friends Forever ⭐',
    ],
  );

  assert.equal(DEMO_SAMPLE_REVIEWS.length, 5);
  assert.deepEqual(
    DEMO_SAMPLE_REVIEWS.map((r) => r.customerName),
    [
      'Priya Sharma',
      'Arjun Mehta',
      'Sneha Kapoor',
      'Rohan Verma',
      'Ananya Desai',
    ],
  );
});

test('validateReviewForm requires customer name, 1-5 rating, and review message', () => {
  const empty = validateReviewForm({
    customerName: '   ',
    rating: 0,
    message: '',
  });
  assert.equal(empty.isValid, false);
  assert.ok(empty.errors.customerName);
  assert.ok(empty.errors.rating);
  assert.ok(empty.errors.message);

  const valid = validateReviewForm({
    customerName: '  Meera Nair  ',
    rating: 4,
    message: '  Loved personalising the celebration card!  ',
  });
  assert.equal(valid.isValid, true);
  assert.equal(valid.sanitizedName, 'Meera Nair');
  assert.equal(valid.sanitizedMessage, 'Loved personalising the celebration card!');
});

test('filterApprovedPublicReviews excludes unpublished and unapproved reviews', () => {
  const mixed: CustomerReview[] = [
    ...DEMO_SAMPLE_REVIEWS.slice(0, 1),
    {
      ...DEMO_SAMPLE_REVIEWS[1],
      id: 'pending-review',
      moderationStatus: 'pending',
    },
    {
      ...DEMO_SAMPLE_REVIEWS[2],
      id: 'draft-review',
      publicationStatus: 'draft',
    },
  ];
  const visible = filterApprovedPublicReviews(mixed);
  assert.equal(visible.length, 1);
  assert.equal(visible[0].id, 'demo-priya-sharma');
});

test('sortReviews sorts accurately by newest, oldest, highest, and lowest', () => {
  const sample: CustomerReview[] = [
    {
      ...DEMO_SAMPLE_REVIEWS[0],
      id: 'mid-4',
      rating: 4,
      createdAt: '2026-12-05T00:00:00.000Z',
    },
    {
      ...DEMO_SAMPLE_REVIEWS[1],
      id: 'old-5',
      rating: 5,
      createdAt: '2026-11-01T00:00:00.000Z',
    },
    {
      ...DEMO_SAMPLE_REVIEWS[2],
      id: 'new-3',
      rating: 3,
      createdAt: '2026-12-20T00:00:00.000Z',
    },
  ];

  assert.deepEqual(
    sortReviews(sample, 'newest').map((r) => r.id),
    ['new-3', 'mid-4', 'old-5'],
  );
  assert.deepEqual(
    sortReviews(sample, 'oldest').map((r) => r.id),
    ['old-5', 'mid-4', 'new-3'],
  );
  assert.deepEqual(
    sortReviews(sample, 'highest').map((r) => r.id),
    ['old-5', 'mid-4', 'new-3'],
  );
  assert.deepEqual(
    sortReviews(sample, 'lowest').map((r) => r.id),
    ['new-3', 'mid-4', 'old-5'],
  );
});

test('paginateReviews slices reviews cleanly by page and pageSize', () => {
  const page1 = paginateReviews(DEMO_SAMPLE_REVIEWS, 1, 3);
  assert.equal(page1.items.length, 3);
  assert.equal(page1.hasMore, true);

  const page2 = paginateReviews(DEMO_SAMPLE_REVIEWS, 2, 3);
  assert.equal(page2.items.length, 5);
  assert.equal(page2.hasMore, false);
});

test('submitReview uses clearly identified local-demo mode when backend is unconfigured', async () => {
  const res = await submitReview({
    customerName: 'Kabir Sen',
    rating: 5,
    message: 'Super thoughtful gift flow!',
  });

  assert.equal(res.status, 'success');
  assert.equal(res.mode, 'local-demo');
  assert.ok(res.review);
  assert.equal(res.review?.customerName, 'Kabir Sen');
  assert.match(res.message, /local demonstration mode/i);
});

test('submitReview saves through configured backend adapter when available', async () => {
  const configuredAdapter: ReviewBackendAdapter = {
    isConfigured: () => true,
    fetchApprovedReviews: async () => [],
    createReview: async (payload) => ({
      id: 'srv-123',
      customerName: payload.customerName,
      rating: payload.rating,
      message: payload.message,
      mediaAttachments: payload.mediaAttachments,
      createdAt: '2026-12-21T14:00:00.000Z',
      publicationStatus: 'published',
      moderationStatus: 'approved',
    }),
  };

  const res = await submitReview(
    {
      customerName: 'Neha Roy',
      rating: 5,
      message: 'Saved directly via backend!',
    },
    configuredAdapter,
  );

  assert.equal(res.status, 'success');
  assert.equal(res.mode, 'backend');
  assert.equal(res.review?.id, 'srv-123');
});

test('formatReviewDateLabel renders relative time cleanly', () => {
  const now = Date.parse('2026-12-21T14:00:00.000Z');
  const recent: CustomerReview = {
    ...DEMO_SAMPLE_REVIEWS[0],
    relativeDateLabel: undefined,
    createdAt: '2026-12-21T13:59:45.000Z',
  };
  assert.equal(formatReviewDateLabel(recent, now), 'Just now');
});
