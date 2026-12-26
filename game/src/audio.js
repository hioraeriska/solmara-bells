// SOLMARA audio: tiny WebAudio synth, no files, mutable.
let ctx = null;
export const audioState = { muted: false, volume: 0.7 };

function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, slideTo) {
  if (audioState.muted) return;
  const ac = ensure();
  if (!ac) return;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type || 'sine';
  o.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
  g.gain.setValueAtTime((gain || 0.12) * audioState.volume, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
  o.connect(g).connect(ac.destination);
  o.start(); o.stop(ac.currentTime + dur);
}

export const sfx = {
  swing: () => tone(620, 0.12, 'triangle', 0.06, 180),
  hit: () => tone(160, 0.15, 'square', 0.08, 70),
  hurt: () => tone(220, 0.2, 'sawtooth', 0.07, 110),
  coin: () => { tone(990, 0.09, 'sine', 0.09); setTimeout(() => tone(1320, 0.14, 'sine', 0.09), 70); },
  bell: () => { tone(523, 1.4, 'sine', 0.16); tone(784, 1.1, 'sine', 0.08); tone(1046, 0.8, 'sine', 0.05); },
  quest: () => { tone(659, 0.14, 'triangle', 0.1); setTimeout(() => tone(880, 0.2, 'triangle', 0.1), 110); },
  level: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.1), i * 110)),
  splash: () => tone(300, 0.25, 'sine', 0.05, 120),
  glide: () => tone(440, 0.6, 'sine', 0.05, 880),
  death: () => tone(392, 0.9, 'triangle', 0.1, 98),
  win: () => [523, 659, 784, 1046, 1318].forEach((f, i) => setTimeout(() => tone(f, 0.4, 'triangle', 0.12), i * 160)),
  talk: () => tone(740, 0.07, 'sine', 0.05),
};
