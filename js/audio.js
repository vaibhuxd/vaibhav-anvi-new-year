/* ==========================================================================
   Gentle Ambient Music-Box Audio & Tactile Wax-Seal Chimes (Web Audio API)
   Zero external audio dependencies; activates softly only when user toggles SOUND
   ========================================================================== */

(function (global) {
  let ctx = null;
  let isPlaying = false;
  let chordTimer = null;
  let stepIndex = 0;

  // Warm nostalgic major-7th / add9 music-box chord progression (Fmaj7 -> Dm9 -> Bbmaj7 -> C6)
  const CHORDS = [
    [349.23, 440.0, 523.25, 659.25],
    [293.66, 349.23, 440.0, 587.33],
    [233.08, 349.23, 440.0, 523.25],
    [261.63, 329.63, 392.0, 440.0]
  ];

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playNote(freq, delay, duration, peakGain) {
    const audioCtx = ensureContext();
    if (!audioCtx) return;
    const now = audioCtx.currentTime + delay;

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  function playNextChord() {
    if (!isPlaying) return;
    const chord = CHORDS[stepIndex % CHORDS.length];
    stepIndex++;
    chord.forEach((freq, idx) => {
      playNote(freq, idx * 0.18, 3.2, 0.022);
    });
  }

  function toggleAmbient() {
    if (!ensureContext()) return false;
    isPlaying = !isPlaying;

    if (isPlaying) {
      playNextChord();
      chordTimer = setInterval(playNextChord, 3800);
    } else if (chordTimer) {
      clearInterval(chordTimer);
      chordTimer = null;
    }

    document.querySelectorAll('[data-sound-toggle]').forEach((btn) => {
      btn.classList.toggle('on', isPlaying);
      btn.setAttribute('aria-pressed', String(isPlaying));
    });
    return isPlaying;
  }

  function playSealChime() {
    if (!isPlaying) return;
    playNote(523.25, 0, 0.9, 0.035);
    playNote(659.25, 0.12, 1.1, 0.032);
    playNote(783.99, 0.24, 1.4, 0.03);
  }

  function playMidnightFanfare() {
    if (!isPlaying) return;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((n, i) => playNote(n, i * 0.16, 2.2, 0.04));
  }

  global.ARCHIVE_AUDIO = {
    toggleAmbient,
    playSealChime,
    playMidnightFanfare
  };
})(window);
