/* ==========================================================================
   js/opening.js
   Opening Cinematic Animation:
   Starts on 2026 -> Dramatic 1 · 2 · 3 Count -> Transforms into 2027
   ========================================================================== */

(function (global) {
  'use strict';

  class OpeningSequence {
    constructor(options) {
      this.container = (options && options.container) || document.body;
      this.overlay = document.getElementById('opening-overlay');
      this.canvas = document.getElementById('opening-canvas');
      this.ctx = this.canvas.getContext('2d');

      this.kickerEl = document.getElementById('opening-kicker');
      this.stageEl = document.getElementById('opening-year-stage');
      this.digitSixEl = document.getElementById('digit-six');
      this.digitSevenEl = document.getElementById('digit-seven');
      this.morphFlareEl = document.getElementById('morph-flare');
      this.countNumEl = document.getElementById('opening-count-num');
      this.subtitleEl = document.getElementById('opening-subtitle');
      this.progressBarEl = document.getElementById('opening-progress-bar');
      this.skipBtn = document.getElementById('skip-intro-btn');

      this.onMorph = (options && options.onMorph) || null;
      this.onComplete = (options && options.onComplete) || null;

      this.width = 0;
      this.height = 0;
      this.dpr = 1;
      this.running = false;
      this.rafId = null;
      this.timers = [];

      this.ambientParticles = [];
      this.burstParticles = [];
      this.shockwaves = [];

      this.bindEvents();
      this.resize();
    }

    bindEvents() {
      const onResize = () => {
        if (this.running) this.resize();
      };
      window.addEventListener('resize', onResize);
      if (typeof ResizeObserver !== 'undefined') {
        this.resizeObserver = new ResizeObserver(onResize);
        this.resizeObserver.observe(this.container);
      }

      if (this.skipBtn) {
        this.skipBtn.addEventListener('click', () => this.finish());
      }
    }

    resize() {
      const rect = this.container.getBoundingClientRect();
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(240, Math.round(rect.width || window.innerWidth));
      this.height = Math.max(360, Math.round(rect.height || window.innerHeight));

      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    seedAmbientParticles() {
      this.ambientParticles = [];
      const count = Math.min(95, Math.max(48, Math.floor(this.width / 8)));
      for (let i = 0; i < count; i++) {
        this.ambientParticles.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          vx: (Math.random() - 0.5) * 0.42,
          vy: -0.15 - Math.random() * 0.42,
          size: 0.9 + Math.random() * 2.0,
          alpha: 0.25 + Math.random() * 0.65,
          hue: Math.random() < 0.58 ? 43 : 202
        });
      }
    }

    triggerCountPulse(stepNumber) {
      const cx = this.width * 0.5;
      const cy = this.height * 0.5;
      const hue = stepNumber === 3 ? 44 : stepNumber === 2 ? 202 : 48;

      this.shockwaves.push({
        x: cx,
        y: cy,
        radius: 18,
        maxRadius: Math.min(this.width, this.height) * (0.28 + stepNumber * 0.08),
        alpha: 0.68,
        hue,
        lineWidth: 2.0 + stepNumber * 0.4
      });

      const sparkCount = 24 + stepNumber * 12;
      for (let i = 0; i < sparkCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.6 + Math.random() * (3.2 + stepNumber * 1.1);
        this.burstParticles.push({
          x: cx + (Math.random() - 0.5) * 28,
          y: cy + (Math.random() - 0.5) * 28,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 1.2 + Math.random() * 1.8,
          alpha: 0.92,
          decay: 0.02 + Math.random() * 0.012,
          hue
        });
      }

      if (this.countNumEl) {
        this.countNumEl.textContent = String(stepNumber);
        this.countNumEl.classList.remove('pop', 'fade-out');
        void this.countNumEl.offsetWidth;
        this.countNumEl.classList.add('pop');
      }
    }

    triggerMorphParticles() {
      const shellRect = this.container.getBoundingClientRect();
      const digitRect = this.digitSevenEl.getBoundingClientRect();
      const cx = digitRect.width ? (digitRect.left - shellRect.left) + digitRect.width * 0.5 : this.width * 0.62;
      const cy = digitRect.height ? (digitRect.top - shellRect.top) + digitRect.height * 0.5 : this.height * 0.48;

      this.shockwaves.push(
        { x: cx, y: cy, radius: 10, maxRadius: Math.max(this.width, this.height) * 0.52, alpha: 1.0, hue: 44, lineWidth: 3.6 },
        { x: cx, y: cy, radius: 6, maxRadius: Math.max(this.width, this.height) * 0.36, alpha: 0.85, hue: 202, lineWidth: 2.2 }
      );

      const count = this.width < 520 ? 105 : 160;
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 2.2 + Math.pow(Math.random(), 0.62) * 9.5;
        this.burstParticles.push({
          x: cx + (Math.random() - 0.5) * 20,
          y: cy + (Math.random() - 0.5) * 32,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 1.4 + Math.random() * 2.6,
          alpha: 1,
          decay: 0.011 + Math.random() * 0.011,
          hue: Math.random() < 0.62 ? 42 + Math.random() * 14 : 196 + Math.random() * 22
        });
      }
    }

    clearTimers() {
      this.timers.forEach((id) => clearTimeout(id));
      this.timers = [];
    }

    schedule(fn, delayMs) {
      const id = setTimeout(fn, delayMs);
      this.timers.push(id);
    }

    play() {
      this.clearTimers();
      this.resize();
      this.running = true;
      this.burstParticles = [];
      this.shockwaves = [];
      this.seedAmbientParticles();

      document.body.classList.add('intro-active');
      this.overlay.classList.remove('is-hidden');

      this.kickerEl.textContent = 'GOODBYE 2026';
      this.subtitleEl.textContent = 'BERSIAP MENUJU 2027...';
      this.kickerEl.classList.remove('visible');
      this.stageEl.classList.remove('visible', 'is-2027-final');
      this.digitSixEl.classList.remove('dissolve');
      this.digitSevenEl.classList.remove('reveal');
      this.morphFlareEl.classList.remove('burst');
      this.subtitleEl.classList.remove('visible');

      if (this.countNumEl) {
        this.countNumEl.textContent = '';
        this.countNumEl.classList.remove('pop', 'fade-out');
      }

      this.progressBarEl.style.transition = 'none';
      this.progressBarEl.style.width = '0%';
      void this.progressBarEl.offsetWidth;
      this.progressBarEl.style.transition = 'width 6.9s linear';
      this.progressBarEl.style.width = '100%';

      this.schedule(() => {
        this.kickerEl.classList.add('visible');
        this.stageEl.classList.add('visible');
        this.subtitleEl.classList.add('visible');
      }, 160);

      this.schedule(() => {
        this.subtitleEl.textContent = 'HITUNGAN PERGANTIAN TAHUN';
        this.triggerCountPulse(1);
      }, 1650);

      this.schedule(() => {
        this.triggerCountPulse(2);
      }, 2550);

      this.schedule(() => {
        this.triggerCountPulse(3);
      }, 3450);

      this.schedule(() => {
        if (this.countNumEl) {
          this.countNumEl.classList.remove('pop');
          this.countNumEl.classList.add('fade-out');
        }
        this.digitSixEl.classList.add('dissolve');
        this.digitSevenEl.classList.add('reveal');
        this.morphFlareEl.classList.add('burst');
        this.stageEl.classList.add('is-2027-final');
        this.kickerEl.textContent = 'WELCOME 2027';
        this.subtitleEl.textContent = 'THE NEXT CHAPTER BEGINS';
        this.triggerMorphParticles();
        if (this.onMorph) this.onMorph();
      }, 4350);

      this.schedule(() => {
        this.finish();
      }, 7050);

      if (this.rafId) cancelAnimationFrame(this.rafId);
      this.renderLoop();
    }

    finish() {
      if (!this.running && this.overlay.classList.contains('is-hidden')) return;
      this.clearTimers();
      this.running = false;
      this.overlay.classList.add('is-hidden');
      document.body.classList.remove('intro-active');
      document.body.classList.add('stage-ready');

      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }

      if (this.onComplete) this.onComplete();
    }

    renderLoop() {
      if (!this.running) return;
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);
      ctx.globalCompositeOperation = 'lighter';

      for (let i = 0; i < this.ambientParticles.length; i++) {
        const p = this.ambientParticles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -10) p.y = this.height + 10;
        if (p.x < -10) p.x = this.width + 10;
        if (p.x > this.width + 10) p.x = -10;

        ctx.fillStyle = `hsla(${p.hue}, 95%, 76%, ${p.alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const s = this.shockwaves[i];
        s.radius += (s.maxRadius - s.radius) * 0.085;
        s.alpha *= 0.94;

        ctx.strokeStyle = `hsla(${s.hue}, 100%, 76%, ${s.alpha})`;
        ctx.lineWidth = s.lineWidth;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.stroke();

        if (s.alpha < 0.02) this.shockwaves.splice(i, 1);
      }

      for (let i = this.burstParticles.length - 1; i >= 0; i--) {
        const b = this.burstParticles[i];
        b.vx *= 0.965;
        b.vy *= 0.965;
        b.vy += 0.035;
        b.x += b.vx;
        b.y += b.vy;
        b.alpha -= b.decay;

        if (b.alpha <= 0.01) {
          this.burstParticles.splice(i, 1);
          continue;
        }

        ctx.fillStyle = `hsla(${b.hue}, 100%, 78%, ${b.alpha})`;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.size, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalCompositeOperation = 'source-over';
      this.rafId = requestAnimationFrame(() => this.renderLoop());
    }
  }

  global.OpeningSequence = OpeningSequence;
})(window);
