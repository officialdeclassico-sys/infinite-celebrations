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
} from 'lucide-react';
import {useAuth} from '../context/AuthContext';
import {
  normalizeEmailInput,
  stripAuthControlChars,
  validateLoginForm,
  type LoginValidationErrors,
} from '../utils/auth';
import {
  AppleLogoIcon,
  FloatingAuthHearts,
  GoogleLogoIcon,
  InfiniteCelebrationsHeartLogo,
  LoginGiftIllustration,
} from './AuthBrandAssets';
import {NeumorphicPressable} from './NeumorphicPressable';

interface LoginPageProps {
  onBack: () => void;
  onSuccess: () => void;
  onNavigateSignUp: () => void;
  onNavigateForgotPassword: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  onBack,
  onSuccess,
  onNavigateSignUp,
  onNavigateForgotPassword,
}) => {
  const {
    isConfigured,
    pendingLink,
    clearPendingLink,
    signInWithEmail,
    signInWithGoogle,
    signInWithApple,
  } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errors, setErrors] = useState<LoginValidationErrors>({});
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);
  const [activeAction, setActiveAction] = useState<'email' | 'google' | 'apple' | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const submittingRef = useRef(false);

  const isBusy = activeAction !== null;

  const handleEmailChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const cleaned = stripAuthControlChars(e.target.value);
      setEmail(cleaned);
      setFormError(null);
      if (hasAttemptedSubmit) {
        const check = validateLoginForm({email: cleaned, password, rememberMe});
        setErrors((prev) => ({...prev, email: check.errors.email}));
      }
    },
    [hasAttemptedSubmit, password, rememberMe],
  );

  const handleEmailBlur = useCallback(() => {
    const trimmed = email.trim();
    if (trimmed !== email) {
      setEmail(trimmed);
    }
    if (hasAttemptedSubmit || trimmed.length > 0) {
      const check = validateLoginForm({email: trimmed, password, rememberMe});
      setErrors((prev) => ({...prev, email: check.errors.email}));
    }
  }, [email, hasAttemptedSubmit, password, rememberMe]);

  const handlePasswordChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setPassword(e.target.value);
      setFormError(null);
      if (hasAttemptedSubmit) {
        const check = validateLoginForm({email, password: e.target.value, rememberMe});
        setErrors((prev) => ({...prev, password: check.errors.password}));
      }
    },
    [email, hasAttemptedSubmit, rememberMe],
  );

  const handleSubmit = useCallback(
    async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      if (submittingRef.current) {
        return;
      }

      setHasAttemptedSubmit(true);
      setFormError(null);

      const normalized = normalizeEmailInput(email);
      setEmail(normalized);

      const validation = validateLoginForm({
        email: normalized,
        password,
        rememberMe,
      });

      if (!validation.isValid) {
        setErrors(validation.errors);
        return;
      }

      setErrors({});
      submittingRef.current = true;
      setActiveAction('email');

      try {
        const result = await signInWithEmail(
          validation.normalizedEmail,
          password,
          rememberMe,
        );
        if (result.ok) {
          setPassword('');
          onSuccess();
          return;
        }
        setFormError(result.error?.message ?? 'Unable to sign in right now.');
      } finally {
        submittingRef.current = false;
        setActiveAction(null);
      }
    },
    [email, onSuccess, password, rememberMe, signInWithEmail],
  );

  const handleGoogleClick = useCallback(async () => {
    if (submittingRef.current) {
      return;
    }
    setFormError(null);
    submittingRef.current = true;
    setActiveAction('google');
    try {
      const result = await signInWithGoogle(rememberMe);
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
  }, [onSuccess, rememberMe, signInWithGoogle]);

  const handleAppleClick = useCallback(async () => {
    if (submittingRef.current) {
      return;
    }
    setFormError(null);
    submittingRef.current = true;
    setActiveAction('apple');
    try {
      const result = await signInWithApple(rememberMe);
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
  }, [onSuccess, rememberMe, signInWithApple]);

  return (
    <div
      data-screen="login"
      className="auth-page-bg relative min-h-[100dvh] w-full overflow-x-hidden pb-[calc(92px+env(safe-area-inset-bottom))]"
    >
      <FloatingAuthHearts />

      <div className="relative z-10 mx-auto w-full max-w-[440px] px-4 pt-3.5 sm:px-6 sm:pt-6">
        {/* Top Brand Header: Back button + Centered Logo & Stacked Brand Name */}
        <header className="relative flex min-h-[52px] items-center justify-center">
          <NeumorphicPressable
            onActivate={onBack}
            aria-label="Go back"
            className="page-header-back-btn neu-interactive absolute left-0 top-1"
          >
            <ChevronLeft className="page-header-back-icon" strokeWidth={2.5} aria-hidden="true" />
          </NeumorphicPressable>

          <div className="inline-flex items-center gap-2.5 pl-4">
            <InfiniteCelebrationsHeartLogo className="h-[46px] w-[52px] shrink-0 sm:h-[50px] sm:w-[56px]" />
            <div className="leading-[1.06]">
              <span className="block text-[20px] font-extrabold tracking-[-0.025em] text-[#128DF0] sm:text-[22px]">
                Infinite
              </span>
              <span className="block text-[20px] font-extrabold tracking-[-0.025em] text-[#128DF0] sm:text-[22px]">
                Celebrations
              </span>
            </div>
          </div>
        </header>

        <main>
          {/* Centered Gift Illustration */}
          <div className="mt-0.5 flex justify-center sm:mt-2">
            <LoginGiftIllustration className="h-[126px] w-[194px] sm:h-[164px] sm:w-[252px]" />
          </div>

          {/* Welcome Section */}
          <div className="mt-0.5 text-center sm:mt-2">
            <h1 className="text-[28px] font-extrabold leading-[1.1] tracking-[-0.025em] text-[#102342] sm:text-[33px]">
              Welcome Back!
            </h1>
            <p className="mt-1 text-[14.5px] font-medium text-[#4C6282] sm:text-[15.5px]">
              Sign in to continue your celebrations
            </p>
          </div>

          {/* Unconfigured notice if Firebase config were missing */}
          {!isConfigured && (
            <div
              role="alert"
              className="neu-card-compact mt-3 flex items-start gap-2.5 rounded-[16px] px-4 py-3 text-[13px] font-semibold text-[#B91C1C]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Firebase Authentication is not configured for this environment yet.
              </span>
            </div>
          )}

          {/* Account-linking guidance when same email exists under another provider */}
          {pendingLink && (
            <div
              role="status"
              aria-live="polite"
              className="neu-card-compact mt-3 flex items-start justify-between gap-2.5 rounded-[16px] px-4 py-3 text-[12.5px] font-semibold leading-[1.4] text-[#0E5EA8]"
            >
              <span>
                Sign in with your existing method for <strong>{pendingLink.email}</strong> to
                finish linking your {pendingLink.providerLabel} account.
              </span>
              <button
                type="button"
                onClick={clearPendingLink}
                className="shrink-0 cursor-pointer font-bold text-[#128DF0] focus-visible:outline-2 focus-visible:outline-[#128DF0]"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Neumorphic Login Form Card */}
          <form
            noValidate
            onSubmit={handleSubmit}
            className="neu-auth-card mt-3.5 rounded-[24px] p-4 sm:mt-6 sm:p-5"
          >
            <div className="space-y-3">
              {/* Email Address Field */}
              <div>
                <label htmlFor="login-email" className="sr-only">
                  Email Address
                </label>
                <div
                  data-invalid={errors.email ? 'true' : 'false'}
                  className="neu-auth-input flex min-h-[52px] items-center gap-3 rounded-[14px] px-4"
                >
                  <Mail
                    className="h-[19px] w-[19px] shrink-0 text-[#4C6282]"
                    strokeWidth={1.9}
                    aria-hidden="true"
                  />
                  <input
                    id="login-email"
                    name="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    placeholder="Email Address"
                    value={email}
                    onChange={handleEmailChange}
                    onBlur={handleEmailBlur}
                    disabled={isBusy}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'login-email-error' : undefined}
                    className="w-full bg-transparent py-3 text-[15.5px] font-medium text-[#102342] placeholder:font-medium placeholder:text-[#7386A1] focus:outline-none disabled:opacity-60"
                  />
                </div>
                {errors.email && (
                  <p
                    id="login-email-error"
                    role="alert"
                    className="mt-1.5 px-1 text-[12.5px] font-semibold text-[#C62828]"
                  >
                    {errors.email}
                  </p>
                )}
              </div>

              {/* Password Field */}
              <div>
                <label htmlFor="login-password" className="sr-only">
                  Password
                </label>
                <div
                  data-invalid={errors.password ? 'true' : 'false'}
                  className="neu-auth-input flex min-h-[52px] items-center gap-3 rounded-[14px] pl-4 pr-2"
                >
                  <Lock
                    className="h-[19px] w-[19px] shrink-0 text-[#4C6282]"
                    strokeWidth={1.9}
                    aria-hidden="true"
                  />
                  <input
                    id="login-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Password"
                    value={password}
                    onChange={handlePasswordChange}
                    disabled={isBusy}
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={errors.password ? 'login-password-error' : undefined}
                    className="w-full bg-transparent py-3 text-[15.5px] font-medium text-[#102342] placeholder:font-medium placeholder:text-[#7386A1] focus:outline-none disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    disabled={isBusy}
                    className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-[10px] text-[#4C6282] transition-colors hover:bg-[#EAF3FC] hover:text-[#102342] focus-visible:outline-2 focus-visible:outline-[#128DF0] disabled:opacity-50"
                  >
                    {showPassword ? (
                      <Eye className="h-[19px] w-[19px]" strokeWidth={1.9} aria-hidden="true" />
                    ) : (
                      <EyeOff className="h-[19px] w-[19px]" strokeWidth={1.9} aria-hidden="true" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p
                    id="login-password-error"
                    role="alert"
                    className="mt-1.5 px-1 text-[12.5px] font-semibold text-[#C62828]"
                  >
                    {errors.password}
                  </p>
                )}
              </div>
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="mt-3.5 flex items-center justify-between gap-3 px-0.5">
              <label className="inline-flex cursor-pointer items-center gap-2.5 select-none">
                <input
                  id="login-remember"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  disabled={isBusy}
                  className="peer sr-only"
                />
                <span
                  data-checked={rememberMe ? 'true' : 'false'}
                  className="neu-checkbox-round flex h-[20px] w-[20px] shrink-0 items-center justify-center rounded-full peer-focus-visible:ring-2 peer-focus-visible:ring-[#128DF0] peer-focus-visible:ring-offset-2"
                >
                  {rememberMe && (
                    <Check className="h-3 w-3 text-white" strokeWidth={3} aria-hidden="true" />
                  )}
                </span>
                <span className="text-[13.5px] font-medium text-[#4C6282]">
                  Remember me
                </span>
              </label>

              <button
                type="button"
                onClick={onNavigateForgotPassword}
                disabled={isBusy}
                className="cursor-pointer whitespace-nowrap text-[13.5px] font-semibold text-[#128DF0] transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-[#128DF0] focus-visible:outline-offset-2 disabled:opacity-60"
              >
                Forgot password?
              </button>
            </div>

            {/* Authentication Error Feedback */}
            {formError && (
              <div
                role="alert"
                aria-live="assertive"
                className="mt-3.5 flex items-start gap-2 rounded-[12px] border border-[#FECACA] bg-[#FEF2F2] px-3 py-2.5 text-[12.5px] font-semibold leading-[1.38] text-[#B91C1C]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{formError}</span>
              </div>
            )}

            {/* Primary Login Button */}
            <div className="mt-4">
              <NeumorphicPressable
                type="submit"
                disabled={isBusy}
                className="neu-btn-rect-primary flex min-h-[52px] w-full items-center justify-center gap-2 rounded-[14px] px-6 py-3 text-[16.5px] font-bold tracking-[-0.01em] text-white"
              >
                {activeAction === 'email' ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                    <span>Signing In...</span>
                  </>
                ) : (
                  <span>Login</span>
                )}
              </NeumorphicPressable>
            </div>
          </form>

          {/* Divider */}
          <div className="my-3.5 flex items-center gap-3 px-2 sm:my-5" aria-hidden="true">
            <div className="h-px flex-1 bg-[#D2E1F3]" />
            <span className="whitespace-nowrap text-[13.5px] font-medium text-[#4C6282]">
              or continue with
            </span>
            <div className="h-px flex-1 bg-[#D2E1F3]" />
          </div>

          {/* Social Sign-In Buttons */}
          <div className="space-y-2.5 px-1 sm:space-y-3">
            <NeumorphicPressable
              type="button"
              onActivate={() => void handleGoogleClick()}
              disabled={isBusy}
              className="neu-social-btn flex min-h-[48px] w-full items-center justify-center gap-3 rounded-full px-5 py-2.5 text-[15.5px] font-bold text-[#102342] sm:min-h-[50px]"
            >
              {activeAction === 'google' ? (
                <Loader2 className="h-5 w-5 animate-spin text-[#128DF0]" aria-hidden="true" />
              ) : (
                <GoogleLogoIcon className="h-[20px] w-[20px] shrink-0" />
              )}
              <span>Continue with Google</span>
            </NeumorphicPressable>

            <NeumorphicPressable
              type="button"
              onActivate={() => void handleAppleClick()}
              disabled={isBusy}
              className="neu-social-btn flex min-h-[48px] w-full items-center justify-center gap-3 rounded-full px-5 py-2.5 text-[15.5px] font-bold text-[#102342] sm:min-h-[50px]"
            >
              {activeAction === 'apple' ? (
                <Loader2 className="h-5 w-5 animate-spin text-[#102342]" aria-hidden="true" />
              ) : (
                <AppleLogoIcon className="h-[21px] w-[21px] shrink-0 text-[#0B0F19]" />
              )}
              <span>Continue with Apple</span>
            </NeumorphicPressable>
          </div>

          {/* Sign Up Navigation */}
          <p className="mt-4 text-center text-[14.5px] font-medium text-[#4C6282] sm:mt-5">
            Don&apos;t have an account?{' '}
            <button
              type="button"
              onClick={onNavigateSignUp}
              disabled={isBusy}
              className="cursor-pointer font-bold text-[#128DF0] transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-[#128DF0] focus-visible:outline-offset-2 disabled:opacity-60"
            >
              Sign Up
            </button>
          </p>
        </main>
      </div>
    </div>
  );
};
