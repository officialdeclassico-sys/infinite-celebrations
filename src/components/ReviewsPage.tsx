import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clapperboard,
  Heart,
  ImagePlus,
  Loader2,
  Pause,
  Pencil,
  Play,
  Star,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  DEFAULT_REVIEWS_PAGE_SIZE,
  INITIAL_VIDEO_TESTIMONIALS,
  REVIEWS_HERO_CONTENT,
  defaultReviewAdapter,
  filterApprovedPublicReviews,
  formatReviewDateLabel,
  loadApprovedReviews,
  paginateReviews,
  sortReviews,
  submitReview,
  validateReviewForm,
  type CustomerReview,
  type ReviewBackendAdapter,
  type ReviewMediaAttachment,
  type ReviewSortOption,
  type ReviewValidationErrors,
  type VideoTestimonial,
} from '../utils/reviews';
import {
  ReviewBirthdayCakeThumbnail,
  ReviewFriendsSunsetThumbnail,
  ReviewLoveSunsetThumbnail,
  ReviewsHeroGiftIllustration,
} from './CelebrationIllustrations';
import {attachHorizontalEdgeFade} from '../utils/scrollEdgeFade';
import {PageHeader} from './PageHeader';

interface ReviewsPageProps {
  onBack: () => void;
  backendAdapter?: ReviewBackendAdapter;
}

const MAX_ATTACHMENT_BYTES = 2 * 1024 * 1024; // 2 MB

function renderVideoThumbnail(video: VideoTestimonial) {
  if (video.thumbnailUrl) {
    return (
      <img
        src={video.thumbnailUrl}
        alt=""
        className="h-full w-full object-cover"
      />
    );
  }

  switch (video.theme) {
    case 'birthday':
      return <ReviewBirthdayCakeThumbnail className="h-full w-full" />;
    case 'love':
      return <ReviewLoveSunsetThumbnail className="h-full w-full" />;
    case 'friends':
      return <ReviewFriendsSunsetThumbnail className="h-full w-full" />;
  }
}

export const ReviewsPage: React.FC<ReviewsPageProps> = ({
  onBack,
  backendAdapter = defaultReviewAdapter,
}) => {
  const [reviews, setReviews] = useState<CustomerReview[]>([]);
  const [isLoadingReviews, setIsLoadingReviews] = useState(true);
  const [isLocalDemoMode, setIsLocalDemoMode] = useState(!backendAdapter.isConfigured());
  const [sortBy, setSortBy] = useState<ReviewSortOption>('newest');
  const [expandedReviewIds, setExpandedReviewIds] = useState<Record<string, boolean>>({});
  const [bannerStatus, setBannerStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Video player modal state
  const [activeVideo, setActiveVideo] = useState<VideoTestimonial | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState(true);
  const [isVideoMuted, setIsVideoMuted] = useState(false);
  const videoElementRef = useRef<HTMLVideoElement | null>(null);

  // Add Review modal state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [rating, setRating] = useState<number>(0);
  const [message, setMessage] = useState('');
  const [attachment, setAttachment] = useState<ReviewMediaAttachment | null>(null);
  const [formErrors, setFormErrors] = useState<ReviewValidationErrors>({});
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const submittingRef = useRef(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isDropdownOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    window.addEventListener('mousedown', handleClickOutside);
    return () => window.removeEventListener('mousedown', handleClickOutside);
  }, [isDropdownOpen]);

  // Horizontal video carousel scroll & drag state
  const videoScrollRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{
    active: boolean;
    startX: number;
    startScrollLeft: number;
    didDrag: boolean;
  }>({
    active: false,
    startX: 0,
    startScrollLeft: 0,
    didDrag: false,
  });

  // Load approved reviews cleanly on mount
  useEffect(() => {
    let active = true;
    setIsLoadingReviews(true);
    void loadApprovedReviews(backendAdapter)
      .then((result) => {
        if (!active) return;
        setReviews(result.reviews);
        setIsLocalDemoMode(result.isLocalDemoMode);
      })
      .catch(() => {
        if (!active) return;
        setBannerStatus({
          type: 'error',
          message: 'Unable to load customer reviews right now.',
        });
      })
      .finally(() => {
        if (active) setIsLoadingReviews(false);
      });

    return () => {
      active = false;
    };
  }, [backendAdapter]);

  // Track horizontal overflow edges on video carousel for smooth left/right gradient fading
  useEffect(() => attachHorizontalEdgeFade(videoScrollRef.current), []);

  // Support desktop mouse wheel / Shift+wheel scrolling horizontally on video carousel
  useEffect(() => {
    const container = videoScrollRef.current;
    if (!container) return;

    const handleNativeWheel = (e: WheelEvent) => {
      const maxScrollLeft = container.scrollWidth - container.clientWidth;
      if (maxScrollLeft <= 0) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;

      if (e.deltaY !== 0) {
        const nextScrollLeft = Math.max(
          0,
          Math.min(maxScrollLeft, container.scrollLeft + e.deltaY),
        );
        if (e.shiftKey || nextScrollLeft !== container.scrollLeft) {
          e.preventDefault();
          container.scrollLeft = nextScrollLeft;
        }
      }
    };

    container.addEventListener('wheel', handleNativeWheel, {passive: false});
    return () => {
      container.removeEventListener('wheel', handleNativeWheel);
    };
  }, []);

  // Close open dialogs on Escape
  useEffect(() => {
    if (!activeVideo && !isAddModalOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isAddModalOpen && !isSubmitting) {
          setIsAddModalOpen(false);
        } else if (activeVideo) {
          setActiveVideo(null);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeVideo, isAddModalOpen, isSubmitting]);

  const handleVideoPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    const container = videoScrollRef.current;
    if (!container) return;

    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startScrollLeft: container.scrollLeft,
      didDrag: false,
    };
  };

  const handleVideoPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active) return;
    const container = videoScrollRef.current;
    if (!container) return;

    const deltaX = e.clientX - dragStateRef.current.startX;
    if (Math.abs(deltaX) > 6) {
      dragStateRef.current.didDrag = true;
    }
    if (dragStateRef.current.didDrag) {
      container.scrollLeft = dragStateRef.current.startScrollLeft - deltaX;
    }
  };

  const handleVideoPointerEnd = () => {
    dragStateRef.current.active = false;
    window.setTimeout(() => {
      dragStateRef.current.didDrag = false;
    }, 0);
  };

  const handleOpenVideo = (video: VideoTestimonial) => {
    if (dragStateRef.current.didDrag) return;
    setActiveVideo(video);
    setIsVideoPlaying(Boolean(video.videoUrl));
    setIsVideoMuted(false);
  };

  const handleTogglePlayVideo = () => {
    const el = videoElementRef.current;
    if (el) {
      if (el.paused) {
        void el.play().catch(() => {});
        setIsVideoPlaying(true);
      } else {
        el.pause();
        setIsVideoPlaying(false);
      }
      return;
    }
    setIsVideoPlaying((prev) => !prev);
  };

  const handleToggleMuteVideo = () => {
    const el = videoElementRef.current;
    setIsVideoMuted((prev) => {
      const next = !prev;
      if (el) el.muted = next;
      return next;
    });
  };

  const visibleReviews = useMemo(() => {
    const approved = filterApprovedPublicReviews(reviews);
    const sorted = sortReviews(approved, sortBy);
    return paginateReviews(sorted, 1, DEFAULT_REVIEWS_PAGE_SIZE * 3).items;
  }, [reviews, sortBy]);

  const toggleExpandReview = useCallback((id: string) => {
    setExpandedReviewIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  }, []);

  const resetAddForm = () => {
    setCustomerName('');
    setRating(0);
    setMessage('');
    setAttachment(null);
    setFormErrors({});
    setHasAttemptedSubmit(false);
    setModalError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleOpenAddModal = () => {
    resetAddForm();
    setIsAddModalOpen(true);
  };

  const handleCloseAddModal = () => {
    if (isSubmitting) return;
    setIsAddModalOpen(false);
  };

  const handleFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setFormErrors((prev) => ({
        ...prev,
        attachment: 'Please select a valid image file (PNG, JPG, or WebP).',
      }));
      return;
    }

    if (file.size > MAX_ATTACHMENT_BYTES) {
      setFormErrors((prev) => ({
        ...prev,
        attachment: 'Image must be 2 MB or smaller.',
      }));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      setAttachment({
        id: `photo-${Date.now()}`,
        type: 'image',
        url: reader.result,
        name: file.name,
      });
      setFormErrors((prev) => ({...prev, attachment: undefined}));
    };
    reader.onerror = () => {
      setFormErrors((prev) => ({
        ...prev,
        attachment: 'Unable to read the selected image. Please try another.',
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;

    setHasAttemptedSubmit(true);
    setModalError(null);

    const validation = validateReviewForm({
      customerName,
      rating,
      message,
      attachment,
    });

    setFormErrors(validation.errors);
    if (!validation.isValid) {
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);

    try {
      const result = await submitReview(
        {
          customerName,
          rating,
          message,
          attachment,
        },
        backendAdapter,
      );

      if (result.status === 'success' && result.review) {
        const refreshed = await loadApprovedReviews(backendAdapter);
        setReviews(
          refreshed.reviews.some((item) => item.id === result.review?.id)
            ? refreshed.reviews
            : [result.review, ...refreshed.reviews],
        );
        setIsLocalDemoMode(refreshed.isLocalDemoMode);
        setBannerStatus({
          type: 'success',
          message: result.message,
        });
        setIsAddModalOpen(false);
        resetAddForm();
      } else {
        setModalError(result.message);
      }
    } catch {
      setModalError('Unable to submit your review right now. Please try again.');
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[100dvh] w-full pb-10">
      <div className="mx-auto w-full max-w-5xl px-4 pt-4 sm:px-8 sm:pt-7">
        {/* Global Page Header with gift illustration */}
        <PageHeader
          onBack={onBack}
          title={REVIEWS_HERO_CONTENT.heading}
          titleId="reviews-hero-heading"
          subtitle={REVIEWS_HERO_CONTENT.subtitle}
          illustration={
            <ReviewsHeroGiftIllustration className="-mr-2 -mb-2 h-[72px] w-[104px] sm:mr-0 sm:-mb-3 sm:h-[98px] sm:w-[140px]" />
          }
        />

        <main>
          {/* Horizontally Scrollable Video Testimonials Carousel */}
          <section aria-label="Customer video stories" className="relative z-10">
            <div
              ref={videoScrollRef}
              onPointerDown={handleVideoPointerDown}
              onPointerMove={handleVideoPointerMove}
              onPointerUp={handleVideoPointerEnd}
              onPointerCancel={handleVideoPointerEnd}
              className="category-scroll-container -mx-4 cursor-grab px-4 py-1.5 active:cursor-grabbing sm:-mx-8 sm:px-8"
            >
              {INITIAL_VIDEO_TESTIMONIALS.map((video) => (
                <button
                  key={video.id}
                  type="button"
                  onClick={() => handleOpenVideo(video)}
                  aria-label={`Play video testimonial: ${video.title}`}
                  className="group relative h-[138px] w-[130px] shrink-0 overflow-hidden rounded-[16px] text-left shadow-[0_10px_22px_-8px_rgba(24,52,94,0.34)] transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#128DF0] active:scale-[0.98] sm:h-[196px] sm:w-[216px] sm:rounded-[20px] md:h-[222px] md:w-[309px]"
                >
                  <div className="absolute inset-0">
                    {renderVideoThumbnail(video)}
                  </div>

                  {/* Subtle dark gradient overlay for contrast */}
                  <div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#071122]/85 via-[#071122]/18 to-[#071122]/12"
                    aria-hidden="true"
                  />

                  {/* Top-left video reel icon */}
                  <span
                    className="pointer-events-none absolute left-2.5 top-2.5 text-white drop-shadow-sm sm:left-3.5 sm:top-3.5"
                    aria-hidden="true"
                  >
                    <Clapperboard className="h-4 w-4 stroke-[2.2] sm:h-[18px] sm:w-[18px]" />
                  </span>

                  {/* Top-right heart decoration */}
                  <span
                    className="pointer-events-none absolute right-2.5 top-2.5 drop-shadow-sm sm:right-3.5 sm:top-3.5"
                    aria-hidden="true"
                  >
                    <Heart className="h-4 w-4 fill-[#FF7B9C] text-[#FFD8E4] sm:h-[18px] sm:w-[18px]" />
                  </span>

                  {/* Centered circular play button */}
                  <span
                    className="pointer-events-none absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-[1.8px] border-white/95 bg-[#09172B]/38 shadow-md transition-transform duration-150 group-hover:scale-105 sm:h-12 sm:w-12"
                    aria-hidden="true"
                  >
                    <Play className="ml-0.5 h-4 w-4 fill-white text-white sm:h-5 sm:w-5" />
                  </span>

                  {/* Bottom title */}
                  <span className="pointer-events-none absolute inset-x-2.5 bottom-2.5 block text-[11.5px] leading-[1.22] font-bold text-white drop-shadow-sm sm:inset-x-3.5 sm:bottom-3.5 sm:text-[14px]">
                    {video.title}
                  </span>
                </button>
              ))}
            </div>
          </section>

          {/* Status Feedback Banner (only shown after user submission or load error) */}
          {bannerStatus && (
            <div
              role={bannerStatus.type === 'error' ? 'alert' : 'status'}
              aria-live="polite"
              className={`mt-3 flex items-start justify-between gap-3 rounded-[16px] px-4 py-3 text-[12.5px] font-semibold sm:text-[13.5px] ${
                bannerStatus.type === 'success'
                  ? 'border border-[#9BD3FF] bg-[#EDF7FF] text-[#0D5B9E]'
                  : 'border border-red-200 bg-red-50/90 text-red-700'
              }`}
            >
              <div className="flex items-start gap-2">
                {bannerStatus.type === 'success' ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#128DF0]" aria-hidden="true" />
                ) : (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
                )}
                <span>{bannerStatus.message}</span>
              </div>
              <button
                type="button"
                onClick={() => setBannerStatus(null)}
                aria-label="Dismiss notification"
                className="rounded-md p-0.5 text-current opacity-75 hover:opacity-100"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}

          {/* Action Row: Add Review on left, Custom Neumorphic Sorting Dropdown on right */}
          <div className="mt-4 flex items-center justify-between gap-3 sm:mt-5">
            <button
              type="button"
              onClick={handleOpenAddModal}
              className="neu-coming-up-btn inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-[12px] px-3.5 py-1.5 text-[12.5px] font-bold text-[#128DF0] sm:min-h-[42px] sm:gap-2 sm:rounded-[13px] sm:px-4 sm:py-2 sm:text-[14px]"
            >
              <Pencil className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4 text-[#128DF0]" aria-hidden="true" />
              <span>{REVIEWS_HERO_CONTENT.addReviewLabel}</span>
            </button>

            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setIsDropdownOpen((prev) => !prev)}
                aria-haspopup="listbox"
                aria-expanded={isDropdownOpen}
                aria-label="Sort reviews"
                className="neu-coming-up-btn inline-flex min-h-[38px] items-center justify-between gap-2.5 rounded-[12px] px-3.5 py-1.5 text-[12.5px] font-bold text-[#1B3761] sm:min-h-[42px] sm:px-4 sm:py-2 sm:text-[13.5px]"
              >
                <span>
                  {sortBy === 'newest'
                    ? 'Newest first'
                    : sortBy === 'oldest'
                    ? 'Oldest first'
                    : sortBy === 'highest'
                    ? 'Highest rated'
                    : 'Lowest rated'}
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-[#128DF0] transition-transform duration-200 sm:h-4 sm:w-4 ${
                    isDropdownOpen ? 'rotate-180' : ''
                  }`}
                  strokeWidth={2.4}
                  aria-hidden="true"
                />
              </button>

              {isDropdownOpen && (
                <div
                  role="listbox"
                  tabIndex={-1}
                  className="neu-dropdown-panel neu-dropdown-enter absolute right-0 top-full z-30 mt-2 w-48 overflow-hidden rounded-[14px] p-1.5 shadow-xl"
                >
                  {[
                    {id: 'newest' as ReviewSortOption, label: 'Newest first'},
                    {id: 'oldest' as ReviewSortOption, label: 'Oldest first'},
                    {id: 'highest' as ReviewSortOption, label: 'Highest rated'},
                    {id: 'lowest' as ReviewSortOption, label: 'Lowest rated'},
                  ].map((opt) => {
                    const isSelected = opt.id === sortBy;
                    return (
                      <button
                        key={opt.id}
                        role="option"
                        aria-selected={isSelected}
                        type="button"
                        onClick={() => {
                          setSortBy(opt.id);
                          setIsDropdownOpen(false);
                        }}
                        className={`flex w-full cursor-pointer items-center justify-between rounded-[10px] px-3 py-2 text-left text-[12.5px] font-semibold transition-colors sm:text-[13.5px] ${
                          isSelected
                            ? 'bg-[#128DF0] text-white font-bold'
                            : 'text-[#102342] hover:bg-[#E2F0FE]'
                        }`}
                      >
                        <span>{opt.label}</span>
                        {isSelected && (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-white" aria-hidden="true" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Customer Review Cards Stack (No profile pictures, no pagination buttons) */}
          <section aria-label="Customer reviews" className="mt-2.5 space-y-3 sm:mt-3 sm:space-y-4">
            {isLoadingReviews ? (
              <div className="neu-surface flex items-center justify-center gap-2 rounded-[18px] px-5 py-8 text-[13.5px] font-semibold text-[#4C6282]">
                <Loader2 className="h-4 w-4 animate-spin text-[#128DF0]" aria-hidden="true" />
                <span>Loading customer stories...</span>
              </div>
            ) : (
              visibleReviews.map((review) => {
                const isExpanded = Boolean(expandedReviewIds[review.id]);
                const dateLabel = formatReviewDateLabel(review);

                return (
                  <article
                    key={review.id}
                    className="neu-surface rounded-[18px] px-4 py-3.5 sm:rounded-[20px] sm:px-5 sm:py-4"
                  >
                    {/* Header row: Customer Name & Date on left, 5 Stars on right */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h2 className="text-[15px] leading-[1.2] font-extrabold text-[#102342] sm:text-[16.5px]">
                          {review.customerName}
                        </h2>
                        <p className="mt-0.5 text-[11.5px] font-semibold text-[#1D79E3] sm:text-[12.5px]">
                          {dateLabel}
                        </p>
                      </div>

                      <div
                        className="flex shrink-0 items-center gap-0.5 pt-0.5"
                        aria-label={`${review.rating} out of 5 stars`}
                      >
                        {[1, 2, 3, 4, 5].map((starIndex) => {
                          const filled = starIndex <= review.rating;
                          return (
                            <Star
                              key={starIndex}
                              className={`h-4 w-4 sm:h-[18px] sm:w-[18px] ${
                                filled
                                  ? 'fill-[#F7BA24] text-[#F7BA24]'
                                  : 'fill-[#D8E5F4] text-[#D8E5F4]'
                              }`}
                              aria-hidden="true"
                            />
                          );
                        })}
                      </div>
                    </div>

                    {/* Comment row + compact icy-blue Read More button on the right */}
                    <div className="mt-1.5 flex items-end justify-between gap-3">
                      <p
                        className={`min-w-0 flex-1 text-[12.5px] leading-[1.38] font-medium text-[#183053] sm:text-[14px] ${
                          isExpanded ? '' : 'line-clamp-3'
                        }`}
                      >
                        {review.message}
                      </p>

                      <button
                        type="button"
                        onClick={() => toggleExpandReview(review.id)}
                        aria-expanded={isExpanded}
                        aria-label={`${isExpanded ? 'Read Less' : 'Read More'} review by ${review.customerName}`}
                        className="neu-cta-secondary inline-flex shrink-0 items-center gap-1 rounded-[10px] px-2.5 py-1.5 text-[11px] font-bold text-[#102342] sm:rounded-[11px] sm:px-3 sm:py-1.5 sm:text-[12px]"
                      >
                        <span className="whitespace-nowrap">
                          {isExpanded ? 'Read Less' : 'Read More'}
                        </span>
                        {isExpanded ? (
                          <ChevronUp
                            className="h-3.5 w-3.5 text-[#128DF0] stroke-[2.4]"
                            aria-hidden="true"
                          />
                        ) : (
                          <ChevronDown
                            className="h-3.5 w-3.5 text-[#128DF0] stroke-[2.4]"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    </div>

                    {/* Expanded details & uploaded photos */}
                    {isExpanded && (
                      <div className="mt-3 border-t border-[#D6E5F7] pt-2.5 text-[12px] text-[#4C6282]">
                        {review.mediaAttachments.length > 0 && (
                          <div className="mb-2 flex flex-wrap gap-2">
                            {review.mediaAttachments.map((media) => (
                              <img
                                key={media.id}
                                src={media.url}
                                alt={`Photo attached by ${review.customerName}`}
                                className="h-20 w-20 rounded-[12px] border border-[#D4E5F8] object-cover shadow-sm"
                              />
                            ))}
                          </div>
                        )}
                        <p className="font-medium">
                          {review.isDemoSample === false
                            ? 'Saved in temporary local demonstration mode on this device.'
                            : `Rated ${review.rating} of 5 stars • Verified celebration story`}
                        </p>
                      </div>
                    )}
                  </article>
                );
              })
            )}
          </section>
        </main>
      </div>

      {/* Video Player Modal */}
      {activeVideo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0C1D38]/55 p-4 backdrop-blur-sm"
          onClick={() => setActiveVideo(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="video-dialog-title"
            onClick={(e) => e.stopPropagation()}
            className="neu-surface w-full max-w-md overflow-hidden rounded-[24px] p-4 sm:p-5"
          >
            <div className="flex items-center justify-between gap-3 pb-3">
              <h2
                id="video-dialog-title"
                className="text-[16px] font-extrabold text-[#102342] sm:text-[18px]"
              >
                {activeVideo.title}
              </h2>
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                aria-label="Close video player"
                className="neu-cta-secondary flex h-9 w-9 items-center justify-center rounded-[11px] text-[#102342]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[18px] bg-[#0B1729]">
              {activeVideo.videoUrl ? (
                <video
                  ref={videoElementRef}
                  src={activeVideo.videoUrl}
                  autoPlay
                  playsInline
                  muted={isVideoMuted}
                  onEnded={() => setIsVideoPlaying(false)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <>
                  <div className="h-full w-full">
                    {renderVideoThumbnail(activeVideo)}
                  </div>
                  <div className="absolute inset-0 flex flex-col items-center justify-end bg-gradient-to-t from-[#071122]/90 via-[#071122]/30 to-transparent p-4 text-center">
                    <p className="rounded-[10px] bg-[#0D1E38]/80 px-3 py-2 text-[12px] font-semibold text-white/95 backdrop-blur-sm">
                      Video playback is unavailable in offline demonstration mode because no video media file is configured yet.
                    </p>
                  </div>
                </>
              )}
            </div>

            <div className="mt-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleTogglePlayVideo}
                  aria-label={isVideoPlaying ? 'Pause video' : 'Play video'}
                  className="neu-btn-rect-primary inline-flex items-center gap-1.5 rounded-[11px] px-3.5 py-2 text-[12.5px] font-bold text-white"
                >
                  {isVideoPlaying ? (
                    <>
                      <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Play</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleToggleMuteVideo}
                  aria-label={isVideoMuted ? 'Unmute video' : 'Mute video'}
                  className="neu-cta-secondary inline-flex items-center gap-1.5 rounded-[11px] px-3 py-2 text-[12.5px] font-bold text-[#102342]"
                >
                  {isVideoMuted ? (
                    <>
                      <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Unmute</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Mute</span>
                    </>
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                className="neu-cta-secondary rounded-[11px] px-3.5 py-2 text-[12.5px] font-bold text-[#102342]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Review Modal */}
      {isAddModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0C1D38]/55 p-4 backdrop-blur-sm"
          onClick={handleCloseAddModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-review-dialog-title"
            onClick={(e) => e.stopPropagation()}
            className="neu-surface max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-[24px] p-5 sm:p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="add-review-dialog-title"
                  className="text-[19px] font-extrabold text-[#102342] sm:text-[21px]"
                >
                  Add Your Review
                </h2>
                <p className="mt-0.5 text-[12.5px] font-medium text-[#4C6282]">
                  {isLocalDemoMode
                    ? 'Saves locally in temporary demonstration mode while no backend service is configured.'
                    : 'Share your celebration story with our community.'}
                </p>
              </div>

              <button
                type="button"
                onClick={handleCloseAddModal}
                disabled={isSubmitting}
                aria-label="Close add review dialog"
                className="neu-cta-secondary flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] text-[#102342]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {modalError && (
              <div
                role="alert"
                className="mt-3 flex items-start gap-2 rounded-[12px] border border-red-200 bg-red-50/90 px-3 py-2.5 text-[12.5px] font-semibold text-red-700"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleSubmitReview} noValidate className="mt-4 space-y-4">
              {/* Customer Name */}
              <div>
                <label
                  htmlFor="review-customer-name"
                  className="mb-1.5 block text-[12.5px] font-bold text-[#102342]"
                >
                  Your Name
                </label>
                <div
                  data-invalid={Boolean(formErrors.customerName)}
                  className="neu-input-shell flex min-h-[46px] items-center rounded-[13px] px-3.5"
                >
                  <input
                    id="review-customer-name"
                    type="text"
                    value={customerName}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCustomerName(val);
                      if (hasAttemptedSubmit) {
                        const res = validateReviewForm({
                          customerName: val,
                          rating,
                          message,
                          attachment,
                        });
                        setFormErrors((prev) => ({
                          ...prev,
                          customerName: res.errors.customerName,
                        }));
                      }
                    }}
                    placeholder="Enter your name"
                    maxLength={80}
                    required
                    aria-invalid={Boolean(formErrors.customerName)}
                    className="w-full bg-transparent text-[14px] font-medium text-[#102342] placeholder:text-[#7D95B5] focus:outline-none"
                  />
                </div>
                {formErrors.customerName && (
                  <p role="alert" className="mt-1 text-[12px] font-semibold text-red-600">
                    {formErrors.customerName}
                  </p>
                )}
              </div>

              {/* Star Rating */}
              <div>
                <span className="mb-1.5 block text-[12.5px] font-bold text-[#102342]">
                  Star Rating
                </span>
                <div
                  role="group"
                  aria-label="Star rating"
                  className="neu-input-shell inline-flex items-center gap-1.5 rounded-[13px] px-3 py-2"
                >
                  {[1, 2, 3, 4, 5].map((starValue) => {
                    const selected = starValue <= rating;
                    return (
                      <button
                        key={starValue}
                        type="button"
                        onClick={() => {
                          setRating(starValue);
                          if (hasAttemptedSubmit) {
                            setFormErrors((prev) => ({...prev, rating: undefined}));
                          }
                        }}
                        aria-label={`${starValue} star${starValue > 1 ? 's' : ''}`}
                        aria-pressed={starValue === rating}
                        className="rounded-md p-1 transition-transform duration-100 hover:scale-110 focus-visible:outline-2 focus-visible:outline-[#128DF0]"
                      >
                        <Star
                          className={`h-6 w-6 ${
                            selected
                              ? 'fill-[#F7BA24] text-[#F7BA24]'
                              : 'fill-[#D8E5F4] text-[#C1D5ED]'
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                </div>
                {formErrors.rating && (
                  <p role="alert" className="mt-1 text-[12px] font-semibold text-red-600">
                    {formErrors.rating}
                  </p>
                )}
              </div>

              {/* Review Message */}
              <div>
                <label
                  htmlFor="review-message"
                  className="mb-1.5 block text-[12.5px] font-bold text-[#102342]"
                >
                  Review Message
                </label>
                <div
                  data-invalid={Boolean(formErrors.message)}
                  className="neu-input-shell rounded-[13px] px-3.5 py-2.5"
                >
                  <textarea
                    id="review-message"
                    rows={3}
                    value={message}
                    onChange={(e) => {
                      const val = e.target.value;
                      setMessage(val);
                      if (hasAttemptedSubmit) {
                        const res = validateReviewForm({
                          customerName,
                          rating,
                          message: val,
                          attachment,
                        });
                        setFormErrors((prev) => ({
                          ...prev,
                          message: res.errors.message,
                        }));
                      }
                    }}
                    placeholder="Share how Infinite Celebrations made your moment special..."
                    maxLength={800}
                    required
                    aria-invalid={Boolean(formErrors.message)}
                    className="w-full resize-none bg-transparent text-[14px] font-medium text-[#102342] placeholder:text-[#7D95B5] focus:outline-none"
                  />
                </div>
                {formErrors.message && (
                  <p role="alert" className="mt-1 text-[12px] font-semibold text-red-600">
                    {formErrors.message}
                  </p>
                )}
              </div>

              {/* Optional Photo Upload */}
              <div>
                <span className="mb-1.5 block text-[12.5px] font-bold text-[#102342]">
                  Photo Upload <span className="font-medium text-[#6B84A6]">(Optional)</span>
                </span>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="neu-cta-secondary inline-flex cursor-pointer items-center gap-2 rounded-[11px] px-3.5 py-2 text-[12.5px] font-bold text-[#102342]"
                  >
                    <ImagePlus className="h-4 w-4 text-[#128DF0]" aria-hidden="true" />
                    <span>{attachment ? 'Change Photo' : 'Add Photo'}</span>
                  </button>
                  <input
                    ref={fileInputRef}
                    id="review-photo-upload"
                    type="file"
                    accept="image/*"
                    tabIndex={-1}
                    aria-hidden="true"
                    onChange={handleFileSelected}
                    className="sr-only"
                  />

                  {attachment && (
                    <div className="flex items-center gap-2">
                      <img
                        src={attachment.url}
                        alt={attachment.name}
                        className="h-11 w-11 rounded-[10px] border border-[#D4E5F8] object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setAttachment(null);
                          if (fileInputRef.current) fileInputRef.current.value = '';
                        }}
                        aria-label="Remove uploaded photo"
                        className="neu-cta-secondary flex h-8 w-8 items-center justify-center rounded-[9px] text-[#4C6282] hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>

                {formErrors.attachment && (
                  <p role="alert" className="mt-1 text-[12px] font-semibold text-red-600">
                    {formErrors.attachment}
                  </p>
                )}
              </div>

              {/* Submit & Cancel */}
              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleCloseAddModal}
                  disabled={isSubmitting}
                  className="neu-cta-secondary min-h-[42px] rounded-[12px] px-4 py-2 text-[13.5px] font-bold text-[#102342]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="neu-btn-rect-primary inline-flex min-h-[42px] items-center justify-center gap-2 rounded-[12px] px-5 py-2 text-[13.5px] font-bold text-white"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <span>Submit Review</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
