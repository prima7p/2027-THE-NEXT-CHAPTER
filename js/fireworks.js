/* ==========================================================================
   js/fireworks.js
   Smooth 60fps HTML5 Canvas Fireworks Engine
   Adapts cleanly to #app-shell container (Smartphone Frame or Fullscreen)
   ========================================================================== */

(function (global) {
  'use strict';

  const PALETTES = [
    { hue: 43, sat: 96, light: 68 },
    { hue: 192, sat: 95, light: 66 },
    { hue: 265, sat: 90, light: 72 },
    { hue: 336, sat: 92, light: 68 },
    { hue: 162, sat: 88, light: 65 },
    { hue: 26, sat: 98, light: 66 }
  ];

  class FireworksEngine {
    constructor(canvas, options) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.container = (options && options.container) || document.body;
      this.onExplosion = (options && options.onExplosion) || null;

      this.width = 0;
      this.height = 0;
      this.dpr = 1;

      this.rockets = [];
      this.particles = [];
      this.confetti = [];
      this.autoLaunchEnabled = false;
      this.nextAutoLaunch = 0;
      this.intensityMode = 'normal';
      this.preferredStyle = 'random';

      this.resize();
      this.bindEvents();
      this.animate = this.animate.bind(this);
      requestAnimationFrame(this.animate);
    }

    bindEvents() {
      let resizeTimer = null;
      const onResize = () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => this.resize(), 80);
      };

      window.addEventListener('resize', onResize);
      if (typeof ResizeObserver !== 'undefined') {
        this.resizeObserver = new ResizeObserver(onResize);
        this.resizeObserver.observe(this.container);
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

    setAutoLaunch(enabled) {
      this.autoLaunchEnabled = Boolean(enabled);
      if (this.autoLaunchEnabled) {
        this.nextAutoLaunch = performance.now() + 420;
      }
    }

    setPreferredStyle(style) {
      this.preferredStyle = style || 'random';
    }

    resolveStyle(explicitStyle) {
      const chosen = explicitStyle || this.preferredStyle;
      if (chosen && chosen !== 'random') return chosen;
      const styles = ['chrysanthemum', 'willow', 'doubleRing', 'strobe', 'palm'];
      return styles[Math.floor(Math.random() * styles.length)];
    }

    launchTo(targetX, targetY, explicitStyle) {
      const startX = targetX + (Math.random() - 0.5) * Math.min(120, this.width * 0.25);
      const startY = this.height * 0.84;
      const palette = PALETTES[Math.floor(Math.random() * PALETTES.length)];
      const style = this.resolveStyle(explicitStyle);

      const dx = targetX - startX;
      const dy = targetY - startY;
      const dist = Math.hypot(dx, dy);
      const speed = 9.8 + Math.random() * 3.2;

      this.rockets.push({
        x: startX,
        y: startY,
        targetX,
        targetY,
        vx: (dx / Math.max(dist, 1)) * speed,
        vy: (dy / Math.max(dist, 1)) * speed,
        trail: [],
        palette,
        style,
        distanceTotal: dist,
        distanceTraveled: 0
      });
    }

    launchRandom(explicitStyle) {
      const marginX = this.width * 0.12;
      const targetX = marginX + Math.random() * (this.width - marginX * 2);
      const targetY = this.height * (0.12 + Math.random() * 0.36);
      this.launchTo(targetX, targetY, explicitStyle);
    }

    launchSalvo(count) {
      const total = count || 6;
      for (let i = 0; i < total; i++) {
        setTimeout(() => {
          const x = this.width * (0.15 + (i / Math.max(total - 1, 1)) * 0.7) + (Math.random() - 0.5) * 24;
          const y = this.height * (0.14 + Math.random() * 0.3);
          this.launchTo(x, y);
        }, i * 180);
      }
    }

    launchGrandFinale() {
      this.launchConfetti(this.width < 520 ? 55 : 95);
      const waves = [5, 7, 8];
      let delay = 0;
      waves.forEach((waveCount, wIdx) => {
        for (let i = 0; i < waveCount; i++) {
          setTimeout(() => {
            this.launchRandom(wIdx === 2 && i % 2 === 0 ? 'willow' : undefined);
          }, delay + i * 130);
        }
        delay += waveCount * 130 + 280;
      });
    }

    // 3D shimmering gold & electric-blue confetti cascade
    launchConfetti(count) {
      const total = count || 60;
      const colors = ['#fff2b8', '#f6c967', '#e0a032', '#9ff7ff', '#38d6f5', '#ffffff'];
      for (let i = 0; i < total; i++) {
        if (this.confetti.length > 160) break;
        this.confetti.push({
          x: Math.random() * this.width,
          y: -15 - Math.random() * 140,
          vx: (Math.random() - 0.5) * 2.2,
          vy: 1.6 + Math.random() * 2.4,
          w: 5 + Math.random() * 5,
          h: 8 + Math.random() * 7,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.22,
          flip: Math.random() * Math.PI * 2,
          flipSpeed: 0.1 + Math.random() * 0.14,
          color: colors[Math.floor(Math.random() * colors.length)],
          alpha: 0.95
        });
      }
    }

    explode(rocket) {
      const { x, y, palette, style } = rocket;
      const secondary = PALETTES[(PALETTES.indexOf(palette) + 1 + Math.floor(Math.random() * 3)) % PALETTES.length];
      const isCompact = this.width < 520;
      const scale = isCompact ? 0.65 : 1;
      const speedScale = isCompact ? 0.78 : 1;

      if (style === 'doubleRing') {
        const outerCount = Math.round(50 * scale);
        const innerCount = Math.round(26 * scale);
        for (let i = 0; i < outerCount; i++) {
          const angle = (Math.PI * 2 * i) / outerCount;
          const speed = (4.5 + Math.random() * 0.65) * speedScale;
          this.addParticle(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed, palette.hue, palette.sat, palette.light, {
            friction: 0.962,
            gravity: 0.045,
            decay: 0.015,
            size: 2.2
          });
        }
        for (let i = 0; i < innerCount; i++) {
          const angle = (Math.PI * 2 * i) / innerCount;
          const speed = (2.3 + Math.random() * 0.4) * speedScale;
          this.addParticle(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed, secondary.hue, secondary.sat, 74, {
            friction: 0.965,
            gravity: 0.04,
            decay: 0.017,
            size: 1.9,
            strobe: true
          });
        }
      } else if (style === 'willow') {
        const count = Math.round(62 * scale);
        for (let i = 0; i < count; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = (1.1 + Math.random() * 4.2) * speedScale;
          this.addParticle(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed, 42 + (Math.random() - 0.5) * 14, 98, 72, {
            friction: 0.955,
            gravity: 0.088,
            decay: 0.009 + Math.random() * 0.005,
            size: 2.0,
            maxTrail: 8,
            strobe: Math.random() < 0.35
          });
        }
      } else if (style === 'palm') {
        const arms = 12;
        for (let i = 0; i < arms; i++) {
          const baseAngle = (Math.PI * 2 * i) / arms + (Math.random() - 0.5) * 0.12;
          for (let j = 0; j < 4; j++) {
            const speed = (2.5 + j * 1.05) * speedScale;
            this.addParticle(x, y, Math.cos(baseAngle) * speed, Math.sin(baseAngle) * speed, palette.hue + j * 4, 96, 72, {
              friction: 0.958,
              gravity: 0.072,
              decay: 0.013,
              size: 2.4 - j * 0.22,
              maxTrail: 7
            });
          }
        }
      } else if (style === 'strobe') {
        const count = Math.round(68 * scale);
        for (let i = 0; i < count; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = (1.3 + Math.random() * 4.9) * speedScale;
          const col = i % 3 === 0 ? secondary : palette;
          this.addParticle(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed, col.hue + (Math.random() - 0.5) * 18, col.sat, 74, {
            friction: 0.952,
            gravity: 0.055,
            decay: 0.013 + Math.random() * 0.008,
            size: 2.1,
            strobe: true
          });
        }
      } else {
        const count = Math.round(74 * scale);
        for (let i = 0; i < count; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = (1.1 + Math.pow(Math.random(), 0.55) * 5.0) * speedScale;
          this.addParticle(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed, palette.hue + (Math.random() - 0.5) * 20, palette.sat, 70, {
            friction: 0.96,
            gravity: 0.058,
            decay: 0.013 + Math.random() * 0.008,
            size: 1.7 + Math.random() * 1.0,
            maxTrail: 6
          });
        }
      }

      this.particles.push({
        x,
        y,
        vx: 0,
        vy: 0,
        hue: palette.hue,
        sat: 100,
        light: 90,
        alpha: 0.95,
        decay: 0.075,
        size: isCompact ? 20 : 26,
        isFlash: true,
        trail: []
      });

      if (this.onExplosion) {
        this.onExplosion(x, y, palette.hue, style === 'willow' ? 0.95 : 0.72);
      }
    }

    addParticle(x, y, vx, vy, hue, sat, light, opts) {
      if (this.particles.length > 850) return;
      this.particles.push({
        x,
        y,
        vx,
        vy,
        hue,
        sat,
        light,
        alpha: 1,
        friction: opts.friction || 0.96,
        gravity: opts.gravity || 0.06,
        decay: opts.decay || 0.014,
        size: opts.size || 2,
        strobe: Boolean(opts.strobe),
        strobePhase: Math.random() * Math.PI * 2,
        maxTrail: opts.maxTrail || 5,
        trail: [{ x, y }],
        isFlash: false
      });
    }

    animate(timestamp) {
      if (!this.lastTimestamp) this.lastTimestamp = timestamp;
      const dt = Math.min((timestamp - this.lastTimestamp) / 16.67, 2.2);
      this.lastTimestamp = timestamp;

      const ctx = this.ctx;

      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
      ctx.fillRect(0, 0, this.width, this.height);

      ctx.globalCompositeOperation = 'lighter';

      if (this.autoLaunchEnabled && timestamp >= this.nextAutoLaunch && !document.hidden) {
        this.launchRandom();
        if (Math.random() < 0.24) {
          setTimeout(() => this.launchRandom(), 250);
        }
        const interval = this.intensityMode === 'finale' ? 420 + Math.random() * 460 : 1300 + Math.random() * 1400;
        this.nextAutoLaunch = timestamp + interval;
      }

      for (let i = this.rockets.length - 1; i >= 0; i--) {
        const r = this.rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 8) r.trail.shift();

        const stepX = r.vx * dt;
        const stepY = r.vy * dt;
        r.x += stepX;
        r.y += stepY;
        r.distanceTraveled += Math.hypot(stepX, stepY);

        if (r.trail.length > 1) {
          const tail = r.trail[0];
          const grad = ctx.createLinearGradient(r.x, r.y, tail.x, tail.y);
          grad.addColorStop(0, `hsla(${r.palette.hue}, 100%, 88%, 0.95)`);
          grad.addColorStop(1, `hsla(${r.palette.hue}, 100%, 60%, 0)`);
          ctx.strokeStyle = grad;
          ctx.lineWidth = 2.1;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(r.x, r.y);
          ctx.lineTo(tail.x, tail.y);
          ctx.stroke();
        }

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(r.x, r.y, 1.9, 0, Math.PI * 2);
        ctx.fill();

        if (r.distanceTraveled >= r.distanceTotal || r.y <= r.targetY) {
          this.explode(r);
          this.rockets.splice(i, 1);
        }
      }

      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];

        if (p.isFlash) {
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
          grad.addColorStop(0, `hsla(${p.hue}, 100%, 95%, ${p.alpha})`);
          grad.addColorStop(0.45, `hsla(${p.hue}, 95%, 68%, ${p.alpha * 0.45})`);
          grad.addColorStop(1, `hsla(${p.hue}, 95%, 55%, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();

          p.size += 2.0 * dt;
          p.alpha -= p.decay * dt;
          if (p.alpha <= 0.01) this.particles.splice(i, 1);
          continue;
        }

        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > p.maxTrail) p.trail.shift();

        const drag = Math.pow(p.friction, dt);
        p.vx *= drag;
        p.vy *= drag;
        p.vy += p.gravity * dt;

        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.alpha -= p.decay * dt;

        if (p.alpha <= 0.015) {
          this.particles.splice(i, 1);
          continue;
        }

        let renderAlpha = p.alpha;
        if (p.strobe) {
          p.strobePhase += 0.45 * dt;
          renderAlpha *= 0.45 + 0.55 * Math.abs(Math.sin(p.strobePhase));
        }

        if (p.trail.length > 1) {
          const tail = p.trail[0];
          ctx.strokeStyle = `hsla(${p.hue}, ${p.sat}%, ${p.light}%, ${renderAlpha * 0.85})`;
          ctx.lineWidth = p.size;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(tail.x, tail.y);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
        }

        ctx.fillStyle = `hsla(${p.hue}, 100%, 88%, ${renderAlpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.62, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalCompositeOperation = 'source-over';

      // Draw tumbling 3D metallic gold & blue confetti ribbons
      for (let i = this.confetti.length - 1; i >= 0; i--) {
        const c = this.confetti[i];
        c.x += (c.vx + Math.sin(c.flip) * 0.65) * dt;
        c.y += c.vy * dt;
        c.rot += c.rotSpeed * dt;
        c.flip += c.flipSpeed * dt;
        if (c.y > this.height * 0.72) {
          c.alpha -= 0.022 * dt;
        }
        if (c.alpha <= 0.02 || c.y > this.height + 24) {
          this.confetti.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.scale(1, Math.cos(c.flip));
        ctx.globalAlpha = c.alpha;
        ctx.fillStyle = c.color;
        ctx.fillRect(-c.w * 0.5, -c.h * 0.5, c.w, c.h);
        ctx.restore();
      }
      ctx.globalAlpha = 1;

      requestAnimationFrame(this.animate);
    }
  }

  global.FireworksEngine = FireworksEngine;
})(window);
