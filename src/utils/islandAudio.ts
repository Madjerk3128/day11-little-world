// Gentle browser-native Web Audio synthesizer (begins ONLY after user interaction)
class IslandAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private intervalId: number | null = null;
  private oscNodes: OscillatorNode[] = [];
  private isPlaying = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public startMusic(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.isPlaying) return;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(0.045, ctx.currentTime + 2.0);
    master.connect(ctx.destination);
    this.masterGain = master;

    // Warm dreamy Cmaj9 pad
    const padFreqs = [130.81, 196.0, 246.94, 293.66, 329.63];
    this.oscNodes = padFreqs.map((f, i) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f, ctx.currentTime);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(520, ctx.currentTime);
      g.gain.setValueAtTime(i === 0 ? 0.28 : 0.14, ctx.currentTime);
      osc.connect(filter);
      filter.connect(g);
      g.connect(master);
      osc.start();
      return osc;
    });

    // Soft music-box chime notes every 2.4s
    const melody = [523.25, 659.25, 587.33, 783.99, 659.25, 493.88];
    let step = 0;
    this.intervalId = window.setInterval(() => {
      if (!this.ctx || !this.masterGain || !this.isPlaying) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(melody[step % melody.length], now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.14, now + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 1.85);
      step++;
    }, 2400);

    this.isPlaying = true;
  }

  public stopMusic(): void {
    if (this.intervalId) {
      window.clearInterval(this.intervalId);
      this.intervalId = null;
    }
    if (!this.ctx || !this.masterGain || !this.isPlaying) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(
      Math.max(0.0001, this.masterGain.gain.value),
      now
    );
    this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);

    const old = this.oscNodes;
    this.oscNodes = [];
    this.isPlaying = false;

    window.setTimeout(() => {
      old.forEach((o) => {
        try {
          o.stop();
          o.disconnect();
        } catch {
          // Ignore already stopped
        }
      });
    }, 550);
  }

  public playChime(pitch = 659.25): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 1.25, now + 0.16);
    g.gain.setValueAtTime(0.001, now);
    g.gain.exponentialRampToValueAtTime(0.06, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.6);
  }
}

export const islandAudio = new IslandAudioEngine();
