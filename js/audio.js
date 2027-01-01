/* ==========================================================================
   js/audio.js
   100% Original, Royalty-Free Procedural Cinematic Soundtrack & FX
   Synthesized live via the Web Audio API (no external copyrighted files).
   ========================================================================== */

(function (global) {
  'use strict';

  class CinematicAudioEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.musicGain = null;
      this.fxGain = null;
      this.delayNode = null;
      this.delayFeedback = null;
      this.noiseBuffer = null;

      this.isPlaying = false;
      this.fxEnabled = true;
      this.volume = 0.85;
      this.stepTimer = null;
      this.chordIndex = 0;
      this.arpStep = 0;

      // Dmaj9 -> Bm9 -> Gmaj9 -> Asus4/A
      this.chords = [
        { bass: 73.42, pad: [146.83, 220.0, 277.18, 329.63, 369.99], arp: [293.66, 369.99, 440.0, 554.37, 659.25, 739.99] },
        { bass: 61.74, pad: [123.47, 185.0, 220.0, 277.18, 293.66], arp: [246.94, 293.66, 369.99, 440.0, 554.37, 587.33] },
        { bass: 98.0,  pad: [146.83, 196.0, 246.94, 293.66, 369.99], arp: [293.66, 392.0, 493.88, 587.33, 659.25, 739.99] },
        { bass: 110.0, pad: [164.81, 220.0, 277.18, 329.63, 440.0], arp: [329.63, 440.0, 554.37, 659.25, 739.99, 880.0] }
      ];
    }

    initContext() {
      if (this.ctx) return true;
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return false;

      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.55;
      this.musicGain.connect(this.masterGain);

      this.fxGain = this.ctx.createGain();
      this.fxGain.gain.value = this.fxEnabled ? 0.34 : 0.0001;
      this.fxGain.connect(this.masterGain);

      // Atmospheric feedback delay
      this.delayNode = this.ctx.createDelay(1.2);
      this.delayNode.delayTime.value = 0.42;

      this.delayFeedback = this.ctx.createGain();
      this.delayFeedback.gain.value = 0.36;

      const delayFilter = this.ctx.createBiquadFilter();
      delayFilter.type = 'lowpass';
      delayFilter.frequency.value = 2400;

      this.delayNode.connect(delayFilter);
      delayFilter.connect(this.delayFeedback);
      this.delayFeedback.connect(this.delayNode);
      delayFilter.connect(this.musicGain);

      // Soft white noise buffer for firework bursts
      const sampleRate = this.ctx.sampleRate;
      const length = sampleRate * 1.6;
      this.noiseBuffer = this.ctx.createBuffer(1, length, sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      return true;
    }

    setVolume(val) {
      this.volume = Math.min(Math.max(Number(val) || 0.1, 0.05), 1.0);
      if (this.ctx && this.masterGain && this.isPlaying) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(this.volume, now, 0.08);
      }
    }

    setFxEnabled(enabled) {
      this.fxEnabled = Boolean(enabled);
      if (this.ctx && this.fxGain) {
        const now = this.ctx.currentTime;
        this.fxGain.gain.setTargetAtTime(this.fxEnabled ? 0.34 : 0.0001, now, 0.06);
      }
    }

    async toggle() {
      if (this.isPlaying) {
        this.stop();
        return false;
      }
      return this.start();
    }

    async start() {
      if (!this.initContext()) return false;
      if (this.ctx.state === 'suspended') {
        try {
          await this.ctx.resume();
        } catch (err) {
          return false;
        }
      }

      this.isPlaying = true;
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now);
      this.masterGain.gain.exponentialRampToValueAtTime(this.volume, now + 0.9);

      this.playChordPad(this.chords[this.chordIndex]);
      this.startSequencer();
      return true;
    }

    stop() {
      this.isPlaying = false;
      if (this.stepTimer) {
        clearInterval(this.stepTimer);
        this.stepTimer = null;
      }
      if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now);
        this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
      }
    }

    startSequencer() {
      if (this.stepTimer) clearInterval(this.stepTimer);

      const stepMs = 365;
      this.stepTimer = setInterval(() => {
        if (!this.isPlaying || !this.ctx || this.ctx.state !== 'running') return;

        if (this.arpStep > 0 && this.arpStep % 16 === 0) {
          this.chordIndex = (this.chordIndex + 1) % this.chords.length;
          this.playChordPad(this.chords[this.chordIndex]);
        }

        const pattern = [0, -1, 2, 1, 4, -1, 3, 5, 2, -1, 4, 3, 1, -1, 5, -1];
        const noteIdx = pattern[this.arpStep % pattern.length];
        if (noteIdx >= 0) {
          const activeChord = this.chords[this.chordIndex];
          const freq = activeChord.arp[noteIdx % activeChord.arp.length];
          const octaveBoost = Math.random() < 0.18 ? 2 : 1;
          this.playCelestaNote(freq * octaveBoost, 0.095);
        }

        this.arpStep += 1;
      }, stepMs);
    }

    playChordPad(chord) {
      if (!this.ctx || !this.isPlaying) return;
      const now = this.ctx.currentTime;
      const duration = 6.2;

      const bassOsc = this.ctx.createOscillator();
      const bassGain = this.ctx.createGain();
      const bassFilter = this.ctx.createBiquadFilter();
      bassOsc.type = 'triangle';
      bassOsc.frequency.setValueAtTime(chord.bass, now);
      bassFilter.type = 'lowpass';
      bassFilter.frequency.setValueAtTime(220, now);

      bassGain.gain.setValueAtTime(0.0001, now);
      bassGain.gain.linearRampToValueAtTime(0.16, now + 1.4);
      bassGain.gain.linearRampToValueAtTime(0.12, now + duration - 1.6);
      bassGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      bassOsc.connect(bassFilter);
      bassFilter.connect(bassGain);
      bassGain.connect(this.musicGain);
      bassOsc.start(now);
      bassOsc.stop(now + duration + 0.1);

      const padFilter = this.ctx.createBiquadFilter();
      padFilter.type = 'lowpass';
      padFilter.frequency.setValueAtTime(520, now);
      padFilter.frequency.exponentialRampToValueAtTime(1450, now + duration * 0.55);
      padFilter.frequency.exponentialRampToValueAtTime(620, now + duration);

      const padGroupGain = this.ctx.createGain();
      padGroupGain.gain.setValueAtTime(0.0001, now);
      padGroupGain.gain.linearRampToValueAtTime(0.11, now + 1.8);
      padGroupGain.gain.linearRampToValueAtTime(0.08, now + duration - 1.5);
      padGroupGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      padFilter.connect(padGroupGain);
      padGroupGain.connect(this.musicGain);
      padGroupGain.connect(this.delayNode);

      chord.pad.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        osc.type = idx % 2 === 0 ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        osc.detune.setValueAtTime((idx - 2) * 5.5, now);
        osc.connect(padFilter);
        osc.start(now);
        osc.stop(now + duration + 0.1);
      });
    }

    playCelestaNote(freq, volume) {
      if (!this.ctx || !this.isPlaying) return;
      const now = this.ctx.currentTime;

      const osc = this.ctx.createOscillator();
      const overtone = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(freq * 2, now);

      const overtoneGain = this.ctx.createGain();
      overtoneGain.gain.setValueAtTime(0.18, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.85);

      osc.connect(gain);
      overtone.connect(overtoneGain);
      overtoneGain.connect(gain);

      gain.connect(this.musicGain);
      gain.connect(this.delayNode);

      osc.start(now);
      overtone.start(now);
      osc.stop(now + 1.9);
      overtone.stop(now + 1.9);
    }

    playFireworkBoom(intensity) {
      if (!this.isPlaying || !this.fxEnabled || !this.ctx || this.ctx.state !== 'running' || !this.noiseBuffer) return;

      const now = this.ctx.currentTime;
      const power = Math.min(Math.max(intensity || 0.7, 0.3), 1.2);

      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(420 + Math.random() * 260, now);
      filter.frequency.exponentialRampToValueAtTime(75, now + 0.65);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.22 * power, now + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.75);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.fxGain);

      noise.start(now);
      noise.stop(now + 0.8);

      const sparkle = this.ctx.createBufferSource();
      sparkle.buffer = this.noiseBuffer;

      const hp = this.ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.setValueAtTime(3200 + Math.random() * 1800, now);
      hp.Q.value = 1.6;

      const sGain = this.ctx.createGain();
      sGain.gain.setValueAtTime(0.0001, now + 0.06);
      sGain.gain.linearRampToValueAtTime(0.045 * power, now + 0.14);
      sGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);

      sparkle.connect(hp);
      hp.connect(sGain);
      sGain.connect(this.fxGain);

      sparkle.start(now + 0.05);
      sparkle.stop(now + 0.72);
    }

    playCelebrationChime() {
      if (!this.isPlaying || !this.fxEnabled || !this.ctx || this.ctx.state !== 'running') return;
      const notes = [587.33, 739.99, 880.0, 1174.66];
      notes.forEach((n, i) => {
        setTimeout(() => {
          this.playCelestaNote(n, 0.14);
        }, i * 105);
      });
    }

    playLanternChime() {
      if (!this.isPlaying || !this.fxEnabled || !this.ctx || this.ctx.state !== 'running') return;
      [440.0, 554.37, 659.25].forEach((n, i) => {
        setTimeout(() => this.playCelestaNote(n, 0.11), i * 95);
      });
    }
  }

  global.CinematicAudioEngine = CinematicAudioEngine;
})(window);
