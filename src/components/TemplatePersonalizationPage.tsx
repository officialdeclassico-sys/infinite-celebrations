import React, {useEffect, useRef, useState} from 'react';
import {
  Check,
  Eye,
  ImagePlus,
  Lock,
  Music,
  Pencil,
  Save,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  DEMO_TEMPLATES_CATALOG,
  buildInitialPersonalizationDraft,
  defaultTemplateAdapter,
  formatInrPrice,
  publishTemplateToMoment,
  type CelebrationTemplate,
  type TemplateBackendAdapter,
  type TemplatePersonalizationDraft,
} from '../utils/templates';
import {LOCAL_DEMO_MOMENT_USER_ID} from '../utils/moments';
import {NeumorphicPressable} from './NeumorphicPressable';
import {PageHeader} from './PageHeader';
import {TemplateArtwork} from './TemplateArtwork';

interface TemplatePersonalizationPageProps {
  templateId: string | null;
  onBack: () => void;
  onPublishedToMoments: () => void;
  backendAdapter?: TemplateBackendAdapter;
}

export const TemplatePersonalizationPage: React.FC<TemplatePersonalizationPageProps> = ({
  templateId,
  onBack,
  onPublishedToMoments,
  backendAdapter = defaultTemplateAdapter,
}) => {
  const [template, setTemplate] = useState<CelebrationTemplate | null>(null);
  const [draft, setDraft] = useState<TemplatePersonalizationDraft | null>(null);
  const [editingFieldId, setEditingFieldId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isFullPreviewOpen, setIsFullPreviewOpen] = useState(false);
  const [publishedSuccess, setPublishedSuccess] = useState(false);
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  useEffect(() => {
    let active = true;

    const loadTemplateAndDraft = async () => {
      setIsLoading(true);
      setErrorMessage(null);
      setPublishedSuccess(false);
      setStatusMessage(null);

      try {
        const userId = backendAdapter.getAuthenticatedUserId() ?? LOCAL_DEMO_MOMENT_USER_ID;
        const catalogTemplates = await backendAdapter.fetchPublishedTemplatesByCategory(
          'birthday-celebrations',
        );
        const found =
          catalogTemplates.find((tpl) => tpl.id === templateId) ??
          DEMO_TEMPLATES_CATALOG.find((tpl) => tpl.id === templateId) ??
          catalogTemplates[0] ??
          DEMO_TEMPLATES_CATALOG[0] ??
          null;

        if (!active) return;

        if (!found) {
          setTemplate(null);
          setDraft(null);
          setIsLoading(false);
          return;
        }

        setTemplate(found);
        const existingDraft = await backendAdapter.loadPersonalizationDraft(userId, found.id);
        if (!active) return;
        setDraft(existingDraft ?? buildInitialPersonalizationDraft(found, userId));
      } catch {
        if (active) {
          setErrorMessage('Could not load this template. Please go back and try again.');
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    void loadTemplateAndDraft();

    return () => {
      active = false;
    };
  }, [templateId, backendAdapter]);

  const handleFieldChange = (fieldId: string, value: string, maxLength: number) => {
    setDraft((prev) =>
      prev
        ? {
            ...prev,
            textValues: {
              ...prev.textValues,
              [fieldId]: value.slice(0, maxLength),
            },
          }
        : prev,
    );
    setStatusMessage(null);
  };

  const handlePhotoUpload = (slotId: string, file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMessage('Please select a valid image file (PNG, JPG, or WebP).');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const photoDataUrl = reader.result;
      setDraft((prev) =>
        prev
          ? {
              ...prev,
              photoUrls: {
                ...prev.photoUrls,
                [slotId]: photoDataUrl,
              },
            }
          : prev,
      );
      setErrorMessage(null);
      setStatusMessage('Photo updated in your preview.');
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = (slotId: string) => {
    setDraft((prev) => {
      if (!prev) return prev;
      const nextPhotos = {...prev.photoUrls};
      delete nextPhotos[slotId];
      return {...prev, photoUrls: nextPhotos};
    });
    setStatusMessage('Photo removed.');
  };

  const handleSelectAudio = (audioId: string) => {
    setDraft((prev) => (prev ? {...prev, selectedAudioId: audioId} : prev));
    setStatusMessage(null);
  };

  const handleSaveDraft = async () => {
    if (!draft) return;
    setIsSavingDraft(true);
    setErrorMessage(null);
    try {
      const saved = await backendAdapter.savePersonalizationDraft(draft);
      setDraft(saved);
      setStatusMessage('Personalization draft saved.');
    } catch {
      setErrorMessage('Unable to save draft right now.');
    } finally {
      setIsSavingDraft(false);
    }
  };

  const handlePublish = async () => {
    if (!template || !draft) return;
    setIsPublishing(true);
    setErrorMessage(null);
    try {
      const savedDraft = await backendAdapter.savePersonalizationDraft(draft);
      setDraft(savedDraft);
      const result = await publishTemplateToMoment(template, savedDraft);
      if (result.status === 'error') {
        setErrorMessage(result.message);
        return;
      }
      setPublishedSuccess(true);
      setStatusMessage('Saved to My Moments!');
    } catch {
      setErrorMessage('Could not publish your celebration right now. Please try again.');
    } finally {
      setIsPublishing(false);
    }
  };

  if (isLoading) {
    return (
      <div
        data-screen="personalize"
        className="mx-auto min-h-[100dvh] w-full max-w-5xl px-4 py-6 sm:px-8"
      >
        <div className="animate-pulse space-y-5">
          <div className="h-10 w-56 rounded-[12px] bg-[#D9E9FA]" />
          <div className="grid gap-6 md:grid-cols-2">
            <div className="mx-auto aspect-[3/4] w-full max-w-[300px] rounded-[20px] bg-[#D9E9FA]" />
            <div className="space-y-4">
              <div className="h-24 rounded-[18px] bg-[#E3EFFC]" />
              <div className="h-24 rounded-[18px] bg-[#E3EFFC]" />
              <div className="h-24 rounded-[18px] bg-[#E3EFFC]" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!template || !draft) {
    return (
      <div
        data-screen="personalize"
        className="mx-auto flex min-h-[100dvh] w-full max-w-5xl flex-col items-center justify-center px-4 text-center"
      >
        <h1 className="text-[20px] font-extrabold text-[#102342]">Template Unavailable</h1>
        <p className="mt-1 text-[14px] font-medium text-[#4C6282]">
          Please choose another birthday celebration template to personalize.
        </p>
        <NeumorphicPressable
          onActivate={onBack}
          className="neu-btn-rect-primary mt-5 rounded-[12px] px-5 py-2.5 text-[14px] font-bold text-white"
        >
          Back to Birthday Celebrations
        </NeumorphicPressable>
      </div>
    );
  }

  const customHeadline = draft.textValues.headline ?? 'Happy Birthday';
  const customRecipient = draft.textValues.recipient ?? '';
  const customMessage = draft.textValues.message ?? '';
  const firstUploadedPhoto = Object.values(draft.photoUrls).find(Boolean);
  const selectedTrack =
    template.availableAudioTracks.find((track) => track.id === draft.selectedAudioId) ??
    template.availableAudioTracks[0];

  return (
    <div
      data-screen="personalize"
      data-template-id={template.id}
      className="min-h-[100dvh] w-full pb-12"
    >
      <div className="mx-auto w-full max-w-5xl px-3.5 pt-4 sm:px-8 sm:pt-7">
        {/* Global Page Header */}
        <PageHeader
          onBack={onBack}
          backAriaLabel="Back to Birthday Celebrations"
          title={`Personalize ${template.title}`}
          subtitle="Edit your message, photo, and music below."
          action={
            <span className="shrink-0 rounded-[11px] bg-[#E3F1FD] px-3 py-1.5 text-[13px] font-extrabold tabular-nums text-[#0D7FE2] shadow-sm">
              {formatInrPrice(template.priceInr)}
            </span>
          }
        />

        {errorMessage ? (
          <div
            role="alert"
            className="mb-4 rounded-[14px] border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-[13px] font-semibold text-[#B91C1C]"
          >
            {errorMessage}
          </div>
        ) : null}

        {statusMessage ? (
          <div
            role="status"
            aria-live="polite"
            className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[#BAE6FD] bg-[#F0F9FF] px-4 py-3 text-[13px] font-semibold text-[#0369A1]"
          >
            <span className="flex items-center gap-2">
              <Check className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
              {statusMessage}
            </span>
            {publishedSuccess ? (
              <button
                type="button"
                onClick={onPublishedToMoments}
                className="rounded-[9px] bg-[#128DF0] px-3 py-1.5 text-[12px] font-bold text-white shadow-sm hover:bg-[#0B78D6]"
              >
                Open My Moments
              </button>
            ) : null}
          </div>
        ) : null}

        <main className="grid gap-6 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:items-start">
          {/* Live Portrait Preview Card */}
          <section aria-label="Live personalized template preview" className="neu-surface rounded-[22px] p-4 sm:p-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[12.5px] font-bold text-[#102342]">
                <Sparkles className="h-4 w-4 text-[#128DF0]" aria-hidden="true" />
                Live Preview
              </span>
              <button
                type="button"
                onClick={() => setIsFullPreviewOpen(true)}
                className="flex items-center gap-1 rounded-[9px] bg-[#DDECFB] px-2.5 py-1 text-[11.5px] font-bold text-[#128DF0] hover:bg-[#CFE4FA]"
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                Full View
              </button>
            </div>

            <div className="mx-auto aspect-[3/4] w-full max-w-[270px] overflow-hidden rounded-[16px] shadow-md">
              <TemplateArtwork
                theme={template.artworkTheme}
                previewImageUrl={template.previewImageUrl}
                customHeadline={customHeadline}
                customRecipient={customRecipient}
                customMessage={customMessage}
                customPhotoUrl={firstUploadedPhoto}
                showCustomOverlay
              />
            </div>

            {selectedTrack ? (
              <div className="mt-3 flex items-center justify-between rounded-[12px] bg-white/80 px-3 py-2 text-[12px]">
                <span className="flex items-center gap-1.5 font-semibold text-[#102342]">
                  <Music className="h-3.5 w-3.5 text-[#128DF0]" aria-hidden="true" />
                  {selectedTrack.title}
                </span>
                <span className="font-semibold text-[#4C6282]">{selectedTrack.durationLabel}</span>
              </div>
            ) : null}
          </section>

          {/* Controlled Editing Controls */}
          <div className="space-y-4">
            {/* 1. Text Fields with simple "Edit" buttons */}
            <section
              aria-labelledby="edit-text-heading"
              className="neu-surface rounded-[22px] p-4 sm:p-5"
            >
              <h2 id="edit-text-heading" className="text-[15px] font-extrabold text-[#102342]">
                Customize Text
              </h2>
              <p className="mt-0.5 text-[12px] font-medium text-[#4C6282]">
                Tap Edit beside any text section to update your greeting.
              </p>

              <div className="mt-3 space-y-3">
                {template.editableTextFields.map((field) => {
                  const value = draft.textValues[field.id] ?? '';
                  const isEditing = editingFieldId === field.id;

                  return (
                    <div
                      key={field.id}
                      className="rounded-[14px] border border-[#DCEAFB] bg-white/80 p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor={`field-${field.id}`}
                          className="text-[12.5px] font-bold text-[#102342]"
                        >
                          {field.label}
                        </label>
                        {isEditing ? (
                          <button
                            type="button"
                            onClick={() => setEditingFieldId(null)}
                            className="inline-flex items-center gap-1 rounded-[8px] bg-[#128DF0] px-2.5 py-1 text-[11.5px] font-bold text-white"
                          >
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            Done
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setEditingFieldId(field.id)}
                            aria-label={`Edit ${field.label}`}
                            className="inline-flex items-center gap-1 rounded-[8px] bg-[#DDECFB] px-2.5 py-1 text-[11.5px] font-bold text-[#128DF0] hover:bg-[#CFE4FA]"
                          >
                            <Pencil className="h-3 w-3" aria-hidden="true" />
                            Edit
                          </button>
                        )}
                      </div>

                      {isEditing ? (
                        <div className="mt-2">
                          {field.multiline ? (
                            <textarea
                              id={`field-${field.id}`}
                              rows={3}
                              value={value}
                              maxLength={field.maxLength}
                              onChange={(e) =>
                                handleFieldChange(field.id, e.target.value, field.maxLength)
                              }
                              className="w-full rounded-[10px] border border-[#9AC6F4] bg-white px-3 py-2 text-[13px] font-medium text-[#102342] focus:border-[#128DF0] focus:outline-none"
                            />
                          ) : (
                            <input
                              id={`field-${field.id}`}
                              type="text"
                              value={value}
                              maxLength={field.maxLength}
                              onChange={(e) =>
                                handleFieldChange(field.id, e.target.value, field.maxLength)
                              }
                              className="w-full rounded-[10px] border border-[#9AC6F4] bg-white px-3 py-2 text-[13px] font-medium text-[#102342] focus:border-[#128DF0] focus:outline-none"
                            />
                          )}
                          <p className="mt-1 text-right text-[11px] font-medium text-[#4C6282]">
                            {value.length}/{field.maxLength}
                          </p>
                        </div>
                      ) : (
                        <p className="mt-1.5 text-[13px] font-medium text-[#4C6282]">
                          {value || `Tap Edit to add ${field.label.toLowerCase()}`}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* 2. Photo Upload Slots */}
            {template.photoSlots.length > 0 ? (
              <section
                aria-labelledby="upload-photo-heading"
                className="neu-surface rounded-[22px] p-4 sm:p-5"
              >
                <h2 id="upload-photo-heading" className="text-[15px] font-extrabold text-[#102342]">
                  Add Your Photo
                </h2>
                <p className="mt-0.5 text-[12px] font-medium text-[#4C6282]">
                  Upload or replace a photo inside the template frame.
                </p>

                <div className="mt-3 space-y-2.5">
                  {template.photoSlots.map((slot) => {
                    const currentPhoto = draft.photoUrls[slot.id];
                    return (
                      <div
                        key={slot.id}
                        className="flex items-center justify-between gap-3 rounded-[14px] border border-[#DCEAFB] bg-white/80 p-3"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          {currentPhoto ? (
                            <img
                              src={currentPhoto}
                              alt={slot.label}
                              className="h-12 w-12 shrink-0 rounded-[10px] object-cover shadow-sm"
                            />
                          ) : (
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[10px] bg-[#E8F2FD] text-[#128DF0]">
                              <ImagePlus className="h-5 w-5" aria-hidden="true" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="truncate text-[13px] font-bold text-[#102342]">
                              {slot.label}
                            </p>
                            <p className="text-[11.5px] font-medium text-[#4C6282]">
                              {currentPhoto ? 'Custom photo ready' : 'Using default template portrait'}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5">
                          <input
                            ref={(el) => {
                              fileInputRefs.current[slot.id] = el;
                            }}
                            type="file"
                            accept="image/*"
                            aria-label={`Upload ${slot.label}`}
                            className="hidden"
                            onChange={(e) => {
                              handlePhotoUpload(slot.id, e.target.files?.[0]);
                              e.target.value = '';
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => fileInputRefs.current[slot.id]?.click()}
                            className="rounded-[9px] bg-[#DDECFB] px-2.5 py-1.5 text-[11.5px] font-bold text-[#128DF0] hover:bg-[#CFE4FA]"
                          >
                            {currentPhoto ? 'Replace' : 'Upload'}
                          </button>
                          {currentPhoto ? (
                            <button
                              type="button"
                              onClick={() => handleRemovePhoto(slot.id)}
                              aria-label={`Remove ${slot.label}`}
                              className="flex h-8 w-8 items-center justify-center rounded-[9px] bg-[#FEE2E2] text-[#DC2626] hover:bg-[#FECACA]"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          ) : null}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            ) : null}

            {/* 3. Category Audio Selection */}
            <section
              aria-labelledby="audio-selection-heading"
              className="neu-surface rounded-[22px] p-4 sm:p-5"
            >
              <h2 id="audio-selection-heading" className="text-[15px] font-extrabold text-[#102342]">
                Background Music
              </h2>
              <div className="mt-2.5 space-y-2" role="radiogroup" aria-label="Birthday audio options">
                {template.availableAudioTracks.map((track) => {
                  const isSelected = draft.selectedAudioId === track.id;
                  return (
                    <button
                      key={track.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => handleSelectAudio(track.id)}
                      className={`flex w-full items-center justify-between rounded-[12px] border px-3 py-2.5 text-left transition-colors ${
                        isSelected
                          ? 'border-[#128DF0] bg-[#E8F4FE] text-[#102342]'
                          : 'border-[#DCEAFB] bg-white/80 text-[#4C6282] hover:bg-white'
                      }`}
                    >
                      <span className="flex items-center gap-2 text-[12.5px] font-bold">
                        <Music
                          className={`h-4 w-4 ${isSelected ? 'text-[#128DF0]' : 'text-[#4C6282]'}`}
                          aria-hidden="true"
                        />
                        {track.title}
                      </span>
                      <span className="text-[11.5px] font-semibold">{track.durationLabel}</span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 4. Locked Layout & Styling Indicator */}
            <div className="flex items-start gap-2.5 rounded-[16px] border border-[#DCEAFB] bg-white/75 px-4 py-3 text-[12px] text-[#4C6282]">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#128DF0]" aria-hidden="true" />
              <div>
                <p className="font-bold text-[#102342]">Design & Animations Locked</p>
                <p className="mt-0.5">
                  {template.lockedStyleConfig.backgroundStyle} and{' '}
                  {template.lockedStyleConfig.animationPreset} stay consistent for a polished result.
                </p>
              </div>
            </div>

            {/* 5. Draft & Publish Controls */}
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <NeumorphicPressable
                onActivate={() => void handleSaveDraft()}
                disabled={isSavingDraft || isPublishing}
                className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-[12px] bg-[#DDECFB] px-3 text-[13px] font-bold text-[#128DF0] hover:bg-[#CFE4FA]"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                {isSavingDraft ? 'Saving...' : 'Save Draft'}
              </NeumorphicPressable>

              <NeumorphicPressable
                onActivate={() => void handlePublish()}
                disabled={isSavingDraft || isPublishing}
                className="neu-btn-rect-primary flex min-h-[44px] items-center justify-center gap-1.5 rounded-[12px] px-3 text-[13px] font-bold text-white"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                {isPublishing ? 'Publishing...' : 'Save to My Moments'}
              </NeumorphicPressable>
            </div>
          </div>
        </main>
      </div>

      {/* Full Preview Modal */}
      {isFullPreviewOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#102342]/55 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Full celebration preview"
          onClick={() => setIsFullPreviewOpen(false)}
        >
          <div
            className="neu-surface relative w-full max-w-sm rounded-[24px] p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-[16px] font-extrabold text-[#102342]">Celebration Preview</h2>
              <button
                type="button"
                onClick={() => setIsFullPreviewOpen(false)}
                aria-label="Close full preview"
                className="neu-icon-tile flex h-9 w-9 items-center justify-center rounded-[10px] text-[#102342]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="aspect-[3/4] w-full overflow-hidden rounded-[16px] shadow-md">
              <TemplateArtwork
                theme={template.artworkTheme}
                previewImageUrl={template.previewImageUrl}
                customHeadline={customHeadline}
                customRecipient={customRecipient}
                customMessage={customMessage}
                customPhotoUrl={firstUploadedPhoto}
                showCustomOverlay
              />
            </div>
            <NeumorphicPressable
              onActivate={() => setIsFullPreviewOpen(false)}
              className="mt-4 flex min-h-[40px] w-full items-center justify-center rounded-[11px] bg-[#DDECFB] text-[13px] font-bold text-[#128DF0]"
            >
              Back to Editing
            </NeumorphicPressable>
          </div>
        </div>
      ) : null}
    </div>
  );
};
