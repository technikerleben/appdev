// Geräusche, direkt im Browser erzeugt. Für den Testraum reicht das, Dateien sind nicht nötig.
let ctx, aus, rausch, an = true;
export const setzeTon = x => { an = x; if (aus) aus.gain.value = x ? 0.7 : 0; };
export function wecke() {
  if (!ctx) {
    const A = globalThis.AudioContext || globalThis.webkitAudioContext; if (!A) return;
    ctx = new A(); aus = ctx.createGain(); aus.gain.value = an ? 0.7 : 0; aus.connect(ctx.destination);
    rausch = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = rausch.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') ctx.resume();
}
export const ruhe = () => { if (ctx?.state === 'running') ctx.suspend(); };
function huelle(laut, dauer, ein = 0.004) { const g = ctx.createGain(), t = ctx.currentTime; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(laut, t + ein); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer); g.connect(aus); return g; }
function pfeif(f, f2, dauer, laut, form = 'sine', ab = 0) { const o = ctx.createOscillator(), t = ctx.currentTime + ab; o.type = form; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + dauer); const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(laut, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer); o.connect(g).connect(aus); o.start(t); o.stop(t + dauer); }
function zisch(f, f2, dauer, laut, guete = 1, ein = 0.004) { const q = ctx.createBufferSource(), b = ctx.createBiquadFilter(), t = ctx.currentTime; q.buffer = rausch; q.loop = true; b.type = 'bandpass'; b.Q.value = guete; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(f2, t + dauer); q.connect(b).connect(huelle(laut, dauer, ein)); q.start(t, Math.random()); q.stop(t + dauer); }
let letzter = 0;
export function spiele(art, o = {}) {
  if (!ctx || !an || ctx.state !== 'running') return;
  if (art === 'stoss') {
    if (ctx.currentTime - letzter < 0.03) return; letzter = ctx.currentTime;
    const l = Math.min(1, o.tempo / 12) * (o.nah ?? 1), f = o.stoff === 'metall' ? 70 : o.kg > 10 ? 130 : o.stoff === 'ball' ? 320 : 420;
    pfeif(f, f * 0.55, o.kg > 10 ? 0.22 : 0.09, 0.5 * l); zisch(f * 5, f * 2, 0.07, 0.35 * l, 0.8); if (o.stoff === 'metall') pfeif(610, 590, 0.5, 0.09 * l, 'triangle');
  } else if (art === 'schwerkraft') { o.an ? zisch(900, 160, 0.7, 0.35, 1.2, 0.12) : zisch(200, 1100, 0.9, 0.22, 1.4, 0.2); pfeif(o.an ? 180 : 90, o.an ? 70 : 210, 0.6, 0.18); }
  else if (art === 'knopf') { pfeif(700, 420, 0.06, 0.25, 'square'); zisch(2400, 1200, 0.04, 0.3); }
  else if (art === 'hebel') { zisch(900, 400, 0.14, 0.5, 3); pfeif(150, 90, 0.16, 0.4); }
  else if (art === 'schalter' || art === 'klack') { zisch(1600, 700, 0.05, 0.45, 2); pfeif(240, 160, 0.08, 0.3); }
  else if (art === 'nehmen') pfeif(300, 380, 0.07, 0.12);
  else if (art === 'ablegen') pfeif(340, 260, 0.07, 0.1);
  else if (art === 'wurf') zisch(500, 1500, 0.18, 0.25, 1, 0.03);
  else if (art === 'ball') pfeif(260, 720, 0.1, 0.22);
  else if (art === 'tick') pfeif(1200, 1150, 0.03, 0.12, 'square');
  else if (art === 'geloest') [523, 659, 784, 1047].forEach((f, i) => pfeif(f, f, 0.5, 0.16, 'triangle', i * 0.09));
}
