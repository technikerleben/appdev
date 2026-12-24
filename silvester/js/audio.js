// Musik und Geräusche werden im Browser erzeugt (Web Audio API). Keine Lizenzfragen.
// Melodie: „Auld Lang Syne“ (traditionell, schottisch, gemeinfrei).

let ctx = null, master, sfxBus, musicBus, voiceBus, musicMute, sfxMute, verb, noise;
let musicOn = false, musicTimer = null, grandTimer = null;
let sfxOn = true, musicEnabled = true, voiceOn = true;

const NOTE = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
const hz = (n) => {
  const m = n.match(/^([A-G]#?)(\d)$/);
  return 440 * Math.pow(2, (NOTE[m[1]] + (+m[2] + 1) * 12 - 69) / 12);
};

export function initAudio(fireworkSound = 'feuerwerk') {
  if (ctx) { ctx.resume(); return; }
  document.addEventListener('visibilitychange', () => { if (document.hidden) ctx.suspend(); else ctx.resume(); });
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
  // Drei getrennte Kanäle mit eigenem Schalter: Musik, Geräusche, Stimmen
  musicMute = ctx.createGain(); musicMute.gain.value = musicEnabled ? 1 : 0; musicMute.connect(master);
  sfxMute = ctx.createGain(); sfxMute.gain.value = sfxOn ? 1 : 0; sfxMute.connect(master);
  voiceBus = ctx.createGain(); voiceBus.gain.value = voiceOn ? 1.1 : 0; voiceBus.connect(master);
  sfxBus = ctx.createGain(); sfxBus.gain.value = 0.8; sfxBus.connect(sfxMute);
  musicBus = ctx.createGain(); musicBus.gain.value = 0.18; musicBus.connect(musicMute);
  // Hall
  verb = ctx.createConvolver();
  const len = ctx.sampleRate * 2.6, ir = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = ir.getChannelData(c);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
  }
  verb.buffer = ir;
  const vg = ctx.createGain(); vg.gain.value = 0.35; verb.connect(vg); vg.connect(master);
  musicMute.connect(verb);
  const sv = ctx.createGain(); sv.gain.value = 0.25; sfxMute.connect(sv); sv.connect(verb);
  loadSamples(fireworkSound);
  noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const nd = noise.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
}

const fade = (node, v) => { if (ctx && node) node.gain.setTargetAtTime(v, ctx.currentTime, 0.05); };
export function setMusic(on) { musicEnabled = on; fade(musicMute, on ? 1 : 0); }
export function setSfx(on) { sfxOn = on; fade(sfxMute, on ? 1 : 0); }
export function setVoice(on) { voiceOn = on; fade(voiceBus, on ? 1.1 : 0); if (!on) stopVoiceAudio(); }

// ---------- Bausteine ----------
function env(g, t, a, peak, d) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
}
function tone(freq, t, dur, { type = 'sine', vol = 0.3, attack = 0.005, dest = sfxBus, glideTo = null } = {}) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, t + dur);
  env(g, t, attack, vol, dur);
  o.connect(g); g.connect(dest); o.start(t); o.stop(t + attack + dur + 0.05);
  return o;
}
function burst(t, dur, { type = 'highpass', freq = 2000, q = 1, vol = 0.3, attack = 0.002, dest = sfxBus, sweepTo = null } = {}) {
  const s = ctx.createBufferSource(); s.buffer = noise;
  const f = ctx.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
  if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t + dur);
  const g = ctx.createGain(); env(g, t, attack, vol, dur);
  s.connect(f); f.connect(g); g.connect(dest);
  s.start(t, Math.random()); s.stop(t + attack + dur + 0.05);
}
// Spieluhr-Ton
function tine(freq, t, vol = 0.25, dest = musicBus) {
  tone(freq, t, 1.6, { vol, dest });
  tone(freq * 2, t, 0.7, { vol: vol * 0.35, dest });
  tone(freq * 5.4, t, 0.18, { vol: vol * 0.12, dest });
}
// weicher Bläser-/Orgelton für das Finale
function horn(freq, t, dur, vol, dest) {
  [1, 2, 3].forEach((k, i) => tone(freq * k, t, dur, { type: i ? 'sine' : 'triangle', vol: vol / (k * 1.4), attack: 0.06, dest }));
}
const now = () => ctx.currentTime + 0.02;
const ok = () => ctx && sfxOn && ctx.state === 'running';

// ---------- Auld Lang Syne ----------
// [Note, Länge in Achteln], Takt = 8 Achtel. Auftakt 2 Achtel.
const AULD = [
  ['C4', 2],
  ['F4', 3], ['F4', 1], ['F4', 2], ['A4', 2], ['G4', 3], ['F4', 1], ['G4', 2], ['A4', 2],
  ['F4', 3], ['F4', 1], ['A4', 2], ['C5', 2], ['D5', 6], ['D5', 2],
  ['C5', 3], ['A4', 1], ['A4', 2], ['F4', 2], ['G4', 3], ['F4', 1], ['G4', 2], ['A4', 2],
  ['F4', 3], ['D4', 1], ['D4', 2], ['C4', 2], ['F4', 6], ['D5', 2],
  ['C5', 3], ['A4', 1], ['A4', 2], ['F4', 2], ['G4', 3], ['F4', 1], ['G4', 2], ['D5', 2],
  ['C5', 3], ['A4', 1], ['A4', 2], ['C5', 2], ['D5', 6], ['F5', 2],
  ['C5', 3], ['A4', 1], ['A4', 2], ['F4', 2], ['G4', 3], ['F4', 1], ['G4', 2], ['A4', 2],
  ['F4', 3], ['D4', 1], ['D4', 2], ['C4', 2], ['F4', 8],
];
// Ein Basston je Takt (nach dem Auftakt)
const AULD_BASS = ['F2', 'C3', 'F2', 'A#2', 'F2', 'C3', 'D3', 'F2', 'F2', 'C3', 'F2', 'A#2', 'F2', 'C3', 'A#2', 'F2'];

function playMelody(mel, t0, unit, fn) {
  let t = t0;
  for (const [n, l] of mel) { fn(hz(n), t, l * unit); t += l * unit; }
  return t;
}

export function startMusic() {
  if (!ctx || musicOn) return;
  musicOn = true;
  const loop = () => {
    if (!musicOn) return;
    if (ctx.state !== 'running') { musicTimer = setTimeout(loop, 1000); return; } // pausiert: nichts aufstauen
    const unit = 0.3, t0 = now() + 0.1;
    const end = playMelody(AULD, t0, unit, (f, t) => tine(f, t, 0.22, musicBus));
    const bar0 = t0 + 2 * unit;
    AULD_BASS.forEach((b, i) => {
      const t = bar0 + i * 8 * unit;
      tone(hz(b), t, 2.0, { vol: 0.12, dest: musicBus, attack: 0.05 });
      tone(hz(b) * 1.5, t + 4 * unit, 1.4, { vol: 0.07, dest: musicBus, attack: 0.05 });
    });
    musicTimer = setTimeout(loop, (end - ctx.currentTime + 6) * 1000);
  };
  loop();
}
export function stopMusic() {
  musicOn = false; clearTimeout(musicTimer);
  if (ctx) { musicBus.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.4); setTimeout(() => musicBus.gain.setTargetAtTime(0.18, ctx.currentTime, 0.1), 3000); }
}
// Feierliche Fassung fürs Finale: schneller, voller, mit Bass. Gibt die Dauer in Sekunden zurück.
export function grandAuld() {
  if (!ctx) return 0;
  clearTimeout(grandTimer);
  const unit = 0.23, t0 = now() + 0.1;
  const end = playMelody(AULD, t0, unit, (f, t, d) => { horn(f, t, Math.max(0.25, d * 0.95), 0.28, musicBus); tine(f * 2, t, 0.12, musicBus); });
  const bar0 = t0 + 2 * unit;
  AULD_BASS.forEach((b, i) => {
    const t = bar0 + i * 8 * unit;
    horn(hz(b), t, 8 * unit * 0.95, 0.22, musicBus);
  });
  musicBus.gain.setTargetAtTime(0.3, ctx.currentTime, 0.2);
  return end - t0;
}

export function duckMusic(on) {
  if (ctx && musicOn) musicBus.gain.setTargetAtTime(on ? 0.06 : 0.18, ctx.currentTime, 0.3);
}

// ---------- Aufgenommene Geräusche (assets/audio/sfx), sonst Synthese als Rückfall ----------
const sampleBuf = {};
function loadSamples(fireworkSound) {
  ['katze_schnurren', 'katze_fauchen', 'katze_miau', fireworkSound].forEach((n) => fetch(`assets/audio/sfx/${n}.mp3`)
    .then((r) => (r.ok ? r.arrayBuffer() : null))
    .then((ab) => ab && new Promise((res) => ctx.decodeAudioData(ab, res, () => res(null))))
    .then((buf) => { if (buf) sampleBuf[n] = buf; })
    .catch(() => {}));
}
function sample(n, vol = 1, offset = 0) {
  const buf = sampleBuf[n]; if (!buf) return false;
  const s = ctx.createBufferSource(), g = ctx.createGain();
  s.buffer = buf; g.gain.value = vol; s.connect(g); g.connect(sfxBus); s.start(0, offset);
  return s;
}

// ---------- Geräusche ----------
export const sfx = {
  wood() {
    if (!ok()) return;
    const t = now();
    for (const offset of [0, .13, .17]) {
      burst(t + offset, .035, { type: 'bandpass', freq: 980 + Math.random() * 600, vol: .09 });
      tone(310, t + offset, .06, { vol: .045, glideTo: 110 });
    }
  },
  pickup() { if (!ok()) return; const t = now(); tone(880, t, 0.12, { vol: 0.2 }); tone(1320, t + 0.08, 0.25, { vol: 0.2 }); },
  wrong() { if (!ok()) return; const t = now(); tone(220, t, 0.2, { type: 'triangle', vol: 0.3, glideTo: 110 }); },
  whoosh() { if (!ok()) return; burst(now(), 0.4, { type: 'bandpass', freq: 400, sweepTo: 2200, q: 1.5, vol: 0.35, attack: 0.08 }); },
  click() { if (!ok()) return; burst(now(), 0.02, { freq: 3500, vol: 0.35 }); },
  // Knallerbse: kurzer, trockener Knall
  snap() { if (!ok()) return; const t = now(); burst(t, 0.06, { type: 'highpass', freq: 1200, vol: 0.9 }); burst(t, 0.12, { type: 'lowpass', freq: 600, vol: 0.5 }); },
  snaps(n = 3) { if (!ok()) return; for (let i = 0; i < n; i++) setTimeout(() => sfx.snap(), i * 170 + Math.random() * 60); },
  feuerwerk(name, offset) { if (ok()) return sample(name, 1, offset); },
  purr() { if (!ok() || sample('katze_schnurren', 1.2)) return; tone(60, now(), 1.2, { type: 'sawtooth', vol: 0.05 }); },
  hiss() { if (!ok() || sample('katze_fauchen', 1.1)) return; burst(now(), 0.55, { freq: 3500, vol: 0.3, attack: 0.03 }); },
  meow() {
    if (!ok() || sample('katze_miau')) return; const t = now();
    tone(480, t, 0.6, { type: 'sawtooth', vol: 0.15, glideTo: 700 });
  },
  lever() { if (!ok()) return; const t = now(); burst(t, 0.03, { type: 'bandpass', freq: 900, q: 3, vol: 0.6 }); tone(140, t, 0.12, { vol: 0.3, glideTo: 90 }); },
  beep(i = 0) { if (!ok()) return; tone(660 + i * 110, now(), 0.12, { type: 'square', vol: 0.08 }); },
  key() { if (!ok()) return; const t = now(); tone(1046, t, 0.08, { type: 'square', vol: 0.07 }); },
  hum() {
    if (!ok()) return; const t = now();
    tone(100, t, 1.4, { type: 'sawtooth', vol: 0.06, attack: 0.2 }); tone(200, t, 1.4, { vol: 0.05, attack: 0.2 });
    [523, 659, 784].forEach((f, i) => tone(f, t + 0.3 + i * 0.1, 0.4, { vol: 0.12 }));
  },
  success() { if (!ok()) return; const t = now(); ['C5', 'E5', 'G5', 'C6'].forEach((n, i) => tine(hz(n), t + i * 0.1, 0.3, sfxBus)); },
  keyturn() { if (!ok()) return; const t = now(); burst(t, 0.02, { freq: 3000, vol: 0.4 }); burst(t + 0.12, 0.03, { freq: 2200, vol: 0.4 }); tone(330, t + 0.15, 0.3, { vol: 0.15 }); },
  steps() { if (!ok()) return; const t = now(); for (let i = 0; i < 3; i++) burst(t + i * 0.24, 0.09, { type: 'lowpass', freq: 900, vol: 0.35 }); }, // Schritte im Schnee
  sparkle() { if (!ok()) return; const t = now(); for (let i = 0; i < 7; i++) tone(2000 + Math.random() * 2500, t + i * 0.06 + Math.random() * 0.03, 0.35, { vol: 0.08 }); },
  plop() { if (!ok()) return; tone(400, now(), 0.12, { vol: 0.4, glideTo: 900 }); },
  tick() { if (!ok()) return; burst(now(), 0.015, { freq: 5000, vol: 0.3 }); tone(1800, now(), 0.05, { vol: 0.08 }); },
  // Feuerwerk: Pfeifen + Knall
  rocket(delay = 0) {
    if (!ok()) return; const t = now() + delay;
    tone(900 + Math.random() * 600, t, 0.7, { type: 'sine', vol: 0.05, glideTo: 2400, attack: 0.05 });
    const b = t + 0.75;
    burst(b, 0.9, { type: 'lowpass', freq: 500 + Math.random() * 300, vol: 0.9, attack: 0.003 });
    burst(b, 0.25, { type: 'highpass', freq: 1500, vol: 0.4 });
    for (let i = 0; i < 10; i++) burst(b + 0.2 + Math.random() * 0.9, 0.02, { freq: 4000, vol: 0.08 }); // Knistern
  },
};

// ---------- Sprachaufnahmen (über Web Audio, damit sie auch auf iPhones zuverlässig starten) ----------
const voiceBuf = new Map();
export function loadVoice(id) {
  if (!ctx) return Promise.resolve(null);
  if (!voiceBuf.has(id)) {
    voiceBuf.set(id, fetch(`assets/audio/stimmen/${id}.mp3`)
      .then((r) => (r.ok ? r.arrayBuffer() : null))
      .then((ab) => (ab ? new Promise((res) => ctx.decodeAudioData(ab, res, () => res(null))) : null))
      .catch(() => null)
      .then((buf) => { if (!buf) voiceBuf.delete(id); return buf; }));
  }
  return voiceBuf.get(id);
}
const sources = new Set();
export function playVoice(buf) {
  return new Promise((res) => {
    const s = ctx.createBufferSource(); s.buffer = buf;
    s.connect(voiceBus);
    s.onended = () => { sources.delete(s); res('done'); };
    s.start();
    sources.add(s);
  });
}
export function stopVoiceAudio() {
  for (const s of sources) { try { s.stop(); } catch {} }
  sources.clear();
}
