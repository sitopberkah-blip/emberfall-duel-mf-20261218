// Tiny WebAudio synth: every sound is made here, no audio files ship.
// A soft pluck for playing a card, a thud for combat, a chime for chains.

let context = null;
let muted = false;

function ensureContext() {
  if (!context) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (AudioCtor) context = new AudioCtor();
  }
  if (context && context.state === "suspended") context.resume();
  return context;
}

function tone(frequency, seconds, type, gain, slideTo) {
  if (muted) return;
  const ctx = ensureContext();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  const now = ctx.currentTime;
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, now);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + seconds);
  amp.gain.setValueAtTime(gain, now);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
  osc.connect(amp).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + seconds + 0.02);
}

export function playCardSound() { tone(520, 0.16, "triangle", 0.12, 780); }
export function chainSound() { tone(880, 0.2, "sine", 0.14, 1320); setTimeout(() => tone(1174, 0.22, "sine", 0.1), 70); }
export function strikeSound() { tone(150, 0.22, "sawtooth", 0.1, 60); }
export function hurtSound() { tone(220, 0.3, "square", 0.07, 110); }
export function winSound() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.4, "triangle", 0.13), i * 130)); }
export function lossSound() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.45, "triangle", 0.12), i * 160)); }
export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }
