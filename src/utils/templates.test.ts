import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BIRTHDAY_PAGE_HEADER,
  DEMO_TEMPLATES_CATALOG,
  buildInitialPersonalizationDraft,
  filterPublishedTemplatesByCategory,
  formatInrPrice,
  publishTemplateToMoment,
  toggleTemplateWishlist,
  type CelebrationTemplate,
  type TemplateBackendAdapter,
} from './templates';
import type {MomentBackendAdapter, SavedMoment} from './moments';

test('Birthday Celebrations header and initial 4 demonstration templates match specification', () => {
  assert.equal(BIRTHDAY_PAGE_HEADER.title, 'Birthday Celebrations');
  assert.equal(
    BIRTHDAY_PAGE_HEADER.subtitle,
    "Make someone's birthday unforgettable.",
  );

  const birthdays = filterPublishedTemplatesByCategory(
    DEMO_TEMPLATES_CATALOG,
    'birthday-celebrations',
  );
  assert.equal(birthdays.length, 4);
  assert.deepEqual(
    birthdays.map((t) => ({
      title: t.title,
      description: t.description,
      price: formatInrPrice(t.priceInr),
    })),
    [
      {
        title: 'Classic Birthday Wishes',
        description: 'Simple. Beautiful. Heartfelt.',
        price: '₹299',
      },
      {
        title: 'Dreamy Birthday Card',
        description: 'Celebrate with love.',
        price: '₹199',
      },
      {
        title: 'Magical Birthday Moment',
        description: 'A memory forever.',
        price: '₹499',
      },
      {
        title: 'Sweet Birthday Surprise',
        description: 'Spread happiness.',
        price: '₹99',
      },
    ],
  );
});

test('filterPublishedTemplatesByCategory excludes unpublished templates and scopes by category', () => {
  const mixed: CelebrationTemplate[] = [
    ...DEMO_TEMPLATES_CATALOG.slice(0, 1),
    {
      ...DEMO_TEMPLATES_CATALOG[1],
      id: 'draft-bday',
      publicationStatus: 'draft',
    },
    {
      ...DEMO_TEMPLATES_CATALOG[2],
      id: 'love-tpl',
      category: 'love-relationships',
      publicationStatus: 'published',
    },
  ];

  assert.deepEqual(
    filterPublishedTemplatesByCategory(mixed, 'birthday-celebrations').map((t) => t.id),
    ['tpl-bday-classic-wishes'],
  );
  assert.deepEqual(
    filterPublishedTemplatesByCategory(mixed, 'love-relationships').map((t) => t.id),
    ['love-tpl'],
  );
});

test('toggleTemplateWishlist updates saved IDs for authenticated user and rejects unauthenticated calls', async () => {
  let savedIds: string[] = [];
  const authedAdapter: TemplateBackendAdapter = {
    isConfigured: () => true,
    getAuthenticatedUserId: () => 'cust-1',
    fetchPublishedTemplatesByCategory: async () => [],
    fetchWishlistIds: async () => savedIds,
    toggleWishlistItem: async (_uid, tplId) => {
      savedIds = savedIds.includes(tplId)
        ? savedIds.filter((id) => id !== tplId)
        : [...savedIds, tplId];
      return savedIds;
    },
    loadPersonalizationDraft: async () => null,
    savePersonalizationDraft: async (draft) => draft,
  };

  const added = await toggleTemplateWishlist('tpl-bday-classic-wishes', authedAdapter);
  assert.equal(added.status, 'success');
  assert.deepEqual(added.wishlistIds, ['tpl-bday-classic-wishes']);

  const removed = await toggleTemplateWishlist('tpl-bday-classic-wishes', authedAdapter);
  assert.equal(removed.status, 'success');
  assert.deepEqual(removed.wishlistIds, []);

  const guestAdapter: TemplateBackendAdapter = {
    ...authedAdapter,
    getAuthenticatedUserId: () => null,
  };
  const blocked = await toggleTemplateWishlist('tpl-bday-classic-wishes', guestAdapter);
  assert.equal(blocked.status, 'error');
});

test('buildInitialPersonalizationDraft and publishTemplateToMoment save customized moment', async () => {
  const tpl = DEMO_TEMPLATES_CATALOG[0];
  const draft = buildInitialPersonalizationDraft(tpl, 'cust-1');
  draft.textValues.recipient = 'Meera';

  let savedMoment: SavedMoment | null = null;
  const mockMomentAdapter: MomentBackendAdapter = {
    isConfigured: () => true,
    getAuthenticatedUserId: () => 'cust-1',
    fetchMomentsByUser: async () => [],
    saveMoment: async (input) => {
      savedMoment = {
        id: 'm-created',
        userId: input.userId,
        experienceId: input.experienceId,
        title: input.title,
        category: input.category,
        thumbnailUrl: input.thumbnailUrl,
        createdAt: '2026-12-21T15:00:00.000Z',
        publicationStatus: 'published',
        shareUrl: input.shareUrl,
      };
      return savedMoment;
    },
    deleteMoment: async () => {},
  };

  const result = await publishTemplateToMoment(tpl, draft, mockMomentAdapter);
  assert.equal(result.status, 'success');
  assert.equal(result.moment?.title, 'Classic Birthday Wishes for Meera');
  assert.equal(result.moment?.category, 'birthday-celebrations');
});
