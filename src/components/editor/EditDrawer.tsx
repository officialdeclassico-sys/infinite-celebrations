import React from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ChevronDown,
  Plus,
} from 'lucide-react';
import {
  BACKGROUND_COLOR_SWATCHES,
  ELEMENT_COLOR_SWATCHES,
  TEXT_COLOR_SWATCHES,
} from '../../utils/editorPresets';
import type {
  CanvasElement,
  DesignDocument,
  ShapeElement,
  TextAlign,
  TextElement,
} from '../../utils/editorTypes';
import {ColorSwatchRow} from './ColorSwatchRow';
import {FontFamilySelector} from './FontFamilySelector';

export const MIN_TEXT_FONT_SIZE = 8;
export const MAX_TEXT_FONT_SIZE = 200;

export function clampTextFontSize(size: number): number {
  return Math.min(MAX_TEXT_FONT_SIZE, Math.max(MIN_TEXT_FONT_SIZE, Math.round(size)));
}

interface EditDrawerProps {
  document: DesignDocument;
  selectedElement: CanvasElement | null;
  onClose: () => void;
  onAddTextBox: () => void;
  onUpdateText: (patch: Partial<TextElement>) => void;
  onApplyTextColor: (hex: string) => void;
  onApplyElementColor: (hex: string) => void;
  onApplyBackgroundColor: (hex: string) => void;
}

export const EditDrawer: React.FC<EditDrawerProps> = ({
  document,
  selectedElement,
  onClose,
  onAddTextBox,
  onUpdateText,
  onApplyTextColor,
  onApplyElementColor,
  onApplyBackgroundColor,
}) => {
  // Target selected text element, falling back to first text element for immediate responsiveness
  const activeText: TextElement | null =
    selectedElement?.type === 'text'
      ? selectedElement
      : (document.elements.find((el): el is TextElement => el.type === 'text') ?? null);

  const activeShape: ShapeElement | null =
    selectedElement?.type === 'shape' && selectedElement.colorable
      ? selectedElement
      : (document.elements.find(
          (el): el is ShapeElement => el.type === 'shape' && el.colorable && el.kind !== 'divider-line',
        ) ?? null);

  const currentFontSize = clampTextFontSize(activeText?.fontSize ?? 16);
  const isAtMinFontSize = currentFontSize <= MIN_TEXT_FONT_SIZE;
  const isAtMaxFontSize = currentFontSize >= MAX_TEXT_FONT_SIZE;

  const handleDecreaseFontSize = () => {
    if (!activeText) return;
    const nextSize = clampTextFontSize(activeText.fontSize - 1);
    if (nextSize !== activeText.fontSize) {
      onUpdateText({fontSize: nextSize});
    }
  };

  const handleIncreaseFontSize = () => {
    if (!activeText) return;
    const nextSize = clampTextFontSize(activeText.fontSize + 1);
    if (nextSize !== activeText.fontSize) {
      onUpdateText({fontSize: nextSize});
    }
  };

  const alignments: Array<{id: TextAlign; label: string; icon: React.ReactNode}> = [
    {id: 'left', label: 'Align left', icon: <AlignLeft className="h-[17px] w-[17px]" strokeWidth={2.3} aria-hidden="true" />},
    {id: 'center', label: 'Align center', icon: <AlignCenter className="h-[17px] w-[17px]" strokeWidth={2.3} aria-hidden="true" />},
    {id: 'right', label: 'Align right', icon: <AlignRight className="h-[17px] w-[17px]" strokeWidth={2.3} aria-hidden="true" />},
  ];

  return (
    <section
      aria-label="Edit design controls"
      className="editor-drawer w-full max-h-[36dvh] shrink-0 overflow-y-auto rounded-t-[20px] px-3 pb-7 pt-1.5 sm:max-h-[38dvh] sm:px-4"
    >
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-2">
        {/* Compact Drawer Header / Close Control */}
        <div className="flex items-center justify-between pt-0.5">
          <span className="text-[11px] font-extrabold tracking-[-0.01em] text-[#0851C9]">
            Edit Tools
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close edit drawer"
            title="Close Edit Drawer"
            className="editor-format-btn flex h-6 w-7 items-center justify-center rounded-[7px]"
          >
            <ChevronDown className="h-4 w-4" strokeWidth={2.6} aria-hidden="true" />
          </button>
        </div>

        {/* 1. Text Formatting Toolbar: B, I, U, A−, A+, Left, Center, Right */}
        <div className="flex items-center justify-between gap-1 sm:gap-1.5">
          {/* Bold, Italic, Underline */}
          <div className="flex items-center gap-1 sm:gap-1.5">
            <button
              type="button"
              aria-label="Bold"
              title="Bold"
              aria-pressed={Boolean(activeText?.bold)}
              data-active={activeText?.bold ? 'true' : 'false'}
              onClick={() => onUpdateText({bold: !activeText?.bold})}
              className="editor-format-btn flex h-[32px] w-[31px] items-center justify-center rounded-[8px] text-[14px] font-black sm:w-[38px]"
            >
              B
            </button>

            <button
              type="button"
              aria-label="Italic"
              title="Italic"
              aria-pressed={Boolean(activeText?.italic)}
              data-active={activeText?.italic ? 'true' : 'false'}
              onClick={() => onUpdateText({italic: !activeText?.italic})}
              className="editor-format-btn flex h-[32px] w-[31px] items-center justify-center rounded-[8px] font-serif text-[15px] font-bold italic sm:w-[38px]"
            >
              I
            </button>

            <button
              type="button"
              aria-label="Underline"
              title="Underline"
              aria-pressed={Boolean(activeText?.underline)}
              data-active={activeText?.underline ? 'true' : 'false'}
              onClick={() => onUpdateText({underline: !activeText?.underline})}
              className="editor-format-btn flex h-[32px] w-[31px] items-center justify-center rounded-[8px] text-[14px] font-bold underline underline-offset-2 sm:w-[38px]"
            >
              U
            </button>
          </div>

          <span aria-hidden="true" className="h-5 w-px shrink-0 bg-[#C7DBF2]" />

          {/* Text Size Decrease (A−) & Increase (A+) */}
          <div className="flex items-center gap-1 sm:gap-1.5">
            <button
              type="button"
              aria-label="Decrease Text Size"
              title="Decrease Text Size"
              disabled={!activeText || isAtMinFontSize}
              onClick={handleDecreaseFontSize}
              className="editor-format-btn flex h-[32px] w-[34px] items-center justify-center rounded-[8px] text-[12.5px] font-extrabold disabled:cursor-not-allowed disabled:opacity-45 sm:w-[42px] sm:text-[13px]"
            >
              A−
            </button>

            <button
              type="button"
              aria-label="Increase Text Size"
              title="Increase Text Size"
              disabled={!activeText || isAtMaxFontSize}
              onClick={handleIncreaseFontSize}
              className="editor-format-btn flex h-[32px] w-[34px] items-center justify-center rounded-[8px] text-[12.5px] font-extrabold disabled:cursor-not-allowed disabled:opacity-45 sm:w-[42px] sm:text-[13px]"
            >
              A+
            </button>
          </div>

          <span aria-hidden="true" className="h-5 w-px shrink-0 bg-[#C7DBF2]" />

          {/* Left, Center, Right Alignment */}
          <div className="flex items-center gap-1">
            {alignments.map((align) => {
              const isSelected = (activeText?.textAlign ?? 'center') === align.id;
              return (
                <button
                  key={align.id}
                  type="button"
                  aria-label={align.label}
                  title={align.label}
                  aria-pressed={isSelected}
                  data-active={isSelected ? 'true' : 'false'}
                  onClick={() => onUpdateText({textAlign: align.id})}
                  className="editor-format-btn flex h-[32px] w-[31px] items-center justify-center rounded-[8px] sm:w-[36px]"
                >
                  {align.icon}
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. + Add Text Box — STRICTLY immediately AFTER formatting toolbar & ABOVE Font Family */}
        <button
          type="button"
          onClick={onAddTextBox}
          className="editor-add-text-btn flex h-[36px] w-full items-center justify-center gap-1.5 rounded-[10px] text-[13px] font-extrabold tracking-[-0.01em]"
        >
          <Plus className="h-[18px] w-[18px]" strokeWidth={2.8} aria-hidden="true" />
          <span>Add Text Box</span>
        </button>

        {/* 3. Font Family (100 Google Fonts with horizontal arrows + search) */}
        <FontFamilySelector
          selectedFont={activeText?.fontFamily ?? 'Poppins'}
          onSelectFont={(fontFamily) => onUpdateText({fontFamily})}
        />

        {/* 4. Text Color */}
        <ColorSwatchRow
          label="Text Color"
          swatches={TEXT_COLOR_SWATCHES}
          selectedHex={activeText?.color ?? null}
          onSelectColor={onApplyTextColor}
        />

        {/* 5. Elements Colour */}
        <ColorSwatchRow
          label="Elements Colour"
          swatches={ELEMENT_COLOR_SWATCHES}
          selectedHex={activeShape?.color ?? null}
          onSelectColor={onApplyElementColor}
        />

        {/* 6. Background Colour */}
        <ColorSwatchRow
          label="Background Colour"
          swatches={BACKGROUND_COLOR_SWATCHES}
          selectedHex={document.background.color}
          onSelectColor={onApplyBackgroundColor}
        />
      </div>
    </section>
  );
};
