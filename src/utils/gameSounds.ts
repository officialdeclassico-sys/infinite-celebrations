/**
 * Realistic, royalty-free Web Audio sound effects engine for Scratch Card & Balloon Burst.
 *
 * Key design guarantees:
 * - Zero external copyrighted files & zero network latency (cached AudioBuffers).
 * - Never autoplays before a real user gesture (AudioContext is created/resumed on demand).
 * - Continuous, velocity-synchronized scratching loop that never restarts on pointermove
 *   and stops cleanly the instant the user stops dragging, lifts, or unmounts.
 * - Varied, layered latex balloon-pop synthesis with per-call overlap protection.
 * - Distinct threshold shimmer, confetti sparkle, and magical surprise reveal chimes.
 * - Master DynamicsCompressor prevents clipping/distortion across mobile & desktop speakers.
 * - Session-scoped mute preference shared across all slides and game pages.
 * - Completely isolated from background music and creator-uploaded audio.
 */

const SFX_MUTE_STORAGE_KEY = 'ic_game_sfx_muted_v1';

let sharedCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let masterCompressor: DynamicsCompressorNode | null = null;

// Cached reusable noise buffers (generated once, zero GC churn)
let cachedScratchLoopBuffer: AudioBuffer | null = null;
let cachedPopNoiseBuffer: AudioBuffer | null = null;

// Active continuous scratch loop nodes
interface ActiveScratchLoop {
  source: AudioBufferSourceNode;
  filter: BiquadFilterNode;
  gain: GainNode;
  bodyFilter: BiquadFilterNode;
  bodyGain: GainNode;
  idleTimer: number | null;
}

let activeScratchLoop: ActiveScratchLoop | null = null;
let lastPopPlayedAt = 0;
let lastRevealPlayedAt = 0;
let lastThresholdPlayedAt = 0;
let lastConfettiPlayedAt = 0;
let lifecycleListenersBound = false;

// Session-scoped SFX mute preference listeners
const muteListeners = new Set<(muted: boolean) => void>();

export function getGameSfxMuted(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.sessionStorage.getItem(SFX_MUTE_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function setGameSfxMuted(muted: boolean): void {
  if (typeof window !== 'undefined') {
    try {
      if (muted) {
        window.sessionStorage.setItem(SFX_MUTE_STORAGE_KEY, '1');
      } else {
        window.sessionStorage.removeItem(SFX_MUTE_STORAGE_KEY);
      }
    } catch {
      // Ignore storage restrictions (e.g. private browsing)
    }
  }
  if (muted) {
    stopScratchSound(true);
  }
  muteListeners.forEach((listener) => {
    try {
      listener(muted);
    } catch {
      // Ignore listener errors
    }
  });
}

export function subscribeGameSfxMuted(listener: (muted: boolean) => void): () => void {
  muteListeners.add(listener);
  return () => {
    muteListeners.delete(listener);
  };
}

function bindGlobalLifecycleListeners(): void {
  if (lifecycleListenersBound || typeof window === 'undefined') return;
  lifecycleListenersBound = true;

  const stopAllActive = () => {
    stopScratchSound(true);
  };

  window.addEventListener('pagehide', stopAllActive);
  window.addEventListener('blur', stopAllActive);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopAllActive();
    }
  });
}

function getAudioChain(): {ctx: AudioContext; destination: AudioNode} | null {
  if (typeof window === 'undefined') return null;
  bindGlobalLifecycleListeners();

  const Ctor =
    window.AudioContext ||
    (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
  if (!Ctor) return null;

  if (!sharedCtx) {
    try {
      sharedCtx = new Ctor();
    } catch {
      return null;
    }
  }

  if (sharedCtx.state === 'suspended') {
    void sharedCtx.resume().catch(() => undefined);
  }

  if (!masterCompressor || !masterGain) {
    try {
      masterCompressor = sharedCtx.createDynamicsCompressor();
      masterCompressor.threshold.value = -14;
      masterCompressor.knee.value = 18;
      masterCompressor.ratio.value = 6;
      masterCompressor.attack.value = 0.004;
      masterCompressor.release.value = 0.14;

      masterGain = sharedCtx.createGain();
      masterGain.gain.value = 0.92;

      masterCompressor.connect(masterGain);
      masterGain.connect(sharedCtx.destination);
    } catch {
      return null;
    }
  }

  return {ctx: sharedCtx, destination: masterCompressor};
}

/**
 * Generates and caches a seamless 2-second realistic foil-scratch noise buffer.
 * Combines subtle paper-grain amplitude modulation with fine metallic sand friction.
 */
function getScratchLoopBuffer(ctx: AudioContext): AudioBuffer {
  if (cachedScratchLoopBuffer && cachedScratchLoopBuffer.sampleRate === ctx.sampleRate) {
    return cachedScratchLoopBuffer;
  }

  const length = Math.floor(ctx.sampleRate * 2.0);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  let pink0 = 0;
  let pink1 = 0;
  let pink2 = 0;
  let grainEnv = 0.6;

  for (let i = 0; i < length; i += 1) {
    const white = Math.random() * 2 - 1;
    // Soft pink noise filter for natural paper/foil body
    pink0 = 0.997 * pink0 + white * 0.029;
    pink1 = 0.985 * pink1 + white * 0.032;
    pink2 = 0.950 * pink2 + white * 0.048;
    const pink = (pink0 + pink1 + pink2 + white * 0.18) * 1.65;

    // Fine metallic grain micro-modulation (feels like a coin over scratch coating)
    if (i % 64 === 0) {
      grainEnv = 0.52 + Math.random() * 0.48;
    }
    const microRipple = 0.85 + 0.15 * Math.sin((i / ctx.sampleRate) * Math.PI * 2 * 23);

    // Smooth crossfade at loop boundaries so looping is completely seamless
    const edgeSamples = Math.floor(ctx.sampleRate * 0.04);
    let edgeFade = 1;
    if (i < edgeSamples) {
      edgeFade = i / edgeSamples;
    } else if (i > length - edgeSamples) {
      edgeFade = (length - i) / edgeSamples;
    }

    data[i] = Math.max(-1, Math.min(1, pink * grainEnv * microRipple * edgeFade));
  }

  cachedScratchLoopBuffer = buffer;
  return buffer;
}

/**
 * Generates and caches a crisp 0.25s noise burst buffer for realistic balloon pops.
 */
function getPopNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (cachedPopNoiseBuffer && cachedPopNoiseBuffer.sampleRate === ctx.sampleRate) {
    return cachedPopNoiseBuffer;
  }

  const length = Math.floor(ctx.sampleRate * 0.25);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) {
    data[i] = Math.random() * 2 - 1;
  }

  cachedPopNoiseBuffer = buffer;
  return buffer;
}

/**
 * Safely prepares AudioContext and caches buffers on the user's first pointer gesture.
 * Never produces audible sound on its own.
 */
export function unlockGameSfx(): void {
  const chain = getAudioChain();
  if (!chain) return;
  try {
    getScratchLoopBuffer(chain.ctx);
    getPopNoiseBuffer(chain.ctx);
  } catch {
    // Gracefully ignore restricted audio devices
  }
}

/**
 * Starts or smoothly modulates the continuous scratching loop synchronized with drag velocity.
 * Safe to call repeatedly on every pointermove without restarting audio.
 */
export function updateScratchSound(velocityPxPerMs = 0.6, mutedOverride?: boolean): void {
  const isMuted = mutedOverride ?? getGameSfxMuted();
  if (isMuted) {
    stopScratchSound(true);
    return;
  }

  const chain = getAudioChain();
  if (!chain) return;
  const {ctx, destination} = chain;

  const clampedVel = Math.max(0.08, Math.min(2.4, velocityPxPerMs));
  const norm = Math.min(1, clampedVel / 1.4);

  // Target spectral brightness and loudness mapped to real hand movement speed
  const targetHissFreq = 2400 + norm * 2100; // crisp metallic foil friction
  const targetBodyFreq = 900 + norm * 650; // soft card paper friction
  const targetHissGain = 0.08 + norm * 0.14;
  const targetBodyGain = 0.045 + norm * 0.075;

  const now = ctx.currentTime;

  if (!activeScratchLoop) {
    try {
      const buffer = getScratchLoopBuffer(ctx);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      // Primary foil-scrape bandpass
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(targetHissFreq, now);
      filter.Q.value = 1.65;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);

      // Secondary warm card-surface friction bandpass
      const bodyFilter = ctx.createBiquadFilter();
      bodyFilter.type = 'bandpass';
      bodyFilter.frequency.setValueAtTime(targetBodyFreq, now);
      bodyFilter.Q.value = 0.9;

      const bodyGain = ctx.createGain();
      bodyGain.gain.setValueAtTime(0.0001, now);

      source.connect(filter);
      filter.connect(gain);
      gain.connect(destination);

      source.connect(bodyFilter);
      bodyFilter.connect(bodyGain);
      bodyGain.connect(destination);

      // Start at a random offset so repeated drags sound organic
      const offset = Math.random() * Math.max(0.1, buffer.duration - 0.1);
      source.start(now, offset);

      activeScratchLoop = {
        source,
        filter,
        gain,
        bodyFilter,
        bodyGain,
        idleTimer: null,
      };
    } catch {
      return;
    }
  }

  // Smoothly track hand movement speed without clicking or restarting
  try {
    activeScratchLoop.filter.frequency.setTargetAtTime(targetHissFreq, now, 0.03);
    activeScratchLoop.bodyFilter.frequency.setTargetAtTime(targetBodyFreq, now, 0.035);
    activeScratchLoop.gain.gain.setTargetAtTime(targetHissGain, now, 0.02);
    activeScratchLoop.bodyGain.gain.setTargetAtTime(targetBodyGain, now, 0.025);
  } catch {
    // Ignore transient param scheduling errors
  }

  // Auto-stop shortly after movement ceases (even if pointer stays pressed without moving)
  if (activeScratchLoop.idleTimer !== null) {
    window.clearTimeout(activeScratchLoop.idleTimer);
  }
  activeScratchLoop.idleTimer = window.setTimeout(() => {
    stopScratchSound(false);
  }, 95);
}

/**
 * Smoothly fades out and tears down the continuous scratching loop immediately when scratching stops.
 */
export function stopScratchSound(immediate = false): void {
  const loop = activeScratchLoop;
  if (!loop) return;
  activeScratchLoop = null;

  if (loop.idleTimer !== null) {
    window.clearTimeout(loop.idleTimer);
    loop.idleTimer = null;
  }

  const ctx = sharedCtx;
  if (!ctx) {
    try {
      loop.source.stop();
      loop.source.disconnect();
    } catch {
      // Ignore already stopped source
    }
    return;
  }

  try {
    const now = ctx.currentTime;
    const fadeSec = immediate ? 0.015 : 0.04;
    loop.gain.gain.cancelScheduledValues(now);
    loop.bodyGain.gain.cancelScheduledValues(now);
    loop.gain.gain.setTargetAtTime(0.0001, now, fadeSec / 3);
    loop.bodyGain.gain.setTargetAtTime(0.0001, now, fadeSec / 3);

    window.setTimeout(() => {
      try {
        loop.source.stop();
      } catch {
        // Ignore already stopped source
      }
      try {
        loop.source.disconnect();
        loop.filter.disconnect();
        loop.gain.disconnect();
        loop.bodyFilter.disconnect();
        loop.bodyGain.disconnect();
      } catch {
        // Ignore disconnect errors
      }
    }, Math.ceil(fadeSec * 1000) + 35);
  } catch {
    try {
      loop.source.stop();
    } catch {
      // Ignore
    }
  }
}

/**
 * Subtle, pleasing crystalline shimmer played right as a scratch card reaches its reveal threshold.
 */
export function playScratchThresholdSound(mutedOverride?: boolean): void {
  if (mutedOverride ?? getGameSfxMuted()) return;
  const nowMs = Date.now();
  if (nowMs - lastThresholdPlayedAt < 280) return;
  lastThresholdPlayedAt = nowMs;

  const chain = getAudioChain();
  if (!chain) return;
  const {ctx, destination} = chain;

  try {
    const now = ctx.currentTime;
    const shimmer = [659.25, 880.0, 1174.66]; // E5 A5 D6 gentle lift
    shimmer.forEach((freq, idx) => {
      const start = now + idx * 0.05;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.075, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.42);
      osc.connect(gain);
      gain.connect(destination);
      osc.start(start);
      osc.stop(start + 0.45);
    });
  } catch {
    // Ignore audio errors
  }
}

/**
 * Multi-layered realistic latex balloon-pop sound with subtle pitch & timbre variation.
 * Plays one crisp pop per call without distortion.
 */
export function playBalloonPopSound(variationIndex = 0, mutedOverride?: boolean): void {
  if (mutedOverride ?? getGameSfxMuted()) return;
  const nowMs = Date.now();
  if (nowMs - lastPopPlayedAt < 90) return;
  lastPopPlayedAt = nowMs;

  const chain = getAudioChain();
  if (!chain) return;
  const {ctx, destination} = chain;

  // Deterministic subtle variation so every balloon sounds natural and distinct
  const v = Math.abs(variationIndex) % 6;
  const pitchFactor = [1.0, 1.09, 0.92, 1.15, 0.96, 1.04][v];
  const snapFreq = [3200, 3650, 2750, 3900, 2950, 3400][v];

  try {
    const now = ctx.currentTime;
    const noiseBuffer = getPopNoiseBuffer(ctx);

    // Layer 1: Ultra-crisp latex snap transient (3–5ms)
    const snap = ctx.createBufferSource();
    snap.buffer = noiseBuffer;
    const snapFilter = ctx.createBiquadFilter();
    snapFilter.type = 'highpass';
    snapFilter.frequency.setValueAtTime(snapFreq, now);
    const snapGain = ctx.createGain();
    snapGain.gain.setValueAtTime(0.001, now);
    snapGain.gain.linearRampToValueAtTime(0.46, now + 0.0025);
    snapGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.022);
    snap.connect(snapFilter);
    snapFilter.connect(snapGain);
    snapGain.connect(destination);
    snap.start(now, (v * 0.03) % 0.14, 0.03);

    // Layer 2: Air-release pressure burst (bandpass sweep)
    const burst = ctx.createBufferSource();
    burst.buffer = noiseBuffer;
    const burstFilter = ctx.createBiquadFilter();
    burstFilter.type = 'bandpass';
    burstFilter.frequency.setValueAtTime(1450 * pitchFactor, now);
    burstFilter.frequency.exponentialRampToValueAtTime(240 * pitchFactor, now + 0.085);
    burstFilter.Q.value = 1.05;
    const burstGain = ctx.createGain();
    burstGain.gain.setValueAtTime(0.001, now);
    burstGain.gain.linearRampToValueAtTime(0.44, now + 0.004);
    burstGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);
    burst.connect(burstFilter);
    burstFilter.connect(burstGain);
    burstGain.connect(destination);
    burst.start(now, (v * 0.04) % 0.12, 0.11);

    // Layer 3: Hollow rubber body thump
    const thump = ctx.createOscillator();
    const thumpGain = ctx.createGain();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(265 * pitchFactor, now);
    thump.frequency.exponentialRampToValueAtTime(58 * pitchFactor, now + 0.09);
    thumpGain.gain.setValueAtTime(0.001, now);
    thumpGain.gain.linearRampToValueAtTime(0.36, now + 0.004);
    thumpGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.105);
    thump.connect(thumpGain);
    thumpGain.connect(destination);
    thump.start(now);
    thump.stop(now + 0.11);
  } catch {
    // Ignore audio errors on restricted devices
  }
}

/**
 * Subtle celebratory confetti sparkle arpeggio.
 */
export function playConfettiSound(mutedOverride?: boolean): void {
  if (mutedOverride ?? getGameSfxMuted()) return;
  const nowMs = Date.now();
  if (nowMs - lastConfettiPlayedAt < 180) return;
  lastConfettiPlayedAt = nowMs;

  const chain = getAudioChain();
  if (!chain) return;
  const {ctx, destination} = chain;

  try {
    const now = ctx.currentTime;
    const notes = [587.33, 739.99, 880.0, 1174.66, 1479.98]; // D5 F#5 A5 D6 F#6 airy sparkle
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.04;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.055, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.28);
      osc.connect(gain);
      gain.connect(destination);
      osc.start(start);
      osc.stop(start + 0.3);
    });
  } catch {
    // Ignore audio errors
  }
}

/**
 * Warm, magical harp-like reveal chime played when a full-screen surprise opens.
 */
export function playSurpriseRevealSound(mutedOverride?: boolean): void {
  if (mutedOverride ?? getGameSfxMuted()) return;
  const nowMs = Date.now();
  if (nowMs - lastRevealPlayedAt < 280) return;
  lastRevealPlayedAt = nowMs;

  const chain = getAudioChain();
  if (!chain) return;
  const {ctx, destination} = chain;

  try {
    const now = ctx.currentTime;
    // Warm Cmaj9 magical harp shimmer
    const chord = [523.25, 659.25, 783.99, 987.77, 1174.66, 1567.98];
    chord.forEach((freq, idx) => {
      const start = now + idx * 0.058;
      const osc = ctx.createOscillator();
      const harmonic = ctx.createOscillator();
      const gain = ctx.createGain();
      const harmonicGain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      harmonic.type = 'triangle';
      harmonic.frequency.setValueAtTime(freq * 2, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(idx < 4 ? 0.072 : 0.042, start + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.68);

      harmonicGain.gain.setValueAtTime(0.0001, start);
      harmonicGain.gain.linearRampToValueAtTime(0.018, start + 0.015);
      harmonicGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.24);

      osc.connect(gain);
      harmonic.connect(harmonicGain);
      harmonicGain.connect(gain);
      gain.connect(destination);

      osc.start(start);
      harmonic.start(start);
      osc.stop(start + 0.72);
      harmonic.stop(start + 0.28);
    });
  } catch {
    // Ignore audio errors
  }
}

/**
 * Legacy helper kept for compatibility — routes to the smooth continuous scratch loop.
 */
export function playScratchTickSound(): void {
  updateScratchSound(0.65);
}
