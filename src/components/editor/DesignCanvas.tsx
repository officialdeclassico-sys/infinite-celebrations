import React, {useEffect, useRef, useState} from 'react';
import type {
  CanvasElement as CanvasElementModel,
  DesignDocument,
} from '../../utils/editorTypes';
import {CanvasElement} from './CanvasElement';

interface DesignCanvasProps {
  document: DesignDocument;
  selectedElementId: string | null;
  editingTextId: string | null;
  interactive?: boolean;
  zoom?: number;
  exportRef?: React.RefObject<HTMLDivElement | null>;
  className?: string;
  onSelectElement: (id: string | null) => void;
  onStartEditText: (id: string) => void;
  onEndEditText: () => void;
  onPreviewUpdate: (id: string, patch: Partial<CanvasElementModel>) => void;
  onCommitUpdate: (id: string, patch: Partial<CanvasElementModel>) => void;
  onDeleteElement: (id: string) => void;
  onDuplicateElement: (id: string) => void;
  onBringForward: (id: string) => void;
}

export function getBackgroundCss(
  doc: Pick<DesignDocument, 'background'>,
): React.CSSProperties {
  const {color, style} = doc.background;
  if (style === 'solid') {
    return {backgroundColor: color};
  }
  if (style === 'gradient') {
    return {
      background: `linear-gradient(155deg, ${color} 0%, #FFFFFF28 50%, ${color} 100%)`,
      backgroundColor: color,
    };
  }
  if (style === 'pastel-dots') {
    return {
      backgroundColor: color,
      backgroundImage:
        'radial-gradient(rgba(255,255,255,0.34) 2px, transparent 2px)',
      backgroundSize: '20px 20px',
    };
  }
  // Default: luminous bokeh matching the attached Valentine's Day reference
  return {
    backgroundColor: color,
    backgroundImage: [
      'radial-gradient(circle at 12% 14%, rgba(255,255,255,0.36) 0%, rgba(255,255,255,0.12) 10%, transparent 18%)',
      'radial-gradient(circle at 88% 12%, rgba(255,255,255,0.32) 0%, rgba(255,255,255,0.08) 12%, transparent 20%)',
      'radial-gradient(circle at 8% 36%, rgba(255,255,255,0.28) 0%, transparent 13%)',
      'radial-gradient(circle at 92% 38%, rgba(255,255,255,0.25) 0%, transparent 12%)',
      'radial-gradient(circle at 14% 62%, rgba(255,255,255,0.26) 0%, transparent 14%)',
      'radial-gradient(circle at 86% 64%, rgba(255,255,255,0.30) 0%, transparent 15%)',
      'radial-gradient(circle at 26% 80%, rgba(255,255,255,0.22) 0%, transparent 11%)',
      'radial-gradient(circle at 76% 82%, rgba(255,255,255,0.24) 0%, transparent 12%)',
      'radial-gradient(circle at 50% 42%, rgba(255,255,255,0.24) 0%, transparent 45%)',
    ].join(', '),
  };
}

export const DesignCanvas: React.FC<DesignCanvasProps> = ({
  document,
  selectedElementId,
  editingTextId,
  interactive = true,
  zoom = 1,
  exportRef,
  className = '',
  onSelectElement,
  onStartEditText,
  onEndEditText,
  onPreviewUpdate,
  onCommitUpdate,
  onDeleteElement,
  onDuplicateElement,
  onBringForward,
}) => {
  const internalRef = useRef<HTMLDivElement | null>(null);
  const canvasNodeRef = exportRef ?? internalRef;
  const [canvasWidthPx, setCanvasWidthPx] = useState(290);

  useEffect(() => {
    const node = canvasNodeRef.current;
    if (!node) return;
    let rafId: number | null = null;

    const measure = () => {
      const rect = node.getBoundingClientRect();
      const nextWidth = Math.round(rect.width * 2) / 2;
      if (nextWidth > 0) {
        setCanvasWidthPx((prev) => (Math.abs(prev - nextWidth) >= 0.5 ? nextWidth : prev));
      }
    };

    const scheduleMeasure = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        measure();
      });
    };

    measure();
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(scheduleMeasure);
      observer.observe(node);
      return () => {
        if (rafId !== null) window.cancelAnimationFrame(rafId);
        observer.disconnect();
      };
    }
    window.addEventListener('resize', scheduleMeasure);
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', scheduleMeasure);
    };
  }, [canvasNodeRef]);

  const sortedElements = [...document.elements].sort((a, b) => a.zIndex - b.zIndex);

  return (
    <div
      className={`relative flex items-center justify-center ${className}`}
      style={zoom !== 1 ? {transform: `scale(${zoom})`, transformOrigin: 'center center'} : undefined}
    >
      <div
        ref={canvasNodeRef}
        data-editor-canvas="true"
        onClick={() => {
          if (interactive) {
            onEndEditText();
            onSelectElement(null);
          }
        }}
        style={getBackgroundCss(document)}
        className="relative aspect-[3/4] h-full max-h-full w-auto max-w-full overflow-hidden rounded-[18px] shadow-[0_14px_34px_-10px_rgba(16,35,66,0.28)]"
      >
        {sortedElements.map((el) => (
          <CanvasElement
            key={el.id}
            element={el}
            isSelected={selectedElementId === el.id}
            isEditingText={editingTextId === el.id}
            interactive={interactive}
            canvasWidthPx={canvasWidthPx}
            canvasRef={canvasNodeRef}
            onSelect={(id) => onSelectElement(id)}
            onStartEditText={onStartEditText}
            onEndEditText={onEndEditText}
            onPreviewUpdate={onPreviewUpdate}
            onCommitUpdate={onCommitUpdate}
            onDelete={onDeleteElement}
            onDuplicate={onDuplicateElement}
            onBringForward={onBringForward}
          />
        ))}
      </div>
    </div>
  );
};
