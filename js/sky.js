/* ==========================================================================
   js/sky.js
   Night Sky (Twinkling Stars, Shooting Stars, Floating Wish Lanterns) +
   Futuristic Cityscape & Dynamic Waterfront Reflections
   Automatically adapts to #app-shell container (Smartphone Frame or Fullscreen)
   ========================================================================== */

(function (global) {
  'use strict';

  class NightSkyAndCity {
    constructor(skyCanvas, cityCanvas, containerEl) {
      this.skyCanvas = skyCanvas;
      this.skyCtx = skyCanvas.getContext('2d');
      this.cityCanvas = cityCanvas;
      this.cityCtx = cityCanvas.getContext('2d');
      this.container = containerEl || document.body;

      this.width = 0;
      this.height = 0;
      this.dpr = 1;
      this.time = 0;

      this.stars = [];
      this.shootingStars = [];
      this.skyFlashes = [];
      this.lanterns = [];

      this.horizonY = 0;
      this.farBuildings = [];
      this.midBuildings = [];
      this.trafficStreaks = [];
      this.waterGlows = [];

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

      [this.skyCanvas, this.cityCanvas].forEach((canvas) => {
        canvas.width = Math.floor(this.width * this.dpr);
        canvas.height = Math.floor(this.height * this.dpr);
        canvas.style.width = `${this.width}px`;
        canvas.style.height = `${this.height}px`;
      });

      this.skyCtx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      this.cityCtx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

      // Leave space above the bottom navigation bar so the futuristic skyline shines clearly
      this.horizonY = Math.round(this.height * 0.835);

      this.generateStars();
      this.generateFuturisticCity();
    }

    generateStars() {
      const count = Math.min(Math.max(Math.floor((this.width * this.height) / 3600), 85), 260);
      const tints = ['#ffffff', '#fff2d6', '#cceeff', '#dcd4ff', '#ffe2a8'];

      this.stars = [];
      for (let i = 0; i < count; i++) {
        const yBias = Math.pow(Math.random(), 1.3);
        this.stars.push({
          x: Math.random() * this.width,
          y: yBias * (this.horizonY - 10),
          radius: Math.random() < 0.14 ? 1.35 + Math.random() * 1.1 : 0.45 + Math.random() * 0.95,
          baseAlpha: 0.25 + Math.random() * 0.65,
          phase: Math.random() * Math.PI * 2,
          speed: 0.6 + Math.random() * 2.1,
          color: tints[Math.floor(Math.random() * tints.length)],
          isCrossStar: Math.random() < 0.06
        });
      }
    }

    seededRandom(seed) {
      let s = seed % 2147483647;
      if (s <= 0) s += 2147483646;
      return function () {
        s = (s * 16807) % 2147483647;
        return (s - 1) / 2147483646;
      };
    }

    generateFuturisticCity() {
      const rand = this.seededRandom(2026);
      const w = this.width;
      const isNarrow = w < 520;
      const maxCityHeight = Math.min(this.height * (isNarrow ? 0.19 : 0.23), 195);

      this.farBuildings = [];
      let x = -16;
      while (x < w + 32) {
        const bw = (isNarrow ? 18 : 26) + rand() * (isNarrow ? 30 : 50);
        const centerDist = Math.abs((x + bw * 0.5) / w - 0.5) * 2;
        const heightFactor = 0.48 + 0.52 * Math.pow(centerDist, 0.75);
        const bh = (28 + rand() * maxCityHeight * 0.72) * heightFactor;
        const style = rand() < 0.3 ? 'tapered' : rand() < 0.6 ? 'spire' : 'block';

        this.farBuildings.push({
          x,
          w: bw,
          h: bh,
          style,
          spireH: style === 'spire' ? 14 + rand() * 28 : 0,
          accentColor: rand() < 0.55 ? 'rgba(56, 214, 245, 0.28)' : 'rgba(143, 107, 255, 0.26)',
          bandY: 0.22 + rand() * 0.45
        });
        x += bw - 3 + rand() * (isNarrow ? 8 : 12);
      }

      this.midBuildings = [];
      x = -10;
      while (x < w + 24) {
        const bw = (isNarrow ? 18 : 24) + rand() * (isNarrow ? 28 : 44);
        const centerDist = Math.abs((x + bw * 0.5) / w - 0.5) * 2;
        const heightFactor = 0.42 + 0.62 * Math.pow(centerDist, 0.85);
        const bh = (24 + rand() * maxCityHeight * 0.92) * heightFactor;
        const styleRoll = rand();
        const style = styleRoll < 0.24 ? 'slanted' : styleRoll < 0.48 ? 'spire' : styleRoll < 0.66 ? 'dome' : 'neo';

        const accentPalette = ['#38d6f5', '#f6c967', '#8f6bff', '#7cf2d4'];
        const accent = accentPalette[Math.floor(rand() * accentPalette.length)];

        const windows = [];
        const cols = Math.max(2, Math.floor((bw - 6) / 6));
        const rows = Math.max(2, Math.floor((bh - 12) / 8));
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            if (rand() < 0.42) {
              windows.push({
                rx: 4 + c * 6,
                ry: 9 + r * 8,
                twinklePhase: rand() * Math.PI * 2,
                warm: rand() < 0.58
              });
            }
          }
        }

        this.midBuildings.push({
          x,
          w: bw,
          h: bh,
          style,
          accent,
          spireH: style === 'spire' ? 14 + rand() * 32 : rand() < 0.28 ? 10 + rand() * 18 : 0,
          hasBeacon: rand() < 0.35,
          beaconPhase: rand() * Math.PI * 2,
          windows
        });
        x += bw + 1 + rand() * (isNarrow ? 6 : 9);
      }

      this.trafficStreaks = [];
      const streakCount = Math.max(5, Math.floor(w / 100));
      for (let i = 0; i < streakCount; i++) {
        const dir = i % 2 === 0 ? 1 : -1;
        this.trafficStreaks.push({
          x: Math.random() * w,
          y: this.horizonY - 10 - (i % 3) * 11,
          len: 20 + Math.random() * 32,
          speed: (0.6 + Math.random() * 1.15) * dir,
          color: dir > 0 ? '#5ce4ff' : '#ffd57a'
        });
      }
    }

    notifyExplosion(x, y, hue) {
      this.skyFlashes.push({
        x,
        y,
        hue,
        alpha: 0.22,
        radius: Math.min(this.width * 0.42, 220)
      });

      this.waterGlows.push({
        x,
        hue,
        alpha: 0.55,
        width: 44 + Math.random() * 48
      });
    }

    // Spawn a warm glowing 2026 sky lantern rising gracefully upward
    spawnWishLantern(label) {
      if (this.lanterns.length > 18) this.lanterns.shift();
      const shortText = label ? String(label).slice(0, 22) : '';
      this.lanterns.push({
        x: this.width * (0.16 + Math.random() * 0.68),
        y: this.horizonY - 16,
        vy: 0.45 + Math.random() * 0.38,
        swayPhase: Math.random() * Math.PI * 2,
        swayAmp: 0.35 + Math.random() * 0.45,
        scale: 0.8 + Math.random() * 0.4,
        alpha: 0,
        label: shortText
      });
    }

    spawnShootingStar() {
      const startX = Math.random() * this.width * 0.85 + this.width * 0.08;
      const startY = Math.random() * (this.horizonY * 0.4);
      const angle = Math.PI / 6 + Math.random() * (Math.PI / 6);
      const dir = startX > this.width * 0.5 ? -1 : 1;
      const speed = 7.5 + Math.random() * 6;

      this.shootingStars.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed * dir,
        vy: Math.sin(angle) * speed,
        length: 60 + Math.random() * 65,
        alpha: 1,
        decay: 0.02 + Math.random() * 0.012
      });
    }

    drawSky(dt) {
      const ctx = this.skyCtx;
      ctx.clearRect(0, 0, this.width, this.height);

      // Ambient firework sky flashes
      for (let i = this.skyFlashes.length - 1; i >= 0; i--) {
        const f = this.skyFlashes[i];
        const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.radius);
        grad.addColorStop(0, `hsla(${f.hue}, 95%, 72%, ${f.alpha})`);
        grad.addColorStop(1, `hsla(${f.hue}, 95%, 50%, 0)`);
        ctx.fillStyle = grad;
        ctx.fillRect(f.x - f.radius, f.y - f.radius, f.radius * 2, f.radius * 2);

        f.alpha -= 0.009 * dt;
        if (f.alpha <= 0.004) this.skyFlashes.splice(i, 1);
      }

      // Twinkling stars
      for (let i = 0; i < this.stars.length; i++) {
        const s = this.stars[i];
        const twinkle = 0.55 + 0.45 * Math.sin(this.time * s.speed + s.phase);
        const alpha = s.baseAlpha * twinkle;

        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fill();

        if (s.isCrossStar && twinkle > 0.72) {
          const arm = s.radius * 4.2;
          ctx.strokeStyle = s.color;
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(s.x - arm, s.y);
          ctx.lineTo(s.x + arm, s.y);
          ctx.moveTo(s.x, s.y - arm);
          ctx.lineTo(s.x, s.y + arm);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;

      // Floating glowing 2026 Wish Lanterns
      for (let i = this.lanterns.length - 1; i >= 0; i--) {
        const l = this.lanterns[i];
        l.y -= l.vy * dt;
        l.swayPhase += 0.025 * dt;
        l.x += Math.sin(l.swayPhase) * l.swayAmp * dt;

        if (l.y > this.horizonY - 90) {
          l.alpha = Math.min(1, l.alpha + 0.03 * dt);
        } else if (l.y < 80) {
          l.alpha -= 0.015 * dt;
        }

        if (l.alpha <= 0.01 || l.y < -30) {
          this.lanterns.splice(i, 1);
          continue;
        }

        const r = 10 * l.scale;
        const glow = ctx.createRadialGradient(l.x, l.y, 1, l.x, l.y, r * 3.1);
        glow.addColorStop(0, `rgba(255, 244, 194, ${0.85 * l.alpha})`);
        glow.addColorStop(0.35, `rgba(246, 180, 68, ${0.42 * l.alpha})`);
        glow.addColorStop(1, 'rgba(246, 160, 48, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(l.x, l.y, r * 3.1, 0, Math.PI * 2);
        ctx.fill();

        // Warm lantern body
        ctx.fillStyle = `rgba(255, 214, 118, ${0.92 * l.alpha})`;
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(l.x - r * 0.52, l.y - r * 0.72, r * 1.04, r * 1.32, 4) : ctx.rect(l.x - r * 0.52, l.y - r * 0.72, r * 1.04, r * 1.32);
        ctx.fill();

        // Inner bright flame core
        ctx.fillStyle = `rgba(255, 255, 240, ${0.95 * l.alpha})`;
        ctx.beginPath();
        ctx.arc(l.x, l.y + r * 0.12, r * 0.28, 0, Math.PI * 2);
        ctx.fill();

        if (l.label) {
          ctx.font = '600 9px Montserrat, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = `rgba(255, 244, 210, ${0.72 * l.alpha})`;
          ctx.fillText(l.label, l.x, l.y + r * 1.55);
        }
      }

      // Shooting stars
      if (Math.random() < 0.0055 * dt && this.shootingStars.length < 2) {
        this.spawnShootingStar();
      }

      for (let i = this.shootingStars.length - 1; i >= 0; i--) {
        const st = this.shootingStars[i];
        const mag = Math.hypot(st.vx, st.vy) || 1;
        const tailX = st.x - (st.vx / mag) * st.length;
        const tailY = st.y - (st.vy / mag) * st.length;

        const grad = ctx.createLinearGradient(st.x, st.y, tailX, tailY);
        grad.addColorStop(0, `rgba(255, 252, 232, ${st.alpha})`);
        grad.addColorStop(0.35, `rgba(159, 247, 255, ${st.alpha * 0.65})`);
        grad.addColorStop(1, 'rgba(159, 247, 255, 0)');

        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(st.x, st.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();

        st.x += st.vx * dt;
        st.y += st.vy * dt;
        st.alpha -= st.decay * dt;

        if (st.alpha <= 0 || st.y > this.horizonY) {
          this.shootingStars.splice(i, 1);
        }
      }
    }

    drawCity(dt) {
      const ctx = this.cityCtx;
      const w = this.width;
      const h = this.height;
      const hy = this.horizonY;

      ctx.clearRect(0, 0, w, h);

      const horizonGlow = ctx.createLinearGradient(0, hy - 120, 0, hy + 16);
      horizonGlow.addColorStop(0, 'rgba(56, 214, 245, 0)');
      horizonGlow.addColorStop(0.62, 'rgba(42, 92, 186, 0.14)');
      horizonGlow.addColorStop(1, 'rgba(56, 214, 245, 0.24)');
      ctx.fillStyle = horizonGlow;
      ctx.fillRect(0, hy - 120, w, 136);

      // Far mega-towers
      for (let i = 0; i < this.farBuildings.length; i++) {
        const b = this.farBuildings[i];
        const top = hy - b.h;
        ctx.fillStyle = 'rgba(8, 16, 42, 0.86)';

        ctx.beginPath();
        if (b.style === 'tapered') {
          ctx.moveTo(b.x, hy);
          ctx.lineTo(b.x + b.w * 0.18, top);
          ctx.lineTo(b.x + b.w * 0.82, top);
          ctx.lineTo(b.x + b.w, hy);
        } else {
          ctx.rect(b.x, top, b.w, b.h);
        }
        ctx.closePath();
        ctx.fill();

        if (b.spireH > 0) {
          ctx.strokeStyle = 'rgba(120, 175, 255, 0.35)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(b.x + b.w * 0.5, top);
          ctx.lineTo(b.x + b.w * 0.5, top - b.spireH);
          ctx.stroke();
        }

        const stripY = top + b.h * b.bandY;
        ctx.fillStyle = b.accentColor;
        ctx.fillRect(b.x + b.w * 0.15, stripY, b.w * 0.7, 1.4);
      }

      // Elevated skyway curve
      ctx.strokeStyle = 'rgba(56, 214, 245, 0.22)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(0, hy - 22);
      ctx.quadraticCurveTo(w * 0.25, hy - 31, w * 0.5, hy - 19);
      ctx.quadraticCurveTo(w * 0.75, hy - 9, w, hy - 24);
      ctx.stroke();

      // Midground futuristic skyline
      for (let i = 0; i < this.midBuildings.length; i++) {
        const b = this.midBuildings[i];
        const top = hy - b.h;

        const grad = ctx.createLinearGradient(b.x, top, b.x, hy);
        grad.addColorStop(0, '#0d193a');
        grad.addColorStop(0.5, '#070f26');
        grad.addColorStop(1, '#040815');
        ctx.fillStyle = grad;

        ctx.beginPath();
        if (b.style === 'slanted') {
          ctx.moveTo(b.x, hy);
          ctx.lineTo(b.x, top + 10);
          ctx.lineTo(b.x + b.w, top);
          ctx.lineTo(b.x + b.w, hy);
        } else if (b.style === 'dome') {
          const r = b.w * 0.5;
          ctx.moveTo(b.x, hy);
          ctx.lineTo(b.x, top + r * 0.7);
          ctx.arc(b.x + r, top + r * 0.7, r, Math.PI, 0, false);
          ctx.lineTo(b.x + b.w, hy);
        } else {
          ctx.rect(b.x, top, b.w, b.h);
        }
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = b.accent;
        ctx.globalAlpha = 0.44;
        ctx.lineWidth = 1;
        ctx.beginPath();
        if (b.style === 'slanted') {
          ctx.moveTo(b.x, top + 10);
          ctx.lineTo(b.x + b.w, top);
        } else {
          ctx.moveTo(b.x + 2, top + 1);
          ctx.lineTo(b.x + b.w - 2, top + 1);
        }
        ctx.stroke();
        ctx.globalAlpha = 1;

        if (b.spireH > 0) {
          const cx = b.x + b.w * 0.5;
          ctx.strokeStyle = 'rgba(180, 224, 255, 0.48)';
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(cx, top);
          ctx.lineTo(cx, top - b.spireH);
          ctx.stroke();

          if (b.hasBeacon) {
            const pulse = 0.4 + 0.6 * Math.abs(Math.sin(this.time * 1.9 + b.beaconPhase));
            ctx.fillStyle = `rgba(255, 110, 150, ${pulse})`;
            ctx.beginPath();
            ctx.arc(cx, top - b.spireH, 1.6, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        for (let j = 0; j < b.windows.length; j++) {
          const win = b.windows[j];
          if (win.ry > b.h - 4) continue;
          const shimmer = 0.45 + 0.55 * Math.sin(this.time * 0.8 + win.twinklePhase);
          ctx.fillStyle = win.warm
            ? `rgba(255, 222, 138, ${0.28 + shimmer * 0.44})`
            : `rgba(116, 234, 255, ${0.24 + shimmer * 0.42})`;
          ctx.fillRect(b.x + win.rx, top + win.ry, 2.8, 1.6);
        }
      }

      // Hover traffic streaks
      for (let i = 0; i < this.trafficStreaks.length; i++) {
        const t = this.trafficStreaks[i];
        t.x += t.speed * dt;
        if (t.speed > 0 && t.x - t.len > w) t.x = -t.len;
        if (t.speed < 0 && t.x + t.len < 0) t.x = w + t.len;

        const tailX = t.x - Math.sign(t.speed) * t.len;
        const grad = ctx.createLinearGradient(t.x, t.y, tailX, t.y);
        grad.addColorStop(0, t.color);
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(t.x, t.y);
        ctx.lineTo(tailX, t.y);
        ctx.stroke();
      }

      // Waterfront reflection
      const waterHeight = h - hy;
      const waterGrad = ctx.createLinearGradient(0, hy, 0, h);
      waterGrad.addColorStop(0, '#07122c');
      waterGrad.addColorStop(0.4, '#040a1a');
      waterGrad.addColorStop(1, '#02040c');
      ctx.fillStyle = waterGrad;
      ctx.fillRect(0, hy, w, waterHeight);

      const shoreGrad = ctx.createLinearGradient(0, hy, w, hy);
      shoreGrad.addColorStop(0, 'rgba(56, 214, 245, 0.25)');
      shoreGrad.addColorStop(0.5, 'rgba(246, 201, 103, 0.45)');
      shoreGrad.addColorStop(1, 'rgba(143, 107, 255, 0.28)');
      ctx.fillStyle = shoreGrad;
      ctx.fillRect(0, hy, w, 1.5);

      for (let i = 0; i < this.midBuildings.length; i += 2) {
        const b = this.midBuildings[i];
        const rx = b.x + b.w * 0.5;
        const refH = Math.min(b.h * 0.42, waterHeight - 4);
        const wave = Math.sin(this.time * 2.2 + i) * 2.5;
        const rGrad = ctx.createLinearGradient(rx, hy + 2, rx, hy + refH);
        rGrad.addColorStop(0, 'rgba(116, 224, 255, 0.14)');
        rGrad.addColorStop(1, 'rgba(116, 224, 255, 0)');
        ctx.fillStyle = rGrad;
        ctx.fillRect(rx - b.w * 0.28 + wave, hy + 2, b.w * 0.56, refH);
      }

      for (let i = this.waterGlows.length - 1; i >= 0; i--) {
        const g = this.waterGlows[i];
        const bands = 6;
        for (let b = 0; b < bands; b++) {
          const yPos = hy + 5 + b * (waterHeight / (bands + 1));
          const spread = g.width * (1 + b * 0.3);
          const sway = Math.sin(this.time * 5 + b * 1.4) * 6;
          const a = g.alpha * (1 - b / bands) * 0.65;
          ctx.fillStyle = `hsla(${g.hue}, 95%, 68%, ${a})`;
          ctx.fillRect(g.x - spread * 0.5 + sway, yPos, spread, 2.2);
        }
        g.alpha -= 0.015 * dt;
        if (g.alpha <= 0.01) this.waterGlows.splice(i, 1);
      }
    }

    animate(timestamp) {
      if (!this.lastTimestamp) this.lastTimestamp = timestamp;
      const dt = Math.min((timestamp - this.lastTimestamp) / 16.67, 2.5);
      this.lastTimestamp = timestamp;
      this.time += 0.016 * dt;

      this.drawSky(dt);
      this.drawCity(dt);

      requestAnimationFrame(this.animate);
    }
  }

  global.NightSkyAndCity = NightSkyAndCity;
})(window);
