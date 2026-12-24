import React, {useCallback, useEffect, useId, useRef, useState} from 'react';
import {
  AlertCircle,
  Bell,
  Calendar,
  Check,
  ChevronDown,
  Clock,
  Heart,
  Plus,
  RefreshCw,
  User,
} from 'lucide-react';
import type {ExploreCardId} from '../utils/explore';
import {
  ADD_REMINDER_HEADER,
  ADD_REMINDER_OCCASIONS,
  buildReminderRecord,
  createInitialAddReminderDraft,
  CUSTOM_RECURRENCE_UNIT_OPTIONS,
  formatCalendarDateInputDisplay,
  formatTimeDisplayLabel,
  REPEAT_FREQUENCY_OPTIONS,
  validateAddReminderInput,
  type AddReminderFormDraft,
  type AddReminderValidationErrors,
  type CustomRecurrenceUnit,
  type ReminderBackendAdapter,
  type UpcomingReminder,
} from '../utils/reminders';
import {
  getNotificationCapability,
  requestReminderNotificationPermission,
  type BrowserNotificationPermissionState,
} from '../utils/reminderNotifications';
import {attachHorizontalEdgeFade} from '../utils/scrollEdgeFade';
import {
  AddReminderHeaderIllustration,
  ExploreAchievementMedalIllustration,
  ExploreCakeIllustration,
  ExploreDiyaFestivalIllustration,
  ExploreEmotionsHeartIllustration,
  ExploreEventsCalendarIllustration,
  ExploreFamilyHomeIllustration,
  ExploreFriendshipHighFiveIllustration,
  ExploreGiftBoxIllustration,
  ExploreGreetingsEnvelopeIllustration,
  ExploreHeartsIllustration,
  ExploreMemoriesPhotoIllustration,
  ExploreWeddingRingsIllustration,
  MyMomentsSubtitleHeartIcon,
} from './CelebrationIllustrations';
import {NeumorphicPressable} from './NeumorphicPressable';
import {PageHeader} from './PageHeader';

interface AddReminderPageProps {
  onBack: () => void;
  onReminderSaved: (reminder: UpcomingReminder) => void;
  userId?: string | null;
  backendAdapter: ReminderBackendAdapter;
}

function renderOccasionOptionIllustration(categoryId: ExploreCardId) {
  const cls = 'h-10 w-11 shrink-0 sm:h-11 sm:w-12';
  switch (categoryId) {
    case 'birthday-celebrations':
      return <ExploreCakeIllustration className={cls} />;
    case 'love-relationships':
      return <ExploreHeartsIllustration className={cls} />;
    case 'friendship-moments':
      return <ExploreFriendshipHighFiveIllustration className={cls} />;
    case 'weddings-engagements':
      return <ExploreWeddingRingsIllustration className={cls} />;
    case 'family-milestones':
      return <ExploreFamilyHomeIllustration className={cls} />;
    case 'festivals-holidays':
      return <ExploreDiyaFestivalIllustration className={cls} />;
    case 'events-invitations':
      return <ExploreEventsCalendarIllustration className={cls} />;
    case 'greetings-appreciation':
      return <ExploreGreetingsEnvelopeIllustration className={cls} />;
    case 'memories-keepsakes':
      return <ExploreMemoriesPhotoIllustration className={cls} />;
    case 'just-because':
      return <ExploreGiftBoxIllustration className={cls} />;
    case 'emotions-feelings':
      return <ExploreEmotionsHeartIllustration className={cls} />;
    case 'achievements-celebrations':
      return <ExploreAchievementMedalIllustration className={cls} />;
  }
}

export const AddReminderPage: React.FC<AddReminderPageProps> = ({
  onBack,
  onReminderSaved,
  userId = null,
  backendAdapter,
}) => {
  const [draft, setDraft] = useState<AddReminderFormDraft>(() =>
    createInitialAddReminderDraft(),
  );
  const [errors, setErrors] = useState<AddReminderValidationErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notificationPermission, setNotificationPermission] =
    useState<BrowserNotificationPermissionState>(
      () => getNotificationCapability().permission,
    );
  const [notificationNotice, setNotificationNotice] = useState<string | null>(null);
  const [isDraggingOccasions, setIsDraggingOccasions] = useState(false);

  const submittingLockRef = useRef(false);
  const occasionScrollRef = useRef<HTMLDivElement | null>(null);
  const personInputRef = useRef<HTMLInputElement | null>(null);
  const dateInputRef = useRef<HTMLInputElement | null>(null);
  const timeInputRef = useRef<HTMLInputElement | null>(null);
  const customIntervalInputRef = useRef<HTMLInputElement | null>(null);
  const dragStateRef = useRef<{
    active: boolean;
    startX: number;
    startScrollLeft: number;
    didDrag: boolean;
  }>({
    active: false,
    startX: 0,
    startScrollLeft: 0,
    didDrag: false,
  });

  const nameErrorId = useId();
  const dateErrorId = useId();
  const timeErrorId = useId();
  const customErrorId = useId();

  // Track horizontal overflow edges on occasion strip for smooth left/right gradient fading
  useEffect(() => attachHorizontalEdgeFade(occasionScrollRef.current), []);

  // Horizontal mouse-wheel & click-drag scrolling for the Explore occasion options
  useEffect(() => {
    const container = occasionScrollRef.current;
    if (!container) return;

    const handleNativeWheel = (e: WheelEvent) => {
      const maxScrollLeft = container.scrollWidth - container.clientWidth;
      if (maxScrollLeft <= 0) return;

      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        return;
      }

      if (e.deltaY !== 0) {
        const nextScrollLeft = Math.max(
          0,
          Math.min(maxScrollLeft, container.scrollLeft + e.deltaY),
        );
        if (e.shiftKey || nextScrollLeft !== container.scrollLeft) {
          e.preventDefault();
          container.scrollLeft = nextScrollLeft;
        }
      }
    };

    container.addEventListener('wheel', handleNativeWheel, {passive: false});
    return () => container.removeEventListener('wheel', handleNativeWheel);
  }, []);

  const handleOccasionPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      const container = occasionScrollRef.current;
      if (!container) return;

      dragStateRef.current = {
        active: true,
        startX: e.clientX,
        startScrollLeft: container.scrollLeft,
        didDrag: false,
      };
    },
    [],
  );

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      if (!dragStateRef.current.active) return;
      const container = occasionScrollRef.current;
      if (!container) return;

      const deltaX = e.clientX - dragStateRef.current.startX;
      if (Math.abs(deltaX) > 5) {
        if (!dragStateRef.current.didDrag) {
          dragStateRef.current.didDrag = true;
          setIsDraggingOccasions(true);
        }
        container.scrollLeft = dragStateRef.current.startScrollLeft - deltaX;
      }
    };

    const handlePointerUp = () => {
      if (!dragStateRef.current.active) return;
      dragStateRef.current.active = false;
      setIsDraggingOccasions(false);
      window.setTimeout(() => {
        dragStateRef.current.didDrag = false;
      }, 0);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, []);

  const handleOccasionClickCapture = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (dragStateRef.current.didDrag) {
        e.preventDefault();
        e.stopPropagation();
        dragStateRef.current.didDrag = false;
      }
    },
    [],
  );

  const handleOccasionKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const container = occasionScrollRef.current;
      if (!container) return;
      const buttons = Array.from(
        container.querySelectorAll<HTMLButtonElement>('[role="radio"]'),
      );
      const idx = buttons.indexOf(document.activeElement as HTMLButtonElement);
      if (idx === -1) return;

      e.preventDefault();
      const nextIdx =
        e.key === 'ArrowRight'
          ? Math.min(buttons.length - 1, idx + 1)
          : Math.max(0, idx - 1);
      const targetBtn = buttons[nextIdx];
      targetBtn?.focus();
      targetBtn?.scrollIntoView({block: 'nearest', inline: 'nearest'});
    },
    [],
  );

  const handleToggleNotifications = async () => {
    const nextEnabled = !draft.notificationsEnabled;
    setDraft((prev) => ({...prev, notificationsEnabled: nextEnabled}));

    if (!nextEnabled) {
      setNotificationNotice(
        'Notifications are off for this reminder. It will still appear in Coming Up.',
      );
      return;
    }

    const cap = getNotificationCapability();
    if (!cap.supported) {
      setNotificationPermission('unsupported');
      setNotificationNotice(
        'Browser notifications are unavailable on this device. Your reminder will still appear in Coming Up.',
      );
      return;
    }

    let permission = cap.permission;
    if (permission === 'default') {
      permission = await requestReminderNotificationPermission();
    }
    setNotificationPermission(permission);

    if (permission === 'granted') {
      setNotificationNotice(
        'Notifications enabled — we will alert you at your selected date and time.',
      );
    } else if (permission === 'denied') {
      setNotificationNotice(
        'Notification permission is blocked in your browser. Your reminder will still save cleanly without alerts.',
      );
    } else {
      setNotificationNotice(
        'Allow browser notifications when prompted to receive reminder alerts.',
      );
    }
  };

  const openNativePicker = (input: HTMLInputElement | null) => {
    if (!input) return;
    input.focus();
    const pickerCapable = input as HTMLInputElement & {showPicker?: () => void};
    if (typeof pickerCapable.showPicker === 'function') {
      try {
        pickerCapable.showPicker();
      } catch {
        // Browsers ignore showPicker outside direct gesture in some contexts
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingLockRef.current || isSubmitting) {
      return;
    }

    setSubmitError(null);
    const validation = validateAddReminderInput(draft);
    if (!validation.isValid || !validation.parsed) {
      setErrors(validation.errors);
      if (validation.errors.personName) {
        personInputRef.current?.focus();
      } else if (validation.errors.eventDate) {
        dateInputRef.current?.focus();
      } else if (validation.errors.notificationTime) {
        timeInputRef.current?.focus();
      } else if (validation.errors.customIntervalValue) {
        customIntervalInputRef.current?.focus();
      }
      return;
    }

    submittingLockRef.current = true;
    setIsSubmitting(true);
    setErrors({});

    try {
      let effectiveNotificationsEnabled = validation.parsed.notificationsEnabled;
      if (effectiveNotificationsEnabled) {
        const cap = getNotificationCapability();
        if (!cap.supported) {
          setNotificationPermission('unsupported');
          effectiveNotificationsEnabled = false;
        } else {
          let perm = cap.permission;
          if (perm === 'default') {
            perm = await requestReminderNotificationPermission();
          }
          setNotificationPermission(perm);
          if (perm !== 'granted') {
            effectiveNotificationsEnabled = false;
          }
        }
      }

      const record = buildReminderRecord(
        {
          ...validation.parsed,
          notificationsEnabled: effectiveNotificationsEnabled,
        },
        userId,
      );

      const saved = backendAdapter.saveReminder
        ? await backendAdapter.saveReminder(record)
        : record;

      onReminderSaved(saved);
    } catch {
      setSubmitError(
        'Could not save your reminder right now. Please check your connection and try again.',
      );
      setIsSubmitting(false);
      submittingLockRef.current = false;
    }
  };

  const formattedDateText = formatCalendarDateInputDisplay(draft.eventDate);
  const formattedTimeText = formatTimeDisplayLabel(draft.notificationTime);

  return (
    <div
      data-screen="add-reminder"
      className="min-h-[100dvh] w-full pb-[calc(94px+env(safe-area-inset-bottom))]"
    >
      <div className="mx-auto w-full max-w-5xl px-4 pt-4 sm:px-8 sm:pt-7">
        {/* Global Page Header with star-calendar + bell illustration */}
        <PageHeader
          title={ADD_REMINDER_HEADER.title}
          subtitle={
            <span>
              {ADD_REMINDER_HEADER.subtitle}{' '}
              <MyMomentsSubtitleHeartIcon className="inline-block h-[15px] w-[15px] align-[-2px] sm:h-[17px] sm:w-[17px]" />
            </span>
          }
          onBack={onBack}
          backAriaLabel="Back to home"
          illustration={
            <AddReminderHeaderIllustration className="h-[74px] w-[100px] min-[390px]:h-[84px] min-[390px]:w-[114px] sm:h-[112px] sm:w-[154px]" />
          }
        />

        <form onSubmit={handleSubmit} noValidate className="space-y-4 sm:space-y-5">
          {/* 1. Occasion Card (All 12 Explore categories horizontally scrollable) */}
          <section
            aria-labelledby="add-reminder-occasion-heading"
            className="neu-surface rounded-[24px] px-4 py-4 sm:rounded-[28px] sm:px-6 sm:py-5"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Heart
                  className="h-[18px] w-[18px] shrink-0 text-[#188CF2]"
                  fill="#188CF2"
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
                <h2
                  id="add-reminder-occasion-heading"
                  className="text-[15.5px] font-extrabold tracking-[-0.015em] text-[#102342] sm:text-[17px]"
                >
                  Occasion
                </h2>
              </div>
              <span className="text-[11.5px] font-semibold text-[#5C7394] sm:text-[12.5px]">
                Swipe for more
              </span>
            </div>

            <div
              ref={occasionScrollRef}
              role="radiogroup"
              aria-labelledby="add-reminder-occasion-heading"
              data-testid="add-reminder-occasions-scroller"
              onPointerDown={handleOccasionPointerDown}
              onClickCapture={handleOccasionClickCapture}
              onKeyDown={handleOccasionKeyDown}
              style={{touchAction: 'pan-x pan-y'}}
              className={`category-scroll-container -mx-2 mt-3 items-stretch px-2 py-2 ${
                isDraggingOccasions ? 'cursor-grabbing select-none' : 'cursor-grab'
              }`}
            >
              {ADD_REMINDER_OCCASIONS.map((category) => {
                const isSelected = draft.categoryId === category.id;
                return (
                  <button
                    key={category.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    data-category-id={category.id}
                    onClick={() => {
                      setDraft((prev) => ({...prev, categoryId: category.id}));
                      if (errors.categoryId) {
                        setErrors((prev) => ({...prev, categoryId: undefined}));
                      }
                    }}
                    className={`relative flex min-h-[88px] w-[104px] shrink-0 cursor-pointer flex-col items-center justify-between rounded-[16px] px-2 py-2.5 text-center transition-all duration-150 focus-visible:outline-2 focus-visible:outline-[#128DF0] sm:min-h-[98px] sm:w-[118px] sm:rounded-[18px] sm:px-2.5 sm:py-3 ${
                      isSelected
                        ? 'border-[1.8px] border-[#188CF2] bg-gradient-to-b from-[#EAF4FF] to-[#DFF0FF] shadow-[0_6px_16px_rgba(18,141,240,0.2)]'
                        : 'border border-[#E3EFFC] bg-gradient-to-b from-[#FFFFFF] to-[#F3F8FE] shadow-[-3px_-3px_8px_rgba(255,255,255,0.9),4px_4px_12px_rgba(170,196,228,0.34)] hover:border-[#BDDCFB]'
                    }`}
                  >
                    {isSelected && (
                      <span
                        aria-hidden="true"
                        className="absolute right-1.5 top-1.5 flex h-[18px] w-[18px] items-center justify-center rounded-full bg-[#188CF2] text-white shadow-sm"
                      >
                        <Check className="h-3 w-3" strokeWidth={3} />
                      </span>
                    )}

                    <div className="flex flex-1 items-center justify-center">
                      {renderOccasionOptionIllustration(category.id)}
                    </div>

                    <span
                      className={`mt-1 line-clamp-2 text-[11px] font-bold leading-[1.18] tracking-[-0.01em] sm:text-[12px] ${
                        isSelected ? 'text-[#0E69C7]' : 'text-[#102342]'
                      }`}
                    >
                      {category.title}
                    </span>
                  </button>
                );
              })}
            </div>

            {errors.categoryId && (
              <p
                role="alert"
                className="mt-1.5 text-[12.5px] font-semibold text-[#C93647]"
              >
                {errors.categoryId}
              </p>
            )}
          </section>

          {/* 2. Person's Name, Date & Time Card (No Reminder Note section) */}
          <section
            aria-label="Reminder details"
            className="neu-surface space-y-4 rounded-[24px] px-4 py-4.5 sm:space-y-5 sm:rounded-[28px] sm:px-6 sm:py-5.5"
          >
            {/* Person's Name */}
            <div>
              <label
                htmlFor="reminder-person-name"
                className="mb-2 flex items-center gap-2 text-[15px] font-extrabold tracking-[-0.015em] text-[#102342] sm:text-[16.5px]"
              >
                <User
                  className="h-[18px] w-[18px] shrink-0 text-[#188CF2]"
                  fill="#188CF2"
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
                <span>
                  Person&apos;s Name <span className="text-[#E1495B]">*</span>
                </span>
              </label>

              <div
                className={`neu-input-shell flex min-h-[48px] items-center gap-2.5 rounded-[15px] border px-3.5 sm:min-h-[52px] sm:px-4 ${
                  errors.personName ? 'border-[#E1495B]' : 'border-[#DDEBFB]'
                }`}
              >
                <User
                  className="h-[18px] w-[18px] shrink-0 text-[#5B7394]"
                  strokeWidth={1.9}
                  aria-hidden="true"
                />
                <input
                  ref={personInputRef}
                  id="reminder-person-name"
                  type="text"
                  value={draft.personName}
                  onChange={(e) => {
                    const value = e.target.value;
                    setDraft((prev) => ({...prev, personName: value}));
                    if (errors.personName) {
                      setErrors((prev) => ({...prev, personName: undefined}));
                    }
                  }}
                  placeholder="Enter name (e.g., Mom, Alex)"
                  maxLength={80}
                  autoComplete="off"
                  aria-invalid={Boolean(errors.personName)}
                  aria-describedby={errors.personName ? nameErrorId : undefined}
                  className="w-full bg-transparent py-2.5 text-[14px] font-medium text-[#102342] placeholder:font-medium placeholder:text-[#687F9E] focus:outline-none sm:text-[15px]"
                />
              </div>

              {errors.personName && (
                <p
                  id={nameErrorId}
                  role="alert"
                  className="mt-1.5 text-[12.5px] font-semibold text-[#C93647]"
                >
                  {errors.personName}
                </p>
              )}
            </div>

            {/* Date & Time Row */}
            <div className="grid grid-cols-1 gap-3.5 min-[360px]:grid-cols-2 sm:gap-4">
              {/* Date */}
              <div>
                <label
                  htmlFor="reminder-event-date"
                  className="mb-2 flex items-center gap-2 text-[14.5px] font-extrabold tracking-[-0.015em] text-[#102342] sm:text-[16px]"
                >
                  <Calendar
                    className="h-[17px] w-[17px] shrink-0 text-[#188CF2]"
                    strokeWidth={2.2}
                    aria-hidden="true"
                  />
                  <span>
                    Date <span className="text-[#E1495B]">*</span>
                  </span>
                </label>

                <div
                  onClick={() => openNativePicker(dateInputRef.current)}
                  className={`neu-input-shell relative flex min-h-[48px] cursor-pointer items-center justify-between gap-2 rounded-[15px] border px-3 sm:min-h-[52px] sm:px-3.5 ${
                    errors.eventDate ? 'border-[#E1495B]' : 'border-[#DDEBFB]'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <Calendar
                      className="h-[17px] w-[17px] shrink-0 text-[#5B7394]"
                      strokeWidth={1.9}
                      aria-hidden="true"
                    />
                    <span
                      className={`truncate text-[13.5px] font-medium tabular-nums sm:text-[14.5px] ${
                        formattedDateText ? 'text-[#102342]' : 'text-[#687F9E]'
                      }`}
                    >
                      {formattedDateText || 'Select date'}
                    </span>
                  </span>
                  <ChevronDown
                    className="h-4 w-4 shrink-0 text-[#128DF0]"
                    strokeWidth={2.2}
                    aria-hidden="true"
                  />

                  <input
                    ref={dateInputRef}
                    id="reminder-event-date"
                    type="date"
                    value={draft.eventDate}
                    onChange={(e) => {
                      const val = e.target.value;
                      setDraft((prev) => ({...prev, eventDate: val}));
                      if (errors.eventDate) {
                        setErrors((prev) => ({...prev, eventDate: undefined}));
                      }
                    }}
                    aria-label="Date"
                    aria-invalid={Boolean(errors.eventDate)}
                    aria-describedby={errors.eventDate ? dateErrorId : undefined}
                    className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                  />
                </div>

                {errors.eventDate && (
                  <p
                    id={dateErrorId}
                    role="alert"
                    className="mt-1.5 text-[12px] font-semibold text-[#C93647]"
                  >
                    {errors.eventDate}
                  </p>
                )}
              </div>

              {/* Time (internal scheduling only — never displayed on Coming Up cards) */}
              <div>
                <label
                  htmlFor="reminder-notification-time"
                  className="mb-2 flex items-center gap-2 text-[14.5px] font-extrabold tracking-[-0.015em] text-[#102342] sm:text-[16px]"
                >
                  <Clock
                    className="h-[17px] w-[17px] shrink-0 text-[#188CF2]"
                    strokeWidth={2.2}
                    aria-hidden="true"
                  />
                  <span>
                    Time <span className="text-[#E1495B]">*</span>
                  </span>
                </label>

                <div
                  onClick={() => openNativePicker(timeInputRef.current)}
                  className={`neu-input-shell relative flex min-h-[48px] cursor-pointer items-center justify-between gap-2 rounded-[15px] border px-3 sm:min-h-[52px] sm:px-3.5 ${
                    errors.notificationTime
                      ? 'border-[#E1495B]'
                      : 'border-[#DDEBFB]'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <Clock
                      className="h-[17px] w-[17px] shrink-0 text-[#5B7394]"
                      strokeWidth={1.9}
                      aria-hidden="true"
                    />
                    <span
                      className={`truncate text-[13.5px] font-medium tabular-nums sm:text-[14.5px] ${
                        formattedTimeText ? 'text-[#102342]' : 'text-[#687F9E]'
                      }`}
                    >
                      {formattedTimeText || 'Select time'}
                    </span>
                  </span>
                  <ChevronDown
                    className="h-4 w-4 shrink-0 text-[#128DF0]"
                    strokeWidth={2.2}
                    aria-hidden="true"
                  />

                  <input
                    ref={timeInputRef}
                    id="reminder-notification-time"
                    type="time"
                    value={draft.notificationTime}
                    onChange={(e) => {
                      const val = e.target.value;
                      setDraft((prev) => ({...prev, notificationTime: val}));
                      if (errors.notificationTime) {
                        setErrors((prev) => ({
                          ...prev,
                          notificationTime: undefined,
                        }));
                      }
                    }}
                    aria-label="Time"
                    aria-invalid={Boolean(errors.notificationTime)}
                    aria-describedby={
                      errors.notificationTime ? timeErrorId : undefined
                    }
                    className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                  />
                </div>

                {errors.notificationTime && (
                  <p
                    id={timeErrorId}
                    role="alert"
                    className="mt-1.5 text-[12px] font-semibold text-[#C93647]"
                  >
                    {errors.notificationTime}
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* 3. Repeat Reminder Card */}
          <section
            aria-labelledby="add-reminder-repeat-heading"
            className="neu-surface rounded-[24px] px-4 py-4 sm:rounded-[28px] sm:px-6 sm:py-5"
          >
            <div className="flex items-center gap-2">
              <RefreshCw
                className="h-[18px] w-[18px] shrink-0 text-[#188CF2]"
                strokeWidth={2.4}
                aria-hidden="true"
              />
              <h2
                id="add-reminder-repeat-heading"
                className="text-[15.5px] font-extrabold tracking-[-0.015em] text-[#102342] sm:text-[17px]"
              >
                Repeat Reminder
              </h2>
            </div>

            <div
              role="radiogroup"
              aria-labelledby="add-reminder-repeat-heading"
              className="mt-3 grid grid-cols-2 gap-2 min-[360px]:grid-cols-4 sm:gap-3"
            >
              {REPEAT_FREQUENCY_OPTIONS.map((option) => {
                const isSelected = draft.repeatFrequency === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => {
                      setDraft((prev) => ({
                        ...prev,
                        repeatFrequency: option.id,
                      }));
                      if (errors.customIntervalValue || errors.eventDate) {
                        setErrors((prev) => ({
                          ...prev,
                          customIntervalValue: undefined,
                          eventDate: undefined,
                        }));
                      }
                    }}
                    className={`flex min-h-[44px] cursor-pointer items-center justify-center gap-1 rounded-[12px] px-1.5 py-2 text-[11.5px] font-bold whitespace-nowrap transition-all duration-150 focus-visible:outline-2 focus-visible:outline-[#128DF0] min-[400px]:gap-1.5 min-[400px]:px-2 min-[400px]:text-[13px] sm:min-h-[46px] sm:gap-2 sm:rounded-[14px] sm:px-3 sm:text-[14px] ${
                      isSelected
                        ? 'border-[1.6px] border-[#1F91F2] bg-[#E2F1FE] text-[#0E69C7] shadow-[0_4px_12px_rgba(18,141,240,0.16)]'
                        : 'border border-[#DCEBFB] bg-[#F8FBFF]/90 text-[#102342] shadow-[-2px_-2px_6px_rgba(255,255,255,0.9),3px_3px_8px_rgba(170,196,228,0.28)] hover:border-[#BDDCFB]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border sm:h-4 sm:w-4 ${
                        isSelected
                          ? 'border-[#188CF2] bg-white'
                          : 'border-[#B8CCE4] bg-white'
                      }`}
                    >
                      {isSelected && (
                        <span className="h-1.5 w-1.5 rounded-full bg-[#188CF2] sm:h-2 sm:w-2" />
                      )}
                    </span>
                    <span>{option.label}</span>
                  </button>
                );
              })}
            </div>

            {draft.repeatFrequency === 'custom' && (
              <div className="mt-3.5 rounded-[16px] border border-[#CFE3F8] bg-[#EFF6FE] px-3.5 py-3 sm:px-4">
                <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                  <label
                    htmlFor="reminder-custom-interval"
                    className="text-[13px] font-bold text-[#102342] sm:text-[14px]"
                  >
                    Repeat every
                  </label>

                  <input
                    ref={customIntervalInputRef}
                    id="reminder-custom-interval"
                    type="number"
                    min={1}
                    max={365}
                    step={1}
                    value={draft.customIntervalValue}
                    onChange={(e) => {
                      const value = e.target.value;
                      setDraft((prev) => ({
                        ...prev,
                        customIntervalValue: value,
                      }));
                      if (errors.customIntervalValue) {
                        setErrors((prev) => ({
                          ...prev,
                          customIntervalValue: undefined,
                        }));
                      }
                    }}
                    aria-invalid={Boolean(errors.customIntervalValue)}
                    aria-describedby={
                      errors.customIntervalValue ? customErrorId : undefined
                    }
                    className="neu-input-shell h-[40px] w-[76px] rounded-[11px] border border-[#CFE3F8] bg-white px-2.5 text-center text-[14px] font-bold tabular-nums text-[#102342] focus:border-[#188CF2] focus:outline-none"
                  />

                  <label htmlFor="reminder-custom-unit" className="sr-only">
                    Repeat interval unit
                  </label>
                  <div className="relative inline-flex items-center">
                    <select
                      id="reminder-custom-unit"
                      value={draft.customIntervalUnit}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          customIntervalUnit: e.target
                            .value as CustomRecurrenceUnit,
                        }))
                      }
                      className="neu-input-shell h-[40px] cursor-pointer appearance-none rounded-[11px] border border-[#CFE3F8] bg-white pl-3 pr-8 text-[13.5px] font-bold text-[#102342] focus:border-[#188CF2] focus:outline-none"
                    >
                      {CUSTOM_RECURRENCE_UNIT_OPTIONS.map((unit) => (
                        <option key={unit.id} value={unit.id}>
                          {unit.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="pointer-events-none absolute right-2.5 h-4 w-4 text-[#128DF0]"
                      strokeWidth={2.2}
                      aria-hidden="true"
                    />
                  </div>
                </div>

                {errors.customIntervalValue && (
                  <p
                    id={customErrorId}
                    role="alert"
                    className="mt-1.5 text-[12px] font-semibold text-[#C93647]"
                  >
                    {errors.customIntervalValue}
                  </p>
                )}
              </div>
            )}
          </section>

          {/* 4. Get Notified Card */}
          <section
            aria-labelledby="add-reminder-notify-heading"
            className="neu-surface rounded-[24px] px-4 py-4 sm:rounded-[28px] sm:px-6 sm:py-4.5"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-start gap-2.5 sm:gap-3">
                <Bell
                  className="mt-0.5 h-[19px] w-[19px] shrink-0 text-[#188CF2]"
                  fill="#188CF2"
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <h2
                    id="add-reminder-notify-heading"
                    className="text-[15.5px] font-extrabold leading-snug tracking-[-0.015em] text-[#102342] sm:text-[17px]"
                  >
                    Get Notified
                  </h2>
                  <p className="mt-0.5 text-[12px] font-medium leading-[1.35] text-[#4C6282] sm:text-[13.5px]">
                    Receive a reminder notification for this occasion.
                  </p>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={draft.notificationsEnabled}
                aria-labelledby="add-reminder-notify-heading"
                onClick={() => void handleToggleNotifications()}
                className={`relative inline-flex h-[32px] w-[56px] shrink-0 cursor-pointer items-center rounded-full p-1 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-[#128DF0] ${
                  draft.notificationsEnabled
                    ? 'bg-gradient-to-r from-[#29A3FB] to-[#117DE2] shadow-[inset_0_1px_2px_rgba(0,0,0,0.08)]'
                    : 'bg-[#CBD9EC] shadow-[inset_0_1px_3px_rgba(76,98,130,0.2)]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`h-[24px] w-[24px] rounded-full bg-white shadow-[0_2px_6px_rgba(16,35,66,0.2)] transition-transform duration-200 ${
                    draft.notificationsEnabled
                      ? 'translate-x-[24px]'
                      : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {(notificationNotice ||
              (draft.notificationsEnabled &&
                (notificationPermission === 'denied' ||
                  notificationPermission === 'unsupported'))) && (
              <p
                role="status"
                aria-live="polite"
                className="mt-2.5 rounded-[12px] bg-[#EBF4FE] px-3 py-2 text-[12px] font-semibold text-[#35547C] sm:text-[12.5px]"
              >
                {notificationNotice ??
                  (notificationPermission === 'denied'
                    ? 'Notification permission is blocked in browser settings. Your reminder will still be saved to Coming Up.'
                    : 'Browser notifications are unavailable on this device. Your reminder will still appear in Coming Up.')}
              </p>
            )}
          </section>

          {submitError && (
            <div
              role="alert"
              className="flex items-center gap-2.5 rounded-[16px] border border-[#F3B6BF] bg-[#FFF2F4] px-4 py-3 text-[13.5px] font-semibold text-[#B32839]"
            >
              <AlertCircle className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
              <span>{submitError}</span>
            </div>
          )}

          {/* 5. Add Reminder Primary CTA */}
          <NeumorphicPressable
            type="submit"
            disabled={isSubmitting}
            className="neu-cta-primary flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-full px-6 py-3 text-[16px] font-bold text-white disabled:cursor-not-allowed disabled:opacity-70 sm:min-h-[56px] sm:text-[17px]"
          >
            <span
              aria-hidden="true"
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-[#148DF0]"
            >
              <Plus className="h-4 w-4" strokeWidth={3} />
            </span>
            <span>{isSubmitting ? 'Saving Reminder...' : 'Add Reminder'}</span>
          </NeumorphicPressable>
        </form>
      </div>
    </div>
  );
};
