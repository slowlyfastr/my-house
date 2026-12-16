/* =========================================================
   js/audio.js — Proceduralny silnik dźwięku Web Audio API
   Delikatna melodia kalimby w tle oraz miękkie efekty SFX
   (pop, boing, mniam, miau, dzwoneczek nagrody, klik).
   Zero zewnętrznych plików audio — działa w 100% offline.
   ========================================================= */

window.TocaDomek = window.TocaDomek || {};

(function (ns) {
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.bgmTimer = null;
      this.stepIndex = 0;

      // Kojąca pentatoniczna melodia na kalimbie (C5, D5, E5, G5, A5, C6)
      this.melodyNotes = [
        523.25, 659.25, 783.99, 659.25,
        587.33, 783.99, 880.00, 783.99,
        523.25, 659.25, 880.00, 1046.50,
        880.00, 783.99, 659.25, 587.33
      ];
    }

    unlock() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      if (!this.bgmTimer && !this.muted) {
        this.startBGM();
      }
    }

    setMuted(isMuted) {
      this.muted = Boolean(isMuted);
      if (this.muted) {
        this.stopBGM();
      } else {
        this.unlock();
        this.startBGM();
      }
      return this.muted;
    }

    toggleMute() {
      return this.setMuted(!this.muted);
    }

    startBGM() {
      if (this.bgmTimer || this.muted) return;
      this.bgmTimer = setInterval(() => {
        if (this.muted || !this.ctx || this.ctx.state !== "running") return;
        const freq = this.melodyNotes[this.stepIndex % this.melodyNotes.length];
        this.stepIndex++;
        this.playKalimbaNote(freq, 0.032, 0.75);
      }, 620);
    }

    stopBGM() {
      if (this.bgmTimer) {
        clearInterval(this.bgmTimer);
        this.bgmTimer = null;
      }
    }

    playKalimbaNote(freq, volume = 0.04, duration = 0.65) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;

      const osc = this.ctx.createOscillator();
      const overtone = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);

      overtone.type = "triangle";
      overtone.frequency.setValueAtTime(freq * 2, now);

      const overtoneGain = this.ctx.createGain();
      overtoneGain.gain.setValueAtTime(volume * 0.22, now);
      overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.35);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      overtone.connect(overtoneGain);
      overtoneGain.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      overtone.start(now);
      osc.stop(now + duration + 0.05);
      overtone.stop(now + duration + 0.05);
    }

    playPop() {
      this.unlock();
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(360, now);
      osc.frequency.exponentialRampToValueAtTime(640, now + 0.09);

      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.12);
    }

    playBoing() {
      this.unlock();
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.09);
      osc.frequency.exponentialRampToValueAtTime(310, now + 0.18);

      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.22);
    }

    playClick() {
      this.unlock();
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(780, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.045);

      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.06);
    }

    playMniam() {
      this.unlock();
      if (this.muted || !this.ctx) return;
      const notes = [440, 554.37, 659.25];
      notes.forEach((f, idx) => {
        setTimeout(() => this.playKalimbaNote(f, 0.08, 0.24), idx * 85);
      });
    }

    playMeow() {
      this.unlock();
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(540, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.14);
      osc.frequency.exponentialRampToValueAtTime(480, now + 0.36);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.08, now + 0.07);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.4);
    }

    playSparkle() {
      this.unlock();
      if (this.muted || !this.ctx) return;
      const notes = [659.25, 880.00, 1046.50, 1318.51];
      notes.forEach((f, idx) => {
        setTimeout(() => this.playKalimbaNote(f, 0.075, 0.45), idx * 75);
      });
    }
  }

  ns.Audio = new SoundEngine();
})(window.TocaDomek);
