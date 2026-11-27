// Synthesized WebAudio sounds only — no audio files, no network.
// Gobble, footsteps, spotted alarm, hit thud, corn chirp, dash whoosh, win jingle.
export function createAudio() {
  let context = null;
  let muted = false;
  let stepTimer = 0;

  function ensureContext() {
    if (context) return context;
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return null;
      context = new AudioContextClass();
    } catch (error) {
      context = null;
    }
    return context;
  }

  function tone(freq, duration, type, volume, when = 0, slideTo = null) {
    if (muted) return;
    const ctx = ensureContext();
    if (!ctx) return;
    try {
      if (ctx.state === 'suspended') void ctx.resume();
      const start = ctx.currentTime + when;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), start + duration);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(volume, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration + 0.05);
    } catch (error) {
      // Sound is garnish; never let it break the game.
    }
  }

  function noiseBurst(duration, volume, when = 0) {
    if (muted) return;
    const ctx = ensureContext();
    if (!ctx) return;
    try {
      const start = ctx.currentTime + when;
      const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
      const source = ctx.createBufferSource();
      const gain = ctx.createGain();
      source.buffer = buffer;
      gain.gain.setValueAtTime(volume, start);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      source.connect(gain);
      gain.connect(ctx.destination);
      source.start(start);
    } catch (error) {
      // Ignore audio failures.
    }
  }

  return {
    unlock() { ensureContext(); },
    get muted() { return muted; },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    gobble() {
      // Three descending clucks: the turkey's war cry.
      tone(520, 0.09, 'square', 0.10, 0, 380);
      tone(480, 0.09, 'square', 0.10, 0.10, 340);
      tone(620, 0.14, 'square', 0.12, 0.20, 300);
    },
    jump() { tone(300, 0.14, 'sine', 0.10, 0, 620); },
    dash() { noiseBurst(0.18, 0.14); tone(700, 0.16, 'sawtooth', 0.05, 0, 180); },
    step(delta, running) {
      if (!running) return;
      stepTimer -= delta;
      if (stepTimer <= 0) {
        stepTimer = 0.34;
        noiseBurst(0.05, 0.05);
      }
    },
    corn() { tone(880, 0.08, 'sine', 0.12, 0, 1320); tone(1320, 0.10, 'sine', 0.08, 0.07, 1760); },
    spotted() {
      tone(220, 0.16, 'sawtooth', 0.14, 0, 440);
      tone(440, 0.16, 'sawtooth', 0.12, 0.14, 220);
      tone(330, 0.22, 'sawtooth', 0.14, 0.28, 660);
    },
    hit() { noiseBurst(0.22, 0.22); tone(140, 0.25, 'triangle', 0.18, 0, 60); },
    hide() { tone(500, 0.12, 'sine', 0.08, 0, 260); },
    win() {
      const notes = [523, 659, 784, 1047, 784, 1047];
      notes.forEach((freq, i) => tone(freq, 0.22, 'triangle', 0.13, i * 0.14));
    },
    caught() {
      const notes = [392, 330, 262, 196];
      notes.forEach((freq, i) => tone(freq, 0.28, 'sawtooth', 0.10, i * 0.18));
    },
  };
}
