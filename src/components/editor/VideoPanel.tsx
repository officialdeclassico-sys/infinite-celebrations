import React, {useRef, useState} from 'react';
import {Trash2, Upload, Video, Volume2, VolumeX} from 'lucide-react';
import {uploadEditorMediaAsset} from '../../lib/editorRepository';
import type {
  DesignDocument,
  UploadedMediaAsset,
  VideoElement,
} from '../../utils/editorTypes';

interface VideoPanelProps {
  document: DesignDocument;
  selectedVideo: VideoElement | null;
  onAddVideo: (asset: UploadedMediaAsset) => void;
  onUpdateVideo: (videoId: string, patch: Partial<VideoElement>) => void;
  onDeleteVideo: (videoId: string) => void;
}

export const VideoPanel: React.FC<VideoPanelProps> = ({
  document,
  selectedVideo,
  onAddVideo,
  onUpdateVideo,
  onDeleteVideo,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const activeVideo =
    selectedVideo ??
    document.elements.find((el): el is VideoElement => el.type === 'video') ??
    null;

  const handleFile = async (file: File | undefined) => {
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
    onAddVideo(result.asset);
  };

  return (
    <section
      aria-label="Video tools"
      className="editor-drawer w-full max-h-[42dvh] shrink-0 overflow-y-auto rounded-t-[20px] px-3.5 pb-3 pt-3 sm:px-5"
    >
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[13px] font-extrabold text-[#0851C9]">Video</h2>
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
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="editor-add-text-btn inline-flex h-[32px] items-center gap-1.5 rounded-[8px] px-3 text-[11.5px] font-extrabold"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            Upload Video
          </button>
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
              <div className="flex items-center gap-1.5">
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
              className="max-h-[120px] w-full rounded-[8px] bg-black object-contain"
            />
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-[12px] border border-dashed border-[#A8C9EE] bg-white/65 py-6 text-center">
            <Video className="h-6 w-6 text-[#128DF0]" aria-hidden="true" />
            <p className="mt-1.5 text-[12px] font-bold text-[#102342]">No video added yet</p>
            <p className="text-[11px] font-medium text-[#4C6282]">
              Supports MP4, WebM, and MOV up to 50 MB.
            </p>
          </div>
        )}
      </div>
    </section>
  );
};
