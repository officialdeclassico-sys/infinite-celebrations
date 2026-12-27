import type {AudioConfig} from './editorTypes';
import {BUILTIN_TRACK_DURATIONS_SEC, normalizeAudioConfig} from './editorPages';

/**
 * Web Audio playback & waveform decoding engine supporting:
 * - Accurate trim-range playback ([trimStartSec, trimEndSec])
 * - Live fade-in and fade-out gain ramps
 * - Volume, mute/unmute, loop within trimmed segment, and start-offset delay
 * - Real decoded AudioBuffer waveforms for uploaded files + deterministic peaks for built-in tracks
 * - Real trimmed/faded WAV export via OfflineAudioContext
 */

const TRACK_NOTES: Record<string, readonly number[]> = {
  'audio-romantic-piano': [523.25, 659.25, 783.99, 987.77, 783.99, 659.25, 587.33, 739.99],
  'audio-bday-warm-piano': [392.0, 440.0, 392.0, 523.25, 493.88, 392.0, 440.0, 587.33],
  'audio-bday-acoustic': [261.63, 329.63, 392.0, 523.25, 392.0, 329.63, 349.23, 440.0],
  'audio-bday-chimes': [659.25, 783.99, 1046.5, 987.77, 783.99, 659.25, 523.25, 659.25],
};

export function generateSynthWaveformPeaks(seedKey: string, bars = 56): number[] {
  let hash = 0;
  for (let i = 0; i < seedKey.length; i += 1) {
    hash = (hash * 31 + seedKey.charCodeAt(i)) >>> 0;
  }
  const peaks: number[] = [];
  for (let i = 0; i < bars; i += 1) {
    hash = (hash * 1664525 + 1013904223) >>> 0;
    const rand = (hash & 0xffff) / 0xffff;
    const phraseEnvelope = 0.45 + 0.55 * Math.abs(Math.sin((i / bars) * Math.PI * 3.5));
    peaks.push(Math.max(0.18, Math.min(1, phraseEnvelope * (0.48 + rand * 0.52))));
  }
  return peaks;
}

export async function decodeUploadedAudioMeta(
  fileOrUrl: File | string,
  bars = 56,
): Promise<{durationSec: number; waveformPeaks: number[]}> {
  if (typeof window === 'undefined') {
    return {durationSec: 30, waveformPeaks: generateSynthWaveformPeaks('fallback', bars)};
  }

  const AudioCtx =
    window.AudioContext ||
    (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
  if (!AudioCtx) {
    return {durationSec: 30, waveformPeaks: generateSynthWaveformPeaks('fallback', bars)};
  }

  let tempCtx: AudioContext | null = null;
  try {
    const arrayBuffer =
      typeof fileOrUrl === 'string'
        ? await fetch(fileOrUrl).then((r) => r.arrayBuffer())
        : await fileOrUrl.arrayBuffer();

    tempCtx = new AudioCtx();
    const audioBuffer = await tempCtx.decodeAudioData(arrayBuffer.slice(0));
    const channelData = audioBuffer.getChannelData(0);
    const blockSize = Math.max(1, Math.floor(channelData.length / bars));
    const rawPeaks: number[] = [];
    let maxPeak = 0.001;

    for (let i = 0; i < bars; i += 1) {
      const start = i * blockSize;
      const end = Math.min(channelData.length, start + blockSize);
      let sumSq = 0;
      let count = 0;
      for (let j = start; j < end; j += 1) {
        sumSq += channelData[j] * channelData[j];
        count += 1;
      }
      const rms = count > 0 ? Math.sqrt(sumSq / count) : 0;
      rawPeaks.push(rms);
      if (rms > maxPeak) maxPeak = rms;
    }

    const normalized = rawPeaks.map((p) =>
      Math.max(0.12, Math.min(1, p / maxPeak)),
    );

    return {
      durationSec: Math.max(1, Number(audioBuffer.duration.toFixed(2))),
      waveformPeaks: normalized,
    };
  } catch {
    const label = typeof fileOrUrl === 'string' ? fileOrUrl : fileOrUrl.name;
    return {
      durationSec: 30,
      waveformPeaks: generateSynthWaveformPeaks(label, bars),
    };
  } finally {
    if (tempCtx) {
      void tempCtx.close().catch(() => undefined);
    }
  }
}

export interface AudioPlayCallbacks {
  onTimeUpdate?: (positionSec: number) => void;
  onEnded?: () => void;
}

class EditorAudioController {
  private audioCtx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bufferSource: AudioBufferSourceNode | null = null;
  private cachedBufferSrc: string | null = null;
  private cachedBuffer: AudioBuffer | null = null;
  private synthTimer: number | null = null;
  private startOffsetTimer: number | null = null;
  private rafId: number | null = null;

  private activeTrackId: string | null = null;
  private activeConfig: AudioConfig | null = null;
  private isPlaying = false;
  private playStartedAtCtxTime = 0;
  private segmentStartSec = 0;
  private segmentEndSec = 30;
  private callbacks: AudioPlayCallbacks = {};
  private noteIndex = 0;

  private ensureAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.audioCtx) {
      this.audioCtx = new AudioCtx();
    }
    if (!this.masterGain) {
      this.masterGain = this.audioCtx.createGain();
      this.masterGain.connect(this.audioCtx.destination);
    }
    return this.audioCtx;
  }

  public setVolume(value: number, muted = false): void {
    const effective = muted ? 0 : Math.max(0, Math.min(1, value));
    if (this.activeConfig) {
      this.activeConfig = {...this.activeConfig, volume: value, muted};
    }
    if (this.masterGain && this.audioCtx) {
      const gainScale = this.activeConfig?.isUploaded ? effective : effective * 0.22;
      this.masterGain.gain.cancelScheduledValues(this.audioCtx.currentTime);
      this.masterGain.gain.setTargetAtTime(gainScale, this.audioCtx.currentTime, 0.03);
    }
  }

  public stop(): void {
    this.isPlaying = false;
    this.activeTrackId = null;
    if (this.synthTimer !== null) {
      window.clearInterval(this.synthTimer);
      this.synthTimer = null;
    }
    if (this.startOffsetTimer !== null) {
      window.clearTimeout(this.startOffsetTimer);
      this.startOffsetTimer = null;
    }
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.bufferSource) {
      try {
        this.bufferSource.onended = null;
        this.bufferSource.stop();
        this.bufferSource.disconnect();
      } catch {
        // Ignore already-stopped source
      }
      this.bufferSource = null;
    }
    this.callbacks.onTimeUpdate?.(this.segmentStartSec);
  }

  public getPlayingTrackId(): string | null {
    return this.isPlaying ? this.activeTrackId : null;
  }

  public isTrackPlaying(trackId: string | null): boolean {
    return Boolean(trackId && this.isPlaying && this.activeTrackId === trackId);
  }

  private scheduleFadeEnvelope(
    ctx: AudioContext,
    gainNode: GainNode,
    targetGain: number,
    fadeInSec: number,
    fadeOutSec: number,
    segmentDurationSec: number,
  ): void {
    const now = ctx.currentTime;
    gainNode.gain.cancelScheduledValues(now);
    const clampedFadeIn = Math.max(0, Math.min(fadeInSec, segmentDurationSec / 2));
    const clampedFadeOut = Math.max(0, Math.min(fadeOutSec, segmentDurationSec / 2));

    if (clampedFadeIn > 0.01) {
      gainNode.gain.setValueAtTime(0.0001, now);
      gainNode.gain.linearRampToValueAtTime(Math.max(0.0001, targetGain), now + clampedFadeIn);
    } else {
      gainNode.gain.setValueAtTime(targetGain, now);
    }

    if (clampedFadeOut > 0.01 && !this.activeConfig?.loop) {
      const fadeStart = now + Math.max(clampedFadeIn, segmentDurationSec - clampedFadeOut);
      gainNode.gain.setValueAtTime(Math.max(0.0001, targetGain), fadeStart);
      gainNode.gain.linearRampToValueAtTime(0.0001, now + segmentDurationSec);
    }
  }

  private startProgressLoop(): void {
    const tick = () => {
      if (!this.isPlaying || !this.audioCtx) return;
      const elapsed = Math.max(0, this.audioCtx.currentTime - this.playStartedAtCtxTime);
      const segDur = Math.max(0.5, this.segmentEndSec - this.segmentStartSec);

      if (this.activeConfig?.loop) {
        const pos = this.segmentStartSec + (elapsed % segDur);
        this.callbacks.onTimeUpdate?.(pos);
      } else {
        const pos = Math.min(this.segmentEndSec, this.segmentStartSec + elapsed);
        this.callbacks.onTimeUpdate?.(pos);
        if (elapsed >= segDur) {
          this.stop();
          this.callbacks.onEnded?.();
          return;
        }
      }
      this.rafId = window.requestAnimationFrame(tick);
    };
    this.rafId = window.requestAnimationFrame(tick);
  }

  public async playConfig(
    rawConfig: AudioConfig,
    callbacks: AudioPlayCallbacks = {},
    respectOffset = false,
  ): Promise<void> {
    this.stop();
    const cfg = normalizeAudioConfig(rawConfig);
    if (!cfg.trackId || cfg.trackId === 'audio-none') return;

    this.callbacks = callbacks;
    this.activeConfig = cfg;
    const trackId = cfg.trackId;
    this.activeTrackId = trackId;
    this.segmentStartSec = cfg.trimStartSec ?? 0;
    this.segmentEndSec = cfg.trimEndSec ?? cfg.durationSec ?? 30;
    const segmentDuration = Math.max(0.5, this.segmentEndSec - this.segmentStartSec);
    const delayMs = respectOffset ? Math.round((cfg.playbackStartOffsetSec ?? 0) * 1000) : 0;

    const launch = async () => {
      const ctx = this.ensureAudioContext();
      if (!ctx || !this.masterGain) return;
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      this.isPlaying = true;

      const rawVol = cfg.muted ? 0 : cfg.volume;

      if (cfg.src && cfg.isUploaded) {
        try {
          if (this.cachedBufferSrc !== cfg.src || !this.cachedBuffer) {
            const resp = await fetch(cfg.src);
            const buf = await resp.arrayBuffer();
            this.cachedBuffer = await ctx.decodeAudioData(buf);
            this.cachedBufferSrc = cfg.src;
          }
          const audioBuf = this.cachedBuffer;
          const safeStart = Math.max(0, Math.min(audioBuf.duration - 0.1, this.segmentStartSec));
          const safeEnd = Math.max(safeStart + 0.1, Math.min(audioBuf.duration, this.segmentEndSec));
          const safeSegDur = safeEnd - safeStart;
          this.segmentStartSec = safeStart;
          this.segmentEndSec = safeEnd;

          const source = ctx.createBufferSource();
          source.buffer = audioBuf;
          source.connect(this.masterGain);
          source.loop = Boolean(cfg.loop);
          if (cfg.loop) {
            source.loopStart = safeStart;
            source.loopEnd = safeEnd;
          }

          this.scheduleFadeEnvelope(
            ctx,
            this.masterGain,
            rawVol,
            cfg.fadeInSec ?? 0,
            cfg.fadeOutSec ?? 0,
            safeSegDur,
          );

          this.playStartedAtCtxTime = ctx.currentTime;
          this.bufferSource = source;
          source.onended = () => {
            if (!cfg.loop && this.bufferSource === source) {
              this.stop();
              this.callbacks.onEnded?.();
            }
          };

          if (cfg.loop) {
            source.start(ctx.currentTime, safeStart);
          } else {
            source.start(ctx.currentTime, safeStart, safeSegDur);
          }
          this.startProgressLoop();
        } catch {
          this.stop();
          this.callbacks.onEnded?.();
        }
        return;
      }

      // Built-in synthesized celebration track honoring exact trim range, fade, mute, volume & loop
      const notes = TRACK_NOTES[trackId] ?? TRACK_NOTES['audio-romantic-piano'];
      const targetGain = rawVol * 0.22;
      this.scheduleFadeEnvelope(
        ctx,
        this.masterGain,
        targetGain,
        cfg.fadeInSec ?? 0,
        cfg.fadeOutSec ?? 0,
        segmentDuration,
      );

      this.noteIndex = Math.floor(this.segmentStartSec / 0.62);
      this.playStartedAtCtxTime = ctx.currentTime;

      const triggerNote = () => {
        if (!this.isPlaying || !this.audioCtx || !this.masterGain) return;
        const elapsed = this.audioCtx.currentTime - this.playStartedAtCtxTime;
        const posInSeg = elapsed % segmentDuration;
        // Apply per-loop fade-in/out nicely on built-in tracks
        const fIn = cfg.fadeInSec ?? 0;
        const fOut = cfg.fadeOutSec ?? 0;
        let fadeMult = 1;
        if (fIn > 0.05 && posInSeg < fIn) {
          fadeMult = Math.max(0.05, posInSeg / fIn);
        } else if (fOut > 0.05 && posInSeg > segmentDuration - fOut) {
          fadeMult = Math.max(0.05, (segmentDuration - posInSeg) / fOut);
        }

        const osc = this.audioCtx.createOscillator();
        const env = this.audioCtx.createGain();
        const freq = notes[this.noteIndex % notes.length];
        this.noteIndex += 1;

        osc.type = cfg.trackId === 'audio-bday-chimes' ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, this.audioCtx.currentTime);
        env.gain.setValueAtTime(0.001, this.audioCtx.currentTime);
        env.gain.exponentialRampToValueAtTime(fadeMult, this.audioCtx.currentTime + 0.04);
        env.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + 0.66);

        osc.connect(env);
        env.connect(this.masterGain);
        osc.start();
        osc.stop(this.audioCtx.currentTime + 0.7);
      };

      triggerNote();
      this.synthTimer = window.setInterval(triggerNote, 620);
      this.startProgressLoop();
    };

    if (delayMs > 0) {
      this.isPlaying = true;
      this.activeTrackId = cfg.trackId;
      this.startOffsetTimer = window.setTimeout(() => {
        void launch();
      }, delayMs);
    } else {
      await launch();
    }
  }

  /**
   * Renders the trimmed & faded audio segment to a genuine WAV Blob
   * so exported audio respects trimStartSec, trimEndSec, volume, fadeInSec, and fadeOutSec.
   */
  public async renderTrimmedAudioWav(rawConfig: AudioConfig): Promise<Blob | null> {
    if (typeof window === 'undefined') return null;
    const cfg = normalizeAudioConfig(rawConfig);
    if (!cfg.trackId || cfg.trackId === 'audio-none') return null;

    const sampleRate = 44100;
    const trimStart = cfg.trimStartSec ?? 0;
    const trimEnd = cfg.trimEndSec ?? cfg.durationSec ?? BUILTIN_TRACK_DURATIONS_SEC[cfg.trackId] ?? 10;
    const segDur = Math.max(0.5, Math.min(60, trimEnd - trimStart));
    const totalFrames = Math.ceil(segDur * sampleRate);

    const OfflineCtx =
      window.OfflineAudioContext ||
      (window as unknown as {webkitOfflineAudioContext?: typeof OfflineAudioContext})
        .webkitOfflineAudioContext;
    if (!OfflineCtx) return null;

    const offline = new OfflineCtx(1, totalFrames, sampleRate);
    const outGain = offline.createGain();
    outGain.connect(offline.destination);

    const effectiveVol = cfg.muted ? 0 : cfg.volume;
    const fIn = Math.max(0, Math.min(cfg.fadeInSec ?? 0, segDur / 2));
    const fOut = Math.max(0, Math.min(cfg.fadeOutSec ?? 0, segDur / 2));
    const peakGain = cfg.isUploaded ? effectiveVol : effectiveVol * 0.25;

    if (fIn > 0.01) {
      outGain.gain.setValueAtTime(0.0001, 0);
      outGain.gain.linearRampToValueAtTime(Math.max(0.0001, peakGain), fIn);
    } else {
      outGain.gain.setValueAtTime(peakGain, 0);
    }
    if (fOut > 0.01) {
      outGain.gain.setValueAtTime(Math.max(0.0001, peakGain), Math.max(fIn, segDur - fOut));
      outGain.gain.linearRampToValueAtTime(0.0001, segDur);
    }

    if (cfg.src && cfg.isUploaded) {
      try {
        const resp = await fetch(cfg.src);
        const ab = await resp.arrayBuffer();
        const decoded = await offline.decodeAudioData(ab);
        const srcNode = offline.createBufferSource();
        srcNode.buffer = decoded;
        srcNode.connect(outGain);
        const safeStart = Math.max(0, Math.min(decoded.duration - 0.1, trimStart));
        srcNode.start(0, safeStart, Math.min(segDur, decoded.duration - safeStart));
      } catch {
        return null;
      }
    } else {
      const notes = TRACK_NOTES[cfg.trackId] ?? TRACK_NOTES['audio-romantic-piano'];
      const noteStep = 0.62;
      let idx = Math.floor(trimStart / noteStep);
      for (let t = 0; t < segDur; t += noteStep) {
        const osc = offline.createOscillator();
        const env = offline.createGain();
        osc.type = cfg.trackId === 'audio-bday-chimes' ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(notes[idx % notes.length], t);
        idx += 1;
        env.gain.setValueAtTime(0.001, t);
        env.gain.exponentialRampToValueAtTime(1, t + 0.04);
        env.gain.exponentialRampToValueAtTime(0.001, Math.min(segDur, t + 0.6));
        osc.connect(env);
        env.connect(outGain);
        osc.start(t);
        osc.stop(Math.min(segDur, t + 0.62));
      }
    }

    const rendered = await offline.startRendering();
    return encodeAudioBufferToWav(rendered);
  }
}

function encodeAudioBufferToWav(buffer: AudioBuffer): Blob {
  const numChannels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const numFrames = buffer.length;
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const dataSize = numFrames * blockAlign;
  const arrayBuffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(arrayBuffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i += 1) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  writeString(36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < numFrames; i += 1) {
    for (let ch = 0; ch < numChannels; ch += 1) {
      const sample = Math.max(-1, Math.min(1, buffer.getChannelData(ch)[i]));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }
  }

  return new Blob([arrayBuffer], {type: 'audio/wav'});
}

export const editorAudioController = new EditorAudioController();
