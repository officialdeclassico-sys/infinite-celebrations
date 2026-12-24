export type ExploreCategoryId =
  | 'birthday-celebrations'
  | 'love-relationships'
  | 'friendship-moments'
  | 'weddings-engagements'
  | 'family-milestones'
  | 'festivals-holidays'
  | 'events-invitations'
  | 'greetings-appreciation'
  | 'memories-keepsakes'
  | 'just-because'
  | 'emotions-feelings'
  | 'achievements-celebrations';

export type ExploreCategoryFilterId = 'all' | ExploreCategoryId;
export type ExploreCardId = ExploreCategoryId;

export interface ExploreCategoryFilter {
  id: ExploreCategoryFilterId;
  label: string;
}

export interface ExploreCelebrationCard {
  id: ExploreCardId;
  title: string;
  description: string;
  category: ExploreCategoryId;
  keywords: readonly string[];
}

export const EXPLORE_HEADER = {
  title: 'Explore',
  subtitle: 'Discover beautiful ways to celebrate',
  searchPlaceholder: 'Search celebrations...',
} as const;

export const EXPLORE_CATEGORY_FILTERS: readonly ExploreCategoryFilter[] = [
  {id: 'all', label: 'All'},
  {id: 'birthday-celebrations', label: 'Birthday Celebrations'},
  {id: 'love-relationships', label: 'Love & Relationships'},
  {id: 'friendship-moments', label: 'Friendship Moments'},
  {id: 'weddings-engagements', label: 'Weddings & Engagements'},
  {id: 'family-milestones', label: 'Family & Milestones'},
  {id: 'festivals-holidays', label: 'Festivals & Holidays'},
  {id: 'events-invitations', label: 'Events & Invitations'},
  {id: 'greetings-appreciation', label: 'Greetings & Appreciation'},
  {id: 'memories-keepsakes', label: 'Memories & Keepsakes'},
  {id: 'just-because', label: 'Just Because'},
  {id: 'emotions-feelings', label: 'Emotions & Feelings'},
  {id: 'achievements-celebrations', label: 'Achievements & Celebrations'},
] as const;

export const EXPLORE_CELEBRATION_CARDS: readonly ExploreCelebrationCard[] = [
  {
    id: 'birthday-celebrations',
    title: 'Birthday Celebrations',
    description: 'Make birthdays extra special.',
    category: 'birthday-celebrations',
    keywords: ['birthday', 'cake', 'candles', 'wishes', 'surprise', 'party'],
  },
  {
    id: 'love-relationships',
    title: 'Love & Relationships',
    description: 'Celebrate love in every way.',
    category: 'love-relationships',
    keywords: ['love', 'romance', 'anniversary', 'partner', 'couple', 'hearts'],
  },
  {
    id: 'friendship-moments',
    title: 'Friendship Moments',
    description: 'Cherish your friends forever.',
    category: 'friendship-moments',
    keywords: ['friendship', 'friends', 'bestie', 'bond', 'companionship'],
  },
  {
    id: 'weddings-engagements',
    title: 'Weddings & Engagements',
    description: 'Celebrate new beginnings.',
    category: 'weddings-engagements',
    keywords: ['wedding', 'engagement', 'rings', 'marriage', 'bride', 'groom'],
  },
  {
    id: 'family-milestones',
    title: 'Family & Milestones',
    description: "Celebrate family and life's milestones.",
    category: 'family-milestones',
    keywords: ['family', 'home', 'milestones', 'parents', 'baby', 'reunion'],
  },
  {
    id: 'festivals-holidays',
    title: 'Festivals & Holidays',
    description: 'Celebrate traditions and festivities.',
    category: 'festivals-holidays',
    keywords: ['festival', 'holiday', 'diwali', 'diya', 'tradition', 'christmas', 'eid'],
  },
  {
    id: 'events-invitations',
    title: 'Events & Invitations',
    description: 'Invite, plan and celebrate together.',
    category: 'events-invitations',
    keywords: ['events', 'invitations', 'calendar', 'rsvp', 'schedule', 'party'],
  },
  {
    id: 'greetings-appreciation',
    title: 'Greetings & Appreciation',
    description: 'Say thanks, share kindness.',
    category: 'greetings-appreciation',
    keywords: ['greetings', 'appreciation', 'thank you', 'gratitude', 'kindness', 'card'],
  },
  {
    id: 'memories-keepsakes',
    title: 'Memories & Keepsakes',
    description: 'Relive your special moments.',
    category: 'memories-keepsakes',
    keywords: ['memories', 'keepsakes', 'photos', 'album', 'moments', 'scrapbook'],
  },
  {
    id: 'just-because',
    title: 'Just Because',
    description: 'Celebrate for no special reason.',
    category: 'just-because',
    keywords: ['just because', 'gift', 'spontaneous', 'surprise', 'anytime'],
  },
  {
    id: 'emotions-feelings',
    title: 'Emotions & Feelings',
    description: 'Express what you feel.',
    category: 'emotions-feelings',
    keywords: ['emotions', 'feelings', 'heart', 'miss you', 'care', 'support'],
  },
  {
    id: 'achievements-celebrations',
    title: 'Achievements & Celebrations',
    description: 'Celebrate your success.',
    category: 'achievements-celebrations',
    keywords: ['achievement', 'success', 'medal', 'graduation', 'promotion', 'award'],
  },
] as const;

export function filterExploreCelebrations(
  cards: readonly ExploreCelebrationCard[],
  activeCategory: ExploreCategoryFilterId,
  searchQuery: string,
): ExploreCelebrationCard[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  return cards.filter((card) => {
    const matchesCategory =
      activeCategory === 'all' || card.category === activeCategory;

    if (!matchesCategory) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const haystack = [
      card.title,
      card.description,
      card.category,
      ...card.keywords,
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });
}
