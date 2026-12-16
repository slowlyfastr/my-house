/* =========================================================
   js/audio.js — Proceduralny Groovebox Web Audio API (v0.5.1)
   6 stacji muzycznych przełączanych z RADIA i PŁYT w świecie gry:
   1. kalimba  — Spokojna kalimba
   2. musicbox — Słodka pozytywka
   3. dance    — Wesoły Pop
   4. disco    — Funky Disco! (bas oktawowy + hi-hat + lead disco)
   5. rock     — Rockowy Czad! (gitara power-chord + perkusja rock)
   6. space    — Kosmiczny Beat! (8-bit arpeggio + laserki UFO)
   + off       — Radio wyłączone
   Zero zewnętrznych plików audio — 100% synteza na żywo offline.
   ========================================================= */

window.TocaDomek = window.TocaDomek || {};

(function (ns) {
  const TRACKS = {
    kalimba: {
      id: "kalimba",
      name: "Spokojna kalimba",
      shortLabel: "KALIMBA",
      vibe: "kalimba",
      energetic: false,
      wakesUp: false,
      stepMs: 580,
      particle: "♪",
      particleClass: "note",
      reactions: ["Ale spokojnie...", "Miła melodyjka ♪", "Czas na relaks!"],
      notes: [
        523.25, 659.25, 783.99, 659.25,
        587.33, 783.99, 880.00, 783.99,
        523.25, 659.25, 880.00, 1046.50,
        880.00, 783.99, 659.25, 587.33
      ]
    },
    musicbox: {
      id: "musicbox",
      name: "Słodka pozytywka",
      shortLabel: "POZYTYWKA",
      vibe: "musicbox",
      energetic: false,
      wakesUp: false,
      stepMs: 440,
      particle: "✧",
      particleClass: "note-blue",
      reactions: ["Jak w bajce! ✧", "Tańczę jak baletnica!", "Słodka kołysanka..."],
      notes: [
        1046.50, 783.99, 659.25, 783.99,
        880.00, 1046.50, 880.00, 783.99,
        698.46, 880.00, 1174.66, 1046.50,
        987.77, 783.99, 880.00, 1046.50
      ],
      chords: [261.63, 0, 0, 0, 220.00, 0, 0, 0, 174.61, 0, 0, 0, 196.00, 0, 0, 0]
    },
    dance: {
      id: "dance",
      name: "Wesoły Pop",
      shortLabel: "POP",
      vibe: "dance",
      energetic: true,
      wakesUp: false,
      stepMs: 260,
      particle: "♫",
      particleClass: "note-pink",
      reactions: ["Hopsa, tańczymy!", "Super piosenka!", "Ale wesoło!"],
      trickLines: ["Super podskok!", "Hopsa-sa!", "Ale rytm!"],
      notes: [
        523.25, 523.25, 659.25, 783.99,
        880.00, 783.99, 659.25, 587.33,
        659.25, 659.25, 783.99, 1046.50,
        880.00, 783.99, 659.25, 783.99
      ]
    },
    disco: {
      id: "disco",
      name: "Funky Disco!",
      shortLabel: "DISCO",
      vibe: "disco",
      energetic: true,
      wakesUp: true,
      stepMs: 175,
      particle: "★",
      particleClass: "note-disco",
      reactions: ["Ale czad! Dyskoteka!", "Królowa parkietu!", "Kręcimy piruet!"],
      trickLines: ["Piruet 360°!", "Gwiazda Disco!", "Szalony obrót!"],
      bass: [
        130.81, 261.63, 0, 261.63,
        146.83, 293.66, 0, 246.94,
        164.81, 329.63, 0, 329.63,
        196.00, 392.00, 220.00, 196.00
      ],
      lead: [
        523.25, 0, 659.25, 783.99,
        0, 659.25, 587.33, 0,
        659.25, 0, 783.99, 1046.50,
        0, 987.77, 880.00, 783.99
      ]
    },
    rock: {
      id: "rock",
      name: "Rockowy Czad!",
      shortLabel: "ROCK",
      vibe: "rock",
      energetic: true,
      wakesUp: true,
      stepMs: 165,
      particle: "⚡",
      particleClass: "note-rock",
      reactions: ["Rock i czad! ⚡", "Gramy na gitarze!", "Ale mocny rytm!"],
      trickLines: ["Solówka na gitarze!", "Rockowy wyskok!", "Ogień na scenie!"],
      riff: [
        164.81, 164.81, 196.00, 220.00,
        246.94, 0, 220.00, 196.00,
        220.00, 220.00, 261.63, 293.66,
        329.63, 293.66, 246.94, 196.00
      ]
    },
    space: {
      id: "space",
      name: "Kosmiczny Beat!",
      shortLabel: "KOSMOS",
      vibe: "space",
      energetic: true,
      wakesUp: false,
      stepMs: 145,
      particle: "✦",
      particleClass: "note-space",
      reactions: ["Zero grawitacji!", "Bip-bop, taniec robota!", "Lecimy w kosmos!"],
      trickLines: ["Kosmiczne salto!", "Turbo lewitacja!", "Bip-bop, obrót!"],
      arp: [
        523.25, 659.25, 783.99, 1046.50,
        587.33, 698.46, 880.00, 1174.66,
        440.00, 523.25, 659.25, 880.00,
        493.88, 587.33, 783.99, 987.77
      ],
      bass: [
        130.81, 0, 130.81, 0,
        146.83, 0, 146.83, 0,
        110.00, 0, 110.00, 0,
        123.47, 0, 196.00, 0
      ]
    },
    off: {
      id: "off",
      name: "Radio wyłączone",
      shortLabel: "WYŁĄCZONE",
      vibe: "off",
      energetic: false,
      wakesUp: false,
      stepMs: 0,
      particle: "♪",
      particleClass: "note",
      reactions: [],
      notes: []
    }
  };

  const TRACK_ORDER = ["kalimba", "musicbox", "dance", "disco", "rock", "space", "off"];
  const PARTY_DISC_ORDER = ["disco", "rock", "space"];

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.noiseBuffer = null;
      this.muted = false;
      this.bgmTimer = null;
      this.stepIndex = 0;
      this.barCount = 0;
      this.currentTrackId = "kalimba";
      this.partyDiscIndex = 0;
    }

    getTrackInfo(trackId = this.currentTrackId) {
      return TRACKS[trackId] || TRACKS.kalimba;
    }

    isPlayingMusic() {
      return !this.muted && this.currentTrackId !== "off";
    }

    ensureNoiseBuffer() {
      if (!this.ctx || this.noiseBuffer) return;
      const sampleRate = this.ctx.sampleRate;
      const length = Math.floor(sampleRate * 0.22);
      const buffer = this.ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
    }

    unlock() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
        this.ensureNoiseBuffer();
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      if (!this.bgmTimer && !this.muted && this.currentTrackId !== "off") {
        this.startBGM();
      }
    }

    setMuted(isMuted) {
      this.muted = Boolean(isMuted);
      if (this.muted) {
        this.stopBGM();
      } else {
        this.unlock();
        if (this.currentTrackId !== "off") {
          this.startBGM();
        }
      }
      return this.muted;
    }

    toggleMute() {
      return this.setMuted(!this.muted);
    }

    setTrack(trackId) {
      if (!TRACKS[trackId]) return this.getTrackInfo();
      this.currentTrackId = trackId;
      this.stepIndex = 0;
      this.barCount = 0;
      this.stopBGM();
      this.unlock();
      this.playTuneSwitch(trackId !== "off");
      if (!this.muted && this.currentTrackId !== "off") {
        this.startBGM();
      }
      return this.getTrackInfo();
    }

    cycleTrack() {
      const idx = TRACK_ORDER.indexOf(this.currentTrackId);
      const nextId = TRACK_ORDER[(idx + 1) % TRACK_ORDER.length];
      return this.setTrack(nextId);
    }

    nextPartyDiscTrack() {
      const trackId = PARTY_DISC_ORDER[this.partyDiscIndex % PARTY_DISC_ORDER.length];
      this.partyDiscIndex++;
      return this.setTrack(trackId);
    }

    startBGM() {
      const track = this.getTrackInfo();
      if (this.bgmTimer || this.muted || track.id === "off" || !track.stepMs) return;

      this.bgmTimer = setInterval(() => {
        if (this.muted || !this.ctx || this.ctx.state !== "running") return;
        const active = this.getTrackInfo();
        if (active.id === "off") return;

        const step = this.stepIndex % 16;
        if (step === 0 && this.stepIndex > 0) {
          this.barCount++;
        }
        this.stepIndex++;

        if (active.id === "kalimba") {
          this.playKalimbaNote(active.notes[step], 0.034, 0.72);
        } else if (active.id === "musicbox") {
          this.playMusicBoxNote(active.notes[step], 0.036, 0.85);
          if (active.chords[step]) {
            this.playKalimbaNote(active.chords[step], 0.022, 1.1);
          }
        } else if (active.id === "dance") {
          this.playDanceNote(active.notes[step], step % 4 === 0, 0.042);
          if (step % 2 === 1) {
            this.playHiHat(0.015, 0.04);
          }
        } else if (active.id === "disco") {
          this.tickDiscoStep(active, step);
        } else if (active.id === "rock") {
          this.tickRockStep(active, step);
        } else if (active.id === "space") {
          this.tickSpaceStep(active, step);
        }
      }, track.stepMs);
    }

    stopBGM() {
      if (this.bgmTimer) {
        clearInterval(this.bgmTimer);
        this.bgmTimer = null;
      }
    }

    // ---------------- SEKWENCERY CZADOWYCH STACJI ----------------
    tickDiscoStep(track, step) {
      // Stopa 4/4
      if (step % 4 === 0) {
        this.playKick(135, 42, 0.07, 0.16);
      }
      // Klaśnięcie / werbel na 2 i 4
      if (step === 4 || step === 12) {
        this.playSnare(0.032, 0.11, 1600);
      }
      // Funky otwarty hi-hat na off-beatach
      if (step % 4 === 2) {
        this.playHiHat(0.024, 0.09);
      } else if (step % 2 === 1) {
        this.playHiHat(0.011, 0.035);
      }
      // Oktawowy bas disco
      const bassFreq = track.bass[step];
      if (bassFreq) {
        this.playFunkBass(bassFreq, 0.045, 0.16);
      }
      // Melodia disco synth
      const leadFreq = track.lead[step];
      if (leadFreq) {
        this.playDiscoLead(leadFreq, 0.028, 0.2);
      }
    }

    tickRockStep(track, step) {
      // Stadionowa stopa rockowa
      if (step === 0 || step === 3 || step === 6 || step === 8 || step === 10) {
        this.playKick(155, 45, 0.078, 0.15);
      }
      // Mocny werbel na 4 i 12 + przejście perkusyjne co drugi takt
      if (step === 4 || step === 12 || (this.barCount % 2 === 1 && (step === 14 || step === 15))) {
        this.playSnare(0.042, 0.13, 1200);
      }
      if (step % 2 === 0) {
        this.playHiHat(0.014, 0.04);
      }
      // Riff gitary elektrycznej (power-chord: prymka + kwinta)
      const riffFreq = track.riff[step];
      if (riffFreq) {
        this.playRockGuitar(riffFreq, 0.03, 0.18);
      }
    }

    tickSpaceStep(track, step) {
      // Kosmiczny puls elektro
      if (step % 4 === 0) {
        this.playKick(180, 52, 0.058, 0.13);
      }
      if (step % 4 === 2) {
        this.playHiHat(0.018, 0.05);
      }
      // Szybkie 8-bitowe arpeggio
      const arpFreq = track.arp[step];
      if (arpFreq) {
        this.playChiptuneArp(arpFreq, 0.024, 0.13);
      }
      // Kosmiczny bas
      const bassFreq = track.bass[step];
      if (bassFreq) {
        this.playFunkBass(bassFreq, 0.038, 0.2);
      }
      // Co dwa takty mały laserek UFO na końcu frazy
      if (step === 15 && this.barCount % 2 === 1) {
        this.playSpaceLaser(0.026);
      }
    }

    // ---------------- INSTRUMENTY SYNTEZATORA ----------------
    playKick(startFreq = 140, endFreq = 42, volume = 0.07, duration = 0.15) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(startFreq, now);
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration * 0.75);

      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    playSnare(volume = 0.036, duration = 0.12, filterFreq = 1400) {
      if (this.muted || !this.ctx) return;
      this.ensureNoiseBuffer();
      if (!this.noiseBuffer) return;

      const now = this.ctx.currentTime;
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(filterFreq, now);
      filter.Q.setValueAtTime(0.9, now);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      // Krótki ton korpusu werbla
      const bodyOsc = this.ctx.createOscillator();
      const bodyGain = this.ctx.createGain();
      bodyOsc.type = "triangle";
      bodyOsc.frequency.setValueAtTime(185, now);
      bodyOsc.frequency.exponentialRampToValueAtTime(110, now + 0.06);
      bodyGain.gain.setValueAtTime(volume * 0.55, now);
      bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      bodyOsc.connect(bodyGain);
      bodyGain.connect(this.ctx.destination);

      noise.start(now);
      noise.stop(now + duration + 0.02);
      bodyOsc.start(now);
      bodyOsc.stop(now + 0.08);
    }

    playHiHat(volume = 0.018, duration = 0.05) {
      if (this.muted || !this.ctx) return;
      this.ensureNoiseBuffer();
      if (!this.noiseBuffer) return;

      const now = this.ctx.currentTime;
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "highpass";
      filter.frequency.setValueAtTime(6500, now);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      noise.start(now);
      noise.stop(now + duration + 0.015);
    }

    playFunkBass(freq, volume = 0.045, duration = 0.16) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(freq, now);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(freq * 4.5, now);
      filter.frequency.exponentialRampToValueAtTime(freq * 1.6, now + duration * 0.85);
      filter.Q.setValueAtTime(2.5, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    playDiscoLead(freq, volume = 0.028, duration = 0.2) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc1.type = "sawtooth";
      osc1.frequency.setValueAtTime(freq, now);
      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(freq * 1.004, now);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(2600, now);
      filter.frequency.exponentialRampToValueAtTime(900, now + duration);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + duration + 0.02);
      osc2.stop(now + duration + 0.02);
    }

    playRockGuitar(freq, volume = 0.03, duration = 0.18) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const rootOsc = this.ctx.createOscillator();
      const fifthOsc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      // Power-chord: prymka + czysta kwinta
      rootOsc.type = "sawtooth";
      rootOsc.frequency.setValueAtTime(freq, now);

      fifthOsc.type = "square";
      fifthOsc.frequency.setValueAtTime(freq * 1.498, now);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1950, now);
      filter.Q.setValueAtTime(3.2, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      rootOsc.connect(filter);
      fifthOsc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      rootOsc.start(now);
      fifthOsc.start(now);
      rootOsc.stop(now + duration + 0.02);
      fifthOsc.stop(now + duration + 0.02);
    }

    playChiptuneArp(freq, volume = 0.024, duration = 0.13) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = "square";
      osc.frequency.setValueAtTime(freq, now);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(3200, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + duration + 0.015);
    }

    playSpaceLaser(volume = 0.026) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(1350, now);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.14);

      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.16);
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

    playMusicBoxNote(freq, volume = 0.036, duration = 0.85) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;

      const osc = this.ctx.createOscillator();
      const bell = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const bellGain = this.ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);

      bell.type = "sine";
      bell.frequency.setValueAtTime(freq * 3, now);

      bellGain.gain.setValueAtTime(volume * 0.16, now);
      bellGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      bell.connect(bellGain);
      bellGain.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      bell.start(now);
      osc.stop(now + duration + 0.05);
      bell.stop(now + duration + 0.05);
    }

    playDanceNote(freq, withBass = false, volume = 0.042) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.28);

      if (withBass) {
        const bass = this.ctx.createOscillator();
        const bassGain = this.ctx.createGain();
        bass.type = "sine";
        bass.frequency.setValueAtTime(freq * 0.25, now);
        bassGain.gain.setValueAtTime(volume * 0.65, now);
        bassGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
        bass.connect(bassGain);
        bassGain.connect(this.ctx.destination);
        bass.start(now);
        bass.stop(now + 0.24);
      }
    }

    // ---------------- EFEKTY DŹWIĘKOWE SFX ----------------
    playDanceTrick() {
      this.unlock();
      if (this.muted || !this.ctx) return;
      // Radosny ślizg syntezatora w górę przy piruecie / wyskoku!
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(392.00, now);
      osc.frequency.exponentialRampToValueAtTime(1174.66, now + 0.22);

      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.3);
    }

    playTuneSwitch(turningOn = true) {
      if (this.muted || !this.ctx) return;
      const notes = turningOn ? [523.25, 659.25, 783.99] : [523.25, 392.00];
      notes.forEach((f, idx) => {
        setTimeout(() => this.playKalimbaNote(f, 0.065, 0.2), idx * 55);
      });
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
