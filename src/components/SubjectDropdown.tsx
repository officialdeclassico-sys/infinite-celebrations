import React, {useCallback, useEffect, useId, useRef, useState} from 'react';
import {Check, ChevronDown, LayoutGrid} from 'lucide-react';

interface SubjectDropdownProps {
  id: string;
  name?: string;
  label: string;
  value: string;
  options: readonly string[];
  placeholder?: string;
  hasError?: boolean;
  describedBy?: string;
  onChange: (value: string) => void;
}

export const SubjectDropdown: React.FC<SubjectDropdownProps> = ({
  id,
  name = 'subject',
  label,
  value,
  options,
  placeholder = 'Select a Subject',
  hasError = false,
  describedBy,
  onChange,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState<number>(() => {
    const idx = options.indexOf(value);
    return idx >= 0 ? idx : 0;
  });
  const [panelMaxHeight, setPanelMaxHeight] = useState<number>(272);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const listboxRef = useRef<HTMLDivElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const labelId = useId();
  const listboxId = useId();

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const updateViewportBounds = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;

    const rect = trigger.getBoundingClientRect();
    const bottomNavReserve = 78;
    const viewportGap = 12;
    const availableBelow = window.innerHeight - bottomNavReserve - rect.bottom - viewportGap;

    if (availableBelow < 168 && window.scrollY + (168 - availableBelow) > 0) {
      const neededScroll = Math.min(180, 176 - availableBelow);
      if (neededScroll > 0) {
        window.scrollBy({top: neededScroll, behavior: 'auto'});
      }
      setPanelMaxHeight(Math.max(150, Math.min(272, availableBelow + neededScroll)));
      return;
    }

    setPanelMaxHeight(Math.max(140, Math.min(272, availableBelow)));
  }, []);

  const openMenu = useCallback(() => {
    clearCloseTimer();
    setIsClosing(false);
    const currentIdx = options.indexOf(value);
    setHighlightedIndex(currentIdx >= 0 ? currentIdx : 0);
    updateViewportBounds();
    setIsOpen(true);
  }, [clearCloseTimer, options, updateViewportBounds, value]);

  const closeMenu = useCallback(
    (restoreFocus = false) => {
      if (!isOpen) return;
      clearCloseTimer();
      setIsClosing(true);
      closeTimerRef.current = window.setTimeout(() => {
        setIsOpen(false);
        setIsClosing(false);
        closeTimerRef.current = null;
      }, 150);
      if (restoreFocus) {
        triggerRef.current?.focus();
      }
    },
    [clearCloseTimer, isOpen],
  );

  useEffect(() => {
    return () => {
      clearCloseTimer();
    };
  }, [clearCloseTimer]);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (containerRef.current && target && !containerRef.current.contains(target)) {
        closeMenu(false);
      }
    };

    const handleViewportChange = () => {
      updateViewportBounds();
    };

    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('resize', handleViewportChange);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('resize', handleViewportChange);
    };
  }, [closeMenu, isOpen, updateViewportBounds]);

  useEffect(() => {
    if (!isOpen || isClosing) return;
    const optionEl = listboxRef.current?.querySelector<HTMLElement>(
      `[data-option-index="${highlightedIndex}"]`,
    );
    optionEl?.scrollIntoView({block: 'nearest'});
  }, [highlightedIndex, isClosing, isOpen]);

  const selectOption = useCallback(
    (option: string) => {
      onChange(option);
      closeMenu(true);
    },
    [closeMenu, onChange],
  );

  const handleTriggerKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!isOpen || isClosing) {
        openMenu();
      } else {
        setHighlightedIndex((prev) => (prev + 1) % options.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!isOpen || isClosing) {
        openMenu();
        setHighlightedIndex(options.length - 1);
      } else {
        setHighlightedIndex((prev) => (prev - 1 + options.length) % options.length);
      }
    } else if (e.key === 'Home' && isOpen) {
      e.preventDefault();
      setHighlightedIndex(0);
    } else if (e.key === 'End' && isOpen) {
      e.preventDefault();
      setHighlightedIndex(options.length - 1);
    } else if (e.key === 'Escape' && isOpen) {
      e.preventDefault();
      closeMenu(true);
    } else if (e.key === 'Tab' && isOpen) {
      closeMenu(false);
    } else if ((e.key === 'Enter' || e.key === ' ') && isOpen && !isClosing) {
      e.preventDefault();
      const chosen = options[highlightedIndex];
      if (chosen) {
        selectOption(chosen);
      }
    }
  };

  const activeDescendantId =
    isOpen && !isClosing && highlightedIndex >= 0
      ? `${listboxId}-opt-${highlightedIndex}`
      : undefined;

  return (
    <div
      ref={containerRef}
      className={`relative ${isOpen ? 'z-30' : 'z-10'}`}
    >
      <span id={labelId} className="sr-only">
        {label}
      </span>
      <input type="hidden" name={name} value={value} />

      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        aria-labelledby={labelId}
        aria-haspopup="listbox"
        aria-expanded={isOpen && !isClosing}
        aria-controls={listboxId}
        aria-activedescendant={activeDescendantId}
        aria-invalid={hasError}
        aria-describedby={describedBy}
        data-invalid={hasError ? 'true' : 'false'}
        data-open={isOpen && !isClosing ? 'true' : 'false'}
        onClick={() => {
          if (isOpen && !isClosing) {
            closeMenu(false);
          } else {
            openMenu();
          }
        }}
        onKeyDown={handleTriggerKeyDown}
        className="neu-input-shell flex min-h-[48px] w-full cursor-pointer items-center justify-between gap-3 rounded-[16px] border border-[#DDEBFB] px-3.5 text-left transition-shadow focus-visible:outline-none sm:min-h-[52px] sm:px-4"
      >
        <span className="flex min-w-0 flex-1 items-center gap-3">
          <LayoutGrid
            className="h-[18px] w-[18px] shrink-0 text-[#128DF0]"
            fill="#128DF0"
            strokeWidth={1.6}
            aria-hidden="true"
          />
          <span
            className={`truncate text-[14px] font-medium sm:text-[15px] ${
              value ? 'text-[#102342]' : 'text-[#5B7294]'
            }`}
          >
            {value || placeholder}
          </span>
        </span>

        <ChevronDown
          className={`h-[18px] w-[18px] shrink-0 text-[#128DF0] transition-transform duration-200 ${
            isOpen && !isClosing ? 'rotate-180' : ''
          }`}
          strokeWidth={2.4}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div
          ref={listboxRef}
          id={listboxId}
          role="listbox"
          aria-labelledby={labelId}
          tabIndex={-1}
          style={{maxHeight: `${panelMaxHeight}px`}}
          className={`neu-dropdown-panel absolute left-0 right-0 top-[calc(100%+8px)] z-50 overflow-y-auto overscroll-contain rounded-[16px] border border-[#CBE0F7] p-1.5 ${
            isClosing ? 'neu-dropdown-exit' : 'neu-dropdown-enter'
          }`}
        >
          {options.map((option, index) => {
            const isSelected = value === option;
            const isHighlighted = highlightedIndex === index;
            return (
              <button
                key={option}
                id={`${listboxId}-opt-${index}`}
                type="button"
                role="option"
                data-option-index={index}
                aria-selected={isSelected}
                onMouseEnter={() => setHighlightedIndex(index)}
                onClick={() => selectOption(option)}
                className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-[11px] px-3 py-2.5 text-left text-[14px] transition-colors duration-100 sm:px-3.5 sm:text-[15px] ${
                  isSelected
                    ? 'bg-[#E1F0FF] font-bold text-[#128DF0]'
                    : isHighlighted
                      ? 'bg-[#EEF6FE] font-medium text-[#102342]'
                      : 'font-medium text-[#102342] hover:bg-[#EEF6FE]'
                }`}
              >
                <span className="truncate">{option}</span>
                {isSelected && (
                  <Check
                    className="h-4 w-4 shrink-0 text-[#128DF0]"
                    strokeWidth={2.6}
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
