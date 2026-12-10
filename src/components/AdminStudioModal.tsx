import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  KeyRound,
  Lock,
  LogOut,
  Pencil,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { GalleryItem, ServiceCategoryId } from '../data/studioData';
import {
  buildExifFromDraft,
  createEmptyGalleryDraft,
  GALLERY_CATEGORY_OPTIONS,
  GalleryItemEditorFields,
  galleryItemToDraft,
  type GalleryItemDraft,
} from './GalleryItemEditorFields';
import {
  DEFAULT_STUDIO_CONTENT,
  isSafeImageUrl,
  type HeroMediaConfig,
  type StudioContent,
} from '../lib/studioStore';
import {
  ADMIN_EMAIL,
  isSupabaseConfigured,
  supabase,
  uploadStudioImage,
} from '../lib/supabase';

interface AdminStudioModalProps {
  open: boolean;
  onClose: () => void;
  content: StudioContent;
  onSaveContent: (next: StudioContent) => Promise<void>;
}

type AuthGateState =
  | 'checking'
  | 'signed_out'
  | 'needs_mfa_enroll'
  | 'needs_mfa_verify'
  | 'verified';

type AdminTab = 'gallery' | 'services' | 'hero' | 'security';

const FOCAL_OPTIONS = [
  { label: 'Top Focus', value: 'center top' },
  { label: 'Upper Center', value: 'center 25%' },
  { label: 'Center Focus', value: 'center center' },
  { label: 'Bottom Focus', value: 'center bottom' },
  { label: 'Left Focus', value: 'left center' },
  { label: 'Right Focus', value: 'right center' },
];

// Auto sign-out after 3.5 minutes of inactivity
const INACTIVITY_TIMEOUT_MS = 3.5 * 60 * 1000;

export function AdminStudioModal({
  open,
  onClose,
  content,
  onSaveContent,
}: AdminStudioModalProps) {
  const [authState, setAuthState] = useState<AuthGateState>(
    isSupabaseConfigured ? 'checking' : 'signed_out'
  );
  const [signedInEmail, setSignedInEmail] = useState('');
  const [activeTab, setActiveTab] = useState<AdminTab>('gallery');

  // Auth & MFA form states
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  // TOTP Authenticator state
  const [totpFactorId, setTotpFactorId] = useState('');
  const [totpQrCode, setTotpQrCode] = useState('');
  const [totpSecret, setTotpSecret] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [secretCopied, setSecretCopied] = useState(false);

  // Workspace feedback
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Gallery add form & inline editor
  const [newGalleryDraft, setNewGalleryDraft] = useState<GalleryItemDraft>(
    () => createEmptyGalleryDraft()
  );
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editGalleryDraft, setEditGalleryDraft] = useState<GalleryItemDraft | null>(null);

  // Services draft editor
  const [selectedServiceId, setSelectedServiceId] = useState<ServiceCategoryId>('weddings');
  const [serviceImageUrl, setServiceImageUrl] = useState('');
  const [serviceTagline, setServiceTagline] = useState('');
  const [serviceDescription, setServiceDescription] = useState('');
  const [serviceObjectPos, setServiceObjectPos] = useState('center 25%');

  // Hero draft editor
  const [heroDraft, setHeroDraft] = useState<HeroMediaConfig>(content.hero);

  const flashStatus = (msg: string) => {
    setErrorMessage('');
    setStatusMessage(msg);
    window.setTimeout(() => {
      setStatusMessage((prev) => (prev === msg ? '' : prev));
    }, 3500);
  };

  const flashError = (msg: string) => {
    setStatusMessage('');
    setErrorMessage(msg);
  };

  // Sync local service draft whenever selected service or remote content updates
  useEffect(() => {
    const found = content.services.find((s) => s.id === selectedServiceId) ?? content.services[0];
    if (found) {
      setServiceImageUrl(found.image);
      setServiceTagline(found.tagline);
      setServiceDescription(found.description);
      setServiceObjectPos(found.objectPosition ?? 'center 25%');
    }
  }, [selectedServiceId, content.services]);

  useEffect(() => {
    setHeroDraft(content.hero);
  }, [content.hero]);

  const startTotpEnrollment = useCallback(async () => {
    if (!supabase) return;
    setAuthError('');
    setAuthBusy(true);
    try {
      // Remove any stale unverified TOTP factors so enrollment stays clean
      const { data: existingFactors } = await supabase.auth.mfa.listFactors();
      const unverifiedTotp = (existingFactors?.all ?? []).filter(
        (f) => f.factor_type === 'totp' && f.status !== 'verified'
      );
      for (const stale of unverifiedTotp) {
        await supabase.auth.mfa.unenroll({ factorId: stale.id });
      }

      const { data, error } = await supabase.auth.mfa.enroll({
        factorType: 'totp',
        friendlyName: 'Deer Stories Authenticator',
        issuer: 'Deer Stories',
      });

      if (error || !data) {
        setAuthError(
          error?.message ||
            'Could not start Authenticator setup. Please verify two-factor authentication is enabled.'
        );
        return;
      }

      setTotpFactorId(data.id);
      setTotpQrCode(
        data.totp.qr_code.startsWith('data:image/svg+xml') ? data.totp.qr_code : ''
      );
      setTotpSecret(data.totp.secret);
      setTotpCode('');
      setAuthState('needs_mfa_enroll');
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const evaluateAuthSession = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthState('signed_out');
      return;
    }

    setAuthState('checking');
    setAuthError('');

    const { data: userData } = await supabase.auth.getUser();
    const user = userData?.user;
    if (!user) {
      setSignedInEmail('');
      setAuthState('signed_out');
      return;
    }

    const email = (user.email ?? '').toLowerCase();
    if (email !== ADMIN_EMAIL) {
      await supabase.auth.signOut();
      setSignedInEmail('');
      setAuthError('This account is not authorized for Deer Stories Studio Admin.');
      setAuthState('signed_out');
      return;
    }

    setSignedInEmail(user.email ?? ADMIN_EMAIL);

    const [{ data: aalData }, { data: factorsData }] = await Promise.all([
      supabase.auth.mfa.getAuthenticatorAssuranceLevel(),
      supabase.auth.mfa.listFactors(),
    ]);

    const verifiedTotp = (factorsData?.totp ?? []).find((f) => f.status === 'verified');

    if (aalData?.currentLevel === 'aal2' && verifiedTotp) {
      setTotpFactorId(verifiedTotp.id);
      setAuthState('verified');
      return;
    }

    if (verifiedTotp) {
      setTotpFactorId(verifiedTotp.id);
      setTotpCode('');
      setAuthState('needs_mfa_verify');
      return;
    }

    await startTotpEnrollment();
  }, [startTotpEnrollment]);

  useEffect(() => {
    if (open) {
      void evaluateAuthSession();
    }
  }, [open, evaluateAuthSession]);

  // Auto-logout after 3.5 minutes of user inactivity whenever an admin session is active
  useEffect(() => {
    if (!supabase) return;
    const hasActiveSession =
      authState === 'verified' ||
      authState === 'needs_mfa_verify' ||
      authState === 'needs_mfa_enroll';
    if (!hasActiveSession) return;

    let idleTimer: number | undefined;

    const triggerIdleLogout = () => {
      void (async () => {
        if (supabase) {
          await supabase.auth.signOut();
        }
        setSignedInEmail('');
        setEmailInput('');
        setPasswordInput('');
        setTotpFactorId('');
        setTotpQrCode('');
        setTotpSecret('');
        setTotpCode('');
        setAuthState('signed_out');
        setAuthError('Signed out automatically after inactivity.');
      })();
    };

    const resetIdleTimer = () => {
      if (idleTimer !== undefined) {
        window.clearTimeout(idleTimer);
      }
      idleTimer = window.setTimeout(triggerIdleLogout, INACTIVITY_TIMEOUT_MS);
    };

    const activityEvents: (keyof WindowEventMap)[] = [
      'mousemove',
      'mousedown',
      'keydown',
      'touchstart',
      'scroll',
      'click',
    ];

    resetIdleTimer();
    for (const evt of activityEvents) {
      window.addEventListener(evt, resetIdleTimer, { passive: true });
    }

    return () => {
      if (idleTimer !== undefined) {
        window.clearTimeout(idleTimer);
      }
      for (const evt of activityEvents) {
        window.removeEventListener(evt, resetIdleTimer);
      }
    };
  }, [authState]);

  if (!open) return null;

  const handlePasswordSignIn = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      setAuthError('Sign-in is not available in this preview environment.');
      return;
    }
    setAuthError('');
    setAuthBusy(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: emailInput.trim(),
        password: passwordInput,
      });

      if (error) {
        setAuthError(error.message);
        return;
      }

      setPasswordInput('');
      await evaluateAuthSession();
    } finally {
      setAuthBusy(false);
    }
  };

  const handleVerifyTotp = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase || !totpFactorId) return;

    const cleanCode = totpCode.replace(/\s+/g, '');
    if (!/^\d{6}$/.test(cleanCode)) {
      setAuthError('Enter the 6-digit code shown in your Authenticator app.');
      return;
    }

    setAuthError('');
    setAuthBusy(true);
    try {
      const { error } = await supabase.auth.mfa.challengeAndVerify({
        factorId: totpFactorId,
        code: cleanCode,
      });

      if (error) {
        setAuthError('Invalid or expired 6-digit code. Wait for the next code and try again.');
        return;
      }

      setTotpCode('');
      setTotpQrCode('');
      setTotpSecret('');
      setAuthState('verified');
      flashStatus('Authenticator verified. Real-time sync is active.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setSignedInEmail('');
    setEmailInput('');
    setPasswordInput('');
    setTotpFactorId('');
    setTotpQrCode('');
    setTotpSecret('');
    setTotpCode('');
    setAuthState('signed_out');
  };

  const handleRelinkAuthenticator = async () => {
    if (!supabase || !totpFactorId) return;
    setIsSaving(true);
    try {
      const { error } = await supabase.auth.mfa.unenroll({ factorId: totpFactorId });
      if (error) {
        flashError(error.message);
        return;
      }
      await startTotpEnrollment();
    } finally {
      setIsSaving(false);
    }
  };

  const commitContent = async (next: StudioContent, successText: string) => {
    setIsSaving(true);
    setErrorMessage('');
    try {
      await onSaveContent(next);
      flashStatus(successText);
    } catch (err) {
      flashError(
        err instanceof Error
          ? err.message
          : 'Could not save changes. Please check your connection and session.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleNewGalleryUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsSaving(true);
    setErrorMessage('');
    try {
      const publicUrl = await uploadStudioImage(file, 'gallery');
      setNewGalleryDraft((prev) => ({ ...prev, image: publicUrl }));
      flashStatus('Uploaded to cloud storage. Add a title and click Publish Photo.');
    } catch (err) {
      flashError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setIsSaving(false);
      e.target.value = '';
    }
  };

  const handleAddGalleryItem = async (e: FormEvent) => {
    e.preventDefault();
    if (!newGalleryDraft.title.trim()) {
      flashError('Please enter a story title.');
      return;
    }
    if (!isSafeImageUrl(newGalleryDraft.image)) {
      flashError('Please upload a photograph or paste a valid https:// image link.');
      return;
    }

    const catLabel =
      GALLERY_CATEGORY_OPTIONS.find((c) => c.id === newGalleryDraft.category)?.label ?? 'Weddings';

    const newItem: GalleryItem = {
      id: `story-${Date.now()}`,
      title: newGalleryDraft.title.trim().slice(0, 140),
      category: newGalleryDraft.category,
      categoryLabel: catLabel,
      location: newGalleryDraft.location.trim().slice(0, 80),
      year: (newGalleryDraft.year.trim() || String(new Date().getFullYear())).slice(0, 10),
      storyLead: newGalleryDraft.storyLead.trim().slice(0, 480),
      image: newGalleryDraft.image.trim(),
      imageAlt: `${newGalleryDraft.title.trim()} — ${catLabel} by Deer Stories`,
      objectPosition: newGalleryDraft.objectPosition || 'center top',
      spanClass: 'lg:col-span-6',
      aspectClass: 'aspect-[4/3]',
      exif: buildExifFromDraft(newGalleryDraft),
    };

    await commitContent(
      { ...content, gallery: [newItem, ...content.gallery] },
      'Published live to all devices.'
    );
    setNewGalleryDraft(createEmptyGalleryDraft());
  };

  const handleStartEditGalleryItem = (item: GalleryItem) => {
    if (editingItemId === item.id) {
      setEditingItemId(null);
      setEditGalleryDraft(null);
      return;
    }
    setErrorMessage('');
    setEditingItemId(item.id);
    setEditGalleryDraft(galleryItemToDraft(item));
  };

  const handleCancelEditGalleryItem = () => {
    setEditingItemId(null);
    setEditGalleryDraft(null);
  };

  const handleEditGalleryUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsSaving(true);
    setErrorMessage('');
    try {
      const publicUrl = await uploadStudioImage(file, 'gallery');
      setEditGalleryDraft((prev) => (prev ? { ...prev, image: publicUrl } : prev));
      flashStatus('Replacement photo uploaded. Click Save Changes to publish.');
    } catch (err) {
      flashError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setIsSaving(false);
      e.target.value = '';
    }
  };

  const handleSaveEditGalleryItem = async (itemId: string) => {
    if (!editGalleryDraft) return;
    if (!editGalleryDraft.title.trim()) {
      flashError('Please enter a story title before saving.');
      return;
    }
    if (!isSafeImageUrl(editGalleryDraft.image)) {
      flashError('Please upload a photograph or enter a valid https:// image link.');
      return;
    }

    const catLabel =
      GALLERY_CATEGORY_OPTIONS.find((c) => c.id === editGalleryDraft.category)?.label ?? 'Weddings';

    const nextGallery = content.gallery.map((item) =>
      item.id === itemId
        ? {
            ...item,
            title: editGalleryDraft.title.trim().slice(0, 140),
            category: editGalleryDraft.category,
            categoryLabel: catLabel,
            location: editGalleryDraft.location.trim().slice(0, 80),
            year: editGalleryDraft.year.trim().slice(0, 10),
            storyLead: editGalleryDraft.storyLead.trim().slice(0, 480),
            image: editGalleryDraft.image.trim(),
            imageAlt: `${editGalleryDraft.title.trim()} — ${catLabel} by Deer Stories`,
            objectPosition: editGalleryDraft.objectPosition || 'center top',
            exif: buildExifFromDraft(editGalleryDraft),
          }
        : item
    );

    setIsSaving(true);
    setErrorMessage('');
    try {
      await onSaveContent({ ...content, gallery: nextGallery });
      setEditingItemId(null);
      setEditGalleryDraft(null);
      flashStatus('Photo details saved and synced live.');
    } catch (err) {
      flashError(
        err instanceof Error
          ? err.message
          : 'Could not save changes. Please check your connection and session.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleReplaceGalleryPhoto = async (itemId: string, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsSaving(true);
    setErrorMessage('');
    try {
      const publicUrl = await uploadStudioImage(file, 'gallery');
      const nextGallery = content.gallery.map((item) =>
        item.id === itemId ? { ...item, image: publicUrl } : item
      );
      await onSaveContent({ ...content, gallery: nextGallery });
      if (editingItemId === itemId) {
        setEditGalleryDraft((prev) => (prev ? { ...prev, image: publicUrl } : prev));
      }
      flashStatus('Photo replaced and synced live.');
    } catch (err) {
      flashError(err instanceof Error ? err.message : 'Could not replace photo.');
    } finally {
      setIsSaving(false);
      e.target.value = '';
    }
  };

  const handleMoveGalleryItem = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= content.gallery.length) return;
    const next = [...content.gallery];
    const [moved] = next.splice(index, 1);
    next.splice(targetIndex, 0, moved);
    await commitContent({ ...content, gallery: next }, 'Gallery order synced live.');
  };

  const handleDeleteGalleryItem = async (itemId: string) => {
    if (content.gallery.length <= 1) {
      flashError('Keep at least one photograph in the gallery.');
      return;
    }
    if (editingItemId === itemId) {
      setEditingItemId(null);
      setEditGalleryDraft(null);
    }
    const next = content.gallery.filter((item) => item.id !== itemId);
    await commitContent({ ...content, gallery: next }, 'Photo removed across all devices.');
  };

  const handleServiceUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsSaving(true);
    setErrorMessage('');
    try {
      const publicUrl = await uploadStudioImage(file, 'services');
      setServiceImageUrl(publicUrl);
      const nextServices = content.services.map((s) =>
        s.id === selectedServiceId ? { ...s, image: publicUrl } : s
      );
      await onSaveContent({ ...content, services: nextServices });
      flashStatus('Service photo uploaded and published live.');
    } catch (err) {
      flashError(err instanceof Error ? err.message : 'Service photo upload failed.');
    } finally {
      setIsSaving(false);
      e.target.value = '';
    }
  };

  const handleSaveServiceDetails = async (e: FormEvent) => {
    e.preventDefault();
    if (!isSafeImageUrl(serviceImageUrl)) {
      flashError('Enter a valid https:// image URL or upload a photo.');
      return;
    }
    const nextServices = content.services.map((s) =>
      s.id === selectedServiceId
        ? {
            ...s,
            image: serviceImageUrl.trim(),
            tagline: serviceTagline.trim().slice(0, 180),
            description: serviceDescription.trim().slice(0, 600),
            objectPosition: serviceObjectPos,
          }
        : s
    );
    await commitContent({ ...content, services: nextServices }, 'Service details synced live.');
  };

  const handleHeroUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsSaving(true);
    setErrorMessage('');
    try {
      const publicUrl = await uploadStudioImage(file, 'hero');
      const nextHero = { ...heroDraft, image: publicUrl };
      setHeroDraft(nextHero);
      await onSaveContent({ ...content, hero: nextHero });
      flashStatus('Hero image uploaded and published live.');
    } catch (err) {
      flashError(err instanceof Error ? err.message : 'Hero upload failed.');
    } finally {
      setIsSaving(false);
      e.target.value = '';
    }
  };

  const handleSaveHeroDetails = async (e: FormEvent) => {
    e.preventDefault();
    if (!isSafeImageUrl(heroDraft.image)) {
      flashError('Enter a valid https:// image URL or upload a hero photo.');
      return;
    }
    await commitContent(
      {
        ...content,
        hero: {
          ...heroDraft,
          image: heroDraft.image.trim(),
          featuredLabel: heroDraft.featuredLabel.trim().slice(0, 100),
          featuredTitle: heroDraft.featuredTitle.trim().slice(0, 140),
        },
      },
      'Hero section synced live.'
    );
  };

  const handleCopySecret = async () => {
    if (!totpSecret) return;
    try {
      await navigator.clipboard.writeText(totpSecret);
      setSecretCopied(true);
      window.setTimeout(() => setSecretCopied(false), 2400);
    } catch {
      setSecretCopied(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Deer Stories Studio Admin"
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl max-h-[92vh] bg-[#0C0C10] border border-white/15 rounded-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-5 sm:px-7 py-4 border-b border-white/[0.08] flex items-center justify-between gap-4 bg-[#101015]">
          <div>
            <p className="text-xs text-[#D8B26E] font-medium">Deer Stories</p>
            <h2 className="font-serif text-2xl text-[#F5F4F0] leading-tight">Studio Admin</h2>
          </div>

          <div className="flex items-center gap-3">
            {statusMessage && (
              <span className="hidden sm:inline text-xs text-[#D8B26E]">{statusMessage}</span>
            )}
            {authState === 'verified' && (
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 text-xs text-[#C7C4BC] hover:text-[#F5F4F0] border border-white/12 rounded-lg transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Studio Admin"
              className="w-10 h-10 rounded-lg border border-white/15 text-[#E5E3DC] hover:bg-white/10 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* STATE 1: CHECKING SESSION */}
        {authState === 'checking' && (
          <div className="p-12 text-center text-sm text-[#9C9A93]">
            Checking studio authentication...
          </div>
        )}

        {/* STATE 3: USER ID + PASSWORD SIGN-IN */}
        {authState === 'signed_out' && (
          <div className="p-6 sm:p-12 flex flex-col items-center justify-center text-center flex-1">
            <div className="w-12 h-12 rounded-full bg-[#15151B] border border-white/10 flex items-center justify-center text-[#D8B26E] mb-5">
              <Lock className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-3xl text-[#F5F4F0]">Admin Sign-In</h3>

            <form
              onSubmit={handlePasswordSignIn}
              className="mt-7 w-full max-w-sm space-y-4 text-left"
            >
              <div>
                <label htmlFor="admin-user-id" className="block text-xs text-[#C7C4BC] mb-1.5">
                  User ID
                </label>
                <input
                  id="admin-user-id"
                  type="email"
                  required
                  autoFocus
                  autoComplete="username"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="Enter your user ID"
                  className="w-full min-h-[44px] px-4 py-2.5 text-sm rounded-lg bg-[#070709] border border-white/15 text-[#F5F4F0] placeholder:text-[#66645F] focus:outline-none focus:border-[#D8B26E]"
                />
              </div>
              <div>
                <label htmlFor="admin-password" className="block text-xs text-[#C7C4BC] mb-1.5">
                  Password
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full min-h-[44px] px-4 py-2.5 text-sm rounded-lg bg-[#070709] border border-white/15 text-[#F5F4F0] placeholder:text-[#66645F] focus:outline-none focus:border-[#D8B26E]"
                />
              </div>

              {authError && <p className="text-xs text-[#F4A6A6]">{authError}</p>}

              <button
                type="submit"
                disabled={authBusy}
                className="w-full min-h-[46px] px-5 py-2.5 text-sm font-semibold text-[#070709] bg-[#D8B26E] hover:bg-[#E4C284] disabled:opacity-50 rounded-lg transition-colors cursor-pointer"
              >
                {authBusy ? 'Signing In...' : 'Sign In'}
              </button>
            </form>
          </div>
        )}

        {/* STATE 4: FIRST-TIME AUTHENTICATOR APP ENROLLMENT (QR CODE) */}
        {authState === 'needs_mfa_enroll' && (
          <div className="p-6 sm:p-10 flex flex-col items-center justify-center text-center flex-1 overflow-y-auto">
            <div className="w-12 h-12 rounded-full bg-[#15151B] border border-white/10 flex items-center justify-center text-[#D8B26E] mb-4">
              <KeyRound className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-3xl text-[#F5F4F0]">Link Your Authenticator App</h3>
            <p className="mt-2 text-sm text-[#9C9A93] max-w-lg leading-relaxed">
              Scan this QR code in <strong>Google Authenticator</strong>,{' '}
              <strong>Microsoft Authenticator</strong>, or <strong>Authy</strong>, then enter the
              6-digit code below to lock Studio Admin to your phone.
            </p>

            {totpQrCode && (
              <div className="mt-5 p-4 rounded-xl bg-white inline-block">
                <img
                  src={totpQrCode}
                  alt="Scan with your Authenticator app"
                  className="w-44 h-44 object-contain"
                />
              </div>
            )}

            {totpSecret && (
              <div className="mt-4 flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#111116] border border-white/10 text-xs">
                <span className="text-[#9C9A93]">Manual key:</span>
                <code className="font-mono text-[#D8B26E] select-all">{totpSecret}</code>
                <button
                  type="button"
                  onClick={handleCopySecret}
                  className="ml-1 text-[#C7C4BC] hover:text-[#F5F4F0] cursor-pointer"
                  aria-label="Copy setup key"
                >
                  {secretCopied ? <Check className="w-3.5 h-3.5 text-[#D8B26E]" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            )}

            <form onSubmit={handleVerifyTotp} className="mt-6 w-full max-w-xs space-y-3">
              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={totpCode}
                onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ''))}
                placeholder="000000"
                className="w-full min-h-[46px] px-4 py-2.5 text-center font-mono text-xl tracking-[0.4em] rounded-lg bg-[#070709] border border-white/15 text-[#F5F4F0] placeholder:text-[#44423E] focus:outline-none focus:border-[#D8B26E]"
              />
              {authError && <p className="text-xs text-[#F4A6A6]">{authError}</p>}
              <button
                type="submit"
                disabled={authBusy}
                className="w-full min-h-[46px] px-5 py-2.5 text-sm font-semibold text-[#070709] bg-[#D8B26E] hover:bg-[#E4C284] disabled:opacity-50 rounded-lg transition-colors cursor-pointer"
              >
                {authBusy ? 'Verifying...' : 'Activate Authenticator & Enter'}
              </button>
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full py-2 text-xs text-[#9C9A93] hover:text-[#F5F4F0] cursor-pointer"
              >
                Cancel &amp; Sign Out
              </button>
            </form>
          </div>
        )}

        {/* STATE 5: RETURNING 6-DIGIT AUTHENTICATOR CHALLENGE */}
        {authState === 'needs_mfa_verify' && (
          <div className="p-6 sm:p-12 flex flex-col items-center justify-center text-center flex-1">
            <div className="w-12 h-12 rounded-full bg-[#15151B] border border-white/10 flex items-center justify-center text-[#D8B26E] mb-5">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-3xl text-[#F5F4F0]">Authenticator Verification</h3>
            <p className="mt-2 text-sm text-[#9C9A93] max-w-md leading-relaxed">
              Signed in as <span className="text-[#E5E3DC]">{signedInEmail}</span>. Enter the
              current 6-digit code from your Authenticator app to unlock live publishing.
            </p>

            <form onSubmit={handleVerifyTotp} className="mt-6 w-full max-w-xs space-y-3.5">
              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                autoFocus
                maxLength={6}
                value={totpCode}
                onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ''))}
                placeholder="000000"
                className="w-full min-h-[48px] px-4 py-2.5 text-center font-mono text-xl tracking-[0.4em] rounded-lg bg-[#070709] border border-white/15 text-[#F5F4F0] placeholder:text-[#44423E] focus:outline-none focus:border-[#D8B26E]"
              />
              {authError && <p className="text-xs text-[#F4A6A6]">{authError}</p>}
              <button
                type="submit"
                disabled={authBusy}
                className="w-full min-h-[46px] px-5 py-2.5 text-sm font-semibold text-[#070709] bg-[#D8B26E] hover:bg-[#E4C284] disabled:opacity-50 rounded-lg transition-colors cursor-pointer"
              >
                {authBusy ? 'Verifying...' : 'Verify 6-Digit Code'}
              </button>
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full py-2 text-xs text-[#9C9A93] hover:text-[#F5F4F0] cursor-pointer"
              >
                Use Another Account
              </button>
            </form>
          </div>
        )}

        {/* STATE 6: VERIFIED AAL2 REAL-TIME ADMIN STUDIO */}
        {authState === 'verified' && (
          <>
            <div className="px-5 sm:px-7 py-3 border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-3 bg-[#0E0E13]">
              <div
                role="tablist"
                aria-label="Admin sections"
                className="flex flex-wrap items-center gap-1 p-1 bg-[#070709] border border-white/[0.08] rounded-xl"
              >
                {(
                  [
                    { id: 'gallery', label: `Gallery (${content.gallery.length})` },
                    { id: 'services', label: 'Services (6)' },
                    { id: 'hero', label: 'Hero Banner' },
                    { id: 'security', label: 'Security & 2FA' },
                  ] as { id: AdminTab; label: string }[]
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`min-h-[38px] px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                      activeTab === tab.id
                        ? 'bg-[#D8B26E] text-[#070709]'
                        : 'text-[#B8B5AD] hover:text-[#F5F4F0]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <span className="text-xs text-[#9C9A93]">
                {isSaving ? 'Saving changes...' : 'Live Sync Active'}
              </span>
            </div>

            {(errorMessage || statusMessage) && (
              <div
                className={`px-5 sm:px-7 py-2.5 border-b text-xs ${
                  errorMessage
                    ? 'bg-[#281515] border-[#F4A6A6]/25 text-[#F4A6A6]'
                    : 'bg-[#161510] border-[#D8B26E]/25 text-[#D8B26E]'
                }`}
              >
                {errorMessage || statusMessage}
              </div>
            )}

            <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-8">
              {/* TAB 1: GALLERY */}
              {activeTab === 'gallery' && (
                <div className="space-y-8">
                  <form
                    onSubmit={handleAddGalleryItem}
                    className="p-5 sm:p-6 rounded-xl bg-[#111116] border border-white/[0.09] space-y-5"
                  >
                    <div>
                      <h3 className="font-serif text-2xl text-[#F5F4F0]">Add New Photograph</h3>
                      <p className="text-xs text-[#9C9A93] mt-0.5">
                        Upload photos from your device, set crop alignment and optional details, and
                        publish immediately across all devices.
                      </p>
                    </div>

                    <GalleryItemEditorFields
                      mode="add"
                      draft={newGalleryDraft}
                      isBusy={isSaving}
                      onChange={setNewGalleryDraft}
                      onUploadFile={handleNewGalleryUpload}
                    />

                    <div className="pt-2 border-t border-white/[0.07] flex items-center justify-end">
                      <button
                        type="submit"
                        disabled={isSaving}
                        className="inline-flex items-center gap-2 min-h-[42px] px-5 py-2 text-sm font-semibold text-[#070709] bg-[#D8B26E] hover:bg-[#E4C284] disabled:opacity-50 rounded-lg transition-colors cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Publish Photo to Live Gallery</span>
                      </button>
                    </div>
                  </form>

                  <div className="space-y-3">
                    <h3 className="font-serif text-2xl text-[#F5F4F0]">
                      Live Gallery ({content.gallery.length})
                    </h3>
                    <div className="divide-y divide-white/[0.08] border border-white/[0.08] rounded-xl overflow-hidden bg-[#101015]">
                      {content.gallery.map((item, idx) => {
                        const isEditing = editingItemId === item.id && editGalleryDraft !== null;

                        return (
                          <div key={item.id} className="transition-colors">
                            <div className="p-4 flex flex-col sm:flex-row sm:items-center gap-4">
                              <img
                                src={item.image}
                                alt={item.imageAlt}
                                referrerPolicy="no-referrer"
                                className="w-full sm:w-28 h-20 object-cover rounded-lg border border-white/10 shrink-0"
                                style={{ objectPosition: item.objectPosition || 'center top' }}
                              />

                              <div className="flex-1 min-w-0">
                                <p className="text-xs text-[#D8B26E]">
                                  {item.categoryLabel}
                                  {item.location?.trim() ? ` · ${item.location}` : ''}
                                  {item.year?.trim() ? ` · ${item.year}` : ''}
                                </p>
                                <p className="mt-1 font-serif text-lg text-[#F5F4F0] truncate">
                                  {item.title}
                                </p>
                                {item.storyLead?.trim() && (
                                  <p className="mt-0.5 text-xs text-[#9C9A93] truncate">
                                    {item.storyLead}
                                  </p>
                                )}
                              </div>

                              <div className="flex flex-wrap items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => handleStartEditGalleryItem(item)}
                                  disabled={isSaving}
                                  aria-expanded={isEditing}
                                  className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                                    isEditing
                                      ? 'bg-[#D8B26E] text-[#070709] border-[#D8B26E]'
                                      : 'text-[#E5E3DC] bg-white/[0.06] hover:bg-white/[0.12] border-white/10'
                                  }`}
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                  <span>{isEditing ? 'Editing' : 'Edit'}</span>
                                </button>

                                <label className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 text-xs font-medium text-[#E5E3DC] bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 rounded-lg cursor-pointer transition-colors">
                                  <Upload className="w-3.5 h-3.5" />
                                  <span>Replace</span>
                                  <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    disabled={isSaving}
                                    onChange={(e) => handleReplaceGalleryPhoto(item.id, e)}
                                    className="sr-only"
                                  />
                                </label>

                                <button
                                  type="button"
                                  onClick={() => handleMoveGalleryItem(idx, -1)}
                                  disabled={idx === 0 || isSaving}
                                  aria-label="Move photo up"
                                  className="w-9 h-9 rounded-lg border border-white/10 text-[#C7C4BC] hover:text-[#F5F4F0] hover:bg-white/5 disabled:opacity-30 flex items-center justify-center cursor-pointer"
                                >
                                  <ArrowUp className="w-4 h-4" />
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleMoveGalleryItem(idx, 1)}
                                  disabled={idx === content.gallery.length - 1 || isSaving}
                                  aria-label="Move photo down"
                                  className="w-9 h-9 rounded-lg border border-white/10 text-[#C7C4BC] hover:text-[#F5F4F0] hover:bg-white/5 disabled:opacity-30 flex items-center justify-center cursor-pointer"
                                >
                                  <ArrowDown className="w-4 h-4" />
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleDeleteGalleryItem(item.id)}
                                  disabled={isSaving}
                                  aria-label="Delete photograph"
                                  className="w-9 h-9 rounded-lg border border-white/10 text-[#E6A0A0] hover:bg-[#3A1919] flex items-center justify-center cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>

                            {/* Inline Pre-Filled Edit Panel */}
                            {isEditing && editGalleryDraft && (
                              <div className="px-4 pb-5 pt-4 bg-[#14141B] border-t border-[#D8B26E]/25 space-y-5">
                                <div className="flex items-center justify-between gap-3">
                                  <p className="text-xs font-medium text-[#D8B26E]">
                                    Editing Photograph Details &amp; Framing
                                  </p>
                                  <button
                                    type="button"
                                    onClick={handleCancelEditGalleryItem}
                                    className="text-xs text-[#9C9A93] hover:text-[#F5F4F0] transition-colors cursor-pointer"
                                  >
                                    Close
                                  </button>
                                </div>

                                <GalleryItemEditorFields
                                  mode="edit"
                                  draft={editGalleryDraft}
                                  isBusy={isSaving}
                                  onChange={setEditGalleryDraft}
                                  onUploadFile={handleEditGalleryUpload}
                                />

                                <div className="pt-3 border-t border-white/[0.08] flex flex-wrap items-center justify-end gap-2.5">
                                  <button
                                    type="button"
                                    onClick={handleCancelEditGalleryItem}
                                    disabled={isSaving}
                                    className="min-h-[40px] px-4 py-2 text-xs sm:text-sm font-medium text-[#C7C4BC] hover:text-[#F5F4F0] bg-white/[0.04] hover:bg-white/[0.09] border border-white/12 rounded-lg transition-colors cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => void handleSaveEditGalleryItem(item.id)}
                                    disabled={isSaving}
                                    className="inline-flex items-center gap-2 min-h-[40px] px-5 py-2 text-xs sm:text-sm font-semibold text-[#070709] bg-[#D8B26E] hover:bg-[#E4C284] disabled:opacity-50 rounded-lg transition-colors cursor-pointer"
                                  >
                                    <Check className="w-4 h-4" />
                                    <span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: SERVICES */}
              {activeTab === 'services' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-4 space-y-2">
                    {content.services.map((service) => (
                      <button
                        key={service.id}
                        type="button"
                        onClick={() => setSelectedServiceId(service.id)}
                        className={`w-full text-left p-3.5 rounded-xl border transition-colors flex items-center gap-3 cursor-pointer ${
                          selectedServiceId === service.id
                            ? 'bg-[#16161C] border-[#D8B26E]'
                            : 'bg-[#101015] border-white/[0.08] hover:border-white/20'
                        }`}
                      >
                        <img
                          src={service.image}
                          alt={service.shortLabel}
                          className="w-12 h-10 rounded-md object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-mono text-[11px] text-[#9C9A93]">{service.index}.</p>
                          <p className="text-sm font-medium text-[#F5F4F0] truncate">
                            {service.title}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>

                  <form
                    onSubmit={handleSaveServiceDetails}
                    className="lg:col-span-8 p-5 sm:p-6 rounded-xl bg-[#111116] border border-white/[0.09] space-y-5"
                  >
                    <div className="aspect-[16/9] rounded-xl overflow-hidden bg-[#070709] border border-white/10">
                      <img
                        src={serviceImageUrl}
                        alt={serviceTagline}
                        className="w-full h-full object-cover"
                        style={{ objectPosition: serviceObjectPos }}
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <label className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 text-xs sm:text-sm font-semibold text-[#070709] bg-[#D8B26E] hover:bg-[#E4C284] rounded-lg cursor-pointer transition-colors">
                        <Upload className="w-4 h-4" />
                        <span>{isSaving ? 'Uploading...' : 'Upload New Photo'}</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          disabled={isSaving}
                          onChange={handleServiceUpload}
                          className="sr-only"
                        />
                      </label>

                      <select
                        value={serviceObjectPos}
                        onChange={(e) => setServiceObjectPos(e.target.value)}
                        aria-label="Service photo framing"
                        className="min-h-[42px] px-3.5 py-2 text-xs sm:text-sm rounded-lg bg-[#070709] border border-white/15 text-[#F5F4F0] focus:outline-none focus:border-[#D8B26E]"
                      >
                        {FOCAL_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value} className="bg-[#0D0D11]">
                            Framing: {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs text-[#C7C4BC] mb-1.5">Image URL</label>
                        <input
                          type="url"
                          value={serviceImageUrl}
                          onChange={(e) => setServiceImageUrl(e.target.value)}
                          className="w-full min-h-[42px] px-3.5 py-2 text-sm rounded-lg bg-[#070709] border border-white/12 text-[#F5F4F0] focus:outline-none focus:border-[#D8B26E]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs text-[#C7C4BC] mb-1.5">Tagline</label>
                        <input
                          type="text"
                          value={serviceTagline}
                          onChange={(e) => setServiceTagline(e.target.value)}
                          className="w-full min-h-[42px] px-3.5 py-2 text-sm rounded-lg bg-[#070709] border border-white/12 text-[#F5F4F0] focus:outline-none focus:border-[#D8B26E]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs text-[#C7C4BC] mb-1.5">Description</label>
                        <textarea
                          rows={3}
                          value={serviceDescription}
                          onChange={(e) => setServiceDescription(e.target.value)}
                          className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#070709] border border-white/12 text-[#F5F4F0] focus:outline-none focus:border-[#D8B26E]"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={isSaving}
                        className="inline-flex items-center gap-2 min-h-[42px] px-5 py-2 text-sm font-semibold text-[#070709] bg-[#D8B26E] hover:bg-[#E4C284] disabled:opacity-50 rounded-lg transition-colors cursor-pointer"
                      >
                        <Check className="w-4 h-4" />
                        <span>Save &amp; Sync Service</span>
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* TAB 3: HERO BANNER */}
              {activeTab === 'hero' && (
                <form
                  onSubmit={handleSaveHeroDetails}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
                >
                  <div className="lg:col-span-6 space-y-4">
                    <div className="aspect-[4/3] rounded-xl overflow-hidden border border-white/10 bg-[#070709]">
                      <img
                        src={heroDraft.image}
                        alt={heroDraft.imageAlt}
                        className="w-full h-full object-cover"
                        style={{ objectPosition: heroDraft.objectPosition }}
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <label className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 text-sm font-semibold text-[#070709] bg-[#D8B26E] hover:bg-[#E4C284] rounded-lg cursor-pointer transition-colors">
                        <Upload className="w-4 h-4" />
                        <span>{isSaving ? 'Uploading...' : 'Upload Hero Photo'}</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          disabled={isSaving}
                          onChange={handleHeroUpload}
                          className="sr-only"
                        />
                      </label>
                      <select
                        value={heroDraft.objectPosition}
                        onChange={(e) =>
                          setHeroDraft({ ...heroDraft, objectPosition: e.target.value })
                        }
                        aria-label="Hero focal point"
                        className="min-h-[42px] px-3.5 py-2 text-sm rounded-lg bg-[#070709] border border-white/15 text-[#F5F4F0] focus:outline-none focus:border-[#D8B26E]"
                      >
                        {FOCAL_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value} className="bg-[#0D0D11]">
                            Framing: {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="lg:col-span-6 p-5 sm:p-6 rounded-xl bg-[#111116] border border-white/[0.09] space-y-4">
                    <div>
                      <label className="block text-xs text-[#C7C4BC] mb-1.5">
                        Featured Caption Label
                      </label>
                      <input
                        type="text"
                        value={heroDraft.featuredLabel}
                        onChange={(e) =>
                          setHeroDraft({ ...heroDraft, featuredLabel: e.target.value })
                        }
                        className="w-full min-h-[42px] px-3.5 py-2 text-sm rounded-lg bg-[#070709] border border-white/12 text-[#F5F4F0] focus:outline-none focus:border-[#D8B26E]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs text-[#C7C4BC] mb-1.5">
                        Featured Story Title
                      </label>
                      <input
                        type="text"
                        value={heroDraft.featuredTitle}
                        onChange={(e) =>
                          setHeroDraft({ ...heroDraft, featuredTitle: e.target.value })
                        }
                        className="w-full min-h-[42px] px-3.5 py-2 text-sm rounded-lg bg-[#070709] border border-white/12 text-[#F5F4F0] focus:outline-none focus:border-[#D8B26E]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs text-[#C7C4BC] mb-1.5">Image URL</label>
                      <input
                        type="url"
                        value={heroDraft.image}
                        onChange={(e) => setHeroDraft({ ...heroDraft, image: e.target.value })}
                        className="w-full min-h-[42px] px-3.5 py-2 text-sm rounded-lg bg-[#070709] border border-white/12 text-[#F5F4F0] focus:outline-none focus:border-[#D8B26E]"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isSaving}
                      className="inline-flex items-center gap-2 min-h-[42px] px-5 py-2 text-sm font-semibold text-[#070709] bg-[#D8B26E] hover:bg-[#E4C284] disabled:opacity-50 rounded-lg transition-colors cursor-pointer"
                    >
                      <Check className="w-4 h-4" />
                      <span>Save &amp; Sync Hero</span>
                    </button>
                  </div>
                </form>
              )}

              {/* TAB 4: SECURITY & 2FA */}
              {activeTab === 'security' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="p-6 rounded-xl bg-[#111116] border border-white/[0.09] space-y-4">
                    <div className="flex items-center gap-2.5 text-[#D8B26E]">
                      <ShieldCheck className="w-5 h-5" />
                      <h3 className="font-serif text-2xl text-[#F5F4F0]">
                        Authenticator App Protection
                      </h3>
                    </div>
                    <p className="text-sm text-[#B8B5AD] leading-relaxed">
                      Two-factor verification is enforced server-side. Only{' '}
                      <span className="text-[#F5F4F0]">{signedInEmail}</span> with an active
                      6-digit Authenticator session can modify studio photos.
                    </p>
                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={handleRelinkAuthenticator}
                      className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 text-xs sm:text-sm font-medium text-[#E5E3DC] bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 rounded-lg transition-colors cursor-pointer"
                    >
                      <KeyRound className="w-4 h-4 text-[#D8B26E]" />
                      <span>Switch / Re-Link Authenticator App</span>
                    </button>
                  </div>

                  <div className="p-6 rounded-xl bg-[#111116] border border-white/[0.09] space-y-4">
                    <h3 className="font-serif text-2xl text-[#F5F4F0]">Restore Default Media</h3>
                    <p className="text-sm text-[#B8B5AD] leading-relaxed">
                      Reset the live database back to the original Deer Stories photography set
                      across all devices.
                    </p>
                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={() =>
                        void commitContent(
                          DEFAULT_STUDIO_CONTENT,
                          'Restored default photography across all devices.'
                        )
                      }
                      className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 text-xs sm:text-sm font-medium text-[#F4A6A6] bg-[#281515] hover:bg-[#3A1B1B] border border-[#F4A6A6]/25 rounded-lg transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Reset Live Database to Defaults</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
