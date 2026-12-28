// Klänge und eine leise, sich selbst weiterspinnende Melodie (Web Audio, keine Dateien)
let ac, haupt, musikAn = false, uhr = 0, naechste = 0, schritt = 0, letzte = 3;
export const ton = { klang: true, musik: true };
export function wecke() {
  if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); haupt = ac.createGain(); haupt.gain.value = 0.5; haupt.connect(ac.destination); }
  if (ac.state !== 'running') ac.resume().catch(() => {});
  if (!musikAn) { musikAn = true; naechste = ac.currentTime + 0.5; uhr = setInterval(plane, 200); }
}
export function schlafe() { if (ac?.state === 'running') ac.suspend().catch(() => {}); }
function note(f, t, dauer, laut, form = 'triangle') {
  const o = ac.createOscillator(), g = ac.createGain(); o.type = form; o.frequency.value = f;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(laut, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0005, t + dauer);
  o.connect(g).connect(haupt); o.start(t); o.stop(t + dauer + 0.05);
}
const LEITER = [0, 2, 3, 5, 7, 9, 10, 12, 14, 15, 17]; // dorisch
const BASS = [0, 0, -4, -2, 0, 3, -2, -5];
const hz = (n) => 220 * 2 ** (n / 12);
function plane() {
  if (ac.state !== 'running') return;
  if (naechste < ac.currentTime) naechste = ac.currentTime + 0.1;
  while (naechste < ac.currentTime + 0.6) {
    if (ton.musik) {
      const takt = Math.floor(schritt / 6), b = BASS[takt % 8];
      if (schritt % 6 === 0) { note(hz(b - 12), naechste, 1.8, 0.09); note(hz(b - 5), naechste + 0.02, 1.5, 0.04); }
      if (schritt % 6 === 0 || Math.random() < (takt % 8 === 7 ? 0.15 : 0.5)) { letzte = Math.max(0, Math.min(10, letzte + Math.floor(Math.random() * 5) - 2)); note(hz(LEITER[letzte]), naechste, 0.9, 0.055); }
    }
    schritt++; naechste += 0.3;
  }
}
const K = {
  bau: (t) => { for (const d of [0, 0.13, 0.26]) note(150 - d * 90, t + d, 0.09, 0.3, 'square'); },
  ware: (t) => { note(660, t, 0.12, 0.05); note(880, t + 0.06, 0.16, 0.05); },
  tipp: (t) => note(420, t, 0.05, 0.08),
  nein: (t) => { note(220, t, 0.12, 0.1); note(185, t + 0.1, 0.18, 0.1); },
  glocke: (t) => { for (const d of [0, 0.35]) { note(1046, t + d, 1.1, 0.1, 'sine'); note(1570, t + d, 0.7, 0.04, 'sine'); } },
  fest: (t) => [0, 3, 7, 12].forEach((n, i) => note(hz(n + 12), t + i * 0.11, 0.6, 0.11)),
};
export function spiel(k) { if (ac?.state === 'running' && ton.klang) K[k](ac.currentTime + 0.01); }
