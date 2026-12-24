import React, {useCallback, useEffect, useRef, useState} from 'react';
import type {FaqCategory, FaqCategoryId} from '../utils/faqs';
import {attachHorizontalEdgeFade} from '../utils/scrollEdgeFade';
import {NeumorphicPressable} from './NeumorphicPressable';

interface FaqCategoryFilterBarProps {
  categories: readonly FaqCategory[];
  activeCategory: FaqCategoryId;
  onSelectCategory: (category: FaqCategoryId) => void;
  ariaLabel?: string;
}

export const FaqCategoryFilterBar: React.FC<FaqCategoryFilterBarProps> = ({
  categories,
  activeCategory,
  onSelectCategory,
  ariaLabel = 'FAQ categories',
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

  useEffect(() => attachHorizontalEdgeFade(filterScrollRef.current), [categories.length]);

  useEffect(() => {
    const container = filterScrollRef.current;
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
        className={`category-scroll-container -mx-3.5 items-center px-3.5 py-2 sm:-mx-2 sm:px-2 ${
          isDraggingFilters ? 'cursor-grabbing select-none' : ''
        }`}
      >
        {categories.map((category) => {
          const isActive = activeCategory === category.id;
          return (
            <NeumorphicPressable
              key={category.id}
              onActivate={() => onSelectCategory(category.id)}
              aria-pressed={isActive}
              className={`${
                isActive ? 'neu-filter-btn-active' : 'neu-filter-btn'
              } inline-flex min-h-[40px] shrink-0 items-center justify-center whitespace-nowrap rounded-[12px] px-4 py-2 text-[13px] font-bold leading-none sm:min-h-[42px] sm:px-4.5 sm:text-[13.5px]`}
            >
              {category.name}
            </NeumorphicPressable>
          );
        })}
      </div>
    </section>
  );
};
