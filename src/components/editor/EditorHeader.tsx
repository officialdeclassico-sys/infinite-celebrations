import React from 'react';
import {ChevronLeft, Redo2, Undo2} from 'lucide-react';
import {NeumorphicPressable} from '../NeumorphicPressable';

interface EditorHeaderProps {
  title: string;
  canUndo: boolean;
  canRedo: boolean;
  saveStatus?: 'saved' | 'saving' | 'offline' | null;
  onBack: () => void;
  onUndo: () => void;
  onRedo: () => void;
}

export const EditorHeader: React.FC<EditorHeaderProps> = ({
  title,
  canUndo,
  canRedo,
  saveStatus,
  onBack,
  onUndo,
  onRedo,
}) => {
  return (
    <header className="flex h-[54px] shrink-0 items-center justify-between gap-2 px-3 sm:h-[58px] sm:px-5">
      <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
        <NeumorphicPressable
          onActivate={onBack}
          aria-label="Go back"
          className="page-header-back-btn neu-interactive shrink-0"
        >
          <ChevronLeft
            className="page-header-back-icon"
            strokeWidth={2.5}
            aria-hidden="true"
          />
        </NeumorphicPressable>

        <div className="min-w-0 flex-1">
          <h1 className="truncate text-[16px] font-extrabold leading-tight tracking-[-0.015em] text-[#0851C9] sm:text-[18px]">
            {title}
          </h1>
          {saveStatus ? (
            <span className="sr-only" aria-live="polite">
              {saveStatus === 'saving'
                ? 'Saving draft'
                : saveStatus === 'offline'
                  ? 'Saved offline'
                  : 'All changes saved'}
            </span>
          ) : null}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          aria-label="Undo"
          title="Undo"
          className="editor-icon-btn flex h-9 w-9 items-center justify-center rounded-full disabled:cursor-not-allowed disabled:opacity-45 sm:h-10 sm:w-10"
        >
          <Undo2 className="h-[18px] w-[18px]" strokeWidth={2.4} aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onRedo}
          disabled={!canRedo}
          aria-label="Redo"
          title="Redo"
          className="editor-icon-btn flex h-9 w-9 items-center justify-center rounded-full disabled:cursor-not-allowed disabled:opacity-45 sm:h-10 sm:w-10"
        >
          <Redo2 className="h-[18px] w-[18px]" strokeWidth={2.4} aria-hidden="true" />
        </button>
      </div>
    </header>
  );
};
