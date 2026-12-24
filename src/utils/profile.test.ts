import test from 'node:test';
import assert from 'node:assert/strict';
import {
  defaultProfileAdapter,
  isValidInternationalPhone,
  normalizeInternationalPhone,
  sanitizeNameInput,
  submitProfileCreation,
  validateProfileForm,
  type ProfileBackendAdapter,
  type UserProfile,
} from './profile';

test('sanitizeNameInput trims whitespace and removes control characters', () => {
  assert.equal(sanitizeNameInput('  Aria   Vance  '), 'Aria   Vance');
  assert.equal(sanitizeNameInput('Mia\u0007\nLin'), 'MiaLin');
});

test('international mobile numbers validate across multiple regions', () => {
  assert.equal(isValidInternationalPhone('+1 (415) 555-0199'), true);
  assert.equal(isValidInternationalPhone('+44 7700 900077'), true);
  assert.equal(isValidInternationalPhone('+91 98765 43210'), true);
  assert.equal(isValidInternationalPhone('+81 90-1234-5678'), true);
  assert.equal(isValidInternationalPhone('07700900077'), true);

  // Invalid cases
  assert.equal(isValidInternationalPhone(''), false);
  assert.equal(isValidInternationalPhone('12345'), false);
  assert.equal(isValidInternationalPhone('1234567890123456'), false);
  assert.equal(isValidInternationalPhone('+1+2345678'), false);
  assert.equal(isValidInternationalPhone('abc1234567'), false);
});

test('normalizeInternationalPhone preserves leading + and digits only', () => {
  assert.equal(normalizeInternationalPhone(' +1 (415) 555-0199 '), '+14155550199');
  assert.equal(normalizeInternationalPhone('07700 900077'), '07700900077');
});

test('validateProfileForm blocks empty, invalid, and unconsented submissions', () => {
  const empty = validateProfileForm({name: '   ', mobileNumber: '', termsAccepted: false});
  assert.equal(empty.isValid, false);
  assert.ok(empty.errors.name);
  assert.ok(empty.errors.mobileNumber);
  assert.ok(empty.errors.termsAccepted);

  const badControl = validateProfileForm({
    name: 'Alex\u0000',
    mobileNumber: '+44 7700 900077',
    termsAccepted: true,
  });
  assert.equal(badControl.isValid, false);
  assert.ok(badControl.errors.name);

  const valid = validateProfileForm({
    name: '  Sarah Jenkins  ',
    mobileNumber: '+44 7700 900077',
    termsAccepted: true,
  });
  assert.equal(valid.isValid, true);
  assert.equal(valid.sanitizedName, 'Sarah Jenkins');
  assert.equal(valid.normalizedPhone, '+447700900077');
});

test('submitProfileCreation returns honest unconfigured error when backend is absent', async () => {
  const res = await submitProfileCreation(
    {
      name: 'Sarah Jenkins',
      mobileNumber: '+44 7700 900077',
      termsAccepted: true,
    },
    defaultProfileAdapter,
  );
  assert.equal(res.status, 'error');
  assert.match(res.message, /not configured/i);
  assert.equal(res.profile, undefined);
});

test('submitProfileCreation prevents duplicate profile creation when profile exists', async () => {
  let saveCalled = false;
  const existingProfile: UserProfile = {
    uid: 'user-123',
    displayName: 'Sarah Jenkins',
    phoneNumber: '+447700900077',
    termsAccepted: true,
    termsAcceptedAt: '2026-12-15T00:00:00.000Z',
    createdAt: '2026-12-15T00:00:00.000Z',
    updatedAt: '2026-12-15T00:00:00.000Z',
  };

  const mockAdapter: ProfileBackendAdapter = {
    isConfigured: () => true,
    getAuthenticatedUid: () => 'user-123',
    loadExistingProfile: async () => existingProfile,
    saveProfile: async () => {
      saveCalled = true;
      return existingProfile;
    },
  };

  const res = await submitProfileCreation(
    {
      name: 'Sarah Jenkins',
      mobileNumber: '+44 7700 900077',
      termsAccepted: true,
    },
    mockAdapter,
  );
  assert.equal(res.status, 'success');
  assert.equal(saveCalled, false);
  assert.equal(res.profile?.uid, 'user-123');
});
