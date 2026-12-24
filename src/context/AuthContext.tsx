import React, {createContext, useCallback, useContext, useEffect, useMemo, useState} from 'react';
import {
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  linkWithCredential,
  linkWithPopup,
  OAuthProvider,
  onAuthStateChanged,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  GoogleAuthProvider,
  type AuthCredential,
  type User,
} from 'firebase/auth';
import {
  AUTH_PRIVACY_SAFE_RESET_MESSAGE,
  mapFirebaseAuthError,
  type AuthErrorInfo,
  type AuthProviderId,
} from '../utils/auth';
import {appleProvider, auth, googleProvider, isFirebaseConfigured} from '../lib/firebase';
import {
  ensureCustomerProfile,
  fetchCustomerProfile,
  updateCustomerProfileFields,
  type CustomerProfile,
  type NotificationPreferences,
} from '../lib/userProfileStore';

export interface AuthActionResult {
  ok: boolean;
  error?: AuthErrorInfo;
  message?: string;
  profile?: CustomerProfile;
  pendingLinkEmail?: string;
}

interface PendingAccountLink {
  email: string;
  credential: AuthCredential;
  providerLabel: string;
}

interface AuthContextValue {
  authReady: boolean;
  isConfigured: boolean;
  user: User | null;
  profile: CustomerProfile | null;
  profileLoading: boolean;
  pendingLink: {email: string; providerLabel: string} | null;
  clearPendingLink: () => void;
  signInWithEmail: (email: string, password: string, rememberMe: boolean) => Promise<AuthActionResult>;
  signUpWithEmail: (input: {
    fullName: string;
    email: string;
    password: string;
    termsAccepted: boolean;
  }) => Promise<AuthActionResult>;
  signInWithGoogle: (rememberMe?: boolean) => Promise<AuthActionResult>;
  signInWithApple: (rememberMe?: boolean) => Promise<AuthActionResult>;
  linkProvider: (providerId: 'google.com' | 'apple.com') => Promise<AuthActionResult>;
  sendPasswordReset: (email: string) => Promise<AuthActionResult>;
  resendVerificationEmail: () => Promise<AuthActionResult>;
  refreshCurrentUser: () => Promise<void>;
  updateCustomerProfile: (updates: {
    displayName?: string;
    phoneNumber?: string;
    termsAccepted?: boolean;
    notificationPreferences?: NotificationPreferences;
  }) => Promise<AuthActionResult>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

async function applyPersistence(rememberMe: boolean): Promise<void> {
  await setPersistence(
    auth,
    rememberMe ? browserLocalPersistence : browserSessionPersistence,
  );
}

function extractPendingCredential(error: unknown, provider: 'google.com' | 'apple.com'): AuthCredential | null {
  if (!error || typeof error !== 'object') {
    return null;
  }
  try {
    if (provider === 'google.com') {
      return GoogleAuthProvider.credentialFromError(error as never);
    }
    return OAuthProvider.credentialFromError(error as never);
  } catch {
    return null;
  }
}

export const AuthProvider: React.FC<{children: React.ReactNode}> = ({children}) => {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<CustomerProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [pendingLinkState, setPendingLinkState] = useState<PendingAccountLink | null>(null);

  const loadProfileForUser = useCallback(async (nextUser: User | null) => {
    if (!nextUser) {
      setProfile(null);
      setProfileLoading(false);
      return;
    }

    setProfileLoading(true);
    try {
      const existing = await fetchCustomerProfile(nextUser);
      setProfile(existing);
    } catch {
      // Preserve auth session even if profile read hits a transient issue
      setProfile(null);
    } finally {
      setProfileLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setAuthReady(true);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      void loadProfileForUser(nextUser);
    });

    return unsubscribe;
  }, [loadProfileForUser]);

  const completePendingLinkIfAny = useCallback(async (signedInUser: User) => {
    if (!pendingLinkState) {
      return;
    }
    const emailMatches =
      signedInUser.email?.toLowerCase() === pendingLinkState.email.toLowerCase();
    if (!emailMatches) {
      return;
    }
    try {
      await linkWithCredential(signedInUser, pendingLinkState.credential);
      setPendingLinkState(null);
    } catch {
      // Leave account intact if linking fails; user can retry from Profile
      setPendingLinkState(null);
    }
  }, [pendingLinkState]);

  const signInWithEmail = useCallback(
    async (email: string, password: string, rememberMe: boolean): Promise<AuthActionResult> => {
      if (!isFirebaseConfigured) {
        return {
          ok: false,
          error: {
            code: 'auth/not-configured',
            message: 'Authentication is not configured yet for this app.',
            isNotConfigured: true,
          },
        };
      }

      try {
        await applyPersistence(rememberMe);
        const credential = await signInWithEmailAndPassword(auth, email, password);
        await completePendingLinkIfAny(credential.user);
        const loadedProfile = await ensureCustomerProfile(credential.user, {
          fallbackProvider: 'password',
        });
        setUser(credential.user);
        setProfile(loadedProfile);
        return {ok: true, profile: loadedProfile};
      } catch (error) {
        return {ok: false, error: mapFirebaseAuthError(error)};
      }
    },
    [completePendingLinkIfAny],
  );

  const signUpWithEmail = useCallback(
    async (input: {
      fullName: string;
      email: string;
      password: string;
      termsAccepted: boolean;
    }): Promise<AuthActionResult> => {
      if (!isFirebaseConfigured) {
        return {
          ok: false,
          error: {
            code: 'auth/not-configured',
            message: 'Authentication is not configured yet for this app.',
            isNotConfigured: true,
          },
        };
      }

      try {
        await applyPersistence(true);
        const credential = await createUserWithEmailAndPassword(auth, input.email, input.password);
        await updateProfile(credential.user, {displayName: input.fullName});

        try {
          await sendEmailVerification(credential.user);
        } catch {
          // Do not block profile creation if verification email send is throttled
        }

        const savedProfile = await ensureCustomerProfile(credential.user, {
          displayName: input.fullName,
          termsAccepted: input.termsAccepted,
          fallbackProvider: 'password',
        });
        setUser(credential.user);
        setProfile(savedProfile);
        return {
          ok: true,
          profile: savedProfile,
          message: 'Account created! We sent a verification link to your email address.',
        };
      } catch (error) {
        return {ok: false, error: mapFirebaseAuthError(error)};
      }
    },
    [],
  );

  const handleSocialSignIn = useCallback(
    async (
      providerId: AuthProviderId & ('google.com' | 'apple.com'),
      rememberMe = true,
    ): Promise<AuthActionResult> => {
      if (!isFirebaseConfigured) {
        return {
          ok: false,
          error: {
            code: 'auth/not-configured',
            message: 'Authentication is not configured yet for this app.',
            isNotConfigured: true,
          },
        };
      }

      const provider = providerId === 'google.com' ? googleProvider : appleProvider;
      const providerLabel = providerId === 'google.com' ? 'Google' : 'Apple';

      try {
        await applyPersistence(rememberMe);
        const credential = await signInWithPopup(auth, provider);
        await completePendingLinkIfAny(credential.user);
        const savedProfile = await ensureCustomerProfile(credential.user, {
          fallbackProvider: providerId,
        });
        setUser(credential.user);
        setProfile(savedProfile);
        return {ok: true, profile: savedProfile};
      } catch (error) {
        const mapped = mapFirebaseAuthError(error);
        if (mapped.needsAccountLink) {
          const email =
            typeof error === 'object' &&
            error !== null &&
            'customData' in error &&
            typeof (error as {customData?: {email?: unknown}}).customData?.email === 'string'
              ? (error as {customData: {email: string}}).customData.email
              : '';
          const pendingCredential = extractPendingCredential(error, providerId);
          if (email && pendingCredential) {
            setPendingLinkState({
              email,
              credential: pendingCredential,
              providerLabel,
            });
          }
          return {
            ok: false,
            error: mapped,
            pendingLinkEmail: email || undefined,
          };
        }
        return {ok: false, error: mapped};
      }
    },
    [completePendingLinkIfAny],
  );

  const signInWithGoogle = useCallback(
    (rememberMe = true) => handleSocialSignIn('google.com', rememberMe),
    [handleSocialSignIn],
  );

  const signInWithApple = useCallback(
    (rememberMe = true) => handleSocialSignIn('apple.com', rememberMe),
    [handleSocialSignIn],
  );

  const linkProvider = useCallback(
    async (providerId: 'google.com' | 'apple.com'): Promise<AuthActionResult> => {
      if (!auth.currentUser) {
        return {
          ok: false,
          error: {
            code: 'auth/no-current-user',
            message: 'Please sign in first to link another sign-in method.',
          },
        };
      }

      const provider = providerId === 'google.com' ? googleProvider : appleProvider;
      try {
        const result = await linkWithPopup(auth.currentUser, provider);
        const updatedProfile = await ensureCustomerProfile(result.user, {
          fallbackProvider: providerId,
        });
        setUser(result.user);
        setProfile(updatedProfile);
        return {
          ok: true,
          profile: updatedProfile,
          message: `${providerId === 'google.com' ? 'Google' : 'Apple'} account linked successfully.`,
        };
      } catch (error) {
        return {ok: false, error: mapFirebaseAuthError(error)};
      }
    },
    [],
  );

  const sendPasswordReset = useCallback(async (email: string): Promise<AuthActionResult> => {
    if (!isFirebaseConfigured) {
      return {
        ok: false,
        error: {
          code: 'auth/not-configured',
          message: 'Authentication is not configured yet for this app.',
          isNotConfigured: true,
        },
      };
    }

    try {
      await sendPasswordResetEmail(auth, email);
      return {
        ok: true,
        message: AUTH_PRIVACY_SAFE_RESET_MESSAGE,
      };
    } catch (error) {
      const code =
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        typeof (error as {code?: unknown}).code === 'string'
          ? (error as {code: string}).code
          : '';
      // Never disclose whether an email address belongs to an existing account
      if (code === 'auth/user-not-found') {
        return {
          ok: true,
          message: AUTH_PRIVACY_SAFE_RESET_MESSAGE,
        };
      }
      return {ok: false, error: mapFirebaseAuthError(error)};
    }
  }, []);

  const resendVerificationEmail = useCallback(async (): Promise<AuthActionResult> => {
    if (!auth.currentUser) {
      return {
        ok: false,
        error: {
          code: 'auth/no-current-user',
          message: 'Please sign in first to resend your verification email.',
        },
      };
    }

    try {
      await sendEmailVerification(auth.currentUser);
      return {
        ok: true,
        message: 'Verification email sent. Please check your inbox and spam folder.',
      };
    } catch (error) {
      return {ok: false, error: mapFirebaseAuthError(error)};
    }
  }, []);

  const refreshCurrentUser = useCallback(async () => {
    if (!auth.currentUser) {
      return;
    }
    try {
      await reload(auth.currentUser);
      setUser(auth.currentUser);
      const loaded = await fetchCustomerProfile(auth.currentUser);
      setProfile(loaded);
    } catch {
      // Keep current state intact if reload fails
    }
  }, []);

  const updateCustomerProfile = useCallback(
    async (updates: {
      displayName?: string;
      phoneNumber?: string;
      termsAccepted?: boolean;
      notificationPreferences?: NotificationPreferences;
    }): Promise<AuthActionResult> => {
      if (!auth.currentUser) {
        return {
          ok: false,
          error: {
            code: 'auth/no-current-user',
            message: 'Please sign in before updating your profile.',
          },
        };
      }

      try {
        if (updates.displayName) {
          await updateProfile(auth.currentUser, {displayName: updates.displayName});
        }
        const saved = await updateCustomerProfileFields(auth.currentUser, updates);
        setProfile(saved);
        return {
          ok: true,
          profile: saved,
          message: 'Your profile has been updated.',
        };
      } catch (error) {
        return {
          ok: false,
          error: {
            code: 'firestore/update-failed',
            message:
              error instanceof Error && error.message && !error.message.startsWith('{')
                ? error.message
                : 'Unable to save your profile right now. Please try again.',
          },
        };
      }
    },
    [],
  );

  const logout = useCallback(async () => {
    setPendingLinkState(null);
    if (!isFirebaseConfigured) {
      setUser(null);
      setProfile(null);
      return;
    }
    await signOut(auth);
    setUser(null);
    setProfile(null);
  }, []);

  const clearPendingLink = useCallback(() => {
    setPendingLinkState(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      authReady,
      isConfigured: isFirebaseConfigured,
      user,
      profile,
      profileLoading,
      pendingLink: pendingLinkState
        ? {email: pendingLinkState.email, providerLabel: pendingLinkState.providerLabel}
        : null,
      clearPendingLink,
      signInWithEmail,
      signUpWithEmail,
      signInWithGoogle,
      signInWithApple,
      linkProvider,
      sendPasswordReset,
      resendVerificationEmail,
      refreshCurrentUser,
      updateCustomerProfile,
      logout,
    }),
    [
      authReady,
      clearPendingLink,
      linkProvider,
      logout,
      pendingLinkState,
      profile,
      profileLoading,
      refreshCurrentUser,
      resendVerificationEmail,
      sendPasswordReset,
      signInWithApple,
      signInWithEmail,
      signInWithGoogle,
      signUpWithEmail,
      updateCustomerProfile,
      user,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }
  return ctx;
}
