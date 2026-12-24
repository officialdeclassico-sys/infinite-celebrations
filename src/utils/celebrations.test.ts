import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BOTTOM_NAV_ITEMS,
  BRAND_HEADER,
  EXPERIENCE_CARDS,
  HERO_CONTENT,
  INFO_CARDS,
  isIOSUserAgent,
  isNavTabActive,
  isStandaloneDisplay,
  MEMORIES_CONTENT,
  resolveActiveNavTab,
  selectNavTab,
  UPCOMING_EVENT,
  type NavTabId,
} from './celebrations';

test('brand header and primary copy match Infinite Celebrations specification', () => {
  assert.equal(BRAND_HEADER.companyName, 'Infinite Celebrations');
  assert.equal(BRAND_HEADER.tagline, 'Celebrate Every Moment');
  assert.equal(
    `${HERO_CONTENT.headingPrefix} ${HERO_CONTENT.headingMiddle} ${HERO_CONTENT.headingAccent}`,
    'Create a moment worth remembering.',
  );
  assert.equal(HERO_CONTENT.ctaLabel, 'Create an experience');
});

test('information cards contain the exact four items in order', () => {
  assert.deepEqual(
    INFO_CARDS.map((card) => card.label),
    ['About Us', 'Contact Us', 'FAQs', 'Reviews'],
  );
});

test('explore experiences contain the exact four items in order', () => {
  assert.deepEqual(
    EXPERIENCE_CARDS.map((card) => card.label),
    ['Birthday', 'Anniversary', 'Friendship', 'Just Because'],
  );
});

test('coming up and memories content match specification', () => {
  assert.equal(UPCOMING_EVENT.title, "Sarah’s birthday");
  assert.equal(UPCOMING_EVENT.dateLabel, '15 Jan');
  assert.equal(UPCOMING_EVENT.ctaLabel, 'Create a surprise');
  assert.equal(MEMORIES_CONTENT.heading, 'Your memories');
  assert.equal(MEMORIES_CONTENT.supportingText, "Revisit moments you’ve created.");
});

test('bottom navigation has exact four items and resolves active tab from route state', () => {
  assert.deepEqual(
    BOTTOM_NAV_ITEMS.map((item) => item.label),
    ['Home', 'Explore', 'My Moments', 'Profile'],
  );
  assert.equal(selectNavTab('home', 'explore'), 'explore');
  assert.equal(selectNavTab('explore', 'home'), 'home');
  assert.equal(selectNavTab('home', 'unknown' as NavTabId), 'home');
  assert.equal(isNavTabActive('home', 'home'), true);
  assert.equal(isNavTabActive('home', 'profile'), false);

  assert.equal(resolveActiveNavTab('home', 'explore'), 'home');
  assert.equal(resolveActiveNavTab('explore', 'home'), 'explore');
  assert.equal(resolveActiveNavTab('moments', 'home'), 'moments');
  assert.equal(resolveActiveNavTab('profile', 'home'), 'profile');
  assert.equal(resolveActiveNavTab('login', 'home'), 'profile');
  assert.equal(resolveActiveNavTab('signup', 'explore'), 'profile');
  assert.equal(resolveActiveNavTab('forgot-password', 'moments'), 'profile');
  assert.equal(resolveActiveNavTab('about', 'home'), 'home');
  assert.equal(resolveActiveNavTab('contact', 'home'), 'home');
  assert.equal(resolveActiveNavTab('faqs', 'home'), 'home');
  assert.equal(resolveActiveNavTab('faqs', 'explore'), 'explore');
  assert.equal(resolveActiveNavTab('birthday-celebrations', 'explore'), 'explore');
  assert.equal(resolveActiveNavTab('personalize', 'explore'), 'explore');
  assert.equal(resolveActiveNavTab('reviews', 'home'), 'home');
});

test('PWA environment helpers detect standalone mode and iOS user agents accurately', () => {
  assert.equal(isStandaloneDisplay(true, false), true);
  assert.equal(isStandaloneDisplay(false, true), true);
  assert.equal(isStandaloneDisplay(false, false), false);
  assert.equal(
    isIOSUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)'),
    true,
  );
  assert.equal(
    isIOSUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 8)'),
    false,
  );
});
