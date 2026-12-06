'use strict';

/**
 * 60 FPS Special Effects & Live Audio Visualizer Canvas Engine (Web Edition)
 * Includes Aurora, Cinematic Rain, Interactive Fireflies, Cosmos + Shooting Stars,
 * Falling Sakura Petals, Audio Visualizer Ring, and Celebrations.
 */
class SpecialEffectsEngine {
  constructor(bgCanvas, vizCanvas) {
    this.bgCanvas = bgCanvas;
    this.bgCtx = bgCanvas.getContext('2d');
    this.vizCanvas = vizCanvas;
    this.vizCtx = vizCanvas ? vizCanvas.getContext('2d') : null;

    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.fxMode = 'aurora'; // 'aurora' | 'rain' | 'fireflies' | 'cosmos' | 'sakura' | 'off'
    this.rainOverlay = false;
    this.intensity = 'medium';
    this.celebrationsEnabled = true;
    this.timerState = 'idle'; // 'idle' | 'running' | 'paused' | 'break'
    this.customRgb = [99, 102, 241];
    this.secondaryRgb = [6, 182, 212];
    this.tertiaryRgb = [168, 85, 247];

    this.mouse = { x: -9999, y: -9999, active: false };
    this.time = 0;
    this.lastTs = performance.now();

    this.raindrops = [];
    this.splashes = [];
    this.fireflies = [];
    this.stars = [];
    this.shootingStars = [];
    this.petals = [];
    this.burstParticles = [];
    this.shockwaves = [];
    this.lightningAlpha = 0;

    this.getAudioData = null;

    this._bindEvents();
    this.resize();
    this._seedEntities();
    this.start();
  }

  setAudioProvider(fn) {
    this.getAudioData = fn;
  }

  static hexToRgb(hex) {
    const clean = String(hex || '#6366f1').replace('#', '');
    const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
    const num = parseInt(full, 16);
    if (Number.isNaN(num)) return [99, 102, 241];
    return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }

  setConfig({ fxMode, rainOverlay, intensity, celebrationsEnabled, accentHex, secondaryHex, tertiaryHex, timerState }) {
    const needReseed = intensity !== undefined && intensity !== this.intensity;
    if (fxMode !== undefined) this.fxMode = fxMode;
    if (rainOverlay !== undefined) this.rainOverlay = Boolean(rainOverlay);
    if (intensity !== undefined) this.intensity = intensity;
    if (celebrationsEnabled !== undefined) this.celebrationsEnabled = Boolean(celebrationsEnabled);
    if (accentHex) this.customRgb = SpecialEffectsEngine.hexToRgb(accentHex);
    if (secondaryHex) this.secondaryRgb = SpecialEffectsEngine.hexToRgb(secondaryHex);
    if (tertiaryHex) this.tertiaryRgb = SpecialEffectsEngine.hexToRgb(tertiaryHex);
    if (timerState !== undefined) this.timerState = timerState;
    if (needReseed) this._seedEntities();
  }

  _intensityScale() {
    if (this.intensity === 'low') return 0.55;
    if (this.intensity === 'high') return 1.45;
    return 1.0;
  }

  _bindEvents() {
    window.addEventListener('resize', () => this.resize());
    window.addEventListener('mousemove', (e) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
      this.mouse.active = true;
    });
    window.addEventListener('mouseleave', () => { this.mouse.active = false; });
  }

  resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.bgCanvas.width = Math.floor(this.width * this.dpr);
    this.bgCanvas.height = Math.floor(this.height * this.dpr);
    this.bgCanvas.style.width = `${this.width}px`;
    this.bgCanvas.style.height = `${this.height}px`;
    this.bgCtx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    if (this.vizCanvas) {
      const size = 360;
      this.vizCanvas.width = Math.floor(size * this.dpr);
      this.vizCanvas.height = Math.floor(size * this.dpr);
      this.vizCanvas.style.width = `${size}px`;
      this.vizCanvas.style.height = `${size}px`;
      this.vizCtx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    this._seedEntities();
  }

  _seedEntities() {
    const scale = this._intensityScale();

    this.raindrops = Array.from({ length: Math.round(105 * scale) }, () => this._makeRaindrop(true));

    this.fireflies = Array.from({ length: Math.round(50 * scale) }, () => ({
      x: Math.random() * this.width,
      y: Math.random() * this.height,
      r: 1.6 + Math.random() * 3.6,
      vx: (Math.random() - 0.5) * 22,
      vy: -8 - Math.random() * 18,
      phase: Math.random() * Math.PI * 2,
      speed: 0.7 + Math.random() * 1.4,
      colorIdx: Math.floor(Math.random() * 3)
    }));

    this.stars = Array.from({ length: Math.round(135 * scale) }, () => ({
      x: Math.random() * this.width,
      y: Math.random() * this.height,
      r: 0.5 + Math.random() * 1.7,
      baseAlpha: 0.25 + Math.random() * 0.65,
      twinkleSpeed: 0.8 + Math.random() * 2.4,
      phase: Math.random() * Math.PI * 2,
      drift: 1.5 + Math.random() * 4.5
    }));

    this.petals = Array.from({ length: Math.round(42 * scale) }, () => this._makePetal(true));
  }

  _makeRaindrop(randomY = false) {
    const depth = 0.4 + Math.random() * 0.9;
    return {
      x: Math.random() * (this.width + 200) - 100,
      y: randomY ? Math.random() * this.height : -30 - Math.random() * 140,
      len: (14 + Math.random() * 22) * depth,
      speed: (460 + Math.random() * 360) * depth,
      wind: 50 + Math.random() * 32,
      alpha: (0.12 + Math.random() * 0.26) * depth,
      width: 0.7 + depth * 0.65
    };
  }

  _makePetal(randomY = false) {
    return {
      x: Math.random() * this.width,
      y: randomY ? Math.random() * this.height : -20 - Math.random() * 80,
      size: 5 + Math.random() * 6,
      vx: -18 - Math.random() * 28,
      vy: 28 + Math.random() * 42,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 2.4,
      swayPhase: Math.random() * Math.PI * 2,
      alpha: 0.45 + Math.random() * 0.45
    };
  }

  triggerLightning() {
    if (this.fxMode === 'off' && !this.rainOverlay) return;
    this.lightningAlpha = 0.26 + Math.random() * 0.16;
  }

  triggerShockwave(x, y, colorRgb) {
    if (!this.celebrationsEnabled) return;
    const c = colorRgb || this.customRgb;
    this.shockwaves.push({
      x: x !== undefined ? x : this.width / 2,
      y: y !== undefined ? y : this.height / 2,
      r: 45,
      maxR: Math.min(this.width, this.height) * 0.48,
      alpha: 0.62,
      color: c
    });
  }

  triggerBurst(x, y, count = 65) {
    if (!this.celebrationsEnabled) return;
    const cx = x !== undefined ? x : this.width / 2;
    const cy = y !== undefined ? y : this.height / 2;
    const colors = [this.customRgb, this.secondaryRgb, this.tertiaryRgb, [255, 255, 255], [250, 204, 21]];

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const speed = 110 + Math.random() * 340;
      const c = colors[Math.floor(Math.random() * colors.length)];
      this.burstParticles.push({
        x: cx, y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 60,
        r: 2 + Math.random() * 3.6,
        alpha: 1,
        decay: 0.55 + Math.random() * 0.6,
        color: c,
        sparkle: Math.random() > 0.5
      });
    }
    this.triggerShockwave(cx, cy, this.secondaryRgb);
  }

  start() {
    const loop = (ts) => {
      const dt = Math.min(0.05, Math.max(0.001, (ts - this.lastTs) / 1000));
      this.lastTs = ts;
      this.time += dt;
      this._renderBackground(dt);
      this._renderVisualizer();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  _getPalette() {
    if (this.timerState === 'paused') {
      return [[245, 158, 11], this.customRgb, [251, 146, 60]];
    }
    if (this.timerState === 'break') {
      return [[16, 185, 129], [56, 189, 248], [45, 212, 191]];
    }
    return [this.customRgb, this.secondaryRgb, this.tertiaryRgb];
  }

  _renderBackground(dt) {
    const ctx = this.bgCtx;
    const w = this.width;
    const h = this.height;
    ctx.clearRect(0, 0, w, h);

    const pal = this._getPalette();
    const scale = this._intensityScale();

    if (this.fxMode === 'aurora') {
      this._drawAurora(ctx, w, h, pal, scale);
    } else if (this.fxMode === 'fireflies') {
      this._drawFireflies(ctx, w, h, pal, dt);
    } else if (this.fxMode === 'cosmos') {
      this._drawCosmos(ctx, w, h, pal, dt);
    } else if (this.fxMode === 'rain') {
      this._drawRain(ctx, w, h, dt);
    } else if (this.fxMode === 'sakura') {
      this._drawSakura(ctx, w, h, dt);
    }

    if (this.rainOverlay && this.fxMode !== 'rain' && this.fxMode !== 'off') {
      this._drawRain(ctx, w, h, dt);
    }

    if (this.lightningAlpha > 0.005) {
      ctx.fillStyle = `rgba(196, 225, 255, ${this.lightningAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
      this.lightningAlpha *= Math.pow(0.06, dt);
    }

    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.r += 420 * dt;
      sw.alpha -= 0.95 * dt;
      if (sw.alpha <= 0 || sw.r >= sw.maxR) {
        this.shockwaves.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${sw.color[0]}, ${sw.color[1]}, ${sw.color[2]}, ${sw.alpha.toFixed(3)})`;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.restore();
    }

    if (this.burstParticles.length) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = this.burstParticles.length - 1; i >= 0; i--) {
        const p = this.burstParticles[i];
        p.vx *= Math.pow(0.28, dt);
        p.vy = p.vy * Math.pow(0.45, dt) + 210 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.alpha -= p.decay * dt;
        if (p.alpha <= 0) {
          this.burstParticles.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color[0]}, ${p.color[1]}, ${p.color[2]}, ${p.alpha.toFixed(3)})`;
        ctx.fill();
      }
      ctx.restore();
    }
  }

  _drawAurora(ctx, w, h, pal, scale) {
    const speed = this.timerState === 'running' ? 0.42 : 0.2;
    const t = this.time * speed;
    const alphaMult = (this.timerState === 'running' ? 0.24 : 0.16) * scale;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    const orbs = [
      { x: w * (0.24 + 0.16 * Math.sin(t * 0.7)), y: h * (0.26 + 0.14 * Math.cos(t * 0.55)), r: Math.max(w, h) * 0.46, c: pal[0] },
      { x: w * (0.74 + 0.14 * Math.cos(t * 0.62)), y: h * (0.34 + 0.16 * Math.sin(t * 0.48)), r: Math.max(w, h) * 0.44, c: pal[1] },
      { x: w * (0.50 + 0.18 * Math.sin(t * 0.45 + 1.8)), y: h * (0.76 + 0.10 * Math.cos(t * 0.72)), r: Math.max(w, h) * 0.48, c: pal[2] }
    ];

    for (const o of orbs) {
      const grad = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r);
      grad.addColorStop(0, `rgba(${o.c[0]}, ${o.c[1]}, ${o.c[2]}, ${Math.min(0.4, alphaMult).toFixed(3)})`);
      grad.addColorStop(1, `rgba(${o.c[0]}, ${o.c[1]}, ${o.c[2]}, 0)`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }
    ctx.restore();
  }

  _drawFireflies(ctx, w, h, pal, dt) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const f of this.fireflies) {
      f.x += (f.vx + Math.sin(this.time * 0.7 + f.phase) * 16) * dt;
      f.y += f.vy * dt;
      if (this.mouse.active) {
        const dx = this.mouse.x - f.x;
        const dy = this.mouse.y - f.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 180 && dist > 18) {
          const pull = ((180 - dist) / 180) * 38 * dt;
          f.x += (dx / dist) * pull;
          f.y += (dy / dist) * pull;
        }
      }
      if (f.y < -25) { f.y = h + 20; f.x = Math.random() * w; }
      if (f.x < -25) f.x = w + 20;
      if (f.x > w + 25) f.x = -20;

      const glow = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(this.time * f.speed * 1.6 + f.phase));
      const c = pal[f.colorIdx % pal.length];
      const haloR = f.r * 5;
      const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, haloR);
      grad.addColorStop(0, `rgba(255, 255, 255, ${(0.85 * glow).toFixed(3)})`);
      grad.addColorStop(0.28, `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${(0.55 * glow).toFixed(3)})`);
      grad.addColorStop(1, `rgba(${c[0]}, ${c[1]}, ${c[2]}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(f.x, f.y, haloR, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  _drawCosmos(ctx, w, h, pal, dt) {
    ctx.save();
    for (const s of this.stars) {
      s.x -= s.drift * dt;
      if (s.x < -4) { s.x = w + 4; s.y = Math.random() * h; }
      const alpha = s.baseAlpha * (0.55 + 0.45 * Math.sin(this.time * s.twinkleSpeed + s.phase));
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(226, 232, 240, ${alpha.toFixed(3)})`;
      ctx.fill();
    }

    if (Math.random() < 0.35 * dt && this.shootingStars.length < 3) {
      this.shootingStars.push({
        x: w * (0.3 + Math.random() * 0.7), y: Math.random() * h * 0.42,
        vx: -540 - Math.random() * 340, vy: 180 + Math.random() * 140,
        life: 1.0, color: pal[1]
      });
    }

    ctx.globalCompositeOperation = 'lighter';
    for (let i = this.shootingStars.length - 1; i >= 0; i--) {
      const ss = this.shootingStars[i];
      ss.x += ss.vx * dt; ss.y += ss.vy * dt; ss.life -= 1.25 * dt;
      if (ss.life <= 0) { this.shootingStars.splice(i, 1); continue; }
      const tx = ss.x - ss.vx * 0.14, ty = ss.y - ss.vy * 0.14;
      const grad = ctx.createLinearGradient(ss.x, ss.y, tx, ty);
      grad.addColorStop(0, `rgba(255,255,255,${ss.life.toFixed(3)})`);
      grad.addColorStop(0.35, `rgba(${ss.color[0]},${ss.color[1]},${ss.color[2]},${(ss.life * 0.65).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.strokeStyle = grad; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(ss.x, ss.y); ctx.lineTo(tx, ty); ctx.stroke();
    }
    ctx.restore();
  }

  _drawSakura(ctx, w, h, dt) {
    ctx.save();
    for (let i = 0; i < this.petals.length; i++) {
      const p = this.petals[i];
      p.x += (p.vx + Math.sin(this.time * 1.4 + p.swayPhase) * 24) * dt;
      p.y += p.vy * dt;
      p.rot += p.rotSpeed * dt;
      if (p.y > h + 20 || p.x < -30) {
        this.petals[i] = this._makePetal(false);
        this.petals[i].x = Math.random() * (w + 180);
        continue;
      }
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = `rgba(251, 207, 232, ${p.alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  _drawRain(ctx, w, h, dt) {
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 0; i < this.raindrops.length; i++) {
      const d = this.raindrops[i];
      d.x -= d.wind * dt;
      d.y += d.speed * dt;
      if (d.y > h + 20) {
        if (Math.random() < 0.3 && this.splashes.length < 32) {
          this.splashes.push({ x: d.x, y: h - 4 - Math.random() * 24, r: 2, maxR: 12 + Math.random() * 14, alpha: 0.3 });
        }
        this.raindrops[i] = this._makeRaindrop(false);
        continue;
      }
      const dx = -d.wind * (d.len / d.speed);
      ctx.strokeStyle = `rgba(186, 230, 253, ${d.alpha.toFixed(3)})`;
      ctx.lineWidth = d.width;
      ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + dx, d.y + d.len); ctx.stroke();
    }
    for (let i = this.splashes.length - 1; i >= 0; i--) {
      const sp = this.splashes[i];
      sp.r += 42 * dt; sp.alpha -= 0.72 * dt;
      if (sp.alpha <= 0 || sp.r >= sp.maxR) { this.splashes.splice(i, 1); continue; }
      ctx.strokeStyle = `rgba(186, 230, 253, ${sp.alpha.toFixed(3)})`;
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.ellipse(sp.x, sp.y, sp.r, sp.r * 0.28, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }

  _renderVisualizer() {
    if (!this.vizCtx) return;
    const ctx = this.vizCtx;
    const size = 360;
    const cx = size / 2;
    const cy = size / 2;
    const baseR = 140;
    ctx.clearRect(0, 0, size, size);

    const pal = this._getPalette();
    const audioBins = typeof this.getAudioData === 'function' ? this.getAudioData() : null;
    const bars = 64;

    ctx.save();
    ctx.translate(cx, cy);

    if (this.timerState === 'running' || this.timerState === 'break') {
      const pulse = 0.14 + 0.07 * Math.sin(this.time * 2.3);
      const grad = ctx.createRadialGradient(0, 0, baseR * 0.55, 0, 0, baseR + 36);
      grad.addColorStop(0, `rgba(${pal[0][0]},${pal[0][1]},${pal[0][2]},0)`);
      grad.addColorStop(0.65, `rgba(${pal[0][0]},${pal[0][1]},${pal[0][2]},${pulse.toFixed(3)})`);
      grad.addColorStop(1, `rgba(${pal[1][0]},${pal[1][1]},${pal[1][2]},0)`);
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(0, 0, baseR + 36, 0, Math.PI * 2); ctx.fill();
    }

    if (audioBins) {
      for (let i = 0; i < bars; i++) {
        const angle = (i / bars) * Math.PI * 2 - Math.PI / 2;
        const binIdx = i < bars / 2 ? i : bars - 1 - i;
        const raw = audioBins[Math.min(audioBins.length - 1, binIdx)] / 255;
        const barLen = 3 + Math.pow(raw, 1.35) * 32;
        const mix = i / bars;
        const r = Math.round(pal[0][0] + (pal[1][0] - pal[0][0]) * mix);
        const g = Math.round(pal[0][1] + (pal[1][1] - pal[0][1]) * mix);
        const b = Math.round(pal[0][2] + (pal[1][2] - pal[0][2]) * mix);

        ctx.strokeStyle = `rgba(${r},${g},${b},${(0.25 + raw * 0.65).toFixed(3)})`;
        ctx.lineWidth = 2.6; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(Math.cos(angle) * (baseR + 4), Math.sin(angle) * (baseR + 4));
        ctx.lineTo(Math.cos(angle) * (baseR + 4 + barLen), Math.sin(angle) * (baseR + 4 + barLen));
        ctx.stroke();
      }
    } else if (this.timerState === 'running' || this.timerState === 'break') {
      for (let i = 0; i < bars; i++) {
        const angle = (i / bars) * Math.PI * 2 - Math.PI / 2;
        const wave = 0.5 + 0.5 * Math.sin(angle * 4 - this.time * 2.2) * Math.cos(angle * 2 + this.time * 1.1);
        const barLen = 2 + wave * 11;
        ctx.strokeStyle = `rgba(${pal[1][0]},${pal[1][1]},${pal[1][2]},${(0.16 + wave * 0.28).toFixed(3)})`;
        ctx.lineWidth = 2; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(Math.cos(angle) * (baseR + 5), Math.sin(angle) * (baseR + 5));
        ctx.lineTo(Math.cos(angle) * (baseR + 5 + barLen), Math.sin(angle) * (baseR + 5 + barLen));
        ctx.stroke();
      }
    }
    ctx.restore();
  }
}

window.SpecialEffectsEngine = SpecialEffectsEngine;
