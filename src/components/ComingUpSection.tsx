import React, {useCallback, useEffect, useRef, useState} from 'react';
import {Calendar} from 'lucide-react';
import {
  COMING_UP_MANUAL_IDLE_DELAY_MS,
  COMING_UP_SCROLL_SPEED_PX_PER_SEC,
  computeVisualCloneCount,
  createInitialCarouselState,
  normalizeLoopScrollLeft,
  shouldAdvanceAutoScroll,
  stepAutoScrollOffset,
  type AutoCarouselState,
} from '../utils/carousel';
import type {ReminderOccasionType, ResolvedUpcomingReminder} from '../utils/reminders';
import {
  ComingUpAchievementTrophyIcon,
  ComingUpAnniversaryRingsIcon,
  ComingUpBirthdayCakeIcon,
  ComingUpCalendarHeadingIcon,
  ComingUpEmotionsHeartIcon,
  ComingUpEventsCalendarIcon,
  ComingUpFamilyHomeIcon,
  ComingUpFriendStarIcon,
  ComingUpGiftSparkleIcon,
  ComingUpGreetingsEnvelopeIcon,
  ComingUpMemoriesCameraIcon,
  ComingUpPartyPopperIcon,
} from './CelebrationIllustrations';
import {NeumorphicPressable} from './NeumorphicPressable';

interface ComingUpSectionProps {
  reminders: readonly ResolvedUpcomingReminder[];
  onCreateSurprise: (reminder: ResolvedUpcomingReminder) => void;
  onAddReminder: () => void;
}

function renderReminderOccasionIcon(occasionType: ReminderOccasionType) {
  const cls = 'h-8 w-8 sm:h-9 sm:w-9';
  switch (occasionType) {
    case 'birthday':
      return <ComingUpBirthdayCakeIcon className={cls} />;
    case 'anniversary':
    case 'wedding':
      return <ComingUpAnniversaryRingsIcon className={cls} />;
    case 'friend-birthday':
      return <ComingUpFriendStarIcon className={cls} />;
    case 'new-year':
    case 'festival':
      return <ComingUpPartyPopperIcon className={cls} />;
    case 'family':
      return <ComingUpFamilyHomeIcon className={cls} />;
    case 'events':
      return <ComingUpEventsCalendarIcon className={cls} />;
    case 'greetings':
      return <ComingUpGreetingsEnvelopeIcon className={cls} />;
    case 'memories':
      return <ComingUpMemoriesCameraIcon className={cls} />;
    case 'emotions':
      return <ComingUpEmotionsHeartIcon className={cls} />;
    case 'achievement':
      return <ComingUpAchievementTrophyIcon className={cls} />;
    case 'just-because':
      return <ComingUpGiftSparkleIcon className={cls} />;
  }
}

export const ComingUpSection: React.FC<ComingUpSectionProps> = ({
  reminders,
  onCreateSurprise,
  onAddReminder,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [cloneCount, setCloneCount] = useState(1);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const primaryTrackRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<AutoCarouselState>(createInitialCarouselState());
  const virtualScrollRef = useRef(0);
  const recentProgrammaticWritesRef = useRef<
    Array<{actual: number; target: number; time: number}>
  >([]);
  const rafIdRef = useRef<number | null>(null);
  const lastFrameTimeRef = useRef<number | null>(null);

  const dragStateRef = useRef<{
    active: boolean;
    startX: number;
    startOffset: number;
    didDrag: boolean;
  }>({
    active: false,
    startX: 0,
    startOffset: 0,
    didDrag: false,
  });

  const writeProgrammaticScroll = useCallback(
    (container: HTMLDivElement, offset: number, now: number) => {
      container.scrollLeft = offset;
      const actual = container.scrollLeft;
      const recent = recentProgrammaticWritesRef.current;
      recent.push({actual, target: offset, time: now});
      while (recent.length > 0 && now - recent[0].time > 450) {
        recent.shift();
      }
    },
    [],
  );

  const syncDimensions = useCallback(() => {
    const container = scrollRef.current;
    const primaryTrack = primaryTrackRef.current;
    if (!container || !primaryTrack) return;

    const loopWidth = primaryTrack.getBoundingClientRect().width;
    const containerWidth = container.clientWidth;

    engineRef.current.loopWidth = loopWidth;
    engineRef.current.containerWidth = containerWidth;

    if (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(hover: none)').matches
    ) {
      engineRef.current.isHovered = false;
    }

    if (loopWidth > 0) {
      const normalized = normalizeLoopScrollLeft(
        virtualScrollRef.current,
        loopWidth,
      );
      virtualScrollRef.current = normalized;
      if (Math.abs(container.scrollLeft - normalized) > 1.5) {
        writeProgrammaticScroll(container, normalized, performance.now());
      }
    } else {
      virtualScrollRef.current = 0;
    }

    const nextCloneCount = computeVisualCloneCount(loopWidth, containerWidth);
    setCloneCount((prev) => (prev === nextCloneCount ? prev : nextCloneCount));
  }, [writeProgrammaticScroll]);

  // Measure track & container geometry dynamically via ResizeObserver
  useEffect(() => {
    syncDimensions();
    const container = scrollRef.current;
    const primaryTrack = primaryTrackRef.current;
    if (!container || !primaryTrack || typeof ResizeObserver === 'undefined') {
      return;
    }

    let rafId: number | null = null;
    const observer = new ResizeObserver(() => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        syncDimensions();
      });
    });
    observer.observe(container);
    observer.observe(primaryTrack);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [reminders, syncDimensions]);

  // Monitor reduced-motion preference, page visibility, and viewport intersection
  useEffect(() => {
    const container = scrollRef.current;
    const mediaQuery =
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;

    if (mediaQuery) {
      engineRef.current.isReducedMotion = mediaQuery.matches;
    }

    const handleMotionChange = (e: MediaQueryListEvent) => {
      engineRef.current.isReducedMotion = e.matches;
    };
    mediaQuery?.addEventListener?.('change', handleMotionChange);

    let isPageVisible =
      typeof document === 'undefined' || document.visibilityState === 'visible';
    let isInViewport = true;

    const updateVisibility = () => {
      engineRef.current.isVisible = isPageVisible && isInViewport;
      if (!engineRef.current.isVisible) {
        lastFrameTimeRef.current = null;
      }
    };

    const handleVisibilityChange = () => {
      isPageVisible = document.visibilityState === 'visible';
      updateVisibility();
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    let intersectionObserver: IntersectionObserver | null = null;
    if (container && typeof IntersectionObserver !== 'undefined') {
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry) {
            isInViewport = entry.isIntersecting;
            updateVisibility();
          }
        },
        {threshold: 0.05},
      );
      intersectionObserver.observe(container);
    }

    return () => {
      mediaQuery?.removeEventListener?.('change', handleMotionChange);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      intersectionObserver?.disconnect();
    };
  }, [reminders.length]);

  // Single guarded requestAnimationFrame loop (zero React re-renders per frame)
  useEffect(() => {
    if (reminders.length === 0) {
      return;
    }

    const container = scrollRef.current;
    if (!container) return;

    if (rafIdRef.current !== null) {
      window.cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    lastFrameTimeRef.current = null;

    const tick = (now: number) => {
      const state = engineRef.current;
      const shouldAdvance = shouldAdvanceAutoScroll(state, now);

      if (shouldAdvance) {
        const dtMs =
          lastFrameTimeRef.current === null ? 16 : now - lastFrameTimeRef.current;
        const nextOffset = stepAutoScrollOffset(
          virtualScrollRef.current,
          dtMs,
          state.loopWidth,
          COMING_UP_SCROLL_SPEED_PX_PER_SEC,
        );
        virtualScrollRef.current = nextOffset;
        writeProgrammaticScroll(container, nextOffset, now);
      }

      lastFrameTimeRef.current = now;

      const nextAutoState = state.isReducedMotion
        ? 'reduced-motion'
        : shouldAdvance
          ? 'running'
          : 'paused';
      if (container.dataset.autoState !== nextAutoState) {
        container.dataset.autoState = nextAutoState;
      }

      rafIdRef.current = window.requestAnimationFrame(tick);
    };

    rafIdRef.current = window.requestAnimationFrame(tick);

    return () => {
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      lastFrameTimeRef.current = null;
    };
  }, [reminders.length, writeProgrammaticScroll]);

  // Support desktop mouse wheel & trackpad horizontal scrolling with seamless wrapping
  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;

    const handleNativeWheel = (e: WheelEvent) => {
      const loopWidth = engineRef.current.loopWidth;
      if (loopWidth <= 0) return;

      const hasHorizontal = Math.abs(e.deltaX) > 0;
      const delta = hasHorizontal ? e.deltaX : e.deltaY;
      if (delta === 0) return;

      e.preventDefault();
      const base =
        Math.abs(container.scrollLeft - virtualScrollRef.current) > 2
          ? container.scrollLeft
          : virtualScrollRef.current;
      const nextOffset = normalizeLoopScrollLeft(base + delta, loopWidth);

      const now = performance.now();
      virtualScrollRef.current = nextOffset;
      writeProgrammaticScroll(container, nextOffset, now);
      engineRef.current.manualIdleUntil = now + COMING_UP_MANUAL_IDLE_DELAY_MS;
    };

    container.addEventListener('wheel', handleNativeWheel, {passive: false});
    return () => container.removeEventListener('wheel', handleNativeWheel);
  }, [reminders.length, writeProgrammaticScroll]);

  // Desktop hover pause / resume (mouse pointer only on hover-capable devices)
  const handlePointerEnter = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    if (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(hover: none)').matches
    ) {
      return;
    }
    engineRef.current.isHovered = true;
  }, []);

  const handlePointerLeave = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    engineRef.current.isHovered = false;
  }, []);

  // Desktop mouse click-and-drag horizontal scrolling
  const handlePointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, a')) {
      return;
    }
    const container = scrollRef.current;
    if (!container) return;

    const currentOffset =
      engineRef.current.loopWidth > 0
        ? normalizeLoopScrollLeft(
            container.scrollLeft,
            engineRef.current.loopWidth,
          )
        : container.scrollLeft;

    virtualScrollRef.current = currentOffset;
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startOffset: currentOffset,
      didDrag: false,
    };
  }, []);

  useEffect(() => {
    const handleWindowPointerMove = (e: PointerEvent) => {
      if (!dragStateRef.current.active) return;
      const container = scrollRef.current;
      if (!container) return;

      const deltaX = e.clientX - dragStateRef.current.startX;
      if (Math.abs(deltaX) > 5) {
        if (!dragStateRef.current.didDrag) {
          dragStateRef.current.didDrag = true;
          engineRef.current.isDragging = true;
          setIsDragging(true);
        }
        const loopWidth = engineRef.current.loopWidth;
        const raw = dragStateRef.current.startOffset - deltaX;
        const nextOffset =
          loopWidth > 0 ? normalizeLoopScrollLeft(raw, loopWidth) : Math.max(0, raw);

        virtualScrollRef.current = nextOffset;
        writeProgrammaticScroll(container, nextOffset, performance.now());
      }
    };

    const handleWindowPointerUp = () => {
      if (!dragStateRef.current.active) return;
      dragStateRef.current.active = false;
      if (engineRef.current.isDragging) {
        engineRef.current.isDragging = false;
        engineRef.current.manualIdleUntil =
          performance.now() + COMING_UP_MANUAL_IDLE_DELAY_MS;
      }
      setIsDragging(false);
      window.setTimeout(() => {
        dragStateRef.current.didDrag = false;
      }, 0);
    };

    window.addEventListener('pointermove', handleWindowPointerMove);
    window.addEventListener('pointerup', handleWindowPointerUp);
    window.addEventListener('pointercancel', handleWindowPointerUp);

    return () => {
      window.removeEventListener('pointermove', handleWindowPointerMove);
      window.removeEventListener('pointerup', handleWindowPointerUp);
      window.removeEventListener('pointercancel', handleWindowPointerUp);
    };
  }, [writeProgrammaticScroll]);

  // Touch swipe pause/resume + seamless backward/forward loop boundary wrap
  const handleTouchStart = useCallback(() => {
    engineRef.current.isTouching = true;
    const container = scrollRef.current;
    const loopWidth = engineRef.current.loopWidth;
    if (container && loopWidth > 0) {
      if (container.scrollLeft < 24) {
        const shifted = container.scrollLeft + loopWidth;
        writeProgrammaticScroll(container, shifted, performance.now());
        virtualScrollRef.current = shifted;
      } else {
        virtualScrollRef.current = normalizeLoopScrollLeft(
          container.scrollLeft,
          loopWidth,
        );
      }
    }
  }, [writeProgrammaticScroll]);

  const handleTouchEnd = useCallback(() => {
    engineRef.current.isTouching = false;
    engineRef.current.manualIdleUntil =
      performance.now() + COMING_UP_MANUAL_IDLE_DELAY_MS;

    const container = scrollRef.current;
    const loopWidth = engineRef.current.loopWidth;
    if (container && loopWidth > 0) {
      const normalized = normalizeLoopScrollLeft(container.scrollLeft, loopWidth);
      virtualScrollRef.current = normalized;
      if (Math.abs(container.scrollLeft - normalized) > 1) {
        writeProgrammaticScroll(container, normalized, performance.now());
      }
    }
  }, [writeProgrammaticScroll]);

  // Synchronize manual scroll (e.g. momentum touch flick, trackpad inertia, scrollbar)
  const handleNativeScroll = useCallback(() => {
    const container = scrollRef.current;
    const loopWidth = engineRef.current.loopWidth;
    if (!container || loopWidth <= 0) return;

    const now = performance.now();
    const isLikelyProgrammatic = recentProgrammaticWritesRef.current.some(
      (entry) =>
        now - entry.time < 400 &&
        (Math.abs(container.scrollLeft - entry.actual) <= 1.5 ||
          Math.abs(container.scrollLeft - entry.target) <= 2.5),
    );

    if (isLikelyProgrammatic) {
      return;
    }

    // Wrap forward/backward seamlessly when manual scroll reaches either edge
    if (container.scrollLeft >= loopWidth) {
      const wrapped = normalizeLoopScrollLeft(container.scrollLeft, loopWidth);
      virtualScrollRef.current = wrapped;
      writeProgrammaticScroll(container, wrapped, now);
    } else if (
      container.scrollLeft <= 1 &&
      (engineRef.current.isTouching || engineRef.current.isDragging)
    ) {
      const shifted = container.scrollLeft + loopWidth;
      virtualScrollRef.current = shifted;
      writeProgrammaticScroll(container, shifted, now);
    } else {
      virtualScrollRef.current = normalizeLoopScrollLeft(
        container.scrollLeft,
        loopWidth,
      );
    }

    if (!engineRef.current.isTouching && !engineRef.current.isDragging) {
      engineRef.current.manualIdleUntil = now + COMING_UP_MANUAL_IDLE_DELAY_MS;
    }
  }, [writeProgrammaticScroll]);

  const handleClickCapture = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (dragStateRef.current.didDrag) {
      e.preventDefault();
      e.stopPropagation();
      dragStateRef.current.didDrag = false;
    }
  }, []);

  const handleFocusCapture = useCallback((e: React.FocusEvent<HTMLDivElement>) => {
    if (e.target.matches?.(':focus-visible')) {
      engineRef.current.isFocusPaused = true;
    }
  }, []);

  const handleBlurCapture = useCallback((e: React.FocusEvent<HTMLDivElement>) => {
    const related = e.relatedTarget as Node | null;
    if (!e.currentTarget.contains(related)) {
      engineRef.current.isFocusPaused = false;
    }
  }, []);

  return (
    <section aria-labelledby="coming-up-heading">
      <div className="neu-surface rounded-[24px] px-4 py-4.5 sm:rounded-[28px] sm:px-7 sm:py-6">
        {/* Heading with blue star-calendar icon and top-right Add Reminder button */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
            <ComingUpCalendarHeadingIcon className="h-[22px] w-[22px] shrink-0 sm:h-[26px] sm:w-[26px]" />
            <h2
              id="coming-up-heading"
              className="type-section-heading text-[#102342]"
            >
              Coming up
            </h2>
          </div>

          <NeumorphicPressable
            onActivate={onAddReminder}
            className="neu-coming-up-btn inline-flex min-h-[34px] shrink-0 items-center justify-center rounded-[10px] px-3 py-1.5 text-[11.5px] font-bold leading-none whitespace-nowrap sm:min-h-[38px] sm:rounded-[11px] sm:px-4 sm:text-[13px]"
          >
            Add Reminder
          </NeumorphicPressable>
        </div>

        {reminders.length === 0 ? (
          <div
            data-testid="coming-up-empty-state"
            className="mt-3.5 flex items-center gap-3 rounded-[16px] border border-[#DCEBFB] bg-[#F4F9FF]/80 px-3.5 py-3.5 sm:mt-4 sm:gap-4 sm:rounded-[18px] sm:px-4.5 sm:py-4"
          >
            <div className="neu-icon-tile flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-[13px] sm:h-[50px] sm:w-[50px] sm:rounded-[15px]">
              <ComingUpCalendarHeadingIcon className="h-6 w-6 sm:h-7 sm:w-7" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[13.5px] font-extrabold leading-snug text-[#102342] sm:text-[15px]">
                No upcoming reminders yet
              </p>
              <p className="mt-0.5 text-[12px] font-medium leading-[1.35] text-[#4C6282] sm:text-[13px]">
                Tap Add Reminder to save a birthday, anniversary, or special date.
              </p>
            </div>
          </div>
        ) : (
          /* Continuous seamless auto-scrolling horizontal celebration carousel */
          <div
            ref={scrollRef}
            data-testid="coming-up-scroller"
            role="region"
            aria-label="Upcoming celebrations"
            onPointerEnter={handlePointerEnter}
            onPointerLeave={handlePointerLeave}
            onPointerDown={handlePointerDown}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            onTouchCancel={handleTouchEnd}
            onScroll={handleNativeScroll}
            onClickCapture={handleClickCapture}
            onFocusCapture={handleFocusCapture}
            onBlurCapture={handleBlurCapture}
            className={`coming-up-scroll-container -mx-2.5 mt-3.5 px-2.5 py-1.5 sm:-mx-3.5 sm:mt-4 sm:px-3.5 ${
              isDragging ? 'cursor-grabbing select-none' : 'cursor-grab'
            }`}
          >
          {/* Primary accessible celebration track */}
          <div
            ref={primaryTrackRef}
            data-carousel-track="primary"
            className="flex shrink-0 items-center"
          >
            {reminders.map((reminder) => (
              <React.Fragment key={reminder.id}>
                <article
                  data-reminder-id={reminder.id}
                  data-occasion-type={reminder.occasionType}
                  data-category-id={reminder.categoryId}
                  className="flex shrink-0 items-center gap-2.5 sm:gap-3.5"
                >
                  <div className="neu-icon-tile coming-up-occasion-icon-tile flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-[14px] sm:h-[56px] sm:w-[56px] sm:rounded-[17px]">
                    {renderReminderOccasionIcon(reminder.occasionType)}
                  </div>

                  <div
                    className="h-9 w-px shrink-0 bg-[#D3E4F8] sm:h-10"
                    aria-hidden="true"
                  />

                  <div className="shrink-0">
                    <h3 className="text-[14px] font-extrabold leading-[1.22] tracking-[-0.015em] whitespace-nowrap text-[#102342] sm:text-[15.5px]">
                      {reminder.title}
                    </h3>

                    <div className="mt-1.5 flex items-center gap-2 whitespace-nowrap sm:gap-2.5">
                      <span className="inline-flex items-center gap-1 text-[12px] font-semibold tabular-nums text-[#4C6282] sm:text-[13px]">
                        <Calendar
                          className="h-[13.5px] w-[13.5px] shrink-0 text-[#5B7394] sm:h-[14.5px] sm:w-[14.5px]"
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                        <span>{reminder.dateLabel}</span>
                      </span>

                      <NeumorphicPressable
                        onActivate={() => onCreateSurprise(reminder)}
                        aria-label={`Create a surprise for ${reminder.title} on ${reminder.dateLabel}`}
                        className="neu-coming-up-btn inline-flex min-h-[34px] shrink-0 items-center justify-center rounded-[10px] px-3 py-1.5 text-[11.5px] font-bold leading-none whitespace-nowrap sm:min-h-[36px] sm:rounded-[11px] sm:px-3.5 sm:text-[12.5px]"
                      >
                        Create a surprise
                      </NeumorphicPressable>
                    </div>
                  </div>
                </article>

                <div
                  className="mx-3.5 h-10 w-px shrink-0 bg-[#BDD8F6] sm:mx-5 sm:h-11"
                  aria-hidden="true"
                />
              </React.Fragment>
            ))}
          </div>

          {/* Purely visual seamless loop clone(s): hidden from screen readers, focus, and clickable DOM */}
          {Array.from({length: cloneCount}).map((_, cloneIndex) => (
            <div
              key={`clone-${cloneIndex}`}
              data-carousel-track="clone"
              aria-hidden="true"
              inert={true}
              className="pointer-events-none flex shrink-0 select-none items-center"
            >
              {reminders.map((reminder) => (
                <React.Fragment key={`clone-${cloneIndex}-${reminder.id}`}>
                  <div className="flex shrink-0 items-center gap-2.5 sm:gap-3.5">
                    <div className="neu-icon-tile coming-up-occasion-icon-tile flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-[14px] sm:h-[56px] sm:w-[56px] sm:rounded-[17px]">
                      {renderReminderOccasionIcon(reminder.occasionType)}
                    </div>

                    <div className="h-9 w-px shrink-0 bg-[#D3E4F8] sm:h-10" />

                    <div className="shrink-0">
                      <span className="block text-[14px] font-extrabold leading-[1.22] tracking-[-0.015em] whitespace-nowrap text-[#102342] sm:text-[15.5px]">
                        {reminder.title}
                      </span>

                      <div className="mt-1.5 flex items-center gap-2 whitespace-nowrap sm:gap-2.5">
                        <span className="inline-flex items-center gap-1 text-[12px] font-semibold tabular-nums text-[#4C6282] sm:text-[13px]">
                          <Calendar
                            className="h-[13.5px] w-[13.5px] shrink-0 text-[#5B7394] sm:h-[14.5px] sm:w-[14.5px]"
                            strokeWidth={2}
                          />
                          <span>{reminder.dateLabel}</span>
                        </span>

                        <span className="neu-coming-up-btn inline-flex min-h-[34px] shrink-0 items-center justify-center rounded-[10px] px-3 py-1.5 text-[11.5px] font-bold leading-none whitespace-nowrap sm:min-h-[36px] sm:rounded-[11px] sm:px-3.5 sm:text-[12.5px]">
                          Create a surprise
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mx-3.5 h-10 w-px shrink-0 bg-[#BDD8F6] sm:mx-5 sm:h-11" />
                </React.Fragment>
              ))}
            </div>
          ))}
          </div>
        )}
      </div>
    </section>
  );
};
