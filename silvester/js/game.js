// Wichtel-Alarm um Mitternacht – ein kleines Silvester-Point-and-Click-Adventure
import { NAMES, LINES, VOICED, ITEMS } from './texte.js';
import { initAudio, setMusic, setSfx, setVoice, startMusic, stopMusic, grandAuld, sfx, duckMusic, loadVoice, playVoice, stopVoiceAudio } from './audio.js';
import { fireworks } from './feuerwerk.js';

// ================= Einstellungen =================
const params = new URLSearchParams(location.search);
const CONFIG = {
  gruss: params.get('gruss') || 'Frohes neues Jahr 2027!',
  unterzeile: params.get('von') ? `wünscht ${params.get('von')}` : 'wünscht Familie Wegemann',
};
const W = 1672, H = 941;
// Vorhandene Videos in assets/video/. Neue Datei hinzugefügt? Hier eintragen.
const VIDEOS = new Set(['vid_feuerwerk']);
if (params.has('debug')) document.body.classList.add('debug');

// ================= Bilder laden =================
const EXT = ['webp', 'png', 'jpg'];
const folder = (n) => /^bg_/.test(n) ? 'bg' : /^(funki_|pumpernickel_|brummel_)/.test(n) ? 'figuren' : /^raetsel_/.test(n) ? 'raetsel' : 'objekte';
const imgCache = new Map();
function loadImg(name) {
  if (imgCache.has(name)) return imgCache.get(name);
  const p = new Promise((res) => {
    let i = 0; const img = new Image();
    const tryNext = () => { if (i >= EXT.length) return res(null); img.src = `assets/img/${folder(name)}/${name}.${EXT[i++]}`; };
    img.onload = () => res(img.src); img.onerror = tryNext; tryNext();
  });
  imgCache.set(name, p); return p;
}
async function loadFirst(names) {
  for (const n of [].concat(names)) { const s = await loadImg(n); if (s) return s; }
  return null;
}

// ================= Rätsel-Daten =================
const CHAINS = ['sicherung', 'hebel', 'code', 'buchstaben', 'schluessel'];
// Hebel haben drei Stellungen: 0 unten, 1 Mitte, 2 oben. Jedes Antippen schaltet eine Stufe weiter (unten → Mitte → oben → unten).
const HEBEL_ZIEL = [2, 0, 2];                 // oben, unten, oben (wie auf dem Wichtel-Foto)
const HEBEL_START = [1, 2, 0];                // einmal alle antippen löst das Rätsel nicht
const CODE_ZIEL = [3, 5, 2, 4];               // Schornsteinfeger, Kleeblatt, Hufeisen, Schwein
const CODE_SYM = ['glueck_schornsteinfeger', 'glueck_kleeblatt', 'glueck_hufeisen', 'glueck_schwein'];
const CODE_EMOJI = ['🎩', '🍀', '🧲', '🐷'];
const TASTEN = ['N', 'G', 'E', 'P'];          // Buchstabentasten am Pult (vertauscht)
const WORT = 'PENG';                          // Stern P, Herz E, Mond N, Blume G
const SCHILDER = ['G', 'N', 'E', 'P'];        // Schilder im Fernglas von links: Blume, Mond, Herz, Stern

// ================= Spielzustand =================
const S = {
  scene: 'titel', inv: [], sel: null, busy: false, talking: false, pop: new Set(), newItem: null,
  hint: Object.fromEntries(CHAINS.map((c) => [c, 0])),
  f: { lev: [...HEBEL_START], code: [0, 0, 0, 0], eingabe: '' }, voice: true,
};
const has = (i) => S.inv.includes(i);
const fertig = () => CHAINS.filter((c) => S.f['ok_' + c]).length;
if (params.has('debug')) window.__S = S;

// ================= DOM & Skalierung =================
const $ = (s) => document.querySelector(s);
const stage = $('#stage'), sceneEl = $('#scene'), layer = $('#layer');
const sayEl = $('#say'), menuEl = $('#menu'), choicesEl = $('#choices'), labelEl = $('#label');
const invItems = $('#invItems'), invActions = $('#invActions');
let scale = 1;
function fit() {
  scale = Math.min(innerWidth / W, innerHeight / H);
  stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
}
addEventListener('resize', fit); fit();
function toBase(ev) {
  const r = stage.getBoundingClientRect();
  return { x: (ev.clientX - r.left) / scale, y: (ev.clientY - r.top) / scale };
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const rnd = (a) => a[Math.floor(Math.random() * a.length)];

// ================= Uhr =================
// Die Spieluhr springt mit jedem gelösten Rätsel vorwärts – echten Zeitdruck gibt es nicht.
const UHR = ['23:40', '23:44', '23:48', '23:52', '23:55', '23:58'];
function uhr(text) {
  const el = $('#uhr');
  el.textContent = text || UHR[fertig()];
}

// ================= Sprechen =================
let skipFn = null, skipAt = 0;
const justSkipped = () => Date.now() - skipAt < 450;
let deVoice = null;
function pickVoice() {
  const vs = window.speechSynthesis?.getVoices() || [];
  deVoice = vs.find((v) => /^de[-_]DE/i.test(v.lang)) || vs.find((v) => v.lang?.startsWith('de')) || null;
}
if (window.speechSynthesis) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }

function stopVoice() {
  stopVoiceAudio();
  if (window.speechSynthesis) speechSynthesis.cancel();
}
function speakTTS(text, who) {
  return new Promise((res) => {
    if (!window.speechSynthesis) return res('fail');
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'de-DE'; if (deVoice) u.voice = deVoice;
    if (who === 'funki') { u.pitch = 1.6; u.rate = 1.05; } else if (who === 'pk') { u.pitch = 0.6; u.rate = 0.95; } else { u.pitch = 1; u.rate = 0.95; }
    u.onend = () => res('done'); u.onerror = () => res('fail');
    speechSynthesis.cancel(); speechSynthesis.speak(u);
    setTimeout(() => res('done'), Math.max(4000, text.length * 110)); // falls onend nie kommt
  });
}
async function voice(id, text, who, cancelled) {
  if (!S.voice) return 'off';
  if (who === 'me' || !id) return speakTTS(text, who);   // Beschreibungen: Gerätestimme (Kinder können noch nicht lesen)
  if (!VOICED.has(id)) return 'off';
  const buf = await Promise.race([loadVoice(id), wait(8000).then(() => null)]);
  if (cancelled() || !S.voice) return 'off';
  return buf ? playVoice(buf) : speakTTS(text, who);
}
const PORTRAIT = { funki: ['funki_neutral', '✨'], pk: ['pumpernickel_neutral', '🧝'] };
async function say(who, text, id, face) {
  hideMenu();
  const clean = text.replace(/\[[^\]]*\]\s*/g, '');
  sayEl.className = who;
  sayEl.querySelector('.txt b').textContent = NAMES[who] || '';
  sayEl.querySelector('.txt span').textContent = clean;
  const pic = sayEl.querySelector('.portrait');
  pic.innerHTML = '';
  if (PORTRAIT[who]) {
    const [img, emo] = PORTRAIT[who];
    const name = face ? [`${img.split('_')[0]}_${face}`, img] : img;
    loadFirst(name).then((src) => { pic.innerHTML = src ? `<img src="${src}" alt="">` : `<span>${emo}</span>`; });
  }
  sayEl.style.display = 'flex';
  S.talking = true;
  if (who !== 'me') duckMusic(true);
  await new Promise((resolve) => {
    let done = false;
    const finish = () => { if (done) return; done = true; stopVoice(); resolve(); };
    skipFn = finish;
    const t0 = Date.now(), minT = Math.max(2000, clean.length * 65);
    voice(id, clean, who, () => done).then((r) => {
      const rest = r === 'done' && S.voice ? 350 : Math.max(0, minT - (Date.now() - t0));
      setTimeout(finish, rest);
    });
  });
  if (who !== 'me') duckMusic(false);
  sayEl.style.display = 'none'; S.talking = false; skipFn = null;
}
const me = (t) => say('me', t);
const FACE = { jubelnd: /jubelnd|lacht|kichert/, aufgeregt: /aufgeregt|ängstlich|ruft/, trotzig: /schmollend|schnaubt/, begeistert: /begeistert|fröhlich/ };
function line(id) {
  const [who, text] = LINES[id];
  const tag = (text.match(/^\[([^\]]*)\]/) || [])[1] || '';
  const face = Object.keys(FACE).find((k) => FACE[k].test(tag) && (who === 'funki' ? ['jubelnd', 'aufgeregt'] : ['trotzig', 'begeistert']).includes(k));
  if (who === 'pk') { S.pkFace = face || 'neutral'; if (S.scene === 'lager') render(); }
  return say(who, text, id, face);
}

// Klick überspringt laufenden Text
stage.addEventListener('pointerdown', (e) => {
  if (S.talking && skipFn && !e.target.closest('#hud')) { e.stopPropagation(); e.preventDefault(); skipAt = Date.now(); skipFn(); }
}, true);

// ================= Szenen =================
const SCENES = {
  bauwagen: {
    bg: 'bg_pult',
    rects: [
      ['tuer', 0, 30, 165, 760], ['uhr', 218, 91, 168, 185], ['regal', 615, 100, 520, 190], ['deckenlampe', 740, 0, 175, 63],
      ['steuerpult', 348, 341, 866, 470], ['lampe', 414, 140, 217, 200], ['fenster', 1208, 4, 464, 522], ['fensterbank', 1235, 526, 437, 142],
      ['heizung', 194, 553, 150, 245], ['haken', 229, 303, 125, 65],
    ],
    exits: [{ go: 'lager', x: 120, y: 745, label: 'Nach draußen', dir: '◀' }],
    sprites: () => [
      !S.f.lampe && { hs: 'lampe_hs', img: 'item_taschenlampe', x: 1330, y: 556, w: 125, emoji: '🔦' },
      !S.f.fernglas && { hs: 'fernglas_hs', img: 'item_fernglas', x: 1500, y: 560, w: 140, emoji: '🔭' },
      !S.f.zettel && { hs: 'zettel_hs', img: 'zettel', x: 268, y: 392, w: 110, emoji: '📜', top: true, cls: 'tilt paper' },
      !S.f.korken && { hs: 'korken_hs', img: 'item_korken', x: 1095, y: 199, w: 48, emoji: '🍾' },
      !S.f.kalender && { hs: 'kalender_hs', img: 'item_kalender', x: 85, y: 520, w: 100, emoji: '📅', top: true },  // hängt an der Tür
      !S.f.polaroid && { hs: 'polaroid_hs', img: 'polaroid', x: 272, y: 602, w: 76, emoji: '📸', cls: 'tilt3 tucktop' },  // klemmt hinter dem Heizofen, nur die Ecke guckt oben raus
    ],
  },
  pult: {
    bg: 'bg_pult_nah', back: 'bauwagen',
    rects: [['fach', 209, 356, 368, 168], ['schloss', 1157, 373, 94, 125], ['knopf', 1271, 398, 251, 360], ['pultlampe', 250, 0, 420, 300], ['pultfenster', 1490, 0, 182, 380]],
    sprites: () => [
      S.f.ok_sicherung && { hs: 'fach', img: 'item_sicherung', x: 300, y: 567, w: 220, emoji: '🔌', cls: 'liegt' },
      S.f.ok_schluessel && { hs: 'schloss', img: 'item_schluessel', x: 1204, y: 478, w: 80, emoji: '🗝️' },
    ],
    widgets: () => pultWidgets(),
  },
  fernglas: {
    bg: 'bg_feld_fernglas', back: 'bauwagen', bgAlt: () => S.f.pkGesehen ? null : 'bg_feld_fernglas_muetze',  // mit Wichtelmütze, bis der Wichtel weggerannt ist
    rects: [['himmel', 300, 20, 1100, 200], ['blume', 255, 257, 239, 478], ['mond', 567, 257, 203, 478], ['herz', 871, 257, 220, 478], ['stern', 1174, 257, 221, 478], ['muetze', 1425, 400, 105, 150, () => !S.f.pkGesehen]],
    sprites: () => [],
    widgets: () => SCHILDER.map((l, i) => { const d = document.createElement('div'); d.className = 'schild'; d.textContent = l; d.style.left = [368, 676, 982, 1289][i] + 'px'; d.style.top = '671px'; return d; }),
  },
  schuppen: {
    bg: 'bg_schuppen', bgAlt: () => S.f.licht ? 'bg_schuppen_hell' : null,
    rects: [
      ['werkzeug', 75, 146, 243, 292], ['regal_s', 318, 37, 426, 435], ['kabel', 819, 129, 318, 268], ['fenster_s', 1162, 62, 351, 368],
      ['gartengeraet', 1262, 204, 385, 550], ['werkbank', 0, 489, 644, 320], ['kiste', 711, 452, 451, 304],
    ],
    exits: [{ go: 'lager', x: 1560, y: 720, label: 'Zum Wald', dir: '▶' }],
    // Lichtkegel der Taschenlampe auf den Lichtschalter, solange das Licht noch aus ist
    widgets: () => S.f.schalter && !S.f.licht ? [Object.assign(document.createElement('div'), { className: 'taschenlicht' })] : [],
    sprites: () => !S.f.licht ? [S.f.schalter && { hs: 'schalter', img: 'item_lichtschalter', x: 688, y: 420, w: 56, emoji: '💡', top: true }] : [
      { hs: 'schalter', img: 'item_lichtschalter', x: 688, y: 420, w: 56, emoji: '💡', top: true },
      !S.f.luftschlange && { hs: 'luftschlange_hs', img: 'item_luftschlange', x: 340, y: 522, w: 190, emoji: '🎏' },
      !S.f.zange && { hs: 'zange_hs', img: 'item_zange', x: 1214, y: 436, w: 62, emoji: '🥢', top: true },  // hängt an der Wand neben der Kiste
      !S.f.wachs && { hs: 'wachs_hs', img: 'item_wachsgiessen', x: 130, y: 516, w: 120, emoji: '🕯️' },
      S.f.katzeRennt && { hs: 'kater', img: ['brummel_erschrocken', 'brummel_schlafend'], x: 937, y: 470, w: 320, emoji: '🙀', cls: 'run' },
      !S.f.katzeWeg && !S.f.katzeRennt && { hs: 'kater', id: 'kater', img: 'brummel_schlafend', x: 937, y: 474, w: 320, emoji: '🐈' },
      S.f.katzeWeg && !S.f.sicherung && { hs: 'sicherung_hs', id: 'sicherung_hs', img: 'item_sicherung', x: 937, y: 470, w: 120, emoji: '🔌' },
    ],
  },
  lager: {
    bg: 'bg_lager', snow: true, dim: true,  // Figuren und Sachen etwas abdunkeln, passend zur Nacht
    rects: [
      ['tanne', 0, 0, 940, 250], ['lichter', 470, 40, 820, 280], ['dorf', 1200, 270, 440, 230], ['berge', 752, 350, 440, 80],
      ['hoehle', 267, 254, 430, 440], ['stumpf', 930, 537, 360, 210],
    ],
    exits: [{ go: 'schuppen', x: 110, y: 720, label: 'Zum Schuppen', dir: '◀' }, { go: 'bauwagen', x: 1560, y: 720, label: 'Zum Bauwagen', dir: '▶' }],
    sprites: () => [
      !S.f.hut && { hs: 'hut_hs', img: 'item_partyhut', x: 1035, y: 564, w: 68, emoji: '🥳' },
      !S.f.konfetti && { hs: 'konfetti_hs', img: 'item_konfetti', x: 1160, y: 580, w: 105, emoji: '🎊' },  // Tüte liegt mittig, die Konfetti bleiben auf dem Stumpf
      S.f.hoehleHell && !S.f.wimmelbild && { hs: 'wimmel_hs', id: 'wimmel_hs', img: 'wimmelbild', x: 470, y: 580, w: 120, emoji: '🍀', cls: 'tilt' },
      S.f.pkGesehen && { hs: 'pk', id: 'pk', img: ['pumpernickel_' + (S.pkFace || 'neutral'), 'pumpernickel_neutral'], x: 735, y: 772, h: 250, emoji: '🧝' },
    ],
  },
};

// ================= Hotspots =================
const DEFAULTS = {
  look: ['Nichts Besonderes.', 'Sieht ganz normal aus.'],
  take: ['Das bleibt lieber, wo es ist.', 'Das brauche ich nicht.', 'Nö.'],
  use: ['Ich wüsste nicht, wie.', 'Da passiert nichts.'],
  item: ['Das bringt nichts.', 'Das funktioniert so nicht.', 'Nein, das passt nicht.'],
};
const dunkel = () => S.scene === 'schuppen' && !S.f.licht;
const DUNKEL = 'Es ist viel zu dunkel. Ich sehe kaum etwas.';
const HS = {
  // --- Bauwagen ---
  tuer: { name: 'Tür nach draußen', go: 'lager' },
  steuerpult: { name: 'Steuerpult (Klappe öffnen)', go: 'pult' },
  uhr: { name: 'Uhr', look: () => `Die Uhr zeigt ${UHR[fertig()]}. Bald ist Mitternacht!`, take: 'Die Uhr bleibt hängen. Sonst weiß keiner, wie spät es ist.' },
  lampe: { name: 'Schreibtischlampe', look: 'Eine Lampe aus Messing. Sie leuchtet aufs Steuerpult.', take: 'Die ist festgeschraubt.' },
  deckenlampe: { name: 'Deckenlampe', look: 'Eine Lampe an der Decke. Sie macht den Bauwagen schön gemütlich.', take: 'Da komme ich nicht dran. Und sie bleibt besser, wo sie ist.' },
  regal: { name: 'Regal', look: () => S.f.erbsen ? 'Eine Kiste und eine Truhe. Darin nur noch Kabel und Schrauben.' : 'Oben im Regal stehen eine Kiste und eine Truhe. Was da wohl drin ist?',
    take: () => kistenSuchen(), use: () => kistenSuchen() },
  fenster: { name: 'Fenster', look: 'Draußen auf dem Feld stehen die Raketen. Sie warten auf Mitternacht. Von hier sind sie aber ganz klein.', use: () => S.f.fernglas ? 'Mit dem Fernglas könnte ich genauer hingucken.' : 'Ich drücke die Nase an die Scheibe. Die Raketen sind zu weit weg.', item: (i) => i === 'fernglas' ? goTo('fernglas') : null },
  fensterbank: { name: 'Fensterbank', look: () => S.f.fernglas && S.f.lampe ? 'Eine leere Fensterbank.' : 'Auf der Fensterbank liegen Sachen. Mal genauer ansehen!' },
  heizung: { name: 'Heizofen', look: () => S.f.polaroid ? 'Ein kleiner Heizofen. Schön warm hier drin.' : 'Ein kleiner Heizofen. Dahinter klemmt etwas!', take: 'Autsch, heiß!', use: 'Ich wärme mir die Hände. Herrlich.',
    item: (i) => S.f.polaroid ? null : i === 'zange' ? angelFoto() : i === 'luftschlange' ? verbrennen() : null },
  haken: { name: 'Haken', look: 'Ein leerer Haken. Hier hängt sonst die Jacke vom Feuerwerker.' },
  lampe_hs: { name: 'Taschenlampe', look: 'Eine Taschenlampe liegt auf der Fensterbank.', take: () => pick('taschenlampe', 'lampe', 'Die Taschenlampe nehme ich mit. Für dunkle Ecken.'), use: () => HS.lampe_hs.take() },
  fernglas_hs: { name: 'Fernglas', look: 'Ein altes Fernglas.', take: () => pick('fernglas', 'fernglas', 'Ein Fernglas! Damit kann man ganz weit gucken.'), use: () => HS.fernglas_hs.take() },
  zettel_hs: { name: 'Zettel', look: 'An die Wand ist ein Zettel geklebt. Mit Bildern drauf!', take: () => pick('zettel', 'zettel', 'Den Zettel nehme ich mit.'), use: () => HS.zettel_hs.take() },
  korken_hs: { name: 'Sektkorken', look: 'Ein Sektkorken auf dem Regal.', take: () => pick('korken', 'korken', 'Ein Sektkorken. Wer weiß, wofür der gut ist.'), use: () => HS.korken_hs.take() },
  kalender_hs: { name: 'Kalender', look: 'Ein Kalender von 2026. Nur noch das letzte Blatt hängt dran.', take: () => pick('kalender', 'kalender', 'Den alten Kalender nehme ich mal mit.'), use: () => HS.kalender_hs.take() },
  polaroid_hs: { name: 'Foto', look: () => { S.f.fotoGesehen = true; return 'Hinter dem Heizofen klemmt ein Foto! Das ist wohl einem Wichtel runtergefallen.'; },
    take: () => { S.f.fotoGesehen = true; return 'Autsch! Der Ofen ist viel zu heiß. Da fasse ich nicht hinter. Ich brauche etwas Langes, das nicht heiß wird.'; }, use: () => HS.polaroid_hs.take,
    item: (i) => i === 'zange' ? angelFoto() : i === 'luftschlange' ? verbrennen() : null },

  // --- Pult (Nahansicht) ---
  fach: { name: 'Sicherungsfach', look: () => S.f.ok_sicherung ? 'Die Sicherung sitzt. Das Pult summt.' : 'Hier gehört die Sicherung hinein. Das Fach ist leer.',
    take: () => S.f.ok_sicherung ? 'Die bleibt drin!' : 'Da ist nichts drin.', item: (i) => i === 'sicherung' ? einsetzen('sicherung') : null },
  schloss: { name: 'Zündschloss', look: () => S.f.ok_schluessel ? 'Der Schlüssel steckt.' : 'Ein Schlüsselloch. Der Zündschlüssel fehlt.',
    item: (i) => i === 'schluessel' ? einsetzen('schluessel') : null },
  knopf: { name: 'Roter Knopf', look: () => S.f.bereit ? 'Der große rote Knopf! Jetzt darf ich ihn drücken!' : 'Der große rote Knopf. Er startet das Feuerwerk. Aber erst, wenn alles repariert ist.',
    use: () => knopf(), take: () => knopf() },
  pultlampe: { name: 'Lampe', look: 'Die Lampe leuchtet genau aufs Pult. Praktisch.' },
  pultfenster: { name: 'Fenster', look: 'Draußen ist es dunkel. Noch.' },

  // --- Fernglas ---
  blume: { name: 'Blumen-Rakete', look: 'Eine Rakete mit einer Blume obendrauf. Auf dem Schild steht ein G.' },
  mond: { name: 'Mond-Rakete', look: 'Eine Rakete mit einem Mond obendrauf. Auf dem Schild steht ein N.' },
  herz: { name: 'Herz-Rakete', look: 'Eine Rakete mit einem Herz obendrauf. Auf dem Schild steht ein E.' },
  stern: { name: 'Stern-Rakete', look: 'Eine Rakete mit einem Stern obendrauf. Auf dem Schild steht ein P.' },
  himmel: { name: 'Himmel', look: 'Der Himmel ist noch ganz leer. Nur Sterne.' },
  muetze: { name: 'Rote Mütze', look: () => sieheMuetze(), use: () => sieheMuetze() },

  // --- Schuppen ---
  werkzeug: { name: 'Werkzeug', look: () => dunkel() ? DUNKEL : 'Säge, Hammer, Zange. Hier wird gebastelt.', take: 'Das brauche ich nicht. Ich will ja nichts zersägen.' },
  regal_s: { name: 'Regal', look: () => dunkel() ? DUNKEL : 'Kisten und Papprollen. Leere Raketenhülsen. Die sind schon verknallt.' },
  kabel: { name: 'Kabel', look: () => dunkel() ? DUNKEL : 'Zwei lange Kabel. Für das Feuerwerk. Die sind in Ordnung.', take: 'Die Kabel bleiben hier.' },
  fenster_s: { name: 'Fenster', look: 'Mondlicht fällt durchs Fenster. Der Himmel ist noch ganz ruhig.' },
  gartengeraet: { name: 'Gartengeräte', look: () => dunkel() ? DUNKEL : 'Gießkanne, Schaufel und Rechen. Im Winter haben die Urlaub.' },
  werkbank: { name: 'Werkbank', look: () => dunkel() ? DUNKEL : 'Die Werkbank vom Feuerwerker.' + (S.f.luftschlange ? '' : ' Darauf liegt eine Luftschlange.') },
  kiste: { name: 'Kiste mit Blitz', look: () => dunkel() ? 'Da steht eine große Kiste. Mehr sehe ich nicht.' : S.f.katzeWeg ? (S.f.sicherung ? 'Eine leere Kiste.' : 'Auf der Kiste liegt die Sicherung!') : 'Eine Kiste mit Blitz. Da sind bestimmt Sicherungen drin. Aber Brummel liegt drauf.',
    take: () => dunkel() ? DUNKEL : 'Die Kiste ist viel zu schwer.', item: (i) => i === 'knallerbsen' && !S.f.katzeWeg && S.f.licht ? catRun() : null },
  luftschlange_hs: { name: 'Luftschlange', look: 'Eine Luftschlange, aufgerollt.', take: () => pick('luftschlange', 'luftschlange', 'Eine Luftschlange. Ausgerollt ist sie richtig lang!'), use: () => HS.luftschlange_hs.take() },
  zange_hs: { name: 'Kaminzange', look: 'An der Wand hängt eine lange Zange aus Metall.', take: () => pick('zange', 'zange', 'Eine Kaminzange! Damit kann man Sachen aus heißen Ecken holen.'), use: () => HS.zange_hs.take() },
  wachs_hs: { name: 'Wachsgieß-Set', look: 'Ein Löffel mit buntem Wachs.', take: () => pick('wachsgiessen', 'wachs', 'Ein Wachsgieß-Set. Damit kann man in die Zukunft gucken.'), use: () => HS.wachs_hs.take() },
  kater: { name: 'Kater Brummel', look: async () => { if (!S.f.katerGesehen) { S.f.katerGesehen = true; await line('kater_schlaeft'); return; } return 'Kater Brummel schläft tief und fest. Genau auf der Kiste.'; },
    take: async () => { sfx.hiss(); wobble('kater'); return 'Brummel faucht. Verstanden: nicht anfassen!'; },
    use: async () => { sfx.hiss(); return 'Ich schubse ihn ganz vorsichtig. Er faucht und bleibt liegen.'; },
    talk: async () => { sfx.purr(); return 'Miez, miez? Brummel schnurrt im Schlaf. Aber er bewegt sich keinen Millimeter.'; },
    item: (i) => i === 'knallerbsen' ? catRun() : 'Brummel ist nicht interessiert. Er schläft lieber.' },
  schalter: { name: 'Lichtschalter', look: () => S.f.licht ? 'Der Lichtschalter. Das Licht ist an und bleibt an.' : 'Ein alter Drehschalter für das Licht!', use: () => lichtAn(), take: () => lichtAn() },
  sicherung_hs: { name: 'Sicherung', look: 'Die Hauptsicherung!', take: () => pick('sicherung', 'sicherung', 'Die Sicherung! Schnell zum Pult damit.'), use: () => HS.sicherung_hs.take() },

  // --- Wichtel-Lager ---
  tanne: { name: 'Große Tanne', look: 'Eine riesige, alte Tanne. Unten hat sie ein Loch. Wohnt da etwa jemand?' },
  lichter: { name: 'Lichterkette', look: 'Bunte Lichter. Gelb und pink. Die Wichtel haben es sich gemütlich gemacht.', take: 'Die gehört den Wichteln.' },
  dorf: { name: 'Dorf', look: 'Da unten liegt das Dorf. Alle warten auf das Feuerwerk.' },
  berge: { name: 'Berge', look: 'Schneeberge im Mondlicht. Wunderschön.' },
  hoehle: { name: 'Wichtelhöhle', look: () => S.f.hoehleHell ? (S.f.wimmelbild ? 'Die Wichtelhöhle. Lauter geklautes Zeug.' : 'Ganz hinten liegt ein Bild!') : 'Die Wichtelhöhle! Ein Teppich, eine Laterne, lauter geklautes Zeug. Ganz hinten ist es aber stockdunkel.',
    take: 'Das gehört alles den Wichteln. Na ja. Eigentlich nicht.', use: () => S.f.hoehleHell ? (S.f.wimmelbild ? 'Ich habe schon alles gesehen.' : 'Hinten liegt ein Bild. Das nehme ich mit!') : 'Ich taste im Dunkeln. Ich sehe nichts. Ich brauche Licht!',
    item: (i) => i === 'taschenlampe' ? leuchteHoehle() : null },
  stumpf: { name: 'Baumstumpf', look: 'Ein Baumstumpf als Partytisch. Die Wichtel feiern wohl gern.' },
  erbsen_hs: { name: 'Knallerbsen', look: 'Eine Schachtel Knallerbsen!', take: () => pick('knallerbsen', 'erbsen', 'Knallerbsen! Die machen PENG, wenn man sie wirft.'), use: () => HS.erbsen_hs.take() },
  hut_hs: { name: 'Partyhut', look: 'Ein glitzernder Partyhut.', take: () => pick('partyhut', 'hut', 'Ein Partyhut! Sehr schick.'), use: () => HS.hut_hs.take() },
  konfetti_hs: { name: 'Konfetti', look: 'Eine Tüte Konfetti.', take: () => pick('konfetti', 'konfetti', 'Konfetti! Das heben wir für später auf.'), use: () => HS.konfetti_hs.take() },
  wimmel_hs: { name: 'Bild', look: 'Ein Bild mit ganz vielen Sachen drauf.', take: () => pick('wimmelbild', 'wimmelbild', 'Das Bild nehme ich mit.'), use: () => HS.wimmel_hs.take() },
  pk: { name: 'Pumpernickel', look: 'Ein kleiner Wichtel mit einer riesigen roten Mütze. Er grinst frech.',
    take: async () => { await line('pk_nein'); }, use: () => talkPK(), talk: () => talkPK(),
    item: (i) => i === 'knallerbsen' ? tauschPK() : line('pk_nein') },
};

// ================= Rendern =================
function spriteEl(sp) {
  const el = document.createElement('div');
  el.className = 'sprite' + (sp.top ? ' top' : '') + (sp.cls ? ' ' + sp.cls : '') + (sp.h ? ' fixh' : '');
  el.style.left = sp.x + 'px'; el.style.top = sp.y + 'px';
  if (sp.h) el.style.height = sp.h + 'px'; else el.style.width = sp.w + 'px';
  el.dataset.hs = sp.hs; el.dataset.id = sp.id || sp.hs;
  if (S.pop.has(sp.id)) el.classList.add('pop');
  loadFirst(sp.img).then((src) => {
    if (src) { const im = new Image(); im.src = src; im.draggable = false; el.appendChild(im); }
    else {
      el.classList.add('ph'); el.classList.remove('fixh');
      const sz = sp.w || Math.round(sp.h * 0.6);
      el.style.width = sz + 'px'; el.style.height = (sp.h || sz) + 'px';
      el.innerHTML = `<span>${sp.emoji || '❓'}</span><small>${[].concat(sp.img)[0]}</small>`;
    }
  });
  bindHs(el, sp.hs);
  return el;
}
function bindHs(el, id) {
  el.addEventListener('click', (e) => onHotspot(id, e));
  el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') showLabel(id, e); });
  el.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') showLabel(id, e); });
  el.addEventListener('pointerleave', () => { labelEl.style.display = 'none'; });
}
function render() {
  const sc = SCENES[S.scene]; if (!sc) return;
  sceneEl.innerHTML = '';
  sceneEl.classList.toggle('nachtlicht', !!sc.dim);
  const bg = new Image(); bg.className = 'bg'; bg.draggable = false;
  loadFirst([sc.bgAlt?.(), sc.bg].filter(Boolean)).then((s) => { if (s) bg.src = s; });
  sceneEl.appendChild(bg);
  for (const [id, x, y, w, h, show] of sc.rects) {
    if (show && !show()) continue;
    const d = document.createElement('div');
    d.className = 'hs' + (HS[id].go ? ' exit' : '');
    Object.assign(d.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
    bindHs(d, id); sceneEl.appendChild(d);
  }
  for (const sp of sc.sprites().filter(Boolean)) sceneEl.appendChild(spriteEl(sp));
  for (const w of sc.widgets?.() || []) sceneEl.appendChild(w);
  for (const ex of sc.exits || []) {
    const b = document.createElement('button'); b.className = 'exitbtn';
    b.innerHTML = ex.dir === '◀' ? `<i>◀</i>${ex.label}` : `${ex.label}<i>▶</i>`;
    b.style.left = ex.x + 'px'; b.style.top = ex.y + 'px';
    b.addEventListener('click', (e) => { e.stopPropagation(); if (S.busy || S.talking || justSkipped()) return; if (S.sel) deselect(); goTo(ex.go); });
    sceneEl.appendChild(b);
  }
  S.pop.clear();
  $('#btnBack').style.display = sc.back ? 'block' : 'none';
  snow('scene', !!sc.snow);
  uhr();
  renderInv();
}
function renderInv() {
  invItems.innerHTML = '';
  for (const id of S.inv) {
    const it = ITEMS[id], d = document.createElement('div');
    d.className = 'item' + (S.sel === id ? ' sel' : '') + (S.newItem === id ? ' new' : '');
    d.title = it.name;
    loadImg(it.img || id).then((src) => { d.innerHTML = src ? `<img src="${src}" alt="">` : `<span class="ph">${it.emoji}</span>`; });
    d.addEventListener('click', () => onItem(id));
    d.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') showLabelText(it.name, e); });
    d.addEventListener('pointerleave', () => { labelEl.style.display = 'none'; });
    invItems.appendChild(d);
  }
  S.newItem = null;
  invActions.classList.toggle('on', !!S.sel);
}
function wobble(id) {
  const el = sceneEl.querySelector(`[data-id="${id}"]`);
  if (el) { el.classList.remove('wobble'); void el.offsetWidth; el.classList.add('wobble'); }
}
function showLabel(id, e) {
  const n = HS[id].name;
  showLabelText(S.sel ? `${ITEMS[S.sel].name} → ${n}` : n, e);
}
function showLabelText(t, e) {
  const p = toBase(e);
  labelEl.textContent = t; labelEl.style.left = p.x + 'px'; labelEl.style.top = p.y + 'px'; labelEl.style.display = 'block';
}

// ================= Pult: Hebel, Code, Buchstaben =================
function widget(cls, x, y, onTap) {
  const d = document.createElement('div'); d.className = cls;
  d.style.left = x + 'px'; d.style.top = y + 'px';
  d.addEventListener('click', (e) => {
    e.stopPropagation();
    if (S.busy || S.talking || justSkipped()) return;
    hideMenu();
    if (S.sel) { const it = S.sel; deselect(); run(() => me(`${ITEMS[it].name}? Das passt hier nicht.`)); return; }
    run(onTap);
  });
  return d;
}
function pultWidgets() {
  const out = [];
  // Hebel
  const farben = ['rot', 'gelb', 'gruen'];
  [697, 856, 1016].forEach((x, i) => {
    const d = widget(`lever ${farben[i]} ${['down', 'mid', 'up'][S.f.lev[i]]}${S.f.ok_hebel ? ' fest' : ''}`, x, 230, () => hebel(i));
    d.innerHTML = '<div class="shaft"></div><div class="knob"></div>';
    out.push(d);
  });
  // Code-Tasten mit Glücksbringern darüber
  [635, 781, 931, 1082].forEach((x, i) => {
    const sym = document.createElement('div'); sym.className = 'codesym'; sym.style.left = x + 'px'; sym.style.top = '623px';
    loadImg(CODE_SYM[i]).then((src) => { sym.innerHTML = src ? `<img src="${src}" alt="">` : CODE_EMOJI[i]; });
    out.push(sym);
    const b = widget('codebtn' + (S.f.ok_code ? ' ok' : ''), x, 713, () => codeTaste(i));
    b.textContent = S.f.code[i];
    out.push(b);
  });
  // Buchstabentasten
  [234, 294, 354, 415].forEach((x, i) => {
    const k = widget('letterkey' + (S.f.ok_buchstaben ? ' ok' : S.f.eingabe.includes(TASTEN[i]) ? ' on' : ''), x, 686, () => buchstabe(i));
    k.textContent = TASTEN[i];
    out.push(k);
  });
  // Anzeige der eingegebenen Buchstaben
  const disp = document.createElement('div'); disp.className = 'letterdisp';
  disp.textContent = S.f.ok_buchstaben ? WORT : (S.f.eingabe + '____').slice(0, 4).split('').join(' ');
  out.push(disp);
  if (S.f.bereit) { const g = document.createElement('div'); g.className = 'redglow'; out.push(g); }
  return out;
}
async function hebel(i) {
  if (S.f.ok_hebel) { sfx.click(); return me('Die Hebel stehen richtig. Die lasse ich jetzt so.'); }
  S.f.lev[i] = (S.f.lev[i] + 1) % 3; sfx.lever(); render();
  if (S.f.lev.every((v, k) => v === HEBEL_ZIEL[k])) { await wait(300); await geschafft('hebel'); }
}
async function codeTaste(i) {
  if (S.f.ok_code) { sfx.click(); return me('Der Code stimmt schon.'); }
  S.f.code[i] = (S.f.code[i] + 1) % 10; sfx.beep(i); render();
  if (S.f.code.every((v, k) => v === CODE_ZIEL[k])) { await wait(300); await geschafft('code'); }
}
async function buchstabe(i) {
  if (S.f.ok_buchstaben) { sfx.click(); return; }
  const l = TASTEN[i];
  if (S.f.eingabe.includes(l)) return;
  S.f.eingabe += l; sfx.key(); render();
  if (S.f.eingabe.length < 4) return;
  await wait(250);
  if (S.f.eingabe === WORT) return geschafft('buchstaben');
  sfx.wrong(); S.f.eingabe = ''; render();
  await line('falsch');
}
async function einsetzen(item) {
  take(item); renderInv();
  if (item === 'sicherung') { sfx.click(); await wait(200); sfx.hum(); }
  else sfx.keyturn();
  await geschafft(item);
}
async function geschafft(key) {
  S.f['ok_' + key] = true; sfx.success(); render();
  await line('ok_' + key);
  const left = CHAINS.length - fertig();
  if (left > 0) await line(['', 'noch_eins', 'noch_zwei', 'noch_drei', 'noch_vier'][left]);
  else { S.f.bereit = true; render(); await line('alles_bereit'); }
}
async function knopf() {
  if (!S.f.bereit) { sfx.wrong(); return me('Der Knopf ist noch gesperrt. Erst muss alles repariert sein.'); }
  if (!S.f.gezaehlt) return countdown();
  return finale();
}
async function countdown() {
  sfx.click();
  const big = document.createElement('div'); big.className = 'countnum'; layer.appendChild(big);
  let n = 10, stop = false;
  const tick = async () => {
    while (!stop && n > 0) { big.textContent = n; big.classList.remove('beat'); void big.offsetWidth; big.classList.add('beat'); uhr(`23:59:${String(60 - n).padStart(2, '0')}`); sfx.tick(); n--; await wait(780); }
  };
  const t = tick();
  await line('countdown');
  stop = true; await t;
  big.remove(); uhr('23:59:59');
  S.f.gezaehlt = true; render();
}

// ================= Spielstand =================
const SAVE_KEY = 'wichtel-alarm-spielstand-v2';
let playMs = 0, resumeAt = null;
const playTime = () => playMs + (resumeAt ? Date.now() - resumeAt : 0);
function clockRun(on) {
  if (on && resumeAt === null) resumeAt = Date.now();
  if (!on && resumeAt !== null) { playMs += Date.now() - resumeAt; resumeAt = null; }
}
function saveGame() {
  if (!S.started || S.done || S.scene === 'titel') return;
  const f = { ...S.f }; delete f.katzeRennt; delete f.gezaehlt;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify({ scene: S.scene, inv: S.inv, f, hint: S.hint, playMs: playTime(), savedAt: Date.now() })); } catch {}
}
function loadGame() {
  try {
    const d = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (d && SCENES[d.scene] && Array.isArray(d.inv) && d.f) return d;
  } catch {}
  return null;
}
function clearGame() { try { localStorage.removeItem(SAVE_KEY); } catch {} }
document.addEventListener('visibilitychange', () => {
  if (!S.started || S.done) return;
  if (document.hidden) { clockRun(false); saveGame(); } else clockRun(true);
});
addEventListener('pagehide', saveGame);

// ================= Bedienung =================
async function run(fn) {
  if (S.busy) return;
  S.busy = true;
  try { await fn(); } catch (err) { console.error(err); } finally { S.busy = false; saveGame(); }
}
async function result(r) {
  r = await r;
  if (typeof r === 'string') await me(r);
}
function onHotspot(id, e) {
  if (S.busy || S.talking || justSkipped()) return;
  e.stopPropagation();
  const h = HS[id];
  if (h.go) {
    hideMenu();
    const it = S.sel; if (it) deselect();
    if (id === 'steuerpult' && (it === 'sicherung' || it === 'schluessel')) { run(async () => { await goTo('pult'); await einsetzen(it); }); return; }
    goTo(h.go); return;
  }
  if (S.sel) { const it = S.sel; deselect(); run(() => useItemOn(it, id)); return; }
  showMenu(id, toBase(e));
}
function showMenu(id, p) {
  const h = HS[id];
  const verbs = [['look', 'Ansehen'], ['take', 'Nehmen'], ['use', 'Benutzen']];
  if (h.talk) verbs.push(['talk', 'Reden']);
  menuEl.innerHTML = `<h4>${h.name}</h4>`;
  for (const [v, label] of verbs) {
    const b = document.createElement('button'); b.textContent = label;
    b.addEventListener('click', (e) => { e.stopPropagation(); hideMenu(); run(() => doVerb(id, v)); });
    menuEl.appendChild(b);
  }
  menuEl.style.display = 'block';
  const mw = menuEl.offsetWidth, mh = menuEl.offsetHeight;
  menuEl.style.left = Math.max(10, Math.min(W - mw - 10, p.x + 20)) + 'px';
  menuEl.style.top = Math.max(10, Math.min(H - 140 - mh, p.y - mh / 2)) + 'px';
}
function hideMenu() { menuEl.style.display = 'none'; }
async function doVerb(id, v) {
  const h = HS[id];
  let handler = h[v];
  if (dunkel() && v !== 'look' && !/^(fenster_s|schalter)$/.test(id)) return me(DUNKEL);
  if (handler === undefined) return me(rnd(DEFAULTS[v] || DEFAULTS.use));
  await result(typeof handler === 'function' ? handler() : handler);
}
// Rückgabe null = passt nicht, undefined = erledigt, Text = Kommentar
async function useItemOn(item, id) {
  const h = HS[id];
  if (item === 'taschenlampe' && dunkel()) return licht();
  if (item === 'konfetti') return me('Konfetti werfen wir erst, wenn das Feuerwerk startet!');
  if (item === 'knallerbsen' && !h.item) { sfx.snap(); return me('Peng! Hihi. Aber hier bringt das nichts.'); }
  if (dunkel()) return me(DUNKEL);
  const r = h.item ? await h.item(item) : null;
  if (r === null) { sfx.wrong(); return me(rnd(DEFAULTS.item)); }
  if (typeof r === 'string') await me(r);
}
stage.addEventListener('click', (e) => { if (!e.target.closest('#menu')) hideMenu(); });

// Inventar
function onItem(id) {
  if (S.busy || S.talking || justSkipped()) return;
  hideMenu();
  if (!S.sel) { S.sel = id; renderInv(); return; }
  if (S.sel === id) { deselect(); return; }
  const a = S.sel; deselect(); run(() => combine(a, id));
}
function deselect() { S.sel = null; renderInv(); }
invActions.addEventListener('click', (e) => {
  const a = e.target.dataset.a; if (!a || !S.sel) return;
  e.stopPropagation();
  const it = S.sel;
  if (a === 'drop') return deselect();
  deselect();
  if (a === 'look') run(() => lookItem(it));
  if (a === 'use') run(() => useAlone(it));
});
function give(id) { S.inv.push(id); S.newItem = id; sfx.pickup(); }
function take(id) { S.inv = S.inv.filter((x) => x !== id); if (S.sel === id) S.sel = null; }
async function pick(item, flag, text) {
  S.f[flag] = true; give(item); render();
  return text || `${ITEMS[item].name} eingesteckt.`;
}
async function lookItem(it) {
  const d = ITEMS[it];
  if (d.pic) return showPic(d.pic, d.line);
  return me(d.look);
}
async function combine(a, b) {
  const pair = [a, b].sort().join('+');
  if (pair === 'polaroid+zange') return me('Das Foto habe ich ja schon.');
  if (a === 'konfetti' || b === 'konfetti') return me('Konfetti kommt erst ganz am Ende!');
  sfx.wrong(); return me('Das passt nicht zusammen.');
}
async function useAlone(it) {
  if (ITEMS[it].pic) return showPic(ITEMS[it].pic, ITEMS[it].line);
  switch (it) {
    case 'taschenlampe':
      if (dunkel()) return licht();
      if (S.scene === 'lager') return leuchteHoehle();
      sfx.click(); return me('Klick. Hier ist es hell genug. Ich brauche eine dunkle Ecke.');
    case 'fernglas':
      if (S.scene === 'bauwagen') return goTo('fernglas');
      if (S.scene === 'lager') return me('Ich sehe das Dorf und den Kirchturm. Hübsch! Aber die Raketen stehen beim Bauwagen.');
      return me('Hier drin kann ich nicht weit gucken. Am besten durch ein großes Fenster.');
    case 'knallerbsen': sfx.snaps(2); return me('Peng! Peng! Hihi. Aber ich sollte nicht alle verknallen.');
    case 'luftschlange': return me('Ich rolle sie aus. Sie ist richtig lang!');
    case 'zange': sfx.click(); return me('Schnipp, schnapp! Die Zange funktioniert.');
    case 'partyhut': S.f.hutAuf = true; sfx.sparkle(); return line('hut');
    case 'wachsgiessen': S.f.orakel = true; sfx.sparkle(); return line('orakel');
    case 'korken': sfx.plop(); return me('Plopp! Ich habe ihn hochgeworfen und wieder gefangen.');
    case 'kalender': return me('Ich blättere. Januar, Februar … Dezember. Alles vorbei. Morgen gibt es einen neuen.');
    case 'konfetti': return me('Noch nicht! Konfetti gibt es, wenn das Feuerwerk startet.');
    case 'sicherung': return me('Die Sicherung gehört ins Pult. In das leere Fach.');
    case 'schluessel': return me('Der Schlüssel gehört ins Zündschloss am Pult.');
  }
  return me('Damit allein kann ich nichts anfangen.');
}

// ================= Bilder in Großansicht =================
function showPic(name, lineId) {
  return new Promise(async (res) => {
    const src = await loadImg(name);
    const d = overlay(`<div class="pic">${src ? `<img src="${src}" alt="">` : '<span>❓</span>'}<small>Tippen zum Schließen</small></div>`);
    d.classList.add('picwrap');
    let canClose = false;
    d.addEventListener('click', (e) => { e.stopPropagation(); if (!canClose || S.talking) return; d.remove(); res(); });
    if (lineId && !S.f['gesehen_' + lineId]) { S.f['gesehen_' + lineId] = true; await line(lineId); }
    canClose = true;
  });
}

// ================= Rätsel =================
// Schuppen: Mit der Taschenlampe findet man den Lichtschalter, danach bleibt das Licht an
async function licht() {
  if (S.f.schalter) return me('Da ist ja der Lichtschalter. Den muss ich nur noch drehen!');
  S.f.schalter = true; sfx.click(); S.pop.add('schalter'); render();
  return me('Klick! Ich leuchte mit der Taschenlampe an der Wand entlang … Da! Ein Lichtschalter!');
}
async function lichtAn() {
  if (S.f.licht) { sfx.click(); return 'Das Licht bleibt an. Hier drin ist es mir sonst zu gruselig.'; }
  S.f.licht = true; sfx.click(); render(); sfx.purr();
  return me('Klick! Die Lampe an der Decke geht an. Eine Werkbank, eine Kiste mit Blitz … und auf der Kiste schläft ein Kater!');
}
async function kistenSuchen() {
  if (S.f.erbsen) return 'In den Kisten sind nur noch Kabel und Schrauben.';
  sfx.whoosh(); await wait(300);
  return pick('knallerbsen', 'erbsen', 'Ich klappe die Kiste oben im Regal auf … Kabel, Schrauben und eine Schachtel Knallerbsen! Die machen PENG, wenn man sie wirft.');
}
async function catRun() {
  S.f.erbsenKatze = true; if (S.f.erbsenPk) take('knallerbsen');
  renderInv();
  sfx.snaps(3); await wait(400);
  S.f.katzeRennt = true; render(); sfx.hiss();
  await wait(1350);
  S.f.katzeRennt = false; S.f.katzeWeg = true;
  S.pop.add('sicherung_hs'); render(); sfx.sparkle();
  await line('kater_weg');
  return S.f.erbsenPk ? 'Die Knallerbsen sind jetzt alle.' : 'Unter Brummel lag die Sicherung! Und ein paar Knallerbsen sind noch übrig.';
}
async function angelFoto() {
  sfx.whoosh(); await wait(600);
  S.f.polaroid = true; give('polaroid'); render();
  await me('Ich greife mit der Kaminzange hinter den Ofen. Hab es! Ein Foto. Und keine verbrannten Finger.');
  return showPic('raetsel_polaroid', 'polaroid');
}
// Luftschlange am heißen Ofen: Sie verbrennt und ist weg (Papier + Hitze = keine gute Idee)
async function verbrennen() {
  take('luftschlange'); S.f.luftschlangeWeg = true; renderInv();
  sfx.whoosh(); setTimeout(() => sfx.hiss(), 300);
  await me('Ich schiebe die Luftschlange hinter den Ofen … Fffft! Sie fängt an zu kokeln! Schnell raus damit und in den Schnee. Na toll, die ist hin.');
  await line('brenn');
}
async function leuchteHoehle() {
  if (S.f.hoehleHell) return S.f.wimmelbild ? 'Ich leuchte noch mal in die Höhle. Da liegt nichts mehr, nur geklautes Zeug.' : 'Da hinten liegt immer noch das Bild!';
  S.f.hoehleHell = true; sfx.click(); S.pop.add('wimmel_hs'); render();
  return 'Ich leuchte ganz nach hinten in die Höhle. Da liegt ein Bild!';
}
async function sieheMuetze() {
  if (S.f.pkGesehen) return 'Die Mütze ist weg. Der Wichtel ist zur großen Tanne gerannt.';
  S.f.pkGesehen = true; sfx.whoosh();
  await line('muetze');
  render();   // Mütze verschwindet aus dem Bild
}
async function tauschPK() {
  if (S.f.pkSchluessel) return line('pk_danach');
  S.f.erbsenPk = true; if (S.f.erbsenKatze) take('knallerbsen');
  renderInv(); sfx.snaps(2);
  await line('pk_3');
  S.f.pkSchluessel = true; give('schluessel'); renderInv();
  await line('pk_4');
  S.pkFace = 'neutral'; render();
  if (!S.f.erbsenKatze) return 'Er hat sich ein paar Knallerbsen genommen. Der Rest ist noch in der Schachtel.';
}
function choose(options) {
  return new Promise((res) => {
    choicesEl.innerHTML = '';
    options.forEach(([text], i) => {
      const b = document.createElement('button'); b.textContent = text;
      b.addEventListener('click', (e) => { e.stopPropagation(); choicesEl.style.display = 'none'; res(i); });
      choicesEl.appendChild(b);
    });
    choicesEl.style.display = 'block';
  });
}
async function talkPK() {
  if (S.f.pkSchluessel) return line('pk_danach');
  let weiter = true;
  while (weiter) {
    const opts = [
      ['Hast du den Zündschlüssel?', async () => { await line('pk_1'); await line('pk_2'); return true; }],
      ['Wer bist du denn?', async () => { await line('pk_wer'); return true; }],
      ['Tschüss!', async () => { await line('pk_tschuess'); return false; }],
    ];
    const i = await choose(opts);
    weiter = await opts[i][1]();
    S.pkFace = 'neutral'; render();
  }
}

// Tipps von Funki
async function hint() {
  hideMenu();
  if (S.f.bereit) return line('tipp_knopf');
  // Stufe passt sich dem Fortschritt an: Wer schon den Hinweis hat, bekommt gleich die Lösung.
  // Funki hilft zuerst bei dem Rätsel, bei dem man am weitesten ist.
  const WEIT = { sicherung: S.f.katzeWeg || (has('knallerbsen') && S.f.licht), hebel: has('polaroid'), code: has('wimmelbild'),
    buchstaben: has('zettel') && S.f.fernInfo, schluessel: S.f.pkGesehen };
  const MITTE = { sicherung: S.f.licht || has('knallerbsen'), hebel: S.f.fotoGesehen, code: S.f.hoehleHell, buchstaben: has('zettel'), schluessel: false };
  const offen = CHAINS.filter((c) => !S.f['ok_' + c]);
  const open = offen.find((c) => WEIT[c]) || offen.find((c) => MITTE[c]) || offen[0];
  if (!open) return;
  const weit = WEIT[open], mitte = MITTE[open];
  S.hint[open] = Math.min(3, Math.max(S.hint[open] + 1, weit ? 3 : mitte ? 2 : 1));
  if (open === 'sicherung' && S.f.katzeWeg) return say('funki', 'Die Sicherung liegt auf der Kiste im Schuppen. Bring sie zum Pult!');
  return line(`tipp_${open}_${S.hint[open]}`);
}

// ================= Szenenwechsel =================
async function goTo(scene) {
  hideMenu(); labelEl.style.display = 'none';
  sfx.steps();
  S.scene = scene;
  render(); saveGame();
  if (scene === 'schuppen' && !S.f.licht && !S.f.schuppenInfo) { S.f.schuppenInfo = true; await run(() => line('schuppen_dunkel')); }
  if (scene === 'pult' && !S.f.pultInfo) { S.f.pultInfo = true; await run(() => line('pult_fehlt')); }
  if (scene === 'fernglas' && !S.f.fernInfo) { S.f.fernInfo = true; await run(() => line('fernglas_raketen')); }
  if (scene === 'lager' && S.f.pkGesehen && !S.f.pkInfo) { S.f.pkInfo = true; await run(() => me('Da sitzt der kleine Wichtel! Vor der Tanne.')); }
}
$('#btnBack').addEventListener('click', (e) => { e.stopPropagation(); if (!S.busy && !S.talking) goTo(SCENES[S.scene].back); });

// ================= HUD =================
$('#btnHint').addEventListener('click', (e) => { e.stopPropagation(); if (S.scene !== 'titel' && !S.talking) run(hint); });
function toggleBtn(sel, key, setter, onIcon, offIcon) {
  const btn = $(sel);
  btn.addEventListener('click', (e) => {
    e.stopPropagation(); S[key] = !S[key]; setter(S[key]);
    if (key === 'voice' && !S.voice) stopVoice();
    btn.textContent = S[key] ? onIcon : offIcon; btn.classList.toggle('off', !S[key]); btn.setAttribute('aria-pressed', S[key]);
  });
}
S.music = true; S.sfx = true;
toggleBtn('#btnMusic', 'music', setMusic, '🎵', '🎵');
toggleBtn('#btnSound', 'sfx', setSfx, '🔊', '🔇');
toggleBtn('#btnVoice', 'voice', setVoice, '🗣️', '🗣️');
loadImg('funki_neutral').then((src) => { if (src) $('#btnHint').innerHTML = `<img src="${src}" alt="Tipp">`; });

// ================= Schnee (three.js) =================
// Jede Schnee-Ebene wird einmal angelegt und danach nur pausiert oder fortgesetzt.
const snowLayers = {};
async function snow(which, on) {
  try {
    const canvas = $(which === 'full' ? '#snow' : '#scenesnow');
    canvas.style.display = on ? 'block' : 'none';
    let l = snowLayers[which];
    if (!l && on) {
      const { createSnow } = await import('./snow.js');
      l = snowLayers[which] = which === 'full' ? createSnow(canvas, { count: 500 }) : createSnow(canvas, { count: 260, speed: 0.8 });
    }
    if (l) on ? l.resume() : l.pause();
  } catch (err) { console.warn('Schnee nicht verfügbar', err); }
}

// ================= Videos & Overlays =================
function overlay(html = '') {
  const d = document.createElement('div'); d.className = 'full'; d.innerHTML = html;
  layer.appendChild(d); return d;
}
function playVideo(name, onStart) {
  return new Promise((res) => {
    if (!VIDEOS.has(name)) return res(null);
    const d = overlay();
    const v = document.createElement('video');
    Object.assign(v, { muted: true, playsInline: true, preload: 'auto' });
    v.setAttribute('playsinline', ''); v.src = `assets/video/${name}.mp4`;
    let started = false;
    const fail = () => { if (!started) { d.remove(); res(null); } };
    v.addEventListener('playing', () => { if (!started) onStart?.(); started = true; d.classList.add('fade'); });
    v.addEventListener('ended', () => res(d));
    v.addEventListener('error', fail);
    setTimeout(fail, 9000);
    d.appendChild(v);
    v.play().catch(() => {});
  });
}

// ================= Intro =================
async function titleScreen() {
  document.body.classList.add('hide-ui');
  const saved = loadGame();
  const src = await loadFirst(['bg_titel', 'bg_lager']);
  const t = overlay(`${src ? `<img src="${src}" alt="">` : ''}
    <div class="title">Wichtel-Alarm</div>
    <div class="subtitle">Ein kleines Silvesterabenteuer</div>
    <div class="tonhinweis"><span>♪</span>Am schönsten mit Ton<span>♪</span></div>
    <button class="startbtn">${saved ? 'Weiterspielen' : 'Spielen'}</button>
    ${saved ? '<button class="newbtn">Neu beginnen</button>' : ''}
    <div class="loading">Tippe auf Dinge, um sie anzusehen, zu nehmen oder zu benutzen.</div>`);
  snow('full', true);
  preload();
  t.querySelector('.startbtn').addEventListener('click', (e) => { e.stopPropagation(); startGame(t, saved); }, { once: true });
  t.querySelector('.newbtn')?.addEventListener('click', (e) => { e.stopPropagation(); clearGame(); startGame(t, null); }, { once: true });
}
function preload() {
  ['bg_pult', 'bg_pult_nah', 'bg_feld', 'bg_titel', 'bg_schuppen', 'bg_schuppen_hell', 'bg_feld_fernglas', 'bg_feld_fernglas_muetze', 'funki_neutral', 'funki_aufgeregt', 'funki_jubelnd',
    'pumpernickel_neutral', 'pumpernickel_trotzig', 'pumpernickel_begeistert', 'brummel_schlafend', 'brummel_erschrocken', ...CODE_SYM,
    ...Object.values(ITEMS).map((it) => it.img)].forEach((n) => loadImg(n));
}
async function startGame(t, saved) {
  initAudio(); startMusic();
  ['intro_1', 'intro_2', 'pult_fehlt'].forEach((id) => loadVoice(id));
  if (VIDEOS.has('vid_feuerwerk')) setTimeout(() => fetch('assets/video/vid_feuerwerk.mp4').catch(() => {}), 8000);
  if (window.speechSynthesis) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); }
  try { await document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }); } catch {}
  try { await screen.orientation?.lock?.('landscape'); } catch {}
  fit();
  t.querySelector('.startbtn').remove(); t.querySelector('.newbtn')?.remove(); t.querySelector('.loading')?.remove();
  if (saved) return continueGame(t, saved);
  t.querySelectorAll('.title, .subtitle, .tonhinweis').forEach((el) => { el.style.transition = 'opacity 1s'; el.style.opacity = 0; });
  S.busy = true;
  S.scene = 'bauwagen';
  t.querySelector('img')?.classList.add('kb-in'); await wait(2600);   // Kamerafahrt auf die Bauwagentür (kein Introvideo)
  render();
  t.style.transition = 'opacity 1.2s'; t.style.opacity = 0;
  snow('full', false);
  await wait(1200); t.remove();
  document.body.classList.remove('hide-ui');
  await line('intro_1');
  await line('intro_2');
  S.busy = false; S.started = true; clockRun(true); saveGame();
  idleHint();
}
async function continueGame(t, d) {
  S.busy = true;
  Object.assign(S, { scene: d.scene, inv: d.inv, f: { ...S.f, ...d.f }, hint: { ...S.hint, ...d.hint } });
  playMs = d.playMs || 0;
  render();
  t.querySelectorAll('.title, .subtitle, .tonhinweis').forEach((el) => { el.style.transition = 'opacity .6s'; el.style.opacity = 0; });
  t.style.transition = 'opacity 1s'; t.style.opacity = 0;
  snow('full', false);
  await wait(1000); t.remove();
  document.body.classList.remove('hide-ui');
  S.started = true; clockRun(true);
  await line('zurueck');
  S.busy = false;
  idleHint();
}
// Nach 75 Sekunden ohne Fortschritt meldet sich Funki leise (einmal je Flaute)
function idleHint() {
  let last = Date.now(), lastState = '', said = false;
  setInterval(() => {
    const state = JSON.stringify([S.inv, S.f]);
    if (state !== lastState) { lastState = state; last = Date.now(); said = false; }
    if (!said && !S.busy && !S.talking && !S.done && Date.now() - last > 75000) { said = true; run(() => line('leerlauf')); }
  }, 5000);
}

// ================= Finale =================
async function finale() {
  clockRun(false); S.done = true; clearGame();
  uhr('0:00');
  document.body.classList.add('hide-ui');
  stopMusic();
  await wait(400);
  grandAuld();
  // Blick aufs Abschussfeld (Startbild des Feuerwerksvideos), dann Video oder gezeichnetes Feuerwerk
  const feld = await loadFirst(['bg_feld', 'bg_lager']);
  const still = overlay(feld ? `<img src="${feld}" alt="">` : '');
  still.classList.add('fade');
  await wait(2200);
  // Der Ton des Videos liegt als eigene Datei vor und läuft über Web Audio (zuverlässig auch auf dem iPhone)
  let out = await playVideo('vid_feuerwerk', () => sfx.feuerwerk());
  if (out) still.remove();
  else {
    out = still;
    const c = document.createElement('canvas'); c.width = W; c.height = H; c.className = 'fwcanvas'; out.appendChild(c);
    const GESTELLE = [[250, 560], [520, 590], [650, 590], [780, 590], [1015, 515], [1390, 515]];
    await fireworks(c, { duration: 15000, text: '2027', from: GESTELLE, onLaunch: (d) => sfx.rocket(d) });
  }
  const card = document.createElement('div'); card.className = 'endcard';
  card.innerHTML = '<h1></h1><p></p><p class="extra"></p>';
  const sec = Math.round(playTime() / 1000);
  const extra = [`Deine Zeit: ${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`];
  if (sec < 300) extra.push('🏅 Blitzschnell!');
  if (S.f.hutAuf) extra.push('🥳 Partyhut auf');
  if (S.f.orakel) extra.push('🔮 Wachsorakel befragt');
  if (has('konfetti')) extra.push('🎊 Konfetti dabei');
  card.querySelector('.extra').textContent = extra.join('   ·   ');
  card.querySelector('h1').textContent = CONFIG.gruss;
  card.querySelector('p').textContent = CONFIG.unterzeile;
  out.appendChild(card); void card.offsetWidth;
  card.classList.add('on');
  if (has('konfetti')) confetti(out);
  await wait(1200);
  await line('finale');
  const again = document.createElement('button'); again.className = 'startbtn endbtn'; again.textContent = 'Nochmal spielen';
  again.addEventListener('click', () => location.reload());
  out.appendChild(again);
}
function confetti(parent) {
  const cols = ['#ffd45e', '#ff6bb5', '#6bd0ff', '#9dff8a', '#ff8a5e'];
  for (let i = 0; i < 90; i++) {
    const p = document.createElement('i'); p.className = 'konfetti';
    Object.assign(p.style, { left: Math.random() * W + 'px', background: cols[i % cols.length], animationDelay: Math.random() * 2.5 + 's', animationDuration: 3 + Math.random() * 3 + 's', transform: `rotate(${Math.random() * 360}deg)` });
    parent.appendChild(p);
  }
}

titleScreen();
