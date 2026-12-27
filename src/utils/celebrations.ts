export type NavTabId = 'home' | 'explore' | 'moments' | 'profile';

export type InfoCardId = 'about' | 'contact' | 'faqs' | 'reviews';

export type ExperienceCardId = 'birthday' | 'anniversary' | 'friendship' | 'just-because';

export interface InfoCardItem {
  id: InfoCardId;
  label: string;
  ariaLabel: string;
}

export interface ExperienceCardItem {
  id: ExperienceCardId;
  label: string;
  ariaLabel: string;
}

export interface NavItem {
  id: NavTabId;
  label: string;
}

export interface UpcomingEvent {
  title: string;
  dateLabel: string;
  ctaLabel: string;
}

export const BRAND_HEADER = {
  companyName: 'Infinite Celebrations',
  tagline: 'Celebrate Every Moment',
} as const;

export const HERO_CONTENT = {
  headingPrefix: 'Create a moment',
  headingMiddle: 'worth',
  headingAccent: 'remembering.',
  ctaLabel: 'Create an experience',
} as const;

export const INFO_CARDS: readonly InfoCardItem[] = [
  {id: 'about', label: 'About Us', ariaLabel: 'About Us'},
  {id: 'contact', label: 'Contact Us', ariaLabel: 'Contact Us'},
  {id: 'faqs', label: 'FAQs', ariaLabel: 'FAQs'},
  {id: 'reviews', label: 'Reviews', ariaLabel: 'Reviews'},
] as const;

export const EXPERIENCE_CARDS: readonly ExperienceCardItem[] = [
  {id: 'birthday', label: 'Birthday', ariaLabel: 'Explore Birthday experiences'},
  {id: 'anniversary', label: 'Anniversary', ariaLabel: 'Explore Anniversary experiences'},
  {id: 'friendship', label: 'Friendship', ariaLabel: 'Explore Friendship experiences'},
  {id: 'just-because', label: 'Just Because', ariaLabel: 'Explore Just Because experiences'},
] as const;

export const UPCOMING_EVENT: UpcomingEvent = {
  title: "Sarah’s birthday",
  dateLabel: '15 Jan',
  ctaLabel: 'Create a surprise',
};

export const MEMORIES_CONTENT = {
  heading: 'Your memories',
  supportingText: "Revisit moments you’ve created.",
} as const;

export const BOTTOM_NAV_ITEMS: readonly NavItem[] = [
  {id: 'home', label: 'Home'},
  {id: 'explore', label: 'Explore'},
  {id: 'moments', label: 'My Moments'},
  {id: 'profile', label: 'Profile'},
] as const;

export function selectNavTab(current: NavTabId, next: NavTabId): NavTabId {
  if (!BOTTOM_NAV_ITEMS.some((item) => item.id === next)) {
    return current;
  }
  return next;
}

export type AppRouteScreen =
  | 'home'
  | 'explore'
  | 'moments'
  | 'profile'
  | 'login'
  | 'signup'
  | 'forgot-password'
  | 'reviews'
  | 'birthday-celebrations'
  | 'personalize'
  | 'add-reminder'
  | 'about'
  | 'contact'
  | 'faqs'
  | 'public-celebration';

export function resolveActiveNavTab(
  screen: AppRouteScreen,
  parentTab: NavTabId = 'home',
): NavTabId {
  switch (screen) {
    case 'home':
    case 'explore':
    case 'moments':
    case 'profile':
      return screen;
    case 'login':
    case 'signup':
    case 'forgot-password':
      return 'profile';
    case 'add-reminder':
      return 'home';
    case 'about':
    case 'reviews':
    case 'contact':
    case 'faqs':
    case 'birthday-celebrations':
    case 'personalize':
    case 'public-celebration':
      return BOTTOM_NAV_ITEMS.some((item) => item.id === parentTab) ? parentTab : 'home';
  }
}

export function isNavTabActive(activeTab: NavTabId, itemId: NavTabId): boolean {
  return activeTab === itemId;
}

export function isStandaloneDisplay(
  matchMediaStandalone: boolean,
  navigatorStandalone?: boolean,
): boolean {
  return matchMediaStandalone || navigatorStandalone === true;
}

export function isIOSUserAgent(userAgent: string): boolean {
  return /iphone|ipad|ipod/i.test(userAgent);
}
