// audio.js — SFX i intervals/tons sintetitzats amb Web Audio API.

class AudioBus {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    window.addEventListener('pointerdown', () => this._init(), { once: true });
    window.addEventListener('keydown',     () => this._init(), { once: true });
  }
  _init() {
    if (this.ctx) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.85;
      this.master.connect(this.ctx.destination);
    } catch (e) {}
  }
  setMuted(v) { this.muted = !!v; if (this.master) this.master.gain.value = this.muted ? 0 : 0.85; }
  toggleMute() { this.setMuted(!this.muted); return this.muted; }

  _osc({ type = 'sine', freq = 440, dur = 0.2, gain = 0.4, freqEnd, when = 0 }) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator(); osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (freqEnd != null) osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t0 + dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g); g.connect(this.master);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  }
  _noise({ dur = 0.2, gain = 0.3, when = 0, filterFreq = 2000 }) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const buf = this.ctx.createBuffer(1, this.ctx.sampleRate * dur, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource(); src.buffer = buf;
    const bp = this.ctx.createBiquadFilter(); bp.type = 'lowpass'; bp.frequency.value = filterFreq;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gain, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(bp); bp.connect(g); g.connect(this.master);
    src.start(t0); src.stop(t0 + dur);
  }

  // ─── SFX públics ───────────────────────────────────────────────────────
  click()   { this._osc({ type: 'square', freq: 1100, dur: 0.04, gain: 0.18 }); }
  correct() { this._osc({ type: 'sine', freq: 660, freqEnd: 990, dur: 0.18, gain: 0.5 }); }
  wrong()   { this._osc({ type: 'square', freq: 220, freqEnd: 110, dur: 0.25, gain: 0.32 }); }
  unlock()  {
    [392, 493, 587, 784].forEach((f, i) => this._osc({ type: 'triangle', freq: f, dur: 0.25, gain: 0.42, when: i * 0.1 }));
  }
  digitReveal() {
    [523, 659, 784, 1046].forEach((f, i) => this._osc({ type: 'triangle', freq: f, dur: 0.18, gain: 0.4, when: i * 0.08 }));
  }
  parrot() {
    this._osc({ type: 'sawtooth', freq: 800, freqEnd: 1200, dur: 0.08, gain: 0.3 });
    this._osc({ type: 'sawtooth', freq: 1200, freqEnd: 600, dur: 0.08, gain: 0.3, when: 0.1 });
  }
  victory() {
    const notes = [523, 587, 659, 698, 784, 880, 988, 1046];
    notes.forEach((f, i) => this._osc({ type: 'triangle', freq: f, dur: 0.22, gain: 0.4, when: i * 0.09 }));
  }
  defeat() {
    [523, 466, 392, 311, 261].forEach((f, i) => this._osc({ type: 'sawtooth', freq: f, dur: 0.3, gain: 0.32, when: i * 0.15 }));
  }
  cannonBoom() {
    this._noise({ dur: 0.5, gain: 0.5, filterFreq: 400 });
    this._osc({ type: 'sine', freq: 60, freqEnd: 30, dur: 0.6, gain: 0.6 });
  }
  coinDrop() { this._osc({ type: 'triangle', freq: 1320, freqEnd: 880, dur: 0.12, gain: 0.4 }); }
  chestOpen() {
    this._osc({ type: 'sawtooth', freq: 220, freqEnd: 440, dur: 0.4, gain: 0.4 });
    setTimeout(() => this.unlock(), 280);
  }

  // ─── Pitch puro (Rosa dels Sons + Timó) ────────────────────────────────
  playTone(freq, dur = 1.0, type = 'sine') {
    if (!this.ctx) this._init();
    this._osc({ type, freq, dur, gain: 0.4 });
  }

  playInterval(freq1, freq2, dur = 0.6, gap = 0.15, vol = 0.4, type1 = 'sine', type2 = null) {
    if (!this.ctx) this._init();
    const t2 = type2 || type1;
    this._osc({ type: type1, freq: freq1, dur, gain: vol });
    this._osc({ type: t2,    freq: freq2, dur, gain: vol, when: dur + gap });
  }
}

export const Audio = new AudioBus();

// ─── Equivalences nota → freq (Hz) ──────────────────────────────────────
// Sistema temperat A4 = 440 Hz. Octava: C=do, D=re, E=mi, F=fa, G=sol, A=la, B=si
const SEMITONES = { C:0, 'C#':1, Db:1, D:2, 'D#':3, Eb:3, E:4, F:5, 'F#':6, Gb:6, G:7, 'G#':8, Ab:8, A:9, 'A#':10, Bb:10, B:11 };
export function noteFreq(name, octave) {
  const s = SEMITONES[name];
  if (s == null) return 440;
  // A4 = 440 Hz = 9 semitons sobre C4. n semitons des d'A4: f = 440 * 2^(n/12)
  const semitonesFromA4 = (octave - 4) * 12 + (s - 9);
  return 440 * Math.pow(2, semitonesFromA4 / 12);
}
