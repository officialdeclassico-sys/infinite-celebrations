import React, {useCallback, useEffect, useRef, useState} from 'react';
import {
  EXPLORE_CATEGORY_FILTERS,
  type ExploreCategoryFilterId,
} from '../utils/explore';
import {attachHorizontalEdgeFade} from '../utils/scrollEdgeFade';
import {NeumorphicPressable} from './NeumorphicPressable';

interface ExploreCategoryFilterBarProps {
  activeCategory: ExploreCategoryFilterId;
  onSelectCategory: (category: ExploreCategoryFilterId) => void;
  ariaLabel?: string;
}

export const ExploreCategoryFilterBar: React.FC<ExploreCategoryFilterBarProps> = ({
  activeCategory,
  onSelectCategory,
  ariaLabel = 'Celebration categories',
}) => {
  const [isDraggingFilters, setIsDraggingFilters] = useState(false);

  const filterScrollRef = useRef<HTMLDivElement | null>(null);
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

  // Track horizontal overflow edges for smooth left/right gradient fading
  useEffect(() => attachHorizontalEdgeFade(filterScrollRef.current), []);

  // Support desktop mouse wheel and Shift+wheel scrolling with a non-passive listener
  useEffect(() => {
    const container = filterScrollRef.current;
    if (!container) return;

    const handleNativeWheel = (e: WheelEvent) => {
      const maxScrollLeft = container.scrollWidth - container.clientWidth;
      if (maxScrollLeft <= 0) return;

      // Native horizontal trackpad scroll handles deltaX smoothly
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

  // Mouse click-and-drag horizontal scrolling without blocking touch swipes or button clicks
  const handleFilterPointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    const container = filterScrollRef.current;
    if (!container) return;

    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startScrollLeft: container.scrollLeft,
      didDrag: false,
    };
  }, []);

  useEffect(() => {
    const handleWindowPointerMove = (e: PointerEvent) => {
      if (!dragStateRef.current.active) return;
      const container = filterScrollRef.current;
      if (!container) return;

      const deltaX = e.clientX - dragStateRef.current.startX;
      if (Math.abs(deltaX) > 5) {
        if (!dragStateRef.current.didDrag) {
          dragStateRef.current.didDrag = true;
          setIsDraggingFilters(true);
        }
        container.scrollLeft = dragStateRef.current.startScrollLeft - deltaX;
      }
    };

    const handleWindowPointerUp = () => {
      if (!dragStateRef.current.active) return;
      dragStateRef.current.active = false;
      setIsDraggingFilters(false);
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
  }, []);

  const handleFilterClickCapture = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (dragStateRef.current.didDrag) {
      e.preventDefault();
      e.stopPropagation();
      dragStateRef.current.didDrag = false;
    }
  }, []);

  const handleFilterKeyDown = useCallback((e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const container = filterScrollRef.current;
    if (!container) return;

    const buttons = Array.from(container.querySelectorAll<HTMLButtonElement>('button'));
    const currentIndex = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (currentIndex === -1) return;

    e.preventDefault();
    const nextIndex =
      e.key === 'ArrowRight'
        ? Math.min(buttons.length - 1, currentIndex + 1)
        : Math.max(0, currentIndex - 1);
    buttons[nextIndex]?.focus();
  }, []);

  return (
    <section aria-label={ariaLabel}>
      <div
        ref={filterScrollRef}
        onPointerDown={handleFilterPointerDown}
        onClickCapture={handleFilterClickCapture}
        onKeyDown={handleFilterKeyDown}
        className={`category-scroll-container -mx-3 items-center px-3 py-2 min-[360px]:-mx-3.5 min-[360px]:px-3.5 sm:-mx-2.5 sm:px-2.5 ${
          isDraggingFilters ? 'cursor-grabbing select-none' : ''
        }`}
      >
        {EXPLORE_CATEGORY_FILTERS.map((filter) => {
          const isActive = activeCategory === filter.id;
          return (
            <NeumorphicPressable
              key={filter.id}
              onActivate={() => onSelectCategory(filter.id)}
              aria-pressed={isActive}
              className={`${
                isActive ? 'neu-filter-btn-active' : 'neu-filter-btn'
              } inline-flex min-h-[40px] shrink-0 items-center justify-center whitespace-nowrap rounded-[12px] px-4 py-2 text-[13px] font-bold leading-none sm:min-h-[42px] sm:px-4.5 sm:text-[13.5px]`}
            >
              {filter.label}
            </NeumorphicPressable>
          );
        })}
      </div>
    </section>
  );
};
