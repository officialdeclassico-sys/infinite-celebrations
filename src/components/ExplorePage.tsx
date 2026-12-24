import React, {useMemo, useState} from 'react';
import {Search, X} from 'lucide-react';
import {
  EXPLORE_CELEBRATION_CARDS,
  EXPLORE_HEADER,
  filterExploreCelebrations,
  type ExploreCardId,
  type ExploreCategoryFilterId,
} from '../utils/explore';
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
} from './CelebrationIllustrations';
import {ExploreCategoryFilterBar} from './ExploreCategoryFilterBar';
import {NeumorphicPressable} from './NeumorphicPressable';
import {PageHeader} from './PageHeader';

interface ExplorePageProps {
  onBack: () => void;
  activeCategory: ExploreCategoryFilterId;
  onSelectCategory: (category: ExploreCategoryFilterId) => void;
  selectedCardId: ExploreCardId | null;
  onSelectCard: (cardId: ExploreCardId) => void;
}

function renderExploreCardIllustration(id: ExploreCardId) {
  const sizeClass =
    'h-[42px] w-[46px] shrink-0 min-[360px]:h-[52px] min-[360px]:w-[58px] min-[410px]:h-[60px] min-[410px]:w-[66px] sm:h-[78px] sm:w-[88px] md:h-[88px] md:w-[100px]';

  switch (id) {
    case 'birthday-celebrations':
      return <ExploreCakeIllustration className={sizeClass} />;
    case 'love-relationships':
      return <ExploreHeartsIllustration className={sizeClass} />;
    case 'friendship-moments':
      return <ExploreFriendshipHighFiveIllustration className={sizeClass} />;
    case 'weddings-engagements':
      return <ExploreWeddingRingsIllustration className={sizeClass} />;
    case 'family-milestones':
      return <ExploreFamilyHomeIllustration className={sizeClass} />;
    case 'festivals-holidays':
      return <ExploreDiyaFestivalIllustration className={sizeClass} />;
    case 'events-invitations':
      return <ExploreEventsCalendarIllustration className={sizeClass} />;
    case 'greetings-appreciation':
      return <ExploreGreetingsEnvelopeIllustration className={sizeClass} />;
    case 'memories-keepsakes':
      return <ExploreMemoriesPhotoIllustration className={sizeClass} />;
    case 'just-because':
      return <ExploreGiftBoxIllustration className={sizeClass} />;
    case 'emotions-feelings':
      return <ExploreEmotionsHeartIllustration className={sizeClass} />;
    case 'achievements-celebrations':
      return <ExploreAchievementMedalIllustration className={sizeClass} />;
  }
}

export const ExplorePage: React.FC<ExplorePageProps> = ({
  onBack,
  activeCategory,
  onSelectCategory,
  selectedCardId,
  onSelectCard,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredCards = useMemo(
    () => filterExploreCelebrations(EXPLORE_CELEBRATION_CARDS, activeCategory, searchQuery),
    [activeCategory, searchQuery],
  );

  const handleResetFilters = () => {
    setSearchQuery('');
    onSelectCategory('all');
  };

  return (
    <div
      data-screen="explore"
      data-active-category={activeCategory}
      data-selected-card={selectedCardId ?? ''}
      className="min-h-[100dvh] w-full pb-[calc(90px+env(safe-area-inset-bottom))]"
    >
      <div className="mx-auto w-full max-w-5xl px-3 pt-4 min-[360px]:px-3.5 sm:px-8 sm:pt-7">
        {/* A. Global Page Header (master visual reference) */}
        <PageHeader
          title={EXPLORE_HEADER.title}
          subtitle={EXPLORE_HEADER.subtitle}
          onBack={onBack}
        />

        <main className="space-y-3.5 sm:space-y-5">
          {/* B. Rectangular Neumorphic Search Bar */}
          <section aria-label="Celebration search">
            <label htmlFor="explore-search-input" className="sr-only">
              Search celebrations
            </label>
            <div className="neu-input-shell flex min-h-[48px] items-center gap-3 rounded-[16px] px-4 sm:min-h-[52px]">
              <Search className="h-[18px] w-[18px] shrink-0 text-[#4C6282] sm:h-5 sm:w-5" strokeWidth={2} aria-hidden="true" />
              <input
                id="explore-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={EXPLORE_HEADER.searchPlaceholder}
                autoComplete="off"
                className="w-full bg-transparent py-2.5 text-[14.5px] font-medium text-[#102342] placeholder:font-medium placeholder:text-[#6A7D99] focus:outline-none sm:text-[15.5px]"
              />
              {searchQuery.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-[8px] text-[#4C6282] transition-colors hover:bg-[#dceafb] hover:text-[#102342] focus-visible:outline-2 focus-visible:outline-[#128DF0]"
                >
                  <X className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
                </button>
              )}
            </div>
          </section>

          {/* C. Manually Scrollable Horizontal Category Filter Row (All + 12 finalized categories, hidden scrollbar) */}
          <ExploreCategoryFilterBar
            activeCategory={activeCategory}
            onSelectCategory={onSelectCategory}
            ariaLabel="Celebration categories"
          />

          {/* D. Twelve Celebration Cards (2-column grid matching reference, no arrow buttons inside cards) */}
          <section aria-label="Celebration categories grid">
            {filteredCards.length > 0 ? (
              <div className="grid grid-cols-2 gap-2.5 min-[360px]:gap-3 sm:gap-5">
                {filteredCards.map((card) => {
                  const isSelected = selectedCardId === card.id;
                  return (
                    <NeumorphicPressable
                      key={card.id}
                      onActivate={() => onSelectCard(card.id)}
                      aria-label={`${card.title} — ${card.description}`}
                      aria-pressed={isSelected}
                      className={`neu-surface neu-interactive flex min-h-[86px] flex-row items-center gap-1.5 rounded-[18px] px-2 py-2.5 text-left min-[360px]:min-h-[98px] min-[360px]:gap-2 min-[360px]:rounded-[20px] min-[360px]:px-2.5 min-[360px]:py-3 sm:min-h-[128px] sm:gap-4 sm:rounded-[24px] sm:p-4 md:min-h-[144px] md:gap-5 md:p-5 ${
                        isSelected ? 'ring-2 ring-[#128DF0]/55' : ''
                      }`}
                    >
                      {renderExploreCardIllustration(card.id)}
                      <div className="min-w-0 flex-1">
                        <h2 className="text-[11px] font-extrabold leading-[1.15] tracking-[-0.02em] text-[#102342] min-[360px]:text-[12px] min-[410px]:text-[13px] sm:text-[16px] md:text-[18px]">
                          {card.title}
                        </h2>
                        <p className="mt-0.5 text-[9.5px] font-medium leading-[1.24] text-[#4C6282] min-[360px]:text-[10.5px] min-[410px]:text-[11.5px] sm:mt-1 sm:text-[13.5px] md:text-[14.5px]">
                          {card.description}
                        </p>
                      </div>
                    </NeumorphicPressable>
                  );
                })}
              </div>
            ) : (
              <div
                role="status"
                aria-live="polite"
                className="neu-surface flex flex-col items-center justify-center rounded-[22px] px-5 py-10 text-center sm:rounded-[24px]"
              >
                <p className="text-[16px] font-extrabold text-[#102342] sm:text-[18px]">
                  No celebrations found
                </p>
                <p className="mt-1.5 max-w-sm text-[13.5px] font-medium text-[#4C6282] sm:text-[14.5px]">
                  No categories match your current search or filter selection.
                </p>
                <NeumorphicPressable
                  onActivate={handleResetFilters}
                  className="neu-filter-btn-active mt-4 inline-flex min-h-[40px] items-center justify-center rounded-[12px] px-5 py-2 text-[13.5px] font-bold text-white"
                >
                  Show all celebrations
                </NeumorphicPressable>
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
};
