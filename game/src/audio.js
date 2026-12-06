// The night's sounds, all synthesised with WebAudio — no audio files.
// A soft pad hums underneath; every deed answers with its own small phrase.
export class NightSound {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.padStarted = false;
    this.muted = false;
  }

  /** Create the context on the first user gesture; browsers demand that. */
  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    this.ctx = new AudioContext();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.5;
    this.master.connect(this.ctx.destination);
    this.startPad();
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.5, this.ctx.currentTime, 0.05);
    }
  }

  startPad() {
    if (this.padStarted || !this.ctx) return;
    this.padStarted = true;
    const ctx = this.ctx;
    const padGain = ctx.createGain();
    padGain.gain.value = 0.05;
    padGain.connect(this.master);
    for (const freq of [110, 164.81, 220]) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      osc.detune.value = (freq === 164.81 ? 4 : -3);
      osc.connect(padGain);
      osc.start();
    }
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.08;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.02;
    lfo.connect(lfoGain);
    lfoGain.connect(padGain.gain);
    lfo.start();
  }

  /** One short tone that fades out. */
  tone(freq, at, dur, type, vol) {
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    const t0 = ctx.currentTime + at;
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  /** A click that answers at once. */
  click() {
    this.ensure();
    this.tone(660, 0, 0.09, 'triangle', 0.25);
  }

  /** A rising two-note catch. */
  catchChime() {
    this.tone(880, 0, 0.16, 'sine', 0.3);
    this.tone(1318, 0.07, 0.28, 'sine', 0.28);
  }

  /** A warm chord when a lantern wakes. */
  lanternChord() {
    this.tone(523.25, 0, 0.7, 'triangle', 0.22);
    this.tone(659.25, 0.05, 0.7, 'triangle', 0.2);
    this.tone(783.99, 0.1, 0.9, 'triangle', 0.2);
  }

  /** The gate's low wooden groan. */
  gateGroan() {
    this.tone(98, 0, 0.5, 'sawtooth', 0.1);
    this.tone(147, 0.12, 0.6, 'sawtooth', 0.08);
  }

  /** A soft ripple for the moon pond. */
  ripple() {
    this.tone(392, 0, 0.3, 'sine', 0.2);
    this.tone(329.63, 0.12, 0.4, 'sine', 0.16);
  }

  /** The tree's waking phrase, high and slow. */
  winMelody() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    notes.forEach((freq, i) => this.tone(freq, i * 0.16, 0.55, 'sine', 0.24));
  }
}
