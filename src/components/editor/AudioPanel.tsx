import React, {useEffect, useRef, useState} from 'react';
import {Check, Music, Pause, Play, Trash2, Upload, Volume2} from 'lucide-react';
import {uploadEditorMediaAsset} from '../../lib/editorRepository';
import {editorAudioController} from '../../utils/editorAudio';
import {BUILTIN_EDITOR_AUDIO_TRACKS} from '../../utils/editorPresets';
import type {AudioConfig, DesignDocument, UploadedMediaAsset} from '../../utils/editorTypes';

interface AudioPanelProps {
  document: DesignDocument;
  onUpdateAudio: (audio: AudioConfig) => void;
  onAddAudioAsset: (asset: UploadedMediaAsset) => void;
}

export const AudioPanel: React.FC<AudioPanelProps> = ({
  document,
  onUpdateAudio,
  onAddAudioAsset,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [playingTrackId, setPlayingTrackId] = useState<string | null>(() =>
    editorAudioController.getPlayingTrackId(),
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);

  useEffect(() => {
    editorAudioController.setVolume(document.audio.volume);
  }, [document.audio.volume]);

  useEffect(() => {
    return () => {
      editorAudioController.stop();
    };
  }, []);

  const togglePlay = async (trackId: string, uploadedSrc: string | null) => {
    if (playingTrackId === trackId) {
      editorAudioController.stop();
      setPlayingTrackId(null);
      return;
    }
    await editorAudioController.play(trackId, uploadedSrc, document.audio.volume);
    setPlayingTrackId(trackId);
  };

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setErrorMessage(null);
    setUploadProgress(10);
    const result = await uploadEditorMediaAsset({
      file,
      kind: 'audio',
      templateId: document.templateId,
      onProgress: (pct) => setUploadProgress(pct),
    });
    setUploadProgress(null);

    if (result.error || !result.asset) {
      setErrorMessage(result.error ?? 'Could not upload audio file.');
      return;
    }

    onAddAudioAsset(result.asset);
    onUpdateAudio({
      trackId: result.asset.id,
      title: result.asset.name,
      src: result.asset.url,
      isUploaded: true,
      volume: document.audio.volume,
      durationLabel: 'Custom',
    });
  };

  const uploadedTracks = document.uploadedAssets.filter((a) => a.kind === 'audio');

  return (
    <section
      aria-label="Audio tools"
      className="editor-drawer w-full max-h-[42dvh] shrink-0 overflow-y-auto rounded-t-[20px] px-3.5 pb-3 pt-3 sm:px-5"
    >
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[13px] font-extrabold text-[#0851C9]">Background Audio</h2>
          <div className="flex items-center gap-1.5">
            <input
              ref={inputRef}
              type="file"
              accept="audio/*"
              className="hidden"
              onChange={(e) => {
                void handleFile(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="editor-add-text-btn inline-flex h-[32px] items-center gap-1.5 rounded-[8px] px-3 text-[11.5px] font-extrabold"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              Upload Audio
            </button>
          </div>
        </div>

        {uploadProgress !== null ? (
          <div className="h-2 w-full overflow-hidden rounded-full bg-[#D8E9FB]">
            <div
              className="h-full bg-[#0B7AF4] transition-all"
              style={{width: `${uploadProgress}%`}}
            />
          </div>
        ) : null}

        {errorMessage ? (
          <p role="alert" className="rounded-[9px] bg-[#FEE2E2] px-3 py-2 text-[11.5px] font-semibold text-[#B91C1C]">
            {errorMessage}
          </p>
        ) : null}

        {/* Volume Slider */}
        <label className="flex items-center gap-2.5 rounded-[10px] border border-[#D4E6FA] bg-white/75 px-3 py-2 text-[11px] font-bold text-[#0A58CC]">
          <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="shrink-0">Volume</span>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(document.audio.volume * 100)}
            onChange={(e) =>
              onUpdateAudio({
                ...document.audio,
                volume: Number(e.target.value) / 100,
              })
            }
            className="w-full accent-[#0B7AF4]"
          />
          <span className="w-8 text-right tabular-nums">
            {Math.round(document.audio.volume * 100)}%
          </span>
        </label>

        {/* Built-in & Uploaded Tracks */}
        <div className="space-y-1.5">
          {uploadedTracks.map((asset) => {
            const isSelected = document.audio.trackId === asset.id;
            const isPlaying = playingTrackId === asset.id;
            return (
              <div
                key={asset.id}
                className={`flex items-center justify-between gap-2 rounded-[10px] border px-2.5 py-2 ${
                  isSelected
                    ? 'border-[#0B7AF4] bg-[#E3F1FE]'
                    : 'border-[#D4E6FA] bg-white/80'
                }`}
              >
                <div className="flex min-w-0 items-center gap-2">
                  <button
                    type="button"
                    aria-label={isPlaying ? `Pause ${asset.name}` : `Play ${asset.name}`}
                    onClick={() => void togglePlay(asset.id, asset.url)}
                    className="editor-format-btn flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
                  >
                    {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateAudio({
                        trackId: asset.id,
                        title: asset.name,
                        src: asset.url,
                        isUploaded: true,
                        volume: document.audio.volume,
                        durationLabel: 'Custom',
                      })
                    }
                    className="min-w-0 text-left"
                  >
                    <p className="truncate text-[12px] font-bold text-[#102342]">{asset.name}</p>
                    <p className="text-[10px] font-medium text-[#4C6282]">Uploaded audio</p>
                  </button>
                </div>
                {isSelected ? (
                  <Check className="h-4 w-4 shrink-0 text-[#0B7AF4]" aria-hidden="true" />
                ) : null}
              </div>
            );
          })}

          {BUILTIN_EDITOR_AUDIO_TRACKS.map((track) => {
            const isSelected = document.audio.trackId === track.id;
            const isPlaying = playingTrackId === track.id;
            const isNone = track.id === 'audio-none';
            return (
              <div
                key={track.id}
                className={`flex items-center justify-between gap-2 rounded-[10px] border px-2.5 py-2 ${
                  isSelected
                    ? 'border-[#0B7AF4] bg-[#E3F1FE]'
                    : 'border-[#D4E6FA] bg-white/80'
                }`}
              >
                <div className="flex min-w-0 items-center gap-2">
                  {isNone ? (
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EDF4FC] text-[#4C6282]">
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  ) : (
                    <button
                      type="button"
                      aria-label={isPlaying ? `Pause ${track.title}` : `Play ${track.title}`}
                      onClick={() => void togglePlay(track.id, null)}
                      className="editor-format-btn flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
                    >
                      {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      if (isNone) {
                        editorAudioController.stop();
                        setPlayingTrackId(null);
                      }
                      onUpdateAudio({
                        trackId: isNone ? null : track.id,
                        title: isNone ? null : track.title,
                        src: null,
                        isUploaded: false,
                        volume: document.audio.volume,
                        durationLabel: track.durationLabel,
                      });
                    }}
                    className="min-w-0 text-left"
                  >
                    <p className="truncate text-[12px] font-bold text-[#102342]">
                      {track.title}
                    </p>
                    <p className="text-[10px] font-medium text-[#4C6282]">
                      {track.mood} • {track.durationLabel}
                    </p>
                  </button>
                </div>

                {isSelected || (isNone && !document.audio.trackId) ? (
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0B7AF4] text-white">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                ) : (
                  <Music className="h-3.5 w-3.5 shrink-0 text-[#89A5C7]" aria-hidden="true" />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
