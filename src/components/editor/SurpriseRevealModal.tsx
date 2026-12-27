import React, {useEffect, useMemo, useState} from 'react';
import {Check, Copy, Gift, Heart, Sparkles, Volume2, X} from 'lucide-react';
import {SURPRISE_TYPE_META} from '../../utils/celebrationGames';
import type {SurpriseContent} from '../../utils/editorTypes';

interface SurpriseRevealModalProps {
  surprise: SurpriseContent;
  sourceLabel?: string;
  celebrationStyle?: 'confetti' | 'sparkle' | 'glow';
  onClose: () => void;
}

const CONFETTI_COLORS = [
  '#FF6B9D',
  '#5EB8FF',
  '#FFD166',
  '#B58CFF',
  '#34D399',
  '#FB923C',
  '#F472B6',
];

export const SurpriseRevealModal: React.FC<SurpriseRevealModalProps> = ({
  surprise,
  sourceLabel,
  celebrationStyle = 'confetti',
  onClose,
}) => {
  const [copied, setCopied] = useState(false);
  const meta = SURPRISE_TYPE_META[surprise.type] ?? SURPRISE_TYPE_META.text;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const confettiPieces = useMemo(() => {
    if (celebrationStyle === 'glow') return [];
    const count = celebrationStyle === 'sparkle' ? 18 : 28;
    return Array.from({length: count}, (_, i) => ({
      id: i,
      left: `${((i * 37) % 94) + 3}%`,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      size: celebrationStyle === 'sparkle' ? 7 + (i % 5) : 6 + (i % 6),
      drift: `${((i % 2 === 0 ? 1 : -1) * (14 + ((i * 11) % 34)))}px`,
      spin: `${(i % 2 === 0 ? 1 : -1) * (240 + ((i * 45) % 280))}deg`,
      delay: `${(i % 10) * 0.08}s`,
      dur: `${2.2 + (i % 5) * 0.35}s`,
      isHeart: i % 5 === 0,
      isCircle: i % 3 === 0,
    }));
  }, [celebrationStyle]);

  const handleCopyCoupon = async () => {
    if (!surprise.couponCode) return;
    try {
      await navigator.clipboard.writeText(surprise.couponCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={surprise.title || 'Surprise revealed'}
      onClick={onClose}
      className="fixed inset-0 z-[80] flex items-center justify-center overflow-hidden bg-[#0C1D3A]/68 p-4 backdrop-blur-md"
    >
      {/* Celebratory confetti / sparkles layer (disabled automatically on prefers-reduced-motion) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        {confettiPieces.map((piece) => (
          <span
            key={piece.id}
            className="ic-confetti-drop absolute -top-4 inline-flex items-center justify-center"
            style={
              {
                left: piece.left,
                '--drift': piece.drift,
                '--spin': piece.spin,
                '--delay': piece.delay,
                '--dur': piece.dur,
              } as React.CSSProperties
            }
          >
            {piece.isHeart ? (
              <Heart
                className="h-3.5 w-3.5"
                style={{color: piece.color, fill: piece.color}}
              />
            ) : (
              <span
                className={piece.isCircle ? 'rounded-full' : 'rounded-[2px]'}
                style={{
                  width: `${piece.size}px`,
                  height: piece.isCircle ? `${piece.size}px` : `${piece.size * 1.45}px`,
                  backgroundColor: piece.color,
                  display: 'block',
                }}
              />
            )}
          </span>
        ))}
      </div>

      {/* Reveal Card */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="ic-reveal-card relative z-10 flex max-h-[88dvh] w-full max-w-md flex-col overflow-hidden rounded-[26px] border border-white/90 bg-gradient-to-b from-[#FFFFFF] via-[#F5FAFF] to-[#E8F2FE] shadow-[0_28px_70px_-16px_rgba(10,30,68,0.55)]"
      >
        {/* Top bar */}
        <div className="flex items-center justify-between gap-2 border-b border-[#DCE9F8] bg-white/75 px-5 py-3.5">
          <div className="flex min-w-0 items-center gap-2">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#FFE4F0] to-[#DCEEFF] text-[16px] shadow-sm">
              {meta.emoji}
            </span>
            <div className="min-w-0">
              <p className="truncate text-[10.5px] font-extrabold uppercase tracking-[0.08em] text-[#0B7AF4]">
                {sourceLabel || 'Surprise Discovered'}
              </p>
              <p className="truncate text-[11.5px] font-semibold text-[#5C7394]">
                {meta.label}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close surprise"
            className="editor-icon-btn flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
          >
            <X className="h-4 w-4 text-[#0A58CC]" strokeWidth={2.5} aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 text-center">
          {/* Animated Gift Box Header for 'gift' surprises */}
          {surprise.type === 'gift' ? (
            <div className="mx-auto mb-3 flex h-24 w-24 flex-col items-center justify-end">
              <div className="relative flex flex-col items-center">
                <div className="ic-gift-lid-animate z-10 h-6 w-20 rounded-[6px] border-2 border-white bg-gradient-to-r from-[#FF6B9D] via-[#FF8FB6] to-[#FF6B9D] shadow-md">
                  <div className="mx-auto h-full w-3.5 bg-[#FFE066]" />
                </div>
                <div className="relative h-14 w-16 rounded-b-[10px] border-2 border-t-0 border-white bg-gradient-to-b from-[#FF5490] to-[#E11D6D] shadow-lg">
                  <div className="mx-auto h-full w-3.5 bg-[#FFE066]" />
                  <Sparkles
                    className="absolute -right-4 -top-5 h-5 w-5 text-[#F59E0B]"
                    aria-hidden="true"
                  />
                  <Gift
                    className="absolute -left-4 -top-4 h-4 w-4 text-[#0B7AF4]"
                    aria-hidden="true"
                  />
                </div>
              </div>
            </div>
          ) : null}

          <h2 className="font-display text-[22px] font-extrabold leading-tight text-[#102342]">
            {surprise.title || 'A Special Surprise'}
          </h2>

          {/* Media Rendering (NO unexpected autoplay for video/audio) */}
          {surprise.type === 'photo' || surprise.type === 'memory' ? (
            surprise.mediaUrl ? (
              <figure className="mt-4 overflow-hidden rounded-[18px] border-[3px] border-white bg-white shadow-[0_12px_28px_-12px_rgba(16,35,66,0.28)]">
                <img
                  src={surprise.mediaUrl}
                  alt={surprise.mediaCaption || surprise.title || 'Surprise photo'}
                  className="max-h-[260px] w-full object-cover"
                />
                {surprise.mediaCaption ? (
                  <figcaption className="px-3 py-2 text-[11.5px] font-semibold text-[#5B7292]">
                    {surprise.mediaCaption}
                  </figcaption>
                ) : null}
              </figure>
            ) : null
          ) : null}

          {surprise.type === 'video' ? (
            surprise.mediaUrl ? (
              <div className="mt-4 overflow-hidden rounded-[18px] border-2 border-white bg-[#0F2445] shadow-md">
                <video
                  src={surprise.mediaUrl}
                  controls
                  playsInline
                  preload="metadata"
                  className="max-h-[250px] w-full object-contain"
                />
                {surprise.mediaCaption ? (
                  <p className="bg-white px-3 py-1.5 text-[11px] font-semibold text-[#5B7292]">
                    {surprise.mediaCaption}
                  </p>
                ) : null}
              </div>
            ) : (
              <div className="mt-4 rounded-[14px] border border-dashed border-[#B7D2F0] bg-white/75 px-4 py-4 text-[12px] font-semibold text-[#5B7292]">
                No video attached yet — upload a clip in the editor to play it here.
              </div>
            )
          ) : null}

          {surprise.type === 'audio' ? (
            surprise.mediaUrl ? (
              <div className="mt-4 rounded-[16px] border border-[#CFE2F7] bg-white/90 p-3.5 shadow-sm">
                <div className="mb-2 flex items-center justify-center gap-1.5 text-[12px] font-bold text-[#0A58CC]">
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                  Tap play to listen
                </div>
                <audio
                  src={surprise.mediaUrl}
                  controls
                  preload="metadata"
                  className="w-full"
                />
                {surprise.mediaCaption ? (
                  <p className="mt-2 text-[11px] font-semibold text-[#5B7292]">
                    {surprise.mediaCaption}
                  </p>
                ) : null}
              </div>
            ) : (
              <div className="mt-4 rounded-[14px] border border-dashed border-[#B7D2F0] bg-white/75 px-4 py-4 text-[12px] font-semibold text-[#5B7292]">
                No voice recording attached yet — add an audio clip in the editor.
              </div>
            )
          ) : null}

          {/* Main Message */}
          {surprise.message ? (
            <p className="mt-4 whitespace-pre-wrap text-[14.5px] font-medium leading-relaxed text-[#2C4262]">
              {surprise.message}
            </p>
          ) : null}

          {/* Optional Gift / Coupon Code */}
          {surprise.couponCode && surprise.couponCode.trim().length > 0 ? (
            <div className="mt-4 rounded-[16px] border-2 border-dashed border-[#F59E0B]/60 bg-[#FFFBEB] p-3">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.09em] text-[#B45309]">
                Gift Code
              </p>
              <div className="mt-1.5 flex items-center justify-center gap-2">
                <span className="select-all rounded-[8px] bg-white px-3 py-1.5 font-mono text-[15px] font-extrabold tracking-[0.12em] text-[#92400E] shadow-sm">
                  {surprise.couponCode}
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopyCoupon()}
                  className="inline-flex h-[34px] items-center gap-1 rounded-[9px] bg-[#F59E0B] px-3 text-[11.5px] font-extrabold text-white shadow-sm transition-colors hover:bg-[#D97706]"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      Copy
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : null}

          {surprise.senderName && surprise.senderName.trim().length > 0 ? (
            <p className="mt-4 text-[12.5px] font-bold italic text-[#0A58CC]">
              — {surprise.senderName}
            </p>
          ) : null}
        </div>

        {/* Footer Action */}
        <div className="border-t border-[#DCE9F8] bg-white/80 px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="flex h-[44px] w-full items-center justify-center rounded-full bg-gradient-to-r from-[#0B7AF4] to-[#2B95FF] text-[13.5px] font-extrabold text-white shadow-[0_8px_18px_-6px_rgba(11,122,244,0.6)] transition-transform hover:brightness-105 active:scale-[0.98]"
          >
            Back to Celebration
          </button>
        </div>
      </div>
    </div>
  );
};
