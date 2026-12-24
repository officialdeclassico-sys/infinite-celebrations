import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
} from 'firebase/firestore';
import type {ExploreCategoryId} from '../utils/explore';
import {LOCAL_DEMO_MOMENT_USER_ID} from '../utils/moments';
import {
  defaultReminderAdapter,
  findExploreCategoryById,
  mapExploreCategoryToOccasionType,
  mergeUpcomingReminders,
  parseIsoCalendarDate,
  readStoredCustomerReminders,
  seedDemoRemindersOnce,
  writeStoredCustomerReminders,
  type CustomRecurrenceConfig,
  type CustomRecurrenceUnit,
  type ReminderBackendAdapter,
  type ReminderRepeatFrequency,
  type UpcomingReminder,
} from '../utils/reminders';
import {
  auth,
  db,
  handleFirestoreError,
  isFirebaseConfigured,
  OperationType,
} from './firebase';

function coerceIsoTimestamp(value: unknown, fallback: string): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string' && value.trim()) {
    return value;
  }
  return fallback;
}

function fromFirestoreReminder(
  docId: string,
  raw: Record<string, unknown>,
): UpcomingReminder | null {
  const categoryId = String(raw.categoryId ?? '') as ExploreCategoryId;
  const category = findExploreCategoryById(categoryId);
  if (!category) {
    return null;
  }

  const eventDate = String(raw.eventDate ?? '');
  const parsedDate = parseIsoCalendarDate(eventDate);
  if (!parsedDate) {
    return null;
  }

  const personName = String(raw.personName ?? '').trim();
  if (!personName) {
    return null;
  }

  const repeatRaw = String(raw.repeatFrequency ?? 'once');
  const repeatFrequency: ReminderRepeatFrequency =
    repeatRaw === 'yearly' ||
    repeatRaw === 'monthly' ||
    repeatRaw === 'custom'
      ? repeatRaw
      : 'once';

  let customRecurrence: CustomRecurrenceConfig | undefined;
  if (
    repeatFrequency === 'custom' &&
    raw.customRecurrence &&
    typeof raw.customRecurrence === 'object'
  ) {
    const customObj = raw.customRecurrence as Record<string, unknown>;
    const val = Number(customObj.intervalValue);
    const unitRaw = String(customObj.intervalUnit ?? 'weeks');
    const unit: CustomRecurrenceUnit =
      unitRaw === 'days' ||
      unitRaw === 'weeks' ||
      unitRaw === 'months' ||
      unitRaw === 'years'
        ? unitRaw
        : 'weeks';
    if (Number.isInteger(val) && val >= 1 && val <= 365) {
      customRecurrence = {intervalValue: val, intervalUnit: unit};
    }
  }

  const occasionTitle =
    typeof raw.occasionTitle === 'string' && raw.occasionTitle.trim()
      ? raw.occasionTitle.trim()
      : category.title;
  const occasionType = mapExploreCategoryToOccasionType(category.id);
  const nowIso = new Date().toISOString();

  return {
    id: String(raw.id ?? docId),
    userId: typeof raw.userId === 'string' ? raw.userId : undefined,
    categoryId: category.id,
    occasionTitle,
    occasionType,
    personName,
    title: personName,
    eventDate,
    year: parsedDate.year,
    month: parsedDate.month,
    day: parsedDate.day,
    notificationTime:
      typeof raw.notificationTime === 'string' ? raw.notificationTime : '09:00',
    repeatFrequency,
    ...(customRecurrence ? {customRecurrence} : {}),
    notificationsEnabled: Boolean(raw.notificationsEnabled),
    isYearly: repeatFrequency === 'yearly',
    route:
      category.id === 'birthday-celebrations'
        ? 'birthday-celebrations'
        : 'explore',
    occasionLabel: occasionTitle,
    recipientName: personName,
    createdAt: coerceIsoTimestamp(raw.createdAt, nowIso),
    updatedAt: coerceIsoTimestamp(raw.updatedAt, nowIso),
  };
}

export const firestoreReminderAdapter: ReminderBackendAdapter = {
  isConfigured: () => Boolean(isFirebaseConfigured && auth.currentUser?.uid),
  fetchReminders: async (userId?: string | null) => {
    const activeUid =
      isFirebaseConfigured && auth.currentUser?.uid
        ? auth.currentUser.uid
        : userId ?? null;

    if (!isFirebaseConfigured || !auth.currentUser?.uid || !activeUid) {
      return defaultReminderAdapter.fetchReminders(userId);
    }

    seedDemoRemindersOnce();
    const demoReminders = readStoredCustomerReminders(
      LOCAL_DEMO_MOMENT_USER_ID,
    ).filter((item) => item.isDemoSeed);

    const path = 'reminders';
    try {
      const q = query(
        collection(db, path),
        where('userId', '==', activeUid),
        limit(100),
      );
      const snapshot = await getDocs(q);
      const remoteReminders = snapshot.docs
        .map((d) =>
          fromFirestoreReminder(d.id, d.data() as Record<string, unknown>),
        )
        .filter((item): item is UpcomingReminder => item !== null)
        .map((item) => ({...item, isDemoSeed: false}));

      const localCached = readStoredCustomerReminders(activeUid).filter(
        (item) => !item.isDemoSeed,
      );
      const mergedCustomer = mergeUpcomingReminders(localCached, remoteReminders);
      writeStoredCustomerReminders(mergedCustomer, activeUid);
      return mergeUpcomingReminders(demoReminders, mergedCustomer);
    } catch (error) {
      // Preserve offline/transient resilience by returning cached reminders + demo seeds
      const localCached = readStoredCustomerReminders(activeUid).filter(
        (item) => !item.isDemoSeed,
      );
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        return mergeUpcomingReminders(demoReminders, localCached);
      }
      if (
        error instanceof Error &&
        error.message.toLowerCase().includes('offline')
      ) {
        return mergeUpcomingReminders(demoReminders, localCached);
      }
      handleFirestoreError(error, OperationType.LIST, path);
    }
  },
  saveReminder: async (reminder: UpcomingReminder) => {
    const currentUser = isFirebaseConfigured ? auth.currentUser : null;
    if (!currentUser?.uid) {
      if (!defaultReminderAdapter.saveReminder) {
        return reminder;
      }
      return defaultReminderAdapter.saveReminder(reminder);
    }

    const uid = currentUser.uid;
    const path = `reminders/${reminder.id}`;
    const eventDate =
      reminder.eventDate ??
      `${reminder.year ?? new Date().getFullYear()}-${String(reminder.month).padStart(2, '0')}-${String(reminder.day).padStart(2, '0')}`;
    const personName = (reminder.personName ?? reminder.title)
      .trim()
      .slice(0, 80);
    const occasionTitle = (
      reminder.occasionTitle ??
      reminder.occasionLabel ??
      'Birthday Celebrations'
    )
      .trim()
      .slice(0, 80);
    const repeatFrequency: ReminderRepeatFrequency =
      reminder.repeatFrequency ?? 'once';

    const payload: Record<string, unknown> = {
      id: reminder.id,
      userId: uid,
      categoryId: reminder.categoryId,
      occasionTitle,
      occasionType: reminder.occasionType,
      personName,
      eventDate,
      notificationTime: reminder.notificationTime ?? '09:00',
      repeatFrequency,
      notificationsEnabled: Boolean(reminder.notificationsEnabled),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    if (repeatFrequency === 'custom' && reminder.customRecurrence) {
      payload.customRecurrence = {
        intervalValue: Math.trunc(reminder.customRecurrence.intervalValue),
        intervalUnit: reminder.customRecurrence.intervalUnit,
      };
    }

    const normalizedLocal: UpcomingReminder = {
      ...reminder,
      userId: uid,
      personName,
      title: personName,
      occasionTitle,
      eventDate,
      repeatFrequency,
      updatedAt: new Date().toISOString(),
    };

    try {
      await setDoc(doc(db, 'reminders', reminder.id), payload);
      const cached = readStoredCustomerReminders(uid);
      writeStoredCustomerReminders(
        mergeUpcomingReminders(cached, [normalizedLocal]),
        uid,
      );
      return normalizedLocal;
    } catch (error) {
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        const cached = readStoredCustomerReminders(uid);
        writeStoredCustomerReminders(
          mergeUpcomingReminders(cached, [normalizedLocal]),
          uid,
        );
        return normalizedLocal;
      }
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },
  deleteReminder: async (reminderId: string, userId?: string | null) => {
    const activeUid =
      isFirebaseConfigured && auth.currentUser?.uid
        ? auth.currentUser.uid
        : userId ?? null;

    const isDemoRecord = readStoredCustomerReminders(
      LOCAL_DEMO_MOMENT_USER_ID,
    ).some((item) => item.id === reminderId && item.isDemoSeed);

    if (isFirebaseConfigured && auth.currentUser?.uid && !isDemoRecord) {
      const path = `reminders/${reminderId}`;
      try {
        await deleteDoc(doc(db, 'reminders', reminderId));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    }

    if (defaultReminderAdapter.deleteReminder) {
      await defaultReminderAdapter.deleteReminder(reminderId, activeUid);
    } else {
      const remaining = readStoredCustomerReminders(activeUid).filter(
        (item) => item.id !== reminderId,
      );
      writeStoredCustomerReminders(remaining, activeUid);
    }
  },
};
