/* ==========================================================================
   js/main.js
   Clean Single-Screen Celebration Coordinator (2026 -> 2027, No Menus)
   ========================================================================== */

(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    const appShell = document.getElementById('app-shell');
    const skyCanvas = document.getElementById('sky-canvas');
    const cityCanvas = document.getElementById('city-canvas');
    const fireworksCanvas = document.getElementById('fireworks-canvas');

    function haptic(ms) {
      if (navigator && typeof navigator.vibrate === 'function') {
        try {
          navigator.vibrate(ms || 12);
        } catch (e) {
          // ignore
        }
      }
    }

    const toastEl = document.getElementById('app-toast');
    let toastTimer = null;
    function showToast(message) {
      if (!toastEl) return;
      toastEl.textContent = message;
      toastEl.classList.add('is-visible');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(function () {
        toastEl.classList.remove('is-visible');
      }, 2400);
    }

    // 1. Core Visual & Audio Engines
    const audio = new window.CinematicAudioEngine();
    const skyAndCity = new window.NightSkyAndCity(skyCanvas, cityCanvas, appShell);
    const fireworks = new window.FireworksEngine(fireworksCanvas, {
      container: appShell,
      onExplosion: function (x, y, hue, intensity) {
        skyAndCity.notifyExplosion(x, y, hue);
        audio.playFireworkBoom(intensity);
      }
    });

    // 2. Opening Animation Sequence (2026 -> 1 · 2 · 3 -> 2027)
    const opening = new window.OpeningSequence({
      container: appShell,
      onMorph: function () {
        audio.playCelebrationChime();
      },
      onComplete: function () {
        setHeroYear(2027, true);
        fireworks.setAutoLaunch(true);
        fireworks.launchSalvo(6);
        fireworks.launchConfetti(60);
      }
    });

    // 3. Live Clock in Top Bar
    const liveClockEl = document.getElementById('live-clock-pill');
    function updateClock() {
      if (!liveClockEl) return;
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      liveClockEl.textContent = `${hh}:${mm}`;
    }
    updateClock();
    setInterval(updateClock, 15000);

    // 4. Desktop Mode Switcher (Phone Frame <-> Fullscreen)
    const viewModeBtn = document.getElementById('view-mode-btn');
    const viewModeLabel = document.getElementById('view-mode-label');
    if (viewModeBtn) {
      viewModeBtn.addEventListener('click', function () {
        const isFullscreen = document.body.classList.toggle('fullscreen-mode');
        viewModeLabel.textContent = isFullscreen ? 'Mode HP' : 'Layar Penuh';
        setTimeout(function () {
          skyAndCity.resize();
          fireworks.resize();
        }, 380);
      });
    }

    // 5. Hero 2026 -> 2027 Morph + Countdown Controller
    const TARGET_2027 = new Date(2027, 0, 1, 0, 0, 0, 0).getTime();

    const heroYearEl = document.getElementById('hero-year-3d');
    const heroMorphFlareEl = document.getElementById('hero-morph-flare');
    const heroEraLabelEl = document.getElementById('hero-era-label');
    const heroChapterTitleEl = document.getElementById('hero-chapter-title');

    const daysEl = document.getElementById('cd-days');
    const hoursEl = document.getElementById('cd-hours');
    const minutesEl = document.getElementById('cd-minutes');
    const secondsEl = document.getElementById('cd-seconds');
    const statusBadgeEl = document.getElementById('countdown-status-badge');
    const statusTextEl = document.getElementById('countdown-status-text');
    const demoBtn = document.getElementById('demo-countdown-btn');
    const demoBtnLabel = document.getElementById('demo-countdown-label');

    let currentHeroYear = 2026;

    function setHeroYear(year, triggerFlare) {
      currentHeroYear = year;
      if (!heroYearEl) return;

      if (year === 2026) {
        heroYearEl.classList.remove('is-2027');
        heroYearEl.classList.add('is-2026');
        heroYearEl.setAttribute('aria-label', '2026');
        if (heroEraLabelEl) heroEraLabelEl.textContent = 'GOODBYE 2026';
        if (heroChapterTitleEl) heroChapterTitleEl.textContent = 'MENUJU TAHUN BARU 2027';
        if (heroMorphFlareEl) heroMorphFlareEl.classList.remove('burst');
      } else {
        heroYearEl.classList.remove('is-2026');
        heroYearEl.classList.add('is-2027');
        heroYearEl.setAttribute('aria-label', '2027');
        if (heroEraLabelEl) heroEraLabelEl.textContent = 'WELCOME 2027';
        if (heroChapterTitleEl) heroChapterTitleEl.textContent = 'THE NEXT CHAPTER';

        if (triggerFlare && heroMorphFlareEl) {
          heroMorphFlareEl.classList.remove('burst');
          void heroMorphFlareEl.offsetWidth;
          heroMorphFlareEl.classList.add('burst');
        }
      }
    }

    // Start first open on 2026 -> 3s live countdown -> morphs into Tahun Baru 2027!
    let demoTargetTime = Date.now() >= TARGET_2027 ? Date.now() + 3600 : null;
    let isInitialLaunchTransition = demoTargetTime !== null;
    let celebrationTriggered = false;
    const prevValues = { days: null, hours: null, minutes: null, seconds: null };

    setHeroYear(2026, false);
    fireworks.setAutoLaunch(true);

    function pad2(num) {
      return String(Math.max(0, Math.floor(num))).padStart(2, '0');
    }

    function updateDigit(el, key, formatted) {
      if (prevValues[key] !== formatted) {
        el.textContent = formatted;
        el.classList.remove('tick');
        void el.offsetWidth;
        el.classList.add('tick');
        prevValues[key] = formatted;
      }
    }

    function triggerMidnightCelebration() {
      if (celebrationTriggered) return;
      celebrationTriggered = true;

      haptic(45);
      setHeroYear(2027, true);
      document.body.classList.add('midnight-celebration');
      statusBadgeEl.classList.add('is-celebrating');
      statusTextEl.textContent = 'HAPPY NEW YEAR 2027 ✨';

      audio.playCelebrationChime();
      fireworks.intensityMode = 'finale';
      fireworks.launchGrandFinale();
      showToast('🎆 WELCOME 2027! A New Chapter Begins!');

      setTimeout(function () {
        fireworks.intensityMode = 'normal';
        document.body.classList.remove('midnight-celebration');
      }, 6500);
    }

    function updateCountdown() {
      const now = Date.now();
      const activeTarget = demoTargetTime !== null ? demoTargetTime : TARGET_2027;
      const diff = activeTarget - now;

      if (diff <= 0) {
        updateDigit(daysEl, 'days', '00');
        updateDigit(hoursEl, 'hours', '00');
        updateDigit(minutesEl, 'minutes', '00');
        updateDigit(secondsEl, 'seconds', '00');

        statusBadgeEl.classList.add('is-celebrating');
        statusTextEl.textContent = 'HAPPY NEW YEAR 2027 ✨';

        if (demoTargetTime !== null) {
          demoTargetTime = null;
          isInitialLaunchTransition = false;
          demoBtn.classList.remove('is-active');
          demoBtnLabel.textContent = 'Demo 10s';
          triggerMidnightCelebration();
        } else {
          if (currentHeroYear !== 2027) setHeroYear(2027, true);
          if (!celebrationTriggered && now - TARGET_2027 < 15000) {
            triggerMidnightCelebration();
          }
        }
        return;
      }

      if (currentHeroYear !== 2026) setHeroYear(2026, false);

      const totalSeconds = Math.ceil(diff / 1000);
      const days = Math.floor(totalSeconds / 86400);
      const hours = Math.floor((totalSeconds % 86400) / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;

      updateDigit(daysEl, 'days', days >= 100 ? String(days) : pad2(days));
      updateDigit(hoursEl, 'hours', pad2(hours));
      updateDigit(minutesEl, 'minutes', pad2(minutes));
      updateDigit(secondsEl, 'seconds', pad2(seconds));

      statusBadgeEl.classList.remove('is-celebrating');
      statusTextEl.textContent = isInitialLaunchTransition
        ? '2026 → TAHUN BARU 2027'
        : demoTargetTime !== null
          ? 'FINAL 10 SECONDS · 2026 → 2027'
          : 'COUNTDOWN TO 2027';
    }

    updateCountdown();
    setInterval(updateCountdown, 200);

    demoBtn.addEventListener('click', function () {
      haptic(15);
      if (demoTargetTime !== null && !isInitialLaunchTransition) {
        demoTargetTime = null;
        demoBtn.classList.remove('is-active');
        demoBtnLabel.textContent = 'Demo 10s';
        setHeroYear(2027, false);
        updateCountdown();
        return;
      }

      isInitialLaunchTransition = false;
      celebrationTriggered = false;
      setHeroYear(2026, false);
      demoTargetTime = Date.now() + 10500;
      demoBtn.classList.add('is-active');
      demoBtnLabel.textContent = 'Batal';
      showToast('⏱️ 2026 → Hitung mundur 10 detik menuju 2027!');
      updateCountdown();
    });

    // 6. Top Bar Quick Controls (Music, Replay Intro, Fireworks)
    const musicBtn = document.getElementById('music-toggle-btn');
    const musicLabel = document.getElementById('music-label');

    musicBtn.addEventListener('click', async function () {
      haptic(12);
      const playing = await audio.toggle();
      musicBtn.classList.toggle('is-playing', playing);
      musicBtn.setAttribute('aria-pressed', String(playing));
      musicLabel.textContent = playing ? 'On' : 'Off';
      showToast(playing ? '🎵 Musik latar sinematik aktif' : '🔇 Musik latar dimatikan');
    });

    document.getElementById('replay-intro-btn').addEventListener('click', function () {
      haptic(15);
      fireworks.setAutoLaunch(false);
      opening.play();
    });

    document.getElementById('finale-btn').addEventListener('click', function () {
      haptic(20);
      fireworks.launchSalvo(7);
      fireworks.launchConfetti(45);
      audio.playCelebrationChime();
    });

    // 7. Tap / Click Anywhere in Night Sky to Launch Fireworks
    appShell.addEventListener('pointerdown', function (e) {
      if (document.body.classList.contains('intro-active')) return;
      if (e.target && e.target.closest('button, a, .app-topbar, .message-card')) return;

      const rect = appShell.getBoundingClientRect();
      const localX = e.clientX - rect.left;
      const localY = Math.min(e.clientY - rect.top, rect.height * 0.68);
      fireworks.launchTo(localX, localY);
    });

    // 8. Subtle 3D Tilt Parallax on Hero Display
    const heroCard = document.getElementById('hero-3d-card');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (heroCard && !prefersReducedMotion) {
      appShell.addEventListener('mousemove', function (e) {
        if (document.body.classList.contains('intro-active')) return;
        const rect = appShell.getBoundingClientRect();
        const normX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        const normY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
        heroCard.style.transform = `perspective(900px) rotateX(${(-normY * 6).toFixed(2)}deg) rotateY(${(normX * 8).toFixed(2)}deg)`;
      });

      appShell.addEventListener('mouseleave', function () {
        heroCard.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg)';
      });
    }

    // 9. Register Service Worker only on HTTPS (avoids stale dev cache on localhost)
    if ('serviceWorker' in navigator) {
      if (location.protocol === 'https:') {
        navigator.serviceWorker.register('./sw.js').catch(function () {});
      } else if (location.hostname === 'localhost' || location.hostname === '127.0.0.1') {
        navigator.serviceWorker.getRegistrations().then(function (regs) {
          regs.forEach(function (reg) { reg.unregister(); });
        }).catch(function () {});
      }
    }
  });
})();
