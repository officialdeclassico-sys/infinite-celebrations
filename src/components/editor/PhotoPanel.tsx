import React, {useRef, useState} from 'react';
import {ImagePlus, RefreshCw, Trash2, Upload} from 'lucide-react';
import {uploadEditorMediaAsset} from '../../lib/editorRepository';
import type {
  DesignDocument,
  ImageElement,
  ImageFitMode,
  UploadedMediaAsset,
} from '../../utils/editorTypes';

interface PhotoPanelProps {
  document: DesignDocument;
  selectedImage: ImageElement | null;
  onAddImage: (asset: UploadedMediaAsset) => void;
  onReplaceImage: (imageId: string, src: string, alt: string) => void;
  onUpdateImage: (imageId: string, patch: Partial<ImageElement>) => void;
  onDeleteImage: (imageId: string) => void;
}

export const PhotoPanel: React.FC<PhotoPanelProps> = ({
  document,
  selectedImage,
  onAddImage,
  onReplaceImage,
  onUpdateImage,
  onDeleteImage,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const activeImage =
    selectedImage ??
    document.elements.find((el): el is ImageElement => el.type === 'image') ??
    null;

  const photoAssets = document.uploadedAssets.filter((a) => a.kind === 'image');

  const handleFile = async (file: File | undefined, replaceTargetId?: string) => {
    if (!file) return;
    setErrorMessage(null);
    setUploadProgress(5);
    const result = await uploadEditorMediaAsset({
      file,
      kind: 'image',
      templateId: document.templateId,
      onProgress: (pct) => setUploadProgress(pct),
    });
    setUploadProgress(null);

    if (result.error || !result.asset) {
      setErrorMessage(result.error ?? 'Could not upload photo.');
      return;
    }

    if (replaceTargetId) {
      onReplaceImage(replaceTargetId, result.asset.url, result.asset.name);
    } else {
      onAddImage(result.asset);
    }
  };

  return (
    <section
      aria-label="Photo tools"
      className="editor-drawer w-full max-h-[42dvh] shrink-0 overflow-y-auto rounded-t-[20px] px-3.5 pb-3 pt-3 sm:px-5"
    >
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[13px] font-extrabold text-[#0851C9]">Photos</h2>
          <div className="flex items-center gap-1.5">
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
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
              Add Photo
            </button>

            {activeImage ? (
              <>
                <input
                  ref={replaceInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    void handleFile(e.target.files?.[0], activeImage.id);
                    e.target.value = '';
                  }}
                />
                <button
                  type="button"
                  onClick={() => replaceInputRef.current?.click()}
                  className="editor-format-btn inline-flex h-[32px] items-center gap-1 rounded-[8px] px-2.5 text-[11.5px] font-bold"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  Replace
                </button>
              </>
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
              Uploading photo... {uploadProgress}%
            </p>
          </div>
        ) : null}

        {errorMessage ? (
          <p role="alert" className="rounded-[9px] bg-[#FEE2E2] px-3 py-2 text-[11.5px] font-semibold text-[#B91C1C]">
            {errorMessage}
          </p>
        ) : null}

        {activeImage ? (
          <div className="rounded-[12px] border border-[#D4E6FA] bg-white/80 p-2.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <img
                  src={activeImage.src}
                  alt={activeImage.alt}
                  className="h-10 w-10 shrink-0 rounded-[7px] object-cover border border-[#DCEBFA]"
                />
                <div className="min-w-0">
                  <p className="truncate text-[12px] font-bold text-[#102342]">
                    {activeImage.name}
                  </p>
                  <p className="text-[10.5px] font-medium text-[#4C6282]">
                    Adjust fit, crop focus &amp; opacity
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Delete photo"
                onClick={() => onDeleteImage(activeImage.id)}
                className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-[#FEE2E2] text-[#DC2626] hover:bg-[#FECACA]"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            {/* Fit mode */}
            <div className="grid grid-cols-3 gap-1.5">
              {(['cover', 'contain', 'fill'] as ImageFitMode[]).map((fit) => (
                <button
                  key={fit}
                  type="button"
                  onClick={() => onUpdateImage(activeImage.id, {fit})}
                  className={`rounded-[7px] py-1 text-[11px] font-bold capitalize transition-colors ${
                    activeImage.fit === fit
                      ? 'bg-[#0B7AF4] text-white'
                      : 'bg-[#E9F2FD] text-[#0A58CC] hover:bg-[#DCEBFC]'
                  }`}
                >
                  {fit}
                </button>
              ))}
            </div>

            {/* Crop sliders */}
            <div className="grid grid-cols-2 gap-3 text-[10.5px] font-bold text-[#0A58CC]">
              <label className="space-y-1">
                <span>Focus X ({Math.round(activeImage.cropX)}%)</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={activeImage.cropX}
                  onChange={(e) =>
                    onUpdateImage(activeImage.id, {cropX: Number(e.target.value)})
                  }
                  className="w-full accent-[#0B7AF4]"
                />
              </label>
              <label className="space-y-1">
                <span>Focus Y ({Math.round(activeImage.cropY)}%)</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={activeImage.cropY}
                  onChange={(e) =>
                    onUpdateImage(activeImage.id, {cropY: Number(e.target.value)})
                  }
                  className="w-full accent-[#0B7AF4]"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3 text-[10.5px] font-bold text-[#0A58CC]">
              <label className="space-y-1">
                <span>Rotation ({Math.round(activeImage.rotation)}°)</span>
                <input
                  type="range"
                  min={-45}
                  max={45}
                  value={activeImage.rotation}
                  onChange={(e) =>
                    onUpdateImage(activeImage.id, {rotation: Number(e.target.value)})
                  }
                  className="w-full accent-[#0B7AF4]"
                />
              </label>
              <label className="space-y-1">
                <span>Opacity ({Math.round(activeImage.opacity * 100)}%)</span>
                <input
                  type="range"
                  min={20}
                  max={100}
                  value={Math.round(activeImage.opacity * 100)}
                  onChange={(e) =>
                    onUpdateImage(activeImage.id, {opacity: Number(e.target.value) / 100})
                  }
                  className="w-full accent-[#0B7AF4]"
                />
              </label>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-[12px] border border-dashed border-[#A8C9EE] bg-white/60 py-5 text-center">
            <ImagePlus className="h-6 w-6 text-[#128DF0]" aria-hidden="true" />
            <p className="mt-1 text-[12px] font-bold text-[#102342]">No photo selected</p>
            <p className="text-[11px] font-medium text-[#4C6282]">Upload a photo from your device.</p>
          </div>
        )}

        {photoAssets.length > 0 ? (
          <div>
            <p className="mb-1.5 text-[11px] font-bold text-[#0A58CC]">Your Uploaded Photos</p>
            <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
              {photoAssets.map((asset) => (
                <button
                  key={asset.id}
                  type="button"
                  onClick={() =>
                    activeImage
                      ? onReplaceImage(activeImage.id, asset.url, asset.name)
                      : onAddImage(asset)
                  }
                  className="h-12 w-12 shrink-0 overflow-hidden rounded-[8px] border border-[#CFE2F7] shadow-sm"
                  title={`Use ${asset.name}`}
                >
                  <img src={asset.url} alt={asset.name} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
};
