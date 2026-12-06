'use strict';

/**
 * Procedural Web Audio API Ambient Soundscape & SFX Engine (Web Edition)
 */
class AmbientAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.duckGain = null;
    this.ambientBus = null;
    this.compressor = null;
    this.analyser = null;
    this.freqData = null;

    this.masterVolume = 0.75;
    this.muted = false;
    this.ducked = false;
    this.sfxEnabled = true;
    this.binauralMode = 'gamma';

    this.channels = {};
    this.levels = {
      rain: 0,
      thunder: 0,
      focus: 0,
      ambient: 0,
      fireplace: 0,
      brown: 0,
      forest: 0,
      ocean: 0
    };

    this.buffers = {};
    this.timers = {};
    this.onThunderCallback = null;
  }

  setOnThunder(cb) {
    this.onThunderCallback = cb;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();

      this.ambientBus = this.ctx.createGain();
      this.ambientBus.gain.value = 1.0;

      this.duckGain = this.ctx.createGain();
      this.duckGain.gain.value = this.ducked ? 0.3 : 1.0;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.masterVolume;

      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -14;
      this.compressor.knee.value = 18;
      this.compressor.ratio.value = 4;

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 128;
      this.analyser.smoothingTimeConstant = 0.82;
      this.freqData = new Uint8Array(this.analyser.frequencyBinCount);

      this.ambientBus.connect(this.duckGain);
      this.duckGain.connect(this.masterGain);
      this.masterGain.connect(this.compressor);
      this.compressor.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);

      this._createNoiseBuffers();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  _createNoiseBuffers() {
    const sr = this.ctx.sampleRate;
    const len = sr * 6;

    const pink = this.ctx.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) {
      const out = pink.getChannelData(ch);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + w * 0.0555179;
        b1 = 0.99332 * b1 + w * 0.0750759;
        b2 = 0.96900 * b2 + w * 0.1538520;
        b3 = 0.86650 * b3 + w * 0.3104856;
        b4 = 0.55000 * b4 + w * 0.5329522;
        b5 = -0.7616 * b5 - w * 0.0168980;
        out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.055;
        b6 = w * 0.115926;
      }
      const fade = Math.floor(sr * 0.15);
      for (let i = 0; i < fade; i++) {
        const t = i / fade;
        out[i] = out[i] * t + out[len - fade + i] * (1 - t);
      }
    }
    this.buffers.pink = pink;

    const brown = this.ctx.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) {
      const out = brown.getChannelData(ch);
      let last = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        last = (last + 0.022 * w) / 1.022;
        out[i] = last * 3.1;
      }
      const fade = Math.floor(sr * 0.2);
      for (let i = 0; i < fade; i++) {
        const t = i / fade;
        out[i] = out[i] * t + out[len - fade + i] * (1 - t);
      }
    }
    this.buffers.brown = brown;

    const white = this.ctx.createBuffer(1, sr * 2, sr);
    const wOut = white.getChannelData(0);
    for (let i = 0; i < wOut.length; i++) wOut[i] = Math.random() * 2 - 1;
    this.buffers.white = white;
  }

  _ramp(param, target, duration = 0.35) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    try {
      param.cancelScheduledValues(now);
      param.setValueAtTime(param.value, now);
      param.linearRampToValueAtTime(target, now + duration);
    } catch (_) {
      param.value = target;
    }
  }

  setMasterVolume(val) {
    this.masterVolume = Math.max(0, Math.min(1, Number(val) || 0));
    if (this.masterGain && !this.muted) this._ramp(this.masterGain.gain, this.masterVolume, 0.15);
  }

  setMuted(flag) {
    this.muted = Boolean(flag);
    if (this.masterGain) this._ramp(this.masterGain.gain, this.muted ? 0 : this.masterVolume, 0.25);
  }

  setDucked(flag) {
    this.ducked = Boolean(flag);
    if (this.duckGain) this._ramp(this.duckGain.gain, this.ducked ? 0.28 : 1.0, 0.55);
  }

  setSfxEnabled(flag) {
    this.sfxEnabled = Boolean(flag);
  }

  setBinauralMode(mode) {
    if (!['gamma', 'beta', 'alpha'].includes(mode)) return;
    this.binauralMode = mode;
    const ch = this.channels.focus;
    if (ch && ch.oscL && ch.oscR && this.ctx) {
      const f = this._getBinauralFreqs(mode);
      const now = this.ctx.currentTime;
      ch.oscL.frequency.setTargetAtTime(f.left, now, 0.35);
      ch.oscR.frequency.setTargetAtTime(f.right, now, 0.35);
      if (ch.oscSub) ch.oscSub.frequency.setTargetAtTime(f.sub, now, 0.35);
    }
  }

  _getBinauralFreqs(mode) {
    if (mode === 'beta') return { left: 193, right: 207, sub: 100 };
    if (mode === 'alpha') return { left: 175, right: 185, sub: 90 };
    return { left: 180, right: 220, sub: 100 };
  }

  setChannelVolume(id, vol) {
    const v = Math.max(0, Math.min(1, Number(vol) || 0));
    this.levels[id] = v;
    if (v <= 0.001) {
      this._stopChannel(id);
      return;
    }
    this.ensureContext();
    if (!this.channels[id]) this._startChannel(id);
    const ch = this.channels[id];
    if (ch && ch.gain) this._ramp(ch.gain.gain, this._scaledGain(id, v), 0.35);
  }

  _scaledGain(id, v) {
    const curve = v * v * 0.7 + v * 0.3;
    const weights = {
      rain: 0.72, thunder: 0.68, focus: 0.24, ambient: 0.30,
      fireplace: 0.78, brown: 0.55, forest: 0.65, ocean: 0.68
    };
    return curve * (weights[id] || 0.5);
  }

  applyPreset(levelsMap) {
    for (const k of Object.keys(this.levels)) this.setChannelVolume(k, levelsMap[k] || 0);
  }

  stopAllAmbient() {
    for (const k of Object.keys(this.levels)) this.setChannelVolume(k, 0);
  }

  hasActiveAmbient() {
    return Object.values(this.levels).some((v) => v > 0.001);
  }

  getVisualizerData() {
    if (!this.analyser || !this.freqData || this.muted || !this.hasActiveAmbient()) return null;
    this.analyser.getByteFrequencyData(this.freqData);
    return this.freqData;
  }

  _startChannel(id) {
    const builders = {
      rain: () => this._buildRain(),
      thunder: () => this._buildThunder(),
      focus: () => this._buildFocus(),
      ambient: () => this._buildAmbientPad(),
      fireplace: () => this._buildFireplace(),
      brown: () => this._buildBrownNoise(),
      forest: () => this._buildForest(),
      ocean: () => this._buildOcean()
    };
    if (builders[id]) builders[id]();
  }

  _stopChannel(id) {
    if (this.timers[id]) {
      clearTimeout(this.timers[id]);
      clearInterval(this.timers[id]);
      delete this.timers[id];
    }
    const ch = this.channels[id];
    if (!ch) return;
    delete this.channels[id];
    if (this.ctx && ch.gain) {
      this._ramp(ch.gain.gain, 0, 0.38);
      setTimeout(() => {
        for (const node of ch.nodes || []) {
          try { if (typeof node.stop === 'function') node.stop(); } catch (_) {}
          try { node.disconnect(); } catch (_) {}
        }
      }, 430);
    }
  }

  _createPanner(val) {
    if (typeof this.ctx.createStereoPanner === 'function') {
      const p = this.ctx.createStereoPanner();
      p.pan.value = val;
      return p;
    }
    const g = this.ctx.createGain();
    g.gain.value = 1;
    return g;
  }

  _buildRain() {
    const ctx = this.ctx;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.connect(this.ambientBus);

    const src = ctx.createBufferSource();
    src.buffer = this.buffers.pink;
    src.loop = true;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 820;
    lp.Q.value = 0.55;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 2350;
    bp.Q.value = 0.65;

    const bpGain = ctx.createGain();
    bpGain.gain.value = 0.42;

    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.09;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 210;
    lfo.connect(lfoGain);
    lfoGain.connect(lp.frequency);

    src.connect(lp); lp.connect(gain);
    src.connect(bp); bp.connect(bpGain); bpGain.connect(gain);
    src.start(); lfo.start();

    this.channels.rain = { gain, nodes: [src, lp, bp, bpGain, lfo, lfoGain, gain] };

    const scheduleDrop = () => {
      if (!this.channels.rain || this.levels.rain <= 0.001) return;
      this._spawnRaindrop(gain);
      this.timers.rain = setTimeout(scheduleDrop, 110 + Math.random() * 290);
    };
    scheduleDrop();
  }

  _spawnRaindrop(destGain) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.buffers.white;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1200 + Math.random() * 2600;
    bp.Q.value = 5 + Math.random() * 6;
    const pan = this._createPanner((Math.random() * 2 - 1) * 0.85);
    const env = ctx.createGain();
    const peak = 0.035 + Math.random() * 0.05;
    const dur = 0.018 + Math.random() * 0.032;
    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(peak, now + 0.004);
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(bp); bp.connect(pan); pan.connect(env); env.connect(destGain);
    src.start(now, Math.random() * 1.4, dur + 0.01);
  }

  _buildThunder() {
    const ctx = this.ctx;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.connect(this.ambientBus);
    const src = ctx.createBufferSource();
    src.buffer = this.buffers.brown;
    src.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 260;
    const bedGain = ctx.createGain();
    bedGain.gain.value = 0.35;
    src.connect(lp); lp.connect(bedGain); bedGain.connect(gain);
    src.start();
    this.channels.thunder = { gain, nodes: [src, lp, bedGain, gain] };

    const scheduleRumble = (first = false) => {
      if (!this.channels.thunder || this.levels.thunder <= 0.001) return;
      if (first) {
        this.timers.thunder = setTimeout(() => {
          if (!this.channels.thunder || this.levels.thunder <= 0.001) return;
          this._triggerThunderRumble(gain);
          scheduleRumble(false);
        }, 2000);
        return;
      }
      this._triggerThunderRumble(gain);
      this.timers.thunder = setTimeout(() => scheduleRumble(false), 10000 + Math.random() * 14000);
    };
    scheduleRumble(true);
  }

  _triggerThunderRumble(destGain) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const dur = 4.2 + Math.random() * 2.8;
    const src = ctx.createBufferSource();
    src.buffer = this.buffers.brown;
    src.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(175 + Math.random() * 60, now);
    lp.frequency.exponentialRampToValueAtTime(52, now + dur);
    const pan = this._createPanner((Math.random() * 2 - 1) * 0.7);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(0.95, now + 0.35);
    env.gain.linearRampToValueAtTime(0.55, now + 1.15);
    env.gain.linearRampToValueAtTime(0.82, now + 1.85);
    env.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(lp); lp.connect(pan); pan.connect(env); env.connect(destGain);
    src.start(now, Math.random() * 2);
    src.stop(now + dur + 0.1);
    if (typeof this.onThunderCallback === 'function' && !this.muted) this.onThunderCallback();
  }

  _buildFocus() {
    const ctx = this.ctx;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.connect(this.ambientBus);
    const freqs = this._getBinauralFreqs(this.binauralMode);

    const oscL = ctx.createOscillator(); oscL.type = 'sine'; oscL.frequency.value = freqs.left;
    const oscR = ctx.createOscillator(); oscR.type = 'sine'; oscR.frequency.value = freqs.right;
    const panL = this._createPanner(-0.88);
    const panR = this._createPanner(0.88);

    const oscSub = ctx.createOscillator(); oscSub.type = 'triangle'; oscSub.frequency.value = freqs.sub;
    const subFilter = ctx.createBiquadFilter(); subFilter.type = 'lowpass'; subFilter.frequency.value = 260;
    const subGain = ctx.createGain(); subGain.gain.value = 0.32;

    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.12;
    const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.08;
    const modGain = ctx.createGain(); modGain.gain.value = 0.92;
    lfo.connect(lfoGain); lfoGain.connect(modGain.gain);

    oscL.connect(panL); panL.connect(modGain);
    oscR.connect(panR); panR.connect(modGain);
    oscSub.connect(subFilter); subFilter.connect(subGain); subGain.connect(modGain);
    modGain.connect(gain);

    oscL.start(); oscR.start(); oscSub.start(); lfo.start();
    this.channels.focus = {
      gain, oscL, oscR, oscSub,
      nodes: [oscL, oscR, panL, panR, oscSub, subFilter, subGain, lfo, lfoGain, modGain, gain]
    };
  }

  _buildAmbientPad() {
    const ctx = this.ctx;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.connect(this.ambientBus);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 540; lp.Q.value = 0.8;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07;
    const lfoGain = ctx.createGain(); lfoGain.gain.value = 220;
    lfo.connect(lfoGain); lfoGain.connect(lp.frequency);
    lp.connect(gain); lfo.start();

    const chords = [
      [130.81, 196.00, 246.94, 293.66],
      [110.00, 164.81, 246.94, 261.63],
      [174.61, 220.00, 261.63, 329.63],
      [146.83, 196.00, 246.94, 329.63]
    ];
    const voices = [];
    const nodes = [lp, lfo, lfoGain, gain];

    for (let i = 0; i < 4; i++) {
      const oscA = ctx.createOscillator(); oscA.type = 'sine'; oscA.frequency.value = chords[0][i];
      const oscB = ctx.createOscillator(); oscB.type = 'triangle'; oscB.frequency.value = chords[0][i] * 1.003;
      const vGain = ctx.createGain(); vGain.gain.value = i === 0 ? 0.28 : 0.16;
      const pan = this._createPanner((i - 1.5) * 0.42);
      oscA.connect(vGain); oscB.connect(vGain); vGain.connect(pan); pan.connect(lp);
      oscA.start(); oscB.start();
      voices.push({ oscA, oscB });
      nodes.push(oscA, oscB, vGain, pan);
    }

    this.channels.ambient = { gain, nodes };
    let idx = 0;
    this.timers.ambient = setInterval(() => {
      if (!this.channels.ambient || !this.ctx) return;
      idx = (idx + 1) % chords.length;
      const now = this.ctx.currentTime;
      voices.forEach((v, i) => {
        v.oscA.frequency.setTargetAtTime(chords[idx][i], now, 1.8);
        v.oscB.frequency.setTargetAtTime(chords[idx][i] * 1.003, now, 1.8);
      });
    }, 9500);
  }

  _buildFireplace() {
    const ctx = this.ctx;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.connect(this.ambientBus);
    const src = ctx.createBufferSource(); src.buffer = this.buffers.brown; src.loop = true;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 240;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 115; bp.Q.value = 0.7;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.45;
    const lfoGain = ctx.createGain(); lfoGain.gain.value = 42;
    lfo.connect(lfoGain); lfoGain.connect(lp.frequency);
    const bedGain = ctx.createGain(); bedGain.gain.value = 0.82;
    src.connect(lp); lp.connect(bp); bp.connect(bedGain); bedGain.connect(gain);
    src.start(); lfo.start();
    this.channels.fireplace = { gain, nodes: [src, lp, bp, lfo, lfoGain, bedGain, gain] };

    const scheduleCrackle = () => {
      if (!this.channels.fireplace || this.levels.fireplace <= 0.001) return;
      this._spawnCrackle(gain);
      this.timers.fireplace = setTimeout(scheduleCrackle, 65 + Math.random() * 340);
    };
    scheduleCrackle();
  }

  _spawnCrackle(destGain) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource(); src.buffer = this.buffers.white;
    const hp = ctx.createBiquadFilter(); hp.type = 'bandpass';
    hp.frequency.value = 1800 + Math.random() * 3800; hp.Q.value = 2.5 + Math.random() * 4;
    const pan = this._createPanner((Math.random() * 2 - 1) * 0.75);
    const isPop = Math.random() < 0.25;
    const dur = isPop ? 0.009 + Math.random() * 0.012 : 0.004 + Math.random() * 0.008;
    const peak = isPop ? 0.16 + Math.random() * 0.14 : 0.04 + Math.random() * 0.07;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(peak, now + 0.0015);
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(hp); hp.connect(pan); pan.connect(env); env.connect(destGain);
    src.start(now, Math.random() * 1.5, dur + 0.01);
  }

  _buildBrownNoise() {
    const ctx = this.ctx;
    const gain = ctx.createGain(); gain.gain.value = 0; gain.connect(this.ambientBus);
    const src = ctx.createBufferSource(); src.buffer = this.buffers.brown; src.loop = true;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 410; lp.Q.value = 0.5;
    src.connect(lp); lp.connect(gain); src.start();
    this.channels.brown = { gain, nodes: [src, lp, gain] };
  }

  _buildForest() {
    const ctx = this.ctx;
    const gain = ctx.createGain(); gain.gain.value = 0; gain.connect(this.ambientBus);
    const src = ctx.createBufferSource(); src.buffer = this.buffers.pink; src.loop = true;
    const bp1 = ctx.createBiquadFilter(); bp1.type = 'bandpass'; bp1.frequency.value = 520; bp1.Q.value = 1.4;
    const bp2 = ctx.createBiquadFilter(); bp2.type = 'bandpass'; bp2.frequency.value = 980; bp2.Q.value = 1.8;
    const lfo1 = ctx.createOscillator(); lfo1.frequency.value = 0.095;
    const lfo1Gain = ctx.createGain(); lfo1Gain.gain.value = 240;
    lfo1.connect(lfo1Gain); lfo1Gain.connect(bp1.frequency);
    const lfo2 = ctx.createOscillator(); lfo2.frequency.value = 0.062;
    const lfo2Gain = ctx.createGain(); lfo2Gain.gain.value = 340;
    lfo2.connect(lfo2Gain); lfo2Gain.connect(bp2.frequency);
    const pan1 = this._createPanner(-0.45);
    const pan2 = this._createPanner(0.45);
    const g2 = ctx.createGain(); g2.gain.value = 0.45;
    src.connect(bp1); bp1.connect(pan1); pan1.connect(gain);
    src.connect(bp2); bp2.connect(g2); g2.connect(pan2); pan2.connect(gain);
    src.start(); lfo1.start(); lfo2.start();
    this.channels.forest = { gain, nodes: [src, bp1, bp2, lfo1, lfo1Gain, lfo2, lfo2Gain, pan1, pan2, g2, gain] };
  }

  _buildOcean() {
    const ctx = this.ctx;
    const gain = ctx.createGain(); gain.gain.value = 0; gain.connect(this.ambientBus);
    const src = ctx.createBufferSource(); src.buffer = this.buffers.pink; src.loop = true;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 580; lp.Q.value = 0.7;
    const swellGain = ctx.createGain(); swellGain.gain.value = 0.58;
    const waveLfo = ctx.createOscillator(); waveLfo.frequency.value = 0.105;
    const freqMod = ctx.createGain(); freqMod.gain.value = 390;
    waveLfo.connect(freqMod); freqMod.connect(lp.frequency);
    const ampMod = ctx.createGain(); ampMod.gain.value = 0.34;
    waveLfo.connect(ampMod); ampMod.connect(swellGain.gain);
    src.connect(lp); lp.connect(swellGain); swellGain.connect(gain);
    src.start(); waveLfo.start();
    this.channels.ocean = { gain, nodes: [src, lp, swellGain, waveLfo, freqMod, ampMod, gain] };
  }

  playSfx(type) {
    if (!this.sfxEnabled) return;
    this.ensureContext();
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;

    const tone = (freq, off, dur, peak = 0.085, wave = 'sine') => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, now + off);
      g.gain.setValueAtTime(0.0001, now + off);
      g.gain.exponentialRampToValueAtTime(peak, now + off + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + off + dur);
      osc.connect(g); g.connect(ctx.destination);
      osc.start(now + off); osc.stop(now + off + dur + 0.02);
    };

    if (type === 'start') {
      tone(523.25, 0, 0.24, 0.07); tone(659.25, 0.07, 0.34, 0.075); tone(783.99, 0.14, 0.45, 0.055, 'triangle');
    } else if (type === 'pause') {
      tone(587.33, 0, 0.2, 0.06); tone(440.0, 0.08, 0.28, 0.05);
    } else if (type === 'complete' || type === 'pomodoro-done') {
      tone(523.25, 0, 0.35, 0.08); tone(659.25, 0.09, 0.4, 0.08);
      tone(783.99, 0.18, 0.5, 0.08); tone(1046.5, 0.28, 0.78, 0.08, 'triangle');
    } else if (type === 'break-done') {
      tone(659.25, 0, 0.28, 0.08); tone(783.99, 0.12, 0.35, 0.08); tone(1046.5, 0.24, 0.5, 0.075);
    } else if (type === 'export') {
      tone(659.25, 0, 0.22, 0.07); tone(880.0, 0.08, 0.42, 0.075);
    } else if (type === 'milestone') {
      tone(783.99, 0, 0.3, 0.06); tone(987.77, 0.1, 0.45, 0.06); tone(1174.66, 0.2, 0.6, 0.05, 'triangle');
    } else if (type === 'wither') {
      tone(392.0, 0, 0.28, 0.07, 'triangle'); tone(311.13, 0.14, 0.4, 0.065, 'triangle');
    }
  }
}

window.AmbientAudioEngine = AmbientAudioEngine;
