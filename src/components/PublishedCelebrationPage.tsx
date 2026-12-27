import React, {useEffect, useMemo, useState} from 'react';
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  getPinLockState,
  loadPublishedCelebrationBySlug,
  verifyCelebrationPin,
  type PinLockState,
  type PublishedCelebrationRecord,
} from '../lib/publishRepository';
import {sanitizePinInput} from '../utils/celebrationPublish';
import {editorAudioController} from '../utils/editorAudio';
import {normalizeAudioConfig} from '../utils/editorPages';
import {
  createDefaultBalloonGameConfig,
  createDefaultScratchGameConfig,
} from '../utils/celebrationGames';
import type {DesignDocument} from '../utils/editorTypes';
import {BalloonBurstStage} from './editor/BalloonBurstStage';
import {DesignCanvas} from './editor/DesignCanvas';
import {ScratchCardStage} from './editor/ScratchCardStage';
import {NeumorphicPressable} from './NeumorphicPressable';

interface PublishedCelebrationPageProps {
  slug: string;
  onGoHome: () => void;
}

export const PublishedCelebrationPage: React.FC<PublishedCelebrationPageProps> = ({
  slug,
  onGoHome,
}) => {
  const [loading, setLoading] = useState(true);
  const [record, setRecord] = useState<PublishedCelebrationRecord | null>(null);
  const [unlocked, setUnlocked] = useState(false);

  // PIN gate state
  const [pinInput, setPinInput] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [pinError, setPinError] = useState<string | null>(null);
  const [lockState, setLockState] = useState<PinLockState>(() => getPinLockState(slug));

  // Playback state
  const [pageIndex, setPageIndex] = useState(0);
  const [audioMuted, setAudioMuted] = useState(false);
  const [discoveredBalloonsByPage, setDiscoveredBalloonsByPage] = useState<
    Record<string, string[]>
  >({});
  const [completedScratchByPage, setCompletedScratchByPage] = useState<
    Record<string, string[]>
  >({});

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setRecord(null);
    setUnlocked(false);
    setPinInput('');
    setPinError(null);
    setPageIndex(0);
    setDiscoveredBalloonsByPage({});
    setCompletedScratchByPage({});
    setLockState(getPinLockState(slug));

    void loadPublishedCelebrationBySlug(slug).then((loaded) => {
      if (cancelled) return;
      setRecord(loaded);
      if (loaded && !loaded.pinEnabled) {
        setUnlocked(true);
      }
      setLoading(false);
    });

    return () => {
      cancelled = true;
      editorAudioController.stop();
    };
  }, [slug]);

  // Countdown tick while locked out
  useEffect(() => {
    if (!lockState.locked) return;
    const timer = window.setInterval(() => {
      const next = getPinLockState(slug);
      setLockState(next);
      if (!next.locked) {
        setPinError(null);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [lockState.locked, slug]);

  const activePage = record?.pages[pageIndex] ?? null;

  const activeAudio = useMemo(() => {
    if (!record) return null;
    const rawAudio =
      record.audioScope === 'per-page' && activePage?.audio
        ? activePage.audio
        : record.audio;
    return normalizeAudioConfig(rawAudio);
  }, [activePage?.audio, record]);

  const hasAudioTrack = Boolean(
    activeAudio?.trackId && activeAudio.trackId !== 'audio-none',
  );

  // Sync audio playback when unlocked
  useEffect(() => {
    if (!unlocked || !activeAudio || !hasAudioTrack || audioMuted || activeAudio.muted) {
      editorAudioController.stop();
      return;
    }
    void editorAudioController.playConfig(activeAudio);
    return () => {
      editorAudioController.stop();
    };
  }, [activeAudio, audioMuted, hasAudioTrack, unlocked]);

  const syntheticDocument: DesignDocument | null = useMemo(() => {
    if (!record || !activePage) return null;
    return {
      id: record.slug,
      templateId: record.slug,
      ownerId: null,
      version: 1,
      title: record.title,
      category: record.category,
      aspectRatio: activePage.aspectRatio ?? {width: 3, height: 4},
      background: activePage.background,
      elements: activePage.elements,
      audio: activeAudio ?? record.audio,
      audioScope: record.audioScope,
      pages: record.pages,
      activePageId: activePage.id,
      uploadedAssets: [],
      updatedAt: record.updatedAt,
    };
  }, [activeAudio, activePage, record]);

  const handleUnlockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!record || verifying) return;
    setVerifying(true);
    setPinError(null);

    const res = await verifyCelebrationPin(record, pinInput);
    setLockState(res.lockState);
    setVerifying(false);

    if (res.ok) {
      setUnlocked(true);
      setPinInput('');
      return;
    }
    setPinError(res.error ?? 'Incorrect secret code.');
    setPinInput('');
  };

  if (loading) {
    return (
      <div className="flex min-h-[100dvh] w-full flex-col items-center justify-center bg-gradient-to-b from-[#F4F9FF] to-[#E6F1FC] px-4">
        <Loader2 className="h-7 w-7 animate-spin text-[#0B7AF4]" aria-hidden="true" />
        <p className="mt-3 text-[13.5px] font-bold text-[#0A58CC]">
          Opening your celebration...
        </p>
      </div>
    );
  }

  if (!record || record.pages.length === 0) {
    return (
      <div className="flex min-h-[100dvh] w-full flex-col items-center justify-center bg-gradient-to-b from-[#F4F9FF] to-[#E6F1FC] px-5 text-center">
        <div className="neu-surface max-w-sm rounded-[24px] p-6">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#EAF3FD] text-[#0B7AF4]">
            <Sparkles className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="text-[18px] font-extrabold text-[#102342]">
            Celebration Unavailable
          </h1>
          <p className="mt-1.5 text-[13px] font-medium text-[#4C6282]">
            This celebration link may have been removed or hasn&apos;t been published yet.
          </p>
          <NeumorphicPressable
            onActivate={onGoHome}
            className="neu-cta-primary mt-5 inline-flex h-[44px] items-center justify-center rounded-full px-6 text-[13px] font-extrabold text-white"
          >
            Back to Infinite Celebrations
          </NeumorphicPressable>
        </div>
      </div>
    );
  }

  if (record.pinEnabled && !unlocked) {
    const mins = Math.floor(lockState.secondsLeft / 60);
    const secs = lockState.secondsLeft % 60;
    return (
      <div className="flex min-h-[100dvh] w-full flex-col items-center justify-center bg-gradient-to-b from-[#F4F9FF] to-[#E6F1FC] px-5">
        <div className="neu-surface w-full max-w-sm rounded-[26px] p-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#DCEEFF] text-[#0B7AF4]">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1 className="text-[18px] font-extrabold text-[#102342]">
            {record.title}
          </h1>
          <p className="mt-1 text-[12.5px] font-medium text-[#4C6282]">
            Enter the 4-digit secret code to unlock this celebration.
          </p>

          <form onSubmit={(e) => void handleUnlockSubmit(e)} className="mt-4 space-y-3">
            <div className="relative">
              <input
                type={showPin ? 'text' : 'password'}
                inputMode="numeric"
                pattern="\d{4}"
                maxLength={4}
                disabled={lockState.locked || verifying}
                placeholder="••••"
                value={pinInput}
                onChange={(e) => setPinInput(sanitizePinInput(e.target.value))}
                aria-label="4-digit secret code"
                className="h-[48px] w-full rounded-[14px] border border-[#CFE2F7] bg-white px-4 pr-10 text-center text-[20px] font-extrabold tracking-[0.45em] text-[#102342] outline-none focus:border-[#0B7AF4] disabled:opacity-55"
              />
              <button
                type="button"
                onClick={() => setShowPin((prev) => !prev)}
                aria-label={showPin ? 'Hide secret code' : 'Show secret code'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#0B7AF4] hover:text-[#0851C9]"
              >
                {showPin ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>

            {lockState.locked ? (
              <p
                role="alert"
                className="flex items-center justify-center gap-1.5 rounded-[10px] bg-[#FEF2F2] px-3 py-2 text-[11.5px] font-bold text-[#B91C1C]"
              >
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                Locked — try again in {mins}:{secs.toString().padStart(2, '0')}
              </p>
            ) : pinError ? (
              <p
                role="alert"
                className="flex items-center justify-center gap-1.5 rounded-[10px] bg-[#FEF2F2] px-3 py-2 text-[11.5px] font-bold text-[#B91C1C]"
              >
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                {pinError}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={lockState.locked || verifying || pinInput.length !== 4}
              className="flex h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#0B7AF4] text-[13.5px] font-extrabold text-white shadow-md hover:bg-[#0867D4] disabled:opacity-55"
            >
              {verifying ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Unlocking...
                </>
              ) : (
                'Unlock Celebration'
              )}
            </button>
          </form>

          <button
            type="button"
            onClick={onGoHome}
            className="mt-4 text-[11.5px] font-bold text-[#4C6282] hover:text-[#0851C9]"
          >
            Infinite Celebrations
          </button>
        </div>
      </div>
    );
  }

  const pageCount = record.pages.length;

  return (
    <div className="flex min-h-[100dvh] w-full flex-col bg-gradient-to-b from-[#F4F9FF] to-[#E6F1FC] px-3 py-4 pb-[calc(20px+env(safe-area-inset-bottom))]">
      {/* Header */}
      <header className="mx-auto mb-3 flex w-full max-w-md items-center justify-between gap-2">
        <button
          type="button"
          onClick={onGoHome}
          aria-label="Go to Infinite Celebrations"
          className="page-header-back-btn flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
        >
          <ChevronLeft className="h-5 w-5 text-[#0851C9]" strokeWidth={2.5} aria-hidden="true" />
        </button>

        <div className="min-w-0 flex-1 text-center">
          <h1 className="truncate text-[14.5px] font-extrabold text-[#102342]">
            {record.title}
          </h1>
          <p className="text-[10.5px] font-semibold text-[#4C6282]">
            {pageCount > 1 ? `Page ${pageIndex + 1} of ${pageCount}` : 'Infinite Celebrations'}
          </p>
        </div>

        {hasAudioTrack ? (
          <button
            type="button"
            onClick={() => setAudioMuted((prev) => !prev)}
            aria-label={audioMuted ? 'Unmute audio' : 'Mute audio'}
            className="editor-icon-btn flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
          >
            {audioMuted ? (
              <VolumeX className="h-4 w-4 text-[#0851C9]" aria-hidden="true" />
            ) : (
              <Volume2 className="h-4 w-4 text-[#0851C9]" aria-hidden="true" />
            )}
          </button>
        ) : (
          <span className="h-9 w-9 shrink-0" aria-hidden="true" />
        )}
      </header>

      {/* Main celebration canvas */}
      <main className="mx-auto flex min-h-0 w-full max-w-md flex-1 items-center justify-center">
        {activePage?.pageType === 'balloon-burst' ? (
          <BalloonBurstStage
            mode="play"
            config={activePage.balloonGame ?? createDefaultBalloonGameConfig()}
            discoveredIds={discoveredBalloonsByPage[activePage.id] ?? []}
            onDiscoverBalloon={(balloonId) =>
              setDiscoveredBalloonsByPage((prev) => {
                const existing = prev[activePage.id] ?? [];
                if (existing.includes(balloonId)) return prev;
                return {...prev, [activePage.id]: [...existing, balloonId]};
              })
            }
            className="w-full"
          />
        ) : activePage?.pageType === 'scratch-card' ? (
          <ScratchCardStage
            mode="play"
            config={activePage.scratchGame ?? createDefaultScratchGameConfig()}
            completedSlideIds={completedScratchByPage[activePage.id] ?? []}
            onCompleteSlide={(slideId) =>
              setCompletedScratchByPage((prev) => {
                const existing = prev[activePage.id] ?? [];
                if (existing.includes(slideId)) return prev;
                return {...prev, [activePage.id]: [...existing, slideId]};
              })
            }
            className="w-full"
          />
        ) : syntheticDocument ? (
          <DesignCanvas
            document={syntheticDocument}
            selectedElementId={null}
            editingTextId={null}
            interactive={false}
            className="h-[min(68dvh,560px)] w-full"
            onSelectElement={() => undefined}
            onStartEditText={() => undefined}
            onEndEditText={() => undefined}
            onPreviewUpdate={() => undefined}
            onCommitUpdate={() => undefined}
            onDeleteElement={() => undefined}
            onDuplicateElement={() => undefined}
            onBringForward={() => undefined}
          />
        ) : null}
      </main>

      {/* Multi-page controls */}
      {pageCount > 1 ? (
        <div className="mx-auto mt-3 flex w-full max-w-xs items-center justify-between gap-3">
          <button
            type="button"
            disabled={pageIndex === 0}
            onClick={() => setPageIndex((i) => Math.max(0, i - 1))}
            aria-label="Previous page"
            className="editor-icon-btn flex h-10 w-10 items-center justify-center rounded-full disabled:opacity-40"
          >
            <ChevronLeft className="h-5 w-5 text-[#0851C9]" aria-hidden="true" />
          </button>

          <div className="flex items-center gap-1.5">
            {record.pages.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                aria-label={`Go to page ${idx + 1}`}
                aria-current={idx === pageIndex ? 'page' : undefined}
                onClick={() => setPageIndex(idx)}
                className={`h-2.5 rounded-full transition-all ${
                  idx === pageIndex ? 'w-6 bg-[#0B7AF4]' : 'w-2.5 bg-[#BCD4EE]'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            disabled={pageIndex >= pageCount - 1}
            onClick={() => setPageIndex((i) => Math.min(pageCount - 1, i + 1))}
            aria-label="Next page"
            className="editor-icon-btn flex h-10 w-10 items-center justify-center rounded-full disabled:opacity-40"
          >
            <ChevronRight className="h-5 w-5 text-[#0851C9]" aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </div>
  );
};
