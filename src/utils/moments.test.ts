import test from 'node:test';
import assert from 'node:assert/strict';
import {EXPLORE_CATEGORY_FILTERS} from './explore';
import {
  MY_MOMENTS_CONTENT,
  deleteCustomerMoment,
  filterMomentsByCategoryAndUser,
  formatMomentDate,
  getMomentCategoryLabel,
  saveCustomerMoment,
  type MomentBackendAdapter,
  type SavedMoment,
} from './moments';

const SAMPLE_MOMENTS: SavedMoment[] = [
  {
    id: 'm-1',
    userId: 'user-a',
    experienceId: 'exp-1',
    title: "Sarah's 25th Birthday",
    category: 'birthday-celebrations',
    createdAt: '2026-12-10T10:00:00.000Z',
    publicationStatus: 'published',
    shareUrl: 'https://infinitecelebrations.app/m/exp-1',
  },
  {
    id: 'm-2',
    userId: 'user-a',
    experienceId: 'exp-2',
    title: 'Our Anniversary Trip',
    category: 'love-relationships',
    createdAt: '2026-12-18T10:00:00.000Z',
    publicationStatus: 'published',
  },
  {
    id: 'm-other-user',
    userId: 'user-b',
    experienceId: 'exp-3',
    title: 'Private Graduation',
    category: 'birthday-celebrations',
    createdAt: '2026-12-19T10:00:00.000Z',
    publicationStatus: 'published',
  },
];

test('My Moments copy and category mapping stay synchronized with Explore filters', () => {
  assert.equal(MY_MOMENTS_CONTENT.heading, 'My Moments');
  assert.equal(MY_MOMENTS_CONTENT.subtitle, 'Your special memories, forever');
  assert.equal(MY_MOMENTS_CONTENT.emptyHeading, 'No Moments Yet!');
  assert.equal(
    MY_MOMENTS_CONTENT.emptyDescription,
    'Create unforgettable memories with Infinite Celebrations.',
  );
  assert.equal(MY_MOMENTS_CONTENT.createButtonLabel, 'Create a Moment');

  for (const filter of EXPLORE_CATEGORY_FILTERS) {
    assert.equal(getMomentCategoryLabel(filter.id), filter.label);
  }
});

test('filterMomentsByCategoryAndUser enforces strict user ownership and category filtering', () => {
  const allForUserA = filterMomentsByCategoryAndUser(SAMPLE_MOMENTS, 'user-a', 'all');
  assert.deepEqual(
    allForUserA.map((m) => m.id),
    ['m-2', 'm-1'],
  );

  const birthdaysForUserA = filterMomentsByCategoryAndUser(
    SAMPLE_MOMENTS,
    'user-a',
    'birthday-celebrations',
  );
  assert.deepEqual(
    birthdaysForUserA.map((m) => m.id),
    ['m-1'],
  );

  const emptyCategory = filterMomentsByCategoryAndUser(
    SAMPLE_MOMENTS,
    'user-a',
    'weddings-engagements',
  );
  assert.deepEqual(emptyCategory, []);

  assert.deepEqual(filterMomentsByCategoryAndUser(SAMPLE_MOMENTS, '', 'all'), []);
});

test('saveCustomerMoment and deleteCustomerMoment enforce user ownership with backend adapter', async () => {
  let stored: SavedMoment[] = [...SAMPLE_MOMENTS];
  const adapter: MomentBackendAdapter = {
    isConfigured: () => true,
    getAuthenticatedUserId: () => 'user-a',
    fetchMomentsByUser: async (uid) => stored.filter((m) => m.userId === uid),
    saveMoment: async (input) => {
      const created: SavedMoment = {
        id: 'm-new',
        userId: input.userId,
        experienceId: input.experienceId,
        title: input.title,
        category: input.category,
        createdAt: '2026-12-21T12:00:00.000Z',
        publicationStatus: 'published',
        shareUrl: input.shareUrl,
      };
      stored = [created, ...stored];
      return created;
    },
    deleteMoment: async (id, uid) => {
      stored = stored.filter((m) => !(m.id === id && m.userId === uid));
    },
  };

  const saved = await saveCustomerMoment(
    {
      experienceId: 'exp-4',
      title: 'Diwali Wishes',
      category: 'festivals-holidays',
    },
    adapter,
  );
  assert.equal(saved.status, 'success');
  assert.equal(saved.moment?.userId, 'user-a');

  // Cannot delete another user's moment
  const unauthorizedDelete = await deleteCustomerMoment(SAMPLE_MOMENTS[2], adapter);
  assert.equal(unauthorizedDelete.status, 'error');
  assert.equal(stored.some((m) => m.id === 'm-other-user'), true);

  // Can delete own moment
  const authorizedDelete = await deleteCustomerMoment(SAMPLE_MOMENTS[0], adapter);
  assert.equal(authorizedDelete.status, 'success');
  assert.equal(stored.some((m) => m.id === 'm-1'), false);
});

test('formatMomentDate formats ISO dates cleanly', () => {
  assert.equal(formatMomentDate('2026-12-10T10:00:00.000Z'), 'Dec 10, 2026');
  assert.equal(formatMomentDate('invalid'), 'Saved moment');
});
