import React, {useEffect, useRef, useState} from 'react';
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
  TextTransformCase,
} from '../../utils/editorTypes';
import {ColorSwatchRow} from './ColorSwatchRow';
import {FontFamilySelector} from './FontFamilySelector';

interface EditDrawerProps {
  document: DesignDocument;
  selectedElement: CanvasElement | null;
  onAddTextBox: () => void;
  onUpdateText: (patch: Partial<TextElement>) => void;
  onApplyTextColor: (hex: string) => void;
  onApplyElementColor: (hex: string) => void;
  onApplyBackgroundColor: (hex: string) => void;
}

const CASE_OPTIONS: Array<{id: TextTransformCase; label: string; sample: string}> = [
  {id: 'none', label: 'Normal', sample: 'Aa'},
  {id: 'uppercase', label: 'UPPERCASE', sample: 'AA'},
  {id: 'lowercase', label: 'lowercase', sample: 'aa'},
  {id: 'capitalize', label: 'Title Case', sample: 'Aa'},
];

export const EditDrawer: React.FC<EditDrawerProps> = ({
  document,
  selectedElement,
  onAddTextBox,
  onUpdateText,
  onApplyTextColor,
  onApplyElementColor,
  onApplyBackgroundColor,
}) => {
  const [isCaseMenuOpen, setIsCaseMenuOpen] = useState(false);
  const caseMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isCaseMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (caseMenuRef.current && !caseMenuRef.current.contains(e.target as Node)) {
        setIsCaseMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', handleOutside);
    return () => window.removeEventListener('mousedown', handleOutside);
  }, [isCaseMenuOpen]);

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

  const alignments: Array<{id: TextAlign; label: string; icon: React.ReactNode}> = [
    {id: 'left', label: 'Align left', icon: <AlignLeft className="h-[17px] w-[17px]" strokeWidth={2.3} aria-hidden="true" />},
    {id: 'center', label: 'Align center', icon: <AlignCenter className="h-[17px] w-[17px]" strokeWidth={2.3} aria-hidden="true" />},
    {id: 'right', label: 'Align right', icon: <AlignRight className="h-[17px] w-[17px]" strokeWidth={2.3} aria-hidden="true" />},
  ];

  return (
    <section
      aria-label="Edit design controls"
      className="editor-drawer w-full max-h-[44dvh] shrink-0 overflow-y-auto rounded-t-[20px] px-3 pb-2.5 pt-2.5 sm:max-h-[42dvh] sm:px-4"
    >
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-2">
        {/* 1. Text Formatting Toolbar (top row) */}
        <div className="flex items-center justify-between gap-1.5">
          {/* B, I, U, S */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label="Bold"
              aria-pressed={Boolean(activeText?.bold)}
              data-active={activeText?.bold ? 'true' : 'false'}
              onClick={() => onUpdateText({bold: !activeText?.bold})}
              className="editor-format-btn flex h-[32px] w-[34px] items-center justify-center rounded-[8px] text-[14px] font-black sm:w-[38px]"
            >
              B
            </button>

            <button
              type="button"
              aria-label="Italic"
              aria-pressed={Boolean(activeText?.italic)}
              data-active={activeText?.italic ? 'true' : 'false'}
              onClick={() => onUpdateText({italic: !activeText?.italic})}
              className="editor-format-btn flex h-[32px] w-[34px] items-center justify-center rounded-[8px] font-serif text-[15px] font-bold italic sm:w-[38px]"
            >
              I
            </button>

            <button
              type="button"
              aria-label="Underline"
              aria-pressed={Boolean(activeText?.underline)}
              data-active={activeText?.underline ? 'true' : 'false'}
              onClick={() => onUpdateText({underline: !activeText?.underline})}
              className="editor-format-btn flex h-[32px] w-[34px] items-center justify-center rounded-[8px] text-[14px] font-bold underline underline-offset-2 sm:w-[38px]"
            >
              U
            </button>

            <button
              type="button"
              aria-label="Strikethrough"
              aria-pressed={Boolean(activeText?.strikethrough)}
              data-active={activeText?.strikethrough ? 'true' : 'false'}
              onClick={() =>
                onUpdateText({strikethrough: !activeText?.strikethrough})
              }
              className="editor-format-btn flex h-[32px] w-[34px] items-center justify-center rounded-[8px] text-[14px] font-bold line-through sm:w-[38px]"
            >
              S
            </button>
          </div>

          <span aria-hidden="true" className="h-5 w-px shrink-0 bg-[#C7DBF2]" />

          {/* Aa Text Case Dropdown */}
          <div ref={caseMenuRef} className="relative">
            <button
              type="button"
              aria-label="Text capitalization"
              aria-expanded={isCaseMenuOpen}
              onClick={() => setIsCaseMenuOpen((prev) => !prev)}
              className="editor-format-btn flex h-[32px] items-center justify-center gap-0.5 rounded-[8px] px-2.5 text-[12.5px] font-extrabold"
            >
              <span>Aa</span>
              <ChevronDown className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
            </button>

            {isCaseMenuOpen ? (
              <div
                role="menu"
                className="absolute right-0 top-[36px] z-40 w-[132px] rounded-[10px] border border-[#CFE2F7] bg-white p-1 shadow-lg"
              >
                {CASE_OPTIONS.map((opt) => {
                  const selected = (activeText?.textCase ?? 'none') === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        onUpdateText({textCase: opt.id});
                        setIsCaseMenuOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-[7px] px-2.5 py-1.5 text-[11.5px] font-bold ${
                        selected
                          ? 'bg-[#DCEEFF] text-[#0551C5]'
                          : 'text-[#102342] hover:bg-[#F2F8FF]'
                      }`}
                    >
                      <span>{opt.label}</span>
                      <span className="text-[10.5px] opacity-70">{opt.sample}</span>
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>

          {/* Grouped Alignment Buttons */}
          <div className="editor-format-btn flex h-[32px] items-center overflow-hidden rounded-[8px] p-0.5">
            {alignments.map((align) => {
              const isSelected = (activeText?.textAlign ?? 'center') === align.id;
              return (
                <button
                  key={align.id}
                  type="button"
                  aria-label={align.label}
                  aria-pressed={isSelected}
                  onClick={() => onUpdateText({textAlign: align.id})}
                  className={`flex h-full w-[30px] items-center justify-center rounded-[6px] transition-colors sm:w-[34px] ${
                    isSelected
                      ? 'bg-[#C9E3FE] text-[#0550C2] shadow-inner'
                      : 'text-[#0A58CC] hover:bg-[#E7F2FE]'
                  }`}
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
