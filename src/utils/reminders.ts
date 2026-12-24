import {
  EXPLORE_CELEBRATION_CARDS,
  type ExploreCategoryId,
  type ExploreCelebrationCard,
} from './explore';
import {LOCAL_DEMO_MOMENT_USER_ID} from './moments';
import {sanitizeNameInput} from './profile';

export type ReminderOccasionType =
  | 'birthday'
  | 'anniversary'
  | 'friend-birthday'
  | 'new-year'
  | 'wedding'
  | 'family'
  | 'festival'
  | 'events'
  | 'greetings'
  | 'memories'
  | 'just-because'
  | 'emotions'
  | 'achievement';

export type ReminderRepeatFrequency = 'once' | 'yearly' | 'monthly' | 'custom';

export type CustomRecurrenceUnit = 'days' | 'weeks' | 'months' | 'years';

export interface CustomRecurrenceConfig {
  intervalValue: number;
  intervalUnit: CustomRecurrenceUnit;
}

export interface ReminderDestination {
  route: 'birthday-celebrations' | 'explore';
  categoryId: ExploreCategoryId;
  occasion: string;
  occasionType: ReminderOccasionType;
  recipientName?: string;
}

export interface UpcomingReminder {
  id: string;
  userId?: string;
  categoryId: ExploreCategoryId;
  occasionTitle?: string;
  occasionType: ReminderOccasionType;
  personName?: string;
  title: string;
  eventDate?: string; // YYYY-MM-DD
  month: number; // 1-12
  day: number; // 1-31
  year?: number;
  notificationTime?: string; // HH:MM (internal scheduling only; never shown on Coming Up cards)
  repeatFrequency?: ReminderRepeatFrequency;
  customRecurrence?: CustomRecurrenceConfig;
  notificationsEnabled?: boolean;
  isYearly?: boolean;
  route?: 'birthday-celebrations' | 'explore';
  occasionLabel?: string;
  recipientName?: string;
  isDemoSeed?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ResolvedUpcomingReminder extends UpcomingReminder {
  nextOccurrenceIso: string;
  nextOccurrenceTimestamp: number;
  dateLabel: string;
  destination: ReminderDestination;
}

export interface ReminderBackendAdapter {
  isConfigured: () => boolean;
  fetchReminders: (userId?: string | null) => Promise<UpcomingReminder[]>;
  saveReminder?: (reminder: UpcomingReminder) => Promise<UpcomingReminder>;
  deleteReminder?: (reminderId: string, userId?: string | null) => Promise<void>;
}

export interface AddReminderFormDraft {
  categoryId: ExploreCategoryId | '';
  personName: string;
  eventDate: string;
  notificationTime: string;
  repeatFrequency: ReminderRepeatFrequency;
  customIntervalValue: string;
  customIntervalUnit: CustomRecurrenceUnit;
  notificationsEnabled: boolean;
}

export interface AddReminderValidationErrors {
  categoryId?: string;
  personName?: string;
  eventDate?: string;
  notificationTime?: string;
  customIntervalValue?: string;
}

export interface AddReminderValidationResult {
  isValid: boolean;
  errors: AddReminderValidationErrors;
  parsed?: {
    category: ExploreCelebrationCard;
    occasionType: ReminderOccasionType;
    personName: string;
    eventDate: string;
    year: number;
    month: number;
    day: number;
    notificationTime: string;
    repeatFrequency: ReminderRepeatFrequency;
    customRecurrence?: CustomRecurrenceConfig;
    notificationsEnabled: boolean;
  };
}

export const ADD_REMINDER_HEADER = {
  title: 'Add Reminder',
  subtitle: 'Create a reminder for a special moment',
} as const;

export const REPEAT_FREQUENCY_OPTIONS: readonly {
  id: ReminderRepeatFrequency;
  label: string;
}[] = [
  {id: 'once', label: 'Once'},
  {id: 'yearly', label: 'Yearly'},
  {id: 'monthly', label: 'Monthly'},
  {id: 'custom', label: 'Custom'},
] as const;

export const CUSTOM_RECURRENCE_UNIT_OPTIONS: readonly {
  id: CustomRecurrenceUnit;
  label: string;
}[] = [
  {id: 'days', label: 'Days'},
  {id: 'weeks', label: 'Weeks'},
  {id: 'months', label: 'Months'},
  {id: 'years', label: 'Years'},
] as const;

/**
 * Single source of truth for Add Reminder occasions: directly reuses the 12
 * celebration categories configured in the Explore page.
 */
export const ADD_REMINDER_OCCASIONS: readonly ExploreCelebrationCard[] =
  EXPLORE_CELEBRATION_CARDS;

const SHORT_MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

export const REMINDERS_STORAGE_KEY = 'ic_upcoming_reminders_v1';
export const REMINDER_DEMO_SEED_MARKER_KEY =
  'ic_upcoming_reminders_demo_seeded_v2';

/**
 * Initial 7 demonstration reminders (clearly flagged with `isDemoSeed: true`
 * and seeded once into reminder storage without overwriting customer records).
 */
export const DEFAULT_UPCOMING_REMINDERS: readonly UpcomingReminder[] = [
  {
    id: 'rem-sarah-birthday',
    userId: LOCAL_DEMO_MOMENT_USER_ID,
    occasionType: 'birthday',
    title: "Sarah's Birthday",
    month: 1,
    day: 15,
    repeatFrequency: 'yearly',
    isYearly: true,
    notificationsEnabled: false,
    categoryId: 'birthday-celebrations',
    route: 'birthday-celebrations',
    occasionTitle: 'Birthday Celebrations',
    occasionLabel: 'Birthday Celebrations',
    recipientName: 'Sarah',
    isDemoSeed: true,
  },
  {
    id: 'rem-our-anniversary',
    userId: LOCAL_DEMO_MOMENT_USER_ID,
    occasionType: 'anniversary',
    title: 'Our Anniversary',
    month: 1,
    day: 20,
    repeatFrequency: 'yearly',
    isYearly: true,
    notificationsEnabled: false,
    categoryId: 'love-relationships',
    route: 'explore',
    occasionTitle: 'Love & Relationships',
    occasionLabel: 'Love & Relationships',
    isDemoSeed: true,
  },
  {
    id: 'rem-friend-birthday',
    userId: LOCAL_DEMO_MOMENT_USER_ID,
    occasionType: 'friend-birthday',
    title: "Best Friend's Birthday",
    month: 1,
    day: 25,
    repeatFrequency: 'yearly',
    isYearly: true,
    notificationsEnabled: false,
    categoryId: 'friendship-moments',
    route: 'explore',
    occasionTitle: 'Friendship Moments',
    occasionLabel: 'Friendship Moments',
    recipientName: 'Best Friend',
    isDemoSeed: true,
  },
  {
    id: 'rem-parents-anniversary',
    userId: LOCAL_DEMO_MOMENT_USER_ID,
    occasionType: 'family',
    title: "Parents' Anniversary",
    month: 2,
    day: 5,
    repeatFrequency: 'yearly',
    isYearly: true,
    notificationsEnabled: false,
    categoryId: 'family-milestones',
    route: 'explore',
    occasionTitle: 'Family & Milestones',
    occasionLabel: 'Family & Milestones',
    recipientName: 'Parents',
    isDemoSeed: true,
  },
  {
    id: 'rem-valentines-day',
    userId: LOCAL_DEMO_MOMENT_USER_ID,
    occasionType: 'emotions',
    title: "Valentine's Day",
    month: 2,
    day: 14,
    repeatFrequency: 'yearly',
    isYearly: true,
    notificationsEnabled: false,
    categoryId: 'love-relationships',
    route: 'explore',
    occasionTitle: 'Love & Relationships',
    occasionLabel: 'Love & Relationships',
    isDemoSeed: true,
  },
  {
    id: 'rem-wedding-celebration',
    userId: LOCAL_DEMO_MOMENT_USER_ID,
    occasionType: 'wedding',
    title: 'Wedding Celebration',
    month: 2,
    day: 22,
    repeatFrequency: 'yearly',
    isYearly: true,
    notificationsEnabled: false,
    categoryId: 'weddings-engagements',
    route: 'explore',
    occasionTitle: 'Weddings & Engagements',
    occasionLabel: 'Weddings & Engagements',
    isDemoSeed: true,
  },
  {
    id: 'rem-new-year-celebration',
    userId: LOCAL_DEMO_MOMENT_USER_ID,
    occasionType: 'new-year',
    title: 'New Year Celebration',
    month: 1,
    day: 1,
    repeatFrequency: 'yearly',
    isYearly: true,
    notificationsEnabled: false,
    categoryId: 'festivals-holidays',
    route: 'explore',
    occasionTitle: 'Festivals & Holidays',
    occasionLabel: 'Festivals & Holidays',
    isDemoSeed: true,
  },
] as const;

export function mapExploreCategoryToOccasionType(
  categoryId: ExploreCategoryId,
): ReminderOccasionType {
  switch (categoryId) {
    case 'birthday-celebrations':
      return 'birthday';
    case 'love-relationships':
      return 'anniversary';
    case 'friendship-moments':
      return 'friend-birthday';
    case 'weddings-engagements':
      return 'wedding';
    case 'family-milestones':
      return 'family';
    case 'festivals-holidays':
      return 'festival';
    case 'events-invitations':
      return 'events';
    case 'greetings-appreciation':
      return 'greetings';
    case 'memories-keepsakes':
      return 'memories';
    case 'just-because':
      return 'just-because';
    case 'emotions-feelings':
      return 'emotions';
    case 'achievements-celebrations':
      return 'achievement';
  }
}

export function findExploreCategoryById(
  categoryId: string,
): ExploreCelebrationCard | undefined {
  return ADD_REMINDER_OCCASIONS.find((card) => card.id === categoryId);
}

export function createInitialAddReminderDraft(): AddReminderFormDraft {
  return {
    categoryId: ADD_REMINDER_OCCASIONS[0]?.id ?? 'birthday-celebrations',
    personName: '',
    eventDate: '',
    notificationTime: '',
    repeatFrequency: 'once',
    customIntervalValue: '2',
    customIntervalUnit: 'weeks',
    notificationsEnabled: true,
  };
}

export function parseIsoCalendarDate(
  isoDate: string,
): {year: number; month: number; day: number} | null {
  const trimmed = isoDate.trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) {
    return null;
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 1900 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }
  const check = new Date(year, month - 1, day);
  if (
    check.getFullYear() !== year ||
    check.getMonth() !== month - 1 ||
    check.getDate() !== day
  ) {
    return null;
  }
  return {year, month, day};
}

export function parseTime24Hour(
  timeStr: string,
): {hour: number; minute: number} | null {
  const trimmed = timeStr.trim();
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(trimmed);
  if (!match) {
    return null;
  }
  return {hour: Number(match[1]), minute: Number(match[2])};
}

export function formatTimeDisplayLabel(timeStr: string): string {
  const parsed = parseTime24Hour(timeStr);
  if (!parsed) {
    return '';
  }
  const period = parsed.hour >= 12 ? 'PM' : 'AM';
  const hour12 = parsed.hour % 12 === 0 ? 12 : parsed.hour % 12;
  return `${String(hour12).padStart(2, '0')}:${String(parsed.minute).padStart(2, '0')} ${period}`;
}

export function formatCalendarDateInputDisplay(isoDate: string): string {
  const parsed = parseIsoCalendarDate(isoDate);
  if (!parsed) {
    return '';
  }
  const monthName = SHORT_MONTH_NAMES[parsed.month - 1] ?? 'Jan';
  return `${parsed.day} ${monthName} ${parsed.year}`;
}

export function validateAddReminderInput(
  draft: AddReminderFormDraft,
  referenceDate: Date = new Date(),
): AddReminderValidationResult {
  const errors: AddReminderValidationErrors = {};

  const category = draft.categoryId
    ? findExploreCategoryById(draft.categoryId)
    : undefined;
  if (!category) {
    errors.categoryId = 'Please select an occasion category.';
  }

  const sanitizedPerson = sanitizeNameInput(draft.personName).slice(0, 80);
  if (!sanitizedPerson) {
    errors.personName = "Please enter the person's name.";
  } else if (sanitizedPerson.length > 80) {
    errors.personName = 'Name must be 80 characters or fewer.';
  }

  const parsedDate = parseIsoCalendarDate(draft.eventDate);
  if (!draft.eventDate.trim()) {
    errors.eventDate = 'Please select a date.';
  } else if (!parsedDate) {
    errors.eventDate = 'Please enter a valid calendar date.';
  } else if (draft.repeatFrequency === 'once') {
    const todayStart = new Date(
      referenceDate.getFullYear(),
      referenceDate.getMonth(),
      referenceDate.getDate(),
      0,
      0,
      0,
      0,
    ).getTime();
    const chosenStart = new Date(
      parsedDate.year,
      parsedDate.month - 1,
      parsedDate.day,
      0,
      0,
      0,
      0,
    ).getTime();
    if (chosenStart < todayStart) {
      errors.eventDate =
        'Choose today or an upcoming date for a one-time reminder.';
    }
  }

  const parsedTime = parseTime24Hour(draft.notificationTime);
  if (!draft.notificationTime.trim()) {
    errors.notificationTime = 'Please select a notification time.';
  } else if (!parsedTime) {
    errors.notificationTime = 'Please enter a valid time.';
  }

  let customRecurrence: CustomRecurrenceConfig | undefined;
  if (draft.repeatFrequency === 'custom') {
    const numeric = Number(draft.customIntervalValue.trim());
    if (
      !draft.customIntervalValue.trim() ||
      !Number.isInteger(numeric) ||
      numeric < 1 ||
      numeric > 365
    ) {
      errors.customIntervalValue =
        'Enter a whole repeat interval between 1 and 365.';
    } else {
      customRecurrence = {
        intervalValue: numeric,
        intervalUnit: draft.customIntervalUnit,
      };
    }
  }

  if (Object.keys(errors).length > 0 || !category || !parsedDate || !parsedTime) {
    return {
      isValid: false,
      errors,
    };
  }

  return {
    isValid: true,
    errors: {},
    parsed: {
      category,
      occasionType: mapExploreCategoryToOccasionType(category.id),
      personName: sanitizedPerson,
      eventDate: `${parsedDate.year}-${String(parsedDate.month).padStart(2, '0')}-${String(parsedDate.day).padStart(2, '0')}`,
      year: parsedDate.year,
      month: parsedDate.month,
      day: parsedDate.day,
      notificationTime: draft.notificationTime.trim(),
      repeatFrequency: draft.repeatFrequency,
      customRecurrence,
      notificationsEnabled: draft.notificationsEnabled,
    },
  };
}

function generateReminderId(): string {
  const randomSuffix = Math.random().toString(36).slice(2, 8);
  return `rem-${Date.now().toString(36)}-${randomSuffix}`;
}

export function buildReminderRecord(
  validated: NonNullable<AddReminderValidationResult['parsed']>,
  userId?: string | null,
  now: Date = new Date(),
): UpcomingReminder {
  const nowIso = now.toISOString();
  const effectiveUserId = userId?.trim() || LOCAL_DEMO_MOMENT_USER_ID;
  const route =
    validated.category.id === 'birthday-celebrations'
      ? 'birthday-celebrations'
      : 'explore';

  const record: UpcomingReminder = {
    id: generateReminderId(),
    userId: effectiveUserId,
    categoryId: validated.category.id,
    occasionTitle: validated.category.title,
    occasionType: validated.occasionType,
    personName: validated.personName,
    title: validated.personName,
    eventDate: validated.eventDate,
    month: validated.month,
    day: validated.day,
    year: validated.year,
    notificationTime: validated.notificationTime,
    repeatFrequency: validated.repeatFrequency,
    notificationsEnabled: validated.notificationsEnabled,
    isYearly: validated.repeatFrequency === 'yearly',
    route,
    occasionLabel: validated.category.title,
    recipientName: validated.personName,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  if (validated.repeatFrequency === 'custom' && validated.customRecurrence) {
    record.customRecurrence = validated.customRecurrence;
  }

  return record;
}

function buildClampedLocalDate(year: number, month: number, day: number): Date {
  const safeMonth = Math.min(12, Math.max(1, Math.trunc(month)));
  const daysInMonth = new Date(year, safeMonth, 0).getDate();
  const safeDay = Math.min(daysInMonth, Math.max(1, Math.trunc(day)));
  return new Date(year, safeMonth - 1, safeDay, 0, 0, 0, 0);
}

function addMonthsClamped(
  anchorYear: number,
  anchorMonth: number,
  anchorDay: number,
  deltaMonths: number,
): Date {
  const zeroBased = anchorMonth - 1 + deltaMonths;
  const targetYear = anchorYear + Math.floor(zeroBased / 12);
  const targetMonth = ((zeroBased % 12) + 12) % 12 + 1;
  return buildClampedLocalDate(targetYear, targetMonth, anchorDay);
}

function getEffectiveRepeatFrequency(
  reminder: Pick<
    UpcomingReminder,
    'repeatFrequency' | 'isYearly' | 'customRecurrence'
  >,
): ReminderRepeatFrequency {
  if (reminder.repeatFrequency) {
    return reminder.repeatFrequency;
  }
  return reminder.isYearly === false ? 'once' : 'yearly';
}

/**
 * Calculates the next chronological local occurrence of a reminder relative to
 * `referenceDate`, supporting `once`, `yearly`, `monthly`, and `custom` recurrence.
 */
export function computeNextOccurrenceDate(
  reminder: Pick<
    UpcomingReminder,
    'month' | 'day' | 'year' | 'isYearly' | 'repeatFrequency' | 'customRecurrence'
  >,
  referenceDate: Date = new Date(),
): Date {
  const refStart = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate(),
    0,
    0,
    0,
    0,
  );
  const repeat = getEffectiveRepeatFrequency(reminder);
  const baseYear =
    typeof reminder.year === 'number'
      ? reminder.year
      : refStart.getFullYear();
  const anchor = buildClampedLocalDate(baseYear, reminder.month, reminder.day);

  if (repeat === 'once') {
    return anchor;
  }

  if (repeat === 'yearly') {
    if (typeof reminder.year === 'number' && anchor.getTime() > refStart.getTime()) {
      return anchor;
    }
    const refYear = refStart.getFullYear();
    const candidateThisYear = buildClampedLocalDate(
      refYear,
      reminder.month,
      reminder.day,
    );
    if (candidateThisYear.getTime() < refStart.getTime()) {
      return buildClampedLocalDate(refYear + 1, reminder.month, reminder.day);
    }
    return candidateThisYear;
  }

  if (repeat === 'monthly') {
    if (anchor.getTime() >= refStart.getTime()) {
      return anchor;
    }
    const monthDiff =
      (refStart.getFullYear() - baseYear) * 12 +
      (refStart.getMonth() - (reminder.month - 1));
    let candidate = addMonthsClamped(baseYear, reminder.month, reminder.day, monthDiff);
    if (candidate.getTime() < refStart.getTime()) {
      candidate = addMonthsClamped(
        baseYear,
        reminder.month,
        reminder.day,
        monthDiff + 1,
      );
    }
    return candidate;
  }

  // Custom recurrence interval
  const custom = reminder.customRecurrence;
  if (!custom || custom.intervalValue < 1) {
    return anchor;
  }
  if (anchor.getTime() >= refStart.getTime()) {
    return anchor;
  }

  const interval = Math.max(1, Math.trunc(custom.intervalValue));
  if (custom.intervalUnit === 'days' || custom.intervalUnit === 'weeks') {
    const stepDays = custom.intervalUnit === 'weeks' ? interval * 7 : interval;
    const msPerDay = 24 * 60 * 60 * 1000;
    const anchorUtc = Date.UTC(
      anchor.getFullYear(),
      anchor.getMonth(),
      anchor.getDate(),
    );
    const refUtc = Date.UTC(
      refStart.getFullYear(),
      refStart.getMonth(),
      refStart.getDate(),
    );
    const daysElapsed = Math.max(0, Math.round((refUtc - anchorUtc) / msPerDay));
    const stepsNeeded = Math.ceil(daysElapsed / stepDays);
    const result = new Date(
      anchor.getFullYear(),
      anchor.getMonth(),
      anchor.getDate() + stepsNeeded * stepDays,
      0,
      0,
      0,
      0,
    );
    return result;
  }

  if (custom.intervalUnit === 'months') {
    const monthDiff =
      (refStart.getFullYear() - baseYear) * 12 +
      (refStart.getMonth() - (reminder.month - 1));
    let steps = Math.max(0, Math.floor(monthDiff / interval));
    let candidate = addMonthsClamped(
      baseYear,
      reminder.month,
      reminder.day,
      steps * interval,
    );
    while (candidate.getTime() < refStart.getTime()) {
      steps += 1;
      candidate = addMonthsClamped(
        baseYear,
        reminder.month,
        reminder.day,
        steps * interval,
      );
    }
    return candidate;
  }

  // custom.intervalUnit === 'years'
  const yearDiff = Math.max(0, refStart.getFullYear() - baseYear);
  let yearSteps = Math.floor(yearDiff / interval);
  let candidateYear = buildClampedLocalDate(
    baseYear + yearSteps * interval,
    reminder.month,
    reminder.day,
  );
  while (candidateYear.getTime() < refStart.getTime()) {
    yearSteps += 1;
    candidateYear = buildClampedLocalDate(
      baseYear + yearSteps * interval,
      reminder.month,
      reminder.day,
    );
  }
  return candidateYear;
}

export function formatReminderShortDate(date: Date): string {
  const day = date.getDate();
  const monthLabel = SHORT_MONTH_NAMES[date.getMonth()] ?? 'Jan';
  return `${day} ${monthLabel}`;
}

export function resolveReminderDestination(
  reminder: Pick<
    UpcomingReminder,
    | 'occasionType'
    | 'categoryId'
    | 'route'
    | 'title'
    | 'occasionLabel'
    | 'occasionTitle'
    | 'recipientName'
    | 'personName'
  >,
): ReminderDestination {
  const occasion = (
    reminder.occasionTitle ??
    reminder.occasionLabel ??
    reminder.title
  ).trim();
  const recipientName = reminder.recipientName ?? reminder.personName;
  const isBirthdayGallery =
    reminder.route === 'birthday-celebrations' ||
    reminder.categoryId === 'birthday-celebrations';

  if (isBirthdayGallery) {
    return {
      route: 'birthday-celebrations',
      categoryId: 'birthday-celebrations',
      occasion,
      occasionType: reminder.occasionType,
      recipientName,
    };
  }

  return {
    route: 'explore',
    categoryId: reminder.categoryId,
    occasion,
    occasionType: reminder.occasionType,
    recipientName,
  };
}

export function resolveUpcomingReminders(
  reminders: readonly UpcomingReminder[],
  referenceDate: Date = new Date(),
): ResolvedUpcomingReminder[] {
  const refStartTimestamp = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate(),
    0,
    0,
    0,
    0,
  ).getTime();

  const indexed = reminders
    .map((reminder, originalIndex) => {
      const nextDate = computeNextOccurrenceDate(reminder, referenceDate);
      const nextTimestamp = nextDate.getTime();
      const displayTitle = (reminder.personName ?? reminder.title).trim();
      return {
        originalIndex,
        resolved: {
          ...reminder,
          title: displayTitle,
          nextOccurrenceIso: `${nextDate.getFullYear()}-${String(nextDate.getMonth() + 1).padStart(2, '0')}-${String(nextDate.getDate()).padStart(2, '0')}`,
          nextOccurrenceTimestamp: nextTimestamp,
          dateLabel: formatReminderShortDate(nextDate),
          destination: resolveReminderDestination(reminder),
        } satisfies ResolvedUpcomingReminder,
      };
    })
    .filter(({resolved}) => {
      if (getEffectiveRepeatFrequency(resolved) === 'once') {
        return resolved.nextOccurrenceTimestamp >= refStartTimestamp;
      }
      return true;
    });

  indexed.sort((a, b) => {
    const diff =
      a.resolved.nextOccurrenceTimestamp - b.resolved.nextOccurrenceTimestamp;
    if (diff !== 0) {
      return diff;
    }
    return a.originalIndex - b.originalIndex;
  });

  return indexed.map((entry) => entry.resolved);
}

/**
 * Computes the exact next local notification timestamp (ms since epoch) using
 * the reminder's date, time, and recurrence settings. Returns `null` when
 * notifications are disabled or a one-time reminder's alert time has passed.
 */
export function computeNextNotificationTimestamp(
  reminder: Pick<
    UpcomingReminder,
    | 'month'
    | 'day'
    | 'year'
    | 'isYearly'
    | 'repeatFrequency'
    | 'customRecurrence'
    | 'notificationTime'
    | 'notificationsEnabled'
  >,
  now: Date = new Date(),
): number | null {
  if (!reminder.notificationsEnabled) {
    return null;
  }
  const time = parseTime24Hour(reminder.notificationTime ?? '');
  if (!time) {
    return null;
  }

  const candidateDate = computeNextOccurrenceDate(reminder, now);
  const scheduledAt = new Date(
    candidateDate.getFullYear(),
    candidateDate.getMonth(),
    candidateDate.getDate(),
    time.hour,
    time.minute,
    0,
    0,
  );

  if (scheduledAt.getTime() > now.getTime()) {
    return scheduledAt.getTime();
  }

  if (getEffectiveRepeatFrequency(reminder) === 'once') {
    return null;
  }

  const tomorrow = new Date(
    candidateDate.getFullYear(),
    candidateDate.getMonth(),
    candidateDate.getDate() + 1,
    0,
    0,
    0,
    0,
  );
  const followingDate = computeNextOccurrenceDate(reminder, tomorrow);
  const followingAt = new Date(
    followingDate.getFullYear(),
    followingDate.getMonth(),
    followingDate.getDate(),
    time.hour,
    time.minute,
    0,
    0,
  );
  return followingAt.getTime() > now.getTime() ? followingAt.getTime() : null;
}

function isValidStoredReminder(candidate: unknown): candidate is UpcomingReminder {
  if (!candidate || typeof candidate !== 'object') {
    return false;
  }
  const obj = candidate as Partial<UpcomingReminder>;
  return (
    typeof obj.id === 'string' &&
    obj.id.trim().length > 0 &&
    typeof obj.title === 'string' &&
    obj.title.trim().length > 0 &&
    typeof obj.occasionType === 'string' &&
    typeof obj.month === 'number' &&
    Number.isFinite(obj.month) &&
    obj.month >= 1 &&
    obj.month <= 12 &&
    typeof obj.day === 'number' &&
    Number.isFinite(obj.day) &&
    obj.day >= 1 &&
    obj.day <= 31 &&
    typeof obj.categoryId === 'string' &&
    obj.categoryId.trim().length > 0
  );
}

export function readStoredCustomerReminders(userId?: string | null): UpcomingReminder[] {
  if (typeof window === 'undefined' || !window.localStorage) {
    return [];
  }
  try {
    const raw = window.localStorage.getItem(REMINDERS_STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) {
      return [];
    }
    const effectiveUserId = userId ?? LOCAL_DEMO_MOMENT_USER_ID;
    return parsed.filter((item): item is UpcomingReminder => {
      if (!isValidStoredReminder(item)) {
        return false;
      }
      return item.userId === effectiveUserId;
    });
  } catch {
    return [];
  }
}

export function writeStoredCustomerReminders(
  reminders: readonly UpcomingReminder[],
  userId?: string | null,
): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }
  try {
    const effectiveUserId = userId ?? LOCAL_DEMO_MOMENT_USER_ID;
    const raw = window.localStorage.getItem(REMINDERS_STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    const otherUsersReminders = Array.isArray(parsed)
      ? parsed.filter(
          (item): item is UpcomingReminder =>
            isValidStoredReminder(item) && item.userId !== effectiveUserId,
        )
      : [];
    const scoped = reminders.map((item) => ({
      ...item,
      userId: item.userId ?? effectiveUserId,
    }));
    window.localStorage.setItem(
      REMINDERS_STORAGE_KEY,
      JSON.stringify([...otherUsersReminders, ...scoped]),
    );
  } catch {
    // Ignore storage quota errors cleanly
  }
}

/**
 * Seeds the 7 initial demonstration reminders exactly once into local reminder
 * storage. Never duplicates entries across page reloads, never overwrites
 * customer-created reminders, and respects user deletions/replacements.
 */
export function seedDemoRemindersOnce(): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }
  try {
    if (window.localStorage.getItem(REMINDER_DEMO_SEED_MARKER_KEY) === 'seeded') {
      return;
    }
    const existingLocal = readStoredCustomerReminders(LOCAL_DEMO_MOMENT_USER_ID);
    const merged = mergeUpcomingReminders(DEFAULT_UPCOMING_REMINDERS, existingLocal);
    writeStoredCustomerReminders(merged, LOCAL_DEMO_MOMENT_USER_ID);
    window.localStorage.setItem(REMINDER_DEMO_SEED_MARKER_KEY, 'seeded');
  } catch {
    // Ignore storage access/quota issues gracefully
  }
}

export function mergeUpcomingReminders(
  baseReminders: readonly UpcomingReminder[],
  customerReminders: readonly UpcomingReminder[],
): UpcomingReminder[] {
  const byId = new Map<string, UpcomingReminder>();
  for (const item of baseReminders) {
    byId.set(item.id, item);
  }
  for (const custom of customerReminders) {
    byId.set(custom.id, custom);
  }
  return Array.from(byId.values());
}

export const defaultReminderAdapter: ReminderBackendAdapter = {
  isConfigured: () => false,
  fetchReminders: async (userId?: string | null) => {
    seedDemoRemindersOnce();
    return readStoredCustomerReminders(userId);
  },
  saveReminder: async (reminder: UpcomingReminder) => {
    seedDemoRemindersOnce();
    const effectiveUserId = reminder.userId ?? LOCAL_DEMO_MOMENT_USER_ID;
    const existing = readStoredCustomerReminders(effectiveUserId);
    const next = mergeUpcomingReminders(existing, [
      {...reminder, userId: effectiveUserId, isDemoSeed: false},
    ]);
    writeStoredCustomerReminders(next, effectiveUserId);
    return {...reminder, userId: effectiveUserId, isDemoSeed: false};
  },
  deleteReminder: async (reminderId: string, userId?: string | null) => {
    const effectiveUserId = userId ?? LOCAL_DEMO_MOMENT_USER_ID;
    const remainingUser = readStoredCustomerReminders(effectiveUserId).filter(
      (item) => item.id !== reminderId,
    );
    writeStoredCustomerReminders(remainingUser, effectiveUserId);
    if (effectiveUserId !== LOCAL_DEMO_MOMENT_USER_ID) {
      const remainingDemo = readStoredCustomerReminders(
        LOCAL_DEMO_MOMENT_USER_ID,
      ).filter((item) => item.id !== reminderId);
      writeStoredCustomerReminders(remainingDemo, LOCAL_DEMO_MOMENT_USER_ID);
    }
  },
};

export async function loadUpcomingReminders(
  userId?: string | null,
  adapter: ReminderBackendAdapter = defaultReminderAdapter,
  referenceDate: Date = new Date(),
): Promise<ResolvedUpcomingReminder[]> {
  const raw = await adapter.fetchReminders(userId);
  return resolveUpcomingReminders(raw, referenceDate);
}
