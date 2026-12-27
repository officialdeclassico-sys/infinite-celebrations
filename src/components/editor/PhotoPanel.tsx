import React, {useRef, useState} from 'react';
import {
  ChevronDown,
  ChevronUp,
  ImagePlus,
  RefreshCw,
  Trash2,
  Upload,
} from 'lucide-react';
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
  onSelectImage?: (imageId: string) => void;
  onAddImage: (asset: UploadedMediaAsset) => void;
  onReplaceImage: (imageId: string, src: string, alt: string) => void;
  onUpdateImage: (imageId: string, patch: Partial<ImageElement>) => void;
  onDeleteImage: (imageId: string) => void;
  isOpen?: boolean;
  onClose?: () => void;
}

export const PhotoPanel: React.FC<PhotoPanelProps> = ({
  document,
  selectedImage,
  onSelectImage,
  onAddImage,
  onReplaceImage,
  onUpdateImage,
  onDeleteImage,
  isOpen = true,
  onClose,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const pageImages = document.elements.filter(
    (el): el is ImageElement => el.type === 'image',
  );
  const activeImage = selectedImage ?? pageImages[0] ?? null;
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
      className="editor-drawer w-full max-h-[38dvh] shrink-0 overflow-y-auto rounded-t-[20px] px-3 pb-7 pt-2 sm:max-h-[40dvh] sm:px-4"
    >
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-2.5">
        {/* Header Row — matches Audio Editor header arrangement */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <h2 className="text-[12.5px] font-extrabold text-[#0851C9] truncate">
              Photo
            </h2>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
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
            <input
              ref={replaceInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                if (activeImage) {
                  void handleFile(e.target.files?.[0], activeImage.id);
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
              Upload Photo
            </button>
            {onClose ? (
              <button
                type="button"
                onClick={onClose}
                aria-expanded={isOpen}
                aria-label={isOpen ? 'Close photo drawer' : 'Open photo drawer'}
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
              Uploading photo... {uploadProgress}%
            </p>
          </div>
        ) : null}

        {errorMessage ? (
          <p role="alert" className="rounded-[9px] bg-[#FEE2E2] px-3 py-2 text-[11.5px] font-semibold text-[#B91C1C]">
            {errorMessage}
          </p>
        ) : null}

        {/* Active photo editing controls — always visible when Photo panel is open */}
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
                    Adjust fit, crop focus &amp; opacity • Drag to reposition
                  </p>
                </div>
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
                  aria-label="Delete photo"
                  onClick={() => onDeleteImage(activeImage.id)}
                  className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-[#FEE2E2] text-[#DC2626] hover:bg-[#FECACA]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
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
          <div className="flex flex-col items-center justify-center rounded-[12px] border border-dashed border-[#A8C9EE] bg-white/60 py-4 text-center">
            <ImagePlus className="h-6 w-6 text-[#128DF0]" aria-hidden="true" />
            <p className="mt-1 text-[12px] font-bold text-[#102342]">No photo selected</p>
            <p className="text-[11px] font-medium text-[#4C6282]">Upload a photo from your device.</p>
          </div>
        )}

        {/* Manage Photos & My Uploads */}
        <div className="space-y-2.5">
            {/* Manage Photos on this page */}
            {pageImages.length > 0 ? (
              <div className="rounded-[11px] border border-[#D4E6FA] bg-white/75 p-2">
                <p className="mb-1.5 text-[11px] font-bold text-[#0A58CC]">
                  Manage Photos on This Page ({pageImages.length})
                </p>
                <div className="space-y-1.5">
                  {pageImages.map((img) => {
                    const isSelected = activeImage?.id === img.id;
                    return (
                      <div
                        key={img.id}
                        className={`flex items-center justify-between gap-2 rounded-[8px] px-2 py-1.5 ${
                          isSelected ? 'bg-[#DCEEFF]' : 'bg-[#F4F9FF]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => onSelectImage?.(img.id)}
                          className="flex min-w-0 flex-1 items-center gap-2 text-left"
                        >
                          <img
                            src={img.src}
                            alt={img.alt}
                            className="h-8 w-8 shrink-0 rounded-[6px] border border-[#CFE2F7] object-cover"
                          />
                          <span className="truncate text-[11.5px] font-semibold text-[#102342]">
                            {img.name}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteImage(img.id)}
                          aria-label={`Remove ${img.name}`}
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
                    activeImage
                      ? replaceInputRef.current?.click()
                      : inputRef.current?.click()
                  }
                  className="inline-flex items-center gap-1 text-[10.5px] font-bold text-[#0B7AF4] hover:text-[#0851C9]"
                >
                  <RefreshCw className="h-3 w-3" aria-hidden="true" />
                  {activeImage ? 'Replace Photo' : 'Add Photo'}
                </button>
              </div>
              {photoAssets.length > 0 ? (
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
                      className="h-12 w-12 shrink-0 overflow-hidden rounded-[8px] border border-[#CFE2F7] shadow-sm hover:border-[#0B7AF4]"
                      title={`Use ${asset.name}`}
                    >
                      <img src={asset.url} alt={asset.name} className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-[11px] font-medium text-[#4C6282]">
                  Uploaded photos will appear here for quick reuse across pages.
                </p>
              )}
            </div>
        </div>
      </div>
    </section>
  );
};
