// Synthesized sounds only: kentongan knock, bow twang, slash, heal chime. No audio files.
let ctx = null;
export function ensureAudio() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === "suspended") ctx.resume();
}
function tone(freq, dur, type = "sine", gain = 0.12, slide = 0) {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur);
}
export const sfx = {
  select: () => tone(660, 0.07, "triangle", 0.06),
  move: () => tone(300, 0.09, "sine", 0.05, 120),
  slash: () => tone(900, 0.14, "sawtooth", 0.05, -650),
  bow: () => tone(520, 0.16, "triangle", 0.09, -300),
  hit: () => tone(140, 0.16, "square", 0.07, -60),
  miss: () => tone(1100, 0.1, "sine", 0.04, 500),
  heal: () => { tone(523, 0.18, "sine", 0.08); setTimeout(() => tone(784, 0.22, "sine", 0.08), 110); },
  kentongan: () => { tone(190, 0.22, "square", 0.1); setTimeout(() => tone(190, 0.22, "square", 0.1), 180); setTimeout(() => tone(150, 0.3, "square", 0.12), 380); },
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.3, "triangle", 0.1), i * 150)),
  lose: () => [392, 330, 262].forEach((f, i) => setTimeout(() => tone(f, 0.35, "triangle", 0.1), i * 200)),
};
