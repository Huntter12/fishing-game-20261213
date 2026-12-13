// audio.js — every sound is synthesized here; no audio files, no network.
let ctx = null, muted = false;
export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return; const a = ac(); if (!a) return;
  const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, gain = 0.1, freq = 900, delay = 0) {
  if (muted) return; const a = ac(); if (!a) return;
  const t = a.currentTime + delay, len = Math.floor(a.sampleRate * dur);
  const buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource(); src.buffer = buf;
  const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
  const g = a.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(a.destination); src.start(t);
}
export const sfx = {
  cast()   { noise(0.35, 0.08, 1400); tone(520, 0.3, 'sine', 0.04, 180); },
  splash() { noise(0.28, 0.14, 700); tone(240, 0.18, 'sine', 0.07, 90); },
  plip()   { tone(880, 0.12, 'sine', 0.14, 1320); noise(0.1, 0.06, 1800); },
  strike() { tone(660, 0.14, 'triangle', 0.16, 990); noise(0.3, 0.16, 600); },
  spook()  { tone(420, 0.3, 'sine', 0.1, 160); },
  reel()   { noise(0.05, 0.05, 2600); },
  creak(tension) { tone(90 + tension * 2.2, 0.16, 'sawtooth', 0.025 + tension / 4000); },
  surge()  { tone(180, 0.4, 'sawtooth', 0.07, 320); noise(0.4, 0.1, 500); },
  snap()   { noise(0.12, 0.2, 3200); tone(1400, 0.25, 'square', 0.06, 200); },
  catchJingle(rare) { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.32, 'triangle', 0.13, null, i * 0.09));
                      if (rare) [1319, 1568].forEach((f, i) => tone(f, 0.4, 'triangle', 0.12, null, 0.38 + i * 0.11)); },
  coin()   { tone(1568, 0.1, 'square', 0.06); tone(2093, 0.22, 'square', 0.06, null, 0.07); },
  denied() { tone(196, 0.2, 'square', 0.07); tone(147, 0.28, 'square', 0.07, null, 0.12); },
  win()    { [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, 0.5, 'triangle', 0.14, null, i * 0.13)); },
  lose()   { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.5, 'triangle', 0.12, null, i * 0.16)); },
};
