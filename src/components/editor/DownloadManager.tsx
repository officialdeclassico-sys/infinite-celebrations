import React, {useEffect, useRef, useState} from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  Link2,
  Loader2,
  Lock,
  Music,
  QrCode,
  Share2,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import {useAuth} from '../../context/AuthContext';
import {
  checkSlugAvailability,
  getAvailableSlugSuggestions,
  publishCelebrationAtomic,
  type PublishMethod,
} from '../../lib/publishRepository';
import {
  buildBrandDisplayUrl,
  PUBLIC_BRAND_BASE_URL,
  sanitizePinInput,
  sanitizeSlug,
  sanitizeSlugInput,
  SLUG_TAKEN_MESSAGE,
  validateFourDigitPin,
  validateSlug,
} from '../../utils/celebrationPublish';
import {editorAudioController} from '../../utils/editorAudio';
import {formatAudioTimePrecise, normalizeAudioConfig} from '../../utils/editorPages';
import type {
  AudioConfig,
  DesignDocument,
  ExportFormat,
  ExportQuality,
} from '../../utils/editorTypes';

interface DownloadManagerProps {
  document: DesignDocument;
  title: string;
  activePageNumber?: number;
  pageCount?: number;
  audio?: AudioConfig | null;
  isExporting: boolean;
  lastResult: {success: boolean; fileName?: string; error?: string} | null;
  onExport: (format: ExportFormat, quality: ExportQuality) => void;
  onSaveBeforePublish?: () => void;
  onOpenPublished?: (slug: string) => void;
  onClose: () => void;
}

type SlugStatus = 'idle' | 'checking' | 'available' | 'taken' | 'invalid';

export const DownloadManager: React.FC<DownloadManagerProps> = ({
  document: designDoc,
  title,
  activePageNumber = 1,
  pageCount = 1,
  audio,
  isExporting,
  lastResult,
  onExport,
  onSaveBeforePublish,
  onOpenPublished,
  onClose,
}) => {
  const {user} = useAuth();
  const [method, setMethod] = useState<PublishMethod>('qr');

  // QR Security options
  const [pinEnabled, setPinEnabled] = useState(false);
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [showPin, setShowPin] = useState(false);

  // Custom Link options
  const [slugInput, setSlugInput] = useState(() => {
    const suggested = sanitizeSlug(title);
    return suggested.length >= 3 ? suggested : '';
  });
  const [slugStatus, setSlugStatus] = useState<SlugStatus>('idle');
  const [slugMessage, setSlugMessage] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const checkCounterRef = useRef(0);

  // Publishing & success state
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishError, setPublishError] = useState<string | null>(null);
  const [publishedResult, setPublishedResult] = useState<{
    slug: string;
    method: PublishMethod;
    liveUrl: string;
    brandUrl: string;
    qrDataUrl: string;
    pinEnabled: boolean;
  } | null>(null);
  const [copiedMsg, setCopiedMsg] = useState<string | null>(null);

  // Secondary optional static export section (collapsed by default)
  const [showStaticExport, setShowStaticExport] = useState(false);
  const [isExportingAudio, setIsExportingAudio] = useState(false);
  const [audioExportMsg, setAudioExportMsg] = useState<string | null>(null);

  const normalizedAudio = audio ? normalizeAudioConfig(audio) : null;
  const hasAudio = Boolean(
    normalizedAudio?.trackId && normalizedAudio.trackId !== 'audio-none',
  );

  // Real debounced backend availability check for Custom Link slug
  useEffect(() => {
    if (method !== 'custom-link' || publishedResult) return;

    const cleanSlug = sanitizeSlug(slugInput);
    if (!cleanSlug) {
      setSlugStatus('idle');
      setSlugMessage(null);
      setSuggestions([]);
      return;
    }

    const validation = validateSlug(cleanSlug);
    if (!validation.valid) {
      setSlugStatus(validation.error === SLUG_TAKEN_MESSAGE ? 'taken' : 'invalid');
      setSlugMessage(validation.error ?? 'Invalid link name.');
      setSuggestions([]);
      if (validation.error === SLUG_TAKEN_MESSAGE) {
        const reqId = ++checkCounterRef.current;
        void getAvailableSlugSuggestions(cleanSlug).then((alts) => {
          if (checkCounterRef.current === reqId) {
            setSuggestions(alts);
          }
        });
      }
      return;
    }

    const reqId = ++checkCounterRef.current;
    setSlugStatus('checking');
    setSlugMessage('Checking availability...');
    setSuggestions([]);

    const timer = window.setTimeout(() => {
      void (async () => {
        const check = await checkSlugAvailability(cleanSlug);
        if (checkCounterRef.current !== reqId) return;

        if (check.available) {
          setSlugStatus('available');
          setSlugMessage('Great news — this link is available!');
          setSuggestions([]);
        } else {
          setSlugStatus('taken');
          setSlugMessage(check.reason ?? SLUG_TAKEN_MESSAGE);
          if (check.reason === SLUG_TAKEN_MESSAGE) {
            const alts = await getAvailableSlugSuggestions(cleanSlug);
            if (checkCounterRef.current === reqId) {
              setSuggestions(alts);
            }
          }
        }
      })();
    }, 350);

    return () => window.clearTimeout(timer);
  }, [method, slugInput, publishedResult]);

  const handlePublish = async () => {
    setPublishError(null);

    if (!user) {
      setPublishError('Please sign in first to publish and share your celebration.');
      return;
    }

    if (method === 'qr' && pinEnabled) {
      const pinCheck = validateFourDigitPin(pin, confirmPin);
      if (!pinCheck.valid) {
        setPublishError(pinCheck.error ?? 'Invalid secret code.');
        return;
      }
    }

    const cleanSlug = sanitizeSlug(slugInput);
    if (method === 'custom-link') {
      const validation = validateSlug(cleanSlug);
      if (!validation.valid) {
        setPublishError(validation.error ?? 'Please enter a valid link name.');
        return;
      }
      if (slugStatus === 'checking') {
        setPublishError('Please wait while we verify link availability.');
        return;
      }
      if (slugStatus === 'taken') {
        setPublishError(SLUG_TAKEN_MESSAGE);
        return;
      }
    }

    setIsPublishing(true);
    onSaveBeforePublish?.();

    const result = await publishCelebrationAtomic({
      design: designDoc,
      method,
      customSlug: method === 'custom-link' ? cleanSlug : undefined,
      pinEnabled: method === 'qr' ? pinEnabled : false,
      pin: method === 'qr' && pinEnabled ? pin : undefined,
      confirmPin: method === 'qr' && pinEnabled ? confirmPin : undefined,
    });

    setIsPublishing(false);

    if (!result.success || !result.slug || !result.liveUrl || !result.qrDataUrl) {
      setPublishError(result.error ?? 'Could not publish your celebration.');
      if (result.suggestions && result.suggestions.length > 0) {
        setSlugStatus('taken');
        setSlugMessage(result.error ?? SLUG_TAKEN_MESSAGE);
        setSuggestions(result.suggestions);
      }
      return;
    }

    setPublishedResult({
      slug: result.slug,
      method: result.method ?? method,
      liveUrl: result.liveUrl,
      brandUrl: buildBrandDisplayUrl(result.slug),
      qrDataUrl: result.qrDataUrl,
      pinEnabled: Boolean(result.pinEnabled),
    });
  };

  const handleCopy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedMsg(`${label} copied!`);
      window.setTimeout(() => setCopiedMsg(null), 2200);
    } catch {
      setCopiedMsg('Copy failed — please select and copy the link.');
      window.setTimeout(() => setCopiedMsg(null), 2600);
    }
  };

  const handleDownloadQr = () => {
    if (!publishedResult?.qrDataUrl) return;
    const link = window.document.createElement('a');
    link.href = publishedResult.qrDataUrl;
    link.download = `${publishedResult.slug}-qr.png`;
    window.document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handleShareCelebration = async () => {
    if (!publishedResult) return;
    if (navigator.share) {
      try {
        await navigator.share({
          title,
          text: `Check out my celebration: ${title}`,
          url: publishedResult.liveUrl,
        });
        return;
      } catch {
        // User cancelled or share unsupported — fall through to copy
      }
    }
    await handleCopy(publishedResult.liveUrl, 'Celebration link');
  };

  const handleDownloadTrimmedAudio = async () => {
    if (!normalizedAudio || !hasAudio) return;
    setIsExportingAudio(true);
    setAudioExportMsg(null);
    const wavBlob = await editorAudioController.renderTrimmedAudioWav(normalizedAudio);
    if (!wavBlob) {
      setAudioExportMsg('Could not export trimmed audio.');
      setIsExportingAudio(false);
      return;
    }
    const safeName = (normalizedAudio.title ?? 'celebration-audio')
      .replace(/[^a-zA-Z0-9_-]/g, '-')
      .slice(0, 48);
    const fileName = `${safeName}-trimmed.wav`;
    const url = URL.createObjectURL(wavBlob);
    const link = window.document.createElement('a');
    link.href = url;
    link.download = fileName;
    window.document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
    setAudioExportMsg(`Downloaded ${fileName}`);
    setIsExportingAudio(false);
  };

  const cleanPreviewSlug = sanitizeSlug(slugInput);
  const canPublish =
    !isPublishing &&
    (method === 'qr'
      ? !pinEnabled || (pin.length === 4 && confirmPin.length === 4 && pin === confirmPin)
      : slugStatus === 'available' || slugStatus === 'idle'
        ? slugStatus === 'available'
        : false);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Publish Your Celebration"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#102342]/45 backdrop-blur-sm sm:items-center sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-t-[24px] border border-white/90 bg-gradient-to-b from-[#F6FBFF] to-[#E7F1FC] p-4 pb-[calc(20px+env(safe-area-inset-bottom))] shadow-2xl sm:rounded-[24px] sm:p-5"
      >
        {/* Header */}
        <div className="mb-3.5 flex items-start justify-between gap-2">
          <div>
            <h2 className="text-[17px] font-extrabold leading-tight text-[#0851C9]">
              {publishedResult ? 'Celebration Published!' : 'Publish Your Celebration'}
            </h2>
            <p className="mt-0.5 text-[12px] font-medium text-[#4C6282]">
              {publishedResult
                ? 'Your interactive celebration is live and ready to share.'
                : 'Choose how you want to share your celebration.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close publish dialog"
            className="editor-icon-btn flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Success Screen (ONLY rendered after backend transaction confirms) */}
        {publishedResult ? (
          <div className="space-y-3.5">
            <div className="flex flex-col items-center rounded-[18px] border border-[#CFE2F7] bg-white/90 p-4 text-center shadow-sm">
              <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-[#EAF7EE] px-2.5 py-1 text-[11px] font-bold text-[#15803D]">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Live &amp; Ready to Share
              </div>

              <img
                src={publishedResult.qrDataUrl}
                alt={`QR code for ${title}`}
                className="h-44 w-44 rounded-[14px] border border-[#DCEBFA] bg-white p-2 shadow-sm"
              />

              {publishedResult.pinEnabled ? (
                <p className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-[#0A58CC]">
                  <Lock className="h-3 w-3" aria-hidden="true" />
                  Protected by your 4-digit secret code
                </p>
              ) : null}

              <div className="mt-3 w-full rounded-[10px] border border-[#D4E6FA] bg-[#F4F9FF] px-3 py-2 text-left">
                <p className="text-[10px] font-bold uppercase tracking-wide text-[#4C6282]">
                  {publishedResult.method === 'custom-link' ? 'Your Custom Link' : 'Celebration Link'}
                </p>
                <p className="mt-0.5 truncate text-[12px] font-extrabold text-[#0851C9]">
                  {publishedResult.method === 'custom-link'
                    ? publishedResult.brandUrl
                    : publishedResult.liveUrl}
                </p>
              </div>
            </div>

            {copiedMsg ? (
              <p
                role="status"
                className="flex items-center justify-center gap-1.5 rounded-[10px] bg-[#EAF7EE] px-3 py-2 text-[11.5px] font-bold text-[#15803D]"
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                {copiedMsg}
              </p>
            ) : null}

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleDownloadQr}
                className="flex h-[40px] items-center justify-center gap-1.5 rounded-[10px] bg-[#0B7AF4] px-3 text-[12px] font-extrabold text-white shadow-sm hover:bg-[#0867D4]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Download QR
              </button>
              <button
                type="button"
                onClick={() => void handleCopy(publishedResult.liveUrl, 'Celebration link')}
                className="editor-format-btn flex h-[40px] items-center justify-center gap-1.5 rounded-[10px] px-3 text-[12px] font-extrabold"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                Copy Link
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  if (onOpenPublished) {
                    onOpenPublished(publishedResult.slug);
                  } else {
                    window.location.hash = `c/${encodeURIComponent(publishedResult.slug)}`;
                  }
                }}
                className="editor-format-btn flex h-[40px] items-center justify-center gap-1.5 rounded-[10px] px-3 text-[12px] font-extrabold"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                Open Preview
              </button>
              <button
                type="button"
                onClick={() => void handleShareCelebration()}
                className="editor-format-btn flex h-[40px] items-center justify-center gap-1.5 rounded-[10px] px-3 text-[12px] font-extrabold"
              >
                <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                Share
              </button>
            </div>

            <button
              type="button"
              onClick={() => setPublishedResult(null)}
              className="w-full py-1.5 text-center text-[11.5px] font-bold text-[#4C6282] hover:text-[#0851C9]"
            >
              Change sharing settings
            </button>
          </div>
        ) : (
          <div className="space-y-3.5">
            {/* Option A & B Method Cards */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setMethod('qr');
                  setPublishError(null);
                }}
                aria-pressed={method === 'qr'}
                className={`flex flex-col items-start rounded-[14px] border p-3 text-left transition-all ${
                  method === 'qr'
                    ? 'border-[#0B7AF4] bg-[#E2F0FF] shadow-[0_6px_16px_rgba(11,122,244,0.16)]'
                    : 'border-[#D4E6FA] bg-white/85 hover:bg-white'
                }`}
              >
                <div
                  className={`mb-2 flex h-9 w-9 items-center justify-center rounded-[10px] ${
                    method === 'qr' ? 'bg-[#0B7AF4] text-white' : 'bg-[#EAF3FD] text-[#0A58CC]'
                  }`}
                >
                  <QrCode className="h-5 w-5" aria-hidden="true" />
                </div>
                <span className="text-[13px] font-extrabold text-[#102342]">QR Code</span>
                <span className="mt-0.5 text-[10.5px] font-medium leading-snug text-[#4C6282]">
                  Share your celebration using a scannable QR code
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMethod('custom-link');
                  setPublishError(null);
                }}
                aria-pressed={method === 'custom-link'}
                className={`flex flex-col items-start rounded-[14px] border p-3 text-left transition-all ${
                  method === 'custom-link'
                    ? 'border-[#0B7AF4] bg-[#E2F0FF] shadow-[0_6px_16px_rgba(11,122,244,0.16)]'
                    : 'border-[#D4E6FA] bg-white/85 hover:bg-white'
                }`}
              >
                <div
                  className={`mb-2 flex h-9 w-9 items-center justify-center rounded-[10px] ${
                    method === 'custom-link'
                      ? 'bg-[#0B7AF4] text-white'
                      : 'bg-[#EAF3FD] text-[#0A58CC]'
                  }`}
                >
                  <Link2 className="h-5 w-5" aria-hidden="true" />
                </div>
                <span className="text-[13px] font-extrabold text-[#102342]">Custom Link</span>
                <span className="mt-0.5 text-[10.5px] font-medium leading-snug text-[#4C6282]">
                  Create a personalized link for your celebration
                </span>
              </button>
            </div>

            {/* Option A Configuration: QR Code + Secure Your Celebration */}
            {method === 'qr' ? (
              <div className="space-y-3 rounded-[14px] border border-[#D4E6FA] bg-white/85 p-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0B7AF4]" aria-hidden="true" />
                    <div>
                      <p className="text-[12.5px] font-extrabold text-[#102342]">
                        Secure Your Celebration
                      </p>
                      <p className="text-[10.5px] font-medium text-[#4C6282]">
                        Require a 4-digit secret code before guests can view it.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={pinEnabled}
                    aria-label="Enable 4-Digit Secret Code"
                    onClick={() => {
                      setPinEnabled((prev) => !prev);
                      setPublishError(null);
                    }}
                    className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                      pinEnabled ? 'bg-[#0B7AF4]' : 'bg-[#CBDDF2]'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                        pinEnabled ? 'left-[22px]' : 'left-0.5'
                      }`}
                    />
                  </button>
                </div>

                {pinEnabled ? (
                  <div className="space-y-2.5 border-t border-[#E3EFFB] pt-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-[#0A58CC]">
                        Enable 4-Digit Secret Code
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowPin((prev) => !prev)}
                        className="inline-flex items-center gap-1 text-[10.5px] font-bold text-[#0B7AF4] hover:text-[#0851C9]"
                      >
                        {showPin ? (
                          <>
                            <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                            Hide
                          </>
                        ) : (
                          <>
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            Show
                          </>
                        )}
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <label className="space-y-1">
                        <span className="text-[10.5px] font-bold text-[#4C6282]">
                          4-Digit PIN
                        </span>
                        <input
                          type={showPin ? 'text' : 'password'}
                          inputMode="numeric"
                          pattern="\d{4}"
                          maxLength={4}
                          placeholder="••••"
                          value={pin}
                          onChange={(e) => setPin(sanitizePinInput(e.target.value))}
                          className="h-[40px] w-full rounded-[10px] border border-[#CFE2F7] bg-[#F6FAFF] px-3 text-center text-[15px] font-extrabold tracking-[0.35em] text-[#102342] outline-none focus:border-[#0B7AF4]"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-[10.5px] font-bold text-[#4C6282]">
                          Confirm PIN
                        </span>
                        <input
                          type={showPin ? 'text' : 'password'}
                          inputMode="numeric"
                          pattern="\d{4}"
                          maxLength={4}
                          placeholder="••••"
                          value={confirmPin}
                          onChange={(e) => setConfirmPin(sanitizePinInput(e.target.value))}
                          className="h-[40px] w-full rounded-[10px] border border-[#CFE2F7] bg-[#F6FAFF] px-3 text-center text-[15px] font-extrabold tracking-[0.35em] text-[#102342] outline-none focus:border-[#0B7AF4]"
                        />
                      </label>
                    </div>

                    <p className="text-[10.5px] font-medium text-[#4C6282]">
                      Your secret code is stored securely as a salted hash and is never included in the QR code or URL.
                    </p>
                  </div>
                ) : (
                  <p className="rounded-[9px] bg-[#F3F8FE] px-2.5 py-2 text-[11px] font-medium text-[#4C6282]">
                    Anyone who scans the QR code can open your celebration directly.
                  </p>
                )}
              </div>
            ) : (
              /* Option B Configuration: Custom Link */
              <div className="space-y-2.5 rounded-[14px] border border-[#D4E6FA] bg-white/85 p-3.5">
                <label className="block space-y-1.5">
                  <span className="text-[12.5px] font-extrabold text-[#102342]">
                    Create Your Celebration URL
                  </span>
                  <div className="flex items-center overflow-hidden rounded-[10px] border border-[#CFE2F7] bg-[#F6FAFF] focus-within:border-[#0B7AF4]">
                    <span className="shrink-0 border-r border-[#DCEBFA] bg-[#EAF3FD] px-2 py-2.5 text-[10.5px] font-bold text-[#0A58CC] sm:text-[11px]">
                      {PUBLIC_BRAND_BASE_URL}
                    </span>
                    <input
                      type="text"
                      value={slugInput}
                      onChange={(e) => {
                        setSlugInput(sanitizeSlugInput(e.target.value));
                        setPublishError(null);
                      }}
                      placeholder="sarahs-birthday"
                      aria-label="Custom celebration link slug"
                      className="min-w-0 flex-1 bg-transparent px-2.5 py-2.5 text-[12px] font-bold text-[#102342] outline-none"
                    />
                  </div>
                </label>

                {cleanPreviewSlug ? (
                  <p className="truncate text-[10.5px] font-semibold text-[#4C6282]">
                    Preview:{' '}
                    <span className="text-[#0851C9]">{buildBrandDisplayUrl(cleanPreviewSlug)}</span>
                  </p>
                ) : null}

                {slugStatus === 'checking' ? (
                  <p className="flex items-center gap-1.5 text-[11.5px] font-semibold text-[#0A58CC]">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    Checking availability...
                  </p>
                ) : null}

                {slugStatus === 'available' ? (
                  <p className="flex items-center gap-1.5 rounded-[9px] bg-[#EAF7EE] px-2.5 py-1.5 text-[11.5px] font-bold text-[#15803D]">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    {slugMessage}
                  </p>
                ) : null}

                {(slugStatus === 'taken' || slugStatus === 'invalid') && slugMessage ? (
                  <div className="space-y-2 rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] p-2.5">
                    <p
                      role="alert"
                      className="flex items-start gap-1.5 text-[11.5px] font-bold text-[#B91C1C]"
                    >
                      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{slugMessage}</span>
                    </p>

                    {suggestions.length > 0 ? (
                      <div className="space-y-1">
                        <p className="text-[10.5px] font-bold text-[#4C6282]">
                          Available suggestions:
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {suggestions.map((alt) => (
                            <button
                              key={alt}
                              type="button"
                              onClick={() => {
                                setSlugInput(alt);
                                setPublishError(null);
                              }}
                              className="rounded-full border border-[#BBD7F6] bg-white px-2.5 py-1 text-[10.5px] font-bold text-[#0851C9] hover:border-[#0B7AF4] hover:bg-[#EAF3FD]"
                            >
                              {alt}
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </div>
            )}

            {/* Sign-in reminder for guests */}
            {!user ? (
              <div className="flex items-center justify-between gap-2 rounded-[12px] border border-[#CFE2F7] bg-[#EDF5FF] px-3 py-2.5">
                <p className="text-[11px] font-semibold text-[#102342]">
                  Sign in to reserve your link and publish live.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onSaveBeforePublish?.();
                    onClose();
                    window.location.hash = 'login';
                  }}
                  className="shrink-0 rounded-[8px] bg-[#0B7AF4] px-2.5 py-1.5 text-[11px] font-extrabold text-white hover:bg-[#0867D4]"
                >
                  Sign In
                </button>
              </div>
            ) : null}

            {publishError ? (
              <p
                role="alert"
                className="flex items-start gap-1.5 rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-[11.5px] font-bold text-[#B91C1C]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{publishError}</span>
              </p>
            ) : null}

            {/* Primary Publish CTA */}
            <button
              type="button"
              disabled={!canPublish || !user}
              onClick={() => void handlePublish()}
              className="flex h-[44px] w-full items-center justify-center gap-2 rounded-[12px] bg-[#0B7AF4] text-[13.5px] font-extrabold text-white shadow-md transition-colors hover:bg-[#0867D4] active:scale-[0.99] disabled:opacity-55"
            >
              {isPublishing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Publishing celebration...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  Publish &amp; Generate {method === 'qr' ? 'QR Code' : 'Link'}
                </>
              )}
            </button>

            {/* Optional subtle secondary static export link (collapsed by default) */}
            <div className="border-t border-[#D4E6FA] pt-2">
              <button
                type="button"
                onClick={() => setShowStaticExport((prev) => !prev)}
                className="flex w-full items-center justify-center gap-1 py-1 text-[11px] font-bold text-[#4C6282] hover:text-[#0851C9]"
              >
                <span>Need a static file? Export page or audio</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${
                    showStaticExport ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {showStaticExport ? (
                <div className="mt-2 space-y-2 rounded-[12px] border border-[#DCEBFA] bg-white/75 p-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="text-[10.5px] font-bold text-[#4C6282]">
                      Export page {activePageNumber} of {pageCount}:
                    </span>
                    <div className="flex gap-1.5">
                      {(['png', 'jpeg', 'pdf'] as ExportFormat[]).map((fmt) => (
                        <button
                          key={fmt}
                          type="button"
                          disabled={isExporting}
                          onClick={() => onExport(fmt, 'high')}
                          className="rounded-[7px] border border-[#CFE2F7] bg-[#F3F8FE] px-2.5 py-1 text-[10.5px] font-extrabold uppercase text-[#0A58CC] hover:bg-[#DCEEFF] disabled:opacity-55"
                        >
                          {fmt}
                        </button>
                      ))}
                    </div>
                  </div>

                  {lastResult?.success ? (
                    <p className="text-[10.5px] font-bold text-[#15803D]">
                      Saved {lastResult.fileName}
                    </p>
                  ) : null}
                  {lastResult && !lastResult.success ? (
                    <p className="text-[10.5px] font-bold text-[#B91C1C]">
                      {lastResult.error}
                    </p>
                  ) : null}

                  {hasAudio && normalizedAudio ? (
                    <button
                      type="button"
                      disabled={isExportingAudio}
                      onClick={() => void handleDownloadTrimmedAudio()}
                      className="flex h-[34px] w-full items-center justify-center gap-1.5 rounded-[8px] border border-[#CFE2F7] bg-white text-[11px] font-bold text-[#0A58CC] hover:bg-[#EAF3FD] disabled:opacity-55"
                    >
                      <Music className="h-3.5 w-3.5" aria-hidden="true" />
                      {isExportingAudio
                        ? 'Rendering Trimmed WAV...'
                        : `Export Trimmed Audio (${formatAudioTimePrecise(normalizedAudio.trimStartSec ?? 0)}–${formatAudioTimePrecise(normalizedAudio.trimEndSec ?? normalizedAudio.durationSec ?? 30)})`}
                    </button>
                  ) : null}
                  {audioExportMsg ? (
                    <p className="text-center text-[10.5px] font-semibold text-[#0A58CC]">
                      {audioExportMsg}
                    </p>
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
