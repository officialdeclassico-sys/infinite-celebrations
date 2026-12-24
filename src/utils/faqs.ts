export type FaqCategoryId =
  | 'all'
  | 'getting-started'
  | 'account-login'
  | 'templates-editing'
  | 'media-music'
  | 'preview-sharing-qr'
  | 'pricing-payments'
  | 'moments-reminders'
  | 'app-support'
  | 'privacy-refunds';

export interface FaqCategory {
  id: FaqCategoryId;
  name: string;
  order: number;
  description: string;
}

export interface FaqItem {
  id: string;
  categoryId: Exclude<FaqCategoryId, 'all'>;
  question: string;
  answer: string;
  keywords: string[];
  order: number;
  published: boolean;
  createdAt: string;
  updatedAt: string;
  policyConfigurableNote?: string;
}

export interface FaqFeedbackInput {
  faqId: string;
  helpful: boolean;
}

export interface FaqFeedbackRecord {
  id: string;
  faqId: string;
  helpful: boolean;
  userId?: string;
  createdAt: string;
}

export interface FaqFeedbackResult {
  status: 'persisted' | 'local-only' | 'error';
  message: string;
  record?: FaqFeedbackRecord;
}

export interface FaqRepositoryAdapter {
  isConfigured: () => boolean;
  fetchPublishedFaqs: () => Promise<{
    categories: FaqCategory[];
    items: FaqItem[];
  }>;
}

export interface FaqFeedbackAdapter {
  isConfigured: () => boolean;
  canPersistToServer: () => boolean;
  submitFeedback: (input: FaqFeedbackInput) => Promise<FaqFeedbackRecord>;
}

export const FAQ_PAGE_COPY = {
  heading: 'Frequently Asked Questions',
  subtitle: "We're here to make every celebration easier",
  subtitleEmoji: '💙',
  searchPlaceholder: 'Search for answers...',
  searchLabel: 'Search frequently asked questions',
  clearSearchLabel: 'Clear search',
  emptyHeading: 'No matching answers found',
  emptyDescription:
    'Try another keyword or clear your category filter, or reach out to our team directly.',
  helpfulPrompt: 'Was this answer helpful?',
  helpfulYes: 'Yes',
  helpfulNo: 'No',
  supportHeading: 'Still need help?',
  supportDescription:
    "Can't find the answer you're looking for? We're always happy to help you.",
  supportCtaLabel: 'Contact Support',
} as const;

export const FAQ_CATEGORIES: readonly FaqCategory[] = [
  {
    id: 'all',
    name: 'All',
    order: 0,
    description: 'Browse every frequently asked question across Infinite Celebrations.',
  },
  {
    id: 'getting-started',
    name: 'Getting Started',
    order: 1,
    description: 'How Infinite Celebrations works and what you can create.',
  },
  {
    id: 'account-login',
    name: 'Account & Login',
    order: 2,
    description: 'Signing in, creating an account, social login, and password resets.',
  },
  {
    id: 'templates-editing',
    name: 'Templates & Editing',
    order: 3,
    description: 'Choosing designs, editing text, and personalizing each page.',
  },
  {
    id: 'media-music',
    name: 'Photos, Videos & Music',
    order: 4,
    description: 'Uploading pictures, permitted video clips, and background audio.',
  },
  {
    id: 'preview-sharing-qr',
    name: 'Preview, Sharing & QR',
    order: 5,
    description: 'Real-time previews, shareable links, WhatsApp sharing, and QR codes.',
  },
  {
    id: 'pricing-payments',
    name: 'Pricing & Payments',
    order: 6,
    description: 'Experience pricing, checkouts, and payment support.',
  },
  {
    id: 'moments-reminders',
    name: 'My Moments & Reminders',
    order: 7,
    description: 'Saving celebrations, revisiting memories, and reminder dates.',
  },
  {
    id: 'app-support',
    name: 'App & Technical Support',
    order: 8,
    description: 'Installing the web app, offline behavior, and troubleshooting.',
  },
  {
    id: 'privacy-refunds',
    name: 'Privacy & Refunds',
    order: 9,
    description: 'Content privacy, link safety, and policy guidance.',
  },
] as const;

const SEED_TIMESTAMP = '2026-01-10T09:00:00.000Z';

export const SEED_FAQ_ITEMS: readonly FaqItem[] = [
  // 1. Getting Started
  {
    id: 'gs-what-is-ic',
    categoryId: 'getting-started',
    question: 'What is Infinite Celebrations?',
    answer:
      'Infinite Celebrations is a digital celebration experience platform where you can pick handcrafted templates for birthdays, anniversaries, friendships, milestones, and just-because moments, personalize them with photos, messages, and music, preview everything live, and share them with someone special.',
    keywords: ['infinite celebrations', 'about', 'platform', 'digital gift', 'card', 'experience'],
    order: 1,
    published: true,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'gs-how-it-works',
    categoryId: 'getting-started',
    question: 'How does creating a digital celebration work?',
    answer:
      'Choose an occasion from Home or Explore, preview templates you like, and select Use Template to open the interactive editor. From there you can update titles, heartfelt messages, photographs, permitted videos, and background music, check the real-time preview, and save or publish your experience to My Moments.',
    keywords: ['how it works', 'steps', 'create', 'workflow', 'tutorial', 'start'],
    order: 2,
    published: true,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'gs-skills-needed',
    categoryId: 'getting-started',
    question: 'Do I need any design or coding skills?',
    answer:
      'Not at all. Every template already includes layout, animations, typography, and styling. You simply fill in your own words, swap photos or media, choose music, and preview how your celebration looks before sharing.',
    keywords: ['design', 'coding', 'beginner', 'easy', 'skills', 'no code'],
    order: 3,
    published: true,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'gs-how-long',
    categoryId: 'getting-started',
    question: 'How long does it take to personalize an experience?',
    answer:
      'Most people finish personalizing a celebration in just a few minutes once they have their message and favorite photos ready. You can take your time tweaking text and media inside the real-time preview before saving to My Moments.',
    keywords: ['time', 'how long', 'minutes', 'quick', 'duration', 'fast'],
    order: 4,
    published: true,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },

  // 2. Account & Login
  {
    id: 'acc-how-to-signin',
    categoryId: 'account-login',
    question: 'How do I create an account or sign in?',
    answer:
      'Open the Profile tab in the bottom navigation bar. You can sign in using your email and password or select Continue with Google or Continue with Apple. New customers can tap Sign Up right below the login form to create an account in seconds.',
    keywords: ['sign in', 'login', 'register', 'sign up', 'create account', 'profile'],
    order: 1,
    published: true,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'acc-need-account-browse',
    categoryId: 'account-login',
    question: 'Do I need an account before browsing or previewing templates?',
    answer:
      'No. You can freely browse Explore categories, view celebration templates, and inspect live previews without logging in. Signing in helps keep your profile, saved celebrations, and account preferences synced across visits.',
    keywords: ['guest', 'without account', 'browse', 'preview', 'required'],
    order: 2,
    published: true,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'acc-forgot-password',
    categoryId: 'account-login',
    question: 'What if I forget my password?',
    answer:
      'On the Login screen, tap Forgot password?, enter the email address linked to your account, and request a password reset email. Follow the link in your inbox (check spam or promotions if needed) to set a new password.',
    keywords: ['forgot password', 'reset', 'locked out', 'recovery', 'email link'],
    order: 3,
    published: true,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'acc-social-login',
    categoryId: 'account-login',
    question: 'Which sign-in methods are supported?',
    answer:
      'Infinite Celebrations supports Email & Password sign-in, Google sign-in, and Apple sign-in (depending on your browser and device configuration). If you previously used Google or Apple with the same email, use that option for the smoothest access.',
    keywords: ['google', 'apple', 'oauth', 'social login', 'email password'],
    order: 4,
    published: true,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },

  // 3. Templates & Editing
  {
    id: 'tpl-customize-text',
    categoryId: 'templates-editing',
    question: 'Can I customize the recipient name, title, and messages?',
    answer:
      'Yes. Inside the personalization editor you can edit the recipient name, celebration headline, custom greeting note, and sender signature while watching the live template preview update immediately.',
    keywords: ['text', 'message', 'edit', 'recipient', 'name', 'customize', 'personalize'],
    order: 1,
    published: true,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'tpl-occasions-available',
    categoryId: 'templates-editing',
    question: 'What celebration occasions can I explore?',
    answer:
      'You can explore Birthdays, Anniversaries, Friendship, Just Because, Weddings & Engagements, Family & Home, Festivals & Cultural Moments, Special Events, Greetings, Surprises & Gifts, Memories, Expressive Emotions, and Achievement & Milestones.',
    keywords: ['occasions', 'categories', 'birthday', 'anniversary', 'wedding', 'festival', 'friendship'],
    order: 2,
    published: true,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'tpl-edit-after-saving',
    categoryId: 'templates-editing',
    question: 'Can I edit my celebration after saving it?',
    answer:
      'You can continue adjusting your draft before finalizing or publishing. Whether a completed or purchased experience remains editable afterward depends on the template mode and active admin configuration—check My Moments or reach out to Support if you need help with an update.',
    keywords: ['edit later', 'modify', 'update', 'after purchase', 'draft', 'change'],
    order: 3,
    published: true,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
    policyConfigurableNote:
      'Post-purchase editing rules and revision windows are configurable in admin settings.',
  },

  // 4. Photos, Videos & Music
  {
    id: 'med-photos',
    categoryId: 'media-music',
    question: 'How do I upload or replace photos in a template?',
    answer:
      'Inside the personalization editor, open the photo slots supported by your chosen template and select an image from your device. You can replace a photo anytime before finalizing and see how it frames inside the live preview.',
    keywords: ['photo', 'image', 'picture', 'upload', 'replace', 'gallery'],
    order: 1,
    published: true,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'med-videos',
    categoryId: 'media-music',
    question: 'Can I add or replace a video clip?',
    answer:
      'Templates that include a video slot let you attach or swap a permitted short video clip directly from your device. Supported video formats, file-size limits, and clip lengths depend on the template and platform limits configured for your store.',
    keywords: ['video', 'clip', 'movie', 'mp4', 'upload video', 'replace video'],
    order: 2,
    published: true,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
    policyConfigurableNote:
      'Maximum upload sizes and supported video formats are configurable per deployment.',
  },
  {
    id: 'med-music',
    categoryId: 'media-music',
    question: 'Can I choose background music for my celebration?',
    answer:
      'Yes. Most templates allow you to select from curated celebratory background tracks so music plays gently when your recipient opens the experience (after a tap or browser audio interaction when required by their device).',
    keywords: ['music', 'song', 'audio', 'soundtrack', 'sound', 'background'],
    order: 3,
    published: true,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },

  // 5. Preview, Sharing & QR
  {
    id: 'shr-realtime-preview',
    categoryId: 'preview-sharing-qr',
    question: 'Can I preview my celebration in real time before sharing?',
    answer:
      'Yes. You can tap Preview on template cards to inspect the experience feel, and inside the personalization editor your changes appear in real time so you can verify text, photos, and music before saving or sharing.',
    keywords: ['preview', 'real time', 'live preview', 'check', 'before sharing'],
    order: 1,
    published: true,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'shr-how-to-share',
    categoryId: 'preview-sharing-qr',
    question: 'How do I share a completed celebration with someone?',
    answer:
      'Once your celebration is saved or published, you can share it using its unique link—easy to paste into WhatsApp, SMS, or email—or share a scannable QR code when available for cards and printed gifts.',
    keywords: ['share', 'link', 'whatsapp', 'send', 'url', 'deliver'],
    order: 2,
    published: true,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'shr-qr-code',
    categoryId: 'preview-sharing-qr',
    question: 'How does QR code sharing work?',
    answer:
      'A celebration QR code points directly to your experience link so you can print it on a physical card, gift tag, or party invite. When your recipient scans the QR code with their phone camera, their browser opens the celebration page right away.',
    keywords: ['qr', 'qr code', 'scan', 'print', 'gift tag', 'camera'],
    order: 3,
    published: true,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'shr-recipient-app',
    categoryId: 'preview-sharing-qr',
    question: 'Does the recipient need to install an app or create an account?',
    answer:
      'No. Recipients can view a shared digital celebration directly in their mobile or desktop web browser without downloading the app or creating an account.',
    keywords: ['recipient', 'open', 'browser', 'no app', 'view', 'friend'],
    order: 4,
    published: true,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },

  // 6. Pricing & Payments
  {
    id: 'pay-how-pricing-works',
    categoryId: 'pricing-payments',
    question: 'How does pricing work for celebration templates?',
    answer:
      'Each celebration template displays its price clearly right on its template card (for example on Birthday Celebrations) before you choose Use Template. There are no hidden fees added unexpectedly during browsing.',
    keywords: ['price', 'pricing', 'cost', 'how much', 'rupees', 'fee', 'template price'],
    order: 1,
    published: true,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
    policyConfigurableNote:
      'Accepted currencies, taxes, and checkout promotional rules are configured in store settings.',
  },
  {
    id: 'pay-methods-and-checkout',
    categoryId: 'pricing-payments',
    question: 'What payment methods are accepted and how do I get payment help?',
    answer:
      'Available payment methods appear during checkout based on your configured payment provider. If a checkout fails, a charge looks duplicated, or your celebration is not unlocked after paying, please send your details via Contact Support so our team can assist.',
    keywords: ['payment', 'pay', 'upi', 'card', 'checkout', 'failed payment', 'billing'],
    order: 2,
    published: true,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
    policyConfigurableNote:
      'Enabled payment gateways and billing verification steps depend on active store configuration.',
  },
  {
    id: 'pay-subscription',
    categoryId: 'pricing-payments',
    question: 'Do I have to buy a recurring subscription?',
    answer:
      'No—templates display single-experience pricing rather than requiring a recurring plan. Any optional membership or bundle offerings, if enabled in the future, would be shown explicitly before checkout.',
    keywords: ['subscription', 'monthly', 'one time', 'recurring', 'plan'],
    order: 3,
    published: true,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },

  // 7. My Moments & Reminders
  {
    id: 'mom-what-is',
    categoryId: 'moments-reminders',
    question: 'What is My Moments?',
    answer:
      'My Moments is your personal collection space inside Infinite Celebrations. It gathers the celebrations you have created and lets you filter them cleanly across All Moments, Birthdays, Special Occasions, and Milestones.',
    keywords: ['my moments', 'saved', 'memories', 'library', 'collection'],
    order: 1,
    published: true,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'mom-revisit-and-manage',
    categoryId: 'moments-reminders',
    question: 'Can I revisit or organize my saved moments anytime?',
    answer:
      'Yes. Open the My Moments tab from the bottom navigation bar or tap Your memories on the Home screen to jump back to your saved experiences anytime.',
    keywords: ['revisit', 'memories', 'open saved', 'find moment', 'organize'],
    order: 2,
    published: true,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'mom-reminders',
    categoryId: 'moments-reminders',
    question: 'How do upcoming celebration reminders and notification settings work?',
    answer:
      'The Coming up card on Home highlights upcoming special dates, and your Profile account settings allow you to toggle email reminders and celebration updates so you never miss an important day.',
    keywords: ['reminder', 'coming up', 'birthday reminder', 'notifications', 'calendar', 'date'],
    order: 3,
    published: true,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },

  // 8. App & Technical Support
  {
    id: 'app-install-pwa',
    categoryId: 'app-support',
    question: 'How can I install Infinite Celebrations on my phone or computer?',
    answer:
      'Infinite Celebrations works as an installable web app (PWA). On Chrome, Edge, or Android, tap the Install App button in the header or choose Install App from your browser menu. On iPhone or iPad Safari, tap the Share icon and select Add to Home Screen.',
    keywords: ['install', 'pwa', 'app', 'iphone', 'android', 'home screen', 'ios', 'safari'],
    order: 1,
    published: true,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'app-offline-behavior',
    categoryId: 'app-support',
    question: 'What happens if my internet connection drops?',
    answer:
      'You will see an offline indicator banner whenever your connection drops. Previously cached screens stay readable, while actions that talk to the server—such as signing in, submitting Contact Us, or saving feedback—require an active connection.',
    keywords: ['offline', 'internet', 'connection', 'network', 'wifi', 'sync'],
    order: 2,
    published: true,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'app-troubleshooting',
    categoryId: 'app-support',
    question: 'What should I try if a photo upload or animation feels slow?',
    answer:
      'Check that your browser is up to date, verify your internet connection for large media files, and try refreshing the tab or choosing a slightly smaller compressed image. If an issue persists, contact our support team with your device and browser details.',
    keywords: ['slow', 'bug', 'error', 'upload failed', 'troubleshoot', 'not loading', 'browser'],
    order: 3,
    published: true,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },

  // 9. Privacy & Refunds
  {
    id: 'prv-privacy-safety',
    categoryId: 'privacy-refunds',
    question: 'Who can view my celebration and uploaded photos?',
    answer:
      'Your account profile information is private to your signed-in account. Shared celebration experiences are meant for the people you send your link or QR code to—always avoid sharing private links publicly if you want an experience to stay personal.',
    keywords: ['privacy', 'private', 'safe', 'security', 'who can see', 'data'],
    order: 1,
    published: true,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'prv-refunds-cancellations',
    categoryId: 'privacy-refunds',
    question: 'What is the refund or cancellation policy?',
    answer:
      'Because digital celebrations are personalized experiences, refund and cancellation eligibility depends on your store’s active policy and whether an issue occurred during checkout or delivery. Please reach out through Contact Support with your order details for assistance.',
    keywords: ['refund', 'cancel', 'cancellation', 'money back', 'policy', 'return'],
    order: 2,
    published: true,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
    policyConfigurableNote:
      'Specific refund eligibility windows and conditions are maintained by your Infinite Celebrations store administrator.',
  },
] as const;

export function getSortedFaqCategories(
  categories: readonly FaqCategory[] = FAQ_CATEGORIES,
): FaqCategory[] {
  return [...categories].sort((a, b) => a.order - b.order);
}

export function getPublishedCustomerFaqs(items: readonly FaqItem[] = SEED_FAQ_ITEMS): FaqItem[] {
  const categoryOrderMap = new Map(FAQ_CATEGORIES.map((c) => [c.id, c.order]));
  return items
    .filter((item) => item.published === true)
    .slice()
    .sort((a, b) => {
      const catDiff =
        (categoryOrderMap.get(a.categoryId) ?? 999) -
        (categoryOrderMap.get(b.categoryId) ?? 999);
      if (catDiff !== 0) return catDiff;
      if (a.order !== b.order) return a.order - b.order;
      return a.question.localeCompare(b.question);
    });
}

export function normalizeSearchText(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface FilterFaqsOptions {
  categoryId?: FaqCategoryId;
  query?: string;
  categories?: readonly FaqCategory[];
  includeUnpublished?: boolean;
}

export function filterFaqs(
  items: readonly FaqItem[],
  options: FilterFaqsOptions = {},
): FaqItem[] {
  const {
    categoryId = 'all',
    query = '',
    categories = FAQ_CATEGORIES,
    includeUnpublished = false,
  } = options;

  const baseList = includeUnpublished
    ? [...items]
    : getPublishedCustomerFaqs(items);

  const byCategory =
    categoryId === 'all'
      ? baseList
      : baseList.filter((item) => item.categoryId === categoryId);

  const normalizedQuery = normalizeSearchText(query);
  if (!normalizedQuery) {
    return byCategory;
  }

  const categoryNameMap = new Map(
    categories.map((cat) => [cat.id, normalizeSearchText(cat.name)]),
  );
  const terms = normalizedQuery.split(' ').filter(Boolean);

  return byCategory.filter((item) => {
    const searchableBlob = [
      normalizeSearchText(item.question),
      normalizeSearchText(item.answer),
      categoryNameMap.get(item.categoryId) ?? '',
      ...item.keywords.map((kw) => normalizeSearchText(kw)),
    ].join(' ');

    return terms.every((term) => searchableBlob.includes(term));
  });
}

export interface GroupedFaqSection {
  category: FaqCategory;
  items: FaqItem[];
}

export function groupFaqsByCategory(
  items: readonly FaqItem[],
  categories: readonly FaqCategory[] = FAQ_CATEGORIES,
): GroupedFaqSection[] {
  const sortedCategories = getSortedFaqCategories(categories).filter(
    (cat) => cat.id !== 'all',
  );
  const byCat = new Map<FaqCategoryId, FaqItem[]>();

  for (const item of items) {
    const bucket = byCat.get(item.categoryId);
    if (bucket) {
      bucket.push(item);
    } else {
      byCat.set(item.categoryId, [item]);
    }
  }

  return sortedCategories
    .map((category) => ({
      category,
      items: (byCat.get(category.id) ?? []).slice().sort((a, b) => a.order - b.order),
    }))
    .filter((section) => section.items.length > 0);
}

/* -------------------------------------------------------------------------- */
/* Admin FAQ Management Operations (Single Source of Truth Ready)             */
/* -------------------------------------------------------------------------- */

export interface AdminFaqDraft {
  categoryId: Exclude<FaqCategoryId, 'all'>;
  question: string;
  answer: string;
  keywords: string[];
  order?: number;
  published?: boolean;
  policyConfigurableNote?: string;
}

export function createFaqCategoryRecord(
  categories: readonly FaqCategory[],
  input: {id: Exclude<FaqCategoryId, 'all'>; name: string; description: string; order?: number},
): FaqCategory[] {
  const cleanName = input.name.trim();
  if (!cleanName) {
    throw new Error('Category name is required.');
  }
  if (categories.some((cat) => cat.id === input.id)) {
    throw new Error(`Category "${input.id}" already exists.`);
  }
  const nextOrder =
    input.order ??
    categories.reduce((max, cat) => Math.max(max, cat.order), 0) + 1;

  return getSortedFaqCategories([
    ...categories,
    {
      id: input.id,
      name: cleanName,
      description: input.description.trim(),
      order: nextOrder,
    },
  ]);
}

export function addFaqItem(
  items: readonly FaqItem[],
  draft: AdminFaqDraft,
  nowIso: string = new Date().toISOString(),
  customId?: string,
): FaqItem[] {
  const cleanQuestion = draft.question.trim();
  const cleanAnswer = draft.answer.trim();
  if (!cleanQuestion || !cleanAnswer) {
    throw new Error('Both question and answer are required.');
  }

  const sameCategoryCount = items.filter(
    (item) => item.categoryId === draft.categoryId,
  ).length;
  const normalizedKeywords = Array.from(
    new Set(
      draft.keywords
        .map((kw) => kw.trim().toLowerCase())
        .filter(Boolean),
    ),
  );

  const id =
    customId?.trim() ||
    `${draft.categoryId}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

  const nextItem: FaqItem = {
    id,
    categoryId: draft.categoryId,
    question: cleanQuestion,
    answer: cleanAnswer,
    keywords: normalizedKeywords,
    order: draft.order ?? sameCategoryCount + 1,
    published: draft.published ?? true,
    createdAt: nowIso,
    updatedAt: nowIso,
    ...(draft.policyConfigurableNote?.trim()
      ? {policyConfigurableNote: draft.policyConfigurableNote.trim()}
      : {}),
  };

  return [...items, nextItem];
}

export function updateFaqItem(
  items: readonly FaqItem[],
  faqId: string,
  patch: Partial<
    Pick<
      FaqItem,
      | 'categoryId'
      | 'question'
      | 'answer'
      | 'keywords'
      | 'order'
      | 'published'
      | 'policyConfigurableNote'
    >
  >,
  nowIso: string = new Date().toISOString(),
): FaqItem[] {
  return items.map((item) => {
    if (item.id !== faqId) return item;
    const nextKeywords =
      patch.keywords !== undefined
        ? Array.from(
            new Set(
              patch.keywords
                .map((kw) => kw.trim().toLowerCase())
                .filter(Boolean),
            ),
          )
        : item.keywords;

    return {
      ...item,
      ...patch,
      question:
        patch.question !== undefined ? patch.question.trim() : item.question,
      answer: patch.answer !== undefined ? patch.answer.trim() : item.answer,
      keywords: nextKeywords,
      updatedAt: nowIso,
    };
  });
}

export function toggleFaqPublished(
  items: readonly FaqItem[],
  faqId: string,
  published: boolean,
  nowIso: string = new Date().toISOString(),
): FaqItem[] {
  return updateFaqItem(items, faqId, {published}, nowIso);
}

export function deleteFaqItem(items: readonly FaqItem[], faqId: string): FaqItem[] {
  return items.filter((item) => item.id !== faqId);
}

export function reorderFaqItems(
  items: readonly FaqItem[],
  categoryId: Exclude<FaqCategoryId, 'all'>,
  orderedFaqIds: readonly string[],
  nowIso: string = new Date().toISOString(),
): FaqItem[] {
  const rankMap = new Map(orderedFaqIds.map((id, idx) => [id, idx + 1]));
  let fallbackOrder = orderedFaqIds.length + 1;

  return items.map((item) => {
    if (item.categoryId !== categoryId) return item;
    const nextOrder = rankMap.get(item.id) ?? fallbackOrder++;
    return {
      ...item,
      order: nextOrder,
      updatedAt: nowIso,
    };
  });
}

export const defaultFaqRepository: FaqRepositoryAdapter = {
  isConfigured: () => false,
  fetchPublishedFaqs: async () => ({
    categories: getSortedFaqCategories(FAQ_CATEGORIES),
    items: getPublishedCustomerFaqs(SEED_FAQ_ITEMS),
  }),
};

export const defaultFaqFeedbackAdapter: FaqFeedbackAdapter = {
  isConfigured: () => false,
  canPersistToServer: () => false,
  submitFeedback: async (input) => ({
    id: `local-${input.faqId}-${Date.now().toString(36)}`,
    faqId: input.faqId,
    helpful: input.helpful,
    createdAt: new Date().toISOString(),
  }),
};

export async function recordFaqHelpfulnessFeedback(
  input: FaqFeedbackInput,
  adapter: FaqFeedbackAdapter = defaultFaqFeedbackAdapter,
): Promise<FaqFeedbackResult> {
  if (!input.faqId.trim()) {
    return {
      status: 'error',
      message: 'Missing FAQ reference.',
    };
  }

  try {
    const record = await adapter.submitFeedback(input);
    if (adapter.isConfigured() && adapter.canPersistToServer()) {
      return {
        status: 'persisted',
        message: 'Thanks for letting us know! Your feedback has been saved.',
        record,
      };
    }

    return {
      status: 'local-only',
      message:
        'Thanks for your feedback! Sign in with a verified account to save feedback across devices.',
      record,
    };
  } catch (err) {
    return {
      status: 'error',
      message:
        err instanceof Error && err.message
          ? err.message
          : 'Unable to save feedback right now.',
    };
  }
}
