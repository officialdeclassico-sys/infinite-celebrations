import React, {useEffect, useRef, useState} from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Copy,
  Film,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {MAX_PAGES_PER_DESIGN} from '../../utils/editorPages';
import type {CanvasElement, CanvasPage, ShapeElement} from '../../utils/editorTypes';
import {getFontCssStack} from '../../utils/googleFontsCatalog';
import {getBackgroundCss} from './DesignCanvas';

interface PageSelectorProps {
  pages: CanvasPage[];
  activePageId: string;
  isExpanded: boolean;
  onToggleExpanded: () => void;
  onSelectPage: (pageId: string) => void;
  onAddPage: () => void;
  onAddGamePage?: (gameType: 'balloon-burst' | 'scratch-card') => void;
  onDuplicatePage: (pageId: string) => void;
  onDeletePage: (pageId: string) => void;
  onReorderPages: (fromIndex: number, toIndex: number) => void;
}

function renderMiniShape(el: ShapeElement) {
  switch (el.kind) {
    case 'heart-glossy':
    case 'heart-flat':
      return (
        <svg viewBox="0 0 100 90" className="h-full w-full">
          <path
            d="M50 84 C46 80 8 56 8 28 C8 12 20 3 34 3 C42 3 47 8 50 15 C53 8 58 3 66 3 C80 3 92 12 92 28 C92 56 54 80 50 84 Z"
            fill={el.color}
          />
        </svg>
      );
    case 'cloud-scallop':
      return (
        <svg viewBox="0 0 400 72" preserveAspectRatio="none" className="h-full w-full">
          <path
            d="M0 72 L0 24 Q24 6 50 28 Q76 48 106 34 Q138 22 162 46 Q200 66 238 44 Q266 26 298 38 Q332 48 358 24 Q380 8 400 22 L400 72 Z"
            fill={el.color}
            opacity="0.9"
          />
        </svg>
      );
    case 'divider-line':
      return (
        <svg viewBox="0 0 240 28" className="h-full w-full">
          <line x1="0" y1="14" x2="240" y2="14" stroke={el.color} strokeWidth="6" strokeOpacity="0.85" />
        </svg>
      );
    case 'sparkle-star':
      return (
        <svg viewBox="0 0 100 100" className="h-full w-full">
          <path
            d="M50 4 L60 38 L96 50 L60 62 L50 96 L40 62 L4 50 L40 38 Z"
            fill={el.color}
          />
        </svg>
      );
    case 'balloon':
      return (
        <svg viewBox="0 0 100 128" className="h-full w-full">
          <ellipse cx="50" cy="48" rx="34" ry="42" fill={el.color} />
        </svg>
      );
    case 'badge-pill':
      return <div className="h-full w-full rounded-full" style={{backgroundColor: el.color}} />;
    case 'circle-glow':
      return (
        <div
          className="h-full w-full rounded-full"
          style={{background: `radial-gradient(circle, ${el.color} 0%, transparent 72%)`}}
        />
      );
  }
}

function renderMiniElement(el: CanvasElement) {
  if (el.visible === false) return null;
  const baseStyle: React.CSSProperties = {
    position: 'absolute',
    left: `${el.x}%`,
    top: `${el.y}%`,
    width: `${el.width}%`,
    height: `${el.height}%`,
    transform: el.rotation ? `rotate(${el.rotation}deg)` : undefined,
    opacity: el.opacity,
    zIndex: el.zIndex,
    pointerEvents: 'none',
  };

  if (el.type === 'text') {
    const scaledPx = Math.max(3, Math.min(11, el.fontSize * 0.165));
    return (
      <div
        key={el.id}
        style={{
          ...baseStyle,
          color: el.color,
          fontFamily: getFontCssStack(el.fontFamily),
          fontSize: `${scaledPx}px`,
          fontWeight: el.bold ? 800 : el.fontWeight,
          fontStyle: el.italic ? 'italic' : 'normal',
          textDecoration: el.underline ? 'underline' : 'none',
          textAlign: el.textAlign,
          lineHeight: 1.1,
          display: 'flex',
          alignItems: 'center',
          justifyContent:
            el.textAlign === 'left'
              ? 'flex-start'
              : el.textAlign === 'right'
                ? 'flex-end'
                : 'center',
          overflow: 'hidden',
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
        }}
      >
        <span className="w-full truncate">{el.content}</span>
      </div>
    );
  }

  if (el.type === 'image') {
    return (
      <div
        key={el.id}
        style={baseStyle}
        className={
          el.frameStyle === 'polaroid'
            ? 'bg-white p-[1.5px] pb-[3.5px] shadow-sm'
            : el.frameStyle === 'circle'
              ? 'overflow-hidden rounded-full'
              : 'overflow-hidden rounded-[2px]'
        }
      >
        <img
          src={el.src}
          alt=""
          draggable={false}
          className="h-full w-full"
          style={{
            objectFit: el.fit,
            objectPosition: `${el.cropX}% ${el.cropY}%`,
          }}
        />
      </div>
    );
  }

  if (el.type === 'video') {
    return (
      <div
        key={el.id}
        style={baseStyle}
        className="flex items-center justify-center rounded-[2px] bg-[#0F2445]/80 text-white"
      >
        <Film className="h-2.5 w-2.5" aria-hidden="true" />
      </div>
    );
  }

  return (
    <div key={el.id} style={baseStyle}>
      {renderMiniShape(el)}
    </div>
  );
}

export const PageSelector: React.FC<PageSelectorProps> = ({
  pages,
  activePageId,
  isExpanded,
  onToggleExpanded,
  onSelectPage,
  onAddPage,
  onAddGamePage,
  onDuplicatePage,
  onDeletePage,
  onReorderPages,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const activeIndex = Math.max(
    0,
    pages.findIndex((p) => p.id === activePageId),
  );
  const canAddMore = pages.length < MAX_PAGES_PER_DESIGN;
  const canDelete = pages.length > 1;
  const confirmDeletePageNumber =
    confirmDeleteId !== null
      ? pages.findIndex((p) => p.id === confirmDeleteId) + 1
      : 0;

  // Scroll newly added/duplicated thumbnail into view smoothly when expanded
  useEffect(() => {
    if (!isExpanded || !scrollContainerRef.current) return;
    const container = scrollContainerRef.current;
    const activeNode = container.querySelector<HTMLElement>('[aria-selected="true"]');
    if (activeNode) {
      activeNode.scrollIntoView({behavior: 'smooth', block: 'nearest', inline: 'nearest'});
    }
  }, [activePageId, isExpanded, pages.length]);

  const handleAddClick = () => {
    onAddPage();
    window.setTimeout(() => {
      if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTo({
          left: scrollContainerRef.current.scrollWidth,
          behavior: 'smooth',
        });
      }
    }, 60);
  };

  const handleDrop = (targetIndex: number) => {
    if (dragIndex !== null && dragIndex !== targetIndex) {
      onReorderPages(dragIndex, targetIndex);
    }
    setDragIndex(null);
    setDragOverIndex(null);
  };

  return (
    <>
      <div
        data-export-ignore="true"
        className="relative z-20 w-full shrink-0"
      >
        {/* Extreme-right compact neumorphic chevron toggle flush above the selector/bottom nav */}
        <button
          type="button"
          onClick={onToggleExpanded}
          aria-expanded={isExpanded}
          aria-controls="editor-page-selector-panel"
          aria-label={isExpanded ? 'Collapse page selector' : 'Expand page selector'}
          title={isExpanded ? 'Hide pages' : `Show pages (${pages.length})`}
          className="absolute bottom-full right-2.5 z-30 flex h-[24px] w-[38px] items-center justify-center rounded-t-[10px] border border-b-0 border-white/95 bg-gradient-to-b from-[#F6FAFF] to-[#E4EFFC] text-[#0A58CC] shadow-[0_-4px_10px_-3px_rgba(16,35,66,0.18)] transition-colors hover:from-white hover:to-[#DCEBFF] active:scale-[0.96] sm:right-4"
        >
          {isExpanded ? (
            <ChevronDown className="h-4 w-4" strokeWidth={2.7} aria-hidden="true" />
          ) : (
            <ChevronUp className="h-4 w-4" strokeWidth={2.7} aria-hidden="true" />
          )}
        </button>

        {/* Smooth collapsible panel (0px height when collapsed — reserves ZERO vertical space) */}
        <div
          id="editor-page-selector-panel"
          aria-hidden={!isExpanded}
          className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
            isExpanded ? 'grid-rows-[1fr] opacity-100' : 'pointer-events-none grid-rows-[0fr] opacity-0'
          }`}
        >
          <div className="min-h-0 overflow-hidden">
            <section
              aria-label="Pages"
              className="w-full border-t border-white/85 bg-gradient-to-b from-[#F0F6FD]/98 to-[#E6F0FB]/98 px-2.5 py-2 shadow-[0_-4px_14px_-8px_rgba(16,35,66,0.16)] sm:px-4"
            >
              <div className="mx-auto flex w-full max-w-2xl items-center gap-2">
                {/* Horizontally scrollable page thumbnail strip */}
                <div
                  ref={scrollContainerRef}
                  className="no-scrollbar flex min-w-0 flex-1 items-center gap-2 overflow-x-auto py-0.5 pl-0.5 pr-1"
                  role="listbox"
                  aria-label="Canvas pages"
                >
                  {pages.map((page, index) => {
                    const isActive = page.id === activePageId;
                    const isDropTarget = dragOverIndex === index && dragIndex !== index;
                    const sorted = [...page.elements].sort((a, b) => a.zIndex - b.zIndex);
                    const isBlank = sorted.length === 0;

                    return (
                      <div
                        key={page.id}
                        role="option"
                        aria-selected={isActive}
                        draggable={isExpanded}
                        onDragStart={(e) => {
                          setDragIndex(index);
                          e.dataTransfer.effectAllowed = 'move';
                          e.dataTransfer.setData('text/plain', String(index));
                        }}
                        onDragOver={(e) => {
                          e.preventDefault();
                          e.dataTransfer.dropEffect = 'move';
                          if (dragOverIndex !== index) setDragOverIndex(index);
                        }}
                        onDragLeave={() => {
                          if (dragOverIndex === index) setDragOverIndex(null);
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          handleDrop(index);
                        }}
                        onDragEnd={() => {
                          setDragIndex(null);
                          setDragOverIndex(null);
                        }}
                        className={`group relative shrink-0 transition-transform ${
                          dragIndex === index ? 'scale-95 opacity-60' : ''
                        } ${isDropTarget ? 'translate-x-0.5' : ''}`}
                      >
                        <button
                          type="button"
                          tabIndex={isExpanded ? 0 : -1}
                          onClick={() => onSelectPage(page.id)}
                          aria-label={`Select page ${index + 1}`}
                          aria-current={isActive ? 'page' : undefined}
                          className={`relative block aspect-[3/4] w-[50px] overflow-hidden rounded-[9px] transition-all sm:w-[56px] ${
                            isActive
                              ? 'ring-2 ring-[#0B7AF4] ring-offset-1 ring-offset-[#EDF4FC] shadow-[0_6px_14px_-6px_rgba(11,122,244,0.55)]'
                              : isDropTarget
                                ? 'ring-2 ring-dashed ring-[#0B7AF4]'
                                : 'border border-[#C9DCF2] shadow-[0_3px_10px_-6px_rgba(16,35,66,0.28)] hover:border-[#8DBEF5]'
                          }`}
                        >
                          <div
                            style={getBackgroundCss(page)}
                            className="relative flex h-full w-full items-center justify-center overflow-hidden"
                          >
                            {page.pageType === 'balloon-burst' ? (
                              <div className="flex h-full w-full flex-col items-center justify-center gap-0.5 bg-gradient-to-b from-[#EAF3FE] to-[#FFE7F1] px-1 text-center">
                                <span className="text-[18px] leading-none" aria-hidden="true">🎈</span>
                                <span className="text-[7px] font-extrabold leading-tight text-[#0A58CC]">
                                  Balloons
                                </span>
                              </div>
                            ) : page.pageType === 'scratch-card' ? (
                              <div className="flex h-full w-full flex-col items-center justify-center gap-0.5 bg-gradient-to-br from-[#F7DC79] via-[#E5B842] to-[#FCE89C] px-1 text-center">
                                <span className="text-[17px] leading-none" aria-hidden="true">🎟️</span>
                                <span className="text-[7px] font-extrabold leading-tight text-[#5B3D00]">
                                  Scratch
                                </span>
                              </div>
                            ) : isBlank ? (
                              <span className="text-[8.5px] font-bold tracking-wide text-[#94A9C4]">
                                Blank
                              </span>
                            ) : (
                              sorted.map((el) => renderMiniElement(el))
                            )}
                          </div>

                          {/* Page number badge */}
                          <span
                            className={`absolute bottom-1 left-1 flex h-[17px] min-w-[17px] items-center justify-center rounded-[5px] px-1 text-[10px] font-extrabold leading-none tabular-nums shadow-sm ${
                              isActive
                                ? 'bg-[#0B7AF4] text-white'
                                : 'bg-[#0F4CA8]/90 text-white'
                            }`}
                          >
                            {index + 1}
                          </span>
                        </button>
                      </div>
                    );
                  })}

                  {/* Final dashed Add Page tile */}
                  <button
                    type="button"
                    tabIndex={isExpanded ? 0 : -1}
                    onClick={handleAddClick}
                    disabled={!canAddMore}
                    aria-label="Add page"
                    title={canAddMore ? 'Add blank page' : `Maximum ${MAX_PAGES_PER_DESIGN} pages`}
                    className="flex aspect-[3/4] h-[66px] w-[62px] shrink-0 flex-col items-center justify-center gap-0.5 rounded-[10px] border-2 border-dashed border-[#A0C4EC] bg-white/65 text-[#0B7AF4] transition-colors hover:border-[#0B7AF4] hover:bg-[#EBF4FE] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-45 sm:h-[75px] sm:w-[68px]"
                  >
                    <Plus className="h-4.5 w-4.5" strokeWidth={2.5} aria-hidden="true" />
                    <span className="text-[9.5px] font-bold leading-tight tracking-[-0.01em] text-[#0B7AF4]">
                      Add Page
                    </span>
                  </button>

                  {onAddGamePage ? (
                    <div className="flex shrink-0 flex-col gap-1">
                      <button
                        type="button"
                        tabIndex={isExpanded ? 0 : -1}
                        disabled={!canAddMore}
                        onClick={() => onAddGamePage('balloon-burst')}
                        title="Add Balloon Burst game page"
                        className="flex h-[31px] items-center gap-1 rounded-[8px] border border-[#FBCFE8] bg-[#FFF0F6] px-2 text-[9.5px] font-extrabold text-[#BE185D] transition-colors hover:bg-[#FCE7F3] disabled:opacity-40 sm:h-[35px]"
                      >
                        <span aria-hidden="true">🎈</span>
                        <span>+ Balloons</span>
                      </button>
                      <button
                        type="button"
                        tabIndex={isExpanded ? 0 : -1}
                        disabled={!canAddMore}
                        onClick={() => onAddGamePage('scratch-card')}
                        title="Add Scratch Card game page"
                        className="flex h-[31px] items-center gap-1 rounded-[8px] border border-[#FDE68A] bg-[#FFFBEB] px-2 text-[9.5px] font-extrabold text-[#92400E] transition-colors hover:bg-[#FEF3C7] disabled:opacity-40 sm:h-[35px]"
                      >
                        <span aria-hidden="true">🎟️</span>
                        <span>+ Scratch</span>
                      </button>
                    </div>
                  ) : null}
                </div>

                {/* Compact active-page controls (touch-friendly reorder, duplicate, delete) */}
                <div className="flex shrink-0 flex-col items-center gap-1 border-l border-[#CFE1F5] pl-2">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      tabIndex={isExpanded ? 0 : -1}
                      aria-label="Move page left"
                      title="Move page left"
                      disabled={activeIndex <= 0}
                      onClick={() => onReorderPages(activeIndex, activeIndex - 1)}
                      className="editor-format-btn flex h-[25px] w-[25px] items-center justify-center rounded-[7px] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" strokeWidth={2.4} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      tabIndex={isExpanded ? 0 : -1}
                      aria-label="Move page right"
                      title="Move page right"
                      disabled={activeIndex >= pages.length - 1}
                      onClick={() => onReorderPages(activeIndex, activeIndex + 1)}
                      className="editor-format-btn flex h-[25px] w-[25px] items-center justify-center rounded-[7px] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ChevronRight className="h-3.5 w-3.5" strokeWidth={2.4} aria-hidden="true" />
                    </button>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      tabIndex={isExpanded ? 0 : -1}
                      aria-label="Duplicate current page"
                      title="Duplicate page"
                      disabled={!canAddMore}
                      onClick={() => onDuplicatePage(activePageId)}
                      className="editor-format-btn flex h-[25px] w-[25px] items-center justify-center rounded-[7px] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Copy className="h-3 w-3" strokeWidth={2.3} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      tabIndex={isExpanded ? 0 : -1}
                      aria-label="Delete current page"
                      title={canDelete ? 'Delete page' : 'At least one page is required'}
                      disabled={!canDelete}
                      onClick={() => setConfirmDeleteId(activePageId)}
                      className="flex h-[25px] w-[25px] items-center justify-center rounded-[7px] border border-[#FECACA] bg-[#FEF2F2] text-[#DC2626] transition-colors hover:bg-[#FEE2E2] disabled:cursor-not-allowed disabled:border-[#D4E6FA] disabled:bg-white/60 disabled:text-[#94A3B8]"
                    >
                      <Trash2 className="h-3 w-3" strokeWidth={2.3} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* Custom In-App Confirmation Modal for Page Deletion */}
      {confirmDeleteId !== null ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirm delete page"
          onClick={() => setConfirmDeleteId(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#102342]/45 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xs rounded-[18px] border border-white/90 bg-gradient-to-b from-[#F5FAFF] to-[#E8F1FC] p-4 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-[15px] font-extrabold text-[#0851C9]">
                Delete Page {confirmDeletePageNumber}?
              </h3>
              <button
                type="button"
                aria-label="Cancel"
                onClick={() => setConfirmDeleteId(null)}
                className="editor-icon-btn flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-1.5 text-[12px] font-medium leading-relaxed text-[#4C6282]">
              This will remove Page {confirmDeletePageNumber} and its elements from your design. You can still use Undo to bring it back.
            </p>
            <div className="mt-4 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                className="editor-format-btn h-9 rounded-[9px] px-3.5 text-[12px] font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const idToDelete = confirmDeleteId;
                  setConfirmDeleteId(null);
                  onDeletePage(idToDelete);
                }}
                className="h-9 rounded-[9px] bg-[#DC2626] px-3.5 text-[12px] font-extrabold text-white shadow-sm transition-colors hover:bg-[#B91C1C]"
              >
                Delete Page
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
};
