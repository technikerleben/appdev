// Geräusche aus ton/*.mp3 (ElevenLabs). Bis eine Datei geladen ist, springt ein kurzer im Browser erzeugter Klang ein.
let ctx, regler, an = true;
// Alles läuft über einen Regler, damit „Ton ausschalten“ auch einen schon laufenden Klang sofort verstummen lässt
function k() { if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); regler = ctx.createGain(); regler.gain.value = +an; regler.connect(ctx.destination); } if (ctx.state === 'suspended' && !document.hidden) ctx.resume(); return ctx; }
function t(f, ab = 0, d = .3, art = 'triangle', v = .18, zu = f) {
  const c = k(), o = c.createOscillator(), g = c.createGain(), s = c.currentTime + ab;
  o.type = art; o.frequency.setValueAtTime(f, s); o.frequency.exponentialRampToValueAtTime(zu, s + d);
  g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + .01); g.gain.exponentialRampToValueAtTime(.001, s + d);
  o.connect(g).connect(regler); o.start(s); o.stop(s + d + .05);
}
export const TOENE = [523, 587, 659, 784, 880];
const ERSATZ = {
  nimm: () => { t(660, 0, .1); t(990, .08, .16); }, tuer: () => { t(110, 0, .5, 'sawtooth', .07, 190); t(70, .45, .2, 'square', .08); },
  klick: () => t(900, 0, .05, 'square', .08), riss: () => t(300, 0, .3, 'sawtooth', .08, 1200), zisch: () => t(3000, 0, .5, 'sawtooth', .03, 700),
  miau: () => { t(500, 0, .18, 'sawtooth', .06, 800); t(800, .17, .3, 'sawtooth', .06, 420); }, glocke: () => [0, .5, 1].forEach(a => { t(1320, a, 1.1); t(2640, a, .5, 'sine', .06); }),
  tick: () => [0, .5, 1, 1.5].forEach((a, i) => t(i % 2 ? 500 : 700, a, .05, 'square', .09)), schlag: ab => { t(262, ab, .9, 'sine', .2); t(524, ab, .5, 'sine', .07); },
  leier: () => t(300, 0, 1.2, 'sawtooth', .05, 90), falsch: () => t(180, 0, .3, 'square', .06, 110), schlecht: () => [0, .3, .6].forEach((a, i) => t(300 - i * 60, a, .5, 'triangle', .15)), gut: () => [523, 659, 784, 1047].forEach((f, i) => t(f, i * .14, .5)),
};
// Lautstärke je Geräusch, die Dateien selbst sind gleich laut ausgesteuert
const LAUT = { nimm: .5, tuer: .55, klick: .35, riss: .6, zisch: .5, miau: .5, glocke: .5, tick: .6, schlag: .4, leier: .5, falsch: .5, gut: .5, schlecht: .5, klingelzug: .5, spieluhr: .5, mammut: .7, schloss: .6, eistuer: .6, papier: .45, kuckuck: .5, aufzug: .5, labor: .45 };
const RAUM = ['flur', 'kueche', 'herren', 'wohn', 'musik', 'kind', 'draussen', 'labor', 'kammer'].map(r => 'raum_' + r);
// Tonhöhe der beiden Einzeltöne in Hertz, damit das Spiel sie auf TOENE stimmen kann
const GRUND = { klingelzug: 979.9, spieluhr: 979.9 };

const klang = {}, lauf = {};
const hole = n => lauf[n] ||= fetch(`ton/${n}.mp3`).then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).then(b => k().decodeAudioData(b)).then(b => klang[n] = b).catch(() => { delete lauf[n]; });
export async function ladeToene() { await Promise.all(Object.keys(LAUT).map(hole)); for (const r of RAUM) await hole(r); }

function spiele(n, ab = 0, tempo = 1) {
  const c = k(), q = c.createBufferSource(), g = c.createGain();
  q.buffer = klang[n]; q.playbackRate.value = tempo; g.gain.value = LAUT[n];
  q.connect(g).connect(regler); q.start(c.currentTime + ab);
}
const einzeln = (n, ab) => klang[n] ? spiele(n, ab) : ERSATZ[n]?.(ab);
export function ton(n, art = 'klingelzug') {
  if (!an) return;
  try {
    if (typeof n === 'number') klang[art] ? spiele(art, 0, TOENE[n] / GRUND[art]) : t(TOENE[n], 0, .5);
    else if (n === 'dreizehn') for (let i = 0; i < 13; i++) einzeln('schlag', i * .6);
    else einzeln(n);
  } catch { /* ohne Ton weiterspielen */ }
}

// Leiser Raumklang als Schleife. raumton(null) blendet ihn aus.
let soll = null, ist = null;
export async function raumton(r) {
  soll = r && 'raum_' + r;
  const n = an ? soll : null;
  if (ist?.n === n) return;
  try {
    if (ist) { const { q, g } = ist, z = ctx.currentTime; ist = null; g.gain.setTargetAtTime(0, z, .2); q.stop(z + 1.2); }
    if (!n) return;
    if (!klang[n]) await hole(n);
    // Während des Ladens kann der Raum gewechselt oder der Ton ausgeschaltet worden sein
    if (!klang[n] || !an || soll !== n || ist) return;
    const c = k(), q = c.createBufferSource(), g = c.createGain();
    q.buffer = klang[n]; q.loop = true; g.gain.value = 0; g.gain.setTargetAtTime(.5, c.currentTime, .5);
    q.connect(g).connect(regler); q.start(); ist = { n, q, g };
  } catch { /* ohne Ton weiterspielen */ }
}
export const stelleTon = v => { an = v; if (regler) regler.gain.value = +v; raumton(soll && soll.slice(5)); };
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); });
