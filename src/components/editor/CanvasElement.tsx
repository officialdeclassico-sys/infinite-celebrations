import React, {useEffect, useRef, useState} from 'react';
import {Copy, Layers, RotateCw, Trash2} from 'lucide-react';
import type {CanvasElement as CanvasElementModel, ShapeElement} from '../../utils/editorTypes';
import {getFontCssStack} from '../../utils/googleFontsCatalog';

interface CanvasElementProps {
  element: CanvasElementModel;
  isSelected: boolean;
  isEditingText: boolean;
  interactive: boolean;
  canvasWidthPx: number;
  canvasRef: React.RefObject<HTMLDivElement | null>;
  onSelect: (id: string) => void;
  onStartEditText: (id: string) => void;
  onEndEditText: () => void;
  onPreviewUpdate: (id: string, patch: Partial<CanvasElementModel>) => void;
  onCommitUpdate: (id: string, patch: Partial<CanvasElementModel>) => void;
  onDelete: (id: string) => void;
  onDuplicate: (id: string) => void;
  onBringForward: (id: string) => void;
}

function renderShapeSvg(el: ShapeElement) {
  const gradId = `ic-grad-${el.id}`;
  const highlightId = `ic-spec-${el.id}`;

  switch (el.kind) {
    case 'heart-glossy':
      return (
        <svg viewBox="0 0 120 105" className="h-full w-full overflow-visible drop-shadow-[0_6px_12px_rgba(125,0,36,0.28)]">
          <defs>
            <radialGradient id={gradId} cx="36%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#FF9EC0" />
              <stop offset="32%" stopColor={el.color} />
              <stop offset="88%" stopColor={el.color} />
              <stop offset="100%" stopColor="#9E0530" />
            </radialGradient>
            <linearGradient id={highlightId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M60 98 C55 94 10 66 10 34 C10 15 25 4 41 4 C51 4 57 10 60 18 C63 10 69 4 79 4 C95 4 110 15 110 34 C110 66 65 94 60 98 Z"
            fill={`url(#${gradId})`}
          />
          <ellipse cx="34" cy="24" rx="14" ry="8" transform="rotate(-24 34 24)" fill={`url(#${highlightId})`} />
          <ellipse cx="86" cy="24" rx="7" ry="4" transform="rotate(24 86 24)" fill="#FFFFFF" fillOpacity="0.45" />
        </svg>
      );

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
            opacity="0.88"
          />
          <path
            d="M0 72 L0 44 Q32 24 66 44 Q100 64 134 50 Q168 38 202 58 Q236 70 272 52 Q308 34 344 46 Q372 54 400 38 L400 72 Z"
            fill={el.secondaryColor ?? el.color}
            opacity="0.58"
          />
        </svg>
      );

    case 'divider-line':
      return (
        <svg viewBox="0 0 240 28" className="h-full w-full">
          <line x1="0" y1="14" x2="96" y2="14" stroke={el.color} strokeWidth="2" strokeOpacity="0.85" />
          <path
            d="M120 25 C118.5 23.6 105 15.2 105 7.4 C105 3.1 108.4 0.8 112.4 0.8 C115.2 0.8 118 2.4 120 5.3 C122 2.4 124.8 0.8 127.6 0.8 C131.6 0.8 135 3.1 135 7.4 C135 15.2 121.5 23.6 120 25 Z"
            fill={el.color}
          />
          <line x1="144" y1="14" x2="240" y2="14" stroke={el.color} strokeWidth="2" strokeOpacity="0.85" />
        </svg>
      );

    case 'sparkle-star':
      return (
        <svg viewBox="0 0 100 100" className="h-full w-full drop-shadow-sm">
          <path
            d="M50 4 L60 38 L96 50 L60 62 L50 96 L40 62 L4 50 L40 38 Z"
            fill={el.color}
          />
          <circle cx="50" cy="50" r="10" fill={el.secondaryColor ?? '#FFFFFF'} fillOpacity="0.55" />
        </svg>
      );

    case 'balloon':
      return (
        <svg viewBox="0 0 100 128" className="h-full w-full drop-shadow-md">
          <defs>
            <radialGradient id={gradId} cx="35%" cy="28%" r="68%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.7" />
              <stop offset="30%" stopColor={el.color} />
              <stop offset="100%" stopColor={el.color} />
            </radialGradient>
          </defs>
          <path d="M50 92 Q45 108 52 124" fill="none" stroke="#FFFFFF" strokeOpacity="0.75" strokeWidth="2" />
          <ellipse cx="50" cy="48" rx="34" ry="42" fill={`url(#${gradId})`} />
          <path d="M45 89 L55 89 L50 96 Z" fill={el.color} />
          <ellipse cx="36" cy="30" rx="8" ry="14" transform="rotate(-18 36 30)" fill="#FFFFFF" fillOpacity="0.45" />
        </svg>
      );

    case 'badge-pill':
      return (
        <div
          className="h-full w-full rounded-full"
          style={{backgroundColor: el.color}}
        />
      );

    case 'circle-glow':
      return (
        <div
          className="h-full w-full rounded-full"
          style={{
            background: `radial-gradient(circle, ${el.color} 0%, transparent 72%)`,
          }}
        />
      );
  }
}

export const CanvasElement: React.FC<CanvasElementProps> = ({
  element,
  isSelected,
  isEditingText,
  interactive,
  canvasWidthPx,
  canvasRef,
  onSelect,
  onStartEditText,
  onEndEditText,
  onPreviewUpdate,
  onCommitUpdate,
  onDelete,
  onDuplicate,
  onBringForward,
}) => {
  const dragStateRef = useRef<{
    mode: 'move' | 'resize' | 'rotate';
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    origW: number;
    origH: number;
    origRot: number;
    centerX: number;
    centerY: number;
    latestPatch: Partial<CanvasElementModel> | null;
  } | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [localText, setLocalText] = useState(
    element.type === 'text' ? element.content : '',
  );

  useEffect(() => {
    if (element.type === 'text') {
      setLocalText(element.content);
    }
  }, [element]);

  useEffect(() => {
    if (isEditingText && textareaRef.current) {
      textareaRef.current.focus();
      const len = textareaRef.current.value.length;
      textareaRef.current.setSelectionRange(len, len);
    }
  }, [isEditingText]);

  if (element.visible === false) return null;

  const fontScale = canvasWidthPx > 0 ? canvasWidthPx / 320 : 1;

  const handlePointerMove = (e: PointerEvent) => {
    const state = dragStateRef.current;
    const canvasEl = canvasRef.current;
    if (!state || !canvasEl) return;
    const rect = canvasEl.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    if (state.mode === 'move') {
      const dxPct = ((e.clientX - state.startX) / rect.width) * 100;
      const dyPct = ((e.clientY - state.startY) / rect.height) * 100;
      const patch = {
        x: Math.max(-15, Math.min(95, state.origX + dxPct)),
        y: Math.max(-10, Math.min(95, state.origY + dyPct)),
      };
      state.latestPatch = patch;
      onPreviewUpdate(element.id, patch);
    } else if (state.mode === 'resize') {
      const dxPct = ((e.clientX - state.startX) / rect.width) * 100;
      const dyPct = ((e.clientY - state.startY) / rect.height) * 100;
      const patch = {
        width: Math.max(8, Math.min(110, state.origW + dxPct)),
        height: Math.max(4, Math.min(110, state.origH + dyPct)),
      };
      state.latestPatch = patch;
      onPreviewUpdate(element.id, patch);
    } else if (state.mode === 'rotate') {
      const angleRad = Math.atan2(e.clientY - state.centerY, e.clientX - state.centerX);
      const deg = (angleRad * 180) / Math.PI + 90;
      const patch = {rotation: Math.round(deg)};
      state.latestPatch = patch;
      onPreviewUpdate(element.id, patch);
    }
  };

  const handlePointerUp = () => {
    const state = dragStateRef.current;
    dragStateRef.current = null;
    window.removeEventListener('pointermove', handlePointerMove);
    window.removeEventListener('pointerup', handlePointerUp);
    window.removeEventListener('pointercancel', handlePointerUp);
    if (state?.latestPatch) {
      onCommitUpdate(element.id, state.latestPatch);
    }
  };

  const startGesture = (
    e: React.PointerEvent,
    mode: 'move' | 'resize' | 'rotate',
  ) => {
    if (!interactive || isEditingText) return;
    if (element.locked && mode === 'move') {
      onSelect(element.id);
      return;
    }
    e.stopPropagation();
    onSelect(element.id);

    const canvasEl = canvasRef.current;
    const rect = canvasEl?.getBoundingClientRect();
    const centerX = rect
      ? rect.left + ((element.x + element.width / 2) / 100) * rect.width
      : 0;
    const centerY = rect
      ? rect.top + ((element.y + element.height / 2) / 100) * rect.height
      : 0;

    dragStateRef.current = {
      mode,
      startX: e.clientX,
      startY: e.clientY,
      origX: element.x,
      origY: element.y,
      origW: element.width,
      origH: element.height,
      origRot: element.rotation,
      centerX,
      centerY,
      latestPatch: null,
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
  };

  const textTransformValue =
    element.type === 'text' ? element.textCase : 'none';

  const commitTextEdit = () => {
    if (element.type === 'text' && localText !== element.content) {
      onCommitUpdate(element.id, {content: localText});
    }
    onEndEditText();
  };

  return (
    <div
      data-element-id={element.id}
      data-element-type={element.type}
      onPointerDown={(e) => startGesture(e, 'move')}
      onDoubleClick={(e) => {
        if (!interactive) return;
        e.stopPropagation();
        if (element.type === 'text') {
          onStartEditText(element.id);
        }
      }}
      onClick={(e) => {
        if (!interactive) return;
        e.stopPropagation();
        onSelect(element.id);
      }}
      style={{
        position: 'absolute',
        left: `${element.x}%`,
        top: `${element.y}%`,
        width: `${element.width}%`,
        height: `${element.height}%`,
        transform: `rotate(${element.rotation}deg)`,
        opacity: element.opacity,
        zIndex: element.zIndex,
        touchAction: interactive && !element.locked ? 'none' : 'auto',
      }}
      className={`select-none ${
        interactive && !element.locked ? 'cursor-move' : 'cursor-pointer'
      }`}
    >
      {/* Element Content */}
      {element.type === 'text' ? (
        isEditingText ? (
          <textarea
            ref={textareaRef}
            value={localText}
            onChange={(e) => {
              setLocalText(e.target.value);
              onPreviewUpdate(element.id, {content: e.target.value});
            }}
            onBlur={commitTextEdit}
            onPointerDown={(e) => e.stopPropagation()}
            aria-label={`Edit ${element.name}`}
            style={{
              fontFamily: getFontCssStack(element.fontFamily),
              fontSize: `${Math.max(8, element.fontSize * fontScale)}px`,
              fontWeight: element.bold ? Math.max(700, element.fontWeight) : element.fontWeight,
              fontStyle: element.italic ? 'italic' : 'normal',
              textDecoration: [
                element.underline ? 'underline' : '',
                element.strikethrough ? 'line-through' : '',
              ]
                .filter(Boolean)
                .join(' ') || 'none',
              textAlign: element.textAlign,
              textTransform: textTransformValue,
              letterSpacing: `${element.letterSpacing}em`,
              lineHeight: element.lineHeight,
              color: element.color,
            }}
            className="h-full w-full resize-none rounded-[4px] border border-[#128DF0] bg-black/25 px-1 py-0.5 focus:outline-none"
          />
        ) : (
          <div
            style={{
              fontFamily: getFontCssStack(element.fontFamily),
              fontSize: `${Math.max(8, element.fontSize * fontScale)}px`,
              fontWeight: element.bold ? Math.max(700, element.fontWeight) : element.fontWeight,
              fontStyle: element.italic ? 'italic' : 'normal',
              textDecoration: [
                element.underline ? 'underline' : '',
                element.strikethrough ? 'line-through' : '',
              ]
                .filter(Boolean)
                .join(' ') || 'none',
              textAlign: element.textAlign,
              textTransform: textTransformValue,
              letterSpacing: `${element.letterSpacing}em`,
              lineHeight: element.lineHeight,
              color: element.color,
              textShadow: element.textShadow,
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
            }}
            className="flex h-full w-full flex-col justify-center"
          >
            {element.content}
          </div>
        )
      ) : null}

      {element.type === 'image' ? (
        element.frameStyle === 'polaroid' ? (
          <div
            className="h-full w-full p-[3.8%] pb-[6%] shadow-[0_10px_22px_rgba(120,10,48,0.28)]"
            style={{backgroundColor: element.frameColor ?? '#FFFFFF'}}
          >
            <img
              src={element.src}
              alt={element.alt}
              draggable={false}
              className="h-full w-full"
              style={{
                objectFit: element.fit,
                objectPosition: `${element.cropX}% ${element.cropY}%`,
              }}
            />
          </div>
        ) : (
          <img
            src={element.src}
            alt={element.alt}
            draggable={false}
            className="h-full w-full shadow-md"
            style={{
              objectFit: element.fit,
              objectPosition: `${element.cropX}% ${element.cropY}%`,
              borderRadius:
                element.frameStyle === 'circle'
                  ? '9999px'
                  : element.frameStyle === 'rounded'
                    ? '12px'
                    : `${element.borderRadius}px`,
            }}
          />
        )
      ) : null}

      {element.type === 'video' ? (
        <div
          className="h-full w-full overflow-hidden shadow-md"
          style={{borderRadius: `${element.borderRadius}px`}}
        >
          <video
            src={element.src}
            muted={element.muted}
            loop={element.loop}
            autoPlay={element.autoplay}
            playsInline
            controls={!interactive}
            className="h-full w-full"
            style={{objectFit: element.fit}}
          />
        </div>
      ) : null}

      {element.type === 'shape' ? renderShapeSvg(element) : null}

      {/* Selection Border & Handles (ignored during export) */}
      {interactive && isSelected ? (
        <div
          data-export-ignore="true"
          className="pointer-events-none absolute -inset-[3px] rounded-[4px] border-[1.75px] border-[#128DF0] shadow-[0_0_0_1px_rgba(255,255,255,0.85)]"
        >
          {/* Resize Handle (bottom-right) */}
          {!element.locked ? (
            <button
              type="button"
              aria-label={`Resize ${element.name}`}
              onPointerDown={(e) => startGesture(e, 'resize')}
              className="pointer-events-auto absolute -bottom-2 -right-2 h-4 w-4 cursor-nwse-resize rounded-full border-2 border-[#128DF0] bg-white shadow-sm"
            />
          ) : null}

          {/* Rotate Handle (top-center) */}
          {!element.locked ? (
            <button
              type="button"
              aria-label={`Rotate ${element.name}`}
              onPointerDown={(e) => startGesture(e, 'rotate')}
              className="pointer-events-auto absolute -top-6 left-1/2 flex h-5 w-5 -translate-x-1/2 cursor-grab items-center justify-center rounded-full border border-[#128DF0] bg-white text-[#128DF0] shadow-sm"
            >
              <RotateCw className="h-2.5 w-2.5" aria-hidden="true" />
            </button>
          ) : null}

          {/* Compact Floating Action Toolbar */}
          {!isEditingText ? (
            <div
              onPointerDown={(e) => e.stopPropagation()}
              className="pointer-events-auto absolute -bottom-8 left-1/2 flex -translate-x-1/2 items-center gap-0.5 rounded-[8px] border border-[#CBE0F8] bg-white/95 px-1 py-0.5 shadow-md backdrop-blur-sm"
            >
              <button
                type="button"
                aria-label="Bring forward"
                title="Bring forward"
                onClick={(e) => {
                  e.stopPropagation();
                  onBringForward(element.id);
                }}
                className="flex h-6 w-6 items-center justify-center rounded-[5px] text-[#0A58CC] hover:bg-[#E7F2FE]"
              >
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Duplicate element"
                title="Duplicate"
                onClick={(e) => {
                  e.stopPropagation();
                  onDuplicate(element.id);
                }}
                className="flex h-6 w-6 items-center justify-center rounded-[5px] text-[#0A58CC] hover:bg-[#E7F2FE]"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              {!element.locked ? (
                <button
                  type="button"
                  aria-label="Delete element"
                  title="Delete"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(element.id);
                  }}
                  className="flex h-6 w-6 items-center justify-center rounded-[5px] text-[#DC2626] hover:bg-[#FEE2E2]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};
