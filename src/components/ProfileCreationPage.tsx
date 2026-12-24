import React, {useCallback, useEffect, useRef, useState} from 'react';
import {AlertCircle, Check, Loader2, Phone, User} from 'lucide-react';
import {
  defaultProfileAdapter,
  sanitizeNameInput,
  stripControlCharacters,
  submitProfileCreation,
  validateProfileForm,
  type ProfileBackendAdapter,
  type ProfileValidationErrors,
  type UserProfile,
} from '../utils/profile';
import {ProfileGiftIllustration} from './CelebrationIllustrations';
import {NeumorphicPressable} from './NeumorphicPressable';
import {PageHeader} from './PageHeader';

interface ProfileCreationPageProps {
  onBack: () => void;
  onProfileCreated?: (profile: UserProfile) => void;
  backendAdapter?: ProfileBackendAdapter;
}

export const ProfileCreationPage: React.FC<ProfileCreationPageProps> = ({
  onBack,
  onProfileCreated,
  backendAdapter = defaultProfileAdapter,
}) => {
  const [name, setName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);

  const [errors, setErrors] = useState<ProfileValidationErrors>({});
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [legalNotice, setLegalNotice] = useState<'terms' | 'privacy' | null>(null);
  const [submissionStatus, setSubmissionStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const submittingRef = useRef(false);

  // Load existing authenticated profile if backend and auth session are configured
  useEffect(() => {
    let active = true;
    const uid = backendAdapter.isConfigured()
      ? backendAdapter.getAuthenticatedUid()
      : null;

    if (!uid) {
      return () => {
        active = false;
      };
    }

    void backendAdapter
      .loadExistingProfile(uid)
      .then((existing) => {
        if (!active || !existing) return;
        setName(existing.displayName);
        setMobileNumber(existing.phoneNumber);
        setTermsAccepted(existing.termsAccepted);
        setSubmissionStatus({
          type: 'success',
          message: 'Your existing profile has been loaded.',
        });
      })
      .catch(() => {
        // Keep form interactive if lookup fails
      });

    return () => {
      active = false;
    };
  }, [backendAdapter]);

  const handleNameChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const cleaned = stripControlCharacters(e.target.value);
      setName(cleaned);
      setSubmissionStatus(null);
      if (hasAttemptedSubmit) {
        const next = validateProfileForm({
          name: cleaned,
          mobileNumber,
          termsAccepted,
        });
        setErrors((prev) => ({...prev, name: next.errors.name}));
      }
    },
    [hasAttemptedSubmit, mobileNumber, termsAccepted],
  );

  const handleNameBlur = useCallback(() => {
    const trimmed = sanitizeNameInput(name);
    if (trimmed !== name) {
      setName(trimmed);
    }
    if (hasAttemptedSubmit || trimmed.length > 0) {
      const next = validateProfileForm({
        name: trimmed,
        mobileNumber,
        termsAccepted,
      });
      setErrors((prev) => ({...prev, name: next.errors.name}));
    }
  }, [hasAttemptedSubmit, mobileNumber, name, termsAccepted]);

  const handleMobileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const cleaned = stripControlCharacters(e.target.value);
      setMobileNumber(cleaned);
      setSubmissionStatus(null);
      if (hasAttemptedSubmit) {
        const next = validateProfileForm({
          name,
          mobileNumber: cleaned,
          termsAccepted,
        });
        setErrors((prev) => ({...prev, mobileNumber: next.errors.mobileNumber}));
      }
    },
    [hasAttemptedSubmit, name, termsAccepted],
  );

  const handleMobileBlur = useCallback(() => {
    const trimmed = mobileNumber.trim();
    if (trimmed !== mobileNumber) {
      setMobileNumber(trimmed);
    }
    if (hasAttemptedSubmit || trimmed.length > 0) {
      const next = validateProfileForm({
        name,
        mobileNumber: trimmed,
        termsAccepted,
      });
      setErrors((prev) => ({...prev, mobileNumber: next.errors.mobileNumber}));
    }
  }, [hasAttemptedSubmit, mobileNumber, name, termsAccepted]);

  const handleTermsToggle = useCallback(
    (checked: boolean) => {
      setTermsAccepted(checked);
      setSubmissionStatus(null);
      if (hasAttemptedSubmit) {
        const next = validateProfileForm({
          name,
          mobileNumber,
          termsAccepted: checked,
        });
        setErrors((prev) => ({...prev, termsAccepted: next.errors.termsAccepted}));
      }
    },
    [hasAttemptedSubmit, mobileNumber, name],
  );

  const handleSubmit = useCallback(
    async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      if (submittingRef.current) {
        return;
      }

      setHasAttemptedSubmit(true);
      setSubmissionStatus(null);

      const trimmedName = sanitizeNameInput(name);
      const trimmedMobile = mobileNumber.trim();
      setName(trimmedName);
      setMobileNumber(trimmedMobile);

      const validation = validateProfileForm({
        name: trimmedName,
        mobileNumber: trimmedMobile,
        termsAccepted,
      });

      if (!validation.isValid) {
        setErrors(validation.errors);
        return;
      }

      setErrors({});
      submittingRef.current = true;
      setIsSubmitting(true);

      try {
        const result = await submitProfileCreation(
          {
            name: trimmedName,
            mobileNumber: trimmedMobile,
            termsAccepted,
          },
          backendAdapter,
        );

        setSubmissionStatus({
          type: result.status,
          message: result.message,
        });

        if (result.status === 'success' && result.profile) {
          onProfileCreated?.(result.profile);
        }
      } finally {
        submittingRef.current = false;
        setIsSubmitting(false);
      }
    },
    [backendAdapter, mobileNumber, name, onProfileCreated, termsAccepted],
  );

  return (
    <div
      data-screen="profile-creation"
      className="min-h-[100dvh] w-full pb-[calc(94px+env(safe-area-inset-bottom))]"
    >
      <div className="mx-auto w-full max-w-5xl px-5 pt-4 sm:px-8 sm:pt-7">
        {/* A. Global Page Header */}
        <PageHeader
          title="Profile"
          onBack={onBack}
          headingAs="h1"
          className="pb-2 sm:pb-3"
        />
      </div>

      <div className="mx-auto w-full max-w-[460px] px-5 sm:px-6">
        <main className="mt-2 sm:mt-3">
          {/* B. Gift Illustration */}
          <div className="flex justify-center">
            <ProfileGiftIllustration className="h-[184px] w-[218px] sm:h-[206px] sm:w-[244px]" />
          </div>

          {/* C. Profile Heading */}
          <div className="mt-2 text-center">
            <h2 className="type-hero-heading text-[26px] text-[#102342] sm:text-[30px]">
              Create Your Profile
            </h2>
            <p className="type-card-description mt-1.5 text-[14.5px] text-[#4C6282] sm:text-[15.5px]">
              Enter your details to get started.
            </p>
          </div>

          {/* D–G. Profile Form */}
          <form noValidate onSubmit={handleSubmit} className="mt-6 space-y-4 sm:mt-7">
            {/* D. Name Input */}
            <div>
              <label htmlFor="profile-name" className="sr-only">
                Full name
              </label>
              <div
                data-invalid={errors.name ? 'true' : 'false'}
                className="neu-input-shell flex min-h-[54px] items-center gap-3 rounded-[18px] px-4"
              >
                <User className="h-5 w-5 shrink-0 text-[#4C6282]" strokeWidth={1.9} aria-hidden="true" />
                <input
                  id="profile-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Enter your name"
                  value={name}
                  onChange={handleNameChange}
                  onBlur={handleNameBlur}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'profile-name-error' : undefined}
                  className="w-full bg-transparent py-3 text-[15px] font-medium text-[#102342] placeholder:font-medium placeholder:text-[#6A7D99] focus:outline-none"
                />
              </div>
              {errors.name && (
                <p
                  id="profile-name-error"
                  role="alert"
                  className="mt-1.5 px-1 text-[12.5px] font-semibold text-[#C62828]"
                >
                  {errors.name}
                </p>
              )}
            </div>

            {/* E. Mobile Number Input */}
            <div>
              <label htmlFor="profile-mobile" className="sr-only">
                Mobile number
              </label>
              <div
                data-invalid={errors.mobileNumber ? 'true' : 'false'}
                className="neu-input-shell flex min-h-[54px] items-center gap-3 rounded-[18px] px-4"
              >
                <Phone className="h-5 w-5 shrink-0 text-[#4C6282]" strokeWidth={1.9} aria-hidden="true" />
                <input
                  id="profile-mobile"
                  name="mobileNumber"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="Enter your mobile number"
                  value={mobileNumber}
                  onChange={handleMobileChange}
                  onBlur={handleMobileBlur}
                  aria-invalid={Boolean(errors.mobileNumber)}
                  aria-describedby={errors.mobileNumber ? 'profile-mobile-error' : undefined}
                  className="w-full bg-transparent py-3 text-[15px] font-medium text-[#102342] placeholder:font-medium placeholder:text-[#6A7D99] focus:outline-none"
                />
              </div>
              {errors.mobileNumber && (
                <p
                  id="profile-mobile-error"
                  role="alert"
                  className="mt-1.5 px-1 text-[12.5px] font-semibold text-[#C62828]"
                >
                  {errors.mobileNumber}
                </p>
              )}
            </div>

            {/* F. Terms and Privacy Agreement */}
            <div>
              <div
                data-invalid={errors.termsAccepted ? 'true' : 'false'}
                className="neu-card-compact flex min-h-[54px] flex-nowrap items-center gap-2 rounded-[18px] px-3 py-2.5 sm:min-h-[56px] sm:gap-2.5 sm:px-4 sm:py-3"
                style={
                  errors.termsAccepted
                    ? {boxShadow: '0 0 0 1.5px rgba(220, 38, 38, 0.65), -6px -6px 14px rgba(255,255,255,0.92), 7px 7px 18px rgba(169,195,226,0.5)'}
                    : undefined
                }
              >
                <label className="relative flex h-[38px] w-[26px] shrink-0 cursor-pointer items-center justify-center sm:h-[40px] sm:w-[28px]">
                  <input
                    id="profile-terms"
                    type="checkbox"
                    checked={termsAccepted}
                    onChange={(e) => handleTermsToggle(e.target.checked)}
                    aria-invalid={Boolean(errors.termsAccepted)}
                    aria-describedby={errors.termsAccepted ? 'profile-terms-error' : undefined}
                    className="peer sr-only"
                  />
                  <span
                    data-checked={termsAccepted ? 'true' : 'false'}
                    className="neu-checkbox-box flex h-[20px] w-[20px] shrink-0 items-center justify-center rounded-[6px] peer-focus-visible:ring-2 peer-focus-visible:ring-[#128DF0] peer-focus-visible:ring-offset-2 sm:h-[22px] sm:w-[22px]"
                  >
                    {termsAccepted && (
                      <Check className="h-3.5 w-3.5 text-white" strokeWidth={3} aria-hidden="true" />
                    )}
                  </span>
                  <span className="sr-only">
                    Agree to Terms & Conditions and Privacy Policy
                  </span>
                </label>

                <p className="min-w-0 flex-1 whitespace-nowrap text-[9.2px] font-medium leading-none tracking-[-0.02em] text-[#102342] min-[360px]:text-[10.2px] min-[390px]:text-[11px] min-[420px]:text-[11.8px] sm:text-[12.5px] md:text-[13px] min-[360px]:tracking-[-0.015em] sm:tracking-normal">
                  I agree to the{' '}
                  <button
                    type="button"
                    onClick={() => setLegalNotice('terms')}
                    className="inline shrink-0 cursor-pointer whitespace-nowrap font-semibold text-[#128DF0] underline decoration-[#128DF0]/70 underline-offset-2 transition-opacity hover:opacity-80 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-[#128DF0] focus-visible:outline-offset-2"
                  >
                    Terms &amp; Conditions
                  </button>{' '}
                  and{' '}
                  <button
                    type="button"
                    onClick={() => setLegalNotice('privacy')}
                    className="inline shrink-0 cursor-pointer whitespace-nowrap font-semibold text-[#128DF0] underline decoration-[#128DF0]/70 underline-offset-2 transition-opacity hover:opacity-80 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-[#128DF0] focus-visible:outline-offset-2"
                  >
                    Privacy Policy
                  </button>
                </p>
              </div>

              {errors.termsAccepted && (
                <p
                  id="profile-terms-error"
                  role="alert"
                  className="mt-1.5 px-1 text-[12.5px] font-semibold text-[#C62828]"
                >
                  {errors.termsAccepted}
                </p>
              )}

              {legalNotice && (
                <div
                  role="status"
                  aria-live="polite"
                  className="neu-card-compact mt-2.5 flex items-start justify-between gap-3 rounded-[14px] px-3.5 py-2.5 text-[12.5px] font-medium leading-[1.4] text-[#4C6282]"
                >
                  <span>
                    {legalNotice === 'terms'
                      ? 'Terms & Conditions document route is not configured in this phase yet.'
                      : 'Privacy Policy document route is not configured in this phase yet.'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setLegalNotice(null)}
                    className="shrink-0 cursor-pointer font-bold text-[#128DF0] focus-visible:outline-2 focus-visible:outline-[#128DF0]"
                  >
                    Dismiss
                  </button>
                </div>
              )}
            </div>

            {/* G. Create Profile Button */}
            <div className="pt-1">
              <NeumorphicPressable
                type="submit"
                disabled={isSubmitting}
                className="neu-btn-rect-primary type-btn-primary flex min-h-[54px] w-full items-center justify-center gap-2 rounded-[18px] px-6 py-3.5 text-[16px] text-white"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                    <span>Creating Profile...</span>
                  </>
                ) : (
                  <span>Create Profile</span>
                )}
              </NeumorphicPressable>
            </div>

            {/* Submission feedback */}
            {submissionStatus && (
              <div
                role={submissionStatus.type === 'error' ? 'alert' : 'status'}
                aria-live="polite"
                className={`neu-card-compact flex items-start gap-2.5 rounded-[16px] px-4 py-3 text-[13px] font-semibold leading-[1.4] ${
                  submissionStatus.type === 'error' ? 'text-[#B91C1C]' : 'text-[#0F766E]'
                }`}
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{submissionStatus.message}</span>
              </div>
            )}
          </form>
        </main>
      </div>
    </div>
  );
};
