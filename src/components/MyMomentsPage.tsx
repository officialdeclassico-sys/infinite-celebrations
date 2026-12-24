import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  AlertCircle,
  Calendar,
  Copy,
  Check,
  ExternalLink,
  Eye,
  Loader2,
  Trash2,
  X,
} from 'lucide-react';
import type {ExploreCategoryFilterId, ExploreCategoryId} from '../utils/explore';
import {
  MY_MOMENTS_CONTENT,
  defaultMomentAdapter,
  deleteCustomerMoment,
  filterMomentsByCategoryAndUser,
  formatMomentDate,
  getMomentCategoryLabel,
  loadCustomerMoments,
  type MomentBackendAdapter,
  type SavedMoment,
} from '../utils/moments';
import {
  ExploreAchievementMedalIllustration,
  ExploreCakeIllustration,
  ExploreDiyaFestivalIllustration,
  ExploreEmotionsHeartIllustration,
  ExploreEventsCalendarIllustration,
  ExploreFamilyHomeIllustration,
  ExploreFriendshipHighFiveIllustration,
  ExploreGiftBoxIllustration,
  ExploreGreetingsEnvelopeIllustration,
  ExploreHeartsIllustration,
  ExploreMemoriesPhotoIllustration,
  ExploreWeddingRingsIllustration,
  MyMomentsEmptyGiftIllustration,
  MyMomentsHeaderPolaroidsIllustration,
  MyMomentsSubtitleHeartIcon,
} from './CelebrationIllustrations';
import {ExploreCategoryFilterBar} from './ExploreCategoryFilterBar';
import {NeumorphicPressable} from './NeumorphicPressable';
import {PageHeader} from './PageHeader';

interface MyMomentsPageProps {
  onBack: () => void;
  onCreateMoment: () => void;
  backendAdapter?: MomentBackendAdapter;
}

function renderMomentCategoryArtwork(category: ExploreCategoryId) {
  const cls = 'h-20 w-24 shrink-0';
  switch (category) {
    case 'birthday-celebrations':
      return <ExploreCakeIllustration className={cls} />;
    case 'love-relationships':
      return <ExploreHeartsIllustration className={cls} />;
    case 'friendship-moments':
      return <ExploreFriendshipHighFiveIllustration className={cls} />;
    case 'weddings-engagements':
      return <ExploreWeddingRingsIllustration className={cls} />;
    case 'family-milestones':
      return <ExploreFamilyHomeIllustration className={cls} />;
    case 'festivals-holidays':
      return <ExploreDiyaFestivalIllustration className={cls} />;
    case 'events-invitations':
      return <ExploreEventsCalendarIllustration className={cls} />;
    case 'greetings-appreciation':
      return <ExploreGreetingsEnvelopeIllustration className={cls} />;
    case 'memories-keepsakes':
      return <ExploreMemoriesPhotoIllustration className={cls} />;
    case 'just-because':
      return <ExploreGiftBoxIllustration className={cls} />;
    case 'emotions-feelings':
      return <ExploreEmotionsHeartIllustration className={cls} />;
    case 'achievements-celebrations':
      return <ExploreAchievementMedalIllustration className={cls} />;
  }
}

export const MyMomentsPage: React.FC<MyMomentsPageProps> = ({
  onBack,
  onCreateMoment,
  backendAdapter = defaultMomentAdapter,
}) => {
  const [activeCategory, setActiveCategory] = useState<ExploreCategoryFilterId>('all');
  const [moments, setMoments] = useState<SavedMoment[]>([]);
  const [activeUserId, setActiveUserId] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Preview & deletion modals
  const [previewMoment, setPreviewMoment] = useState<SavedMoment | null>(null);
  const [momentPendingDelete, setMomentPendingDelete] = useState<SavedMoment | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [copiedShareUrl, setCopiedShareUrl] = useState(false);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setErrorMessage(null);

    void loadCustomerMoments(backendAdapter)
      .then((res) => {
        if (!active) return;
        setActiveUserId(res.userId ?? '');
        setMoments(res.moments);
      })
      .catch(() => {
        if (!active) return;
        setErrorMessage('Unable to load your saved moments right now.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [backendAdapter]);

  useEffect(() => {
    if (!previewMoment && !momentPendingDelete) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (momentPendingDelete && !isDeleting) {
          setMomentPendingDelete(null);
        } else if (previewMoment) {
          setPreviewMoment(null);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [previewMoment, momentPendingDelete, isDeleting]);

  const filteredMoments = useMemo(
    () => filterMomentsByCategoryAndUser(moments, activeUserId, activeCategory),
    [moments, activeUserId, activeCategory],
  );

  const handleConfirmDelete = useCallback(async () => {
    if (!momentPendingDelete || isDeleting) return;
    setIsDeleting(true);
    setErrorMessage(null);

    const target = momentPendingDelete;
    const result = await deleteCustomerMoment(target, backendAdapter);
    if (result.status === 'success') {
      setMoments((prev) => prev.filter((item) => item.id !== target.id));
      if (previewMoment?.id === target.id) {
        setPreviewMoment(null);
      }
      setMomentPendingDelete(null);
    } else {
      setErrorMessage(result.message);
      setMomentPendingDelete(null);
    }

    setIsDeleting(false);
  }, [momentPendingDelete, isDeleting, backendAdapter, previewMoment]);

  const handleCopyShareUrl = async (url: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        setCopiedShareUrl(true);
        window.setTimeout(() => setCopiedShareUrl(false), 2000);
      }
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div
      data-screen="moments"
      data-active-category={activeCategory}
      className="flex min-h-[100dvh] w-full flex-col pb-[calc(82px+env(safe-area-inset-bottom))]"
    >
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-3.5 pt-4 sm:px-8 sm:pt-7">
        {/* Global Page Header with decorative polaroids */}
        <PageHeader
          onBack={onBack}
          title={MY_MOMENTS_CONTENT.heading}
          subtitle={
            <>
              <span>{MY_MOMENTS_CONTENT.subtitle}</span>
              <MyMomentsSubtitleHeartIcon className="ml-1 inline-block h-[14px] w-[15px] align-[-2px] sm:h-[16px] sm:w-[17px]" />
              <span className="sr-only"> {MY_MOMENTS_CONTENT.subtitleEmoji}</span>
            </>
          }
          illustration={
            <MyMomentsHeaderPolaroidsIllustration className="-mr-2 h-[82px] w-[116px] sm:mr-0 sm:h-[120px] sm:w-[176px]" />
          }
        />

        {/* Reused Explore Category Filter Bar (Exact same source of truth, UI, & scroll behavior) */}
        <ExploreCategoryFilterBar
          activeCategory={activeCategory}
          onSelectCategory={setActiveCategory}
          ariaLabel="My Moments categories"
        />

        {errorMessage && (
          <div
            role="alert"
            className="mt-3 flex items-center gap-2 rounded-[14px] border border-red-200 bg-red-50/90 px-4 py-2.5 text-[13px] font-semibold text-red-700"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Main Content: Empty State OR Saved Moments Gallery */}
        <main className="flex flex-1 flex-col pt-3 sm:pt-5">
          {isLoading ? (
            <div className="flex flex-1 items-center justify-center py-12">
              <div className="neu-surface flex items-center gap-2.5 rounded-[18px] px-5 py-4 text-[14px] font-semibold text-[#4C6282]">
                <Loader2 className="h-4 w-4 animate-spin text-[#128DF0]" aria-hidden="true" />
                <span>Loading your moments...</span>
              </div>
            </div>
          ) : moments.length === 0 ? (
            /* Exact Empty State from Reference */
            <section
              aria-labelledby="empty-moments-heading"
              className="flex flex-1 flex-col items-center justify-center px-2 py-4 text-center sm:py-8"
            >
              <MyMomentsEmptyGiftIllustration className="h-[164px] w-[208px] sm:h-[196px] sm:w-[248px]" />

              <h2
                id="empty-moments-heading"
                className="mt-2 text-[22px] font-extrabold tracking-[-0.02em] text-[#102342] sm:text-[26px]"
              >
                {MY_MOMENTS_CONTENT.emptyHeading}
              </h2>

              <p className="mt-1.5 max-w-[270px] text-[14.5px] font-medium leading-[1.4] text-[#4C6282] sm:max-w-sm sm:text-[16px]">
                {MY_MOMENTS_CONTENT.emptyDescription}
              </p>

              <button
                type="button"
                onClick={onCreateMoment}
                className="neu-btn-rect-primary mt-6 inline-flex min-h-[48px] items-center justify-center rounded-[14px] px-8 py-3 text-[15.5px] font-bold text-white sm:min-h-[52px] sm:px-10 sm:text-[16px]"
              >
                {MY_MOMENTS_CONTENT.createButtonLabel}
              </button>
            </section>
          ) : filteredMoments.length === 0 ? (
            /* Filtered Category Empty State */
            <section
              aria-live="polite"
              className="flex flex-1 items-center justify-center py-8"
            >
              <div className="neu-surface flex w-full max-w-md flex-col items-center rounded-[22px] px-6 py-9 text-center">
                <p className="text-[17px] font-extrabold text-[#102342] sm:text-[19px]">
                  No moments in {getMomentCategoryLabel(activeCategory)} yet
                </p>
                <p className="mt-1.5 text-[13.5px] font-medium text-[#4C6282] sm:text-[14.5px]">
                  Try another category or reset to view all your saved moments.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveCategory('all')}
                  className="neu-btn-rect-primary mt-5 inline-flex min-h-[42px] items-center justify-center rounded-[12px] px-5 py-2 text-[13.5px] font-bold text-white"
                >
                  Show All Moments
                </button>
              </div>
            </section>
          ) : (
            /* Saved Moments Responsive Gallery */
            <section aria-label="Saved moments gallery" className="pb-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filteredMoments.map((moment) => {
                  const categoryLabel = getMomentCategoryLabel(moment.category);
                  const dateLabel = formatMomentDate(moment.createdAt);

                  return (
                    <article
                      key={moment.id}
                      className="neu-surface flex flex-col overflow-hidden rounded-[22px] p-4"
                    >
                      <div className="flex h-36 w-full items-center justify-center overflow-hidden rounded-[16px] bg-gradient-to-br from-[#F7FBFF] to-[#DFECFC]">
                        {moment.thumbnailUrl ? (
                          <img
                            src={moment.thumbnailUrl}
                            alt={moment.title}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          renderMomentCategoryArtwork(moment.category)
                        )}
                      </div>

                      <div className="mt-3.5 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <h2 className="text-[16px] font-extrabold leading-[1.25] text-[#102342]">
                            {moment.title}
                          </h2>
                          {moment.publicationStatus === 'draft' && (
                            <span className="shrink-0 rounded-[8px] bg-[#E3EFFC] px-2 py-0.5 text-[11px] font-bold text-[#1D79E3]">
                              Draft
                            </span>
                          )}
                        </div>

                        <p className="mt-1 text-[12.5px] font-semibold text-[#128DF0]">
                          {categoryLabel}
                        </p>

                        <p className="mt-1 flex items-center gap-1.5 text-[12px] font-medium text-[#4C6282]">
                          <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{dateLabel}</span>
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            setCopiedShareUrl(false);
                            setPreviewMoment(moment);
                          }}
                          className="neu-cta-secondary inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-[11px] px-3 py-1.5 text-[13px] font-bold text-[#102342]"
                        >
                          <Eye className="h-3.5 w-3.5 text-[#128DF0]" aria-hidden="true" />
                          <span>Open Preview</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setMomentPendingDelete(moment)}
                          aria-label={`Delete moment ${moment.title}`}
                          className="neu-cta-secondary flex min-h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[11px] text-[#4C6282] hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}
        </main>
      </div>

      {/* Preview Saved Moment Modal */}
      {previewMoment && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0C1D38]/55 p-4 backdrop-blur-sm"
          onClick={() => setPreviewMoment(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="preview-moment-title"
            onClick={(e) => e.stopPropagation()}
            className="neu-surface w-full max-w-md overflow-hidden rounded-[24px] p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="preview-moment-title"
                  className="text-[19px] font-extrabold text-[#102342]"
                >
                  {previewMoment.title}
                </h2>
                <p className="mt-0.5 text-[13px] font-semibold text-[#128DF0]">
                  {getMomentCategoryLabel(previewMoment.category)} • {formatMomentDate(previewMoment.createdAt)}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setPreviewMoment(null)}
                aria-label="Close moment preview"
                className="neu-cta-secondary flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] text-[#102342]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 flex h-44 w-full items-center justify-center overflow-hidden rounded-[18px] bg-gradient-to-br from-[#F7FBFF] to-[#DFECFC]">
              {previewMoment.thumbnailUrl ? (
                <img
                  src={previewMoment.thumbnailUrl}
                  alt={previewMoment.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                renderMomentCategoryArtwork(previewMoment.category)
              )}
            </div>

            {previewMoment.shareUrl && (
              <div className="mt-4 flex items-center justify-between gap-2 rounded-[12px] bg-[#EDF5FE] px-3 py-2">
                <a
                  href={previewMoment.shareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-w-0 items-center gap-1.5 truncate text-[12.5px] font-semibold text-[#128DF0] underline"
                >
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{previewMoment.shareUrl}</span>
                </a>
                <button
                  type="button"
                  onClick={() => void handleCopyShareUrl(previewMoment.shareUrl!)}
                  aria-label="Copy share link"
                  className="neu-cta-secondary inline-flex shrink-0 items-center gap-1 rounded-[9px] px-2.5 py-1 text-[11.5px] font-bold text-[#102342]"
                >
                  {copiedShareUrl ? (
                    <>
                      <Check className="h-3 w-3 text-[#128DF0]" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            )}

            <div className="mt-5 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setMomentPendingDelete(previewMoment)}
                className="neu-cta-secondary inline-flex min-h-[40px] items-center gap-1.5 rounded-[11px] px-3.5 py-2 text-[13px] font-bold text-red-600"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Delete</span>
              </button>

              <button
                type="button"
                onClick={() => setPreviewMoment(null)}
                className="neu-btn-rect-primary min-h-[40px] rounded-[11px] px-5 py-2 text-[13.5px] font-bold text-white"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Deletion Modal */}
      {momentPendingDelete && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#0C1D38]/55 p-4 backdrop-blur-sm"
          onClick={() => !isDeleting && setMomentPendingDelete(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-moment-title"
            onClick={(e) => e.stopPropagation()}
            className="neu-surface w-full max-w-sm rounded-[22px] p-5"
          >
            <h2
              id="delete-moment-title"
              className="text-[18px] font-extrabold text-[#102342]"
            >
              Delete Moment?
            </h2>
            <p className="mt-1.5 text-[13.5px] font-medium leading-[1.45] text-[#4C6282]">
              Are you sure you want to delete <span className="font-bold text-[#102342]">{momentPendingDelete.title}</span>? This cannot be undone.
            </p>

            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setMomentPendingDelete(null)}
                className="neu-cta-secondary min-h-[40px] rounded-[11px] px-4 py-2 text-[13px] font-bold text-[#102342]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => void handleConfirmDelete()}
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-[11px] bg-red-600 px-4 py-2 text-[13px] font-bold text-white shadow-sm hover:bg-red-700 disabled:opacity-75"
              >
                {isDeleting ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
