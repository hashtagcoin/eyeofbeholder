// Authentic 1991 SoundBlaster / AdLib FM-Inspired Web Audio Synthesizer
class RetroAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicEnabled = true;
    this.masterVolume = 0.55;
    this.ambienceTimer = null;
    this.ambienceNodes = [];
    this.ambienceIndex = 0;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setMuted(m) {
    this.muted = m;
    if (m) this.stopAmbience();
    else if (this.musicEnabled) this.startAmbience();
  }

  toggleMusic(enabled) {
    this.musicEnabled = enabled;
    if (!enabled) this.stopAmbience();
    else if (!this.muted) this.startAmbience();
  }

  _gain(level = 0.25) {
    if (!this.ctx || this.muted) return null;
    const g = this.ctx.createGain();
    g.gain.value = level * this.masterVolume;
    g.connect(this.ctx.destination);
    return g;
  }

  _noiseBuffer(duration = 0.25) {
    const rate = this.ctx.sampleRate;
    const len = Math.floor(rate * duration);
    const buf = this.ctx.createBuffer(1, len, rate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buf;
  }

  playStep() {
    this.init();
    const g = this._gain(0.18);
    if (!g) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this._noiseBuffer(0.09);
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(310 + Math.random() * 90, t);
    src.connect(filter);
    filter.connect(g);
    g.gain.setValueAtTime(0.18 * this.masterVolume, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.085);
    src.start(t);
  }

  playBump() {
    this.init();
    const g = this._gain(0.28);
    if (!g) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(110, t);
    osc.frequency.exponentialRampToValueAtTime(42, t + 0.14);
    osc.connect(g);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    osc.start(t);
    osc.stop(t + 0.16);
  }

  playClick() {
    this.init();
    const g = this._gain(0.14);
    if (!g) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(680, t);
    osc.frequency.exponentialRampToValueAtTime(340, t + 0.04);
    osc.connect(g);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
    osc.start(t);
    osc.stop(t + 0.05);
  }

  playPickup() {
    this.init();
    const g = this._gain(0.2);
    if (!g) return;
    const t = this.ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t + i * 0.045);
      osc.connect(g);
      osc.start(t + i * 0.045);
      osc.stop(t + i * 0.045 + 0.08);
    });
    g.gain.setValueAtTime(0.2 * this.masterVolume, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
  }

  playSwordHit(heavy = false) {
    this.init();
    const g = this._gain(heavy ? 0.34 : 0.26);
    if (!g) return;
    const t = this.ctx.currentTime;
    // Metallic clang + crunch
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(heavy ? 240 : 380, t);
    osc.frequency.exponentialRampToValueAtTime(68, t + 0.16);
    osc.connect(g);
    osc.start(t);
    osc.stop(t + 0.17);

    const n = this.ctx.createBufferSource();
    n.buffer = this._noiseBuffer(0.14);
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(heavy ? 900 : 1600, t);
    n.connect(bp);
    bp.connect(g);
    n.start(t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
  }

  playMiss() {
    this.init();
    const g = this._gain(0.18);
    if (!g) return;
    const t = this.ctx.currentTime;
    const n = this.ctx.createBufferSource();
    n.buffer = this._noiseBuffer(0.14);
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1400, t);
    bp.frequency.exponentialRampToValueAtTime(380, t + 0.13);
    n.connect(bp);
    bp.connect(g);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    n.start(t);
  }

  playHeroHurt() {
    this.init();
    const g = this._gain(0.32);
    if (!g) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(170, t);
    osc.frequency.exponentialRampToValueAtTime(52, t + 0.22);
    osc.connect(g);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
    osc.start(t);
    osc.stop(t + 0.24);
  }

  playDoorOpen() {
    this.init();
    const g = this._gain(0.28);
    if (!g) return;
    const t = this.ctx.currentTime;
    const n = this.ctx.createBufferSource();
    n.buffer = this._noiseBuffer(0.55);
    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.setValueAtTime(220, t);
    f.frequency.linearRampToValueAtTime(360, t + 0.5);
    n.connect(f);
    f.connect(g);
    g.gain.setValueAtTime(0.25 * this.masterVolume, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
    n.start(t);
  }

  playLever() {
    this.init();
    const g = this._gain(0.25);
    if (!g) return;
    const t = this.ctx.currentTime;
    [160, 240, 120].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, t + i * 0.06);
      osc.connect(g);
      osc.start(t + i * 0.06);
      osc.stop(t + i * 0.06 + 0.055);
    });
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
  }

  playUnlock() {
    this.init();
    const g = this._gain(0.24);
    if (!g) return;
    const t = this.ctx.currentTime;
    [440, 554.37, 659.25, 880].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t + i * 0.06);
      osc.connect(g);
      osc.start(t + i * 0.06);
      osc.stop(t + i * 0.06 + 0.14);
    });
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
  }

  playSpell(type = 'arcane') {
    this.init();
    const g = this._gain(0.26);
    if (!g) return;
    const t = this.ctx.currentTime;
    const notes =
      type === 'heal'
        ? [523.25, 659.25, 783.99, 1046.5]
        : type === 'fire'
          ? [220, 180, 130, 85]
          : type === 'holy'
            ? [440, 554.37, 659.25, 880, 1108.7]
            : [330, 493.88, 659.25, 987.77];

    notes.forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = type === 'fire' ? 'sawtooth' : 'sine';
      osc.frequency.setValueAtTime(freq, t + i * 0.055);
      if (type === 'fire') {
        osc.frequency.exponentialRampToValueAtTime(55, t + i * 0.055 + 0.22);
      }
      osc.connect(g);
      osc.start(t + i * 0.055);
      osc.stop(t + i * 0.055 + 0.22);
    });

    if (type === 'fire') {
      const n = this.ctx.createBufferSource();
      n.buffer = this._noiseBuffer(0.35);
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1100, t);
      lp.frequency.exponentialRampToValueAtTime(160, t + 0.34);
      n.connect(lp);
      lp.connect(g);
      n.start(t);
    }
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.46);
  }

  playBeholderBeam() {
    this.init();
    const g = this._gain(0.3);
    if (!g) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(980, t);
    osc.frequency.exponentialRampToValueAtTime(140, t + 0.38);
    osc.connect(g);
    osc.start(t);
    osc.stop(t + 0.39);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
  }

  playDrink() {
    this.init();
    const g = this._gain(0.2);
    if (!g) return;
    const t = this.ctx.currentTime;
    [320, 460, 620].forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t + i * 0.07);
      osc.connect(g);
      osc.start(t + i * 0.07);
      osc.stop(t + i * 0.07 + 0.08);
    });
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
  }

  playFanfare() {
    this.init();
    const g = this._gain(0.28);
    if (!g) return;
    const t = this.ctx.currentTime;
    const melody = [
      [293.66, 0.0, 0.14],
      [369.99, 0.14, 0.14],
      [440.0, 0.28, 0.14],
      [587.33, 0.42, 0.42],
      [440.0, 0.86, 0.14],
      [587.33, 1.0, 0.55]
    ];
    melody.forEach(([freq, start, dur]) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t + start);
      osc.connect(g);
      osc.start(t + start);
      osc.stop(t + start + dur);
    });
    g.gain.setValueAtTime(0.26 * this.masterVolume, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 1.65);
  }

  startAmbience() {
    if (this.muted || !this.musicEnabled || this.ambienceTimer) return;
    this.init();
    // Subtle dark-fantasy 1990s dungeon synth chord progression (D minor / Phrygian)
    const chords = [
      [73.42, 110.0, 146.83, 174.61],
      [65.41, 98.0, 130.81, 164.81],
      [69.3, 110.0, 138.59, 174.61],
      [73.42, 110.0, 146.83, 220.0]
    ];
    const playChord = () => {
      if (!this.ctx || this.muted || !this.musicEnabled) return;
      const t = this.ctx.currentTime;
      const chord = chords[this.ambienceIndex % chords.length];
      this.ambienceIndex++;
      chord.forEach((freq) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(340, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.022 * this.masterVolume, t + 1.2);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 4.4);
        osc.connect(filter);
        filter.connect(g);
        g.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 4.5);
      });
    };
    playChord();
    this.ambienceTimer = setInterval(playChord, 4300);
  }

  stopAmbience() {
    if (this.ambienceTimer) {
      clearInterval(this.ambienceTimer);
      this.ambienceTimer = null;
    }
  }
}

export const audio = new RetroAudio();
