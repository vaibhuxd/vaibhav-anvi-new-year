/* ==========================================================================
   New Year's Midnight Countdown Engine & Soft Rose-Gold Celebration Canvas
   Automatically counts down to the upcoming local Jan 1, 00:00:00.
   Supports Jan 1-7 celebration window + hidden URL preview params for testing:
     ?countdown=5         (live 5-second countdown to midnight)
     ?simulateMidnight=1  (immediately at midnight reveal state)
   ========================================================================== */

(function (global) {
  let targetTime = null;
  let newYearNumber = 2027;
  let isUnlocked = false;
  let tickInterval = null;
  let unlockListeners = [];
  let celebrationStarted = false;

  function pad(n) {
    return String(Math.max(0, Math.floor(n))).padStart(2, '0');
  }

  function computeInitialTarget() {
    const params = new URLSearchParams(window.location.search);
    const now = new Date();

    // Preview hook 1: ?simulateMidnight=1
    if (params.get('simulateMidnight') === '1') {
      newYearNumber = now.getMonth() === 0 ? now.getFullYear() : now.getFullYear() + 1;
      targetTime = new Date(now.getTime() - 1000);
      isUnlocked = true;
      return;
    }

    // Preview hook 2: ?countdown=N (watch the final N seconds strike midnight live!)
    const cdSec = parseInt(params.get('countdown') || '', 10);
    if (!Number.isNaN(cdSec) && cdSec > 0 && cdSec <= 300) {
      newYearNumber = now.getMonth() === 0 ? now.getFullYear() : now.getFullYear() + 1;
      targetTime = new Date(now.getTime() + cdSec * 1000);
      isUnlocked = false;
      return;
    }

    // Real clock logic: if already Jan 1 - Jan 7, New Year midnight has arrived!
    if (now.getMonth() === 0 && now.getDate() <= 7) {
      newYearNumber = now.getFullYear();
      targetTime = new Date(now.getFullYear(), 0, 1, 0, 0, 0, 0);
      isUnlocked = true;
      return;
    }

    // Otherwise count down to upcoming Jan 1, 00:00:00 local time
    newYearNumber = now.getFullYear() + 1;
    targetTime = new Date(newYearNumber, 0, 1, 0, 0, 0, 0);
    isUnlocked = now.getTime() >= targetTime.getTime();
  }

  function updateDisplays() {
    const now = Date.now();
    const diff = Math.max(0, targetTime.getTime() - now);

    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    const secs = Math.floor((diff % 60000) / 1000);

    const elDays = document.getElementById('cd-days');
    const elHours = document.getElementById('cd-hours');
    const elMins = document.getElementById('cd-mins');
    const elSecs = document.getElementById('cd-secs');
    const gateShort = document.getElementById('gate-cd-short');
    const gatePill = document.getElementById('gate-countdown-pill');
    const vaultLine = document.getElementById('vault-countdown-line');
    const statusDot = document.getElementById('cd-status-dot');
    const liveBanner = document.getElementById('midnight-live-banner');
    const cdTargetLabel = document.getElementById('cd-target-label');
    const cdDateCaption = document.getElementById('cd-date-caption');
    const cdRomanticNote = document.getElementById('cd-romantic-note');

    if (cdTargetLabel) cdTargetLabel.textContent = isUnlocked ? `HAPPY NEW YEAR ${newYearNumber}` : `COUNTDOWN TO ${newYearNumber}`;
    if (cdDateCaption) cdDateCaption.textContent = `01.01.${newYearNumber} · 00:00:00`;

    if (elDays) elDays.textContent = pad(days);
    if (elHours) elHours.textContent = pad(hours);
    if (elMins) elMins.textContent = pad(mins);
    if (elSecs) elSecs.textContent = pad(secs);

    const shortStr = days > 0
      ? `${days}D ${pad(hours)}:${pad(mins)}:${pad(secs)}`
      : `${pad(hours)}:${pad(mins)}:${pad(secs)}`;

    if (diff === 0) {
      if (cdTargetLabel) cdTargetLabel.textContent = `HAPPY NEW YEAR ${newYearNumber}`;
      if (gatePill) gatePill.innerHTML = `HAPPY NEW YEAR <strong>${newYearNumber} ♥</strong>`;
      if (statusDot) {
        statusDot.textContent = 'SEALS UNLOCKED ♥';
        statusDot.classList.add('unlocked');
      }
      if (cdRomanticNote) cdRomanticNote.textContent = `happy ${newYearNumber}, vaibhav & anvi — open the midnight vault ♥`;
      if (liveBanner) liveBanner.classList.add('show');
      if (vaultLine) vaultLine.textContent = `MIDNIGHT HAS ARRIVED · ${newYearNumber} SEALS READY`;

      if (!isUnlocked) {
        isUnlocked = true;
        triggerMidnightCelebration();
        unlockListeners.forEach((fn) => fn(newYearNumber, true));
      } else if (!celebrationStarted) {
        triggerMidnightCelebration();
      }
    } else {
      if (gateShort) gateShort.textContent = shortStr;
      if (vaultLine) vaultLine.textContent = `THE SEALS BREAK AUTOMATICALLY AT MIDNIGHT · ${shortStr} REMAINING`;
    }
  }

  // Soft vintage champagne-gold & blush starlight particles when midnight hits
  function triggerMidnightCelebration() {
    if (celebrationStarted) return;
    celebrationStarted = true;

    const canvas = document.getElementById('midnight-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.classList.add('active');
    if (global.ARCHIVE_AUDIO) {
      global.ARCHIVE_AUDIO.playMidnightFanfare();
    }

    const palette = ['#e998a1', '#f7eee3', '#e7c9af', '#f2c89b', '#d98a92'];
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize);

    const particles = Array.from({ length: 68 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height - height * 0.4,
      r: 1.8 + Math.random() * 3.6,
      vx: (Math.random() - 0.5) * 0.55,
      vy: 0.45 + Math.random() * 1.1,
      alpha: 0.35 + Math.random() * 0.55,
      color: palette[Math.floor(Math.random() * palette.length)],
      twinkle: Math.random() * Math.PI * 2,
      shape: Math.random() > 0.72 ? 'spark' : 'dot'
    }));

    let frameCount = 0;
    function draw() {
      ctx.clearRect(0, 0, width, height);
      frameCount++;

      particles.forEach((p) => {
        p.x += p.vx + Math.sin(frameCount * 0.015 + p.twinkle) * 0.25;
        p.y += p.vy;
        p.twinkle += 0.04;

        if (p.y > height + 12) {
          p.y = -10;
          p.x = Math.random() * width;
        }
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        const a = p.alpha * (0.65 + 0.35 * Math.sin(p.twinkle));
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = p.color;

        if (p.shape === 'spark') {
          ctx.translate(p.x, p.y);
          ctx.beginPath();
          const s = p.r * 1.7;
          ctx.moveTo(0, -s);
          ctx.lineTo(s * 0.28, -s * 0.28);
          ctx.lineTo(s, 0);
          ctx.lineTo(s * 0.28, s * 0.28);
          ctx.lineTo(0, s);
          ctx.lineTo(-s * 0.28, s * 0.28);
          ctx.lineTo(-s, 0);
          ctx.lineTo(-s * 0.28, -s * 0.28);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });

      requestAnimationFrame(draw);
    }

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      requestAnimationFrame(draw);
    }
  }

  function init() {
    computeInitialTarget();
    updateDisplays();
    if (tickInterval) clearInterval(tickInterval);
    tickInterval = setInterval(updateDisplays, 500);
  }

  function onUnlock(fn) {
    unlockListeners.push(fn);
    if (isUnlocked) fn(newYearNumber, false);
  }

  function getStatus() {
    return {
      isUnlocked,
      newYearNumber,
      targetTime
    };
  }

  global.ARCHIVE_COUNTDOWN = {
    init,
    onUnlock,
    getStatus
  };
})(window);
