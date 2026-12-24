import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
  Timestamp,
} from 'firebase/firestore';
import {
  FAQ_CATEGORIES,
  getPublishedCustomerFaqs,
  getSortedFaqCategories,
  SEED_FAQ_ITEMS,
  type FaqCategory,
  type FaqCategoryId,
  type FaqFeedbackAdapter,
  type FaqFeedbackInput,
  type FaqFeedbackRecord,
  type FaqItem,
  type FaqRepositoryAdapter,
} from '../utils/faqs';
import {
  auth,
  db,
  handleFirestoreError,
  isFirebaseConfigured,
  OperationType,
} from './firebase';

function coerceIsoTimestamp(value: unknown, fallback: string): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string' && value.trim()) {
    return value;
  }
  return fallback;
}

export const firestoreFaqRepository: FaqRepositoryAdapter = {
  isConfigured: () => isFirebaseConfigured,
  fetchPublishedFaqs: async () => {
    if (!isFirebaseConfigured) {
      return {
        categories: getSortedFaqCategories(FAQ_CATEGORIES),
        items: getPublishedCustomerFaqs(SEED_FAQ_ITEMS),
      };
    }

    try {
      const [categoriesSnap, faqsSnap] = await Promise.all([
        getDocs(query(collection(db, 'faqCategories'), limit(40))),
        getDocs(
          query(
            collection(db, 'faqs'),
            where('published', '==', true),
            limit(120),
          ),
        ),
      ]);

      const categories: FaqCategory[] =
        categoriesSnap.empty
          ? getSortedFaqCategories(FAQ_CATEGORIES)
          : getSortedFaqCategories([
              FAQ_CATEGORIES[0],
              ...categoriesSnap.docs
                .map((d) => d.data() as FaqCategory)
                .filter((cat) => cat.id !== 'all'),
            ]);

      const items: FaqItem[] =
        faqsSnap.empty
          ? getPublishedCustomerFaqs(SEED_FAQ_ITEMS)
          : getPublishedCustomerFaqs(
              faqsSnap.docs.map((d) => {
                const raw = d.data() as Record<string, unknown>;
                const nowIso = new Date().toISOString();
                return {
                  id: String(raw.id ?? d.id),
                  categoryId: String(raw.categoryId ?? 'getting-started') as Exclude<
                    FaqCategoryId,
                    'all'
                  >,
                  question: String(raw.question ?? ''),
                  answer: String(raw.answer ?? ''),
                  keywords: Array.isArray(raw.keywords)
                    ? raw.keywords.map(String)
                    : [],
                  order: typeof raw.order === 'number' ? raw.order : 1,
                  published: Boolean(raw.published),
                  policyConfigurableNote:
                    typeof raw.policyConfigurableNote === 'string'
                      ? raw.policyConfigurableNote
                      : undefined,
                  createdAt: coerceIsoTimestamp(raw.createdAt, nowIso),
                  updatedAt: coerceIsoTimestamp(raw.updatedAt, nowIso),
                };
              }),
            );

      return {categories, items};
    } catch {
      // Fall back cleanly to verified static FAQ entries if Firestore collection has not been seeded yet
      return {
        categories: getSortedFaqCategories(FAQ_CATEGORIES),
        items: getPublishedCustomerFaqs(SEED_FAQ_ITEMS),
      };
    }
  },
};

export const firestoreFaqFeedbackAdapter: FaqFeedbackAdapter = {
  isConfigured: () => isFirebaseConfigured,
  canPersistToServer: () =>
    Boolean(isFirebaseConfigured && auth.currentUser && auth.currentUser.emailVerified),
  submitFeedback: async (input: FaqFeedbackInput): Promise<FaqFeedbackRecord> => {
    const cleanFaqId = input.faqId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
    const currentUser = auth.currentUser;

    if (!isFirebaseConfigured || !currentUser || !currentUser.emailVerified) {
      return {
        id: `local-${cleanFaqId}-${Date.now().toString(36)}`,
        faqId: cleanFaqId,
        helpful: Boolean(input.helpful),
        createdAt: new Date().toISOString(),
      };
    }

    const docId = `${currentUser.uid.slice(0, 24)}_${cleanFaqId}_${Date.now().toString(36)}`;
    const path = `faqFeedback/${docId}`;

    try {
      await setDoc(doc(db, 'faqFeedback', docId), {
        id: docId,
        faqId: cleanFaqId,
        helpful: Boolean(input.helpful),
        userId: currentUser.uid,
        createdAt: serverTimestamp(),
      });

      return {
        id: docId,
        faqId: cleanFaqId,
        helpful: Boolean(input.helpful),
        userId: currentUser.uid,
        createdAt: new Date().toISOString(),
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  },
};
