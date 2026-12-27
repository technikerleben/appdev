// Alle Geräusche entstehen im Browser, es gibt keine Tondateien.
let ctx, an = true;
export const stelleTon = v => { an = v; };
function k() { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); return ctx; }
function t(f, ab = 0, d = .3, art = 'triangle', v = .18, zu = f) {
  const c = k(), o = c.createOscillator(), g = c.createGain(), s = c.currentTime + ab;
  o.type = art; o.frequency.setValueAtTime(f, s); o.frequency.exponentialRampToValueAtTime(zu, s + d);
  g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + .01); g.gain.exponentialRampToValueAtTime(.001, s + d);
  o.connect(g).connect(c.destination); o.start(s); o.stop(s + d + .05);
}
export const TOENE = [523, 587, 659, 784, 880];
const G = {
  nimm: () => { t(660, 0, .1); t(990, .08, .16); }, tuer: () => { t(110, 0, .5, 'sawtooth', .07, 190); t(70, .45, .2, 'square', .08); },
  klick: () => t(900, 0, .05, 'square', .08), riss: () => t(300, 0, .3, 'sawtooth', .08, 1200), zisch: () => t(3000, 0, .5, 'sawtooth', .03, 700),
  miau: () => { t(500, 0, .18, 'sawtooth', .06, 800); t(800, .17, .3, 'sawtooth', .06, 420); }, glocke: () => [0, .5, 1].forEach(a => { t(1320, a, 1.1); t(2640, a, .5, 'sine', .06); }),
  tick: () => [0, .5, 1, 1.5].forEach((a, i) => t(i % 2 ? 500 : 700, a, .05, 'square', .09)), dreizehn: () => [...Array(13)].forEach((_, i) => { t(262, i * .42, .9, 'sine', .2); t(524, i * .42, .5, 'sine', .07); }),
  leier: () => t(300, 0, 1.2, 'sawtooth', .05, 90), falsch: () => t(180, 0, .3, 'square', .06, 110), schlecht: () => [0, .3, .6].forEach((a, i) => t(300 - i * 60, a, .5, 'triangle', .15)), gut: () => [523, 659, 784, 1047].forEach((f, i) => t(f, i * .14, .5)),
};
export function ton(n) { if (an) try { typeof n === 'number' ? t(TOENE[n], 0, .5) : G[n]?.(); } catch { /* ohne Ton weiterspielen */ } }
