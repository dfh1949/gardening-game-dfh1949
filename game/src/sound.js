// Tiny sounds, synthesized with the Web Audio API — no audio files, nothing to download.
// A soft thup for planting, a falling trickle for watering, a bright two-note chime for
// harvesting, a coin ding for selling, and a low buzz when something cannot be done.

export function createSound() {
  let context = null;

  function ensure() {
    if (context) return context;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    } catch {
      context = null;
    }
    return context;
  }

  function tone(frequency, duration, type, gain, when = 0) {
    const ctx = ensure();
    if (!ctx) return;
    const start = ctx.currentTime + when;
    const oscillator = ctx.createOscillator();
    const envelope = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    envelope.gain.setValueAtTime(0, start);
    envelope.gain.linearRampToValueAtTime(gain, start + 0.01);
    envelope.gain.exponentialRampToValueAtTime(0.001, start + duration);
    oscillator.connect(envelope);
    envelope.connect(ctx.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.05);
  }

  return {
    /** Call once from a user gesture so the browser lets audio play. */
    unlock() {
      const ctx = ensure();
      if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    },
    plant() {
      tone(180, 0.12, 'sine', 0.25);
      tone(90, 0.15, 'triangle', 0.2, 0.02);
    },
    water() {
      tone(900, 0.25, 'sine', 0.12);
      tone(600, 0.3, 'sine', 0.1, 0.08);
      tone(420, 0.35, 'sine', 0.08, 0.16);
    },
    harvest() {
      tone(660, 0.12, 'triangle', 0.22);
      tone(880, 0.2, 'triangle', 0.22, 0.09);
    },
    sell() {
      tone(1180, 0.1, 'sine', 0.2);
      tone(1560, 0.25, 'sine', 0.18, 0.08);
    },
    day() {
      tone(520, 0.15, 'triangle', 0.15);
      tone(780, 0.25, 'triangle', 0.15, 0.12);
    },
    fail() {
      tone(140, 0.18, 'sawtooth', 0.08);
    },
  };
}
