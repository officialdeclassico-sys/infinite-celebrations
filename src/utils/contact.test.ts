import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CONTACT_SUBJECT_OPTIONS,
  normalizeContactAdminConfig,
  sanitizeExternalHttpUrl,
  submitContactMessage,
  validateContactForm,
  type ContactBackendAdapter,
} from './contact';

test('validateContactForm enforces required fields, email format, and international phone numbers', () => {
  const invalid = validateContactForm({
    name: ' ',
    email: 'not-an-email',
    contactNumber: '123',
    subject: '',
    message: 'Hi',
  });
  assert.equal(invalid.isValid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.contactNumber);
  assert.ok(invalid.errors.message);

  // Supports non-Indian international phone numbers
  const validUk = validateContactForm({
    name: '  Elena Vance  ',
    email: 'Elena@Example.com ',
    contactNumber: '+44 20 7946 0958',
    subject: '',
    message: 'I would like help personalizing my anniversary card.',
  });
  assert.equal(validUk.isValid, true);
  assert.equal(validUk.sanitized.name, 'Elena Vance');
  assert.equal(validUk.sanitized.email, 'elena@example.com');
  assert.equal(validUk.sanitized.contactNumber, '+442079460958');
  assert.equal(validUk.sanitized.subject, 'General Inquiry');

  const validUs = validateContactForm({
    name: 'Marcus Reed',
    email: 'marcus@example.org',
    contactNumber: '+1 (415) 555-0199',
    subject: CONTACT_SUBJECT_OPTIONS[4],
    message: 'Question about adding background music to templates.',
  });
  assert.equal(validUs.isValid, true);
  assert.equal(validUs.sanitized.contactNumber, '+14155550199');
  assert.equal(validUs.sanitized.subject, 'Templates & Personalization');
});

test('validateContactForm rejects honeypot spam submissions', () => {
  const spam = validateContactForm({
    name: 'Bot User',
    email: 'bot@example.com',
    contactNumber: '+14155550199',
    subject: 'General Inquiry',
    message: 'Automated spam message content here.',
    websiteHoneypot: 'https://spam.example.com',
  });
  assert.equal(spam.isValid, false);
  assert.equal(spam.isSpamTriggered, true);
});

test('submitContactMessage refuses fake success when backend is unconfigured and saves with backend adapter when configured', async () => {
  const input = {
    name: 'Priya Nair',
    email: 'priya@example.com',
    contactNumber: '+91 9876543210',
    subject: 'General Inquiry',
    message: 'Hello team, I need assistance with my saved birthday moment.',
  };

  const unconfigured = await submitContactMessage(input);
  assert.equal(unconfigured.status, 'error');
  assert.match(unconfigured.message, /not configured/i);

  let savedPayload: unknown = null;
  const mockConfiguredAdapter: ContactBackendAdapter = {
    isConfigured: () => true,
    getIntegrationPointDescription: () => 'Test Backend',
    fetchAdminConfig: async () => normalizeContactAdminConfig(null),
    submitMessage: async (payload) => {
      savedPayload = payload;
      return {
        id: 'contact-1',
        ...payload,
        createdAt: '2026-12-21T15:00:00.000Z',
        status: 'New',
      };
    },
  };

  const configuredResult = await submitContactMessage(input, mockConfiguredAdapter);
  assert.equal(configuredResult.status, 'success');
  assert.equal(configuredResult.submission?.status, 'New');
  assert.ok(savedPayload);
});

test('sanitizeExternalHttpUrl and normalizeContactAdminConfig reject unsafe URLs and preserve valid admin links', () => {
  assert.equal(sanitizeExternalHttpUrl('javascript:alert(1)'), null);
  assert.equal(sanitizeExternalHttpUrl(''), null);
  assert.equal(
    sanitizeExternalHttpUrl('https://instagram.com/infinitecelebrations'),
    'https://instagram.com/infinitecelebrations',
  );

  const config = normalizeContactAdminConfig({
    contactEmail: 'support@example.com',
    socialUrls: {
      instagram: 'https://instagram.com/example',
      youtube: null,
      facebook: 'ftp://invalid.example.com',
      x: 'https://x.com/example',
      linkedin: '',
    },
  });

  assert.equal(config.contactEmail, 'support@example.com');
  assert.equal(config.socialUrls.instagram, 'https://instagram.com/example');
  assert.equal(config.socialUrls.youtube, null);
  assert.equal(config.socialUrls.facebook, null);
  assert.equal(config.socialUrls.x, 'https://x.com/example');
  assert.equal(config.socialUrls.linkedin, null);
});
