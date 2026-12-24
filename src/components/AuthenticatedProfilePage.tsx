import React, {useCallback, useEffect, useState} from 'react';
import {
  AlertCircle,
  Bell,
  Calendar,
  CheckCircle2,
  Compass,
  Heart,
  Loader2,
  LogOut,
  Mail,
  PencilLine,
  Phone,
  RefreshCw,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import {useAuth} from '../context/AuthContext';
import {sanitizePhotoUrl} from '../utils/auth';
import {firestoreReminderAdapter} from '../lib/reminderRepository';
import {
  readStoredCustomerReminders,
  resolveUpcomingReminders,
  writeStoredCustomerReminders,
  type ResolvedUpcomingReminder,
  type UpcomingReminder,
} from '../utils/reminders';
import {
  DEMO_TEMPLATES_CATALOG,
  defaultTemplateAdapter,
  toggleTemplateWishlist,
  type CelebrationTemplate,
} from '../utils/templates';
import {
  getNotificationCapability,
  requestReminderNotificationPermission,
} from '../utils/reminderNotifications';
import {
  AboutTeamHeaderIllustration,
  MyMomentsSubtitleHeartIcon,
  ProfileGiftIllustration,
} from './CelebrationIllustrations';
import {AppleLogoIcon, GoogleLogoIcon} from './AuthBrandAssets';
import {NeumorphicPressable} from './NeumorphicPressable';
import {PageHeader} from './PageHeader';

interface AuthenticatedProfilePageProps {
  onBack: () => void;
  onEditProfile: () => void;
  onOpenMoments: () => void;
  onOpenExplore: () => void;
  onOpenTemplatePreview?: (templateId: string) => void;
  onLoggedOut: () => void;
}

export const AuthenticatedProfilePage: React.FC<AuthenticatedProfilePageProps> = ({
  onBack,
  onOpenMoments,
  onOpenExplore,
  onOpenTemplatePreview,
  onLoggedOut,
}) => {
  const {
    user,
    profile,
    profileLoading,
    linkProvider,
    resendVerificationEmail,
    refreshCurrentUser,
    updateCustomerProfile,
    logout,
  } = useAuth();

  const userId = user?.uid ?? null;

  // Local state for profile editing
  const [actionBusy, setActionBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<{type: 'success' | 'error'; text: string} | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');

  // Wishlist state
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [wishlistLoading, setWishlistLoading] = useState(true);

  // Reminders state
  const [reminders, setReminders] = useState<ResolvedUpcomingReminder[]>([]);
  const [editingReminder, setEditingReminder] = useState<UpcomingReminder | null>(null);
  const [deletingReminderId, setDeletingReminderId] = useState<string | null>(null);

  // Notifications preferences state
  const [masterNotificationsEnabled, setMasterNotificationsEnabled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    const stored = window.localStorage.getItem(`ic_master_notifications_${userId ?? 'guest'}`);
    return stored !== null ? stored === 'true' : true;
  });
  const [browserPermission, setBrowserPermission] = useState(() => getNotificationCapability());

  // Delete account confirmation modal
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteConfirmationText, setDeleteConfirmationText] = useState('');

  const displayName = profile?.displayName || user?.displayName || 'Celebration Member';
  const email = profile?.email || user?.email || '';
  const photoUrl = sanitizePhotoUrl(profile?.photoURL || user?.photoURL);
  const initials =
    displayName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || 'IC';

  const providerSet = new Set([
    ...(profile?.providerIds ?? []),
    ...(user?.providerData.map((p) => p.providerId) ?? []),
  ]);

  // Load Wishlist templates
  useEffect(() => {
    let active = true;
    setWishlistLoading(true);
    void (async () => {
      try {
        const ids = userId ? await defaultTemplateAdapter.fetchWishlistIds(userId) : [];
        if (!active) return;
        setWishlistIds(ids);
      } catch {
        if (!active) return;
        setWishlistIds([]);
      } finally {
        if (active) setWishlistLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [userId]);

  // Load Reminders
  const loadReminders = useCallback(async () => {
    try {
      const list = userId ? await firestoreReminderAdapter.fetchReminders(userId) : [];
      const resolved = resolveUpcomingReminders(list);
      setReminders(resolved);
    } catch {
      const fallback = resolveUpcomingReminders(readStoredCustomerReminders(userId));
      setReminders(fallback);
    }
  }, [userId]);

  useEffect(() => {
    void loadReminders();
    const handleStorage = () => void loadReminders();
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [loadReminders]);

  const handleToggleWishlist = useCallback(async (template: CelebrationTemplate) => {
    const result = await toggleTemplateWishlist(template.id, defaultTemplateAdapter);
    if (result.status === 'success' && result.wishlistIds) {
      setWishlistIds(result.wishlistIds);
    }
  }, []);

  const handleDeleteReminder = useCallback(async (reminderId: string) => {
    setActionBusy(`delete-reminder-${reminderId}`);
    try {
      if (firestoreReminderAdapter.deleteReminder && userId) {
        await firestoreReminderAdapter.deleteReminder(reminderId, userId);
      }
      const existing = readStoredCustomerReminders(userId);
      const updated = existing.filter((r) => r.id !== reminderId);
      writeStoredCustomerReminders(updated, userId);
      window.dispatchEvent(new Event('storage'));
      await loadReminders();
      setDeletingReminderId(null);
      setNotice({type: 'success', text: 'Reminder deleted successfully.'});
    } catch {
      setNotice({type: 'error', text: 'Could not delete reminder right now.'});
    } finally {
      setActionBusy(null);
    }
  }, [userId, loadReminders]);

  const handleSaveReminderEdit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingReminder) return;
    setActionBusy('save-reminder');
    try {
      const updatedRecord: UpcomingReminder = {
        ...editingReminder,
        updatedAt: new Date().toISOString(),
      };
      if (firestoreReminderAdapter.saveReminder && userId) {
        await firestoreReminderAdapter.saveReminder(updatedRecord);
      }
      const existing = readStoredCustomerReminders(userId);
      const filtered = existing.filter((r) => r.id !== updatedRecord.id);
      writeStoredCustomerReminders([updatedRecord, ...filtered], userId);
      window.dispatchEvent(new Event('storage'));
      await loadReminders();
      setEditingReminder(null);
      setNotice({type: 'success', text: 'Reminder updated successfully.'});
    } catch {
      setNotice({type: 'error', text: 'Could not update reminder.'});
    } finally {
      setActionBusy(null);
    }
  }, [editingReminder, userId, loadReminders]);

  const handleToggleMasterNotifications = useCallback(async () => {
    const nextVal = !masterNotificationsEnabled;
    setMasterNotificationsEnabled(nextVal);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(`ic_master_notifications_${userId ?? 'guest'}`, String(nextVal));
    }
    if (nextVal) {
      const cap = getNotificationCapability();
      if (cap.permission === 'default') {
        const perm = await requestReminderNotificationPermission();
        setBrowserPermission({supported: cap.supported, permission: perm});
      }
    }
    setNotice({type: 'success', text: nextVal ? 'Notifications enabled.' : 'Notifications paused.'});
  }, [masterNotificationsEnabled, userId]);

  const handleOpenEdit = useCallback(() => {
    setEditName(displayName);
    setEditPhone(profile?.phoneNumber ?? '');
    setNotice(null);
    setIsEditing(true);
  }, [displayName, profile?.phoneNumber]);

  const handleSaveEdit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      const trimmedName = editName.trim();
      if (trimmedName.length < 2) {
        setNotice({type: 'error', text: 'Please enter a valid name (at least 2 characters).'});
        return;
      }
      setActionBusy('save-profile');
      setNotice(null);
      try {
        const result = await updateCustomerProfile({
          displayName: trimmedName,
          phoneNumber: editPhone.trim(),
        });
        setNotice({
          type: result.ok ? 'success' : 'error',
          text: result.ok
            ? result.message ?? 'Profile updated.'
            : result.error?.message ?? 'Could not update profile.',
        });
        if (result.ok) {
          setIsEditing(false);
        }
      } finally {
        setActionBusy(null);
      }
    },
    [editName, editPhone, updateCustomerProfile],
  );

  const handleResend = useCallback(async () => {
    setActionBusy('resend');
    setNotice(null);
    try {
      const result = await resendVerificationEmail();
      setNotice({
        type: result.ok ? 'success' : 'error',
        text: result.ok
          ? result.message ?? 'Verification email sent.'
          : result.error?.message ?? 'Could not send verification email.',
      });
    } finally {
      setActionBusy(null);
    }
  }, [resendVerificationEmail]);

  const handleRefreshVerification = useCallback(async () => {
    setActionBusy('refresh');
    setNotice(null);
    try {
      await refreshCurrentUser();
    } finally {
      setActionBusy(null);
    }
  }, [refreshCurrentUser]);

  const handleLink = useCallback(
    async (providerId: 'google.com' | 'apple.com') => {
      setActionBusy(providerId);
      setNotice(null);
      try {
        const result = await linkProvider(providerId);
        setNotice({
          type: result.ok ? 'success' : 'error',
          text: result.ok
            ? result.message ?? 'Account linked.'
            : result.error?.message ?? 'Could not link account.',
        });
      } finally {
        setActionBusy(null);
      }
    },
    [linkProvider],
  );

  const handleLogout = useCallback(async () => {
    setActionBusy('logout');
    try {
      await logout();
      onLoggedOut();
    } finally {
      setActionBusy(null);
    }
  }, [logout, onLoggedOut]);

  const handleDeleteAccount = useCallback(async () => {
    if (deleteConfirmationText.trim().toLowerCase() !== 'delete') {
      setNotice({type: 'error', text: 'Please type "DELETE" to confirm account deletion.'});
      return;
    }
    setActionBusy('delete-account');
    try {
      if (user) {
        await user.delete();
      }
      onLoggedOut();
    } catch {
      setNotice({type: 'error', text: 'Please sign in again recently to delete your account.'});
      setIsDeleteModalOpen(false);
    } finally {
      setActionBusy(null);
    }
  }, [deleteConfirmationText, user, onLoggedOut]);

  const wishlistedTemplates = DEMO_TEMPLATES_CATALOG.filter((t) => wishlistIds.includes(t.id));

  return (
    <div
      data-screen="profile-authenticated"
      className="min-h-[100dvh] w-full pb-[calc(94px+env(safe-area-inset-bottom))]"
    >
      <div className="mx-auto w-full max-w-4xl px-4 pt-4 sm:px-8 sm:pt-7">
        <PageHeader
          title="Profile"
          subtitle="Manage your Infinite Celebrations account"
          onBack={onBack}
          illustration={
            <ProfileGiftIllustration className="h-[74px] w-[98px] sm:h-[102px] sm:w-[138px]" />
          }
        />

        <main className="space-y-4.5 sm:space-y-6">
          {/* Status Notification Banner */}
          {notice && (
            <div
              role={notice.type === 'error' ? 'alert' : 'status'}
              className={`flex items-start justify-between gap-3 rounded-[16px] px-4 py-3 text-[13px] font-semibold ${
                notice.type === 'error'
                  ? 'border border-red-200 bg-red-50 text-red-700'
                  : 'border border-[#9BD3FF] bg-[#EDF7FF] text-[#0D5B9E]'
              }`}
            >
              <div className="flex items-start gap-2">
                {notice.type === 'error' ? (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#128DF0]" aria-hidden="true" />
                )}
                <span>{notice.text}</span>
              </div>
              <button
                type="button"
                onClick={() => setNotice(null)}
                aria-label="Dismiss notification"
                className="opacity-75 hover:opacity-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* 1. Account Information Card */}
          <section aria-labelledby="profile-account-heading" className="neu-surface rounded-[24px] p-5 sm:rounded-[28px] sm:p-7">
            <h2 id="profile-account-heading" className="text-[17px] font-extrabold text-[#102342] sm:text-[19px]">
              Account Information
            </h2>

            <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                {photoUrl ? (
                  <img
                    src={photoUrl}
                    alt={displayName}
                    referrerPolicy="no-referrer"
                    className="h-16 w-16 shrink-0 rounded-full object-cover ring-2 ring-[#CFE2F7] sm:h-20 sm:w-20"
                  />
                ) : (
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#2EA8FC] to-[#0D82E6] text-[20px] font-extrabold text-white shadow-sm sm:h-20 sm:w-20 sm:text-[24px]">
                    {initials}
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-[18px] font-extrabold text-[#102342] sm:text-[21px]">
                    {displayName}
                  </h3>
                  {email && (
                    <p className="mt-0.5 flex items-center gap-1.5 truncate text-[13.5px] font-medium text-[#4C6282] sm:text-[14.5px]">
                      <Mail className="h-3.5 w-3.5 shrink-0 text-[#128DF0]" aria-hidden="true" />
                      <span className="truncate">{email}</span>
                    </p>
                  )}
                  {profile?.phoneNumber && (
                    <p className="mt-0.5 flex items-center gap-1.5 truncate text-[13.5px] font-medium text-[#4C6282] sm:text-[14.5px]">
                      <Phone className="h-3.5 w-3.5 shrink-0 text-[#128DF0]" aria-hidden="true" />
                      <span>{profile.phoneNumber}</span>
                    </p>
                  )}
                </div>
              </div>

              {!isEditing && (
                <NeumorphicPressable
                  type="button"
                  onActivate={handleOpenEdit}
                  aria-label="Edit profile"
                  className="neu-cta-secondary flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-[14px] px-4 text-[13.5px] font-bold text-[#128DF0]"
                >
                  <PencilLine className="h-4 w-4" aria-hidden="true" />
                  <span>Edit Profile</span>
                </NeumorphicPressable>
              )}
            </div>

            {isEditing && (
              <form onSubmit={(e) => void handleSaveEdit(e)} className="mt-5 space-y-3.5 border-t border-[#DCE8F6] pt-4.5">
                <div>
                  <label htmlFor="edit-profile-name" className="mb-1 block text-[13px] font-bold text-[#102342]">
                    Full Name
                  </label>
                  <input
                    id="edit-profile-name"
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="neu-input-shell w-full rounded-[14px] px-4 py-3 text-[14.5px] font-medium text-[#102342] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="edit-profile-phone" className="mb-1 block text-[13px] font-bold text-[#102342]">
                    Mobile Number (optional)
                  </label>
                  <input
                    id="edit-profile-phone"
                    type="tel"
                    inputMode="tel"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="neu-input-shell w-full rounded-[14px] px-4 py-3 text-[14.5px] font-medium text-[#102342] placeholder:text-[#7386A1] focus:outline-none"
                  />
                </div>
                <div className="flex items-center gap-3 pt-1">
                  <button
                    type="submit"
                    disabled={actionBusy !== null}
                    className="neu-btn-rect-primary cursor-pointer rounded-[14px] px-5 py-2.5 text-[14px] font-bold text-white disabled:opacity-60"
                  >
                    {actionBusy === 'save-profile' ? 'Saving...' : 'Save Changes'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    disabled={actionBusy !== null}
                    className="cursor-pointer rounded-[14px] px-4 py-2.5 text-[14px] font-bold text-[#4C6282] hover:bg-[#EAF3FC]"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {profileLoading && (
              <div className="mt-4 flex items-center gap-2 text-[13.5px] font-medium text-[#4C6282]">
                <Loader2 className="h-4 w-4 animate-spin text-[#128DF0]" aria-hidden="true" />
                <span>Loading your profile details...</span>
              </div>
            )}

            {/* Email Verification Status */}
            {user && (
              <div className="mt-4 rounded-[18px] border border-[#DCE8F6] bg-[#F4F9FF] p-4">
                {user.emailVerified ? (
                  <div className="flex items-center gap-2 text-[14px] font-semibold text-[#0F766E]">
                    <ShieldCheck className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span>Email address is verified</span>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-start gap-2 text-[13.5px] font-semibold text-[#102342]">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#128DF0]" aria-hidden="true" />
                      <span>Your email address is unverified. Verify to secure your celebration records.</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => void handleResend()}
                        disabled={actionBusy !== null}
                        className="cursor-pointer rounded-full bg-[#128DF0] px-4 py-2 text-[13px] font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
                      >
                        {actionBusy === 'resend' ? 'Sending...' : 'Resend Verification Email'}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleRefreshVerification()}
                        disabled={actionBusy !== null}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-[13px] font-bold text-[#102342] ring-1 ring-[#D2E2F4] hover:bg-[#F7FBFF] disabled:opacity-60"
                      >
                        <RefreshCw
                          className={`h-3.5 w-3.5 ${actionBusy === 'refresh' ? 'animate-spin' : ''}`}
                          aria-hidden="true"
                        />
                        <span>Refresh Status</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Connected Sign-In Methods */}
            <div className="mt-5 border-t border-[#DCE8F6] pt-4.5">
              <h3 className="text-[14.5px] font-extrabold text-[#102342]">
                Connected Sign-In Methods
              </h3>
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <div className="flex items-center justify-between rounded-[14px] bg-[#F4F9FF] px-3.5 py-3">
                  <div className="flex items-center gap-2.5 text-[13.5px] font-semibold text-[#102342]">
                    <Mail className="h-4 w-4 text-[#128DF0]" aria-hidden="true" />
                    <span>Password</span>
                  </div>
                  <span className="text-[12.5px] font-bold text-[#4C6282]">
                    {providerSet.has('password') ? 'Connected' : 'Not set'}
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-[14px] bg-[#F4F9FF] px-3.5 py-3">
                  <div className="flex items-center gap-2.5 text-[13.5px] font-semibold text-[#102342]">
                    <GoogleLogoIcon className="h-4 w-4" />
                    <span>Google</span>
                  </div>
                  {providerSet.has('google.com') ? (
                    <span className="text-[12.5px] font-bold text-[#0F766E]">Connected</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void handleLink('google.com')}
                      disabled={actionBusy !== null}
                      className="cursor-pointer text-[12.5px] font-bold text-[#128DF0] hover:opacity-80 disabled:opacity-60"
                    >
                      {actionBusy === 'google.com' ? 'Linking...' : 'Link'}
                    </button>
                  )}
                </div>

                <div className="flex items-center justify-between rounded-[14px] bg-[#F4F9FF] px-3.5 py-3">
                  <div className="flex items-center gap-2.5 text-[13.5px] font-semibold text-[#102342]">
                    <AppleLogoIcon className="h-4 w-4 text-[#0B0F19]" />
                    <span>Apple</span>
                  </div>
                  {providerSet.has('apple.com') ? (
                    <span className="text-[12.5px] font-bold text-[#0F766E]">Connected</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void handleLink('apple.com')}
                      disabled={actionBusy !== null}
                      className="cursor-pointer text-[12.5px] font-bold text-[#128DF0] hover:opacity-80 disabled:opacity-60"
                    >
                      {actionBusy === 'apple.com' ? 'Linking...' : 'Link'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* 2. My Wish List Section */}
          <section aria-labelledby="profile-wishlist-heading" className="neu-surface rounded-[24px] p-5 sm:rounded-[28px] sm:p-7">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Heart className="h-5 w-5 text-[#128DF0]" fill="#128DF0" aria-hidden="true" />
                <h2 id="profile-wishlist-heading" className="text-[17px] font-extrabold text-[#102342] sm:text-[19px]">
                  My Wish List ({wishlistIds.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={onOpenExplore}
                className="cursor-pointer text-[13px] font-bold text-[#128DF0] hover:underline"
              >
                Explore More
              </button>
            </div>

            {wishlistLoading ? (
              <div className="mt-4 flex items-center justify-center gap-2 py-8 text-[13.5px] font-semibold text-[#4C6282]">
                <Loader2 className="h-4 w-4 animate-spin text-[#128DF0]" aria-hidden="true" />
                <span>Loading your saved templates...</span>
              </div>
            ) : wishlistedTemplates.length === 0 ? (
              <div className="mt-4 rounded-[18px] border border-[#DCEBFB] bg-[#F4F9FF]/80 p-6 text-center">
                <p className="text-[14px] font-extrabold text-[#102342]">Your wish list is empty</p>
                <p className="mt-1 text-[13px] font-medium text-[#4C6282]">
                  Tap the heart icon on any celebration template to save it to your wishlist.
                </p>
                <button
                  type="button"
                  onClick={onOpenExplore}
                  className="neu-btn-rect-primary mt-4 inline-flex items-center justify-center rounded-[12px] px-4 py-2 text-[13.5px] font-bold text-white"
                >
                  Explore Templates
                </button>
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                {wishlistedTemplates.map((template) => (
                  <div
                    key={template.id}
                    className="neu-card-compact flex items-center justify-between gap-3 rounded-[18px] p-3.5"
                  >
                    <div className="min-w-0 flex-1">
                      <span className="inline-block rounded-full bg-[#E3EFFC] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#0E69C7]">
                        {template.category}
                      </span>
                      <h3 className="mt-1 truncate text-[14.5px] font-extrabold text-[#102342]">
                        {template.title}
                      </h3>
                      <p className="mt-0.5 text-[13px] font-bold text-[#128DF0]">
                        ₹{template.priceInr}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      {onOpenTemplatePreview && (
                        <button
                          type="button"
                          onClick={() => onOpenTemplatePreview(template.id)}
                          className="cursor-pointer rounded-[10px] bg-white px-3 py-1.5 text-[12px] font-bold text-[#102342] ring-1 ring-[#D2E2F4] hover:bg-[#F7FBFF]"
                        >
                          Use Template
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => void handleToggleWishlist(template)}
                        aria-label={`Remove ${template.title} from wishlist`}
                        className="cursor-pointer rounded-[10px] p-2 text-rose-600 hover:bg-rose-50"
                      >
                        <Heart className="h-4 w-4 fill-rose-600" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 3. My Reminders Section */}
          <section aria-labelledby="profile-reminders-heading" className="neu-surface rounded-[24px] p-5 sm:rounded-[28px] sm:p-7">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Calendar className="h-5 w-5 text-[#128DF0]" aria-hidden="true" />
                <h2 id="profile-reminders-heading" className="text-[17px] font-extrabold text-[#102342] sm:text-[19px]">
                  My Reminders ({reminders.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={onBack}
                className="cursor-pointer text-[13px] font-bold text-[#128DF0] hover:underline"
              >
                Add Reminder
              </button>
            </div>

            {reminders.length === 0 ? (
              <div className="mt-4 rounded-[18px] border border-[#DCEBFB] bg-[#F4F9FF]/80 p-6 text-center">
                <p className="text-[14px] font-extrabold text-[#102342]">No upcoming reminders saved</p>
                <p className="mt-1 text-[13px] font-medium text-[#4C6282]">
                  Add reminders for birthdays and anniversaries from the homepage Coming Up section.
                </p>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {reminders.map((reminder) => (
                  <div
                    key={reminder.id}
                    className="neu-card-compact flex items-center justify-between gap-3 rounded-[18px] p-4"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[15px] font-extrabold text-[#102342]">
                          {reminder.title}
                        </span>
                        <span className="rounded-full bg-[#E2EEFC] px-2 py-0.5 text-[10.5px] font-bold text-[#0D63BC] uppercase">
                          {reminder.repeatFrequency ?? 'once'}
                        </span>
                      </div>
                      <p className="mt-1 flex items-center gap-2 text-[12.5px] font-semibold text-[#4C6282]">
                        <Calendar className="h-3.5 w-3.5 text-[#128DF0]" aria-hidden="true" />
                        <span>{reminder.dateLabel}</span>
                        <span>•</span>
                        <span>{reminder.notificationsEnabled ? 'Notifications On' : 'Notifications Off'}</span>
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingReminder(reminder)}
                        className="cursor-pointer rounded-[10px] bg-white px-3 py-1.5 text-[12px] font-bold text-[#102342] ring-1 ring-[#D2E2F4] hover:bg-[#F7FBFF]"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingReminderId(reminder.id)}
                        aria-label={`Delete reminder ${reminder.title}`}
                        className="cursor-pointer rounded-[10px] p-2 text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Edit Reminder Modal */}
          {editingReminder && (
            <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
              <div className="neu-surface w-full max-w-md rounded-[24px] p-6 shadow-2xl">
                <h3 className="text-[18px] font-extrabold text-[#102342]">Edit Reminder</h3>
                <form onSubmit={(e) => void handleSaveReminderEdit(e)} className="mt-4 space-y-4">
                  <div>
                    <label htmlFor="edit-rem-title" className="mb-1 block text-[13px] font-bold text-[#102342]">
                      Celebration Title / Person Name
                    </label>
                    <input
                      id="edit-rem-title"
                      type="text"
                      value={editingReminder.title}
                      onChange={(e) => setEditingReminder({...editingReminder, title: e.target.value})}
                      className="neu-input-shell w-full rounded-[12px] px-3.5 py-2.5 text-[14px] font-medium text-[#102342]"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="edit-rem-date" className="mb-1 block text-[13px] font-bold text-[#102342]">
                      Date (YYYY-MM-DD)
                    </label>
                    <input
                      id="edit-rem-date"
                      type="date"
                      value={editingReminder.eventDate ?? ''}
                      onChange={(e) => setEditingReminder({...editingReminder, eventDate: e.target.value})}
                      className="neu-input-shell w-full rounded-[12px] px-3.5 py-2.5 text-[14px] font-medium text-[#102342]"
                      required
                    />
                  </div>
                  <div className="flex items-center gap-3 pt-2">
                    <button
                      type="submit"
                      disabled={actionBusy !== null}
                      className="neu-btn-rect-primary cursor-pointer rounded-[12px] px-4 py-2 text-[13.5px] font-bold text-white"
                    >
                      Save Reminder
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingReminder(null)}
                      className="cursor-pointer rounded-[12px] px-3.5 py-2 text-[13.5px] font-bold text-[#4C6282] hover:bg-[#EAF3FC]"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Delete Reminder Confirmation Modal */}
          {deletingReminderId && (
            <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
              <div className="neu-surface w-full max-w-md rounded-[24px] p-6 shadow-2xl text-center">
                <h3 className="text-[18px] font-extrabold text-[#102342]">Delete Reminder?</h3>
                <p className="mt-2 text-[13.5px] font-medium text-[#4C6282]">
                  Are you sure you want to delete this reminder? This will also remove it from your Coming Up homepage reminders.
                </p>
                <div className="mt-5 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => void handleDeleteReminder(deletingReminderId)}
                    disabled={actionBusy !== null}
                    className="cursor-pointer rounded-[12px] bg-rose-600 px-5 py-2.5 text-[13.5px] font-bold text-white hover:bg-rose-700"
                  >
                    Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingReminderId(null)}
                    className="cursor-pointer rounded-[12px] bg-white px-4 py-2.5 text-[13.5px] font-bold text-[#102342] ring-1 ring-[#D2E2F4]"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 4. Notifications & Preferences Section */}
          <section aria-labelledby="profile-notifications-heading" className="neu-surface rounded-[24px] p-5 sm:rounded-[28px] sm:p-7">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Bell className="h-5 w-5 text-[#128DF0]" aria-hidden="true" />
                <h2 id="profile-notifications-heading" className="text-[17px] font-extrabold text-[#102342] sm:text-[19px]">
                  Notifications &amp; Reminders
                </h2>
              </div>
              <button
                type="button"
                onClick={() => void handleToggleMasterNotifications()}
                aria-pressed={masterNotificationsEnabled}
                className={`relative inline-flex h-7 w-13 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 ease-in-out ${
                  masterNotificationsEnabled ? 'bg-[#128DF0]' : 'bg-[#CBDCF0]'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-250 ease-in-out ${
                    masterNotificationsEnabled ? 'translate-x-7' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
            <p className="mt-2 text-[13px] font-medium text-[#4C6282]">
              {masterNotificationsEnabled
                ? 'Reminder alerts and upcoming celebration notifications are active.'
                : 'Reminder alerts are currently paused.'}
            </p>
            <div className="mt-3 text-[12px] font-semibold text-[#5B7394]">
              Browser Permission: <span className="capitalize">{browserPermission.permission}</span>
              {!browserPermission.supported && ' (Unsupported on this browser)'}
            </div>
          </section>

          {/* Quick Links */}
          <div className="grid grid-cols-2 gap-3.5">
            <NeumorphicPressable
              type="button"
              onActivate={onOpenMoments}
              className="neu-card-compact neu-interactive flex items-center justify-center gap-2.5 rounded-[18px] px-4 py-4 text-[14.5px] font-bold text-[#102342]"
            >
              <Heart className="h-4 w-4 text-[#128DF0]" fill="#128DF0" aria-hidden="true" />
              <span>My Moments</span>
            </NeumorphicPressable>
            <NeumorphicPressable
              type="button"
              onActivate={onOpenExplore}
              className="neu-card-compact neu-interactive flex items-center justify-center gap-2.5 rounded-[18px] px-4 py-4 text-[14.5px] font-bold text-[#102342]"
            >
              <Compass className="h-4 w-4 text-[#128DF0]" aria-hidden="true" />
              <span>Explore</span>
            </NeumorphicPressable>
          </div>

          {/* Let's Keep Celebrating! Banner Section */}
          <section className="neu-surface rounded-[24px] p-6 text-center sm:rounded-[28px] sm:p-8">
            <h2 className="text-[20px] font-extrabold text-[#102342] sm:text-[23px]">
              Let&apos;s keep celebrating!
            </h2>
            <p className="mt-1 text-[13.5px] font-medium text-[#4C6282] sm:text-[14.5px]">
              Create more magical moments for your loved ones.
            </p>
            <NeumorphicPressable
              type="button"
              onActivate={onOpenExplore}
              className="neu-cta-primary mx-auto mt-5 inline-flex min-h-[46px] items-center justify-center rounded-full px-6 text-[15px] font-extrabold text-white"
            >
              Explore Templates
            </NeumorphicPressable>
          </section>

          {/* Logout & Account Deletion */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <NeumorphicPressable
              type="button"
              onActivate={() => void handleLogout()}
              disabled={actionBusy !== null}
              className="neu-social-btn flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-[16px] px-5 py-3 text-[14.5px] font-bold text-[#102342]"
            >
              <LogOut className="h-4 w-4 text-[#128DF0]" aria-hidden="true" />
              <span>Log Out</span>
            </NeumorphicPressable>

            <button
              type="button"
              onClick={() => setIsDeleteModalOpen(true)}
              className="flex min-h-[48px] items-center justify-center gap-1.5 rounded-[16px] px-5 py-3 text-[14px] font-bold text-rose-600 hover:bg-rose-50"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>Delete Account</span>
            </button>
          </div>
        </main>
      </div>

      {/* Delete Account Modal */}
      {isDeleteModalOpen && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="neu-surface w-full max-w-md rounded-[24px] p-6 shadow-2xl text-center">
            <h3 className="text-[18px] font-extrabold text-[#102342]">Delete Account?</h3>
            <p className="mt-2 text-[13.5px] font-medium text-[#4C6282]">
              This action is permanent and cannot be undone. Type <span className="font-bold text-[#102342]">DELETE</span> below to confirm.
            </p>
            <input
              type="text"
              value={deleteConfirmationText}
              onChange={(e) => setDeleteConfirmationText(e.target.value)}
              placeholder="Type DELETE"
              className="neu-input-shell mx-auto mt-4 w-full max-w-xs rounded-[12px] px-3.5 py-2.5 text-center text-[14px] font-bold text-[#102342]"
            />
            <div className="mt-5 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => void handleDeleteAccount()}
                disabled={actionBusy !== null || deleteConfirmationText.trim().toUpperCase() !== 'DELETE'}
                className="cursor-pointer rounded-[12px] bg-rose-600 px-5 py-2.5 text-[13.5px] font-bold text-white hover:bg-rose-700 disabled:opacity-50"
              >
                Delete Account
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsDeleteModalOpen(false);
                  setDeleteConfirmationText('');
                }}
                className="cursor-pointer rounded-[12px] bg-white px-4 py-2.5 text-[13.5px] font-bold text-[#102342] ring-1 ring-[#D2E2F4]"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
