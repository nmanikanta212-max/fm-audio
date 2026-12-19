import type { SoundscapeId } from "../types";

/**
 * Lightweight Web Audio synthesizer producing subtle, story-matched ambient
 * radio soundscapes when no user-uploaded audio file is attached.
 */
class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private stopNodes: (() => void)[] = [];
  private activeKind: SoundscapeId | null = null;
  private volume = 0.25;
  private muted = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.volume;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const bufferSize = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      // Soft pink-ish filtered noise for rain/wind
      data[i] = (lastOut + 0.04 * white) / 1.04;
      lastOut = data[i];
      data[i] *= 1.8;
    }
    return buffer;
  }

  public start(kind: SoundscapeId): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    if (this.activeKind === kind && this.stopNodes.length > 0) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.volume, ctx.currentTime, 0.12);
      return;
    }

    this.stop();
    this.activeKind = kind;
    this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.volume, ctx.currentTime, 0.2);

    const registerNode = (node: AudioScheduledSourceNode) => {
      this.stopNodes.push(() => {
        try {
          node.stop();
          node.disconnect();
        } catch {
          // ignore already stopped
        }
      });
    };

    const registerTimer = (id: number) => {
      this.stopNodes.push(() => window.clearInterval(id));
    };

    if (kind === "reykjavik") {
      // Soft coastal wind + gentle shortwave radio beacon pulse
      const noise = ctx.createBufferSource();
      noise.buffer = this.createNoiseBuffer(ctx);
      noise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 420;
      filter.Q.value = 0.9;

      const noiseGain = ctx.createGain();
      noiseGain.gain.value = 0.35;

      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.11;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 180;
      lfo.connect(lfoGain).connect(filter.frequency);

      noise.connect(filter).connect(noiseGain).connect(this.masterGain);
      noise.start();
      lfo.start();
      registerNode(noise);
      registerNode(lfo);

      // Warm low drone
      const drone = ctx.createOscillator();
      drone.type = "sine";
      drone.frequency.value = 110;
      const droneGain = ctx.createGain();
      droneGain.gain.value = 0.08;
      drone.connect(droneGain).connect(this.masterGain);
      drone.start();
      registerNode(drone);

      // Shortwave pulse every 3.4s
      const timer = window.setInterval(() => {
        if (!this.ctx || !this.masterGain || this.activeKind !== "reykjavik") return;
        const now = this.ctx.currentTime;
        const ping = this.ctx.createOscillator();
        ping.type = "sine";
        ping.frequency.setValueAtTime(660, now);
        ping.frequency.exponentialRampToValueAtTime(620, now + 0.35);
        const pingGain = this.ctx.createGain();
        pingGain.gain.setValueAtTime(0.0001, now);
        pingGain.gain.exponentialRampToValueAtTime(0.055, now + 0.03);
        pingGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
        ping.connect(pingGain).connect(this.masterGain);
        ping.start(now);
        ping.stop(now + 0.6);
      }, 3400);
      registerTimer(timer);
    } else if (kind === "tokyo") {
      // Gentle rain hiss + warm café vinyl chord pad
      const rain = ctx.createBufferSource();
      rain.buffer = this.createNoiseBuffer(ctx);
      rain.loop = true;

      const highpass = ctx.createBiquadFilter();
      highpass.type = "bandpass";
      highpass.frequency.value = 1350;
      highpass.Q.value = 0.45;

      const rainGain = ctx.createGain();
      rainGain.gain.value = 0.24;

      rain.connect(highpass).connect(rainGain).connect(this.masterGain);
      rain.start();
      registerNode(rain);

      [220, 261.63, 329.63].forEach((freq) => {
        const osc = ctx.createOscillator();
        osc.type = "triangle";
        osc.frequency.value = freq;
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = 560;
        const g = ctx.createGain();
        g.gain.value = 0.028;
        osc.connect(filter).connect(g).connect(this.masterGain!);
        osc.start();
        registerNode(osc);
      });
    } else if (kind === "cairo") {
      // Warm harmonic hum + gentle mechanical pocket-watch tick
      const drone = ctx.createOscillator();
      drone.type = "sine";
      drone.frequency.value = 146.83;
      const dGain = ctx.createGain();
      dGain.gain.value = 0.07;
      drone.connect(dGain).connect(this.masterGain);
      drone.start();
      registerNode(drone);

      const fifth = ctx.createOscillator();
      fifth.type = "triangle";
      fifth.frequency.value = 220;
      const fFilter = ctx.createBiquadFilter();
      fFilter.type = "lowpass";
      fFilter.frequency.value = 420;
      const fGain = ctx.createGain();
      fGain.gain.value = 0.03;
      fifth.connect(fFilter).connect(fGain).connect(this.masterGain);
      fifth.start();
      registerNode(fifth);

      let beat = 0;
      const timer = window.setInterval(() => {
        if (!this.ctx || !this.masterGain || this.activeKind !== "cairo") return;
        const now = this.ctx.currentTime;
        const click = this.ctx.createOscillator();
        click.type = "square";
        click.frequency.setValueAtTime(beat % 2 === 0 ? 1850 : 1480, now);
        const cFilter = this.ctx.createBiquadFilter();
        cFilter.type = "bandpass";
        cFilter.frequency.value = 1600;
        const cGain = this.ctx.createGain();
        cGain.gain.setValueAtTime(0.0001, now);
        cGain.gain.exponentialRampToValueAtTime(0.035, now + 0.006);
        cGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);
        click.connect(cFilter).connect(cGain).connect(this.masterGain);
        click.start(now);
        click.stop(now + 0.05);
        beat += 1;
      }, 900);
      registerTimer(timer);
    } else {
      // Orbital / custom serene ambient pad
      [98, 146.83, 196, 246.94].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        osc.type = idx % 2 === 0 ? "sine" : "triangle";
        osc.frequency.value = freq;
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = 340;
        const g = ctx.createGain();
        g.gain.value = 0.04;
        osc.connect(filter).connect(g).connect(this.masterGain!);
        osc.start();
        registerNode(osc);
      });
    }
  }

  public stop(): void {
    const cleanups = [...this.stopNodes];
    this.stopNodes = [];
    this.activeKind = null;
    cleanups.forEach((fn) => fn());
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : this.volume, this.ctx.currentTime, 0.08);
    }
  }

  public setVolume(value: number): void {
    this.volume = Math.max(0, Math.min(1, value));
    if (this.ctx && this.masterGain && !this.muted) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.08);
    }
  }

  public playRewardChime(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = freq;
      const g = ctx.createGain();
      const t = now + i * 0.08;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.09, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
      osc.connect(g).connect(this.masterGain!);
      osc.start(t);
      osc.stop(t + 0.38);
    });
  }
}

export const audioEngine = new AmbientAudioEngine();
