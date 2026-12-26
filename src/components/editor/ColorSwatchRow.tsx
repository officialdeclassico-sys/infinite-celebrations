import React, {useRef} from 'react';
import {ChevronLeft, ChevronRight} from 'lucide-react';
import type {ColorSwatchOption} from '../../utils/editorTypes';

interface ColorSwatchRowProps {
  label: string;
  swatches: readonly ColorSwatchOption[];
  selectedHex: string | null;
  onSelectColor: (hex: string) => void;
}

export const ColorSwatchRow: React.FC<ColorSwatchRowProps> = ({
  label,
  swatches,
  selectedHex,
  onSelectColor,
}) => {
  const scrollerRef = useRef<HTMLDivElement | null>(null);

  const scrollByAmount = (delta: number) => {
    scrollerRef.current?.scrollBy({left: delta, behavior: 'smooth'});
  };

  const normalizedSelected = selectedHex?.toUpperCase() ?? null;

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <span className="text-[12px] font-extrabold tracking-[-0.01em] text-[#0851C9]">
          {label}
        </span>
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => scrollByAmount(-160)}
          aria-label={`Scroll ${label} left`}
          className="editor-scroll-arrow flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px]"
        >
          <ChevronLeft className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
        </button>

        <div
          ref={scrollerRef}
          role="radiogroup"
          aria-label={label}
          className="no-scrollbar flex min-w-0 flex-1 items-center gap-2 overflow-x-auto px-1 py-1.5"
        >
          {swatches.map((swatch) => {
            const isSelected = normalizedSelected === swatch.hex.toUpperCase();
            const isLight =
              swatch.hex.toUpperCase() === '#FFFFFF' ||
              swatch.hex.toUpperCase() === '#FFF4D8';

            return (
              <button
                key={swatch.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                aria-label={`${label}: ${swatch.label}`}
                title={swatch.label}
                data-active={isSelected ? 'true' : 'false'}
                onClick={() => onSelectColor(swatch.hex)}
                style={{backgroundColor: swatch.hex}}
                className={`editor-swatch-btn h-[28px] w-[28px] shrink-0 rounded-[8px] sm:h-[30px] sm:w-[30px] ${
                  isLight ? 'border border-[#D0E2F5]' : 'border border-white/60'
                }`}
              />
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => scrollByAmount(160)}
          aria-label={`Scroll ${label} right`}
          className="editor-scroll-arrow flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px]"
        >
          <ChevronRight className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};
