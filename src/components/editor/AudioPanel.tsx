import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  Check,
  ChevronDown,
  Music,
  Pause,
  Play,
  RefreshCw,
  Repeat,
  RotateCcw,
  Scissors,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {uploadEditorMediaAsset} from '../../lib/editorRepository';
import {
  decodeUploadedAudioMeta,
  editorAudioController,
  generateSynthWaveformPeaks,
} from '../../utils/editorAudio';
import {
  BUILTIN_TRACK_DURATIONS_SEC,
  MIN_TRIM_SEGMENT_SEC,
  formatAudioTime,
  formatAudioTimePrecise,
  normalizeAudioConfig,
} from '../../utils/editorPages';
import {BUILTIN_EDITOR_AUDIO_TRACKS} from '../../utils/editorPresets';
import type {
  AudioConfig,
  AudioScope,
  DesignDocument,
  UploadedMediaAsset,
} from '../../utils/editorTypes';

interface AudioPanelProps {
  document: DesignDocument;
  activePageNumber: number;
  pageCount: number;
  audioScope: AudioScope;
  onChangeAudioScope: (scope: AudioScope) => void;
  onUpdateAudio: (audio: AudioConfig) => void;
  onAddAudioAsset: (asset: UploadedMediaAsset) => void;
  onClose?: () => void;
}

export const AudioPanel: React.FC<AudioPanelProps> = ({
  document,
  activePageNumber,
  pageCount,
  audioScope,
  onChangeAudioScope,
  onUpdateAudio,
  onAddAudioAsset,
  onClose,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const timelineRef = useRef<HTMLDivElement | null>(null);
  const dragModeRef = useRef<'start' | 'end' | null>(null);

  const normalizedAudio = useMemo(
    () => normalizeAudioConfig(document.audio),
    [document.audio],
  );

  const [playingTrackId, setPlayingTrackId] = useState<string | null>(() =>
    editorAudioController.getPlayingTrackId(),
  );
  const [draftTrim, setDraftTrim] = useState<{start: number; end: number} | null>(null);
  const [playheadSec, setPlayheadSec] = useState<number>(
    normalizedAudio.trimStartSec ?? 0,
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);

  const hasSelectedTrack = Boolean(
    normalizedAudio.trackId && normalizedAudio.trackId !== 'audio-none',
  );
  const durationSec = normalizedAudio.durationSec ?? 30;
  const trimStartSec = draftTrim?.start ?? normalizedAudio.trimStartSec ?? 0;
  const trimEndSec = draftTrim?.end ?? normalizedAudio.trimEndSec ?? durationSec;
  const segmentDurationSec = Math.max(MIN_TRIM_SEGMENT_SEC, trimEndSec - trimStartSec);

  const waveformPeaks = useMemo(() => {
    if (
      Array.isArray(normalizedAudio.waveformPeaks) &&
      normalizedAudio.waveformPeaks.length > 0
    ) {
      return normalizedAudio.waveformPeaks;
    }
    return generateSynthWaveformPeaks(
      normalizedAudio.trackId ?? 'default-track',
      56,
    );
  }, [normalizedAudio.trackId, normalizedAudio.waveformPeaks]);

  useEffect(() => {
    editorAudioController.setVolume(
      normalizedAudio.volume,
      Boolean(normalizedAudio.muted),
    );
  }, [normalizedAudio.volume, normalizedAudio.muted]);

  useEffect(() => {
    setPlayheadSec((prev) =>
      Math.max(trimStartSec, Math.min(trimEndSec, prev)),
    );
  }, [trimStartSec, trimEndSec]);

  useEffect(() => {
    return () => {
      editorAudioController.stop();
    };
  }, []);

  const stopPlayback = () => {
    editorAudioController.stop();
    setPlayingTrackId(null);
    setPlayheadSec(trimStartSec);
  };

  const playAudioConfig = async (cfg: AudioConfig) => {
    const safeCfg = normalizeAudioConfig(cfg);
    if (!safeCfg.trackId || safeCfg.trackId === 'audio-none') return;
    await editorAudioController.playConfig(
      safeCfg,
      {
        onTimeUpdate: (pos) => setPlayheadSec(pos),
        onEnded: () => {
          setPlayingTrackId(null);
          setPlayheadSec(safeCfg.trimStartSec ?? 0);
        },
      },
      false,
    );
    setPlayingTrackId(safeCfg.trackId);
  };

  const handleToggleActivePlay = async () => {
    if (!hasSelectedTrack || !normalizedAudio.trackId) return;
    if (playingTrackId === normalizedAudio.trackId) {
      stopPlayback();
      return;
    }
    await playAudioConfig(normalizedAudio);
  };

  const handleToggleLibraryPlay = async (trackId: string, uploadedSrc: string | null) => {
    if (playingTrackId === trackId) {
      stopPlayback();
      return;
    }
    const isCurrent = normalizedAudio.trackId === trackId;
    if (isCurrent) {
      await playAudioConfig(normalizedAudio);
      return;
    }
    const fallbackDuration = BUILTIN_TRACK_DURATIONS_SEC[trackId] ?? 30;
    const tempCfg: AudioConfig = {
      trackId,
      title: trackId,
      src: uploadedSrc,
      isUploaded: Boolean(uploadedSrc),
      volume: normalizedAudio.volume,
      muted: Boolean(normalizedAudio.muted),
      loop: Boolean(normalizedAudio.loop),
      durationLabel: formatAudioTime(fallbackDuration),
      durationSec: fallbackDuration,
      trimStartSec: 0,
      trimEndSec: fallbackDuration,
      fadeInSec: 0,
      fadeOutSec: 0,
      playbackStartOffsetSec: 0,
    };
    await playAudioConfig(tempCfg);
  };

  const handleSelectBuiltInTrack = (trackId: string, title: string) => {
    stopPlayback();
    if (trackId === 'audio-none') {
      onUpdateAudio(
        normalizeAudioConfig({
          ...normalizedAudio,
          trackId: null,
          title: null,
          src: null,
          isUploaded: false,
          durationSec: 30,
          trimStartSec: 0,
          trimEndSec: 30,
          fadeInSec: 0,
          fadeOutSec: 0,
          playbackStartOffsetSec: 0,
          waveformPeaks: undefined,
        }),
      );
      return;
    }
    const dur = BUILTIN_TRACK_DURATIONS_SEC[trackId] ?? 30;
    onUpdateAudio(
      normalizeAudioConfig({
        trackId,
        title,
        src: null,
        isUploaded: false,
        volume: normalizedAudio.volume,
        muted: false,
        loop: normalizedAudio.loop ?? true,
        durationLabel: formatAudioTime(dur),
        durationSec: dur,
        trimStartSec: 0,
        trimEndSec: dur,
        fadeInSec: 0,
        fadeOutSec: 0,
        playbackStartOffsetSec: 0,
        waveformPeaks: generateSynthWaveformPeaks(trackId, 56),
      }),
    );
  };

  const handleSelectUploadedTrack = async (asset: UploadedMediaAsset) => {
    stopPlayback();
    const meta = await decodeUploadedAudioMeta(asset.url, 56);
    onUpdateAudio(
      normalizeAudioConfig({
        trackId: asset.id,
        title: asset.name,
        src: asset.url,
        isUploaded: true,
        volume: normalizedAudio.volume,
        muted: false,
        loop: normalizedAudio.loop ?? true,
        durationLabel: formatAudioTime(meta.durationSec),
        durationSec: meta.durationSec,
        trimStartSec: 0,
        trimEndSec: meta.durationSec,
        fadeInSec: 0,
        fadeOutSec: 0,
        playbackStartOffsetSec: 0,
        waveformPeaks: meta.waveformPeaks,
      }),
    );
  };

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setErrorMessage(null);
    setUploadProgress(10);
    stopPlayback();

    const result = await uploadEditorMediaAsset({
      file,
      kind: 'audio',
      templateId: document.templateId,
      onProgress: (pct) => setUploadProgress(pct),
    });

    if (result.error || !result.asset) {
      setUploadProgress(null);
      setErrorMessage(result.error ?? 'Could not upload audio file.');
      return;
    }

    const meta = await decodeUploadedAudioMeta(file, 56);
    setUploadProgress(null);

    onAddAudioAsset(result.asset);
    onUpdateAudio(
      normalizeAudioConfig({
        trackId: result.asset.id,
        title: result.asset.name,
        src: result.asset.url,
        isUploaded: true,
        volume: normalizedAudio.volume,
        muted: false,
        loop: normalizedAudio.loop ?? true,
        durationLabel: formatAudioTime(meta.durationSec),
        durationSec: meta.durationSec,
        trimStartSec: 0,
        trimEndSec: meta.durationSec,
        fadeInSec: 0,
        fadeOutSec: 0,
        playbackStartOffsetSec: 0,
        waveformPeaks: meta.waveformPeaks,
      }),
    );
  };

  const computeTrimAtPointer = (
    clientX: number,
    handle: 'start' | 'end',
    baseStart: number,
    baseEnd: number,
  ): {start: number; end: number} => {
    const node = timelineRef.current;
    if (!node) return {start: baseStart, end: baseEnd};
    const rect = node.getBoundingClientRect();
    if (rect.width <= 0) return {start: baseStart, end: baseEnd};
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const sec = Number((ratio * durationSec).toFixed(1));

    if (handle === 'start') {
      return {
        start: Math.max(0, Math.min(baseEnd - MIN_TRIM_SEGMENT_SEC, sec)),
        end: baseEnd,
      };
    }
    return {
      start: baseStart,
      end: Math.min(durationSec, Math.max(baseStart + MIN_TRIM_SEGMENT_SEC, sec)),
    };
  };

  const handleTimelinePointerDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    handle: 'start' | 'end',
  ) => {
    e.preventDefault();
    e.stopPropagation();
    dragModeRef.current = handle;
    e.currentTarget.setPointerCapture(e.pointerId);
    const next = computeTrimAtPointer(e.clientX, handle, trimStartSec, trimEndSec);
    setDraftTrim(next);
    if (handle === 'start') setPlayheadSec(next.start);
  };

  const handleTimelinePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragModeRef.current) return;
    const handle = dragModeRef.current;
    const currentStart = draftTrim?.start ?? normalizedAudio.trimStartSec ?? 0;
    const currentEnd = draftTrim?.end ?? normalizedAudio.trimEndSec ?? durationSec;
    const next = computeTrimAtPointer(e.clientX, handle, currentStart, currentEnd);
    setDraftTrim(next);
    if (handle === 'start') setPlayheadSec(next.start);
  };

  const handleTimelinePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragModeRef.current) return;
    const handle = dragModeRef.current;
    dragModeRef.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if already released
    }
    const finalRange = draftTrim;
    setDraftTrim(null);
    if (finalRange) {
      const committed = normalizeAudioConfig({
        ...normalizedAudio,
        trimStartSec: finalRange.start,
        trimEndSec: finalRange.end,
      });
      onUpdateAudio(committed);
      if (playingTrackId === committed.trackId && handle) {
        void playAudioConfig(committed);
      }
    }
  };

  const uploadedTracks = document.uploadedAssets.filter((a) => a.kind === 'audio');
  const startPct = (trimStartSec / durationSec) * 100;
  const endPct = (trimEndSec / durationSec) * 100;
  const playheadPct = Math.max(startPct, Math.min(endPct, (playheadSec / durationSec) * 100));
  const isTrimmed = trimStartSec > 0.05 || trimEndSec < durationSec - 0.05;
  const isActivePlaying = Boolean(
    hasSelectedTrack && playingTrackId === normalizedAudio.trackId,
  );

  return (
    <section
      aria-label="Audio tools"
      className="editor-drawer w-full max-h-[38dvh] shrink-0 overflow-y-auto rounded-t-[20px] px-3 pb-7 pt-2 sm:max-h-[40dvh] sm:px-4"
    >
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-2">
        {/* Header Row */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <h2 className="text-[12.5px] font-extrabold text-[#0851C9] truncate">
              Audio Editor
            </h2>
            {pageCount > 1 ? (
              <span className="shrink-0 rounded-[6px] bg-[#E0EEFC] px-1.5 py-0.5 text-[9.5px] font-bold text-[#0A58CC]">
                {audioScope === 'continuous' ? 'All pages' : `Page ${activePageNumber}`}
              </span>
            ) : null}
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <input
              ref={inputRef}
              type="file"
              accept="audio/mpeg,audio/wav,audio/aac,audio/mp4,audio/x-m4a,audio/ogg,audio/*"
              className="hidden"
              onChange={(e) => {
                void handleFile(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="editor-add-text-btn inline-flex h-[28px] items-center gap-1 rounded-[7px] px-2.5 text-[11px] font-extrabold"
            >
              <Upload className="h-3 w-3" aria-hidden="true" />
              Upload
            </button>
            {onClose ? (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close audio drawer"
                className="editor-format-btn flex h-[28px] w-[28px] items-center justify-center rounded-[7px]"
              >
                <ChevronDown className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </div>

        {/* Continuous vs Per-Page Soundtrack Toggle */}
        {pageCount > 1 ? (
          <div className="grid grid-cols-2 gap-1 rounded-[9px] border border-[#CFE1F5] bg-white/70 p-0.5">
            <button
              type="button"
              onClick={() => {
                stopPlayback();
                onChangeAudioScope('continuous');
              }}
              className={`rounded-[7px] py-1 text-[10.5px] font-extrabold transition-colors ${
                audioScope === 'continuous'
                  ? 'bg-[#0B7AF4] text-white shadow-sm'
                  : 'text-[#31507B] hover:bg-[#EBF4FE]'
              }`}
            >
              All Pages (Continuous)
            </button>
            <button
              type="button"
              onClick={() => {
                stopPlayback();
                onChangeAudioScope('per-page');
              }}
              className={`rounded-[7px] py-1 text-[10.5px] font-extrabold transition-colors ${
                audioScope === 'per-page'
                  ? 'bg-[#0B7AF4] text-white shadow-sm'
                  : 'text-[#31507B] hover:bg-[#EBF4FE]'
              }`}
            >
              This Page Only
            </button>
          </div>
        ) : null}

        {uploadProgress !== null ? (
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#D8E9FB]">
            <div
              className="h-full bg-[#0B7AF4] transition-all"
              style={{width: `${uploadProgress}%`}}
            />
          </div>
        ) : null}

        {errorMessage ? (
          <p role="alert" className="rounded-[8px] bg-[#FEE2E2] px-2.5 py-1.5 text-[11px] font-semibold text-[#B91C1C]">
            {errorMessage}
          </p>
        ) : null}

        {/* Active Track Editor Card with Waveform & Trim Handles */}
        {hasSelectedTrack ? (
          <div className="rounded-[12px] border border-[#C9DFF7] bg-white/90 p-2.5 shadow-sm space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <button
                  type="button"
                  aria-label={isActivePlaying ? 'Pause selected track' : 'Play selected track'}
                  onClick={() => void handleToggleActivePlay()}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0B7AF4] text-white shadow-sm hover:bg-[#0867D4]"
                >
                  {isActivePlaying ? (
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Play className="h-3.5 w-3.5 translate-x-[0.5px]" aria-hidden="true" />
                  )}
                </button>
                <div className="min-w-0">
                  <p className="truncate text-[12px] font-extrabold text-[#102342]">
                    {normalizedAudio.title ?? 'Selected Track'}
                  </p>
                  <p className="text-[10px] font-semibold text-[#4C6282] tabular-nums">
                    {formatAudioTimePrecise(trimStartSec)} – {formatAudioTimePrecise(trimEndSec)} ({formatAudioTime(segmentDurationSec)} / {formatAudioTime(durationSec)})
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  title="Replace audio"
                  aria-label="Replace audio"
                  onClick={() => inputRef.current?.click()}
                  className="editor-format-btn flex h-7 w-7 items-center justify-center rounded-[7px]"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  title="Remove audio"
                  aria-label="Remove audio"
                  onClick={() => handleSelectBuiltInTrack('audio-none', 'No Background Music')}
                  className="flex h-7 w-7 items-center justify-center rounded-[7px] border border-[#FECACA] bg-[#FEF2F2] text-[#DC2626] hover:bg-[#FEE2E2]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Interactive Waveform Trimmer */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[10px] font-bold text-[#0A58CC]">
                <span className="inline-flex items-center gap-1">
                  <Scissors className="h-3 w-3" aria-hidden="true" />
                  Drag handles to trim segment
                </span>
                {isTrimmed ? (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateAudio(
                        normalizeAudioConfig({
                          ...normalizedAudio,
                          trimStartSec: 0,
                          trimEndSec: durationSec,
                        }),
                      )
                    }
                    className="inline-flex items-center gap-0.5 text-[10px] font-extrabold text-[#0B7AF4] hover:underline"
                  >
                    <RotateCcw className="h-2.5 w-2.5" aria-hidden="true" />
                    Reset Trim
                  </button>
                ) : null}
              </div>

              <div
                ref={timelineRef}
                className="relative h-[46px] w-full select-none overflow-hidden rounded-[9px] border border-[#CFE1F5] bg-[#EDF4FC] px-0.5 touch-none"
              >
                {/* Waveform bars */}
                <div className="flex h-full w-full items-center justify-between gap-[1.5px] px-1">
                  {waveformPeaks.map((peak, i) => {
                    const barRatio = (i + 0.5) / waveformPeaks.length;
                    const barPct = barRatio * 100;
                    const inSelection = barPct >= startPct && barPct <= endPct;
                    return (
                      <div
                        key={i}
                        className={`flex-1 rounded-full transition-colors ${
                          inSelection ? 'bg-[#0B7AF4]' : 'bg-[#B7CEE8]'
                        }`}
                        style={{height: `${Math.max(16, Math.round(peak * 82))}%`}}
                      />
                    );
                  })}
                </div>

                {/* Shaded trimmed-out left region */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 bg-[#102342]/18"
                  style={{width: `${startPct}%`}}
                />
                {/* Shaded trimmed-out right region */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-0 bg-[#102342]/18"
                  style={{width: `${Math.max(0, 100 - endPct)}%`}}
                />

                {/* Active border top & bottom */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 border-y-2 border-[#0B7AF4]"
                  style={{left: `${startPct}%`, right: `${Math.max(0, 100 - endPct)}%`}}
                />

                {/* Live playhead indicator */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 w-[2px] bg-[#102342]"
                  style={{left: `${playheadPct}%`}}
                />

                {/* Start Trim Handle */}
                <button
                  type="button"
                  aria-label="Trim start handle"
                  onPointerDown={(e) => handleTimelinePointerDown(e, 'start')}
                  onPointerMove={handleTimelinePointerMove}
                  onPointerUp={handleTimelinePointerUp}
                  style={{left: `calc(${startPct}% - 1px)`}}
                  className="absolute inset-y-0 z-10 flex w-3.5 cursor-ew-resize items-center justify-center rounded-l-[6px] bg-[#0B7AF4] text-white shadow touch-none"
                >
                  <span className="h-4 w-[2px] rounded-full bg-white/90" />
                </button>

                {/* End Trim Handle */}
                <button
                  type="button"
                  aria-label="Trim end handle"
                  onPointerDown={(e) => handleTimelinePointerDown(e, 'end')}
                  onPointerMove={handleTimelinePointerMove}
                  onPointerUp={handleTimelinePointerUp}
                  style={{left: `calc(${endPct}% - 13px)`}}
                  className="absolute inset-y-0 z-10 flex w-3.5 cursor-ew-resize items-center justify-center rounded-r-[6px] bg-[#0B7AF4] text-white shadow touch-none"
                >
                  <span className="h-4 w-[2px] rounded-full bg-white/90" />
                </button>
              </div>
            </div>

            {/* Volume + Mute + Loop */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label={normalizedAudio.muted ? 'Unmute audio' : 'Mute audio'}
                onClick={() =>
                  onUpdateAudio(
                    normalizeAudioConfig({
                      ...normalizedAudio,
                      muted: !normalizedAudio.muted,
                    }),
                  )
                }
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-[7px] border ${
                  normalizedAudio.muted
                    ? 'border-[#FECACA] bg-[#FEF2F2] text-[#DC2626]'
                    : 'border-[#CFE1F5] bg-[#EDF4FC] text-[#0A58CC]'
                }`}
              >
                {normalizedAudio.muted ? (
                  <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>

              <input
                type="range"
                aria-label="Audio volume"
                min={0}
                max={100}
                value={Math.round(normalizedAudio.volume * 100)}
                onChange={(e) =>
                  onUpdateAudio(
                    normalizeAudioConfig({
                      ...normalizedAudio,
                      volume: Number(e.target.value) / 100,
                      muted: false,
                    }),
                  )
                }
                className="w-full accent-[#0B7AF4]"
              />
              <span className="w-8 shrink-0 text-right text-[10.5px] font-extrabold text-[#0A58CC] tabular-nums">
                {normalizedAudio.muted ? '0%' : `${Math.round(normalizedAudio.volume * 100)}%`}
              </span>

              <button
                type="button"
                aria-label="Toggle loop"
                aria-pressed={Boolean(normalizedAudio.loop)}
                onClick={() =>
                  onUpdateAudio(
                    normalizeAudioConfig({
                      ...normalizedAudio,
                      loop: !normalizedAudio.loop,
                    }),
                  )
                }
                className={`inline-flex h-7 shrink-0 items-center gap-1 rounded-[7px] border px-2 text-[10px] font-extrabold transition-colors ${
                  normalizedAudio.loop
                    ? 'border-[#0B7AF4] bg-[#DCEEFF] text-[#0550C2]'
                    : 'border-[#CFE1F5] bg-white text-[#4C6282]'
                }`}
              >
                <Repeat className="h-3 w-3" aria-hidden="true" />
                Loop
              </button>
            </div>

            {/* Fade In, Fade Out, Start Offset */}
            <div className="grid grid-cols-3 gap-2 text-[9.5px] font-bold text-[#0A58CC]">
              <label className="space-y-0.5">
                <span className="flex justify-between">
                  <span>Fade In</span>
                  <span className="tabular-nums">{(normalizedAudio.fadeInSec ?? 0).toFixed(1)}s</span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={Math.min(5, Number((segmentDurationSec / 2).toFixed(1)))}
                  step={0.5}
                  value={normalizedAudio.fadeInSec ?? 0}
                  onChange={(e) =>
                    onUpdateAudio(
                      normalizeAudioConfig({
                        ...normalizedAudio,
                        fadeInSec: Number(e.target.value),
                      }),
                    )
                  }
                  className="w-full accent-[#0B7AF4]"
                />
              </label>

              <label className="space-y-0.5">
                <span className="flex justify-between">
                  <span>Fade Out</span>
                  <span className="tabular-nums">{(normalizedAudio.fadeOutSec ?? 0).toFixed(1)}s</span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={Math.min(5, Number((segmentDurationSec / 2).toFixed(1)))}
                  step={0.5}
                  value={normalizedAudio.fadeOutSec ?? 0}
                  onChange={(e) =>
                    onUpdateAudio(
                      normalizeAudioConfig({
                        ...normalizedAudio,
                        fadeOutSec: Number(e.target.value),
                      }),
                    )
                  }
                  className="w-full accent-[#0B7AF4]"
                />
              </label>

              <label className="space-y-0.5">
                <span className="flex justify-between">
                  <span>Start Delay</span>
                  <span className="tabular-nums">{(normalizedAudio.playbackStartOffsetSec ?? 0).toFixed(1)}s</span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={15}
                  step={0.5}
                  value={normalizedAudio.playbackStartOffsetSec ?? 0}
                  onChange={(e) =>
                    onUpdateAudio(
                      normalizeAudioConfig({
                        ...normalizedAudio,
                        playbackStartOffsetSec: Number(e.target.value),
                      }),
                    )
                  }
                  className="w-full accent-[#0B7AF4]"
                />
              </label>
            </div>
          </div>
        ) : null}

        {/* Track Library (Uploaded + Built-in) */}
        <div className="space-y-1">
          <p className="text-[10.5px] font-extrabold text-[#0A58CC]">
            Soundtrack Library
          </p>

          {uploadedTracks.map((asset) => {
            const isSelected = normalizedAudio.trackId === asset.id;
            const isPlaying = playingTrackId === asset.id;
            return (
              <div
                key={asset.id}
                className={`flex items-center justify-between gap-2 rounded-[9px] border px-2 py-1.5 ${
                  isSelected
                    ? 'border-[#0B7AF4] bg-[#E3F1FE]'
                    : 'border-[#D4E6FA] bg-white/80'
                }`}
              >
                <div className="flex min-w-0 items-center gap-2">
                  <button
                    type="button"
                    aria-label={isPlaying ? `Pause ${asset.name}` : `Play ${asset.name}`}
                    onClick={() => void handleToggleLibraryPlay(asset.id, asset.url)}
                    className="editor-format-btn flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
                  >
                    {isPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleSelectUploadedTrack(asset)}
                    className="min-w-0 text-left"
                  >
                    <p className="truncate text-[11.5px] font-bold text-[#102342]">{asset.name}</p>
                    <p className="text-[9.5px] font-medium text-[#4C6282]">Uploaded audio</p>
                  </button>
                </div>
                {isSelected ? (
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0B7AF4] text-white">
                    <Check className="h-3 w-3" aria-hidden="true" />
                  </span>
                ) : null}
              </div>
            );
          })}

          {BUILTIN_EDITOR_AUDIO_TRACKS.map((track) => {
            const isNone = track.id === 'audio-none';
            const isSelected = isNone
              ? !hasSelectedTrack
              : normalizedAudio.trackId === track.id;
            const isPlaying = playingTrackId === track.id;
            return (
              <div
                key={track.id}
                className={`flex items-center justify-between gap-2 rounded-[9px] border px-2 py-1.5 ${
                  isSelected
                    ? 'border-[#0B7AF4] bg-[#E3F1FE]'
                    : 'border-[#D4E6FA] bg-white/80'
                }`}
              >
                <div className="flex min-w-0 items-center gap-2">
                  {isNone ? (
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EDF4FC] text-[#4C6282]">
                      <VolumeX className="h-3 w-3" aria-hidden="true" />
                    </span>
                  ) : (
                    <button
                      type="button"
                      aria-label={isPlaying ? `Pause ${track.title}` : `Play ${track.title}`}
                      onClick={() => void handleToggleLibraryPlay(track.id, null)}
                      className="editor-format-btn flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
                    >
                      {isPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleSelectBuiltInTrack(track.id, track.title)}
                    className="min-w-0 text-left"
                  >
                    <p className="truncate text-[11.5px] font-bold text-[#102342]">
                      {track.title}
                    </p>
                    <p className="text-[9.5px] font-medium text-[#4C6282]">
                      {track.mood} • {track.durationLabel}
                    </p>
                  </button>
                </div>

                {isSelected ? (
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0B7AF4] text-white">
                    <Check className="h-3 w-3" aria-hidden="true" />
                  </span>
                ) : (
                  <Music className="h-3 w-3 shrink-0 text-[#89A5C7]" aria-hidden="true" />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
