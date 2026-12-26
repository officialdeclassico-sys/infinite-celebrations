/**
 * Lightweight Web Audio synthesizer for built-in copyright-safe celebration tracks
 * plus HTMLAudioElement control for user-uploaded permitted audio files.
 */

const TRACK_NOTES: Record<string, readonly number[]> = {
  'audio-romantic-piano': [523.25, 659.25, 783.99, 987.77, 783.99, 659.25, 587.33, 739.99],
  'audio-bday-warm-piano': [392.0, 440.0, 392.0, 523.25, 493.88, 392.0, 440.0, 587.33],
  'audio-bday-acoustic': [261.63, 329.63, 392.0, 523.25, 392.0, 329.63, 349.23, 440.0],
  'audio-bday-chimes': [659.25, 783.99, 1046.5, 987.77, 783.99, 659.25, 523.25, 659.25],
};

class EditorAudioController {
  private audioCtx: AudioContext | null = null;
  private gainNode: GainNode | null = null;
  private synthTimer: number | null = null;
  private htmlAudio: HTMLAudioElement | null = null;
  private noteIndex = 0;
  private activeTrackId: string | null = null;
  private isPlaying = false;
  private volume = 0.65;

  public setVolume(value: number): void {
    this.volume = Math.max(0, Math.min(1, value));
    if (this.gainNode) {
      this.gainNode.gain.value = this.volume * 0.16;
    }
    if (this.htmlAudio) {
      this.htmlAudio.volume = this.volume;
    }
  }

  public stop(): void {
    this.isPlaying = false;
    this.activeTrackId = null;
    if (this.synthTimer !== null) {
      window.clearInterval(this.synthTimer);
      this.synthTimer = null;
    }
    if (this.htmlAudio) {
      this.htmlAudio.pause();
      this.htmlAudio.currentTime = 0;
      this.htmlAudio = null;
    }
  }

  public getPlayingTrackId(): string | null {
    return this.isPlaying ? this.activeTrackId : null;
  }

  public async play(trackId: string, uploadedSrc: string | null, volume: number): Promise<void> {
    this.stop();
    if (!trackId || trackId === 'audio-none') return;

    this.volume = Math.max(0, Math.min(1, volume));
    this.activeTrackId = trackId;
    this.isPlaying = true;

    if (uploadedSrc) {
      try {
        const audio = new Audio(uploadedSrc);
        audio.loop = true;
        audio.volume = this.volume;
        this.htmlAudio = audio;
        await audio.play();
      } catch {
        this.stop();
      }
      return;
    }

    const notes = TRACK_NOTES[trackId] ?? TRACK_NOTES['audio-romantic-piano'];
    if (typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
    if (!AudioCtx) return;

    try {
      if (!this.audioCtx) {
        this.audioCtx = new AudioCtx();
      }
      if (this.audioCtx.state === 'suspended') {
        await this.audioCtx.resume();
      }
      if (!this.gainNode) {
        this.gainNode = this.audioCtx.createGain();
        this.gainNode.connect(this.audioCtx.destination);
      }
      this.gainNode.gain.value = this.volume * 0.16;
      this.noteIndex = 0;

      const triggerNote = () => {
        if (!this.isPlaying || !this.audioCtx || !this.gainNode) return;
        const osc = this.audioCtx.createOscillator();
        const env = this.audioCtx.createGain();
        const freq = notes[this.noteIndex % notes.length];
        this.noteIndex += 1;

        osc.type = trackId === 'audio-bday-chimes' ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, this.audioCtx.currentTime);
        env.gain.setValueAtTime(0.001, this.audioCtx.currentTime);
        env.gain.exponentialRampToValueAtTime(0.9, this.audioCtx.currentTime + 0.04);
        env.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + 0.72);

        osc.connect(env);
        env.connect(this.gainNode);
        osc.start();
        osc.stop(this.audioCtx.currentTime + 0.76);
      };

      triggerNote();
      this.synthTimer = window.setInterval(triggerNote, 620);
    } catch {
      this.stop();
    }
  }
}

export const editorAudioController = new EditorAudioController();
