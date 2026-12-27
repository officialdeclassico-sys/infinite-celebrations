import React, {useCallback, useEffect, useRef, useState} from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Loader2,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {uploadEditorMediaAsset} from '../../lib/editorRepository';
import {
  createDefaultScratchSlide,
  duplicateScratchSlide,
  SCRATCH_THEME_OPTIONS,
  SURPRISE_TYPE_META,
} from '../../utils/celebrationGames';
import type {
  ScratchAnimationStyle,
  ScratchGameConfig,
  ScratchSlide,
  ScratchSurfaceTheme,
  ScratchThresholdOption,
  SurpriseContentType,
} from '../../utils/editorTypes';
import {
  getGameSfxMuted,
  playConfettiSound,
  playScratchThresholdSound,
  playSurpriseRevealSound,
  setGameSfxMuted,
  subscribeGameSfxMuted,
  stopScratchSound,
  unlockGameSfx,
  updateScratchSound,
} from '../../utils/gameSounds';
import {SurpriseRevealModal} from './SurpriseRevealModal';

interface ScratchCardStageProps {
  mode: 'edit' | 'play';
  config: ScratchGameConfig;
  templateId?: string;
  onChangeConfig?: (next: ScratchGameConfig) => void;
  /** Session-scoped completed slide IDs for recipient progress preservation */
  completedSlideIds?: string[];
  onCompleteSlide?: (slideId: string) => void;
  className?: string;
}

const CANVAS_W = 420;
const CANVAS_H = 260;

function paintScratchFoil(
  ctx: CanvasRenderingContext2D,
  theme: ScratchSurfaceTheme,
  customColor?: string,
  customLabel?: string,
) {
  ctx.globalCompositeOperation = 'source-over';
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

  const grad = ctx.createLinearGradient(0, 0, CANVAS_W, CANVAS_H);
  let textColor = '#5B3D00';
  let label = 'SCRATCH TO REVEAL';

  switch (theme) {
    case 'silver':
      grad.addColorStop(0, '#99A8B8');
      grad.addColorStop(0.35, '#E9F0F7');
      grad.addColorStop(0.68, '#8E9FB0');
      grad.addColorStop(1, '#F2F6FA');
      textColor = '#273A50';
      break;
    case 'romantic-pink':
      grad.addColorStop(0, '#F472B6');
      grad.addColorStop(0.4, '#FBCFE8');
      grad.addColorStop(0.75, '#EC4899');
      grad.addColorStop(1, '#FFD8EA');
      textColor = '#731444';
      break;
    case 'icy-blue':
      grad.addColorStop(0, '#3898FF');
      grad.addColorStop(0.4, '#C4E5FF');
      grad.addColorStop(0.78, '#0B7AF4');
      grad.addColorStop(1, '#DCF0FF');
      textColor = '#05357B';
      break;
    case 'birthday-confetti':
      grad.addColorStop(0, '#60A5FA');
      grad.addColorStop(0.48, '#F472B6');
      grad.addColorStop(1, '#FBBF24');
      textColor = '#102342';
      break;
    case 'custom': {
      const base = customColor && /^#[0-9a-fA-F]{3,8}$/.test(customColor) ? customColor : '#7C3AED';
      grad.addColorStop(0, base);
      grad.addColorStop(0.55, '#FFFFFF');
      grad.addColorStop(1, base);
      textColor = '#102342';
      label = (customLabel || 'SCRATCH ME').toUpperCase();
      break;
    }
    case 'gold':
    default:
      grad.addColorStop(0, '#C98F14');
      grad.addColorStop(0.32, '#FCE594');
      grad.addColorStop(0.68, '#BF830E');
      grad.addColorStop(1, '#FDECA6');
      textColor = '#563800';
      break;
  }

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Subtle foil texture dots / confetti flecks
  for (let i = 0; i < (theme === 'birthday-confetti' ? 68 : 44); i += 1) {
    const x = (i * 89) % CANVAS_W;
    const y = (i * 53) % CANVAS_H;
    const r = theme === 'birthday-confetti' ? 4 + (i % 5) : 1.5 + (i % 3);
    ctx.beginPath();
    if (theme === 'birthday-confetti') {
      const colors = ['#FFFFFF', '#FEF08A', '#FBCFE8', '#BAE6FD', '#BBF7D0'];
      ctx.fillStyle = colors[i % colors.length];
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.34)';
    }
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Diagonal shimmer band
  const shine = ctx.createLinearGradient(0, 0, CANVAS_W, 0);
  shine.addColorStop(0, 'rgba(255,255,255,0)');
  shine.addColorStop(0.5, 'rgba(255,255,255,0.35)');
  shine.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = shine;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Center prompt text
  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 22px system-ui, -apple-system, sans-serif';
  ctx.fillText(label, CANVAS_W / 2, CANVAS_H / 2 - 10);
  ctx.font = '600 13px system-ui, -apple-system, sans-serif';
  ctx.fillText('Swipe or drag across the card ✨', CANVAS_W / 2, CANVAS_H / 2 + 18);
}

export const ScratchCardStage: React.FC<ScratchCardStageProps> = ({
  mode,
  config,
  templateId = 'birthday-template',
  onChangeConfig,
  completedSlideIds = [],
  onCompleteSlide,
  className = '',
}) => {
  const slides = config.slides.length > 0 ? config.slides : [createDefaultScratchSlide(1, 'gold')];
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const safeSlideIdx = Math.min(activeSlideIndex, slides.length - 1);
  const activeSlide = slides[safeSlideIdx] ?? slides[0];

  const [percentBySlide, setPercentBySlide] = useState<Record<string, number>>({});
  const [localCompleted, setLocalCompleted] = useState<string[]>([]);
  const [showRevealModal, setShowRevealModal] = useState(false);
  const [soundMuted, setSoundMuted] = useState<boolean>(() => getGameSfxMuted());
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [scratchResetNonce, setScratchResetNonce] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{x: number; y: number; time: number} | null>(null);
  const lastMeasureRef = useRef(0);
  const thresholdPlayedRef = useRef<Set<string>>(new Set());
  const revealTimerRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Sync sound preference across all slides and game pages in this session
  useEffect(() => {
    return subscribeGameSfxMuted(setSoundMuted);
  }, []);

  // Stop any active scratch loop and pending reveal timer on slide switch or unmount
  useEffect(() => {
    stopScratchSound(true);
    isDrawingRef.current = false;
    lastPointRef.current = null;
    return () => {
      stopScratchSound(true);
      if (revealTimerRef.current !== null) {
        window.clearTimeout(revealTimerRef.current);
        revealTimerRef.current = null;
      }
    };
  }, [activeSlide.id]);

  const handleToggleSound = () => {
    unlockGameSfx();
    setGameSfxMuted(!soundMuted);
  };

  const isCompleted =
    mode === 'play' &&
    (completedSlideIds.includes(activeSlide.id) || localCompleted.includes(activeSlide.id));
  const currentPercent = isCompleted ? 100 : (percentBySlide[activeSlide.id] ?? 0);

  // Paint scratch foil whenever active slide, theme, or reset changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (isCompleted) {
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
      return;
    }

    paintScratchFoil(
      ctx,
      activeSlide.surfaceTheme,
      activeSlide.customSurfaceColor,
      activeSlide.customSurfaceLabel,
    );
  }, [
    activeSlide.id,
    activeSlide.surfaceTheme,
    activeSlide.customSurfaceColor,
    activeSlide.customSurfaceLabel,
    isCompleted,
    scratchResetNonce,
  ]);

  const completeActiveScratch = useCallback(() => {
    // Stop scratching audio immediately before playing reveal chimes
    stopScratchSound(false);
    isDrawingRef.current = false;
    lastPointRef.current = null;

    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, CANVAS_W, CANVAS_H);
    }

    setPercentBySlide((prev) => ({...prev, [activeSlide.id]: 100}));
    if (mode === 'play') {
      onCompleteSlide?.(activeSlide.id);
      setLocalCompleted((prev) =>
        prev.includes(activeSlide.id) ? prev : [...prev, activeSlide.id],
      );
    }

    const alreadyTriggered = thresholdPlayedRef.current.has(activeSlide.id);
    if (!alreadyTriggered) {
      thresholdPlayedRef.current.add(activeSlide.id);
      if (!soundMuted) {
        // Subtle reveal shimmer right as threshold is reached
        playScratchThresholdSound(false);
        if (config.sounds.confetti) {
          window.setTimeout(() => playConfettiSound(false), 110);
        }
      }
    }

    if (revealTimerRef.current !== null) {
      window.clearTimeout(revealTimerRef.current);
    }
    revealTimerRef.current = window.setTimeout(() => {
      revealTimerRef.current = null;
      if (!soundMuted && config.sounds.reveal) {
        playSurpriseRevealSound(false);
      }
      setShowRevealModal(true);
    }, 240);
  }, [
    activeSlide.id,
    config.sounds.confetti,
    config.sounds.reveal,
    mode,
    onCompleteSlide,
    soundMuted,
  ]);

  const measureScratchedPercent = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const imageData = ctx.getImageData(0, 0, CANVAS_W, CANVAS_H).data;
    let cleared = 0;
    let total = 0;
    // Sample every 12th pixel (fast & accurate enough for real progress bar)
    const stride = 12 * 4;
    for (let i = 3; i < imageData.length; i += stride) {
      total += 1;
      if (imageData[i] < 120) cleared += 1;
    }
    const pct = total > 0 ? Math.min(100, Math.round((cleared / total) * 100)) : 0;
    setPercentBySlide((prev) => ({...prev, [activeSlide.id]: pct}));

    if (pct >= activeSlide.revealThreshold) {
      isDrawingRef.current = false;
      completeActiveScratch();
    }
  }, [activeSlide.id, activeSlide.revealThreshold, completeActiveScratch]);

  const getCanvasPoint = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    return {
      x: ((clientX - rect.left) / rect.width) * CANVAS_W,
      y: ((clientY - rect.top) / rect.height) * CANVAS_H,
    };
  };

  const scratchAtPoint = (pt: {x: number; y: number}, isInitialTap = false) => {
    const canvas = canvasRef.current;
    if (!canvas || isCompleted) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 44;

    const nowMs = performance.now();
    const prev = lastPointRef.current;
    ctx.beginPath();
    if (prev) {
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(pt.x, pt.y);
      ctx.stroke();
    } else {
      ctx.arc(pt.x, pt.y, 22, 0, Math.PI * 2);
      ctx.fill();
    }

    // Compute real hand-movement velocity (px/ms) for smooth synchronized scratch sound
    let velocity = 0;
    if (prev) {
      const dx = pt.x - prev.x;
      const dy = pt.y - prev.y;
      const dist = Math.hypot(dx, dy);
      const dt = Math.max(4, nowMs - prev.time);
      velocity = dist / dt;
    }
    lastPointRef.current = {x: pt.x, y: pt.y, time: nowMs};

    if (!soundMuted && config.sounds.scratch && (!isInitialTap || prev !== null)) {
      if (velocity > 0.03) {
        updateScratchSound(velocity, soundMuted);
      }
    }

    const nowWall = Date.now();
    if (nowWall - lastMeasureRef.current > 110) {
      lastMeasureRef.current = nowWall;
      measureScratchedPercent();
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (isCompleted) return;
    unlockGameSfx();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Some older mobile WebViews may throw on setPointerCapture
    }
    isDrawingRef.current = true;
    lastPointRef.current = null;
    const pt = getCanvasPoint(e.clientX, e.clientY);
    if (pt) scratchAtPoint(pt, true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || isCompleted) return;
    const pt = getCanvasPoint(e.clientX, e.clientY);
    if (pt) scratchAtPoint(pt, false);
  };

  const handlePointerUp = () => {
    stopScratchSound(false);
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    lastPointRef.current = null;
    measureScratchedPercent();
  };

  const updateSlide = (slideIdx: number, updater: (slide: ScratchSlide) => ScratchSlide) => {
    if (!onChangeConfig) return;
    const nextSlides = slides.map((s, idx) => (idx === slideIdx ? updater(s) : s));
    onChangeConfig({...config, slides: nextSlides});
  };

  const handleAddSlide = () => {
    if (!onChangeConfig || slides.length >= 10) return;
    const themes: ScratchSurfaceTheme[] = [
      'gold',
      'romantic-pink',
      'icy-blue',
      'silver',
      'birthday-confetti',
    ];
    const nextSlide = createDefaultScratchSlide(
      slides.length + 1,
      themes[slides.length % themes.length],
    );
    onChangeConfig({...config, slides: [...slides, nextSlide]});
    setActiveSlideIndex(slides.length);
  };

  const handleDuplicateSlide = () => {
    if (!onChangeConfig || slides.length >= 10) return;
    const copy = duplicateScratchSlide(activeSlide);
    const nextSlides = [
      ...slides.slice(0, safeSlideIdx + 1),
      copy,
      ...slides.slice(safeSlideIdx + 1),
    ];
    onChangeConfig({...config, slides: nextSlides});
    setActiveSlideIndex(safeSlideIdx + 1);
  };

  const handleDeleteSlide = () => {
    if (!onChangeConfig || slides.length <= 1) return;
    const nextSlides = slides.filter((_, idx) => idx !== safeSlideIdx);
    onChangeConfig({...config, slides: nextSlides});
    setActiveSlideIndex(Math.max(0, safeSlideIdx - 1));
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

  const handleUploadHiddenMedia = async (file: File) => {
    const kind =
      activeSlide.hiddenContent.type === 'video'
        ? 'video'
        : activeSlide.hiddenContent.type === 'audio'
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
    updateSlide(safeSlideIdx, (s) => ({
      ...s,
      hiddenContent: {
        ...s.hiddenContent,
        mediaUrl: result.asset!.url,
        mediaCaption: s.hiddenContent.mediaCaption || file.name.replace(/\.[^.]+$/, ''),
      },
    }));
  };

  const handleResetTestScratch = () => {
    stopScratchSound(true);
    thresholdPlayedRef.current.delete(activeSlide.id);
    setPercentBySlide((prev) => ({...prev, [activeSlide.id]: 0}));
    setScratchResetNonce((n) => n + 1);
  };

  const hiddenMeta =
    SURPRISE_TYPE_META[activeSlide.hiddenContent.type] ?? SURPRISE_TYPE_META.text;

  const scratchStage = (
    <div
      style={{
        background: `linear-gradient(155deg, ${activeSlide.background.color} 0%, ${activeSlide.background.accentColor} 100%)`,
      }}
      className="relative flex w-full flex-col items-center rounded-[22px] border border-white/90 px-4 py-4 shadow-[0_14px_34px_-14px_rgba(16,35,66,0.28)]"
    >
      {/* Header */}
      <div className="mb-3 flex w-full items-start justify-between gap-2">
        <div className="min-w-0 flex-1 text-center">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#0B7AF4]">
            Scratch Card {slides.length > 1 ? `• Slide ${safeSlideIdx + 1}/${slides.length}` : ''}
          </p>
          <h2 className="mt-0.5 truncate font-display text-[19px] font-extrabold text-[#102342]">
            {activeSlide.title || 'Scratch Your Surprise'}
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

      {/* Real HTML5 Scratch Surface Card */}
      <div
        className={`relative aspect-[420/260] w-full max-w-[400px] select-none overflow-hidden rounded-[20px] border-4 border-white bg-gradient-to-br from-[#FFFFFF] via-[#F4F9FF] to-[#E6F1FE] shadow-[0_14px_30px_-10px_rgba(16,35,66,0.32)] ${
          isCompleted ? 'ic-scratch-glow' : ''
        }`}
      >
        {/* Underlying Hidden Surprise Preview */}
        <div className="flex h-full w-full flex-col items-center justify-center p-5 text-center">
          <span className="text-[32px] leading-none">{hiddenMeta.emoji}</span>
          <h3 className="mt-2 font-display text-[17px] font-extrabold text-[#102342]">
            {activeSlide.hiddenContent.title}
          </h3>
          <p className="mt-1 line-clamp-3 text-[12px] font-medium text-[#425A7B]">
            {activeSlide.hiddenContent.message}
          </p>
          {isCompleted ? (
            <button
              type="button"
              onClick={() => {
                unlockGameSfx();
                if (!soundMuted && config.sounds.reveal) {
                  playSurpriseRevealSound(false);
                }
                setShowRevealModal(true);
              }}
              className="mt-3 inline-flex items-center gap-1 rounded-full bg-[#0B7AF4] px-3.5 py-1.5 text-[11.5px] font-extrabold text-white shadow hover:bg-[#0867D4]"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              View Surprise
            </button>
          ) : null}
        </div>

        {/* Interactive HTML5 Canvas Foil Layer */}
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onPointerLeave={handlePointerUp}
          style={{touchAction: 'none'}}
          aria-label="Scratch off surface to reveal hidden surprise"
          className={`absolute inset-0 h-full w-full ${
            isCompleted ? 'pointer-events-none opacity-0' : 'cursor-pointer'
          } transition-opacity duration-300`}
        />
      </div>

      {/* Live Scratch Progress Bar */}
      <div className="mt-3 w-full max-w-[400px]">
        <div className="mb-1 flex items-center justify-between text-[11px] font-bold">
          <span className="text-[#4C6282]">
            {isCompleted ? (
              <span className="inline-flex items-center gap-1 text-[#15803D]">
                <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
                Surprise Unlocked!
              </span>
            ) : (
              `Scratched ${currentPercent}%`
            )}
          </span>
          <span className="text-[#0B7AF4]">
            {isCompleted ? '100%' : `Goal ${activeSlide.revealThreshold}%`}
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-white/85 shadow-inner">
          <div
            className={`h-full rounded-full transition-all duration-150 ${
              isCompleted
                ? 'bg-gradient-to-r from-[#22C55E] to-[#16A34A]'
                : 'bg-gradient-to-r from-[#0B7AF4] to-[#60A5FA]'
            }`}
            style={{width: `${Math.min(100, currentPercent)}%`}}
          />
        </div>
      </div>

      {/* Multi-slide switcher in Play mode */}
      {mode === 'play' && slides.length > 1 ? (
        <div className="mt-3 flex items-center justify-center gap-2">
          <button
            type="button"
            disabled={safeSlideIdx === 0}
            onClick={() => setActiveSlideIndex((i) => Math.max(0, i - 1))}
            className="editor-format-btn flex h-7 w-7 items-center justify-center rounded-full disabled:opacity-40"
            aria-label="Previous scratch card"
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
                aria-label={`Scratch slide ${idx + 1}`}
              />
            ))}
          </div>
          <button
            type="button"
            disabled={safeSlideIdx >= slides.length - 1}
            onClick={() => setActiveSlideIndex((i) => Math.min(slides.length - 1, i + 1))}
            className="editor-format-btn flex h-7 w-7 items-center justify-center rounded-full disabled:opacity-40"
            aria-label="Next scratch card"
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
          {scratchStage}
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
                  onClick={() => setActiveSlideIndex(idx)}
                  className={`shrink-0 rounded-[9px] px-2.5 py-1.5 text-[11px] font-extrabold transition-colors ${
                    idx === safeSlideIdx
                      ? 'bg-[#0B7AF4] text-white shadow-sm'
                      : 'bg-white text-[#0A58CC] hover:bg-[#E4F0FE]'
                  }`}
                >
                  Card {idx + 1}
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
                aria-label="Move scratch card left"
                className="editor-format-btn flex h-7 w-7 items-center justify-center rounded-[7px] disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                disabled={safeSlideIdx >= slides.length - 1}
                onClick={() => handleMoveSlide(1)}
                aria-label="Move scratch card right"
                className="editor-format-btn flex h-7 w-7 items-center justify-center rounded-[7px] disabled:opacity-40"
              >
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                disabled={slides.length >= 10}
                onClick={handleDuplicateSlide}
                aria-label="Duplicate scratch card"
                className="editor-format-btn flex h-7 w-7 items-center justify-center rounded-[7px] disabled:opacity-40"
              >
                <Copy className="h-3 w-3" aria-hidden="true" />
              </button>
              <button
                type="button"
                disabled={slides.length <= 1}
                onClick={handleDeleteSlide}
                aria-label="Delete scratch card"
                className="flex h-7 w-7 items-center justify-center rounded-[7px] border border-[#FECACA] bg-[#FEF2F2] text-[#DC2626] disabled:opacity-35"
              >
                <Trash2 className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Live Scratch Preview */}
          {scratchStage}

          {/* Creator Controls Panel */}
          <div className="space-y-3 rounded-[18px] border border-white/90 bg-[#F4F9FF] p-3.5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-[0.06em] text-[#0A58CC]">
                Scratch Surface &amp; Rules
              </span>
              <button
                type="button"
                onClick={handleResetTestScratch}
                className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-[#0A58CC] shadow-sm hover:bg-[#E4F0FE]"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                Reset Foil
              </button>
            </div>

            {/* 6 Themes */}
            <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
              {SCRATCH_THEME_OPTIONS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() =>
                    updateSlide(safeSlideIdx, (s) => ({...s, surfaceTheme: t.id}))
                  }
                  className={`flex flex-col items-center gap-1 rounded-[10px] border p-1.5 transition-all ${
                    activeSlide.surfaceTheme === t.id
                      ? 'border-[#0B7AF4] bg-white shadow-sm ring-1 ring-[#0B7AF4]'
                      : 'border-transparent bg-white/75 hover:bg-white'
                  }`}
                >
                  <span
                    className="h-5 w-full rounded-[6px]"
                    style={{background: t.previewCss}}
                  />
                  <span className="truncate text-[10px] font-bold text-[#102342]">
                    {t.label}
                  </span>
                </button>
              ))}
            </div>

            {/* Custom theme options */}
            {activeSlide.surfaceTheme === 'custom' ? (
              <div className="grid gap-2 sm:grid-cols-2">
                <label className="flex items-center gap-2 rounded-[10px] border border-[#CFE2F7] bg-white px-3 py-1.5">
                  <span className="text-[11px] font-bold text-[#4C6282]">Foil Color</span>
                  <input
                    type="color"
                    value={activeSlide.customSurfaceColor ?? '#7C3AED'}
                    onChange={(e) =>
                      updateSlide(safeSlideIdx, (s) => ({
                        ...s,
                        customSurfaceColor: e.target.value,
                      }))
                    }
                    className="ml-auto h-6 w-10 cursor-pointer rounded border-0 bg-transparent"
                  />
                </label>
                <input
                  type="text"
                  maxLength={24}
                  placeholder="Custom label (e.g. Scratch Me)"
                  value={activeSlide.customSurfaceLabel ?? ''}
                  onChange={(e) =>
                    updateSlide(safeSlideIdx, (s) => ({
                      ...s,
                      customSurfaceLabel: e.target.value,
                    }))
                  }
                  className="h-9 rounded-[10px] border border-[#CFE2F7] bg-white px-3 text-[12px] font-semibold text-[#102342] outline-none focus:border-[#0B7AF4]"
                />
              </div>
            ) : null}

            {/* Title, Threshold & Animation */}
            <div className="grid gap-2.5 sm:grid-cols-2">
              <label className="block">
                <span className="text-[10.5px] font-extrabold uppercase tracking-[0.06em] text-[#0A58CC]">
                  Card Title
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
                  Reveal Threshold
                </span>
                <div className="mt-1 grid grid-cols-3 gap-1.5">
                  {([50, 65, 80] as ScratchThresholdOption[]).map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() =>
                        updateSlide(safeSlideIdx, (s) => ({...s, revealThreshold: pct}))
                      }
                      className={`h-9 rounded-[10px] text-[12px] font-extrabold ${
                        activeSlide.revealThreshold === pct
                          ? 'bg-[#0B7AF4] text-white shadow-sm'
                          : 'border border-[#CFE2F7] bg-white text-[#0A58CC]'
                      }`}
                    >
                      {pct}%
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Instructions */}
            <textarea
              rows={2}
              maxLength={180}
              value={activeSlide.instructions}
              onChange={(e) =>
                updateSlide(safeSlideIdx, (s) => ({...s, instructions: e.target.value}))
              }
              className="w-full rounded-[10px] border border-[#CFE2F7] bg-white px-3 py-2 text-[12px] font-medium text-[#102342] outline-none focus:border-[#0B7AF4]"
            />

            {/* Reveal animation & sound toggles */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#DCE9F8] pt-2">
              <div className="flex items-center gap-1.5">
                <span className="text-[10.5px] font-bold text-[#0A58CC]">Reveal:</span>
                {(['confetti', 'sparkle', 'glow'] as ScratchAnimationStyle[]).map((style) => (
                  <button
                    key={style}
                    type="button"
                    onClick={() =>
                      updateSlide(safeSlideIdx, (s) => ({...s, animationStyle: style}))
                    }
                    className={`rounded-[8px] px-2.5 py-1 text-[11px] font-bold capitalize ${
                      activeSlide.animationStyle === style
                        ? 'bg-[#0B7AF4] text-white'
                        : 'bg-white text-[#0A58CC]'
                    }`}
                  >
                    {style}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1.5">
                {(['scratch', 'confetti', 'reveal'] as const).map((soundKey) => (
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

            {/* Hidden Surprise Editor */}
            <div className="rounded-[14px] border border-[#CFE2F7] bg-white p-3">
              <div className="mb-2 flex items-center justify-between gap-2">
                <h3 className="text-[12.5px] font-extrabold text-[#102342]">
                  Hidden Surprise Content
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    unlockGameSfx();
                    if (!soundMuted && config.sounds.reveal) {
                      playSurpriseRevealSound(false);
                    }
                    setShowRevealModal(true);
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-[#0B7AF4] px-3 py-1 text-[11px] font-extrabold text-white hover:bg-[#0867D4]"
                >
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  Preview Reveal
                </button>
              </div>

              <div className="mb-2.5 flex flex-wrap gap-1.5">
                {(Object.keys(SURPRISE_TYPE_META) as SurpriseContentType[]).map((typeKey) => {
                  const info = SURPRISE_TYPE_META[typeKey];
                  const active = activeSlide.hiddenContent.type === typeKey;
                  return (
                    <button
                      key={typeKey}
                      type="button"
                      onClick={() =>
                        updateSlide(safeSlideIdx, (s) => ({
                          ...s,
                          hiddenContent: {...s.hiddenContent, type: typeKey},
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

              <div className="space-y-2">
                <input
                  type="text"
                  placeholder="Hidden surprise title"
                  maxLength={80}
                  value={activeSlide.hiddenContent.title}
                  onChange={(e) =>
                    updateSlide(safeSlideIdx, (s) => ({
                      ...s,
                      hiddenContent: {...s.hiddenContent, title: e.target.value},
                    }))
                  }
                  className="h-9 w-full rounded-[9px] border border-[#CFE2F7] bg-[#F8FBFF] px-3 text-[12px] font-bold text-[#102342] outline-none focus:border-[#0B7AF4]"
                />
                <textarea
                  rows={2}
                  placeholder="Write the hidden surprise message..."
                  maxLength={600}
                  value={activeSlide.hiddenContent.message}
                  onChange={(e) =>
                    updateSlide(safeSlideIdx, (s) => ({
                      ...s,
                      hiddenContent: {...s.hiddenContent, message: e.target.value},
                    }))
                  }
                  className="w-full rounded-[9px] border border-[#CFE2F7] bg-[#F8FBFF] px-3 py-2 text-[12px] font-medium text-[#102342] outline-none focus:border-[#0B7AF4]"
                />

                {['photo', 'memory', 'video', 'audio'].includes(activeSlide.hiddenContent.type) ? (
                  <div className="rounded-[10px] border border-dashed border-[#A0C4EC] bg-[#F4F9FF] p-2.5">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept={
                        activeSlide.hiddenContent.type === 'video'
                          ? 'video/*'
                          : activeSlide.hiddenContent.type === 'audio'
                            ? 'audio/*'
                            : 'image/*'
                      }
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        if (file) void handleUploadHiddenMedia(file);
                      }}
                    />
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-[11px] font-semibold text-[#4C6282]">
                        {activeSlide.hiddenContent.mediaUrl
                          ? 'Media attached ✓'
                          : `Upload ${activeSlide.hiddenContent.type === 'memory' ? 'photo' : activeSlide.hiddenContent.type}`}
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
                        {activeSlide.hiddenContent.mediaUrl ? 'Replace' : 'Upload'}
                      </button>
                    </div>
                    {uploadError ? (
                      <p className="mt-1 text-[10.5px] font-bold text-[#DC2626]">{uploadError}</p>
                    ) : null}
                  </div>
                ) : null}

                {activeSlide.hiddenContent.type === 'gift' ? (
                  <input
                    type="text"
                    placeholder="Optional gift or coupon code"
                    maxLength={32}
                    value={activeSlide.hiddenContent.couponCode ?? ''}
                    onChange={(e) =>
                      updateSlide(safeSlideIdx, (s) => ({
                        ...s,
                        hiddenContent: {...s.hiddenContent, couponCode: e.target.value},
                      }))
                    }
                    className="h-9 w-full rounded-[9px] border border-[#F59E0B]/50 bg-[#FFFBEB] px-3 font-mono text-[12px] font-bold text-[#92400E] outline-none"
                  />
                ) : null}
              </div>
            </div>
          </div>
        </div>
      )}

      {showRevealModal ? (
        <SurpriseRevealModal
          surprise={activeSlide.hiddenContent}
          sourceLabel={
            mode === 'edit' ? `Preview • ${activeSlide.title}` : `Unlocked • ${activeSlide.title}`
          }
          celebrationStyle={activeSlide.animationStyle}
          onClose={() => setShowRevealModal(false)}
        />
      ) : null}
    </div>
  );
};
