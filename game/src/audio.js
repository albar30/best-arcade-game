// Tiny synthesized sound effects with the Web Audio API.
// No audio files, no network: every sound is an oscillator blip.

export class SoundFX {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  unlock() {
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.ctx = new AC();
      }
      if (this.ctx.state === 'suspended') void this.ctx.resume();
    } catch {
      this.ctx = null;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  blip(freq, dur, type, vol, slideTo) {
    if (this.muted || !this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type || 'square';
      osc.frequency.setValueAtTime(freq, t);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
      gain.gain.setValueAtTime(vol || 0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    } catch {
      // Sound is garnish: never let it break the game.
    }
  }

  shoot() { this.blip(880, 0.05, 'sine', 0.03); }
  kill() { this.blip(520, 0.09, 'square', 0.07, 180); }
  closeBurn() { this.blip(660, 0.12, 'sawtooth', 0.09, 1320); this.blip(990, 0.1, 'square', 0.05, 1980); }
  hit() { this.blip(140, 0.25, 'sawtooth', 0.12, 60); }
  overheat() { this.blip(220, 0.3, 'sawtooth', 0.1, 110); }
  waveClear() { this.blip(523, 0.1, 'square', 0.07); this.blip(659, 0.1, 'square', 0.07); this.blip(784, 0.16, 'square', 0.08); }
  gameOver() { this.blip(392, 0.2, 'triangle', 0.1, 196); this.blip(262, 0.4, 'triangle', 0.1, 131); }
}
