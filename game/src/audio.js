// All sound is synthesised live: engine hum, drift squeal, item chimes,
// countdown beeps and a little marimba loop over the cove. No audio files.

export function createAudio() {
  let ctx = null;
  let master = null;
  let engineOsc = null;
  let engineGain = null;
  let muted = false;
  let musicTimer = 0;
  let noteIndex = 0;
  const MELODY = [523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 440.0,
    523.25, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 523.25];

  function ensure() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume();
      return true;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
    engineOsc = ctx.createOscillator();
    engineOsc.type = 'sawtooth';
    engineGain = ctx.createGain();
    engineGain.gain.value = 0;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 620;
    engineOsc.connect(filter).connect(engineGain).connect(master);
    engineOsc.start();
    return true;
  }

  function tone(freq, seconds, type = 'sine', volume = 0.16, slideTo = null, delay = 0) {
    if (!ctx || muted) return;
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + seconds);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    osc.connect(gain).connect(master);
    osc.start(start);
    osc.stop(start + seconds + 0.02);
  }

  return {
    unlock() { ensure(); },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.5;
      return muted;
    },
    get muted() { return muted; },
    engine(speedRatio, drifting, racing) {
      if (!ctx || !engineOsc) return;
      const target = racing && !muted ? 0.028 + speedRatio * 0.05 : 0;
      engineGain.gain.setTargetAtTime(target, ctx.currentTime, 0.08);
      engineOsc.frequency.setTargetAtTime(62 + speedRatio * 168, ctx.currentTime, 0.06);
      if (drifting && racing && Math.random() < 0.3) tone(1150 + Math.random() * 300, 0.07, 'triangle', 0.018);
    },
    music(dt, racing) {
      if (!ctx || muted || !racing) return;
      musicTimer -= dt;
      if (musicTimer <= 0) {
        musicTimer = 0.24;
        tone(MELODY[noteIndex % MELODY.length], 0.22, 'triangle', 0.045);
        if (noteIndex % 4 === 0) tone(MELODY[noteIndex % MELODY.length] / 2, 0.4, 'sine', 0.05);
        noteIndex++;
      }
    },
    beep(final) { tone(final ? 880 : 440, final ? 0.5 : 0.18, 'square', 0.1); },
    pickup() { tone(880, 0.1, 'triangle', 0.14); tone(1318, 0.16, 'triangle', 0.14, null, 0.08); },
    rouletteDone() { tone(1046, 0.12, 'triangle', 0.15); tone(1568, 0.2, 'triangle', 0.15, null, 0.09); },
    boost() { tone(300, 0.45, 'sawtooth', 0.07, 980); },
    throwIt() { tone(700, 0.25, 'sine', 0.1, 240); },
    spin() { tone(900, 0.5, 'square', 0.07, 180); },
    blocked() { tone(620, 0.2, 'sine', 0.14, 930); },
    lap() { tone(784, 0.14, 'triangle', 0.15); tone(1046, 0.22, 'triangle', 0.15, null, 0.12); },
    fanfare() {
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => tone(freq, 0.42, 'triangle', 0.16, null, i * 0.16));
    },
  };
}
