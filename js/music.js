/**
 * Soft Instrumental Wedding Music Synthesizer (Web Audio API)
 * Generates a serene, warm harp/santoor & ambient string pad melody.
 * Starts strictly on user interaction.
 */
(function () {
  'use strict';

  class WeddingAudioEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.reverbSend = null;
      this.playing = false;
      this.stepTimer = null;
      this.padTimer = null;
      this.stepIndex = 0;
      this.chordIndex = 0;

      // Romantic D Major 9 / Raag Yaman-inspired soothing scale (Hz)
      this.melodyNotes = [
        293.66, 329.63, 369.99, 440.0, 493.88, 554.37,
        587.33, 659.25, 739.99, 880.0
      ];

      // Gentle repeating arpeggio pattern (indices into melodyNotes)
      this.pattern = [
        0, 2, 4, 6, 4, 2,
        1, 3, 5, 7, 5, 3,
        0, 3, 6, 8, 6, 3,
        2, 4, 7, 9, 7, 4
      ];

      // Warm sustained chord voicings (Dmaj9 -> Bm7 -> Gmaj7 -> A6)
      this.chords = [
        [146.83, 220.0, 277.18, 369.99],
        [123.47, 185.0, 246.94, 329.63],
        [98.0, 196.0, 246.94, 369.99],
        [110.0, 220.0, 277.18, 329.63]
      ];
    }

    initContext() {
      if (this.ctx) return;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      // Gentle stereo shimmer reverb network
      this.reverbSend = this.ctx.createGain();
      this.reverbSend.gain.value = 0.45;

      const delayL = this.ctx.createDelay(1.0);
      const delayR = this.ctx.createDelay(1.0);
      delayL.delayTime.value = 0.34;
      delayR.delayTime.value = 0.47;

      const feedbackL = this.ctx.createGain();
      const feedbackR = this.ctx.createGain();
      feedbackL.gain.value = 0.36;
      feedbackR.gain.value = 0.34;

      const filterL = this.ctx.createBiquadFilter();
      const filterR = this.ctx.createBiquadFilter();
      filterL.type = 'lowpass';
      filterR.type = 'lowpass';
      filterL.frequency.value = 1800;
      filterR.frequency.value = 1650;

      this.reverbSend.connect(delayL);
      this.reverbSend.connect(delayR);

      delayL.connect(filterL);
      filterL.connect(feedbackL);
      feedbackL.connect(delayR);

      delayR.connect(filterR);
      filterR.connect(feedbackR);
      feedbackR.connect(delayL);

      filterL.connect(this.masterGain);
      filterR.connect(this.masterGain);
    }

    playPluck(freq, duration = 2.6, volume = 0.085) {
      if (!this.ctx || !this.playing) return;
      const now = this.ctx.currentTime;

      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, now);

      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(freq * 2, now);

      const osc2Gain = this.ctx.createGain();
      osc2Gain.gain.setValueAtTime(0.18, now);
      osc2Gain.gain.exponentialRampToValueAtTime(0.01, now + 0.6);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2400, now);
      filter.frequency.exponentialRampToValueAtTime(650, now + duration);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.028);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc1.connect(filter);
      osc2.connect(osc2Gain);
      osc2Gain.connect(filter);
      filter.connect(gain);

      gain.connect(this.masterGain);
      gain.connect(this.reverbSend);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + duration + 0.05);
      osc2.stop(now + duration + 0.05);
    }

    playPadChord(freqs, duration = 5.6) {
      if (!this.ctx || !this.playing) return;
      const now = this.ctx.currentTime;

      freqs.forEach((f, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(f + (idx % 2 === 0 ? 0.25 : -0.25), now);

        filter.type = 'lowpass';
        filter.frequency.value = 950;

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.022, now + 1.6);
        gain.gain.linearRampToValueAtTime(0.016, now + duration - 1.5);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);
        gain.connect(this.reverbSend);

        osc.start(now);
        osc.stop(now + duration + 0.1);
      });
    }

    startLoops() {
      this.stopLoops();

      const tickMelody = () => {
        if (!this.playing) return;
        const noteIdx = this.pattern[this.stepIndex % this.pattern.length];
        const freq = this.melodyNotes[noteIdx];
        const vel = this.stepIndex % 6 === 0 ? 0.095 : 0.068;
        this.playPluck(freq, 2.8, vel);
        this.stepIndex += 1;
      };

      const tickPad = () => {
        if (!this.playing) return;
        const chord = this.chords[this.chordIndex % this.chords.length];
        this.playPadChord(chord, 5.4);
        this.chordIndex += 1;
      };

      tickPad();
      tickMelody();
      this.stepTimer = window.setInterval(tickMelody, 680);
      this.padTimer = window.setInterval(tickPad, 5200);
    }

    stopLoops() {
      if (this.stepTimer) {
        clearInterval(this.stepTimer);
        this.stepTimer = null;
      }
      if (this.padTimer) {
        clearInterval(this.padTimer);
        this.padTimer = null;
      }
    }

    async play() {
      this.initContext();
      if (!this.ctx) return false;
      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }
      if (this.playing) return true;
      this.playing = true;
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.linearRampToValueAtTime(0.85, now + 0.9);
      this.startLoops();
      return true;
    }

    pause() {
      if (!this.ctx || !this.playing) return;
      this.playing = false;
      this.stopLoops();
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.55);
    }

    async toggle() {
      if (this.playing) {
        this.pause();
        return false;
      }
      await this.play();
      return true;
    }

    isPlaying() {
      return this.playing;
    }
  }

  window.WeddingAudio = new WeddingAudioEngine();
})();
