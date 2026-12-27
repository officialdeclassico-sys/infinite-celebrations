import React, {useRef, useState} from 'react';
import {
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Repeat,
  Trash2,
  Upload,
  Video,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {uploadEditorMediaAsset} from '../../lib/editorRepository';
import type {
  DesignDocument,
  ImageFitMode,
  UploadedMediaAsset,
  VideoElement,
} from '../../utils/editorTypes';

interface VideoPanelProps {
  document: DesignDocument;
  selectedVideo: VideoElement | null;
  onSelectVideo?: (videoId: string) => void;
  onAddVideo: (asset: UploadedMediaAsset) => void;
  onReplaceVideo?: (videoId: string, src: string, name: string) => void;
  onUpdateVideo: (videoId: string, patch: Partial<VideoElement>) => void;
  onDeleteVideo: (videoId: string) => void;
  isOpen?: boolean;
  onClose?: () => void;
}

export const VideoPanel: React.FC<VideoPanelProps> = ({
  document,
  selectedVideo,
  onSelectVideo,
  onAddVideo,
  onReplaceVideo,
  onUpdateVideo,
  onDeleteVideo,
  isOpen = true,
  onClose,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const pageVideos = document.elements.filter(
    (el): el is VideoElement => el.type === 'video',
  );
  const activeVideo = selectedVideo ?? pageVideos[0] ?? null;
  const videoAssets = document.uploadedAssets.filter((a) => a.kind === 'video');

  const handleFile = async (file: File | undefined, replaceTargetId?: string) => {
    if (!file) return;
    setErrorMessage(null);
    setUploadProgress(5);
    const result = await uploadEditorMediaAsset({
      file,
      kind: 'video',
      templateId: document.templateId,
      onProgress: (pct) => setUploadProgress(pct),
    });
    setUploadProgress(null);

    if (result.error || !result.asset) {
      setErrorMessage(result.error ?? 'Could not upload video.');
      return;
    }
    if (replaceTargetId && onReplaceVideo) {
      onReplaceVideo(replaceTargetId, result.asset.url, result.asset.name);
    } else {
      onAddVideo(result.asset);
    }
  };

  return (
    <section
      aria-label="Video tools"
      className="editor-drawer w-full max-h-[38dvh] shrink-0 overflow-y-auto rounded-t-[20px] px-3 pb-7 pt-2 sm:max-h-[40dvh] sm:px-4"
    >
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-2.5">
        {/* Header Row — matches Audio Editor header arrangement */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <h2 className="text-[12.5px] font-extrabold text-[#0851C9] truncate">
              Video
            </h2>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <input
              ref={inputRef}
              type="file"
              accept="video/mp4,video/webm,video/quicktime,video/*"
              className="hidden"
              onChange={(e) => {
                void handleFile(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
            <input
              ref={replaceInputRef}
              type="file"
              accept="video/mp4,video/webm,video/quicktime,video/*"
              className="hidden"
              onChange={(e) => {
                if (activeVideo) {
                  void handleFile(e.target.files?.[0], activeVideo.id);
                } else {
                  void handleFile(e.target.files?.[0]);
                }
                e.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="editor-add-text-btn inline-flex h-[28px] items-center gap-1 rounded-[7px] px-2.5 text-[11px] font-extrabold"
            >
              <Upload className="h-3 w-3" aria-hidden="true" />
              Upload Video
            </button>
            {onClose ? (
              <button
                type="button"
                onClick={onClose}
                aria-expanded={isOpen}
                aria-label={isOpen ? 'Close video drawer' : 'Open video drawer'}
                className="editor-format-btn flex h-[28px] w-[28px] items-center justify-center rounded-[7px]"
              >
                {isOpen ? (
                  <ChevronUp className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
                )}
              </button>
            ) : null}
          </div>
        </div>

        {uploadProgress !== null ? (
          <div className="space-y-1">
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#D8E9FB]">
              <div
                className="h-full bg-[#0B7AF4] transition-all"
                style={{width: `${uploadProgress}%`}}
              />
            </div>
            <p className="text-[11px] font-semibold text-[#0A58CC]">
              Uploading video... {uploadProgress}%
            </p>
          </div>
        ) : null}

        {errorMessage ? (
          <p role="alert" className="rounded-[9px] bg-[#FEE2E2] px-3 py-2 text-[11.5px] font-semibold text-[#B91C1C]">
            {errorMessage}
          </p>
        ) : null}

        {/* Active video preview & controls — always visible when Video panel is open */}
        {activeVideo ? (
          <div className="space-y-2.5 rounded-[12px] border border-[#D4E6FA] bg-white/80 p-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-[12px] font-bold text-[#102342]">
                  {activeVideo.nameLabel}
                </p>
                <p className="text-[10.5px] font-medium text-[#4C6282]">
                  MP4 / WebM • Drag on canvas to reposition
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => replaceInputRef.current?.click()}
                  className="editor-format-btn inline-flex h-8 items-center gap-1 rounded-[8px] px-2 text-[11px] font-bold"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  Replace
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateVideo(activeVideo.id, {loop: !activeVideo.loop})}
                  aria-label={activeVideo.loop ? 'Disable video loop' : 'Enable video loop'}
                  aria-pressed={activeVideo.loop}
                  className={`flex h-8 w-8 items-center justify-center rounded-[8px] transition-colors ${
                    activeVideo.loop
                      ? 'bg-[#0B7AF4] text-white'
                      : 'editor-format-btn'
                  }`}
                >
                  <Repeat className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateVideo(activeVideo.id, {muted: !activeVideo.muted})}
                  aria-label={activeVideo.muted ? 'Unmute video' : 'Mute video'}
                  className="editor-format-btn flex h-8 w-8 items-center justify-center rounded-[8px]"
                >
                  {activeVideo.muted ? (
                    <VolumeX className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteVideo(activeVideo.id)}
                  aria-label="Remove video"
                  className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-[#FEE2E2] text-[#DC2626] hover:bg-[#FECACA]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <video
              src={activeVideo.src}
              controls
              playsInline
              muted={activeVideo.muted}
              loop={activeVideo.loop}
              className="max-h-[120px] w-full rounded-[8px] bg-black object-contain"
            />

            {/* Fit mode */}
            <div className="grid grid-cols-3 gap-1.5">
              {(['cover', 'contain', 'fill'] as ImageFitMode[]).map((fit) => (
                <button
                  key={fit}
                  type="button"
                  onClick={() => onUpdateVideo(activeVideo.id, {fit})}
                  className={`rounded-[7px] py-1 text-[11px] font-bold capitalize transition-colors ${
                    activeVideo.fit === fit
                      ? 'bg-[#0B7AF4] text-white'
                      : 'bg-[#E9F2FD] text-[#0A58CC] hover:bg-[#DCEBFC]'
                  }`}
                >
                  {fit}
                </button>
              ))}
            </div>

            {/* Rotation & Opacity */}
            <div className="grid grid-cols-2 gap-3 text-[10.5px] font-bold text-[#0A58CC]">
              <label className="space-y-1">
                <span>Rotation ({Math.round(activeVideo.rotation)}°)</span>
                <input
                  type="range"
                  min={-45}
                  max={45}
                  value={activeVideo.rotation}
                  onChange={(e) =>
                    onUpdateVideo(activeVideo.id, {rotation: Number(e.target.value)})
                  }
                  className="w-full accent-[#0B7AF4]"
                />
              </label>
              <label className="space-y-1">
                <span>Opacity ({Math.round(activeVideo.opacity * 100)}%)</span>
                <input
                  type="range"
                  min={20}
                  max={100}
                  value={Math.round(activeVideo.opacity * 100)}
                  onChange={(e) =>
                    onUpdateVideo(activeVideo.id, {opacity: Number(e.target.value) / 100})
                  }
                  className="w-full accent-[#0B7AF4]"
                />
              </label>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-[12px] border border-dashed border-[#A8C9EE] bg-white/65 py-5 text-center">
            <Video className="h-6 w-6 text-[#128DF0]" aria-hidden="true" />
            <p className="mt-1.5 text-[12px] font-bold text-[#102342]">No video added yet</p>
            <p className="text-[11px] font-medium text-[#4C6282]">
              Supports MP4, WebM, and MOV up to 50 MB.
            </p>
          </div>
        )}

        {/* Manage Videos & My Uploads */}
        <div className="space-y-2.5">
            {/* Manage Videos on this page */}
            {pageVideos.length > 0 ? (
              <div className="rounded-[11px] border border-[#D4E6FA] bg-white/75 p-2">
                <p className="mb-1.5 text-[11px] font-bold text-[#0A58CC]">
                  Manage Videos on This Page ({pageVideos.length})
                </p>
                <div className="space-y-1.5">
                  {pageVideos.map((vid) => {
                    const isSelected = activeVideo?.id === vid.id;
                    return (
                      <div
                        key={vid.id}
                        className={`flex items-center justify-between gap-2 rounded-[8px] px-2 py-1.5 ${
                          isSelected ? 'bg-[#DCEEFF]' : 'bg-[#F4F9FF]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => onSelectVideo?.(vid.id)}
                          className="flex min-w-0 flex-1 items-center gap-2 text-left"
                        >
                          <Video className="h-4 w-4 shrink-0 text-[#0B7AF4]" aria-hidden="true" />
                          <span className="truncate text-[11.5px] font-semibold text-[#102342]">
                            {vid.nameLabel}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteVideo(vid.id)}
                          aria-label={`Remove ${vid.nameLabel}`}
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[7px] bg-[#FEE2E2] text-[#DC2626] hover:bg-[#FECACA]"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {/* My Uploads library */}
            <div className="rounded-[11px] border border-[#D4E6FA] bg-white/75 p-2">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <p className="text-[11px] font-bold text-[#0A58CC]">My Uploads</p>
                <button
                  type="button"
                  onClick={() =>
                    activeVideo
                      ? replaceInputRef.current?.click()
                      : inputRef.current?.click()
                  }
                  className="inline-flex items-center gap-1 text-[10.5px] font-bold text-[#0B7AF4] hover:text-[#0851C9]"
                >
                  <RefreshCw className="h-3 w-3" aria-hidden="true" />
                  {activeVideo ? 'Replace Video' : 'Add Video'}
                </button>
              </div>
              {videoAssets.length > 0 ? (
                <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
                  {videoAssets.map((asset) => (
                    <button
                      key={asset.id}
                      type="button"
                      onClick={() =>
                        activeVideo && onReplaceVideo
                          ? onReplaceVideo(activeVideo.id, asset.url, asset.name)
                          : onAddVideo(asset)
                      }
                      className="flex shrink-0 items-center gap-1.5 rounded-[8px] border border-[#CFE2F7] bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#0A58CC] hover:border-[#0B7AF4]"
                      title={`Use ${asset.name}`}
                    >
                      <Video className="h-3.5 w-3.5" aria-hidden="true" />
                      <span className="max-w-[110px] truncate">{asset.name}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-[11px] font-medium text-[#4C6282]">
                  Uploaded videos will appear here for quick reuse across pages.
                </p>
              )}
            </div>
        </div>
      </div>
    </section>
  );
};
