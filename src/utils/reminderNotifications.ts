import {
  computeNextNotificationTimestamp,
  type ResolvedUpcomingReminder,
} from './reminders';

export type BrowserNotificationPermissionState =
  | NotificationPermission
  | 'unsupported';

export interface NotificationCapabilityStatus {
  supported: boolean;
  permission: BrowserNotificationPermissionState;
}

export interface NotificationScheduleSummary {
  scheduledCount: number;
  permission: BrowserNotificationPermissionState;
  supported: boolean;
}

const MAX_SAFE_TIMEOUT_MS = 2_000_000_000;
const activeTimers = new Map<string, number>();

export function getNotificationCapability(): NotificationCapabilityStatus {
  if (typeof window === 'undefined' || typeof Notification === 'undefined') {
    return {
      supported: false,
      permission: 'unsupported',
    };
  }
  return {
    supported: true,
    permission: Notification.permission,
  };
}

export async function requestReminderNotificationPermission(): Promise<BrowserNotificationPermissionState> {
  const cap = getNotificationCapability();
  if (!cap.supported) {
    return 'unsupported';
  }
  if (cap.permission === 'granted' || cap.permission === 'denied') {
    return cap.permission;
  }
  try {
    const result = await Notification.requestPermission();
    return result;
  } catch {
    return Notification.permission;
  }
}

async function dispatchReminderNotification(
  reminder: ResolvedUpcomingReminder,
): Promise<void> {
  const cap = getNotificationCapability();
  if (!cap.supported || cap.permission !== 'granted') {
    return;
  }

  const occasionLabel =
    reminder.occasionTitle ?? reminder.occasionLabel ?? 'Special Occasion';
  const title = `Reminder: ${reminder.title}`;
  const options: NotificationOptions = {
    body: `${occasionLabel} — ${reminder.dateLabel}`,
    icon: '/pwa-192x192.png',
    badge: '/pwa-192x192.png',
    tag: `ic-reminder-${reminder.id}`,
  };

  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg && typeof reg.showNotification === 'function') {
        await reg.showNotification(title, options);
        return;
      }
    }
    new Notification(title, options);
  } catch {
    // Ignore browser-blocked background dispatch errors
  }
}

export function clearReminderNotificationTimers(): void {
  if (typeof window === 'undefined') {
    activeTimers.clear();
    return;
  }
  for (const timerId of activeTimers.values()) {
    window.clearTimeout(timerId);
  }
  activeTimers.clear();
}

function scheduleSingleReminderTimer(
  reminder: ResolvedUpcomingReminder,
  targetTimestamp: number,
): void {
  if (typeof window === 'undefined') {
    return;
  }
  const existingTimer = activeTimers.get(reminder.id);
  if (existingTimer !== undefined) {
    window.clearTimeout(existingTimer);
    activeTimers.delete(reminder.id);
  }

  const delayMs = targetTimestamp - Date.now();
  if (delayMs <= 0) {
    return;
  }

  if (delayMs > MAX_SAFE_TIMEOUT_MS) {
    const wakeUpTimer = window.setTimeout(() => {
      activeTimers.delete(reminder.id);
      scheduleSingleReminderTimer(reminder, targetTimestamp);
    }, MAX_SAFE_TIMEOUT_MS);
    activeTimers.set(reminder.id, wakeUpTimer);
    return;
  }

  const timerId = window.setTimeout(() => {
    activeTimers.delete(reminder.id);
    void dispatchReminderNotification(reminder);
  }, delayMs);
  activeTimers.set(reminder.id, timerId);
}

/**
 * Schedules browser notifications strictly for reminders whose
 * `notificationsEnabled` flag is true AND when browser notification permission
 * has actually been granted.
 */
export function syncReminderNotificationTimers(
  reminders: readonly ResolvedUpcomingReminder[],
  now: Date = new Date(),
): NotificationScheduleSummary {
  clearReminderNotificationTimers();

  const capability = getNotificationCapability();
  if (!capability.supported || capability.permission !== 'granted') {
    return {
      scheduledCount: 0,
      permission: capability.permission,
      supported: capability.supported,
    };
  }

  let scheduledCount = 0;
  for (const reminder of reminders) {
    const nextTimestamp = computeNextNotificationTimestamp(reminder, now);
    if (nextTimestamp !== null && nextTimestamp > now.getTime()) {
      scheduleSingleReminderTimer(reminder, nextTimestamp);
      scheduledCount += 1;
    }
  }

  return {
    scheduledCount,
    permission: capability.permission,
    supported: capability.supported,
  };
}
