import {
  FAQ_CATEGORIES,
  getPublishedCustomerFaqs,
  normalizeSearchText,
  type FaqCategory,
  type FaqCategoryId,
  type FaqItem,
} from './faqs';

export interface AssistantKnowledgeSearchOptions {
  query: string;
  conversationContext?: readonly string[];
  categories?: readonly FaqCategory[];
  limit?: number;
}

export interface AssistantKnowledgeMatch {
  faq: FaqItem;
  categoryName: string;
  score: number;
  matchedTerms: string[];
}

export interface AssistantVerifiedReply {
  found: boolean;
  answer: string;
  matches: AssistantKnowledgeMatch[];
  policyDisclaimer?: string;
}

const STOP_WORDS = new Set([
  'a',
  'an',
  'and',
  'are',
  'as',
  'at',
  'be',
  'by',
  'can',
  'do',
  'does',
  'for',
  'from',
  'has',
  'have',
  'how',
  'i',
  'if',
  'in',
  'into',
  'is',
  'it',
  'me',
  'my',
  'of',
  'on',
  'or',
  'so',
  'than',
  'that',
  'the',
  'this',
  'to',
  'was',
  'were',
  'what',
  'when',
  'where',
  'which',
  'who',
  'will',
  'with',
  'you',
  'your',
]);

const INTENT_SYNONYM_GROUPS: readonly {
  triggers: readonly string[];
  expansions: readonly string[];
  preferredCategories?: readonly Exclude<FaqCategoryId, 'all'>[];
}[] = [
  {
    triggers: ['login', 'signin', 'sign in', 'log in', 'google', 'apple', 'password', 'forgot', 'signup', 'register'],
    expansions: ['account', 'profile', 'login', 'reset', 'password', 'google', 'apple'],
    preferredCategories: ['account-login'],
  },
  {
    triggers: ['qr', 'barcode', 'scan', 'whatsapp', 'share', 'send', 'recipient', 'link', 'url'],
    expansions: ['share', 'link', 'whatsapp', 'qr', 'qr code', 'browser', 'recipient'],
    preferredCategories: ['preview-sharing-qr'],
  },
  {
    triggers: ['photo', 'photos', 'pic', 'picture', 'image', 'video', 'clip', 'music', 'song', 'audio', 'track'],
    expansions: ['photo', 'video', 'music', 'audio', 'upload', 'replace'],
    preferredCategories: ['media-music', 'templates-editing'],
  },
  {
    triggers: ['pay', 'payment', 'price', 'cost', 'fee', 'upi', 'card', 'checkout', 'charge', 'subscription', 'monthly'],
    expansions: ['pricing', 'price', 'payment', 'checkout', 'subscription', 'billing'],
    preferredCategories: ['pricing-payments'],
  },
  {
    triggers: ['refund', 'cancel', 'cancellation', 'money back', 'privacy', 'private', 'safe', 'security'],
    expansions: ['refund', 'cancel', 'policy', 'privacy', 'private'],
    preferredCategories: ['privacy-refunds'],
  },
  {
    triggers: ['install', 'pwa', 'app', 'iphone', 'ipad', 'android', 'safari', 'chrome', 'offline', 'bug', 'slow'],
    expansions: ['install', 'pwa', 'iphone', 'android', 'offline', 'browser', 'slow'],
    preferredCategories: ['app-support'],
  },
  {
    triggers: ['moments', 'memory', 'memories', 'saved', 'reminder', 'birthday reminder', 'date', 'coming up'],
    expansions: ['my moments', 'memories', 'saved', 'reminder', 'coming up', 'notifications'],
    preferredCategories: ['moments-reminders'],
  },
];

function tokenizeMeaningfulTerms(text: string): string[] {
  const normalized = normalizeSearchText(text);
  if (!normalized) return [];
  return Array.from(
    new Set(
      normalized
        .split(' ')
        .filter((token) => token.length > 1 && !STOP_WORDS.has(token)),
    ),
  );
}

function textMatchesTerm(tokens: readonly string[], term: string): boolean {
  if (!term) return false;
  return tokens.some(
    (token) =>
      token === term ||
      (term.length >= 4 &&
        token.length >= 4 &&
        (token.startsWith(term) || term.startsWith(token))),
  );
}

/**
 * Single-source-of-truth knowledge retrieval service for the AI Support Assistant.
 * Only ever reads published FAQs (unpublished/archived entries are automatically excluded).
 */
export function searchFaqKnowledgeBase(
  items: readonly FaqItem[],
  options: AssistantKnowledgeSearchOptions,
): AssistantKnowledgeMatch[] {
  const {
    query,
    conversationContext = [],
    categories = FAQ_CATEGORIES,
    limit = 4,
  } = options;

  const publishedFaqs = getPublishedCustomerFaqs(items);
  if (publishedFaqs.length === 0) {
    return [];
  }

  const normalizedQuery = normalizeSearchText(query);
  if (!normalizedQuery) {
    return [];
  }

  const queryTerms = tokenizeMeaningfulTerms(normalizedQuery);
  const contextTerms = tokenizeMeaningfulTerms(conversationContext.join(' '));
  const combinedTerms = new Set([...queryTerms, ...contextTerms]);

  const expandedTerms = new Set<string>(queryTerms);
  const boostedCategories = new Set<Exclude<FaqCategoryId, 'all'>>();

  for (const group of INTENT_SYNONYM_GROUPS) {
    const triggered = group.triggers.some((trigger) => {
      if (trigger.includes(' ')) {
        return normalizedQuery.includes(trigger) || conversationContext.some((c) => normalizeSearchText(c).includes(trigger));
      }
      return combinedTerms.has(trigger);
    });
    if (triggered) {
      for (const exp of group.expansions) {
        expandedTerms.add(exp);
      }
      for (const cat of group.preferredCategories ?? []) {
        boostedCategories.add(cat);
      }
    }
  }

  const categoryNameMap = new Map(categories.map((cat) => [cat.id, cat.name]));

  const scored: AssistantKnowledgeMatch[] = [];

  for (const faq of publishedFaqs) {
    const qText = normalizeSearchText(faq.question);
    const qTokens = qText.split(' ').filter(Boolean);
    const aTokens = normalizeSearchText(faq.answer).split(' ').filter(Boolean);
    const catName = categoryNameMap.get(faq.categoryId) ?? faq.categoryId;
    const catTokens = normalizeSearchText(catName).split(' ').filter(Boolean);
    const keywordTokens = faq.keywords.flatMap((kw) =>
      normalizeSearchText(kw).split(' ').filter(Boolean),
    );

    let score = 0;
    const matchedTerms = new Set<string>();

    if (qText.includes(normalizedQuery)) {
      score += 14;
      matchedTerms.add(normalizedQuery);
    }

    for (const term of queryTerms) {
      let termHit = false;
      if (textMatchesTerm(qTokens, term)) {
        score += 6;
        termHit = true;
      }
      if (textMatchesTerm(keywordTokens, term)) {
        score += 5;
        termHit = true;
      }
      if (textMatchesTerm(aTokens, term)) {
        score += 3;
        termHit = true;
      }
      if (textMatchesTerm(catTokens, term)) {
        score += 2;
        termHit = true;
      }
      if (termHit) {
        matchedTerms.add(term);
      }
    }

    for (const exp of expandedTerms) {
      if (queryTerms.includes(exp)) continue;
      const expTokens = exp.split(' ').filter(Boolean);
      const hit = expTokens.every(
        (expToken) =>
          textMatchesTerm(qTokens, expToken) ||
          textMatchesTerm(keywordTokens, expToken) ||
          textMatchesTerm(aTokens, expToken),
      );
      if (hit) {
        score += 2.2;
        matchedTerms.add(exp);
      }
    }

    for (const ctxTerm of contextTerms) {
      if (textMatchesTerm(qTokens, ctxTerm) || textMatchesTerm(keywordTokens, ctxTerm)) {
        score += 1.5;
      }
    }

    if (score >= 3 && boostedCategories.has(faq.categoryId)) {
      score += 2;
    }

    if (score >= 3) {
      scored.push({
        faq,
        categoryName: catName,
        score,
        matchedTerms: Array.from(matchedTerms),
      });
    }
  }

  return scored
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.faq.order - b.faq.order;
    })
    .slice(0, Math.max(1, limit));
}

const PRIVATE_OR_UNCONFIRMED_ACCOUNT_STATUS_PATTERN =
  /\b(order status|payment status|refund status|my refund|transaction id|check my account|receipt|charged twice|invoice)\b/i;

/**
 * Generates a truthful grounded reply strictly from verified published FAQ knowledge.
 * Never fabricates refund eligibility, payment status, or unconfirmed policies.
 */
export function buildVerifiedFaqAssistantReply(
  items: readonly FaqItem[],
  options: AssistantKnowledgeSearchOptions,
): AssistantVerifiedReply {
  const matches = searchFaqKnowledgeBase(items, options);

  if (PRIVATE_OR_UNCONFIRMED_ACCOUNT_STATUS_PATTERN.test(options.query)) {
    const relatedPolicyMatch = matches[0];
    const baseAdvice = relatedPolicyMatch ? `${relatedPolicyMatch.faq.answer} ` : '';
    return {
      found: matches.length > 0,
      answer:
        `${baseAdvice}I cannot look up individual payment statuses, account records, or refund approvals here—please reach out via Contact Us with your account email and order details so our support team can review it directly.`.trim(),
      matches,
      policyDisclaimer: relatedPolicyMatch?.faq.policyConfigurableNote,
    };
  }

  if (matches.length === 0) {
    return {
      found: false,
      answer:
        "I couldn't find a verified answer for that in our current FAQ knowledge base. Please use Contact Support so our team can give you an accurate answer without guesswork.",
      matches: [],
    };
  }

  const primary = matches[0];
  return {
    found: true,
    answer: primary.faq.answer,
    matches,
    ...(primary.faq.policyConfigurableNote
      ? {policyDisclaimer: primary.faq.policyConfigurableNote}
      : {}),
  };
}
