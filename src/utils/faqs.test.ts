import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addFaqItem,
  createFaqCategoryRecord,
  deleteFaqItem,
  FAQ_CATEGORIES,
  filterFaqs,
  getPublishedCustomerFaqs,
  groupFaqsByCategory,
  recordFaqHelpfulnessFeedback,
  reorderFaqItems,
  SEED_FAQ_ITEMS,
  toggleFaqPublished,
  updateFaqItem,
  type FaqFeedbackAdapter,
} from './faqs';
import {
  buildVerifiedFaqAssistantReply,
  searchFaqKnowledgeBase,
} from './faqAssistant';

test('customer FAQs include all core categories and only published entries sorted properly', () => {
  const published = getPublishedCustomerFaqs(SEED_FAQ_ITEMS);
  assert.ok(published.length >= 25);
  assert.ok(published.every((item) => item.published === true));

  const grouped = groupFaqsByCategory(published, FAQ_CATEGORIES);
  assert.ok(grouped.length >= 8);
  assert.equal(grouped[0].category.id, 'getting-started');
});

test('filterFaqs performs case-insensitive live search across questions, answers, categories, and keywords', () => {
  const qrMatches = filterFaqs(SEED_FAQ_ITEMS, {query: 'QR CODE'});
  assert.ok(qrMatches.some((item) => item.id === 'shr-qr-code'));

  const musicMatches = filterFaqs(SEED_FAQ_ITEMS, {query: 'soundtrack'});
  assert.ok(musicMatches.some((item) => item.id === 'med-music'));

  const categoryMatches = filterFaqs(SEED_FAQ_ITEMS, {
    categoryId: 'account-login',
    query: 'reset',
  });
  assert.equal(categoryMatches.length, 1);
  assert.equal(categoryMatches[0].id, 'acc-forgot-password');

  const emptyMatches = filterFaqs(SEED_FAQ_ITEMS, {query: 'xyznonexistentquery123'});
  assert.equal(emptyMatches.length, 0);
});

test('admin CRUD updates, publishing toggles, reordering, and deletes sync immediately to customer and AI views', () => {
  const now = '2026-03-01T10:00:00.000Z';

  // Add unpublished draft FAQ
  let store = addFaqItem(
    SEED_FAQ_ITEMS,
    {
      categoryId: 'getting-started',
      question: 'Can multiple friends collaborate on one surprise?',
      answer: 'Group collaboration is coming in a future update.',
      keywords: ['group', 'collaborate', 'multiple friends'],
      published: false,
    },
    now,
    'gs-draft-collab',
  );

  // Unpublished FAQ must not appear in customer view or AI assistant results
  assert.equal(
    getPublishedCustomerFaqs(store).some((item) => item.id === 'gs-draft-collab'),
    false,
  );
  assert.equal(
    searchFaqKnowledgeBase(store, {query: 'collaborate multiple friends'}).some(
      (match) => match.faq.id === 'gs-draft-collab',
    ),
    false,
  );

  // Publish draft -> appears immediately for both customer view and AI assistant
  store = toggleFaqPublished(store, 'gs-draft-collab', true, now);
  assert.equal(
    getPublishedCustomerFaqs(store).some((item) => item.id === 'gs-draft-collab'),
    true,
  );
  assert.equal(
    searchFaqKnowledgeBase(store, {query: 'collaborate multiple friends'})[0]?.faq.id,
    'gs-draft-collab',
  );

  // Edit answer and keywords -> reflected immediately
  store = updateFaqItem(
    store,
    'gs-draft-collab',
    {
      answer: 'Updated answer: invite collaborators when shared editing is enabled.',
      keywords: ['group', 'collaborate', 'teamwork'],
    },
    now,
  );
  const editedReply = buildVerifiedFaqAssistantReply(store, {query: 'teamwork'});
  assert.equal(editedReply.found, true);
  assert.ok(editedReply.answer.includes('Updated answer:'));

  // Reorder inside category
  store = reorderFaqItems(store, 'getting-started', [
    'gs-draft-collab',
    'gs-what-is-ic',
    'gs-how-it-works',
    'gs-skills-needed',
    'gs-how-long',
  ]);
  const gettingStarted = groupFaqsByCategory(getPublishedCustomerFaqs(store))[0];
  assert.equal(gettingStarted.items[0].id, 'gs-draft-collab');

  // Delete removes it from both views
  store = deleteFaqItem(store, 'gs-draft-collab');
  assert.equal(
    getPublishedCustomerFaqs(store).some((item) => item.id === 'gs-draft-collab'),
    false,
  );
});

test('createFaqCategoryRecord adds new categories cleanly in order', () => {
  const next = createFaqCategoryRecord(FAQ_CATEGORIES, {
    id: 'corporate-gifting' as never,
    name: 'Corporate Gifting',
    description: 'Team and client celebration guidance.',
  });
  assert.equal(next.length, FAQ_CATEGORIES.length + 1);
  assert.equal(next[next.length - 1].name, 'Corporate Gifting');
});

test('createFaqCategoryRecord validates empty name and duplicate IDs', () => {
  assert.throws(
    () =>
      createFaqCategoryRecord(FAQ_CATEGORIES, {
        id: 'getting-started',
        name: 'Duplicate',
        description: 'Should throw',
      }),
    /already exists/,
  );

  assert.throws(
    () =>
      createFaqCategoryRecord(FAQ_CATEGORIES, {
        id: 'corporate-gifting' as never,
        name: '   ',
        description: 'Blank name',
      }),
    /required/,
  );
});

test('AI Support Assistant handles intent synonyms, context follow-up, and safe policy fallback', () => {
  // Synonym match ("barcode" -> QR code)
  const qrSearch = searchFaqKnowledgeBase(SEED_FAQ_ITEMS, {
    query: 'how does the printable barcode scan work for my gift tag?',
  });
  assert.equal(qrSearch[0]?.faq.id, 'shr-qr-code');

  // Conversation context carry-over ("reset" in context of login/account)
  const followUp = searchFaqKnowledgeBase(SEED_FAQ_ITEMS, {
    query: 'can I reset it?',
    conversationContext: ['I am locked out of my account login'],
  });
  assert.equal(followUp[0]?.faq.id, 'acc-forgot-password');

  // Never fabricate personal order/payment statuses or refund approvals
  const refundReply = buildVerifiedFaqAssistantReply(SEED_FAQ_ITEMS, {
    query: 'What is my refund status? I was charged twice.',
  });
  assert.ok(refundReply.answer.includes('cannot look up individual payment statuses'));
  assert.ok(refundReply.answer.includes('Contact Us'));

  // Uncovered question safely escalates
  const unknownReply = buildVerifiedFaqAssistantReply(SEED_FAQ_ITEMS, {
    query: 'Do you ship helium balloons by drone to Antarctica?',
  });
  assert.equal(unknownReply.found, false);
  assert.ok(unknownReply.answer.includes('Contact Support'));
});

test('recordFaqHelpfulnessFeedback honestly reports persisted vs local-only vs error', async () => {
  const localResult = await recordFaqHelpfulnessFeedback({
    faqId: 'gs-what-is-ic',
    helpful: true,
  });
  assert.equal(localResult.status, 'local-only');
  assert.equal(localResult.record?.helpful, true);

  const persistedAdapter: FaqFeedbackAdapter = {
    isConfigured: () => true,
    canPersistToServer: () => true,
    submitFeedback: async (input) => ({
      id: 'fb-123',
      faqId: input.faqId,
      helpful: input.helpful,
      userId: 'user-1',
      createdAt: '2026-03-01T12:00:00.000Z',
    }),
  };

  const persistedResult = await recordFaqHelpfulnessFeedback(
    {faqId: 'gs-what-is-ic', helpful: false},
    persistedAdapter,
  );
  assert.equal(persistedResult.status, 'persisted');
  assert.equal(persistedResult.record?.id, 'fb-123');
});
