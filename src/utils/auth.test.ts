import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isValidEmailFormat,
  mapFirebaseAuthError,
  normalizeEmailInput,
  normalizeProviderIds,
  resolveSafeReturnRoute,
  sanitizePhotoUrl,
  validateForgotPasswordEmail,
  validateLoginForm,
  validateSignUpForm,
} from './auth';

test('normalizeEmailInput trims, lowercases, and strips control characters', () => {
  assert.equal(normalizeEmailInput('  User\u0000@Example.COM \n'), 'user@example.com');
});

test('isValidEmailFormat validates standard and Apple private relay emails', () => {
  assert.equal(isValidEmailFormat('hello@infinitecelebrations.com'), true);
  assert.equal(isValidEmailFormat('abc123@privaterelay.appleid.com'), true);
  assert.equal(isValidEmailFormat('not-an-email'), false);
  assert.equal(isValidEmailFormat('missing@domain'), false);
  assert.equal(isValidEmailFormat('   '), false);
});

test('validateLoginForm catches empty fields and invalid email', () => {
  const emptyResult = validateLoginForm({
    email: '',
    password: '',
    rememberMe: true,
  });
  assert.equal(emptyResult.isValid, false);
  assert.ok(emptyResult.errors.email);
  assert.ok(emptyResult.errors.password);

  const badEmail = validateLoginForm({
    email: 'invalid@',
    password: 'secretpassword',
    rememberMe: false,
  });
  assert.equal(badEmail.isValid, false);
  assert.ok(badEmail.errors.email);
  assert.equal(badEmail.errors.password, undefined);

  const valid = validateLoginForm({
    email: '  Sarah@Example.com ',
    password: 'secretpassword',
    rememberMe: true,
  });
  assert.equal(valid.isValid, true);
  assert.equal(valid.normalizedEmail, 'sarah@example.com');
});

test('validateForgotPasswordEmail rejects blank/invalid and accepts trimmed email', () => {
  assert.equal(validateForgotPasswordEmail('').isValid, false);
  assert.equal(validateForgotPasswordEmail('bad').isValid, false);
  const ok = validateForgotPasswordEmail('  test@domain.com ');
  assert.equal(ok.isValid, true);
  assert.equal(ok.normalizedEmail, 'test@domain.com');
});

test('validateSignUpForm enforces matching passwords, min length, name, and consent', () => {
  const invalid = validateSignUpForm({
    fullName: 'A',
    email: 'bad',
    password: 'short',
    confirmPassword: 'different',
    termsAccepted: false,
  });
  assert.equal(invalid.isValid, false);
  assert.ok(invalid.errors.fullName);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.password);
  assert.ok(invalid.errors.confirmPassword);
  assert.ok(invalid.errors.termsAccepted);

  const valid = validateSignUpForm({
    fullName: '  Priya Sharma  ',
    email: 'PRIYA@example.com',
    password: 'StrongPassword123',
    confirmPassword: 'StrongPassword123',
    termsAccepted: true,
  });
  assert.equal(valid.isValid, true);
  assert.equal(valid.sanitizedName, 'Priya Sharma');
  assert.equal(valid.normalizedEmail, 'priya@example.com');
});

test('resolveSafeReturnRoute blocks external URLs and auth loop routes', () => {
  assert.equal(resolveSafeReturnRoute('profile'), 'profile');
  assert.equal(resolveSafeReturnRoute('moments'), 'moments');
  assert.equal(resolveSafeReturnRoute('https://evil.example'), 'profile');
  assert.equal(resolveSafeReturnRoute('login'), 'profile');
  assert.equal(resolveSafeReturnRoute(null, 'home'), 'home');
});

test('sanitizePhotoUrl permits only HTTPS URLs or empty string', () => {
  assert.equal(
    sanitizePhotoUrl('https://lh3.googleusercontent.com/photo.jpg'),
    'https://lh3.googleusercontent.com/photo.jpg',
  );
  assert.equal(sanitizePhotoUrl('javascript:alert(1)'), '');
  assert.equal(sanitizePhotoUrl('http://insecure.example/a.png'), '');
  assert.equal(sanitizePhotoUrl(''), '');
});

test('normalizeProviderIds filters unknown providers and deduplicates', () => {
  assert.deepEqual(
    normalizeProviderIds(['google.com', 'google.com', 'unknown.provider', 'password']),
    ['google.com', 'password'],
  );
  assert.deepEqual(normalizeProviderIds([]), ['password']);
});

test('mapFirebaseAuthError handles credentials, cancellation, account linking, and unconfigured providers', () => {
  const wrong = mapFirebaseAuthError({code: 'auth/invalid-credential'});
  assert.match(wrong.message, /incorrect email or password/i);

  const cancelled = mapFirebaseAuthError({code: 'auth/popup-closed-by-user'});
  assert.equal(cancelled.isCancellation, true);

  const link = mapFirebaseAuthError({code: 'auth/account-exists-with-different-credential'});
  assert.equal(link.needsAccountLink, true);

  const notEnabled = mapFirebaseAuthError({code: 'auth/operation-not-allowed'});
  assert.equal(notEnabled.isNotConfigured, true);

  const net = mapFirebaseAuthError({code: 'auth/network-request-failed'});
  assert.match(net.message, /network/i);
});
