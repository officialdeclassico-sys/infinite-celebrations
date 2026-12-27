import React, {useCallback, useEffect, useRef, useState} from 'react';
import {ArrowRight} from 'lucide-react';
import {BottomNav} from './components/BottomNav';
import {
  AboutUsIcon,
  AnniversaryHeartsIllustration,
  BirthdayCakeIllustration,
  ContactUsIcon,
  FaqsIcon,
  FriendshipPolaroidsIllustration,
  HeroGiftIllustration,
  JustBecauseEnvelopeIllustration,
  MemoriesPolaroidsIllustration,
  ReviewsIcon,
} from './components/CelebrationIllustrations';
import {AboutUsPage} from './components/AboutUsPage';
import {AddReminderPage} from './components/AddReminderPage';
import {AuthenticatedProfilePage} from './components/AuthenticatedProfilePage';
import {BirthdayCelebrationsPage} from './components/BirthdayCelebrationsPage';
import {ComingUpSection} from './components/ComingUpSection';
import {ContactUsPage} from './components/ContactUsPage';
import {ExplorePage} from './components/ExplorePage';
import {FaqsPage} from './components/FaqsPage';
import {ForgotPasswordPage} from './components/ForgotPasswordPage';
import {LoginPage} from './components/LoginPage';
import {MyMomentsPage} from './components/MyMomentsPage';
import {NeumorphicPressable} from './components/NeumorphicPressable';
import {OfflineIndicator} from './components/OfflineIndicator';
import {PageHeader} from './components/PageHeader';
import {PWAInstallButton} from './components/PWAInstallButton';
import {PublishedCelebrationPage} from './components/PublishedCelebrationPage';
import {ReviewsPage} from './components/ReviewsPage';
import {SignUpPage} from './components/SignUpPage';
import {TemplatePersonalizationPage} from './components/TemplatePersonalizationPage';
import {useAuth} from './context/AuthContext';
import {firestoreReminderAdapter} from './lib/reminderRepository';
import {resolveSafeReturnRoute} from './utils/auth';
import {
  BRAND_HEADER,
  EXPERIENCE_CARDS,
  HERO_CONTENT,
  INFO_CARDS,
  MEMORIES_CONTENT,
  resolveActiveNavTab,
  type AppRouteScreen,
  type ExperienceCardId,
  type InfoCardId,
  type NavTabId,
} from './utils/celebrations';
import type {ExploreCardId, ExploreCategoryFilterId} from './utils/explore';
import {
  clearReminderNotificationTimers,
  syncReminderNotificationTimers,
} from './utils/reminderNotifications';
import {
  loadUpcomingReminders,
  mergeUpcomingReminders,
  readStoredCustomerReminders,
  resolveUpcomingReminders,
  seedDemoRemindersOnce,
  type ReminderDestination,
  type ResolvedUpcomingReminder,
  type UpcomingReminder,
} from './utils/reminders';

type AppScreen = AppRouteScreen;

function renderInfoIcon(id: InfoCardId) {
  switch (id) {
    case 'about':
      return <AboutUsIcon className="h-9 w-9 sm:h-11 sm:w-11" />;
    case 'contact':
      return <ContactUsIcon className="h-9 w-9 sm:h-11 sm:w-11" />;
    case 'faqs':
      return <FaqsIcon className="h-9 w-9 sm:h-11 sm:w-11" />;
    case 'reviews':
      return <ReviewsIcon className="h-9 w-9 sm:h-11 sm:w-11" />;
  }
}

function renderExperienceIllustration(id: ExperienceCardId) {
  switch (id) {
    case 'birthday':
      return <BirthdayCakeIllustration className="h-14 w-16 sm:h-[72px] sm:w-20" />;
    case 'anniversary':
      return <AnniversaryHeartsIllustration className="h-14 w-16 sm:h-[72px] sm:w-20" />;
    case 'friendship':
      return <FriendshipPolaroidsIllustration className="h-14 w-16 sm:h-[72px] sm:w-20" />;
    case 'just-because':
      return <JustBecauseEnvelopeIllustration className="h-14 w-16 sm:h-[72px] sm:w-20" />;
  }
}

export default function App() {
  const {authReady, user} = useAuth();
  const [activeScreen, setActiveScreen] = useState<AppScreen>('home');
  const [parentTab, setParentTab] = useState<NavTabId>('home');
  const [selectedAction, setSelectedAction] = useState<string | null>(null);
  const [exploreCategory, setExploreCategory] = useState<ExploreCategoryFilterId>('all');
  const [selectedExploreCard, setSelectedExploreCard] = useState<ExploreCardId | null>(null);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null);
  const [selectedPublicSlug, setSelectedPublicSlug] = useState<string | null>(null);
  const [selectedOccasion, setSelectedOccasion] = useState<ReminderDestination | null>(null);
  const [upcomingReminders, setUpcomingReminders] = useState<ResolvedUpcomingReminder[]>(() => {
    seedDemoRemindersOnce();
    return resolveUpcomingReminders(readStoredCustomerReminders(null));
  });
  const previousScreenRef = useRef<'home' | 'explore' | 'faqs'>('home');
  const faqOriginRef = useRef<'home' | 'explore'>('home');
  const intendedReturnRouteRef = useRef<AppScreen>('profile');

  const activeTab = resolveActiveNavTab(activeScreen, parentTab);

  useEffect(() => {
    let active = true;
    const refreshReminders = () => {
      void loadUpcomingReminders(user?.uid ?? null, firestoreReminderAdapter)
        .then((list) => {
          if (active) {
            setUpcomingReminders(list);
          }
        })
        .catch(() => {
          if (active) {
            seedDemoRemindersOnce();
            setUpcomingReminders(
              resolveUpcomingReminders(readStoredCustomerReminders(user?.uid ?? null)),
            );
          }
        });
    };

    refreshReminders();
    window.addEventListener('storage', refreshReminders);
    return () => {
      active = false;
      window.removeEventListener('storage', refreshReminders);
    };
  }, [user?.uid, activeScreen]);

  useEffect(() => {
    syncReminderNotificationTimers(upcomingReminders);
    return () => {
      clearReminderNotificationTimers();
    };
  }, [upcomingReminders]);

  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash;
      if (hash === '#profile') {
        intendedReturnRouteRef.current = 'profile';
        setActiveScreen('profile');
        setParentTab('profile');
      } else if (hash === '#login') {
        setActiveScreen('login');
        setParentTab('profile');
      } else if (hash === '#signup') {
        setActiveScreen('signup');
        setParentTab('profile');
      } else if (hash === '#forgot-password') {
        setActiveScreen('forgot-password');
        setParentTab('profile');
      } else if (hash === '#explore') {
        previousScreenRef.current = 'explore';
        setActiveScreen('explore');
        setParentTab('explore');
      } else if (hash === '#moments') {
        setActiveScreen('moments');
        setParentTab('moments');
      } else if (hash === '#about') {
        setActiveScreen('about');
      } else if (hash === '#reviews') {
        setActiveScreen('reviews');
      } else if (hash === '#contact') {
        setActiveScreen('contact');
      } else if (hash === '#faqs') {
        setActiveScreen('faqs');
      } else if (hash === '#birthday-celebrations') {
        setActiveScreen('birthday-celebrations');
      } else if (hash === '#add-reminder') {
        setActiveScreen('add-reminder');
        setParentTab('home');
      } else if (hash.startsWith('#c/') || hash.startsWith('#celebration/')) {
        const prefix = hash.startsWith('#c/') ? '#c/' : '#celebration/';
        const encodedSlug = hash.slice(prefix.length);
        try {
          setSelectedPublicSlug(decodeURIComponent(encodedSlug));
        } catch {
          setSelectedPublicSlug(encodedSlug);
        }
        setActiveScreen('public-celebration');
      } else if (hash.startsWith('#personalize')) {
        const encodedId = hash.startsWith('#personalize/')
          ? hash.slice('#personalize/'.length)
          : '';
        if (encodedId) {
          try {
            setSelectedTemplateId(decodeURIComponent(encodedId));
          } catch {
            setSelectedTemplateId(encodedId);
          }
        }
        setActiveScreen('personalize');
      } else {
        previousScreenRef.current = 'home';
        setActiveScreen('home');
        setParentTab('home');
      }
    };

    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    window.addEventListener('popstate', syncFromHash);
    return () => {
      window.removeEventListener('hashchange', syncFromHash);
      window.removeEventListener('popstate', syncFromHash);
    };
  }, []);

  const navigateToScreen = useCallback((screen: AppScreen, subId?: string) => {
    if (screen === 'home' || screen === 'explore') {
      previousScreenRef.current = screen;
    }
    if (
      screen === 'home' ||
      screen === 'explore' ||
      screen === 'moments' ||
      screen === 'profile'
    ) {
      setParentTab(screen);
    }

    setActiveScreen(screen);

    const targetHash =
      screen === 'home'
        ? ''
        : subId
          ? `#${screen}/${encodeURIComponent(subId)}`
          : `#${screen}`;
    if (window.location.hash !== targetHash) {
      const nextUrl = targetHash
        ? targetHash
        : window.location.pathname + window.location.search;
      window.history.pushState(null, '', nextUrl);
    }
    window.scrollTo({top: 0, behavior: 'auto'});
  }, []);

  const handleSelectTab = useCallback(
    (nextTab: NavTabId) => {
      if (nextTab === 'profile') {
        intendedReturnRouteRef.current = 'profile';
      }
      navigateToScreen(nextTab);
    },
    [navigateToScreen],
  );

  const handleBackFromExplore = useCallback(() => {
    navigateToScreen('home');
  }, [navigateToScreen]);

  const handleBackFromProfile = useCallback(() => {
    navigateToScreen(previousScreenRef.current);
  }, [navigateToScreen]);

  const handleAuthSuccess = useCallback(() => {
    const target = resolveSafeReturnRoute(intendedReturnRouteRef.current, 'profile');
    navigateToScreen(target);
  }, [navigateToScreen]);

  const handleBackFromReviews = useCallback(() => {
    navigateToScreen(previousScreenRef.current);
  }, [navigateToScreen]);

  const handleBackFromAbout = useCallback(() => {
    navigateToScreen(previousScreenRef.current);
  }, [navigateToScreen]);

  const handleBackFromContact = useCallback(() => {
    navigateToScreen(previousScreenRef.current);
  }, [navigateToScreen]);

  const handleBackFromFaqs = useCallback(() => {
    navigateToScreen(faqOriginRef.current);
  }, [navigateToScreen]);

  const handleContactSupportFromFaqs = useCallback(() => {
    previousScreenRef.current = 'faqs';
    navigateToScreen('contact');
  }, [navigateToScreen]);

  const handleBackFromMoments = useCallback(() => {
    navigateToScreen(previousScreenRef.current);
  }, [navigateToScreen]);

  const handleBackFromBirthday = useCallback(() => {
    navigateToScreen(previousScreenRef.current);
  }, [navigateToScreen]);

  const handleBackFromPersonalize = useCallback(() => {
    navigateToScreen('birthday-celebrations');
  }, [navigateToScreen]);

  const handleUseBirthdayTemplate = useCallback(
    (templateId: string) => {
      setSelectedTemplateId(templateId);
      navigateToScreen('personalize', templateId);
    },
    [navigateToScreen],
  );

  const handlePublishedToMoments = useCallback(() => {
    navigateToScreen('moments');
  }, [navigateToScreen]);

  const handleCreateMoment = useCallback(() => {
    navigateToScreen('explore');
  }, [navigateToScreen]);

  const handleOpenAddReminder = useCallback(() => {
    previousScreenRef.current = 'home';
    setParentTab('home');
    navigateToScreen('add-reminder');
  }, [navigateToScreen]);

  const handleBackFromAddReminder = useCallback(() => {
    navigateToScreen('home');
  }, [navigateToScreen]);

  const handleReminderSaved = useCallback(
    (savedReminder: UpcomingReminder) => {
      setUpcomingReminders((prev) =>
        resolveUpcomingReminders(mergeUpcomingReminders(prev, [savedReminder])),
      );
      void loadUpcomingReminders(user?.uid ?? null, firestoreReminderAdapter)
        .then((list) => {
          setUpcomingReminders(
            list.length > 0
              ? list
              : resolveUpcomingReminders([savedReminder]),
          );
        })
        .catch(() => undefined);
      navigateToScreen('home');
    },
    [navigateToScreen, user?.uid],
  );

  const handleCreateSurpriseFromReminder = useCallback(
    (reminder: ResolvedUpcomingReminder) => {
      const dest = reminder.destination;
      setSelectedOccasion(dest);
      setSelectedAction(`reminder-${reminder.id}`);

      if (dest.route === 'birthday-celebrations') {
        previousScreenRef.current = 'home';
        setParentTab('home');
        setExploreCategory('birthday-celebrations');
        setSelectedExploreCard('birthday-celebrations');
        navigateToScreen('birthday-celebrations');
        return;
      }

      previousScreenRef.current = 'home';
      setParentTab('explore');
      setExploreCategory(dest.categoryId);
      setSelectedExploreCard(dest.categoryId);
      navigateToScreen('explore');
    },
    [navigateToScreen],
  );

  const handleSelectExploreCard = useCallback(
    (cardId: ExploreCardId) => {
      setSelectedExploreCard(cardId);
      if (cardId === 'birthday-celebrations') {
        previousScreenRef.current = 'explore';
        setParentTab('explore');
        navigateToScreen('birthday-celebrations');
      }
    },
    [navigateToScreen],
  );

  const handleInteraction = useCallback(
    (actionKey: string) => {
      if (actionKey === 'info-about') {
        previousScreenRef.current = 'home';
        setParentTab('home');
        navigateToScreen('about');
        return;
      }
      if (actionKey === 'info-reviews') {
        previousScreenRef.current = 'home';
        setParentTab('home');
        navigateToScreen('reviews');
        return;
      }
      if (actionKey === 'info-contact') {
        previousScreenRef.current = 'home';
        setParentTab('home');
        navigateToScreen('contact');
        return;
      }
      if (actionKey === 'info-faqs') {
        faqOriginRef.current = 'home';
        previousScreenRef.current = 'home';
        setParentTab('home');
        navigateToScreen('faqs');
        return;
      }
      if (actionKey === 'experience-birthday') {
        previousScreenRef.current = 'home';
        setParentTab('home');
        navigateToScreen('birthday-celebrations');
        return;
      }
      setSelectedAction(actionKey);
    },
    [navigateToScreen],
  );

  if (activeScreen === 'forgot-password') {
    return (
      <>
        <ForgotPasswordPage onBackToLogin={() => navigateToScreen('login')} />
        <OfflineIndicator />
        <BottomNav activeTab={activeTab} onSelectTab={handleSelectTab} />
      </>
    );
  }

  if (activeScreen === 'signup') {
    return (
      <>
        <SignUpPage
          onBack={() => navigateToScreen('login')}
          onSuccess={handleAuthSuccess}
          onNavigateLogin={() => navigateToScreen('login')}
        />
        <OfflineIndicator />
        <BottomNav activeTab={activeTab} onSelectTab={handleSelectTab} />
      </>
    );
  }

  if (activeScreen === 'login') {
    return (
      <>
        <LoginPage
          onBack={handleBackFromProfile}
          onSuccess={handleAuthSuccess}
          onNavigateSignUp={() => navigateToScreen('signup')}
          onNavigateForgotPassword={() => navigateToScreen('forgot-password')}
        />
        <OfflineIndicator />
        <BottomNav activeTab={activeTab} onSelectTab={handleSelectTab} />
      </>
    );
  }

  if (activeScreen === 'profile') {
    if (!authReady) {
      return (
        <>
          <div className="auth-page-bg flex min-h-[100dvh] w-full items-center justify-center pb-[calc(90px+env(safe-area-inset-bottom))]">
            <p className="text-[14.5px] font-semibold text-[#4C6282]">
              Checking your account...
            </p>
          </div>
          <OfflineIndicator />
          <BottomNav activeTab={activeTab} onSelectTab={handleSelectTab} />
        </>
      );
    }

    if (!user) {
      return (
        <>
          <LoginPage
            onBack={handleBackFromProfile}
            onSuccess={handleAuthSuccess}
            onNavigateSignUp={() => navigateToScreen('signup')}
            onNavigateForgotPassword={() => navigateToScreen('forgot-password')}
          />
          <OfflineIndicator />
          <BottomNav activeTab={activeTab} onSelectTab={handleSelectTab} />
        </>
      );
    }

    return (
      <>
        <AuthenticatedProfilePage
          onBack={handleBackFromProfile}
          onEditProfile={() => undefined}
          onOpenMoments={() => navigateToScreen('moments')}
          onOpenExplore={() => navigateToScreen('explore')}
          onLoggedOut={() => navigateToScreen('login')}
        />
        <OfflineIndicator />
        <BottomNav activeTab={activeTab} onSelectTab={handleSelectTab} />
      </>
    );
  }

  if (activeScreen === 'reviews') {
    return (
      <>
        <ReviewsPage onBack={handleBackFromReviews} />
        <OfflineIndicator />
      </>
    );
  }

  if (activeScreen === 'about') {
    return (
      <>
        <AboutUsPage
          onBack={handleBackFromAbout}
          onExplore={() => navigateToScreen('explore')}
        />
        <OfflineIndicator />
        <BottomNav activeTab={activeTab} onSelectTab={handleSelectTab} />
      </>
    );
  }

  if (activeScreen === 'contact') {
    return (
      <>
        <ContactUsPage onBack={handleBackFromContact} />
        <OfflineIndicator />
        <BottomNav activeTab={activeTab} onSelectTab={handleSelectTab} />
      </>
    );
  }

  if (activeScreen === 'faqs') {
    return (
      <>
        <FaqsPage
          onBack={handleBackFromFaqs}
          onContactSupport={handleContactSupportFromFaqs}
        />
        <OfflineIndicator />
        <BottomNav activeTab={activeTab} onSelectTab={handleSelectTab} />
      </>
    );
  }

  if (activeScreen === 'birthday-celebrations') {
    return (
      <>
        <BirthdayCelebrationsPage
          onBack={handleBackFromBirthday}
          onUseTemplate={handleUseBirthdayTemplate}
        />
        <OfflineIndicator />
        <BottomNav activeTab={activeTab} onSelectTab={handleSelectTab} />
      </>
    );
  }

  if (activeScreen === 'personalize') {
    return (
      <>
        <TemplatePersonalizationPage
          templateId={selectedTemplateId}
          onBack={handleBackFromPersonalize}
          onPublishedToMoments={handlePublishedToMoments}
        />
        <OfflineIndicator />
      </>
    );
  }

  if (activeScreen === 'public-celebration' && selectedPublicSlug) {
    return (
      <>
        <PublishedCelebrationPage
          slug={selectedPublicSlug}
          onGoHome={() => navigateToScreen('home')}
        />
        <OfflineIndicator />
      </>
    );
  }

  if (activeScreen === 'moments') {
    return (
      <>
        <MyMomentsPage
          onBack={handleBackFromMoments}
          onCreateMoment={handleCreateMoment}
        />
        <OfflineIndicator />
        <BottomNav activeTab={activeTab} onSelectTab={handleSelectTab} />
      </>
    );
  }

  if (activeScreen === 'add-reminder') {
    return (
      <>
        <AddReminderPage
          onBack={handleBackFromAddReminder}
          onReminderSaved={handleReminderSaved}
          userId={user?.uid ?? null}
          backendAdapter={firestoreReminderAdapter}
        />
        <OfflineIndicator />
        <BottomNav activeTab={activeTab} onSelectTab={handleSelectTab} />
      </>
    );
  }

  if (activeScreen === 'explore') {
    return (
      <>
        <ExplorePage
          onBack={handleBackFromExplore}
          activeCategory={exploreCategory}
          onSelectCategory={setExploreCategory}
          selectedCardId={selectedExploreCard}
          onSelectCard={handleSelectExploreCard}
        />
        <OfflineIndicator />
        <BottomNav activeTab={activeTab} onSelectTab={handleSelectTab} />
      </>
    );
  }

  return (
    <div
      data-active-tab={activeTab}
      data-last-action={selectedAction ?? ''}
      data-selected-occasion={selectedOccasion?.occasion ?? ''}
      className="min-h-[100dvh] w-full pb-[calc(90px+env(safe-area-inset-bottom))]"
    >
      <div className="mx-auto w-full max-w-5xl px-4 pt-5 sm:px-8 sm:pt-7">
        {/* A. Brand Header — Uses global PageHeader tokens without back button */}
        <PageHeader
          title={BRAND_HEADER.companyName}
          subtitle={BRAND_HEADER.tagline}
          action={<PWAInstallButton />}
          className="items-center"
        />

        <main className="space-y-5 sm:space-y-7">
          {/* B. Hero Banner */}
          <section aria-label="Create a celebration experience">
            <div className="neu-surface relative overflow-hidden rounded-[26px] px-4 py-5 sm:rounded-[30px] sm:px-9 sm:py-8">
              <div className="grid grid-cols-[minmax(0,1.35fr)_minmax(0,0.85fr)] items-center gap-1 sm:gap-6">
                <div className="relative z-10 flex flex-col items-start">
                  <h2 className="type-hero-heading text-[#102342]">
                    <span className="block whitespace-nowrap">{HERO_CONTENT.headingPrefix} </span>
                    <span className="block">{HERO_CONTENT.headingMiddle} </span>
                    <span className="block text-[#128DF0]">{HERO_CONTENT.headingAccent}</span>
                  </h2>

                  <NeumorphicPressable
                    onActivate={() => handleInteraction('create-experience')}
                    className="neu-cta-primary type-btn-primary mt-4 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-4.5 py-2.5 text-white sm:mt-7 sm:min-h-[48px] sm:px-7 sm:py-3"
                  >
                    <span className="whitespace-nowrap">{HERO_CONTENT.ctaLabel}</span>
                    <ArrowRight className="h-4 w-4 shrink-0 sm:h-[18px] sm:w-[18px]" aria-hidden="true" />
                  </NeumorphicPressable>
                </div>

                <div className="flex items-end justify-end self-end">
                  <HeroGiftIllustration className="h-[132px] w-[148px] sm:h-[214px] sm:w-[244px] md:h-[232px] md:w-[264px]" />
                </div>
              </div>
            </div>
          </section>

          {/* C. Four Information Cards — Independent cards in one horizontal row */}
          <section aria-label="Information">
            <div className="grid grid-cols-4 gap-2 sm:gap-4 md:gap-5">
              {INFO_CARDS.map((card) => (
                <NeumorphicPressable
                  key={card.id}
                  onActivate={() => handleInteraction(`info-${card.id}`)}
                  aria-label={card.ariaLabel}
                  aria-pressed={selectedAction === `info-${card.id}`}
                  className="neu-card-compact neu-interactive flex min-h-[80px] flex-col items-center justify-center gap-1.5 rounded-[18px] px-1 py-2.5 text-center sm:min-h-[104px] sm:gap-2.5 sm:rounded-[22px] sm:px-3 sm:py-4"
                >
                  {renderInfoIcon(card.id)}
                  <span className="type-card-title whitespace-nowrap text-[#102342]">
                    {card.label}
                  </span>
                </NeumorphicPressable>
              ))}
            </div>
          </section>

          {/* D. Explore Experiences — Heading + four independent cards */}
          <section aria-labelledby="explore-experiences-heading">
            <h2
              id="explore-experiences-heading"
              className="type-section-heading mb-3 text-[#102342] sm:mb-4"
            >
              Explore experiences
            </h2>
            <div className="grid grid-cols-4 gap-2 sm:gap-4 md:gap-5">
              {EXPERIENCE_CARDS.map((card) => (
                <NeumorphicPressable
                  key={card.id}
                  onActivate={() => handleInteraction(`experience-${card.id}`)}
                  aria-label={card.ariaLabel}
                  aria-pressed={selectedAction === `experience-${card.id}`}
                  className="neu-card-compact neu-interactive flex min-h-[100px] flex-col items-center justify-between rounded-[18px] px-1 py-2.5 text-center sm:min-h-[136px] sm:rounded-[22px] sm:px-3 sm:py-4"
                >
                  <div className="flex flex-1 items-center justify-center">
                    {renderExperienceIllustration(card.id)}
                  </div>
                  <span className="type-card-title mt-1 whitespace-nowrap text-[#102342]">
                    {card.label}
                  </span>
                </NeumorphicPressable>
              ))}
            </div>
          </section>

          {/* E. Coming Up */}
          <ComingUpSection
            reminders={upcomingReminders}
            onCreateSurprise={handleCreateSurpriseFromReminder}
            onAddReminder={handleOpenAddReminder}
          />

          {/* F. Your Memories */}
          <section aria-labelledby="your-memories-heading">
            <NeumorphicPressable
              onActivate={() => handleInteraction('your-memories')}
              aria-label="Your memories — Revisit moments you've created"
              className="neu-surface neu-interactive block w-full rounded-[24px] px-4 py-4.5 text-left sm:rounded-[28px] sm:px-7 sm:py-5"
            >
              <div className="flex items-center gap-4 sm:gap-7">
                <MemoriesPolaroidsIllustration className="h-[106px] w-[140px] shrink-0 sm:h-[132px] sm:w-[176px]" />
                <div className="min-w-0 flex-1">
                  <h2
                    id="your-memories-heading"
                    className="type-section-heading text-[#102342]"
                  >
                    {MEMORIES_CONTENT.heading}
                  </h2>
                  <p className="type-card-description mt-1 text-[#4C6282]">
                    {MEMORIES_CONTENT.supportingText}
                  </p>
                </div>
              </div>
            </NeumorphicPressable>
          </section>
        </main>
      </div>

      {/* Offline state banner */}
      <OfflineIndicator />

      {/* G. Fixed Full-Width Bottom Navigation */}
      <BottomNav activeTab={activeTab} onSelectTab={handleSelectTab} />
    </div>
  );
}
