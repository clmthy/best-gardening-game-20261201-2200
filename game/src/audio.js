// All sound in Sunpetal Garden is synthesised live with WebAudio: soft plucks
// for planting, a filtered-noise splash for watering, a little arpeggio for a
// harvest, and a sleepy day-end jingle. No audio files are shipped, and nothing
// plays until the player first clicks, so browsers never block it.

const NOTES = { C: 261.63, D: 293.66, E: 329.63, G: 392.0, A: 440.0, B: 493.88, C2: 523.25, E2: 659.25, G2: 783.99 };

export class SoundKit {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.birdTimer = 0;
  }

  ensure() {
    if (!this.ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AC();
      } catch {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }

  tone(freq, dur, type, gain, when = 0) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain || 0.12, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  noise(dur, filterFreq, gain) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq || 1200;
    const g = ctx.createGain();
    g.gain.value = gain || 0.1;
    src.connect(filter).connect(g).connect(ctx.destination);
    src.start();
  }

  click() { this.tone(NOTES.E, 0.07, 'triangle', 0.06); }
  plant() { this.tone(NOTES.C, 0.12, 'sine', 0.12); this.tone(NOTES.G, 0.14, 'sine', 0.1, 0.07); }
  till() { this.noise(0.12, 500, 0.12); }
  water() { this.noise(0.35, 1600, 0.14); this.tone(NOTES.A, 0.2, 'sine', 0.05, 0.1); }
  harvest() {
    [NOTES.C, NOTES.E, NOTES.G, NOTES.C2].forEach((f, i) => this.tone(f, 0.16, 'triangle', 0.11, i * 0.06));
  }
  coin() { this.tone(NOTES.E2, 0.1, 'square', 0.05); this.tone(NOTES.G2, 0.18, 'square', 0.05, 0.07); }
  error() { this.tone(160, 0.16, 'sawtooth', 0.06); }
  levelUp() {
    [NOTES.C, NOTES.E, NOTES.G, NOTES.C2, NOTES.E2].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.11, i * 0.08));
  }
  dayEnd() {
    [NOTES.G, NOTES.E, NOTES.C, NOTES.G].forEach((f, i) => this.tone(f, 0.3, 'sine', 0.09, i * 0.14));
  }
  refill() { this.noise(0.3, 900, 0.1); this.tone(NOTES.D, 0.2, 'sine', 0.08, 0.12); }

  // A sleepy two-note bird chirp, called from the main loop on a slow timer.
  bird() {
    if (this.muted) return;
    const base = 2200 + Math.random() * 900;
    this.tone(base, 0.09, 'sine', 0.03);
    this.tone(base * 1.25, 0.12, 'sine', 0.03, 0.11);
  }
}
