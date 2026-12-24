import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  ChevronDown,
  HelpCircle,
  MessageCircle,
  Search,
  ThumbsDown,
  ThumbsUp,
  X,
} from 'lucide-react';
import {
  firestoreFaqFeedbackAdapter,
  firestoreFaqRepository,
} from '../lib/faqRepository';
import {
  FAQ_CATEGORIES,
  FAQ_PAGE_COPY,
  filterFaqs,
  getPublishedCustomerFaqs,
  getSortedFaqCategories,
  groupFaqsByCategory,
  recordFaqHelpfulnessFeedback,
  SEED_FAQ_ITEMS,
  type FaqCategory,
  type FaqCategoryId,
  type FaqFeedbackAdapter,
  type FaqFeedbackResult,
  type FaqItem,
  type FaqRepositoryAdapter,
} from '../utils/faqs';
import {
  FaqSupportEnvelopeIllustration,
  MyMomentsSubtitleHeartIcon,
} from './CelebrationIllustrations';
import {FaqCategoryFilterBar} from './FaqCategoryFilterBar';
import {NeumorphicPressable} from './NeumorphicPressable';
import {PageHeader} from './PageHeader';

interface FaqsPageProps {
  onBack: () => void;
  onContactSupport: () => void;
  repository?: FaqRepositoryAdapter;
  feedbackAdapter?: FaqFeedbackAdapter;
}

export const FaqsPage: React.FC<FaqsPageProps> = ({
  onBack,
  onContactSupport,
  repository = firestoreFaqRepository,
  feedbackAdapter = firestoreFaqFeedbackAdapter,
}) => {
  const [categories, setCategories] = useState<FaqCategory[]>(() =>
    getSortedFaqCategories(FAQ_CATEGORIES),
  );
  const [faqItems, setFaqItems] = useState<FaqItem[]>(() =>
    getPublishedCustomerFaqs(SEED_FAQ_ITEMS),
  );
  const [activeCategory, setActiveCategory] = useState<FaqCategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaqIds, setOpenFaqIds] = useState<Set<string>>(() => new Set(['gs-what-is-ic']));
  const [feedbackByFaq, setFeedbackByFaq] = useState<
    Record<
      string,
      {
        vote: boolean;
        submitting: boolean;
        result?: FaqFeedbackResult;
      }
    >
  >({});

  useEffect(() => {
    let active = true;
    void repository
      .fetchPublishedFaqs()
      .then((data) => {
        if (!active) return;
        if (data.categories.length > 0) {
          setCategories(getSortedFaqCategories(data.categories));
        }
        if (data.items.length > 0) {
          setFaqItems(getPublishedCustomerFaqs(data.items));
        }
      })
      .catch(() => {
        // Keep verified default FAQs if remote repository lookup fails
      });

    return () => {
      active = false;
    };
  }, [repository]);

  const filteredFaqs = useMemo(
    () =>
      filterFaqs(faqItems, {
        categoryId: activeCategory,
        query: searchQuery,
        categories,
      }),
    [activeCategory, categories, faqItems, searchQuery],
  );

  const groupedSections = useMemo(
    () => groupFaqsByCategory(filteredFaqs, categories),
    [categories, filteredFaqs],
  );

  const hasActiveFilter = activeCategory !== 'all' || searchQuery.trim().length > 0;

  const toggleFaqItem = useCallback((faqId: string) => {
    setOpenFaqIds((prev) => {
      const next = new Set(prev);
      if (next.has(faqId)) {
        next.delete(faqId);
      } else {
        next.add(faqId);
      }
      return next;
    });
  }, []);

  const handleClearFilters = useCallback(() => {
    setSearchQuery('');
    setActiveCategory('all');
  }, []);

  const handleSubmitFeedback = useCallback(
    async (faqId: string, helpful: boolean) => {
      setFeedbackByFaq((prev) => ({
        ...prev,
        [faqId]: {
          vote: helpful,
          submitting: true,
        },
      }));

      const result = await recordFaqHelpfulnessFeedback(
        {faqId, helpful},
        feedbackAdapter,
      );

      setFeedbackByFaq((prev) => ({
        ...prev,
        [faqId]: {
          vote: helpful,
          submitting: false,
          result,
        },
      }));
    },
    [feedbackAdapter],
  );

  return (
    <div
      data-screen="faqs"
      className="min-h-[100dvh] w-full pb-[calc(94px+env(safe-area-inset-bottom))]"
    >
      <div className="mx-auto w-full max-w-[820px] px-3.5 pt-3.5 min-[375px]:px-4 sm:px-8 sm:pt-6">
        {/* A. Global Page Header with envelope illustration directly on page background */}
        <PageHeader
          onBack={onBack}
          title={FAQ_PAGE_COPY.heading}
          subtitle={
            <>
              <span>We&apos;re here to make every celebration </span>
              <span className="whitespace-nowrap">
                easier
                <MyMomentsSubtitleHeartIcon className="ml-1 inline-block h-[14px] w-[15px] align-[-2px] sm:h-[16px] sm:w-[17px]" />
              </span>
              <span className="sr-only"> {FAQ_PAGE_COPY.subtitleEmoji}</span>
            </>
          }
          illustration={
            <FaqSupportEnvelopeIllustration className="-mr-1 h-[78px] w-[100px] min-[390px]:h-[84px] min-[390px]:w-[112px] sm:mr-0 sm:h-[108px] sm:w-[148px] md:h-[116px] md:w-[162px]" />
          }
        />

        <main className="space-y-4 sm:space-y-5">
          {/* B. Prominent Live Search Bar */}
          <section aria-label={FAQ_PAGE_COPY.searchLabel}>
            <label htmlFor="faq-search-input" className="sr-only">
              {FAQ_PAGE_COPY.searchLabel}
            </label>
            <div className="neu-input-shell flex min-h-[48px] items-center gap-2.5 rounded-[18px] px-3.5 sm:min-h-[54px] sm:gap-3 sm:rounded-[20px] sm:px-4.5">
              <Search
                className="h-[18px] w-[18px] shrink-0 text-[#128DF0] sm:h-5 sm:w-5"
                strokeWidth={2.2}
                aria-hidden="true"
              />
              <input
                id="faq-search-input"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={FAQ_PAGE_COPY.searchPlaceholder}
                autoComplete="off"
                className="w-full bg-transparent py-2.5 text-[14px] font-medium text-[#102342] placeholder:font-medium placeholder:text-[#5B7294] focus:outline-none sm:text-[15.5px] [&::-webkit-search-cancel-button]:hidden"
              />
              {searchQuery.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label={FAQ_PAGE_COPY.clearSearchLabel}
                  className="neu-icon-tile neu-interactive flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] text-[#4C6282] hover:text-[#102342] sm:h-9 sm:w-9"
                >
                  <X className="h-4 w-4" strokeWidth={2.4} aria-hidden="true" />
                </button>
              )}
            </div>
          </section>

          {/* C. Horizontally Scrollable Category Filter */}
          <FaqCategoryFilterBar
            categories={categories}
            activeCategory={activeCategory}
            onSelectCategory={setActiveCategory}
          />

          {hasActiveFilter && (
            <div
              role="status"
              aria-live="polite"
              className="flex flex-wrap items-center justify-between gap-2 px-1 text-[12.5px] font-semibold text-[#4C6282] sm:text-[13px]"
            >
              <span>
                Showing {filteredFaqs.length}{' '}
                {filteredFaqs.length === 1 ? 'answer' : 'answers'}
                {searchQuery.trim() ? ` for “${searchQuery.trim()}”` : ''}
              </span>
              <button
                type="button"
                onClick={handleClearFilters}
                className="cursor-pointer font-bold text-[#128DF0] underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-[#128DF0]"
              >
                Reset filters
              </button>
            </div>
          )}

          {/* D. Grouped Expandable FAQ Accordions or Friendly Empty State */}
          {groupedSections.length === 0 ? (
            <section
              aria-label="No matching frequently asked questions"
              className="neu-surface rounded-[24px] px-5 py-8 text-center sm:rounded-[28px] sm:px-8 sm:py-10"
            >
              <div className="neu-icon-tile mx-auto flex h-12 w-12 items-center justify-center rounded-[16px] text-[#128DF0]">
                <HelpCircle className="h-6 w-6" strokeWidth={2.1} aria-hidden="true" />
              </div>
              <h2 className="mt-3.5 text-[18px] font-extrabold text-[#102342] sm:text-[20px]">
                {FAQ_PAGE_COPY.emptyHeading}
              </h2>
              <p className="mx-auto mt-1.5 max-w-md text-[13.5px] font-medium leading-relaxed text-[#4C6282] sm:text-[14.5px]">
                {FAQ_PAGE_COPY.emptyDescription}
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <NeumorphicPressable
                  onActivate={handleClearFilters}
                  className="neu-cta-secondary inline-flex min-h-[42px] items-center justify-center rounded-full px-5 py-2 text-[13px] font-bold text-[#102342]"
                >
                  Clear Search
                </NeumorphicPressable>
                <NeumorphicPressable
                  onActivate={onContactSupport}
                  className="neu-cta-primary inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full px-5 py-2 text-[13px] font-bold text-white"
                >
                  <MessageCircle className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
                  <span>{FAQ_PAGE_COPY.supportCtaLabel}</span>
                </NeumorphicPressable>
              </div>
            </section>
          ) : (
            <div className="space-y-6 sm:space-y-7">
              {groupedSections.map((section) => (
                <section
                  key={section.category.id}
                  aria-labelledby={`faq-cat-${section.category.id}`}
                  className="space-y-2.5 sm:space-y-3"
                >
                  <div className="px-1">
                    <h2
                      id={`faq-cat-${section.category.id}`}
                      className="text-[16px] font-extrabold tracking-[-0.015em] text-[#102342] sm:text-[18px]"
                    >
                      {section.category.name}
                    </h2>
                    <p className="mt-0.5 text-[12px] font-medium text-[#4C6282] sm:text-[13px]">
                      {section.category.description}
                    </p>
                  </div>

                  <div className="space-y-2.5 sm:space-y-3">
                    {section.items.map((item) => {
                      const isOpen = openFaqIds.has(item.id);
                      const buttonId = `faq-trigger-${item.id}`;
                      const panelId = `faq-panel-${item.id}`;
                      const feedback = feedbackByFaq[item.id];

                      return (
                        <article
                          key={item.id}
                          className="neu-surface overflow-hidden rounded-[18px] sm:rounded-[22px]"
                        >
                          <h3 className="m-0">
                            <div
                              id={buttonId}
                              role="button"
                              tabIndex={0}
                              aria-expanded={isOpen}
                              aria-controls={panelId}
                              onClick={() => toggleFaqItem(item.id)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  toggleFaqItem(item.id);
                                }
                              }}
                              className="flex min-h-[54px] w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-white/35 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#128DF0] sm:px-5 sm:py-4"
                            >
                              <span className="text-[14.5px] font-bold leading-[1.35] text-[#102342] sm:text-[15.5px]">
                                {item.question}
                              </span>
                              <NeumorphicPressable
                                onActivate={() => toggleFaqItem(item.id)}
                                aria-label={`Toggle answer for ${item.question}`}
                                className="page-header-back-btn neu-interactive shrink-0"
                              >
                                <ChevronDown
                                  data-open={isOpen ? 'true' : 'false'}
                                  className="faq-chevron h-4 w-4 sm:h-[18px] sm:w-[18px]"
                                  strokeWidth={2.4}
                                  aria-hidden="true"
                                />
                              </NeumorphicPressable>
                            </div>
                          </h3>

                          {isOpen && (
                            <div
                              id={panelId}
                              role="region"
                              aria-labelledby={buttonId}
                              className="border-t border-[#D3E4F8]/80 px-4 pb-4 pt-3 sm:px-5 sm:pb-5 sm:pt-3.5"
                            >
                              <p className="text-[13.5px] font-medium leading-[1.6] text-[#354E70] sm:text-[14.5px]">
                                {item.answer}
                              </p>

                              {item.policyConfigurableNote && (
                                <p className="mt-2.5 border-l-2 border-[#7CC6FF] pl-3 text-[12px] font-medium leading-relaxed text-[#4C6282] sm:text-[12.5px]">
                                  {item.policyConfigurableNote}
                                </p>
                              )}

                              {/* Helpfulness Feedback */}
                              <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2.5 border-t border-[#D9E8F9]/80 pt-3">
                                <span className="text-[12.5px] font-semibold text-[#4C6282] sm:text-[13px]">
                                  {FAQ_PAGE_COPY.helpfulPrompt}
                                </span>

                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    disabled={feedback?.submitting}
                                    aria-pressed={feedback?.vote === true}
                                    aria-label={`Mark "${item.question}" as helpful`}
                                    onClick={() => handleSubmitFeedback(item.id, true)}
                                    className={`${
                                      feedback?.vote === true
                                        ? 'neu-filter-btn-active'
                                        : 'neu-filter-btn'
                                    } inline-flex min-h-[36px] min-w-[68px] items-center justify-center gap-1.5 rounded-[10px] px-3 py-1.5 text-[12.5px] font-bold`}
                                  >
                                    <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>{FAQ_PAGE_COPY.helpfulYes}</span>
                                  </button>

                                  <button
                                    type="button"
                                    disabled={feedback?.submitting}
                                    aria-pressed={feedback?.vote === false}
                                    aria-label={`Mark "${item.question}" as not helpful`}
                                    onClick={() => handleSubmitFeedback(item.id, false)}
                                    className={`${
                                      feedback?.vote === false
                                        ? 'neu-filter-btn-active'
                                        : 'neu-filter-btn'
                                    } inline-flex min-h-[36px] min-w-[68px] items-center justify-center gap-1.5 rounded-[10px] px-3 py-1.5 text-[12.5px] font-bold`}
                                  >
                                    <ThumbsDown className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>{FAQ_PAGE_COPY.helpfulNo}</span>
                                  </button>
                                </div>
                              </div>

                              {feedback?.result && (
                                <p
                                  role={
                                    feedback.result.status === 'error' ? 'alert' : 'status'
                                  }
                                  aria-live="polite"
                                  className={`mt-2 text-[12px] font-semibold leading-snug ${
                                    feedback.result.status === 'error'
                                      ? 'text-[#B91C1C]'
                                      : 'text-[#1272B8]'
                                  }`}
                                >
                                  {feedback.result.message}
                                </p>
                              )}
                            </div>
                          )}
                        </article>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
          )}

          {/* E. Bottom Support Callout Section */}
          <section
            aria-labelledby="faq-still-need-help-heading"
            className="pt-1 sm:pt-2"
          >
            <div className="neu-faq-banner rounded-[24px] px-5 py-5 sm:rounded-[28px] sm:px-7 sm:py-6">
              <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center sm:gap-6">
                <div className="min-w-0 flex-1">
                  <h2
                    id="faq-still-need-help-heading"
                    className="text-[18px] font-extrabold leading-tight text-[#102342] sm:text-[20px]"
                  >
                    {FAQ_PAGE_COPY.supportHeading}
                  </h2>
                  <p className="mt-1 text-[13px] font-medium leading-relaxed text-[#4C6282] sm:text-[14px]">
                    {FAQ_PAGE_COPY.supportDescription}
                  </p>
                </div>

                <NeumorphicPressable
                  onActivate={onContactSupport}
                  className="neu-cta-primary type-btn-primary inline-flex min-h-[46px] w-full shrink-0 items-center justify-center gap-2 rounded-[14px] px-6 py-3 text-[14px] text-white sm:w-auto sm:min-h-[48px] sm:rounded-[16px] sm:text-[15px]"
                >
                  <MessageCircle
                    className="h-[17px] w-[17px]"
                    strokeWidth={2.2}
                    aria-hidden="true"
                  />
                  <span>{FAQ_PAGE_COPY.supportCtaLabel}</span>
                </NeumorphicPressable>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};
