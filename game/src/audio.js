// Synthesised sound: no audio files, everything is WebAudio oscillators
// and filtered noise, started on the first user gesture.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  wake() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const amp = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    amp.gain.setValueAtTime(gain, t0);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(amp).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  noise(dur, gain = 0.1, lowpass = 900, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const amp = this.ctx.createGain();
    amp.gain.value = gain;
    src.connect(filter).connect(amp).connect(this.ctx.destination);
    src.start(t0);
  }

  cast() { this.noise(0.35, 0.06, 2400); this.tone(520, 0.3, 'sine', 0.03, 180); }
  splash(big = false) { this.noise(big ? 0.5 : 0.28, big ? 0.16 : 0.09, 1100); }
  nibble() { this.tone(880, 0.07, 'sine', 0.05); }
  bite() { this.tone(1180, 0.12, 'triangle', 0.14); this.tone(1560, 0.16, 'triangle', 0.12, null, 0.07); }
  hook() { this.noise(0.18, 0.12, 1600); this.tone(300, 0.2, 'triangle', 0.1, 620); }
  reelClick() { this.tone(1900, 0.03, 'square', 0.018); }
  snap() { this.tone(1400, 0.22, 'sawtooth', 0.08, 240); this.noise(0.2, 0.08, 3000); }
  escape() { this.tone(660, 0.3, 'sine', 0.07, 330); this.splash(); }
  catchFish(rare = false) {
    this.splash(true);
    const notes = rare ? [659, 880, 1108, 1318] : [587, 880, 1174];
    notes.forEach((f, i) => this.tone(f, 0.28, 'triangle', 0.11, null, i * 0.09));
  }
  coin() { this.tone(1568, 0.12, 'square', 0.045); this.tone(2093, 0.2, 'square', 0.04, null, 0.06); }
  buy() { this.coin(); this.tone(784, 0.25, 'triangle', 0.09, null, 0.12); }
  dayEnd(won) {
    const notes = won ? [523, 659, 784, 1046] : [392, 349, 311];
    notes.forEach((f, i) => this.tone(f, 0.45, 'triangle', 0.1, null, i * 0.16));
  }
}
