// Every sound is synthesised with WebAudio: soft chimes for a find, a low
// buzz for a mistake, a little fanfare when a picture is cleared. Guarded
// throughout — a browser without audio simply plays silently.

export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (muted) return null;
    try {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
      }
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    } catch {
      return null;
    }
  }

  function tone(freq, at, dur, type = 'sine', gain = 0.16) {
    const ac = ensure();
    if (!ac) return;
    try {
      const osc = ac.createOscillator();
      const amp = ac.createGain();
      const t0 = ac.currentTime + at;
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      amp.gain.setValueAtTime(0, t0);
      amp.gain.linearRampToValueAtTime(gain, t0 + 0.015);
      amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(amp).connect(ac.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.05);
    } catch {
      /* silent */
    }
  }

  return {
    get muted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    click() {
      tone(660, 0, 0.09, 'triangle', 0.08);
    },
    found(streak = 1) {
      const base = 587 * Math.pow(2, Math.min(streak - 1, 7) / 12);
      tone(base, 0, 0.22, 'sine', 0.16);
      tone(base * 1.5, 0.07, 0.3, 'sine', 0.14);
      tone(base * 2, 0.14, 0.34, 'triangle', 0.08);
    },
    mistake() {
      tone(164, 0, 0.24, 'sawtooth', 0.07);
      tone(155, 0.02, 0.24, 'sawtooth', 0.06);
    },
    hint() {
      tone(1175, 0, 0.18, 'sine', 0.1);
      tone(1568, 0.09, 0.24, 'sine', 0.09);
    },
    levelDone() {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.4, 'triangle', 0.14));
    },
    win() {
      [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.14, 0.5, 'triangle', 0.15));
    },
    timeUp() {
      [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.36, 'triangle', 0.12));
    },
  };
}
