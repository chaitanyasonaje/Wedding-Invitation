"use client";

/**
 * Small synthesized soundscape. Nothing plays until the guest turns sound on,
 * which also satisfies browser autoplay rules (the toggle is a user gesture).
 */
class TempleAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private drone: { oscs: OscillatorNode[]; gain: GainNode } | null = null;
  private muted = true;

  setMuted(mute: boolean) {
    this.muted = mute;
    if (!mute) this.ensure();
    if (!this.ctx || !this.master) return;
    if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
    this.master.gain.setTargetAtTime(mute ? 0 : 0.9, this.ctx.currentTime, 0.2);
    if (!mute) this.startDrone();
  }

  private ensure() {
    if (this.ctx || typeof window === "undefined") return;
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    this.ctx = new Ctx();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0;
    this.master.connect(this.ctx.destination);
  }

  private startDrone() {
    if (!this.ctx || !this.master || this.drone) return;
    // A soft tanpura-like fifth: Sa, Pa, upper Sa.
    const gain = this.ctx.createGain();
    gain.gain.value = 0.0;
    gain.connect(this.master);
    const oscs = [130.81, 196.0, 261.63].map((f, i) => {
      const o = this.ctx!.createOscillator();
      o.type = i === 0 ? "sawtooth" : "sine";
      o.frequency.value = f;
      const g = this.ctx!.createGain();
      g.gain.value = i === 0 ? 0.08 : 0.35;
      const lp = this.ctx!.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 900;
      o.connect(lp).connect(g).connect(gain);
      o.start();
      return o;
    });
    gain.gain.setTargetAtTime(0.05, this.ctx.currentTime, 1.5);
    this.drone = { oscs, gain };
  }

  private tone(freq: number, dur: number, vol: number, type: OscillatorType = "sine", delay = 0) {
    if (this.muted || !this.ctx || !this.master) return;
    const t = this.ctx.currentTime + delay;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.master);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  bell(pitch = 1) {
    [523.25, 1318.5, 2093, 2637].forEach((f, i) => this.tone(f * pitch, 2.6 - i * 0.5, 0.09 / (i + 1)));
  }

  spark() {
    this.tone(880, 0.35, 0.05, "triangle");
    this.tone(1320, 0.25, 0.03, "sine", 0.04);
  }

  chime(step: number) {
    const scale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33];
    this.tone(scale[step % scale.length] * 2, 1.2, 0.05);
  }

  rice() {
    this.tone(2400 + Math.random() * 1600, 0.08, 0.015, "triangle");
  }

  seal() {
    this.tone(196, 0.6, 0.12, "sine");
    this.tone(392, 1.4, 0.05, "sine", 0.05);
  }
}

export const templeAudio = new TempleAudio();
