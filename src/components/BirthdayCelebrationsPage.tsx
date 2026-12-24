import React, {useCallback, useEffect, useState} from 'react';
import {
  AlertCircle,
  Heart,
  Lock,
  Music,
  Sparkles,
  X,
} from 'lucide-react';
import {
  BIRTHDAY_PAGE_HEADER,
  defaultTemplateAdapter,
  formatInrPrice,
  loadCategoryTemplatesAndWishlist,
  toggleTemplateWishlist,
  type CelebrationTemplate,
  type TemplateBackendAdapter,
} from '../utils/templates';
import {
  BirthdayCelebrationsHeaderCakeIllustration,
  MyMomentsSubtitleHeartIcon,
} from './CelebrationIllustrations';
import {NeumorphicPressable} from './NeumorphicPressable';
import {PageHeader} from './PageHeader';
import {TemplateArtwork} from './TemplateArtwork';

interface BirthdayCelebrationsPageProps {
  onBack: () => void;
  onUseTemplate: (templateId: string) => void;
  backendAdapter?: TemplateBackendAdapter;
}

export const BirthdayCelebrationsPage: React.FC<BirthdayCelebrationsPageProps> = ({
  onBack,
  onUseTemplate,
  backendAdapter = defaultTemplateAdapter,
}) => {
  const [templates, setTemplates] = useState<CelebrationTemplate[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [wishlistStatusMessage, setWishlistStatusMessage] = useState<string | null>(null);
  const [previewTemplate, setPreviewTemplate] = useState<CelebrationTemplate | null>(null);

  const fetchCatalog = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const result = await loadCategoryTemplatesAndWishlist(
        'birthday-celebrations',
        backendAdapter,
      );
      setTemplates(result.templates);
      setWishlistIds(result.wishlistIds);
    } catch {
      setErrorMessage('Unable to load birthday templates right now. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [backendAdapter]);

  useEffect(() => {
    void fetchCatalog();
  }, [fetchCatalog]);

  const handleToggleWishlist = async (template: CelebrationTemplate) => {
    const result = await toggleTemplateWishlist(template.id, backendAdapter);
    if (result.status === 'error') {
      setWishlistStatusMessage(result.message ?? 'Could not update wishlist.');
      return;
    }
    if (result.wishlistIds) {
      setWishlistIds(result.wishlistIds);
      const isNowSaved = result.wishlistIds.includes(template.id);
      setWishlistStatusMessage(
        isNowSaved
          ? `Saved "${template.title}" to your wishlist.`
          : `Removed "${template.title}" from your wishlist.`,
      );
    }
  };

  return (
    <div
      data-screen="birthday-celebrations"
      className="min-h-[100dvh] w-full pb-[calc(92px+env(safe-area-inset-bottom))]"
    >
      <div className="mx-auto w-full max-w-5xl px-3 pt-3 min-[360px]:px-3.5 sm:px-8 sm:pt-6">
        {/* A. Global Page Header with cake illustration */}
        <PageHeader
          onBack={onBack}
          title={BIRTHDAY_PAGE_HEADER.title}
          subtitle={
            <>
              <span>{BIRTHDAY_PAGE_HEADER.subtitle}</span>
              <MyMomentsSubtitleHeartIcon className="ml-1 inline-block h-[13px] w-[14px] align-[-2px] sm:h-[16px] sm:w-[17px]" />
              <span className="sr-only"> {BIRTHDAY_PAGE_HEADER.subtitleEmoji}</span>
            </>
          }
          illustration={
            <BirthdayCelebrationsHeaderCakeIllustration className="-mr-2 h-[78px] w-[112px] sm:mr-0 sm:h-[118px] sm:w-[174px]" />
          }
        />

        {/* Accessible screen-reader status announcement for wishlist updates */}
        <div className="sr-only" role="status" aria-live="polite">
          {wishlistStatusMessage ?? ''}
        </div>

        <main>
          {isLoading ? (
            <div
              className="grid grid-cols-2 gap-2.5 min-[375px]:gap-3 sm:gap-5 lg:grid-cols-4"
              aria-label="Loading birthday templates"
            >
              {[1, 2, 3, 4].map((skeleton) => (
                <div
                  key={skeleton}
                  className="animate-pulse rounded-[16px] bg-white/85 p-2 shadow-sm sm:rounded-[20px] sm:p-2.5"
                >
                  <div className="aspect-[3/4] w-full rounded-[12px] bg-[#D9E9FA]" />
                  <div className="mt-2.5 h-3.5 w-3/4 rounded bg-[#DCEBFB]" />
                  <div className="mt-1.5 h-3 w-1/2 rounded bg-[#E7F1FC]" />
                  <div className="mt-3 grid grid-cols-[0.82fr_1.18fr] gap-2">
                    <div className="h-9 rounded-[10px] bg-[#E3EFFC]" />
                    <div className="h-9 rounded-[10px] bg-[#CFE4FA]" />
                  </div>
                </div>
              ))}
            </div>
          ) : errorMessage ? (
            <div
              role="alert"
              className="neu-surface flex flex-col items-center rounded-[24px] px-6 py-10 text-center"
            >
              <AlertCircle className="h-8 w-8 text-[#DC2626]" aria-hidden="true" />
              <p className="mt-2 text-[14px] font-semibold text-[#102342]">{errorMessage}</p>
              <NeumorphicPressable
                onActivate={() => void fetchCatalog()}
                className="neu-btn-rect-primary mt-4 rounded-[12px] px-5 py-2.5 text-[13px] font-bold text-white"
              >
                Retry
              </NeumorphicPressable>
            </div>
          ) : templates.length === 0 ? (
            <div className="neu-surface flex flex-col items-center rounded-[24px] px-6 py-12 text-center">
              <Sparkles className="h-8 w-8 text-[#128DF0]" aria-hidden="true" />
              <h2 className="mt-3 text-[17px] font-extrabold text-[#102342]">
                New Birthday Templates Coming Soon
              </h2>
              <p className="mt-1 max-w-sm text-[13px] font-medium text-[#4C6282]">
                Published birthday celebration designs will appear here automatically.
              </p>
            </div>
          ) : (
            /* B. Two-Column E-Commerce Template Gallery */
            <section aria-label="Birthday Celebration Templates">
              <div className="grid grid-cols-2 gap-2.5 min-[375px]:gap-3 sm:gap-5 lg:grid-cols-4">
                {templates.map((template) => {
                  const isWishlisted = wishlistIds.includes(template.id);
                  const isDarkBackdrop =
                    template.artworkTheme === 'birthday-classic' ||
                    template.artworkTheme === 'birthday-magical';

                  return (
                    <article
                      key={template.id}
                      data-template-id={template.id}
                      className="flex flex-col rounded-[16px] border border-white/85 bg-[#FFFFFF]/95 p-1.5 shadow-[-6px_-6px_14px_rgba(255,255,255,0.92),7px_7px_18px_rgba(169,195,226,0.52)] min-[375px]:p-2 sm:rounded-[20px] sm:p-2.5"
                    >
                      {/* Portrait 3:4 Template Artwork with Top-Right Wishlist Heart */}
                      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[12px] bg-[#E8F2FD] sm:rounded-[14px]">
                        <TemplateArtwork
                          theme={template.artworkTheme}
                          previewImageUrl={template.previewImageUrl}
                        />

                        <button
                          type="button"
                          onClick={() => void handleToggleWishlist(template)}
                          aria-pressed={isWishlisted}
                          aria-label={
                            isWishlisted
                              ? `Remove ${template.title} from wishlist`
                              : `Save ${template.title} to wishlist`
                          }
                          className={`absolute right-1.5 top-1.5 z-10 flex h-8 w-8 items-center justify-center rounded-full transition-transform hover:scale-105 active:scale-90 sm:right-2 sm:top-2 ${
                            isWishlisted
                              ? 'bg-white/90 shadow-sm'
                              : isDarkBackdrop
                                ? 'bg-[#102342]/30 hover:bg-[#102342]/45'
                                : 'bg-white/55 hover:bg-white/80'
                          }`}
                        >
                          <Heart
                            className={`h-[17px] w-[17px] sm:h-[18px] sm:w-[18px] ${
                              isWishlisted
                                ? 'text-[#E11D48]'
                                : isDarkBackdrop
                                  ? 'text-white'
                                  : 'text-[#102342]'
                            }`}
                            strokeWidth={2.2}
                            fill={isWishlisted ? '#E11D48' : 'none'}
                            aria-hidden="true"
                          />
                        </button>
                      </div>

                      {/* Card Details & Action Buttons */}
                      <div className="flex flex-1 flex-col justify-between px-0.5 pt-2 pb-0.5 sm:px-1 sm:pt-2.5">
                        <div>
                          <div className="flex items-baseline justify-between gap-1.5">
                            <h2 className="text-[11px] font-extrabold leading-tight tracking-[-0.02em] text-[#102342] min-[375px]:text-[11.5px] sm:text-[13px] lg:text-[12.5px]">
                              {template.title}
                            </h2>
                            <span className="shrink-0 text-[11px] font-extrabold tabular-nums text-[#102342] min-[375px]:text-[11.5px] sm:text-[13px] lg:text-[12.5px]">
                              {formatInrPrice(template.priceInr)}
                            </span>
                          </div>
                          <p className="mt-0.5 line-clamp-2 text-[10px] font-medium leading-snug text-[#4C6282] min-[375px]:text-[10.5px] sm:text-[11.5px]">
                            {template.description}
                          </p>
                        </div>

                        <div className="mt-2 grid grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] gap-1.5 sm:mt-2.5 sm:gap-2">
                          <NeumorphicPressable
                            onActivate={() => setPreviewTemplate(template)}
                            aria-label={`Preview ${template.title}`}
                            className="flex min-h-[36px] items-center justify-center rounded-[10px] bg-[#DDECFB] px-1.5 text-[10.5px] font-bold whitespace-nowrap text-[#128DF0] transition-colors hover:bg-[#CFE4FA] min-[375px]:text-[11px] sm:min-h-[40px] sm:rounded-[11px] sm:px-2 sm:text-[12px]"
                          >
                            Preview
                          </NeumorphicPressable>
                          <NeumorphicPressable
                            onActivate={() => onUseTemplate(template.id)}
                            aria-label={`Use Template ${template.title}`}
                            className="neu-btn-rect-primary flex min-h-[36px] items-center justify-center rounded-[10px] px-1.5 text-[10.5px] font-bold whitespace-nowrap text-white min-[375px]:text-[11px] sm:min-h-[40px] sm:rounded-[11px] sm:px-2 sm:text-[12px]"
                          >
                            Use Template
                          </NeumorphicPressable>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}
        </main>
      </div>

      {/* Preview Modal */}
      {previewTemplate ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#102342]/45 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="template-preview-title"
          onClick={() => setPreviewTemplate(null)}
        >
          <div
            className="neu-surface relative max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-[24px] p-4 sm:p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="template-preview-title"
                  className="text-[18px] font-extrabold tracking-tight text-[#102342]"
                >
                  {previewTemplate.title}
                </h2>
                <p className="mt-0.5 text-[13px] font-medium text-[#4C6282]">
                  {previewTemplate.description}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-[10px] bg-[#E3F1FD] px-2.5 py-1 text-[13px] font-extrabold tabular-nums text-[#0D7FE2]">
                  {formatInrPrice(previewTemplate.priceInr)}
                </span>
                <button
                  type="button"
                  onClick={() => setPreviewTemplate(null)}
                  aria-label="Close template preview"
                  className="neu-icon-tile flex h-9 w-9 items-center justify-center rounded-[11px] text-[#102342]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="mx-auto mt-3 aspect-[3/4] w-full max-w-[260px] overflow-hidden rounded-[16px] shadow-md">
              <TemplateArtwork
                theme={previewTemplate.artworkTheme}
                previewImageUrl={previewTemplate.previewImageUrl}
                customHeadline={
                  previewTemplate.editableTextFields.find((f) => f.id === 'headline')?.defaultValue
                }
                customRecipient={
                  previewTemplate.editableTextFields.find((f) => f.id === 'recipient')?.defaultValue
                }
                customMessage={
                  previewTemplate.editableTextFields.find((f) => f.id === 'message')?.defaultValue
                }
                showCustomOverlay
              />
            </div>

            <div className="mt-4 space-y-2 rounded-[16px] bg-white/75 p-3 text-[12px] text-[#4C6282]">
              <div className="flex items-center gap-2 font-semibold text-[#102342]">
                <Music className="h-4 w-4 text-[#128DF0]" aria-hidden="true" />
                <span>
                  Included Audio: {previewTemplate.availableAudioTracks[0]?.title ?? 'Celebration Audio'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 shrink-0 text-[#4C6282]" aria-hidden="true" />
                <span>
                  {previewTemplate.lockedStyleConfig.backgroundStyle} •{' '}
                  {previewTemplate.lockedStyleConfig.animationPreset}
                </span>
              </div>
            </div>

            <div className="mt-4 flex gap-2.5">
              <NeumorphicPressable
                onActivate={() => setPreviewTemplate(null)}
                className="flex min-h-[42px] flex-1 items-center justify-center rounded-[12px] bg-[#DDECFB] text-[13px] font-bold text-[#128DF0]"
              >
                Close
              </NeumorphicPressable>
              <NeumorphicPressable
                onActivate={() => {
                  const id = previewTemplate.id;
                  setPreviewTemplate(null);
                  onUseTemplate(id);
                }}
                className="neu-btn-rect-primary flex min-h-[42px] flex-[1.5] items-center justify-center rounded-[12px] text-[13px] font-bold text-white"
              >
                Use Template
              </NeumorphicPressable>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};
