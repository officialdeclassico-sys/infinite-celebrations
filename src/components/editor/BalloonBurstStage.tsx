import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {uploadEditorMediaAsset} from '../../lib/editorRepository';
import {
  BALLOON_PALETTE,
  createDefaultBalloonSlide,
  duplicateBalloonSlide,
  SURPRISE_TYPE_META,
  syncBalloonCount,
} from '../../utils/celebrationGames';
import type {
  BalloonAnimationStyle,
  BalloonCountOption,
  BalloonGameConfig,
  BalloonItem,
  BalloonSlide,
  SurpriseContentType,
} from '../../utils/editorTypes';
import {
  getGameSfxMuted,
  playBalloonPopSound,
  playConfettiSound,
  playSurpriseRevealSound,
  setGameSfxMuted,
  subscribeGameSfxMuted,
  unlockGameSfx,
} from '../../utils/gameSounds';
import {SurpriseRevealModal} from './SurpriseRevealModal';

interface BalloonBurstStageProps {
  mode: 'edit' | 'play';
  config: BalloonGameConfig;
  templateId?: string;
  onChangeConfig?: (next: BalloonGameConfig) => void;
  /** Session-scoped discovered balloon IDs for recipient progress preservation */
  discoveredIds?: string[];
  onDiscoverBalloon?: (balloonId: string) => void;
  className?: string;
}

const POP_PARTICLES = Array.from({length: 10}, (_, i) => {
  const angle = (i / 10) * Math.PI * 2;
  const dist = 36 + (i % 3) * 14;
  return {
    id: i,
    tx: `${Math.round(Math.cos(angle) * dist)}px`,
    ty: `${Math.round(Math.sin(angle) * dist)}px`,
    rot: `${(i % 2 === 0 ? 1 : -1) * (120 + i * 24)}deg`,
  };
});

export const BalloonBurstStage: React.FC<BalloonBurstStageProps> = ({
  mode,
  config,
  templateId = 'birthday-template',
  onChangeConfig,
  discoveredIds = [],
  onDiscoverBalloon,
  className = '',
}) => {
  const slides = config.slides.length > 0 ? config.slides : [createDefaultBalloonSlide(1, 6)];
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const safeSlideIdx = Math.min(activeSlideIndex, slides.length - 1);
  const activeSlide = slides[safeSlideIdx] ?? slides[0];

  const [selectedBalloonId, setSelectedBalloonId] = useState<string>(
    activeSlide.balloons[0]?.id ?? '',
  );
  const [poppingId, setPoppingId] = useState<string | null>(null);
  const [revealedItem, setRevealedItem] = useState<{
    balloon: BalloonItem;
    label: string;
  } | null>(null);
  const [localDiscovered, setLocalDiscovered] = useState<string[]>([]);
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [soundMuted, setSoundMuted] = useState<boolean>(() => getGameSfxMuted());

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const popPlayedRef = useRef<Set<string>>(new Set());
  const popTimersRef = useRef<number[]>([]);

  // Sync sound preference across all slides and game pages in this session
  useEffect(() => {
    return subscribeGameSfxMuted(setSoundMuted);
  }, []);

  // Clean up any scheduled pop/confetti/reveal timers on unmount
  useEffect(() => {
    return () => {
      popTimersRef.current.forEach((id) => window.clearTimeout(id));
      popTimersRef.current = [];
    };
  }, []);

  const handleToggleSound = () => {
    unlockGameSfx();
    setGameSfxMuted(!soundMuted);
  };

  const discoveredSet = useMemo(() => {
    return new Set([...discoveredIds, ...localDiscovered]);
  }, [discoveredIds, localDiscovered]);

  const selectedBalloon =
    activeSlide.balloons.find((b) => b.id === selectedBalloonId) ?? activeSlide.balloons[0];

  const discoveredOnSlide = activeSlide.balloons.filter((b) => discoveredSet.has(b.id)).length;
  const allDiscoveredOnSlide =
    activeSlide.balloons.length > 0 && discoveredOnSlide === activeSlide.balloons.length;

  const updateSlide = (slideIdx: number, updater: (slide: BalloonSlide) => BalloonSlide) => {
    if (!onChangeConfig) return;
    const nextSlides = slides.map((s, idx) => (idx === slideIdx ? updater(s) : s));
    onChangeConfig({...config, slides: nextSlides});
  };

  const updateBalloon = (balloonId: string, updater: (b: BalloonItem) => BalloonItem) => {
    updateSlide(safeSlideIdx, (slide) => ({
      ...slide,
      balloons: slide.balloons.map((b) => (b.id === balloonId ? updater(b) : b)),
    }));
  };

  const triggerBalloonPop = (balloon: BalloonItem, index: number, forceTest = false) => {
    unlockGameSfx();

    if (!forceTest && discoveredSet.has(balloon.id)) {
      // Already burst: allow recipient to revisit with gentle reveal chime (never re-pop)
      if (!soundMuted && config.sounds.reveal) {
        playSurpriseRevealSound(false);
      }
      setRevealedItem({balloon, label: `Discovered • Balloon ${index + 1}`});
      return;
    }

    if (poppingId) return;
    if (!forceTest && popPlayedRef.current.has(balloon.id)) return;
    if (!forceTest) {
      popPlayedRef.current.add(balloon.id);
    }

    setPoppingId(balloon.id);

    // Synchronize crisp varied pop sound right with balloon expansion & burst peak
    if (!soundMuted && config.sounds.pop) {
      const popTimer = window.setTimeout(() => {
        playBalloonPopSound(index, false);
      }, 95);
      popTimersRef.current.push(popTimer);
    }

    // Subtle celebratory sparkle right as particles burst outward
    if (!soundMuted && config.sounds.confetti) {
      const confettiTimer = window.setTimeout(() => {
        playConfettiSound(false);
      }, 215);
      popTimersRef.current.push(confettiTimer);
    }

    const revealTimer = window.setTimeout(() => {
      if (!forceTest) {
        onDiscoverBalloon?.(balloon.id);
        setLocalDiscovered((prev) =>
          prev.includes(balloon.id) ? prev : [...prev, balloon.id],
        );
      }
      if (!soundMuted && config.sounds.reveal) {
        playSurpriseRevealSound(false);
      }
      setPoppingId(null);
      setRevealedItem({
        balloon,
        label: forceTest ? `Preview • Balloon ${index + 1}` : `Balloon ${index + 1} Surprise`,
      });
    }, 355);
    popTimersRef.current.push(revealTimer);
  };

  const handleUploadSurpriseMedia = async (file: File) => {
    if (!selectedBalloon) return;
    const kind =
      selectedBalloon.surprise.type === 'video'
        ? 'video'
        : selectedBalloon.surprise.type === 'audio'
          ? 'audio'
          : 'image';
    setUploadingMedia(true);
    setUploadError(null);
    const result = await uploadEditorMediaAsset({
      file,
      kind,
      templateId,
    });
    setUploadingMedia(false);
    if (result.error || !result.asset) {
      setUploadError(result.error ?? 'Upload failed. Please try another file.');
      return;
    }
    updateBalloon(selectedBalloon.id, (b) => ({
      ...b,
      surprise: {
        ...b.surprise,
        mediaUrl: result.asset!.url,
        mediaCaption: b.surprise.mediaCaption || file.name.replace(/\.[^.]+$/, ''),
      },
    }));
  };

  const handleAddSlide = () => {
    if (!onChangeConfig || slides.length >= 10) return;
    const nextSlide = createDefaultBalloonSlide(slides.length + 1, 6);
    onChangeConfig({...config, slides: [...slides, nextSlide]});
    setActiveSlideIndex(slides.length);
    setSelectedBalloonId(nextSlide.balloons[0]?.id ?? '');
  };

  const handleDuplicateSlide = () => {
    if (!onChangeConfig || slides.length >= 10) return;
    const copy = duplicateBalloonSlide(activeSlide);
    const nextSlides = [
      ...slides.slice(0, safeSlideIdx + 1),
      copy,
      ...slides.slice(safeSlideIdx + 1),
    ];
    onChangeConfig({...config, slides: nextSlides});
    setActiveSlideIndex(safeSlideIdx + 1);
    setSelectedBalloonId(copy.balloons[0]?.id ?? '');
  };

  const handleDeleteSlide = () => {
    if (!onChangeConfig || slides.length <= 1) return;
    const nextSlides = slides.filter((_, idx) => idx !== safeSlideIdx);
    const nextIdx = Math.max(0, safeSlideIdx - 1);
    onChangeConfig({...config, slides: nextSlides});
    setActiveSlideIndex(nextIdx);
    setSelectedBalloonId(nextSlides[nextIdx]?.balloons[0]?.id ?? '');
  };

  const handleMoveSlide = (direction: -1 | 1) => {
    if (!onChangeConfig) return;
    const targetIdx = safeSlideIdx + direction;
    if (targetIdx < 0 || targetIdx >= slides.length) return;
    const copy = [...slides];
    const [moved] = copy.splice(safeSlideIdx, 1);
    copy.splice(targetIdx, 0, moved);
    onChangeConfig({...config, slides: copy});
    setActiveSlideIndex(targetIdx);
  };

  const animClass =
    activeSlide.animationStyle === 'breeze'
      ? 'balloon-float-breeze'
      : activeSlide.animationStyle === 'sparkle'
        ? 'balloon-float-sparkle'
        : 'balloon-float-gentle';

  const bgStyle: React.CSSProperties = {
    background:
      activeSlide.background.style === 'pastel-dots'
        ? `radial-gradient(circle at 20% 18%, ${activeSlide.background.accentColor} 0%, transparent 45%), radial-gradient(circle at 82% 76%, #DCEEFF 0%, transparent 48%), ${activeSlide.background.color}`
        : activeSlide.background.style === 'gradient'
          ? `linear-gradient(155deg, ${activeSlide.background.color} 0%, ${activeSlide.background.accentColor} 100%)`
          : activeSlide.background.color,
  };

  const balloonStage = (
    <div
      style={bgStyle}
      className="relative flex w-full flex-col overflow-hidden rounded-[22px] border border-white/90 px-4 py-4 shadow-[0_14px_34px_-14px_rgba(16,35,66,0.28)]"
    >
      {/* Top heading & sound toggle */}
      <div className="mb-2 flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1 text-center">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#0B7AF4]">
            Balloon Burst {slides.length > 1 ? `• Slide ${safeSlideIdx + 1}/${slides.length}` : ''}
          </p>
          <h2 className="mt-0.5 truncate font-display text-[19px] font-extrabold text-[#102342]">
            {activeSlide.title || 'Pop Your Surprises'}
          </h2>
          <p className="mx-auto mt-1 max-w-sm text-[11.5px] font-medium leading-snug text-[#4B6384]">
            {activeSlide.instructions}
          </p>
        </div>

        {mode === 'play' ? (
          <button
            type="button"
            onClick={handleToggleSound}
            aria-label={soundMuted ? 'Unmute game sounds' : 'Mute game sounds'}
            title={soundMuted ? 'Sound off — tap to turn on' : 'Sound on — tap to mute'}
            className="editor-icon-btn flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
          >
            {soundMuted ? (
              <VolumeX className="h-3.5 w-3.5 text-[#0A58CC]" aria-hidden="true" />
            ) : (
              <Volume2 className="h-3.5 w-3.5 text-[#0A58CC]" aria-hidden="true" />
            )}
          </button>
        ) : null}
      </div>

      {/* Recipient progress indicator */}
      {mode === 'play' ? (
        <div className="mx-auto mb-3 flex items-center gap-2 rounded-full bg-white/80 px-3 py-1 text-[11px] font-bold text-[#0A58CC] shadow-sm">
          <Sparkles className="h-3.5 w-3.5 text-[#F59E0B]" aria-hidden="true" />
          <span>
            {discoveredOnSlide} of {activeSlide.balloons.length} discovered
          </span>
          {allDiscoveredOnSlide ? (
            <span className="rounded-full bg-[#DCFCE7] px-2 py-0.5 text-[10px] font-extrabold text-[#15803D]">
              All Found!
            </span>
          ) : null}
        </div>
      ) : null}

      {/* Floating Balloons Grid */}
      <div
        className={`grid flex-1 place-items-center gap-x-3 gap-y-4 py-2 ${
          activeSlide.balloonCount === 3
            ? 'grid-cols-3'
            : activeSlide.balloonCount === 9
              ? 'grid-cols-3'
              : 'grid-cols-3'
        }`}
      >
        {activeSlide.balloons.map((balloon, idx) => {
          const isPopping = poppingId === balloon.id;
          const isDiscovered = mode === 'play' && discoveredSet.has(balloon.id);
          const isSelectedInEdit = mode === 'edit' && selectedBalloon?.id === balloon.id;
          const meta = SURPRISE_TYPE_META[balloon.surprise.type] ?? SURPRISE_TYPE_META.text;

          return (
            <div
              key={balloon.id}
              className="relative flex flex-col items-center justify-center"
            >
              {/* Pop burst ring & particles */}
              {isPopping ? (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 flex items-center justify-center"
                >
                  <span
                    className="balloon-pop-ring h-16 w-16 rounded-full border-4"
                    style={{borderColor: balloon.color}}
                  />
                  {POP_PARTICLES.map((p) => (
                    <span
                      key={p.id}
                      className="ic-burst-particle absolute h-2.5 w-2.5 rounded-full"
                      style={
                        {
                          backgroundColor: p.id % 2 === 0 ? balloon.color : '#FFD166',
                          '--tx': p.tx,
                          '--ty': p.ty,
                          '--rot': p.rot,
                        } as React.CSSProperties
                      }
                    />
                  ))}
                </div>
              ) : null}

              <button
                type="button"
                onClick={() => {
                  if (mode === 'edit') {
                    setSelectedBalloonId(balloon.id);
                  } else {
                    triggerBalloonPop(balloon, idx);
                  }
                }}
                aria-label={
                  isDiscovered
                    ? `Balloon ${idx + 1} discovered — tap to view surprise again`
                    : `Pop balloon ${idx + 1}`
                }
                style={{animationDelay: `${idx * 0.28}s`}}
                className={`group relative flex flex-col items-center transition-transform focus:outline-none ${
                  !isPopping && !isDiscovered ? animClass : ''
                } ${isPopping ? 'balloon-pop-burst' : 'hover:scale-105 active:scale-95'} ${
                  isSelectedInEdit
                    ? 'rounded-[18px] ring-2 ring-[#0B7AF4] ring-offset-2 ring-offset-transparent'
                    : ''
                }`}
              >
                {isDiscovered ? (
                  <div className="flex h-[78px] w-[66px] flex-col items-center justify-center gap-1 rounded-[18px] border border-white/95 bg-white/85 px-1 shadow-md sm:h-[86px] sm:w-[74px]">
                    <span className="text-[18px] leading-none">{meta.emoji}</span>
                    <span className="flex items-center gap-0.5 rounded-full bg-[#DCFCE7] px-1.5 py-0.5 text-[8.5px] font-extrabold text-[#15803D]">
                      <Check className="h-2.5 w-2.5" strokeWidth={3} aria-hidden="true" />
                      Found
                    </span>
                  </div>
                ) : (
                  <svg
                    viewBox="0 0 100 132"
                    className="h-[88px] w-[70px] drop-shadow-[0_10px_14px_rgba(16,35,66,0.2)] sm:h-[98px] sm:w-[78px]"
                  >
                    <defs>
                      <radialGradient id={`bg-${balloon.id}`} cx="32%" cy="26%" r="68%">
                        <stop offset="0%" stopColor={balloon.accentColor} />
                        <stop offset="55%" stopColor={balloon.color} />
                        <stop offset="100%" stopColor={balloon.color} stopOpacity="0.88" />
                      </radialGradient>
                    </defs>
                    {/* String */}
                    <path
                      d="M50 96 Q44 108 52 118 T49 130"
                      fill="none"
                      stroke="#7C94B3"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    {/* Balloon body */}
                    <ellipse cx="50" cy="48" rx="35" ry="42" fill={`url(#bg-${balloon.id})`} />
                    {/* Knot */}
                    <path d="M44 90 L56 90 L50 98 Z" fill={balloon.color} />
                    {/* Highlight shine */}
                    <ellipse
                      cx="35"
                      cy="30"
                      rx="8"
                      ry="15"
                      transform="rotate(24 35 30)"
                      fill="rgba(255,255,255,0.48)"
                    />
                    {/* Balloon number */}
                    <text
                      x="50"
                      y="54"
                      textAnchor="middle"
                      fontSize="22"
                      fontWeight="800"
                      fill="#FFFFFF"
                      style={{textShadow: '0 1px 4px rgba(0,0,0,0.22)'}}
                    >
                      {idx + 1}
                    </text>
                  </svg>
                )}

                {mode === 'edit' ? (
                  <span className="mt-0.5 rounded-full bg-white/85 px-1.5 py-0.5 text-[9px] font-bold text-[#0A58CC] shadow-sm">
                    {meta.emoji} {meta.shortLabel}
                  </span>
                ) : null}
              </button>
            </div>
          );
        })}
      </div>

      {/* Multi-slide switcher inside Play mode */}
      {mode === 'play' && slides.length > 1 ? (
        <div className="mt-2 flex items-center justify-center gap-2 border-t border-white/60 pt-2.5">
          <button
            type="button"
            disabled={safeSlideIdx === 0}
            onClick={() => setActiveSlideIndex((i) => Math.max(0, i - 1))}
            className="editor-format-btn flex h-7 w-7 items-center justify-center rounded-full disabled:opacity-40"
            aria-label="Previous balloon slide"
          >
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <div className="flex items-center gap-1.5">
            {slides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setActiveSlideIndex(idx)}
                className={`h-2 rounded-full transition-all ${
                  idx === safeSlideIdx ? 'w-5 bg-[#0B7AF4]' : 'w-2 bg-[#B6CFE8]'
                }`}
                aria-label={`Balloon slide ${idx + 1}`}
              />
            ))}
          </div>
          <button
            type="button"
            disabled={safeSlideIdx >= slides.length - 1}
            onClick={() => setActiveSlideIndex((i) => Math.min(slides.length - 1, i + 1))}
            className="editor-format-btn flex h-7 w-7 items-center justify-center rounded-full disabled:opacity-40"
            aria-label="Next balloon slide"
          >
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </div>
  );

  return (
    <div className={`flex min-h-0 w-full flex-col gap-3 ${className}`}>
      {mode === 'play' ? (
        <div className="mx-auto flex w-full max-w-md flex-1 items-center justify-center">
          {balloonStage}
        </div>
      ) : (
        <div className="mx-auto flex min-h-0 w-full max-w-2xl flex-1 flex-col gap-3 overflow-y-auto px-1 pb-2">
          {/* Slide Selector Bar */}
          <div className="flex items-center gap-2 rounded-[14px] border border-white/85 bg-[#F2F7FE] p-2 shadow-sm">
            <div className="no-scrollbar flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto">
              {slides.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setActiveSlideIndex(idx);
                    setSelectedBalloonId(s.balloons[0]?.id ?? '');
                  }}
                  className={`shrink-0 rounded-[9px] px-2.5 py-1.5 text-[11px] font-extrabold transition-colors ${
                    idx === safeSlideIdx
                      ? 'bg-[#0B7AF4] text-white shadow-sm'
                      : 'bg-white text-[#0A58CC] hover:bg-[#E4F0FE]'
                  }`}
                >
                  Slide {idx + 1}
                </button>
              ))}
              <button
                type="button"
                onClick={handleAddSlide}
                disabled={slides.length >= 10}
                className="inline-flex shrink-0 items-center gap-1 rounded-[9px] border border-dashed border-[#8DBEF5] bg-white/80 px-2.5 py-1.5 text-[11px] font-bold text-[#0B7AF4] hover:bg-[#EBF4FE] disabled:opacity-40"
              >
                <Plus className="h-3 w-3" aria-hidden="true" />
                Add
              </button>
            </div>
            <div className="flex shrink-0 items-center gap-1 border-l border-[#D4E6FA] pl-1.5">
              <button
                type="button"
                disabled={safeSlideIdx <= 0}
                onClick={() => handleMoveSlide(-1)}
                aria-label="Move slide left"
                className="editor-format-btn flex h-7 w-7 items-center justify-center rounded-[7px] disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                disabled={safeSlideIdx >= slides.length - 1}
                onClick={() => handleMoveSlide(1)}
                aria-label="Move slide right"
                className="editor-format-btn flex h-7 w-7 items-center justify-center rounded-[7px] disabled:opacity-40"
              >
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                disabled={slides.length >= 10}
                onClick={handleDuplicateSlide}
                aria-label="Duplicate slide"
                className="editor-format-btn flex h-7 w-7 items-center justify-center rounded-[7px] disabled:opacity-40"
              >
                <Copy className="h-3 w-3" aria-hidden="true" />
              </button>
              <button
                type="button"
                disabled={slides.length <= 1}
                onClick={handleDeleteSlide}
                aria-label="Delete slide"
                className="flex h-7 w-7 items-center justify-center rounded-[7px] border border-[#FECACA] bg-[#FEF2F2] text-[#DC2626] disabled:opacity-35"
              >
                <Trash2 className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Live Interactive Balloon Preview Stage */}
          {balloonStage}

          {/* Creator Controls Panel */}
          <div className="space-y-3 rounded-[18px] border border-white/90 bg-[#F4F9FF] p-3.5 shadow-sm">
            {/* Slide Title & Instructions */}
            <div className="grid gap-2.5 sm:grid-cols-2">
              <label className="block">
                <span className="text-[10.5px] font-extrabold uppercase tracking-[0.06em] text-[#0A58CC]">
                  Slide Title
                </span>
                <input
                  type="text"
                  maxLength={60}
                  value={activeSlide.title}
                  onChange={(e) =>
                    updateSlide(safeSlideIdx, (s) => ({...s, title: e.target.value}))
                  }
                  className="mt-1 h-9 w-full rounded-[10px] border border-[#CFE2F7] bg-white px-3 text-[12.5px] font-semibold text-[#102342] outline-none focus:border-[#0B7AF4]"
                />
              </label>

              <div>
                <span className="text-[10.5px] font-extrabold uppercase tracking-[0.06em] text-[#0A58CC]">
                  Balloon Count
                </span>
                <div className="mt-1 grid grid-cols-3 gap-1.5">
                  {([3, 6, 9] as BalloonCountOption[]).map((count) => (
                    <button
                      key={count}
                      type="button"
                      onClick={() =>
                        updateSlide(safeSlideIdx, (s) => syncBalloonCount(s, count))
                      }
                      className={`h-9 rounded-[10px] text-[12px] font-extrabold transition-colors ${
                        activeSlide.balloonCount === count
                          ? 'bg-[#0B7AF4] text-white shadow-sm'
                          : 'border border-[#CFE2F7] bg-white text-[#0A58CC] hover:bg-[#EBF4FE]'
                      }`}
                    >
                      {count}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <label className="block">
              <span className="text-[10.5px] font-extrabold uppercase tracking-[0.06em] text-[#0A58CC]">
                Instructions
              </span>
              <textarea
                rows={2}
                maxLength={180}
                value={activeSlide.instructions}
                onChange={(e) =>
                  updateSlide(safeSlideIdx, (s) => ({...s, instructions: e.target.value}))
                }
                className="mt-1 w-full rounded-[10px] border border-[#CFE2F7] bg-white px-3 py-2 text-[12px] font-medium text-[#102342] outline-none focus:border-[#0B7AF4]"
              />
            </label>

            {/* Animation & Sound Toggles */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#DCE9F8] pt-2.5">
              <div className="flex items-center gap-1.5">
                <span className="text-[10.5px] font-extrabold uppercase tracking-[0.06em] text-[#0A58CC]">
                  Motion:
                </span>
                {([
                  {id: 'float-gentle', label: 'Float'},
                  {id: 'breeze', label: 'Breeze'},
                  {id: 'sparkle', label: 'Sparkle'},
                ] as Array<{id: BalloonAnimationStyle; label: string}>).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      updateSlide(safeSlideIdx, (s) => ({...s, animationStyle: opt.id}))
                    }
                    className={`rounded-[8px] px-2.5 py-1 text-[11px] font-bold ${
                      activeSlide.animationStyle === opt.id
                        ? 'bg-[#0B7AF4] text-white'
                        : 'bg-white text-[#0A58CC]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                {(['pop', 'confetti', 'reveal'] as const).map((soundKey) => (
                  <button
                    key={soundKey}
                    type="button"
                    onClick={() =>
                      onChangeConfig?.({
                        ...config,
                        sounds: {...config.sounds, [soundKey]: !config.sounds[soundKey]},
                      })
                    }
                    className={`rounded-[8px] px-2 py-1 text-[10.5px] font-bold capitalize ${
                      config.sounds[soundKey]
                        ? 'bg-[#DCFCE7] text-[#15803D]'
                        : 'bg-white text-[#64748B]'
                    }`}
                  >
                    {soundKey} {config.sounds[soundKey] ? 'On' : 'Off'}
                  </button>
                ))}
              </div>
            </div>

            {/* Selected Balloon Surprise Editor */}
            {selectedBalloon ? (
              <div className="rounded-[14px] border border-[#CFE2F7] bg-white p-3">
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-[12.5px] font-extrabold text-[#102342]">
                    Editing {selectedBalloon.label} Surprise
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      triggerBalloonPop(
                        selectedBalloon,
                        activeSlide.balloons.findIndex((b) => b.id === selectedBalloon.id),
                        true,
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-full bg-[#0B7AF4] px-3 py-1 text-[11px] font-extrabold text-white shadow-sm hover:bg-[#0867D4]"
                  >
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    Test Pop
                  </button>
                </div>

                {/* Color Swatches */}
                <div className="mb-3 flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 text-[10.5px] font-bold text-[#5B7292]">Color:</span>
                  {BALLOON_PALETTE.map((swatch) => (
                    <button
                      key={swatch.name}
                      type="button"
                      title={swatch.name}
                      onClick={() =>
                        updateBalloon(selectedBalloon.id, (b) => ({
                          ...b,
                          color: swatch.color,
                          accentColor: swatch.accent,
                        }))
                      }
                      className={`h-6 w-6 rounded-full border-2 transition-transform ${
                        selectedBalloon.color === swatch.color
                          ? 'scale-110 border-[#0B7AF4]'
                          : 'border-white shadow-sm'
                      }`}
                      style={{backgroundColor: swatch.color}}
                    />
                  ))}
                </div>

                {/* Surprise Content Type Picker */}
                <div className="mb-3">
                  <span className="text-[10.5px] font-bold text-[#5B7292]">Surprise Type:</span>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {(Object.keys(SURPRISE_TYPE_META) as SurpriseContentType[]).map((typeKey) => {
                      const info = SURPRISE_TYPE_META[typeKey];
                      const active = selectedBalloon.surprise.type === typeKey;
                      return (
                        <button
                          key={typeKey}
                          type="button"
                          onClick={() =>
                            updateBalloon(selectedBalloon.id, (b) => ({
                              ...b,
                              surprise: {...b.surprise, type: typeKey},
                            }))
                          }
                          className={`inline-flex items-center gap-1 rounded-[9px] px-2.5 py-1 text-[11px] font-bold ${
                            active
                              ? 'bg-[#0B7AF4] text-white'
                              : 'bg-[#F0F6FD] text-[#0A58CC] hover:bg-[#E0EEFC]'
                          }`}
                        >
                          <span>{info.emoji}</span>
                          {info.shortLabel}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Surprise Title & Message */}
                <div className="space-y-2">
                  <input
                    type="text"
                    placeholder="Surprise title"
                    maxLength={80}
                    value={selectedBalloon.surprise.title}
                    onChange={(e) =>
                      updateBalloon(selectedBalloon.id, (b) => ({
                        ...b,
                        surprise: {...b.surprise, title: e.target.value},
                      }))
                    }
                    className="h-9 w-full rounded-[9px] border border-[#CFE2F7] bg-[#F8FBFF] px-3 text-[12px] font-bold text-[#102342] outline-none focus:border-[#0B7AF4]"
                  />
                  <textarea
                    rows={2}
                    placeholder="Write a personal birthday message, promise, or note..."
                    maxLength={600}
                    value={selectedBalloon.surprise.message}
                    onChange={(e) =>
                      updateBalloon(selectedBalloon.id, (b) => ({
                        ...b,
                        surprise: {...b.surprise, message: e.target.value},
                      }))
                    }
                    className="w-full rounded-[9px] border border-[#CFE2F7] bg-[#F8FBFF] px-3 py-2 text-[12px] font-medium text-[#102342] outline-none focus:border-[#0B7AF4]"
                  />

                  {/* Media Upload for photo / memory / video / audio */}
                  {['photo', 'memory', 'video', 'audio'].includes(selectedBalloon.surprise.type) ? (
                    <div className="rounded-[10px] border border-dashed border-[#A0C4EC] bg-[#F4F9FF] p-2.5">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept={
                          selectedBalloon.surprise.type === 'video'
                            ? 'video/*'
                            : selectedBalloon.surprise.type === 'audio'
                              ? 'audio/*'
                              : 'image/*'
                        }
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          e.target.value = '';
                          if (file) void handleUploadSurpriseMedia(file);
                        }}
                      />
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="truncate text-[11px] font-semibold text-[#4C6282]">
                          {selectedBalloon.surprise.mediaUrl
                            ? 'Media attached ✓'
                            : `Upload ${selectedBalloon.surprise.type === 'memory' ? 'photo' : selectedBalloon.surprise.type}`}
                        </span>
                        <button
                          type="button"
                          disabled={uploadingMedia}
                          onClick={() => fileInputRef.current?.click()}
                          className="inline-flex h-8 items-center gap-1.5 rounded-[8px] bg-[#0B7AF4] px-3 text-[11px] font-bold text-white hover:bg-[#0867D4] disabled:opacity-55"
                        >
                          {uploadingMedia ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                          ) : (
                            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          {selectedBalloon.surprise.mediaUrl ? 'Replace' : 'Upload'}
                        </button>
                      </div>
                      {uploadError ? (
                        <p className="mt-1 text-[10.5px] font-bold text-[#DC2626]">{uploadError}</p>
                      ) : null}
                    </div>
                  ) : null}

                  {/* Optional Coupon Code for gift surprises */}
                  {selectedBalloon.surprise.type === 'gift' ? (
                    <input
                      type="text"
                      placeholder="Optional gift or coupon code (e.g. BDAY-TREAT)"
                      maxLength={32}
                      value={selectedBalloon.surprise.couponCode ?? ''}
                      onChange={(e) =>
                        updateBalloon(selectedBalloon.id, (b) => ({
                          ...b,
                          surprise: {...b.surprise, couponCode: e.target.value},
                        }))
                      }
                      className="h-9 w-full rounded-[9px] border border-[#F59E0B]/50 bg-[#FFFBEB] px-3 font-mono text-[12px] font-bold text-[#92400E] outline-none"
                    />
                  ) : null}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* Shared Full-Screen Surprise Reveal Modal */}
      {revealedItem ? (
        <SurpriseRevealModal
          surprise={revealedItem.balloon.surprise}
          sourceLabel={revealedItem.label}
          celebrationStyle={activeSlide.animationStyle === 'sparkle' ? 'sparkle' : 'confetti'}
          onClose={() => setRevealedItem(null)}
        />
      ) : null}
    </div>
  );
};
