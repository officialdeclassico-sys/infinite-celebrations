import test from 'node:test';
import assert from 'node:assert/strict';
import {EXPLORE_CELEBRATION_CARDS} from './explore';
import {LOCAL_DEMO_MOMENT_USER_ID} from './moments';
import {
  ADD_REMINDER_OCCASIONS,
  buildReminderRecord,
  computeNextNotificationTimestamp,
  computeNextOccurrenceDate,
  createInitialAddReminderDraft,
  DEFAULT_UPCOMING_REMINDERS,
  defaultReminderAdapter,
  mergeUpcomingReminders,
  REMINDER_DEMO_SEED_MARKER_KEY,
  REMINDERS_STORAGE_KEY,
  resolveReminderDestination,
  resolveUpcomingReminders,
  seedDemoRemindersOnce,
  validateAddReminderInput,
  type UpcomingReminder,
} from './reminders';

test('default demonstration reminders define all 7 occasions accurately', () => {
  assert.equal(DEFAULT_UPCOMING_REMINDERS.length, 7);
  assert.deepEqual(
    DEFAULT_UPCOMING_REMINDERS.map((r) => ({
      title: r.title,
      occasionType: r.occasionType,
      categoryId: r.categoryId,
      month: r.month,
      day: r.day,
      isDemoSeed: r.isDemoSeed,
    })),
    [
      {
        title: "Sarah's Birthday",
        occasionType: 'birthday',
        categoryId: 'birthday-celebrations',
        month: 1,
        day: 15,
        isDemoSeed: true,
      },
      {
        title: 'Our Anniversary',
        occasionType: 'anniversary',
        categoryId: 'love-relationships',
        month: 1,
        day: 20,
        isDemoSeed: true,
      },
      {
        title: "Best Friend's Birthday",
        occasionType: 'friend-birthday',
        categoryId: 'friendship-moments',
        month: 1,
        day: 25,
        isDemoSeed: true,
      },
      {
        title: "Parents' Anniversary",
        occasionType: 'family',
        categoryId: 'family-milestones',
        month: 2,
        day: 5,
        isDemoSeed: true,
      },
      {
        title: "Valentine's Day",
        occasionType: 'emotions',
        categoryId: 'love-relationships',
        month: 2,
        day: 14,
        isDemoSeed: true,
      },
      {
        title: 'Wedding Celebration',
        occasionType: 'wedding',
        categoryId: 'weddings-engagements',
        month: 2,
        day: 22,
        isDemoSeed: true,
      },
      {
        title: 'New Year Celebration',
        occasionType: 'new-year',
        categoryId: 'festivals-holidays',
        month: 1,
        day: 1,
        isDemoSeed: true,
      },
    ],
  );
});

test('ADD_REMINDER_OCCASIONS directly reuses all 12 Explore categories', () => {
  assert.equal(ADD_REMINDER_OCCASIONS.length, 12);
  assert.deepEqual(
    ADD_REMINDER_OCCASIONS.map((c) => c.id),
    EXPLORE_CELEBRATION_CARDS.map((c) => c.id),
  );
});

test('seedDemoRemindersOnce seeds 7 demo reminders once without duplication, overwrites, or re-adding deleted items', async () => {
  const store = new Map<string, string>();
  const prevWindow = (globalThis as {window?: unknown}).window;
  (globalThis as {window?: unknown}).window = {
    localStorage: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => {
        store.set(key, value);
      },
    },
  };

  try {
    // Seed pre-existing customer reminder before first demo seed
    const customExisting: UpcomingReminder = {
      id: 'rem-customer-mom',
      userId: LOCAL_DEMO_MOMENT_USER_ID,
      occasionType: 'birthday',
      title: 'Mom',
      personName: 'Mom',
      month: 3,
      day: 18,
      year: 2027,
      repeatFrequency: 'yearly',
      isYearly: true,
      notificationsEnabled: false,
      categoryId: 'birthday-celebrations',
      route: 'birthday-celebrations',
      isDemoSeed: false,
    };
    store.set(REMINDERS_STORAGE_KEY, JSON.stringify([customExisting]));

    seedDemoRemindersOnce();
    assert.equal(store.get(REMINDER_DEMO_SEED_MARKER_KEY), 'seeded');

    const firstFetch = await defaultReminderAdapter.fetchReminders(null);
    assert.equal(firstFetch.length, 8);
    assert.ok(firstFetch.some((r) => r.id === 'rem-customer-mom' && !r.isDemoSeed));
    assert.equal(firstFetch.filter((r) => r.isDemoSeed).length, 7);

    // Calling fetch/seed repeatedly never duplicates reminders
    seedDemoRemindersOnce();
    const secondFetch = await defaultReminderAdapter.fetchReminders(null);
    assert.equal(secondFetch.length, 8);

    // Deleting a demo reminder keeps it deleted across reloads
    await defaultReminderAdapter.deleteReminder?.('rem-valentines-day', null);
    seedDemoRemindersOnce();
    const thirdFetch = await defaultReminderAdapter.fetchReminders(null);
    assert.equal(thirdFetch.length, 7);
    assert.equal(
      thirdFetch.some((r) => r.id === 'rem-valentines-day'),
      false,
    );
  } finally {
    (globalThis as {window?: unknown}).window = prevWindow;
  }
});

test('computeNextOccurrenceDate calculates next year when yearly date already passed', () => {
  const jan10 = new Date(2026, 0, 10, 14, 30);

  // 1 Jan has already passed relative to Jan 10, 2026 -> rolls to Jan 1, 2027
  const newYearNext = computeNextOccurrenceDate(
    {month: 1, day: 1, isYearly: true},
    jan10,
  );
  assert.equal(newYearNext.getFullYear(), 2027);
  assert.equal(newYearNext.getMonth(), 0);
  assert.equal(newYearNext.getDate(), 1);

  // 15 Jan is still upcoming in 2026 -> stays 2026
  const sarahNext = computeNextOccurrenceDate(
    {month: 1, day: 15, isYearly: true},
    jan10,
  );
  assert.equal(sarahNext.getFullYear(), 2026);
  assert.equal(sarahNext.getMonth(), 0);
  assert.equal(sarahNext.getDate(), 15);

  // Exact same day counts as today (still upcoming)
  const exactToday = computeNextOccurrenceDate(
    {month: 1, day: 15, isYearly: true},
    new Date(2026, 0, 15, 22, 0),
  );
  assert.equal(exactToday.getFullYear(), 2026);
  assert.equal(exactToday.getDate(), 15);
});

test('computeNextOccurrenceDate supports monthly clamping and custom intervals', () => {
  // Monthly anchor Jan 31 evaluated on Feb 15 -> clamps cleanly to Feb 28
  const febNext = computeNextOccurrenceDate(
    {year: 2026, month: 1, day: 31, repeatFrequency: 'monthly'},
    new Date(2026, 1, 15),
  );
  assert.equal(febNext.getFullYear(), 2026);
  assert.equal(febNext.getMonth(), 1);
  assert.equal(febNext.getDate(), 28);

  // Custom every 2 weeks from Feb 1 evaluated on Feb 18 -> Feb 1 + 28 days = Mar 1
  const biweeklyNext = computeNextOccurrenceDate(
    {
      year: 2026,
      month: 2,
      day: 1,
      repeatFrequency: 'custom',
      customRecurrence: {intervalValue: 2, intervalUnit: 'weeks'},
    },
    new Date(2026, 1, 18),
  );
  assert.equal(biweeklyNext.getFullYear(), 2026);
  assert.equal(biweeklyNext.getMonth(), 2);
  assert.equal(biweeklyNext.getDate(), 1);

  // Custom every 3 days from Dec 20 evaluated on Dec 24 -> Dec 26
  const triDayNext = computeNextOccurrenceDate(
    {
      year: 2026,
      month: 12,
      day: 20,
      repeatFrequency: 'custom',
      customRecurrence: {intervalValue: 3, intervalUnit: 'days'},
    },
    new Date(2026, 11, 24),
  );
  assert.equal(triDayNext.getFullYear(), 2026);
  assert.equal(triDayNext.getMonth(), 11);
  assert.equal(triDayNext.getDate(), 26);

  // Custom every 2 years from Jan 15, 2024 evaluated on Jan 16, 2026 -> Jan 15, 2028
  const biennialNext = computeNextOccurrenceDate(
    {
      year: 2024,
      month: 1,
      day: 15,
      repeatFrequency: 'custom',
      customRecurrence: {intervalValue: 2, intervalUnit: 'years'},
    },
    new Date(2026, 0, 16),
  );
  assert.equal(biennialNext.getFullYear(), 2028);
  assert.equal(biennialNext.getMonth(), 0);
  assert.equal(biennialNext.getDate(), 15);
});

test('validateAddReminderInput enforces required fields, valid date/time, and custom bounds', () => {
  const refDate = new Date(2026, 11, 23, 10, 0);
  const blankResult = validateAddReminderInput(createInitialAddReminderDraft(), refDate);
  assert.equal(blankResult.isValid, false);
  assert.ok(blankResult.errors.personName);
  assert.ok(blankResult.errors.eventDate);
  assert.ok(blankResult.errors.notificationTime);

  const pastOnce = validateAddReminderInput(
    {
      categoryId: 'birthday-celebrations',
      personName: 'Mom',
      eventDate: '2026-12-20',
      notificationTime: '09:30',
      repeatFrequency: 'once',
      customIntervalValue: '2',
      customIntervalUnit: 'weeks',
      notificationsEnabled: true,
    },
    refDate,
  );
  assert.equal(pastOnce.isValid, false);
  assert.ok(pastOnce.errors.eventDate);

  const invalidCustom = validateAddReminderInput(
    {
      categoryId: 'love-relationships',
      personName: 'Alex',
      eventDate: '2027-02-14',
      notificationTime: '18:00',
      repeatFrequency: 'custom',
      customIntervalValue: '0',
      customIntervalUnit: 'months',
      notificationsEnabled: false,
    },
    refDate,
  );
  assert.equal(invalidCustom.isValid, false);
  assert.ok(invalidCustom.errors.customIntervalValue);

  const validCustom = validateAddReminderInput(
    {
      categoryId: 'weddings-engagements',
      personName: '  Priya & Dev  ',
      eventDate: '2027-05-12',
      notificationTime: '10:15',
      repeatFrequency: 'custom',
      customIntervalValue: '6',
      customIntervalUnit: 'months',
      notificationsEnabled: true,
    },
    refDate,
  );
  assert.equal(validCustom.isValid, true);
  assert.equal(validCustom.parsed?.personName, 'Priya & Dev');
  assert.deepEqual(validCustom.parsed?.customRecurrence, {
    intervalValue: 6,
    intervalUnit: 'months',
  });

  const built = buildReminderRecord(validCustom.parsed!, 'user-123', refDate);
  assert.equal(built.title, 'Priya & Dev');
  assert.equal(built.categoryId, 'weddings-engagements');
  assert.equal(built.occasionType, 'wedding');
  assert.equal(built.notificationTime, '10:15');
  assert.equal('note' in built, false);
});

test('computeNextNotificationTimestamp respects notification toggle and repeat frequency', () => {
  const now = new Date(2026, 11, 23, 12, 0);

  // Disabled returns null
  assert.equal(
    computeNextNotificationTimestamp(
      {
        year: 2026,
        month: 12,
        day: 25,
        repeatFrequency: 'once',
        notificationTime: '09:00',
        notificationsEnabled: false,
      },
      now,
    ),
    null,
  );

  // Today earlier time on yearly reminder rolls to next year
  const nextYearly = computeNextNotificationTimestamp(
    {
      year: 2026,
      month: 12,
      day: 23,
      repeatFrequency: 'yearly',
      notificationTime: '09:00',
      notificationsEnabled: true,
    },
    now,
  );
  assert.notEqual(nextYearly, null);
  const scheduledDate = new Date(nextYearly!);
  assert.equal(scheduledDate.getFullYear(), 2027);
  assert.equal(scheduledDate.getMonth(), 11);
  assert.equal(scheduledDate.getDate(), 23);
  assert.equal(scheduledDate.getHours(), 9);

  // Past time today on 'once' returns null
  assert.equal(
    computeNextNotificationTimestamp(
      {
        year: 2026,
        month: 12,
        day: 23,
        repeatFrequency: 'once',
        notificationTime: '09:00',
        notificationsEnabled: true,
      },
      now,
    ),
    null,
  );
});

test('resolveUpcomingReminders sorts all 7 sample reminders chronologically across year boundary and excludes past one-off events', () => {
  const dec23 = new Date(2026, 11, 23);
  const resolvedDec = resolveUpcomingReminders(DEFAULT_UPCOMING_REMINDERS, dec23);
  assert.deepEqual(
    resolvedDec.map((r) => `${r.title} (${r.dateLabel})`),
    [
      'New Year Celebration (1 Jan)',
      "Sarah's Birthday (15 Jan)",
      'Our Anniversary (20 Jan)',
      "Best Friend's Birthday (25 Jan)",
      "Parents' Anniversary (5 Feb)",
      "Valentine's Day (14 Feb)",
      'Wedding Celebration (22 Feb)',
    ],
  );

  // On Jan 10, 1 Jan has passed -> sorts to the end after 22 Feb
  const jan10 = new Date(2026, 0, 10);
  const resolvedJan = resolveUpcomingReminders(DEFAULT_UPCOMING_REMINDERS, jan10);
  assert.deepEqual(
    resolvedJan.map((r) => `${r.title} (${r.dateLabel})`),
    [
      "Sarah's Birthday (15 Jan)",
      'Our Anniversary (20 Jan)',
      "Best Friend's Birthday (25 Jan)",
      "Parents' Anniversary (5 Feb)",
      "Valentine's Day (14 Feb)",
      'Wedding Celebration (22 Feb)',
      'New Year Celebration (1 Jan)',
    ],
  );

  // Supports dynamically added reminders alongside 7 demo records and excludes expired one-off dates
  const customList: UpcomingReminder[] = [
    ...DEFAULT_UPCOMING_REMINDERS,
    {
      id: 'rem-christmas',
      occasionType: 'festival',
      title: 'Christmas Eve',
      month: 12,
      day: 24,
      isYearly: true,
      categoryId: 'festivals-holidays',
      route: 'explore',
    },
    {
      id: 'rem-maya-bday',
      occasionType: 'birthday',
      title: 'Maya’s Birthday',
      month: 3,
      day: 14,
      isYearly: true,
      categoryId: 'birthday-celebrations',
      route: 'birthday-celebrations',
      recipientName: 'Maya',
    },
    {
      id: 'rem-expired-oneoff',
      occasionType: 'wedding',
      title: 'Past Event',
      month: 5,
      day: 10,
      year: 2025,
      isYearly: false,
      categoryId: 'weddings-engagements',
      route: 'explore',
    },
  ];

  const resolvedMany = resolveUpcomingReminders(customList, dec23);
  assert.equal(resolvedMany.length, 9);
  assert.equal(resolvedMany[0].title, 'Christmas Eve');
  assert.equal(resolvedMany[0].dateLabel, '24 Dec');
  assert.equal(resolvedMany[resolvedMany.length - 1].title, 'Maya’s Birthday');
});

test('resolveReminderDestination maps each of the 7 sample occasions to its exact template gallery or Explore category', () => {
  const destinations = DEFAULT_UPCOMING_REMINDERS.map((r) => ({
    title: r.title,
    dest: resolveReminderDestination(r),
  }));

  assert.deepEqual(destinations, [
    {
      title: "Sarah's Birthday",
      dest: {
        route: 'birthday-celebrations',
        categoryId: 'birthday-celebrations',
        occasion: 'Birthday Celebrations',
        occasionType: 'birthday',
        recipientName: 'Sarah',
      },
    },
    {
      title: 'Our Anniversary',
      dest: {
        route: 'explore',
        categoryId: 'love-relationships',
        occasion: 'Love & Relationships',
        occasionType: 'anniversary',
        recipientName: undefined,
      },
    },
    {
      title: "Best Friend's Birthday",
      dest: {
        route: 'explore',
        categoryId: 'friendship-moments',
        occasion: 'Friendship Moments',
        occasionType: 'friend-birthday',
        recipientName: 'Best Friend',
      },
    },
    {
      title: "Parents' Anniversary",
      dest: {
        route: 'explore',
        categoryId: 'family-milestones',
        occasion: 'Family & Milestones',
        occasionType: 'family',
        recipientName: 'Parents',
      },
    },
    {
      title: "Valentine's Day",
      dest: {
        route: 'explore',
        categoryId: 'love-relationships',
        occasion: 'Love & Relationships',
        occasionType: 'emotions',
        recipientName: undefined,
      },
    },
    {
      title: 'Wedding Celebration',
      dest: {
        route: 'explore',
        categoryId: 'weddings-engagements',
        occasion: 'Weddings & Engagements',
        occasionType: 'wedding',
        recipientName: undefined,
      },
    },
    {
      title: 'New Year Celebration',
      dest: {
        route: 'explore',
        categoryId: 'festivals-holidays',
        occasion: 'Festivals & Holidays',
        occasionType: 'new-year',
        recipientName: undefined,
      },
    },
  ]);
});

test('mergeUpcomingReminders merges base and custom records without limits', () => {
  const extras: UpcomingReminder[] = [
    {
      id: 'rem-graduation',
      occasionType: 'achievement',
      title: 'Graduation Day',
      month: 6,
      day: 12,
      isYearly: true,
      categoryId: 'achievements-celebrations',
      route: 'explore',
    },
    {
      id: 'rem-sarah-birthday',
      occasionType: 'birthday',
      title: 'Sarah’s 25th Birthday',
      month: 1,
      day: 15,
      isYearly: true,
      categoryId: 'birthday-celebrations',
      route: 'birthday-celebrations',
      recipientName: 'Sarah',
    },
  ];
  const merged = mergeUpcomingReminders(DEFAULT_UPCOMING_REMINDERS, extras);
  assert.equal(merged.length, 8);
  assert.equal(
    merged.find((r) => r.id === 'rem-sarah-birthday')?.title,
    'Sarah’s 25th Birthday',
  );
});
