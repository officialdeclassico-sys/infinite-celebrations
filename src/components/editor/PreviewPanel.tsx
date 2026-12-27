import React, {useEffect, useMemo, useState} from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Download,
  Music,
  Pause,
  Play,
} from 'lucide-react';
import {editorAudioController} from '../../utils/editorAudio';
import {
  formatAudioTimePrecise,
  getPagesList,
  normalizeAudioConfig,
} from '../../utils/editorPages';
import {
  createDefaultBalloonGameConfig,
  createDefaultScratchGameConfig,
} from '../../utils/celebrationGames';
import type {DesignDocument} from '../../utils/editorTypes';
import {BalloonBurstStage} from './BalloonBurstStage';
import {DesignCanvas} from './DesignCanvas';
import {ScratchCardStage} from './ScratchCardStage';

interface PreviewPanelProps {
  document: DesignDocument;
  onReturnToEdit: (activePageId?: string) => void;
  onOpenDownload: () => void;
}

export const PreviewPanel: React.FC<PreviewPanelProps> = ({
  document,
  onReturnToEdit,
  onOpenDownload,
}) => {
  const pages = useMemo(() => getPagesList(document), [document]);
  const audioScope = document.audioScope ?? 'continuous';

  const initialIndex = Math.max(
    0,
    pages.findIndex((p) => p.id === document.activePageId),
  );
  const [pageIndex, setPageIndex] = useState(initialIndex);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [discoveredBalloonsByPage, setDiscoveredBalloonsByPage] = useState<
    Record<string, string[]>
  >({});
  const [completedScratchByPage, setCompletedScratchByPage] = useState<
    Record<string, string[]>
  >({});

  // Keep preview aligned if a newly selected template loads
  useEffect(() => {
    const nextIdx = Math.max(
      0,
      pages.findIndex((p) => p.id === document.activePageId),
    );
    setPageIndex(nextIdx);
  }, [document.templateId]); // eslint-disable-line react-hooks/exhaustive-deps

  const currentPage = pages[Math.min(pageIndex, Math.max(0, pages.length - 1))] ?? pages[0];
  const effectiveAudio = useMemo(() => {
    const raw =
      audioScope === 'per-page' && currentPage ? currentPage.audio : document.audio;
    return normalizeAudioConfig(raw);
  }, [audioScope, currentPage, document.audio]);

  const previewDoc = useMemo<DesignDocument>(
    () =>
      currentPage
        ? {
            ...document,
            background: currentPage.background,
            elements: currentPage.elements,
            audio: effectiveAudio,
          }
        : document,
    [currentPage, document, effectiveAudio],
  );

  // Switch audio automatically when paging in per-page mode
  useEffect(() => {
    if (audioScope !== 'per-page') return;
    if (!isPlayingAudio) return;
    if (!effectiveAudio.trackId || effectiveAudio.trackId === 'audio-none') {
      editorAudioController.stop();
      setIsPlayingAudio(false);
      return;
    }
    void editorAudioController.playConfig(
      effectiveAudio,
      {
        onEnded: () => setIsPlayingAudio(false),
      },
      true,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageIndex, audioScope]);

  useEffect(() => {
    return () => {
      editorAudioController.stop();
    };
  }, []);

  const handleToggleAudio = async () => {
    if (!effectiveAudio.trackId || effectiveAudio.trackId === 'audio-none') return;
    if (isPlayingAudio) {
      editorAudioController.stop();
      setIsPlayingAudio(false);
    } else {
      await editorAudioController.playConfig(
        effectiveAudio,
        {
          onEnded: () => setIsPlayingAudio(false),
        },
        true,
      );
      setIsPlayingAudio(true);
    }
  };

  const hasTrack = Boolean(
    effectiveAudio.trackId && effectiveAudio.trackId !== 'audio-none',
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Design preview"
      className="fixed inset-0 z-50 flex flex-col bg-[#0D1E38]/92 backdrop-blur-md"
    >
      <header className="flex h-[56px] shrink-0 items-center justify-between px-4 text-white">
        <button
          type="button"
          onClick={() => {
            editorAudioController.stop();
            onReturnToEdit(currentPage?.id);
          }}
          className="inline-flex items-center gap-1.5 rounded-[10px] bg-white/15 px-3 py-1.5 text-[12.5px] font-bold text-white hover:bg-white/25"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Editing
        </button>

        {pages.length > 1 ? (
          <span className="text-[12px] font-bold text-white/90 tabular-nums">
            Page {pageIndex + 1} of {pages.length}
          </span>
        ) : null}

        <button
          type="button"
          onClick={onOpenDownload}
          className="inline-flex items-center gap-1.5 rounded-[9px] bg-[#0B7AF4] px-3.5 py-1.5 text-[12.5px] font-bold text-white shadow hover:bg-[#0867D4]"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Download
        </button>
      </header>

      <div className="relative flex min-h-0 flex-1 items-center justify-center p-4 sm:p-6">
        {pages.length > 1 ? (
          <button
            type="button"
            aria-label="Previous page"
            disabled={pageIndex <= 0}
            onClick={() => setPageIndex((i) => Math.max(0, i - 1))}
            className="absolute left-2 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur hover:bg-white/25 disabled:opacity-30 sm:left-5"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
        ) : null}

        {currentPage?.pageType === 'balloon-burst' ? (
          <BalloonBurstStage
            mode="play"
            config={currentPage.balloonGame ?? createDefaultBalloonGameConfig()}
            discoveredIds={discoveredBalloonsByPage[currentPage.id] ?? []}
            onDiscoverBalloon={(balloonId) =>
              setDiscoveredBalloonsByPage((prev) => {
                const existing = prev[currentPage.id] ?? [];
                if (existing.includes(balloonId)) return prev;
                return {...prev, [currentPage.id]: [...existing, balloonId]};
              })
            }
            className="max-h-full w-full"
          />
        ) : currentPage?.pageType === 'scratch-card' ? (
          <ScratchCardStage
            mode="play"
            config={currentPage.scratchGame ?? createDefaultScratchGameConfig()}
            completedSlideIds={completedScratchByPage[currentPage.id] ?? []}
            onCompleteSlide={(slideId) =>
              setCompletedScratchByPage((prev) => {
                const existing = prev[currentPage.id] ?? [];
                if (existing.includes(slideId)) return prev;
                return {...prev, [currentPage.id]: [...existing, slideId]};
              })
            }
            className="max-h-full w-full"
          />
        ) : (
          <DesignCanvas
            document={previewDoc}
            selectedElementId={null}
            editingTextId={null}
            interactive={false}
            className="h-full w-full"
            onSelectElement={() => undefined}
            onStartEditText={() => undefined}
            onEndEditText={() => undefined}
            onPreviewUpdate={() => undefined}
            onCommitUpdate={() => undefined}
            onDeleteElement={() => undefined}
            onDuplicateElement={() => undefined}
            onBringForward={() => undefined}
          />
        )}

        {pages.length > 1 ? (
          <button
            type="button"
            aria-label="Next page"
            disabled={pageIndex >= pages.length - 1}
            onClick={() => setPageIndex((i) => Math.min(pages.length - 1, i + 1))}
            className="absolute right-2 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur hover:bg-white/25 disabled:opacity-30 sm:right-5"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <div className="flex shrink-0 flex-col items-center gap-2 pb-[calc(18px+env(safe-area-inset-bottom))]">
        {pages.length > 1 ? (
          <div className="flex items-center gap-1.5" role="tablist" aria-label="Preview pages">
            {pages.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={idx === pageIndex}
                aria-label={`Preview page ${idx + 1}`}
                onClick={() => setPageIndex(idx)}
                className={`h-2 rounded-full transition-all ${
                  idx === pageIndex ? 'w-5 bg-[#3898FF]' : 'w-2 bg-white/40 hover:bg-white/65'
                }`}
              />
            ))}
          </div>
        ) : null}

        {hasTrack ? (
          <button
            type="button"
            onClick={() => void handleToggleAudio()}
            className="inline-flex items-center gap-2 rounded-[10px] bg-white/15 px-4 py-2 text-[12px] font-bold text-white hover:bg-white/25"
          >
            {isPlayingAudio ? (
              <Pause className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Play className="h-4 w-4" aria-hidden="true" />
            )}
            <Music className="h-3.5 w-3.5 opacity-85" aria-hidden="true" />
            <span className="max-w-[180px] truncate">
              {effectiveAudio.title ?? 'Selected Audio'}
            </span>
            <span className="text-[10.5px] opacity-75 tabular-nums">
              {formatAudioTimePrecise(effectiveAudio.trimStartSec ?? 0)}–
              {formatAudioTimePrecise(
                effectiveAudio.trimEndSec ?? effectiveAudio.durationSec ?? 30,
              )}
            </span>
          </button>
        ) : null}
      </div>
    </div>
  );
};
