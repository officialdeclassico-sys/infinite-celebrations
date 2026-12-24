import test from 'node:test';
import assert from 'node:assert/strict';
import {
  EXPLORE_CATEGORY_FILTERS,
  EXPLORE_CELEBRATION_CARDS,
  EXPLORE_HEADER,
  filterExploreCelebrations,
} from './explore';

test('Explore catalog defines All plus all 12 finalized categories in exact order', () => {
  assert.equal(EXPLORE_HEADER.title, 'Explore');
  assert.equal(EXPLORE_HEADER.subtitle, 'Discover beautiful ways to celebrate');
  assert.equal(EXPLORE_HEADER.searchPlaceholder, 'Search celebrations...');

  assert.deepEqual(
    EXPLORE_CATEGORY_FILTERS.map((filter) => filter.label),
    [
      'All',
      'Birthday Celebrations',
      'Love & Relationships',
      'Friendship Moments',
      'Weddings & Engagements',
      'Family & Milestones',
      'Festivals & Holidays',
      'Events & Invitations',
      'Greetings & Appreciation',
      'Memories & Keepsakes',
      'Just Because',
      'Emotions & Feelings',
      'Achievements & Celebrations',
    ],
  );

  assert.equal(EXPLORE_CELEBRATION_CARDS.length, 12);
  assert.deepEqual(
    EXPLORE_CELEBRATION_CARDS.map((card) => card.title),
    EXPLORE_CATEGORY_FILTERS.slice(1).map((filter) => filter.label),
  );
});

test('filterExploreCelebrations returns all 12 cards for All with empty search', () => {
  const results = filterExploreCelebrations(EXPLORE_CELEBRATION_CARDS, 'all', '');
  assert.equal(results.length, 12);
});

test('filterExploreCelebrations filters each of the 12 categories to its matching card', () => {
  for (const filter of EXPLORE_CATEGORY_FILTERS.slice(1)) {
    const filtered = filterExploreCelebrations(EXPLORE_CELEBRATION_CARDS, filter.id, '');
    assert.equal(filtered.length, 1);
    assert.equal(filtered[0].id, filter.id);
    assert.equal(filtered[0].title, filter.label);
  }
});

test('filterExploreCelebrations matches live search by title, description, and keywords case-insensitively', () => {
  assert.deepEqual(
    filterExploreCelebrations(EXPLORE_CELEBRATION_CARDS, 'all', '  DIWALI  ').map((c) => c.id),
    ['festivals-holidays'],
  );
  assert.deepEqual(
    filterExploreCelebrations(EXPLORE_CELEBRATION_CARDS, 'all', 'rings').map((c) => c.id),
    ['weddings-engagements'],
  );
  assert.deepEqual(
    filterExploreCelebrations(EXPLORE_CELEBRATION_CARDS, 'all', 'medal').map((c) => c.id),
    ['achievements-celebrations'],
  );
  assert.deepEqual(
    filterExploreCelebrations(EXPLORE_CELEBRATION_CARDS, 'all', 'thank you').map((c) => c.id),
    ['greetings-appreciation'],
  );
});

test('filterExploreCelebrations combines category filter and search query accurately', () => {
  assert.deepEqual(
    filterExploreCelebrations(
      EXPLORE_CELEBRATION_CARDS,
      'family-milestones',
      'milestones',
    ).map((c) => c.id),
    ['family-milestones'],
  );
  assert.deepEqual(
    filterExploreCelebrations(
      EXPLORE_CELEBRATION_CARDS,
      'birthday-celebrations',
      'wedding',
    ),
    [],
  );
  assert.deepEqual(
    filterExploreCelebrations(EXPLORE_CELEBRATION_CARDS, 'all', 'nonexistent'),
    [],
  );
});
