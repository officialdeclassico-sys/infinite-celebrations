import React, {useCallback, useRef, useState} from 'react';
import {
  AlertCircle,
  Check,
  ChevronLeft,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  User,
} from 'lucide-react';
import {useAuth} from '../context/AuthContext';
import {
  normalizeEmailInput,
  stripAuthControlChars,
  validateSignUpForm,
  type SignUpValidationErrors,
} from '../utils/auth';
import {
  AppleLogoIcon,
  FloatingAuthHearts,
  GoogleLogoIcon,
  InfiniteCelebrationsHeartLogo,
} from './AuthBrandAssets';
import {NeumorphicPressable} from './NeumorphicPressable';

interface SignUpPageProps {
  onBack: () => void;
  onSuccess: () => void;
  onNavigateLogin: () => void;
}

export const SignUpPage: React.FC<SignUpPageProps> = ({
  onBack,
  onSuccess,
  onNavigateLogin,
}) => {
  const {signUpWithEmail, signInWithGoogle, signInWithApple} = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [legalNotice, setLegalNotice] = useState<'terms' | 'privacy' | null>(null);
  const [errors, setErrors] = useState<SignUpValidationErrors>({});
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);
  const [activeAction, setActiveAction] = useState<'email' | 'google' | 'apple' | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const submittingRef = useRef(false);

  const isBusy = activeAction !== null;

  const revalidate = useCallback(
    (overrides: Partial<{
      fullName: string;
      email: string;
      password: string;
      confirmPassword: string;
      termsAccepted: boolean;
    }>) => {
      if (!hasAttemptedSubmit) return;
      const result = validateSignUpForm({
        fullName: overrides.fullName ?? fullName,
        email: overrides.email ?? email,
        password: overrides.password ?? password,
        confirmPassword: overrides.confirmPassword ?? confirmPassword,
        termsAccepted: overrides.termsAccepted ?? termsAccepted,
      });
      setErrors(result.errors);
    },
    [confirmPassword, email, fullName, hasAttemptedSubmit, password, termsAccepted],
  );

  const handleSubmit = useCallback(
    async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      if (submittingRef.current) return;

      setHasAttemptedSubmit(true);
      setFormError(null);

      const cleanedName = stripAuthControlChars(fullName).trim();
      const cleanedEmail = normalizeEmailInput(email);
      setFullName(cleanedName);
      setEmail(cleanedEmail);

      const validation = validateSignUpForm({
        fullName: cleanedName,
        email: cleanedEmail,
        password,
        confirmPassword,
        termsAccepted,
      });

      if (!validation.isValid) {
        setErrors(validation.errors);
        return;
      }

      setErrors({});
      submittingRef.current = true;
      setActiveAction('email');

      try {
        const result = await signUpWithEmail({
          fullName: validation.sanitizedName,
          email: validation.normalizedEmail,
          password,
          termsAccepted,
        });
        if (result.ok) {
          setPassword('');
          setConfirmPassword('');
          onSuccess();
          return;
        }
        setFormError(result.error?.message ?? 'Could not create your account right now.');
      } finally {
        submittingRef.current = false;
        setActiveAction(null);
      }
    },
    [confirmPassword, email, fullName, onSuccess, password, signUpWithEmail, termsAccepted],
  );

  const handleSocial = useCallback(
    async (provider: 'google' | 'apple') => {
      if (submittingRef.current) return;
      setFormError(null);
      submittingRef.current = true;
      setActiveAction(provider);
      try {
        const result =
          provider === 'google' ? await signInWithGoogle(true) : await signInWithApple(true);
        if (result.ok) {
          onSuccess();
          return;
        }
        if (result.error) {
          setFormError(result.error.message);
        }
      } finally {
        submittingRef.current = false;
        setActiveAction(null);
      }
    },
    [onSuccess, signInWithApple, signInWithGoogle],
  );

  return (
    <div
      data-screen="signup"
      className="auth-page-bg relative min-h-[100dvh] w-full overflow-x-hidden pb-[calc(92px+env(safe-area-inset-bottom))]"
    >
      <FloatingAuthHearts />

      <div className="relative z-10 mx-auto w-full max-w-[440px] px-4 pt-3.5 sm:px-6 sm:pt-6">
        {/* Top Brand Header */}
        <header className="relative flex min-h-[52px] items-center justify-center">
          <NeumorphicPressable
            onActivate={onBack}
            aria-label="Go back"
            className="page-header-back-btn neu-interactive absolute left-0 top-1"
          >
            <ChevronLeft className="page-header-back-icon" strokeWidth={2.5} aria-hidden="true" />
          </NeumorphicPressable>

          <div className="inline-flex items-center gap-2.5 pl-4">
            <InfiniteCelebrationsHeartLogo className="h-[44px] w-[50px] shrink-0" />
            <div className="leading-[1.06]">
              <span className="block text-[19px] font-extrabold tracking-[-0.025em] text-[#128DF0] sm:text-[21px]">
                Infinite
              </span>
              <span className="block text-[19px] font-extrabold tracking-[-0.025em] text-[#128DF0] sm:text-[21px]">
                Celebrations
              </span>
            </div>
          </div>
        </header>

        <main className="mt-5 sm:mt-6">
          <div className="text-center">
            <h1 className="text-[28px] font-extrabold leading-[1.1] tracking-[-0.025em] text-[#102342] sm:text-[31px]">
              Create Account
            </h1>
            <p className="mt-1.5 text-[14.5px] font-medium text-[#4C6282] sm:text-[15px]">
              Start crafting unforgettable celebrations
            </p>
          </div>

          <form
            noValidate
            onSubmit={handleSubmit}
            className="neu-auth-card mt-5 rounded-[24px] p-4 sm:p-5"
          >
            <div className="space-y-3">
              {/* Full Name */}
              <div>
                <label htmlFor="signup-name" className="sr-only">
                  Full Name
                </label>
                <div
                  data-invalid={errors.fullName ? 'true' : 'false'}
                  className="neu-auth-input flex min-h-[50px] items-center gap-3 rounded-[14px] px-4"
                >
                  <User className="h-[18px] w-[18px] shrink-0 text-[#4C6282]" strokeWidth={1.9} aria-hidden="true" />
                  <input
                    id="signup-name"
                    name="fullName"
                    type="text"
                    autoComplete="name"
                    placeholder="Full Name"
                    value={fullName}
                    onChange={(e) => {
                      const val = stripAuthControlChars(e.target.value);
                      setFullName(val);
                      setFormError(null);
                      revalidate({fullName: val});
                    }}
                    disabled={isBusy}
                    aria-invalid={Boolean(errors.fullName)}
                    className="w-full bg-transparent py-2.5 text-[15px] font-medium text-[#102342] placeholder:font-medium placeholder:text-[#7386A1] focus:outline-none disabled:opacity-60"
                  />
                </div>
                {errors.fullName && (
                  <p role="alert" className="mt-1 px-1 text-[12px] font-semibold text-[#C62828]">
                    {errors.fullName}
                  </p>
                )}
              </div>

              {/* Email */}
              <div>
                <label htmlFor="signup-email" className="sr-only">
                  Email Address
                </label>
                <div
                  data-invalid={errors.email ? 'true' : 'false'}
                  className="neu-auth-input flex min-h-[50px] items-center gap-3 rounded-[14px] px-4"
                >
                  <Mail className="h-[18px] w-[18px] shrink-0 text-[#4C6282]" strokeWidth={1.9} aria-hidden="true" />
                  <input
                    id="signup-email"
                    name="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    placeholder="Email Address"
                    value={email}
                    onChange={(e) => {
                      const val = stripAuthControlChars(e.target.value);
                      setEmail(val);
                      setFormError(null);
                      revalidate({email: val});
                    }}
                    onBlur={() => setEmail((prev) => normalizeEmailInput(prev))}
                    disabled={isBusy}
                    aria-invalid={Boolean(errors.email)}
                    className="w-full bg-transparent py-2.5 text-[15px] font-medium text-[#102342] placeholder:font-medium placeholder:text-[#7386A1] focus:outline-none disabled:opacity-60"
                  />
                </div>
                {errors.email && (
                  <p role="alert" className="mt-1 px-1 text-[12px] font-semibold text-[#C62828]">
                    {errors.email}
                  </p>
                )}
              </div>

              {/* Password */}
              <div>
                <label htmlFor="signup-password" className="sr-only">
                  Password
                </label>
                <div
                  data-invalid={errors.password ? 'true' : 'false'}
                  className="neu-auth-input flex min-h-[50px] items-center gap-3 rounded-[14px] pl-4 pr-2"
                >
                  <Lock className="h-[18px] w-[18px] shrink-0 text-[#4C6282]" strokeWidth={1.9} aria-hidden="true" />
                  <input
                    id="signup-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="Password (min. 8 characters)"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setFormError(null);
                      revalidate({password: e.target.value});
                    }}
                    disabled={isBusy}
                    aria-invalid={Boolean(errors.password)}
                    className="w-full bg-transparent py-2.5 text-[15px] font-medium text-[#102342] placeholder:font-medium placeholder:text-[#7386A1] focus:outline-none disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    disabled={isBusy}
                    className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-[10px] text-[#4C6282] hover:bg-[#EAF3FC] hover:text-[#102342] focus-visible:outline-2 focus-visible:outline-[#128DF0]"
                  >
                    {showPassword ? (
                      <Eye className="h-[18px] w-[18px]" strokeWidth={1.9} aria-hidden="true" />
                    ) : (
                      <EyeOff className="h-[18px] w-[18px]" strokeWidth={1.9} aria-hidden="true" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p role="alert" className="mt-1 px-1 text-[12px] font-semibold text-[#C62828]">
                    {errors.password}
                  </p>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label htmlFor="signup-confirm-password" className="sr-only">
                  Confirm Password
                </label>
                <div
                  data-invalid={errors.confirmPassword ? 'true' : 'false'}
                  className="neu-auth-input flex min-h-[50px] items-center gap-3 rounded-[14px] pl-4 pr-2"
                >
                  <Lock className="h-[18px] w-[18px] shrink-0 text-[#4C6282]" strokeWidth={1.9} aria-hidden="true" />
                  <input
                    id="signup-confirm-password"
                    name="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="Confirm Password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      setFormError(null);
                      revalidate({confirmPassword: e.target.value});
                    }}
                    disabled={isBusy}
                    aria-invalid={Boolean(errors.confirmPassword)}
                    className="w-full bg-transparent py-2.5 text-[15px] font-medium text-[#102342] placeholder:font-medium placeholder:text-[#7386A1] focus:outline-none disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    disabled={isBusy}
                    className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-[10px] text-[#4C6282] hover:bg-[#EAF3FC] hover:text-[#102342] focus-visible:outline-2 focus-visible:outline-[#128DF0]"
                  >
                    {showConfirmPassword ? (
                      <Eye className="h-[18px] w-[18px]" strokeWidth={1.9} aria-hidden="true" />
                    ) : (
                      <EyeOff className="h-[18px] w-[18px]" strokeWidth={1.9} aria-hidden="true" />
                    )}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p role="alert" className="mt-1 px-1 text-[12px] font-semibold text-[#C62828]">
                    {errors.confirmPassword}
                  </p>
                )}
              </div>

              {/* Single-line Terms & Privacy consent */}
              <div>
                <div className="flex flex-nowrap items-center gap-2 pt-1">
                  <label className="relative flex h-[28px] w-[22px] shrink-0 cursor-pointer items-center justify-center">
                    <input
                      id="signup-terms"
                      type="checkbox"
                      checked={termsAccepted}
                      onChange={(e) => {
                        setTermsAccepted(e.target.checked);
                        revalidate({termsAccepted: e.target.checked});
                      }}
                      disabled={isBusy}
                      className="peer sr-only"
                    />
                    <span
                      data-checked={termsAccepted ? 'true' : 'false'}
                      className="neu-checkbox-round flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-full peer-focus-visible:ring-2 peer-focus-visible:ring-[#128DF0] peer-focus-visible:ring-offset-2"
                    >
                      {termsAccepted && (
                        <Check className="h-3 w-3 text-white" strokeWidth={3} aria-hidden="true" />
                      )}
                    </span>
                    <span className="sr-only">
                      Agree to Terms & Conditions and Privacy Policy
                    </span>
                  </label>

                  <p className="min-w-0 flex-1 whitespace-nowrap text-[9.6px] font-medium leading-none tracking-[-0.015em] text-[#4C6282] min-[390px]:text-[10.8px] sm:text-[12px]">
                    I agree to the{' '}
                    <button
                      type="button"
                      onClick={() => setLegalNotice('terms')}
                      className="inline cursor-pointer whitespace-nowrap font-semibold text-[#128DF0] underline decoration-[#128DF0]/65 underline-offset-2"
                    >
                      Terms &amp; Conditions
                    </button>{' '}
                    and{' '}
                    <button
                      type="button"
                      onClick={() => setLegalNotice('privacy')}
                      className="inline cursor-pointer whitespace-nowrap font-semibold text-[#128DF0] underline decoration-[#128DF0]/65 underline-offset-2"
                    >
                      Privacy Policy
                    </button>
                  </p>
                </div>
                {errors.termsAccepted && (
                  <p role="alert" className="mt-1 px-1 text-[12px] font-semibold text-[#C62828]">
                    {errors.termsAccepted}
                  </p>
                )}
                {legalNotice && (
                  <div
                    role="status"
                    className="mt-2 flex items-start justify-between gap-2 rounded-[12px] bg-[#EEF5FE] px-3 py-2 text-[12px] font-medium text-[#4C6282]"
                  >
                    <span>
                      {legalNotice === 'terms'
                        ? 'Terms & Conditions document page is coming soon.'
                        : 'Privacy Policy document page is coming soon.'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setLegalNotice(null)}
                      className="shrink-0 cursor-pointer font-bold text-[#128DF0]"
                    >
                      Dismiss
                    </button>
                  </div>
                )}
              </div>
            </div>

            {formError && (
              <div
                role="alert"
                className="mt-3 flex items-start gap-2 rounded-[12px] border border-[#FECACA] bg-[#FEF2F2] px-3 py-2.5 text-[12.5px] font-semibold leading-[1.38] text-[#B91C1C]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{formError}</span>
              </div>
            )}

            <div className="mt-4">
              <NeumorphicPressable
                type="submit"
                disabled={isBusy}
                className="neu-btn-rect-primary flex min-h-[50px] w-full items-center justify-center gap-2 rounded-[14px] px-6 py-3 text-[16px] font-bold text-white"
              >
                {activeAction === 'email' ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                    <span>Creating Account...</span>
                  </>
                ) : (
                  <span>Sign Up</span>
                )}
              </NeumorphicPressable>
            </div>
          </form>

          {/* Divider */}
          <div className="my-4 flex items-center gap-3 px-2" aria-hidden="true">
            <div className="h-px flex-1 bg-[#D2E1F3]" />
            <span className="whitespace-nowrap text-[13px] font-medium text-[#4C6282]">
              or continue with
            </span>
            <div className="h-px flex-1 bg-[#D2E1F3]" />
          </div>

          <div className="space-y-3 px-1">
            <NeumorphicPressable
              type="button"
              onActivate={() => void handleSocial('google')}
              disabled={isBusy}
              className="neu-social-btn flex min-h-[48px] w-full items-center justify-center gap-3 rounded-full px-5 py-2.5 text-[15px] font-bold text-[#102342]"
            >
              {activeAction === 'google' ? (
                <Loader2 className="h-5 w-5 animate-spin text-[#128DF0]" aria-hidden="true" />
              ) : (
                <GoogleLogoIcon className="h-[19px] w-[19px] shrink-0" />
              )}
              <span>Continue with Google</span>
            </NeumorphicPressable>

            <NeumorphicPressable
              type="button"
              onActivate={() => void handleSocial('apple')}
              disabled={isBusy}
              className="neu-social-btn flex min-h-[48px] w-full items-center justify-center gap-3 rounded-full px-5 py-2.5 text-[15px] font-bold text-[#102342]"
            >
              {activeAction === 'apple' ? (
                <Loader2 className="h-5 w-5 animate-spin text-[#102342]" aria-hidden="true" />
              ) : (
                <AppleLogoIcon className="h-[20px] w-[20px] shrink-0 text-[#0B0F19]" />
              )}
              <span>Continue with Apple</span>
            </NeumorphicPressable>
          </div>

          <p className="mt-5 text-center text-[14.5px] font-medium text-[#4C6282]">
            Already have an account?{' '}
            <button
              type="button"
              onClick={onNavigateLogin}
              disabled={isBusy}
              className="cursor-pointer font-bold text-[#128DF0] transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-[#128DF0] focus-visible:outline-offset-2"
            >
              Login
            </button>
          </p>
        </main>
      </div>
    </div>
  );
};
