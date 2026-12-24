import React, {useCallback, useRef, useState} from 'react';
import {AlertCircle, CheckCircle2, ChevronLeft, Loader2, Mail} from 'lucide-react';
import {useAuth} from '../context/AuthContext';
import {
  normalizeEmailInput,
  stripAuthControlChars,
  validateForgotPasswordEmail,
} from '../utils/auth';
import {
  FloatingAuthHearts,
  InfiniteCelebrationsHeartLogo,
  LoginGiftIllustration,
} from './AuthBrandAssets';
import {NeumorphicPressable} from './NeumorphicPressable';

interface ForgotPasswordPageProps {
  onBackToLogin: () => void;
}

export const ForgotPasswordPage: React.FC<ForgotPasswordPageProps> = ({
  onBackToLogin,
}) => {
  const {sendPasswordReset} = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmationMessage, setConfirmationMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submittingRef = useRef(false);

  const handleSubmit = useCallback(
    async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      if (submittingRef.current) return;

      setSubmitError(null);
      setConfirmationMessage(null);

      const normalized = normalizeEmailInput(email);
      setEmail(normalized);

      const validation = validateForgotPasswordEmail(normalized);
      if (!validation.isValid) {
        setError(validation.errors.email ?? 'Please enter a valid email address.');
        return;
      }

      setError(null);
      submittingRef.current = true;
      setIsSubmitting(true);

      try {
        const result = await sendPasswordReset(validation.normalizedEmail);
        if (result.ok) {
          setConfirmationMessage(
            result.message ??
              'If an account exists for that email address, password reset instructions have been sent.',
          );
          return;
        }
        setSubmitError(result.error?.message ?? 'Unable to send reset email right now.');
      } finally {
        submittingRef.current = false;
        setIsSubmitting(false);
      }
    },
    [email, sendPasswordReset],
  );

  return (
    <div
      data-screen="forgot-password"
      className="auth-page-bg relative min-h-[100dvh] w-full overflow-x-hidden pb-[calc(92px+env(safe-area-inset-bottom))]"
    >
      <FloatingAuthHearts />

      <div className="relative z-10 mx-auto w-full max-w-[440px] px-4 pt-3.5 sm:px-6 sm:pt-6">
        <header className="relative flex min-h-[52px] items-center justify-center">
          <NeumorphicPressable
            onActivate={onBackToLogin}
            aria-label="Back to login"
            className="page-header-back-btn neu-interactive absolute left-0 top-1"
          >
            <ChevronLeft className="page-header-back-icon" strokeWidth={2.5} aria-hidden="true" />
          </NeumorphicPressable>

          <div className="inline-flex items-center gap-2.5 pl-4">
            <InfiniteCelebrationsHeartLogo className="h-[46px] w-[52px] shrink-0" />
            <div className="leading-[1.06]">
              <span className="block text-[20px] font-extrabold tracking-[-0.025em] text-[#128DF0]">
                Infinite
              </span>
              <span className="block text-[20px] font-extrabold tracking-[-0.025em] text-[#128DF0]">
                Celebrations
              </span>
            </div>
          </div>
        </header>

        <main>
          <div className="mt-2 flex justify-center">
            <LoginGiftIllustration className="h-[144px] w-[220px]" />
          </div>

          <div className="mt-2 text-center">
            <h1 className="text-[28px] font-extrabold leading-[1.12] tracking-[-0.025em] text-[#102342] sm:text-[31px]">
              Reset Password
            </h1>
            <p className="mt-1.5 text-[14.5px] font-medium text-[#4C6282]">
              Enter your registered email and we&apos;ll send recovery instructions.
            </p>
          </div>

          <form
            noValidate
            onSubmit={handleSubmit}
            className="neu-auth-card mt-6 rounded-[24px] p-4 sm:p-5"
          >
            <div>
              <label htmlFor="reset-email" className="sr-only">
                Registered Email Address
              </label>
              <div
                data-invalid={error ? 'true' : 'false'}
                className="neu-auth-input flex min-h-[52px] items-center gap-3 rounded-[14px] px-4"
              >
                <Mail className="h-[19px] w-[19px] shrink-0 text-[#4C6282]" strokeWidth={1.9} aria-hidden="true" />
                <input
                  id="reset-email"
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="Email Address"
                  value={email}
                  onChange={(e) => {
                    setEmail(stripAuthControlChars(e.target.value));
                    setError(null);
                    setSubmitError(null);
                  }}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(error)}
                  className="w-full bg-transparent py-3 text-[15.5px] font-medium text-[#102342] placeholder:font-medium placeholder:text-[#7386A1] focus:outline-none disabled:opacity-60"
                />
              </div>
              {error && (
                <p role="alert" className="mt-1.5 px-1 text-[12.5px] font-semibold text-[#C62828]">
                  {error}
                </p>
              )}
            </div>

            {confirmationMessage && (
              <div
                role="status"
                aria-live="polite"
                className="mt-3.5 flex items-start gap-2 rounded-[12px] border border-[#BBF7D0] bg-[#F0FDF4] px-3.5 py-2.5 text-[12.5px] font-semibold leading-[1.4] text-[#166534]"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{confirmationMessage}</span>
              </div>
            )}

            {submitError && (
              <div
                role="alert"
                className="mt-3.5 flex items-start gap-2 rounded-[12px] border border-[#FECACA] bg-[#FEF2F2] px-3 py-2.5 text-[12.5px] font-semibold leading-[1.38] text-[#B91C1C]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{submitError}</span>
              </div>
            )}

            <div className="mt-4">
              <NeumorphicPressable
                type="submit"
                disabled={isSubmitting}
                className="neu-btn-rect-primary flex min-h-[52px] w-full items-center justify-center gap-2 rounded-[14px] px-6 py-3 text-[16px] font-bold text-white"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                    <span>Sending Reset Link...</span>
                  </>
                ) : (
                  <span>Send Reset Link</span>
                )}
              </NeumorphicPressable>
            </div>
          </form>

          <p className="mt-5 text-center text-[14.5px] font-medium text-[#4C6282]">
            Remembered your password?{' '}
            <button
              type="button"
              onClick={onBackToLogin}
              className="cursor-pointer font-bold text-[#128DF0] transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-[#128DF0] focus-visible:outline-offset-2"
            >
              Back to Login
            </button>
          </p>
        </main>
      </div>
    </div>
  );
};
