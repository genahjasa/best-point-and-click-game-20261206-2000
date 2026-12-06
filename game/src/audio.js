// audio.js — every sound in the game is synthesised live with WebAudio.
// No sound files, no network: a few oscillators, envelopes and a little
// filtered noise, written for this game alone.

export class Sfx {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.master = null;
  }

  // Browsers only let audio start after a gesture; call from any click/key.
  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
    } catch {
      this.ctx = null;
    }
  }

  setMuted(m) {
    this.muted = m;
    if (this.master) this.master.gain.value = m ? 0 : 0.5;
  }

  // One soft note: type, frequency, start delay, length, loudness.
  note(type, freq, when, dur, vol) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  // A breath of filtered noise, for wind and creaks.
  noise(when, dur, vol, freq) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = freq;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f);
    f.connect(g);
    g.connect(this.master);
    src.start(t0);
  }

  click() { this.note('triangle', 660, 0, 0.09, 0.12); }
  select() { this.note('triangle', 523.25, 0, 0.08, 0.1); this.note('triangle', 783.99, 0.06, 0.12, 0.1); }
  pickup() { this.note('sine', 659.25, 0, 0.25, 0.16); this.note('sine', 987.77, 0.09, 0.35, 0.16); }
  splash() {
    // A soft plip on the pond: a low blip falling away under a hush of noise.
    this.note('sine', 392.0, 0, 0.18, 0.1);
    this.note('sine', 261.63, 0.07, 0.3, 0.08);
    this.noise(0, 0.25, 0.05, 1200);
  }
  lantern() {
    // A warm little major chord, note by note, like a lamp catching.
    [261.63, 329.63, 392.0, 523.25].forEach((f, i) => this.note('sine', f, i * 0.09, 0.6, 0.14));
    this.noise(0, 0.4, 0.05, 2400);
  }
  gate() {
    this.note('sawtooth', 110, 0, 0.5, 0.05);
    this.note('sawtooth', 82, 0.12, 0.5, 0.05);
    this.noise(0.05, 0.45, 0.08, 500);
    this.note('triangle', 523.25, 0.55, 0.2, 0.12);
  }
  sleepy() { this.note('sine', 220, 0, 0.7, 0.08); this.note('sine', 174.61, 0.25, 0.9, 0.07); }
  win() {
    // A dawn arpeggio up the C-major pentatonic, then a soft landing chord.
    [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 659.25].forEach((f, i) => this.note('triangle', f, i * 0.11, 0.7, 0.14));
    [523.25, 659.25, 783.99].forEach((f) => this.note('sine', f, 0.85, 1.4, 0.1));
    this.noise(0, 1.2, 0.04, 3000);
  }
  chime() { this.note('sine', 1046.5, 0, 0.5, 0.05); }
}
