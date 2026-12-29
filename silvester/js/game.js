// Wichtel-Alarm um Mitternacht – ein kleines Silvester-Point-and-Click-Adventure
import { options, setupOptions } from "./options.js";
import { NAMES, LINES, ITEMS } from './texte.js';
import {
  initAudio,
  setMusic,
  setSfx,
  setVoice,
  startMusic,
  stopMusic,
  sfx,
  duckMusic,
  loadVoice,
  playVoice,
} from './audio.js';
import { fireworks } from './feuerwerk.js';

import { S, has, fertig, repair, SAVE_KEY, CHAINS, HEBEL_ZIEL, CODE_ZIEL, BUCHSTABEN, WORT } from './state.js';
import { focusHint, contextualTip } from './hints.js';
import { voice, stopVoice, speakTTS, VOICE_MODE } from './speech.js';
import { showPicture, drawNote, pinClue } from './pictures.js';
import { decorate, icon } from './art.js';
import { createScenes } from './scenes.js';
import { createSnow } from './snow.js';
// ================= Einstellungen =================
const params = new URLSearchParams(location.search);
const CONFIG = {
  gruss: params.get('gruss') || 'Frohes neues Jahr 2027!',
  unterzeile: params.get('von') ? `wünscht ${params.get('von')}` : 'wünscht Familie Wegemann',
};
const W = 1672,
  H = 941;
const SHORT_SHOW = { video: 'vid_feuerwerk', sound: 'feuerwerk', fallbackMs: 15000 };
const LONG_SHOW = { video: 'Feuerwerk-2027', sound: 'feuerwerk_lang', fallbackMs: 24000 };
let show, finaleClip;
if (params.has('debug')) document.body.classList.add('debug');

// ================= Bilder laden =================
const EXT = ['webp', 'png', 'jpg'];
const folder = (n) =>
  /^bg_/.test(n)
    ? 'bg'
    : /^(funki_|pumpernickel_|brummel_)/.test(n)
      ? 'figuren'
      : /^raetsel_/.test(n)
        ? 'raetsel'
        : 'objekte';
const imgCache = new Map();
function loadImg(name) {
  if (imgCache.has(name)) return imgCache.get(name);
  const p = new Promise((res) => {
    let i = 0;
    const img = new Image();
    const tryNext = () => {
      if (i >= EXT.length) return res(null);
      img.src = `assets/img/${folder(name)}/${name}.${EXT[i++]}`;
    };
    img.onload = () => res(img.src);
    img.onerror = tryNext;
    tryNext();
  });
  imgCache.set(name, p);
  return p;
}
async function loadFirst(names) {
  for (const n of [].concat(names)) {
    const s = await loadImg(n);
    if (s) return s;
  }
  return null;
}

// ================= Rätsel-Daten =================

const CODE_SYM = ['glueck_schornsteinfeger', 'glueck_kleeblatt', 'glueck_hufeisen', 'glueck_schwein'];
const CODE_EMOJI = ['🎩', '🍀', '🧲', '🐷'];

if (params.has('debug')) window.__S = S;

// ================= DOM & Skalierung =================
const $ = (s) => document.querySelector(s);
const stage = $('#stage'),
  sceneEl = $('#scene'),
  layer = $('#layer');
const sayEl = $('#say'),
  menuEl = $('#menu'),
  choicesEl = $('#choices'),
  labelEl = $('#label');
const invItems = $('#invItems'),
  invActions = $('#invActions');
let scale = 1;
function fit() {
  scale = Math.min(innerWidth / W, innerHeight / H);
  stage.style.setProperty('--px', 1 / scale + 'px');
  stage.style.setProperty('--ratio', Math.min(1.48, Math.max(1, 0.49 / scale)));
  stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
}
addEventListener('resize', fit);
fit();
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
  el.textContent = text || (S.f.gezaehlt ? '23:59:59' : UHR[fertig()]);
  const [h, m] = el.textContent.split(':').map(Number);
  stage.style.setProperty('--min', m * 6 + 'deg');
  stage.style.setProperty('--hour', (h % 12) * 30 + m / 2 + 'deg');
}

// ================= Sprechen =================
let skipFn = null;
let lastSpeech;
const PORTRAIT = { funki: ['funki_neutral', '✨'], pk: ['pumpernickel_neutral', '🧝'] };
async function say(who, text, id, face) {
  hideMenu();
  lastSpeech = [who, text, id, face];
  const clean = text.replace(/\[[^\]]*\]\s*/g, '');
  sayEl.className = who;
  sayEl.querySelector('.txt b').textContent = NAMES[who] || '';
  sayEl.querySelector('.txt span').textContent = clean;
  const pic = sayEl.querySelector('.portrait');
  pic.innerHTML = '';
  if (PORTRAIT[who]) {
    const [img, emo] = PORTRAIT[who];
    const name = face ? [`${img.split('_')[0]}_${face}`, img] : img;
    loadFirst(name).then((src) => {
      pic.innerHTML = src ? `<img src="${src}" alt="">` : `<span>${emo}</span>`;
    });
  }
  sayEl.style.display = 'flex';
  S.talking = true;
  labelEl.style.display = 'none';
  document.body.classList.add('speaking');
  duckMusic(true);
  await new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      stopVoice();
      resolve();
    };
    skipFn = finish;
    const t0 = Date.now(),
      minT = Math.max(2000, clean.length * 65);
    voice(id, clean, who, () => done).then((r) => {
      const rest = r === 'done' && S.voice ? 350 : Math.max(0, minT - (Date.now() - t0));
      setTimeout(finish, rest);
    });
  });
  duckMusic(false);
  document.body.classList.remove('speaking');
  sayEl.style.display = 'none';
  S.talking = false;
  skipFn = null;
}
const me = (t) => say('me', t);
// Gesichtsausdruck der Figur nach dem Audio-Tag am Zeilenanfang (Tags auf Englisch für ElevenLabs v3)
const FACE = {
  jubelnd: /happy|laughs|giggles/,
  aufgeregt: /excited|nervous|shouts|startled/,
  trotzig: /pouting|scoffs/,
  begeistert: /excited|cheerfully/,
};
function line(id) {
  const [who, text] = LINES[id];
  const tag = (text.match(/^\[([^\]]*)\]/) || [])[1] || '';
  const face = Object.keys(FACE).find(
    (k) => FACE[k].test(tag) && (who === 'funki' ? ['jubelnd', 'aufgeregt'] : ['trotzig', 'begeistert']).includes(k)
  );
  if (who === 'pk') {
    S.pkFace = face || 'neutral';
    if (S.scene === 'lager') render();
  }
  return say(who, text, id, face);
}

// Klick überspringt laufenden Text
// Ein Klick gehört genau einer Aktion, auch wenn dabei ein Dialog endet.
stage.addEventListener(
  'click',
  (e) => {
    if (S.f.gezaehlt && !S.done && !e.target.closest('[data-hs="knopf"],#hud')) {
      e.stopImmediatePropagation();
      e.preventDefault();
      return;
    }
    if (S.talking && skipFn && !e.target.closest('#hud')) {
      e.stopImmediatePropagation();
      e.preventDefault();
      skipFn();
    }
  },
  true
);
document.addEventListener('keydown', (e) => {
  if (!e.defaultPrevented && S.talking && (e.key === ' ' || e.key === 'Enter')) {
    e.preventDefault();
    skipFn?.();
  }
  if (e.key === 'Escape') {
    hideMenu();
    if (S.sel) deselect();
  }
});

// ================= Szenen =================
const SCENES = createScenes(pultWidgets);

// ================= Hotspots =================
const DEFAULTS = {
  look: ['Nichts Besonderes.', 'Sieht ganz normal aus.'],
  take: ['Das bleibt lieber, wo es ist.', 'Das brauche ich nicht.', 'Nö.'],
  use: ['Ich wüsste nicht, wie.', 'Da passiert nichts.'],
  item: ['Das bringt nichts.', 'Das funktioniert so nicht.', 'Nein, das passt nicht.'],
};
const dunkel = () => S.scene === 'schuppen' && !S.f.licht;
const DUNKEL = 'Es ist stockdunkel. Ich taste an der Wand nach einem Lichtschalter, aber ich finde keinen.';
const HS = {
  // --- Bauwagen ---
  tuer: { name: 'Tür nach draußen', go: 'lager' },
  steuerpult: { name: 'Steuerpult (Klappe öffnen)', go: 'pult' },
  uhr: {
    name: 'Uhr',
    look: () => `Die Uhr zeigt ${UHR[fertig()]}. Bald ist Mitternacht!`,
    take: 'Die Uhr bleibt hängen. Sonst weiß keiner, wie spät es ist.',
  },
  deckenlampe: {
    name: 'Deckenlampe',
    look: 'Eine Lampe an der Decke. Sie macht den Bauwagen schön gemütlich.',
    take: 'Da komme ich nicht dran. Und sie bleibt besser, wo sie ist.',
  },
  metall: {
    name: 'Metallkiste',
    look: 'Eine Werkzeugkiste aus Metall.',
    use: () => options.extras ? familyPhoto() : 'Ein Schraubenzieher und ein paar alte Schrauben.',
  },
  regal: {
    name: 'Holzkiste',
    look: () =>
      S.f.erbsen
        ? 'Jetzt liegen nur noch Kabel und Schrauben in der Holzkiste.'
        : 'Eine Holzkiste. Aus dem Deckel schaut ein Stück buntes Papier heraus.',
    take: () => kistenSuchen(),
    use: () => kistenSuchen(),
  },
  fenster: {
    name: 'Fenster',
    look: 'Draußen auf dem Feld stehen die Raketen. Sie warten auf Mitternacht. Von hier sind sie aber ganz klein.',
    use: () =>
      S.f.fernglas
        ? 'Mit dem Fernglas könnte ich genauer hingucken.'
        : 'Ich drücke die Nase an die Scheibe. Die Raketen sind zu weit weg.',
    item: (i) => (i === 'fernglas' ? goTo('fernglas') : null),
  },
  fensterbank: {
    name: 'Fensterbank',
    look: () =>
      S.f.fernglas && S.f.lampe ? 'Eine leere Fensterbank.' : 'Auf der Fensterbank liegen Sachen. Mal genauer ansehen!',
  },
  heizung: {
    name: 'Heizofen',
    look: () => {
      if (options.extras && S.f.ofenGesehen) return line('warm');
      S.f.ofenGesehen = true;
      return S.f.polaroid ? 'Ein kleiner Heizofen. Schön warm hier drin.' : 'Ein kleiner Heizofen. Dahinter klemmt etwas!';
    },
    take: 'Autsch, heiß!',
    use: 'Ich wärme mir die Hände. Herrlich.',
    item: (i) =>
      S.f.polaroid
        ? null
        : i === 'zange'
          ? angelFoto()
          : i === 'luftschlange'
            ? 'Papier am heißen Ofen? Lieber nicht. Ich brauche eine lange Zange.'
            : null,
  },
  haken: { name: 'Haken', look: 'Ein leerer Haken. Hier hängt sonst die Jacke vom Feuerwerker.' },
  lampe_hs: {
    name: 'Taschenlampe',
    look: 'Eine Taschenlampe liegt auf der Fensterbank.',
    take: () => pick('taschenlampe', 'lampe', 'Die Taschenlampe nehme ich mit. Für dunkle Ecken.'),
  },
  fernglas_hs: {
    name: 'Fernglas',
    look: 'Ein altes Fernglas.',
    take: () => pick('fernglas', 'fernglas', 'Ein Fernglas! Damit kann man ganz weit gucken.'),
  },
  zettel_hs: {
    name: 'Zettel',
    look: 'An die Wand ist ein Zettel geklebt. Mit Bildern drauf!',
    take: () => pick('zettel', 'zettel', 'Den Zettel nehme ich mit.'),
  },
  korken_hs: {
    name: 'Sektkorken',
    look: 'Ein Sektkorken auf dem Regal.',
    take: () => pick('korken', 'korken', 'Ein Korken für die Silvesterparty!'),
  },
  kalender_hs: {
    name: 'Kalender',
    look: 'Ein Kalender von 2026. Nur noch das letzte Blatt hängt dran.',
    take: () => pick('kalender', 'kalender', 'Den alten Kalender nehme ich mal mit.'),
  },
  polaroid_hs: {
    name: 'Foto',
    look: () => {
      S.f.fotoGesehen = true;
      return 'Hinter dem Heizofen klemmt ein Foto! Das ist wohl einem Wichtel runtergefallen.';
    },
    take: () => {
      S.f.fotoGesehen = true;
      return 'Autsch! Der Ofen ist viel zu heiß. Da fasse ich nicht hinter. Ich brauche etwas Langes, das nicht heiß wird.';
    },
    item: (i) =>
      i === 'zange'
        ? angelFoto()
        : i === 'luftschlange'
          ? 'Papier am heißen Ofen? Lieber nicht. Ich brauche eine lange Zange.'
          : null,
  },

  // --- Pult (Nahansicht) ---
  fach: {
    name: 'Sicherungsfach',
    look: () =>
      S.f.ok_sicherung
        ? 'Die Sicherung sitzt. Das Pult summt.'
        : 'Hier gehört die Sicherung hinein. Das Fach ist leer.',
    take: () => (S.f.ok_sicherung ? 'Die bleibt drin!' : 'Da ist nichts drin.'),
    item: (i) => (i === 'sicherung' ? einsetzen('sicherung') : null),
  },
  schloss: {
    name: 'Zündschloss',
    look: () => (S.f.ok_schluessel ? 'Der Schlüssel steckt.' : 'Ein Schlüsselloch. Der Zündschlüssel fehlt.'),
    item: (i) => (i === 'schluessel' ? einsetzen('schluessel') : null),
  },
  knopf: { name: 'Roter Knopf' },
  pultfenster: { name: 'Fenster', look: 'Draußen ist es dunkel. Noch.' },

  // --- Fernglas ---
  blume: { name: 'Blumen-Rakete', look: 'Eine Rakete mit einer Blume obendrauf. Auf dem Schild steht ein G.' },
  mond: { name: 'Mond-Rakete', look: 'Eine Rakete mit einem Mond obendrauf. Auf dem Schild steht ein E.' },
  herz: { name: 'Herz-Rakete', look: 'Eine Rakete mit einem Herz obendrauf. Auf dem Schild steht ein N.' },
  stern: { name: 'Stern-Rakete', look: 'Eine Rakete mit einem Stern obendrauf. Auf dem Schild steht ein P.' },
  himmel: { name: 'Himmel', look: 'Der Himmel ist noch ganz leer. Nur Sterne.' },
  muetze: { name: 'Rote Mütze', look: () => sieheMuetze(), use: () => sieheMuetze() },

  // --- Schuppen ---
  werkzeug: {
    name: 'Werkzeug',
    look: () => (dunkel() ? DUNKEL : 'Säge, Hammer, Zange. Hier wird gebastelt.'),
    take: 'Das brauche ich nicht. Ich will ja nichts zersägen.',
  },
  regal_s: {
    name: 'Regal',
    look: () => (dunkel() ? DUNKEL : 'Kisten und Papprollen. Leere Raketenhülsen. Die sind schon verknallt.'),
  },
  kabel: {
    name: 'Kabel',
    look: () => (dunkel() ? DUNKEL : 'Zwei lange Kabel. Für das Feuerwerk. Die sind in Ordnung.'),
    take: 'Die Kabel bleiben hier.',
  },
  fenster_s: { name: 'Fenster', look: 'Mondlicht fällt durchs Fenster. Der Himmel ist noch ganz ruhig.' },
  gartengeraet: {
    name: 'Gartengeräte',
    look: () => (dunkel() ? DUNKEL : 'Gießkanne, Schaufel und Rechen. Im Winter haben die Urlaub.'),
  },
  werkbank: {
    name: 'Werkbank',
    look: () =>
      dunkel()
        ? DUNKEL
        : 'Die Werkbank vom Feuerwerker.' + (S.f.luftschlange ? '' : ' Darauf liegt eine Luftschlange.'),
  },
  kiste: {
    name: 'Kiste mit Blitz',
    look: () =>
      dunkel()
        ? 'Da steht eine große Kiste. Mehr sehe ich nicht.'
        : S.f.katzeWeg
          ? S.f.sicherung
            ? 'Eine leere Kiste.'
            : 'Auf der Kiste liegt die Sicherung!'
          : 'Eine Kiste mit Blitz. Da sind bestimmt Sicherungen drin. Aber Brummel liegt drauf.',
    take: () => (dunkel() ? DUNKEL : 'Die Kiste ist viel zu schwer.'),
  },
  luftschlange_hs: {
    name: 'Luftschlange',
    look: 'Eine Luftschlange, aufgerollt.',
    take: () => pick('luftschlange', 'luftschlange', 'Eine Luftschlange. Ausgerollt ist sie richtig lang!'),
  },
  zange_hs: {
    name: 'Kaminzange',
    look: 'An der Wand hängt eine lange Zange aus Metall.',
    take: () => pick('zange', 'zange', 'Eine Kaminzange! Damit kann man Sachen aus heißen Ecken holen.'),
  },
  wachs_hs: {
    name: 'Wachsgieß-Set',
    look: 'Ein Löffel mit buntem Wachs.',
    take: () => pick('wachsgiessen', 'wachs', 'Ein Wachsgieß-Set. Damit kann man in die Zukunft gucken.'),
  },
  kater: {
    name: 'Kater Brummel',
    look: async () => {
      if (!S.f.katerGesehen) {
        S.f.katerGesehen = true;
        await line('kater_schlaeft');
        return;
      }
      return 'Kater Brummel schläft tief und fest. Genau auf der Kiste.';
    },
    talk: async () => {
      sfx.purr();
      return 'Miez, miez? Brummel schnurrt einfach weiter. So leise kriege ich ihn nicht wach.';
    },
    item: () => 'Brummel schläft einfach weiter. Der hat aber einen tiefen Schlaf!',
  },
  sicherung_hs: {
    name: 'Sicherung',
    look: 'Die Hauptsicherung!',
    take: () => pick('sicherung', 'sicherung', 'Die Sicherung! Schnell zum Pult damit.'),
  },

  // --- Wichtel-Lager ---
  spuren: { name: 'Kleine Fußspuren', look: () => line('spuren') },
  tanne: { name: 'Große Tanne', look: 'Eine riesige, alte Tanne. Unten hat sie ein Loch. Wohnt da etwa jemand?' },
  lichter: {
    name: 'Lichterkette',
    look: 'Bunte Lichter. Gelb und pink. Die Wichtel haben es sich gemütlich gemacht.',
    take: 'Die gehört den Wichteln.',
  },
  dorf: { name: 'Dorf', look: 'Da unten liegt das Dorf. Alle warten auf das Feuerwerk.' },
  berge: { name: 'Berge', look: 'Schneeberge im Mondlicht. Wunderschön.' },
  hoehle: {
    name: 'Wichtelhöhle',
    look: () =>
      S.f.hoehleHell
        ? S.f.wimmelbild
          ? 'Die Wichtelhöhle. Lauter geklautes Zeug.'
          : 'Ganz hinten liegt ein Bild!'
        : 'Die Wichtelhöhle! Ein Teppich, eine Laterne, lauter geklautes Zeug. Ganz hinten ist es aber stockdunkel.',
    take: 'Das gehört alles den Wichteln. Na ja. Eigentlich nicht.',
    use: () =>
      S.f.hoehleHell
        ? S.f.wimmelbild
          ? 'Ich habe schon alles gesehen.'
          : 'Hinten liegt ein Bild. Das nehme ich mit!'
        : 'Ich taste im Dunkeln. Ich sehe nichts. Ich brauche Licht!',
    item: (i) => (i === 'taschenlampe' ? leuchteHoehle() : null),
  },
  stumpf: { name: 'Baumstumpf', look: 'Ein Baumstumpf als Partytisch. Die Wichtel feiern wohl gern.' },
  hut_hs: {
    name: 'Partyhut',
    look: 'Ein glitzernder Partyhut.',
    take: () => pick('partyhut', 'hut', 'Ein Partyhut! Sehr schick.'),
  },
  konfetti_hs: {
    name: 'Konfetti',
    look: 'Eine Tüte Konfetti.',
    take: () => pick('konfetti', 'konfetti', 'Konfetti! Das heben wir für später auf.'),
  },
  wimmel_hs: {
    name: 'Bild',
    look: 'Ein Bild mit ganz vielen Sachen drauf.',
    take: () => pick('wimmelbild', 'wimmelbild', 'Das Bild nehme ich mit.'),
  },
  pk: {
    name: 'Pumpernickel',
    look: 'Ein kleiner Wichtel mit einer riesigen roten Mütze. Er grinst frech.',
    take: async () => {
      await line('pk_nein');
    },
    use: () => talkPK(),
    talk: () => talkPK(),
    item: (i) => (i === 'knallerbsen' ? tauschPK() : line('pk_nein')),
  },
};

// ================= Rendern =================
function spriteEl(sp) {
  const el = document.createElement('div');
  el.className = 'sprite' + (sp.top ? ' top' : '') + (sp.cls ? ' ' + sp.cls : '') + (sp.h ? ' fixh' : '');
  el.style.left = sp.x + 'px';
  el.style.top = sp.y + 'px';
  if (sp.h) el.style.height = sp.h + 'px';
  else el.style.width = sp.w + 'px';
  el.dataset.hs = sp.hs;
  el.dataset.id = sp.id || sp.hs;
  if (S.pop.has(sp.id)) el.classList.add('pop');
  loadFirst(sp.img).then((src) => {
    if (src) {
      const im = new Image();
      im.src = src;
      im.draggable = false;
      el.appendChild(im);
      if (options.life && sp.cls === 'sleep') {
        // Bewegliche Details bleiben innerhalb der Silhouette der schlafenden Katze.
        for (const part of ['ear', 'tail']) {
          const detail = im.cloneNode();
          detail.alt = '';
          detail.className = part;
          el.append(detail);
        }
      }
      if (options.life && sp.hs === 'pk' && !S.f.erbsenPk) {
        el.classList.add('hidingKey');
        if (src.endsWith('pumpernickel_neutral.webp')) {
          const lids = document.createElement('i');
          lids.className = 'lids';
          el.append(lids);
        }
      }
      if (sp.img === 'zettel') drawNote(im);
    } else {
      el.classList.add('ph');
      el.classList.remove('fixh');
      const sz = sp.w || Math.round(sp.h * 0.6);
      el.style.width = sz + 'px';
      el.style.height = (sp.h || sz) + 'px';
      el.innerHTML = `<span>${sp.emoji || '❓'}</span><small>${[].concat(sp.img)[0]}</small>`;
    }
  });
  if (dunkel()) {
    el.classList.add('silhouette');
    el.setAttribute('aria-hidden', 'true');
  } else bindHs(el, sp.hs);
  return el;
}
function bindHs(el, id) {
  el.dataset.hs = id;
  el.setAttribute('aria-label', HS[id].name);
  if (!el.classList.contains('silhouette')) {
    el.setAttribute('role', 'button');
    el.tabIndex = 0;
    el.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      const r = el.getBoundingClientRect();
      el.dispatchEvent(
        new MouseEvent('click', { bubbles: true, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2 })
      );
    });
  }
  el.addEventListener('click', (e) => onHotspot(id, e));
  el.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'mouse') showLabel(id, e);
  });
  el.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') showLabel(id, e);
  });
  el.addEventListener('pointerleave', () => {
    labelEl.style.display = 'none';
  });
}
function render() {
  const sc = SCENES[S.scene];
  if (!sc) return;
  const name = sc.bgAlt?.() || sc.bg;
  let bg = sceneEl.querySelector('.bg');
  if (!bg) {
    bg = new Image();
    bg.className = 'bg';
    bg.draggable = false;
    sceneEl.prepend(bg);
  }
  if (bg.dataset.name !== name) {
    bg.dataset.name = name;
    loadFirst([name, sc.bg]).then((src) => {
      if (src && bg.dataset.name === name) bg.src = src;
    });
  }
  for (const child of [...sceneEl.children]) if (child !== bg) child.remove();
  sceneEl.dataset.place = S.scene;
  sceneEl.classList.toggle('lively', options.life);
  if (options.life && S.scene === 'lager') {
    const snow = document.createElement('div');
    snow.className = 'branchSnow deco';
    for (let i = 0; i < 13; i++) {
      const flake = document.createElement('i');
      flake.style.left = Math.random() * 85 + 'px';
      flake.style.animationDelay = Math.random() * .34 + 's';
      snow.append(flake);
    }
    sceneEl.append(snow);
  }
  sceneEl.classList.toggle('discover', options.discover && !dunkel());
  sceneEl.classList.toggle('touchHelp', options.touch);
  sceneEl.classList.toggle('nachtlicht', !!sc.dim);
  decorate(sceneEl, S, options.lamps ? (chain) => run(() => {
    hideMenu();
    if (S.sel) deselect();
    if (S.f['ok_' + chain]) return line('ok_' + chain);
    S.focus = chain;
    return hint();
  }) : null);

  stage.classList.toggle('party', options.extras && !!S.f.hutAuf);
  stage.classList.toggle('excited', options.extras && fertig() === 4);
  for (const [id, x, y, w, h, show] of sc.rects) {
    if (show && !show()) continue;
    const d = document.createElement('div');
    d.className = 'hs' + (HS[id].go ? ' exit' : '');
    Object.assign(d.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
    bindHs(d, id);
    sceneEl.appendChild(d);
  }
  for (const sp of sc.sprites().filter(Boolean)) sceneEl.appendChild(spriteEl(sp));
  sceneEl.classList.toggle('typing', S.scene === 'pult' && !!S.pad);
  for (const w of sc.widgets?.() || []) sceneEl.appendChild(w);
  for (const ex of sc.exits || []) {
    const b = document.createElement('button');
    b.className = 'exitbtn';
    b.innerHTML = ex.dir === '◀' ? `<i>◀</i>${ex.label}` : `${ex.label}<i>▶</i>`;
    b.style[ex.dir === '◀' ? 'left' : 'right'] = '24px';
    b.style.bottom = '149px';
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      if (S.busy || S.talking) return;
      if (S.sel) deselect();
      run(() => goTo(ex.go));
    });
    sceneEl.appendChild(b);
  }
  // Erst nach einem Blick durchs Fernglas, wenn die Mütze übersehen wurde.
  if (options.tracks && S.scene === 'lager' && S.f.fernInfo && !S.f.pkGesehen) {
    const tracks = document.createElement('div');
    tracks.className = 'trail';
    for (let i = 0; i < 8; i++) tracks.append(document.createElement('i'));
    bindHs(tracks, 'spuren');
    sceneEl.append(tracks);
  }
  S.pop.clear();
  $('#btnBack').style.display = sc.back ? 'block' : 'none';
  snow('scene', !!sc.snow);
  uhr();
  renderInv();
}
function renderInv() {
  const scroll = invItems.scrollLeft;
  invItems.replaceChildren();
  for (const id of S.inv) {
    const it = ITEMS[id],
      d = document.createElement('button');
    d.className = 'item' + (S.sel === id ? ' sel' : '') + (S.newItem === id ? ' new' : '');
    d.title = it.name;
    d.setAttribute('aria-label', it.name);
    d.dataset.item = id;
    d.setAttribute('aria-pressed', String(S.sel === id));
    loadImg(it.img || id).then((src) => {
      d.innerHTML = src ? `<img src="${src}" alt="">` : `<span class="ph">${it.emoji}</span>`;
    });
    if (id === 'zettel') loadImg(it.img).then(() => drawNote(d.querySelector('img')));
    d.addEventListener('click', () => onItem(id));
    d.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') showLabelText(it.name, e);
    });
    d.addEventListener('pointerleave', () => {
      labelEl.style.display = 'none';
    });
    invItems.appendChild(d);
  }
  invItems.scrollLeft = scroll;
  if (S.newItem) invItems.scrollLeft = invItems.scrollWidth;
  S.newItem = null;
  invActions.classList.toggle('on', !!S.sel);
  if (S.sel) {
    const it = ITEMS[S.sel];
    $('#invName').textContent = it.name;
    const use = invActions.querySelector('[data-a=use]');
    use.hidden = !!it.pic && !canPin(S.sel);
    use.textContent = it.pic ? 'Anheften' : 'Benutzen';
    positionActions();
  }
}
function positionActions() {
  const target = invItems.querySelector('.sel');
  if (!target) return;
  const r = target.getBoundingClientRect(),
    left = (r.x + r.width / 2 - stage.getBoundingClientRect().x) / scale;
  invActions.style.left =
    Math.max(16, Math.min(W - invActions.offsetWidth - 16, left - invActions.offsetWidth / 2)) + 'px';
}
invItems.addEventListener('scroll', positionActions);
addEventListener('resize', positionActions);
function showLabel(id, e) {
  const n = HS[id].name;
  showLabelText(S.sel ? `${ITEMS[S.sel].name} → ${n}` : n, e);
}
function showLabelText(t, e) {
  if (S.busy || S.talking || menuEl.style.display === 'block') return;
  const p = toBase(e);
  labelEl.textContent = t;
  labelEl.style.left = p.x + 'px';
  labelEl.style.top = p.y + 'px';
  labelEl.style.display = 'block';
  const half = labelEl.offsetWidth / 2 + 8;
  labelEl.style.left = Math.max(half, Math.min(W - half, p.x)) + 'px';
  labelEl.style.top = Math.max(labelEl.offsetHeight * 1.35, p.y) + 'px';
}

// ================= Pult: Hebel, Code, Buchstaben =================
function widget(cls, x, y, onTap) {
  const d = document.createElement('button');
  d.className = cls;
  d.style.left = x + 'px';
  d.style.top = y + 'px';
  d.addEventListener('click', (e) => {
    e.stopPropagation();
    if (S.busy || S.talking || S.done) return;
    hideMenu();
    if (S.sel) {
      const it = S.sel;
      deselect();
      run(() => me(`${ITEMS[it].name}? Das passt hier nicht.`));
      return;
    }
    if (d.classList.contains('letterkey') && scale < 0.64 && !S.f.ok_buchstaben && !S.pad) {
      S.pad = true;
      sceneEl.classList.add('typing');
      S.focus = 'buchstaben';
      return;
    }
    run(onTap);
  });
  return d;
}
function pultWidgets() {
  const out = [];
  // Hebel
  const farben = ['rot', 'gelb', 'gruen'];
  [697, 856, 1016].forEach((x, i) => {
    const d = widget(
      `lever ${farben[i]} ${['down', 'mid', 'up'][S.f.lev[i]]}${S.f.ok_hebel ? ' fest' : ''}`,
      x,
      230,
      () => hebel(i)
    );
    d.innerHTML = '<div class="shaft"></div><div class="knob"></div>';
    d.setAttribute('aria-label', 'Hebel ' + farben[i] + ', ' + ['unten', 'Mitte', 'oben'][S.f.lev[i]]);
    out.push(d);
  });
  // Code-Tasten mit Glücksbringern darüber
  [635, 781, 931, 1082].forEach((x, i) => {
    const sym = document.createElement('div');
    sym.className = 'codesym';
    sym.style.left = x + 'px';
    sym.style.top = '623px';
    loadImg(CODE_SYM[i]).then((src) => {
      sym.innerHTML = src ? `<img src="${src}" alt="">` : CODE_EMOJI[i];
    });
    out.push(sym);
    const b = widget('codebtn' + (S.f.ok_code ? ' ok' : ''), x, 713, () => codeTaste(i));
    b.textContent = S.f.code[i];
    b.setAttribute('aria-label', ['Schornsteinfeger', 'Kleeblatt', 'Hufeisen', 'Schwein'][i] + ' ' + S.f.code[i]);
    out.push(b);
  });
  // Buchstabentasten
  [234, 294, 354, 415].forEach((x, i) => {
    const k = widget(
      'letterkey' + (S.f.ok_buchstaben ? ' ok' : ''),
      x,
      695,
      () => buchstabe(i)
    );
    zeigeBuchstabe(k, i);
    k.style.setProperty('--n', i);
    out.push(k);
  });
  // Anzeige der eingegebenen Buchstaben
  const disp = document.createElement('div');
  disp.className = 'letterdisp';
  disp.textContent = S.f.ok_buchstaben ? WORT : S.f.eingabe.split('').join(' ');
  out.push(disp);
  const close = widget('closepad', 580, 563, () => {
    S.pad = false;
    sceneEl.classList.remove('typing');
  });
  close.textContent = '✕';
  close.setAttribute('aria-label', 'Tastatur schließen');
  out.push(close);
  if (S.f.bereit) {
    const g = document.createElement('div');
    g.className = 'redglow';
    out.push(g);
  }
  return out;
}
async function hebel(i) {
  S.focus = 'hebel';
  if (S.f.ok_hebel) {
    sfx.click();
    return me('Die Hebel stehen richtig. Die lasse ich jetzt so.');
  }
  S.f.lev[i] = (S.f.lev[i] + 1) % 3;
  sfx.lever();
  const el = sceneEl.querySelectorAll('.lever')[i];
  el.classList.remove('up', 'down', 'mid');
  el.classList.add(['down', 'mid', 'up'][S.f.lev[i]]);
  el.setAttribute('aria-label', 'Hebel ' + ['rot', 'gelb', 'grün'][i] + ', ' + ['unten', 'Mitte', 'oben'][S.f.lev[i]]);
  if (S.f.lev.every((v, k) => v === HEBEL_ZIEL[k])) {
    await wait(300);
    await geschafft('hebel');
  }
}
async function codeTaste(i) {
  S.focus = 'code';
  if (S.f.ok_code) {
    sfx.click();
    return me('Der Code stimmt schon.');
  }
  S.f.code[i] = (S.f.code[i] + 1) % 10;
  sfx.beep(i);
  const el = sceneEl.querySelectorAll('.codebtn')[i];
  el.textContent = S.f.code[i];
  el.setAttribute('aria-label', el.getAttribute('aria-label').replace(/\d$/, S.f.code[i]));
  if (S.f.code.every((v, k) => v === CODE_ZIEL[k])) {
    await wait(300);
    await geschafft('code');
  }
}
function zeigeBuchstabe(el, i) {
  const l = S.f.eingabe[i];
  el.textContent = l === '_' ? '?' : l;
  el.setAttribute('aria-label', `Buchstabe ${i + 1}: ${l === '_' ? 'leer' : l}`);
}
let wortPause;
async function buchstabe(i) {
  S.focus = 'buchstaben';
  if (S.f.ok_buchstaben) return;
  clearTimeout(wortPause);
  const wort = [...S.f.eingabe];
  wort[i] = BUCHSTABEN[(BUCHSTABEN.indexOf(wort[i]) + 1) % BUCHSTABEN.length];
  S.f.eingabe = wort.join('');
  sfx.key();
  zeigeBuchstabe(sceneEl.querySelectorAll('.letterkey')[i], i);
  sceneEl.querySelector('.letterdisp').textContent = wort.join(' ');
  if (S.f.eingabe === WORT) {
    await wait(300);
    return geschafft('buchstaben');
  }
  // Beim Blättern entstehen ständig falsche Wörter. Funki meldet sich erst nach einer Pause.
  if (!wort.includes('_')) wortPause = setTimeout(wortFalsch, 4000, S.f.eingabe);
}
function wortFalsch(wort) {
  if (S.scene !== 'pult' || S.busy || S.f.eingabe !== wort || document.querySelector('dialog')) return;
  sfx.wrong();
  run(() => line('falsch'));
}
async function einsetzen(item) {
  if (!has(item)) return;
  take(item);
  if (item === 'sicherung') {
    sfx.click();
    sfx.hum();
  } else sfx.keyturn();
  await geschafft(item);
}
async function geschafft(key) {
  S.f['ok_' + key] = true;
  S.focus = null;
  S.pad = false;
  const left = CHAINS.length - fertig();
  S.f.bereit = left === 0;
  saveGame(true);
  sfx.success();
  sceneEl.classList.toggle('unlock', !left);
  render();
  if (!left) {
    sfx.hum();
    if (options.lamps) setTimeout(sfx.keyturn, 460);
  }
  await line('ok_' + key);
  await line(left ? ['', 'noch_eins', 'noch_zwei', 'noch_drei', 'noch_vier'][left] : 'alles_bereit');
  if (!left) {
    sceneEl.classList.remove('unlock');
    sceneEl.querySelector('.guard')?.remove();
  }
}
// Nur rechtzeitig geladene Zahlen abspielen. Die Anzeige gibt den Takt vor.
function countdownTeam() {
  const team = document.createElement('div');
  team.className = 'team';
  team.innerHTML = '<img src="assets/img/figuren/funki_jubelnd.webp" alt="Funki"><img src="assets/img/figuren/pumpernickel_begeistert.webp" alt="Pumpernickel">';
  layer.append(team);
  const voices = ['funki', 'pk'];
  const buffers = new Map();
  const ids = n => (n <= 3 ? voices : [voices[n % 2]]).map(v => 'zahl_' + n + '_' + v);
  if (S.voice && VOICE_MODE !== 'tts') {
    for (let i = 10; i >= 0; i--) {
      for (const id of ids(i)) loadVoice(id).then(buf => { if (buf) buffers.set(id, buf); });
    }
  }
  return (n) => {
    [...team.children].forEach((img, i) => img.classList.toggle('calling', n <= 3 || n % 2 === i));
    if (n === 0) team.remove();
    stopVoice();
    if (!S.voice) return;
    const clips = ids(n).map(id => buffers.get(id)).filter(Boolean);
    if (clips.length) {
      for (const clip of clips) playVoice(clip).catch(() => {});
    } else if (VOICE_MODE !== 'audio') {
      speakTTS(LINES[ids(n)[0]][1].replace(/^\[.*?\]\s*/, ''), voices[n % 2]);
    }
  };
}
async function knopf() {
  if (!S.f.bereit) {
    sfx.wrong();
    return me('Der Knopf ist gesperrt. Erst muss alles repariert sein.');
  }
  if (S.f.gezaehlt) return finale();
  sceneEl.querySelector('.pin')?.remove();
  const count = options.count ? countdownTeam() : null;
  if (!count && S.voice && VOICE_MODE !== 'tts') loadVoice('jetzt');
  await line('countdown');
  const big = document.createElement('div');
  big.className = 'countnum';
  layer.appendChild(big);
  document.body.classList.add('counting');
  for (let n = 10; n > 0; n--) {
    big.textContent = n;
    big.classList.remove('beat');
    void big.offsetWidth;
    big.classList.add('beat');
    uhr('23:59:' + String(60 - n));
    sfx.tick();
    count?.(n);
    await wait(1000);
  }
  big.remove();
  S.f.gezaehlt = true;
  uhr();
  labelEl.style.display = 'none';
  document.body.classList.remove('counting');
  document.body.classList.add('launch');
  for (const control of sceneEl.querySelectorAll('[role=button],button')) {
    if (control.dataset.hs !== 'knopf') control.inert = true;
  }
  sceneEl.querySelector('[data-hs="knopf"]').focus({ preventScroll: true });
  // Die Startfläche bleibt während dieser Aufforderung unmittelbar bedienbar.
  const cue = document.createElement('div');
  cue.className = 'cue';
  cue.textContent = 'Jetzt drücken!';
  sceneEl.appendChild(cue);
  if (count) count(0);
  else voice('jetzt', LINES.jetzt[1].replace(/^\[.*?\]\s*/, ''), 'funki', () => S.done);
}

// ================= Spielstand =================

let playMs = 0,
  resumeAt = null,
  checkpoint = null;
const playTime = () => playMs + (resumeAt ? Date.now() - resumeAt : 0);
function clockRun(on) {
  if (on && resumeAt === null) resumeAt = Date.now();
  if (!on && resumeAt !== null) {
    playMs += Date.now() - resumeAt;
    resumeAt = null;
  }
}
function saveGame(commit = false) {
  if (!S.started || S.done || S.scene === 'titel') return;
  if (commit !== true && S.busy && checkpoint) {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({ ...checkpoint, playMs: playTime() }));
    } catch {}
    return;
  }
  const f = { ...S.f };
  delete f.katzeRennt;
  delete f.gezaehlt;
  checkpoint = JSON.parse(
    JSON.stringify({ version: 3, scene: S.scene, inv: S.inv, f, hint: S.hint, playMs: playTime(), savedAt: Date.now() })
  );
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(checkpoint));
  } catch {}
}
function loadGame() {
  try {
    const d = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (d && Object.hasOwn(SCENES, d.scene) && Array.isArray(d.inv) && d.f) return repair(d, ITEMS);
  } catch {}
  return null;
}
function clearGame() {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {}
}
document.addEventListener('visibilitychange', () => {
  if (!S.started || S.done) return;
  if (document.hidden) {
    clockRun(false);
    saveGame();
  } else clockRun(true);
});
addEventListener('pagehide', () => saveGame());

// ================= Bedienung =================
async function run(fn) {
  if (S.busy || S.done) return;
  S.busy = true;
  try {
    await fn();
  } catch (err) {
    console.error(err);
  } finally {
    S.busy = false;
    saveGame();
  }
}
async function result(r) {
  r = await r;
  if (typeof r === 'string') await me(r);
}
function onHotspot(id, e) {
  if (S.busy || S.talking || S.done) return;
  e.stopPropagation();
  const h = HS[id];
  const focus = {
    fach: 'sicherung',
    schloss: 'schluessel',
    kater: 'sicherung',
    kiste: 'sicherung',
    polaroid_hs: 'hebel',
    heizung: 'hebel',
    muetze: 'schluessel',
    spuren: 'schluessel',
    pk: 'schluessel',
    hoehle: 'code',
    wimmel_hs: 'code',
    zettel_hs: 'buchstaben',
  };
  if (focus[id]) S.focus = focus[id];
  if (id === 'knopf' && !S.sel) {
    hideMenu();
    run(knopf);
    return;
  }
  if (h.go) {
    hideMenu();
    const it = S.sel;
    if (it) deselect();
    if (id === 'steuerpult' && (it === 'sicherung' || it === 'schluessel')) {
      run(async () => {
        await goTo('pult');
        await einsetzen(it);
      });
      return;
    }
    run(() => goTo(h.go));
    return;
  }
  if (S.sel) {
    const it = S.sel;
    deselect();
    run(() => useItemOn(it, id));
    return;
  }
  showMenu(id, toBase(e));
}
function showMenu(id, p) {
  const h = HS[id];
  labelEl.style.display = 'none';
  const verbs = [['look', 'Ansehen', 'eye']];
  if (id === 'regal' || id === 'metall') verbs.push(['use', 'Öffnen', 'hand']);
  else if (id === 'pk' || id === 'kater') {
    verbs.push(['talk', id === 'pk' ? 'Reden' : 'Ansprechen', 'talk']);
    if (id === 'pk' && has('knallerbsen')) verbs.push(['give', 'Knallerbsen geben', 'hand']);
  } else if (id.endsWith('_hs') && h.take) verbs.push(['take', 'Nehmen', 'hand']);
  else if (h.use) verbs.push(['use', id === 'fenster' ? 'Durchsehen' : 'Benutzen', 'hand']);

  menuEl.innerHTML = `<h4>${h.name}</h4>`;
  for (const [v, label, symbol] of verbs) {
    const b = document.createElement('button');
    b.innerHTML = icon(symbol);
    b.append(label);
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      hideMenu();
      run(() => doVerb(id, v));
    });
    menuEl.appendChild(b);
  }
  menuEl.style.display = 'block';
  const mw = menuEl.offsetWidth,
    mh = menuEl.offsetHeight;
  menuEl.style.left = Math.max(10, Math.min(W - mw - 10, p.x + 20)) + 'px';
  menuEl.style.top = Math.max(10, Math.min(H - 140 - mh, p.y - mh / 2)) + 'px';
}
function hideMenu() {
  menuEl.style.display = 'none';
}
async function doVerb(id, v) {
  const h = HS[id];
  const handler = h[v];
  if (v === 'give') return result(tauschPK());
  if (id === 'fenster' && v === 'use' && has('fernglas')) return goTo('fernglas');
  if (dunkel() && v !== 'look' && !/^(fenster_s)$/.test(id)) return me(DUNKEL);
  if (handler === undefined) return me(rnd(DEFAULTS[v] || DEFAULTS.use));
  await result(typeof handler === 'function' ? handler() : handler);
}
// Rückgabe null = passt nicht, undefined = erledigt, Text = Kommentar
async function useItemOn(item, id) {
  const h = HS[id];
  if (item === 'knallerbsen' && S.scene === 'schuppen') {
    if (id === 'kater' || id === 'kiste') return result(useAlone(item));
    return me(dunkel() ? DUNKEL : 'Hier ist nicht die richtige Stelle dafür.');
  }
  if (item === 'taschenlampe' && dunkel()) return licht();
  if (item === 'konfetti') return me('Konfetti werfen wir erst, wenn das Feuerwerk startet!');
  if (item === 'knallerbsen' && !h.item) {
    sfx.snap();
    return me('Huch, war das laut! Aber hier bringt das nichts.');
  }
  if (dunkel()) return me(DUNKEL);
  const r = h.item ? await h.item(item) : null;
  if (r === null) {
    sfx.wrong();
    return me(rnd(DEFAULTS.item));
  }
  if (typeof r === 'string') await me(r);
}
stage.addEventListener('click', (e) => {
  if (!e.target.closest('#menu')) hideMenu();
});

// Inventar
function onItem(id) {
  if (S.busy || S.talking || S.done) return;
  hideMenu();
  if (!S.sel) {
    S.sel = id;
    renderInv();
    S.focus =
      {
        sicherung: 'sicherung',
        schluessel: 'schluessel',
        knallerbsen: S.scene === 'schuppen' || S.f.pkSchluessel ? 'sicherung' : 'schluessel',
        polaroid: 'hebel',
        zange: 'hebel',
        wimmelbild: 'code',
        zettel: 'buchstaben',
      }[id] || S.focus;
    return;
  }
  if (S.sel === id) {
    deselect();
    return;
  }
  const a = S.sel;
  deselect();
  run(() => combine(a, id));
}
function deselect() {
  S.sel = null;
  renderInv();
}
invActions.addEventListener('click', (e) => {
  const a = e.target.closest('button')?.dataset.a;
  if (!a || !S.sel || S.busy) return;
  e.stopPropagation();
  const it = S.sel;
  if (a === 'drop') return deselect();
  deselect();
  if (a === 'look') run(() => lookItem(it));
  if (a === 'use') run(() => result(useAlone(it)));
});
function give(id) {
  if (has(id)) return;
  S.inv.push(id);
  S.newItem = id;
  sfx.pickup();
}
function take(id) {
  S.inv = S.inv.filter((x) => x !== id);
  if (S.sel === id) S.sel = null;
}
const NUR_PARTY = ['partyhut', 'kalender', 'konfetti', 'wachsgiessen', 'luftschlange', 'korken']; // Gegenstände ohne Rätselfunktion
async function pick(item, flag, text) {
  S.f[flag] = true;
  give(item);
  render();
  saveGame(true);
  text = text || `${ITEMS[item].name} eingesteckt.`;
  // Beim ersten Partygegenstand verrät Funki, dass nicht alles gebraucht wird
  if (NUR_PARTY.includes(item) && !S.f.tippParty) {
    S.f.tippParty = true;
    await me(text);
    await line('nicht_alles');
    return;
  }
  return text;
}
async function lookItem(it) {
  const d = ITEMS[it];
  if (d.pic) return showPic(d.pic, d.line);
  return me(d.look);
}
async function combine(a, b) {
  const pair = [a, b].sort().join('+');
  if (options.extras && pair === 'fernglas+taschenlampe') return line('teleskop');
  if (options.extras && pair === 'partyhut+zange') return line('zange_hut');
  if (pair === 'korken+luftschlange') return me('Damit kann ich die Party schmücken. Mehr aber auch nicht.');
  if (pair === 'polaroid+zange') return me('Das Foto habe ich ja schon.');
  if (a === 'konfetti' || b === 'konfetti') return me('Konfetti kommt erst ganz am Ende!');
  sfx.wrong();
  if (options.extras) return line('quatsch');
  return me('Das passt nicht zusammen.');
}
async function useAlone(it) {
  if (canPin(it)) return pinPicture(it);
  if (ITEMS[it].pic) return showPic(ITEMS[it].pic, ITEMS[it].line);
  switch (it) {
    case 'taschenlampe':
      if (dunkel()) return licht();
      if (S.scene === 'lager') return leuchteHoehle();
      sfx.click();
      return me('Klick. Hier ist es hell genug. Ich brauche eine dunkle Ecke.');
    case 'fernglas':
      if (S.scene === 'bauwagen') return goTo('fernglas');
      if (S.scene === 'lager')
        return me('Ich sehe das Dorf und den Kirchturm. Hübsch! Aber die Raketen stehen beim Bauwagen.');
      return me('Hier drin kann ich nicht weit gucken. Am besten durch ein großes Fenster.');
    case 'knallerbsen':
      if (S.scene === 'schuppen') {
        if (dunkel()) return DUNKEL;
        if (S.f.katzeWeg) return 'Brummel ist schon weg. Die Schachtel stecke ich wieder ein.';
        return catRun();
      }
      sfx.snaps(2);
      return me('Die knallen ja ganz schön laut! Ich spare mir den Rest.');
    case 'luftschlange':
      return me('Ich rolle sie aus. Sie ist richtig lang!');
    case 'zange':
      sfx.click();
      return me('Schnipp, schnapp! Die Zange funktioniert.');
    case 'partyhut':
      S.f.hutAuf = true;
      sfx.sparkle();
      if (options.extras) {
        stage.classList.add('party');
        return line('hut_funki');
      }
      return line('hut');
    case 'wachsgiessen':
      S.f.orakel = true;
      sfx.sparkle();
      if (options.extras) return waxOracle();
      return line('orakel');
    case 'korken':
      sfx.plop();
      return me('Plopp! Ich habe ihn hochgeworfen und wieder gefangen.');
    case 'kalender':
      return me('Ich blättere. Januar, Februar … Dezember. Alles vorbei. Morgen gibt es einen neuen.');
    case 'konfetti':
      return me('Noch nicht! Konfetti gibt es, wenn das Feuerwerk startet.');
    case 'sicherung':
      return me('Die Sicherung gehört ins Pult. In das leere Fach.');
    case 'schluessel':
      return me('Der Schlüssel gehört ins Zündschloss am Pult.');
  }
  return me('Damit allein kann ich nichts anfangen.');
}

async function waxOracle() {
  const signs = ['stern', 'herz', 'mond'];
  const sign = rnd(signs.filter(s => s !== S.f.wachsForm));
  S.f.wachsForm = sign;
  const wax = document.createElement('div');
  wax.className = 'wax';
  wax.textContent = { stern: '★', herz: '♥', mond: '☽' }[sign];
  layer.append(wax);
  try { await line('wachs_' + sign); } finally { wax.remove(); }
}

async function familyPhoto() {
  const src = await loadImg('raetsel_familie');
  if (!src) return 'Ein Schraubenzieher und ein paar alte Schrauben.';
  await showPicture({
    src, name: 'familie', stage, scale: () => scale,
    intro: () => line('familie'),
    onFlip: () => line('wunsch'),
  });
}

// ================= Bilder in Großansicht =================
function canPin(it) {
  if (S.scene === 'pult' && it === 'polaroid') return true;
  return options.pictures && ((S.scene === 'pult' && ['wimmelbild', 'zettel'].includes(it))
    || (S.scene === 'fernglas' && it === 'zettel'));
}
function pinPicture(it) {
  if (options.pictures) return pinClue(sceneEl, it, S.f.marks || []);
  const old = sceneEl.querySelector('.pin');
  if (old) {
    old.remove();
    return;
  }
  const b = document.createElement('button');
  b.className = 'pin';
  b.setAttribute('aria-label', 'Foto abnehmen');
  b.innerHTML = '<img src="assets/img/raetsel/raetsel_polaroid.webp" alt="Wichtel-Foto"><span>✕</span>';
  b.onclick = () => b.remove();
  sceneEl.appendChild(b);
}
async function showPic(name, lineId) {
  const src = await loadImg(name);
  if (!src) return me('Das Bild konnte nicht geladen werden. Frag Funki nach einem Tipp.');
  await showPicture({
    src,
    name,
    stage,
    scale: () => scale,
    pin: canPin(lineId) ? () => pinPicture(lineId) : null,
    marks: options.pictures && lineId === 'wimmelbild' ? (S.f.marks ??= []) : null,
    saveMarks: options.pictures ? () => saveGame(true) : null,
    intro: async () => {
      if (!S.f['gesehen_' + lineId]) {
        await line(lineId);
        S.f['gesehen_' + lineId] = true;
      }
    },
  });
}

// ================= Rätsel =================
// Schuppen: Erst mit der Taschenlampe findet man den Lichtschalter, danach bleibt das Licht an
async function licht() {
  S.f.licht = true;
  sfx.click();
  await wait(250);
  sfx.click();
  render();
  sfx.purr();
  return me(
    'Ich leuchte mit der Taschenlampe die Wand ab … da ist ja der Lichtschalter! Klick! Jetzt sehe ich alles: eine Werkbank, eine Kiste mit Blitz … und auf der Kiste schläft ein Kater!'
  );
}
async function kistenSuchen() {
  if (S.f.erbsen) return 'In der Holzkiste sind nur noch Kabel und Schrauben.';
  sfx.whoosh();
  await wait(300);
  return pick(
    'knallerbsen',
    'erbsen',
    'Ich klappe die Kiste oben im Regal auf … Kabel, Schrauben und eine Schachtel Knallerbsen! Die knallen bestimmt ganz schön laut.'
  );
}
async function catRun() {
  if (!has('knallerbsen') || S.f.katzeWeg || S.scene !== 'schuppen' || dunkel()) return;
  // Nur eine Knallerbse verbrauchen. Die Schachtel bleibt für Pumpernickel im Inventar.
  sfx.snap();
  S.f.katzeRennt = true;
  render();
  await wait(130);
  sfx.meow();
  await wait(1250);
  S.f.katzeRennt = false;
  S.f.katzeWeg = true;
  saveGame(true);
  S.pop.add('sicherung_hs');
  render();
  sfx.sparkle();
  await line('kater_weg');
}

async function angelFoto() {
  sfx.whoosh();
  await wait(600);
  S.f.polaroid = true;
  give('polaroid');
  render();
  saveGame(true);
  await me('Ich greife mit der Kaminzange hinter den Ofen. Hab es! Ein Foto. Und keine verbrannten Finger.');
  return showPic('raetsel_polaroid', 'polaroid');
}

async function leuchteHoehle() {
  if (S.f.hoehleHell)
    return S.f.wimmelbild
      ? 'Ich leuchte noch mal in die Höhle. Da liegt nichts mehr, nur geklautes Zeug.'
      : 'Da hinten liegt immer noch das Bild!';
  S.f.hoehleHell = true;
  sfx.click();
  S.pop.add('wimmel_hs');
  render();
  return 'Ich leuchte ganz nach hinten in die Höhle. Da liegt ein Bild!';
}
async function sieheMuetze() {
  if (S.f.pkGesehen) return 'Die Mütze ist weg. Der Wichtel ist zur großen Tanne gerannt.';
  S.f.pkGesehen = true;
  sfx.whoosh();
  await line('muetze');
  render(); // Mütze verschwindet aus dem Bild
}
async function tauschPK() {
  if (S.f.pkSchluessel) return line('pk_freude');
  if (!has('knallerbsen')) return;
  await line('pk_3');
  give('schluessel');
  S.f.erbsenPk = true;
  saveGame(true);
  renderInv();
  if (options.story) {
    await line('pk_schuld');
    if (options.count) {
      await line('einladung');
      await line('pk_zaehlen');
    } else await line('pk_dabei');
  } else await line('pk_4');
  S.f.pkSchluessel = true;
  S.pkFace = 'neutral';
  render();
}

function choose(options) {
  return new Promise((res) => {
    choicesEl.innerHTML = '';
    options.forEach(([text], i) => {
      const b = document.createElement('button');
      b.textContent = text;
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        choicesEl.style.display = 'none';
        stopVoice();
        res(i);
      });
      choicesEl.appendChild(b);
      const listen = document.createElement('button');
      listen.className = 'listen';
      listen.innerHTML = icon('sound');
      listen.setAttribute('aria-label', 'Vorlesen: ' + text);
      listen.onclick = () => speakTTS(text);
      if (S.voice) choicesEl.appendChild(listen);
    });
    choicesEl.classList.toggle('muted', !S.voice);
    choicesEl.style.display = 'grid';
  });
}
async function talkPK() {
  if (S.f.pkSchluessel) return line('pk_freude');
  let weiter = true;
  while (weiter) {
    const opts = [
      [
        'Hast du den Zündschlüssel?',
        async () => {
          await line('pk_1');
          await line('pk_2');
          return true;
        },
      ],
      [
        'Wer bist du denn?',
        async () => {
          await line('pk_wer');
          return true;
        },
      ],
      [
        'Tschüss!',
        async () => {
          await line('pk_tschuess');
          return false;
        },
      ],
    ];
    const i = await choose(opts);
    weiter = await opts[i][1]();
    S.pkFace = 'neutral';
    render();
  }
}

// Tipps von Funki
async function hint() {
  hideMenu();
  if (S.f.gezaehlt) return;
  if (S.f.bereit) return line('tipp_knopf');
  const c = focusHint();
  if (!c) return;
  const n = Math.min(3, (S.hint[c] || 0) + 1);
  if (n === 3) {
    await line('tipp_frage');
    if ((await choose([['Noch selbst probieren'], ['Lösung zeigen']])) === 0) return;
  }
  S.hint[c] = n;
  const tip = contextualTip(c, n) || 'tipp_' + c + '_' + n;
  const heard = S.f.heard ??= [];
  if (!heard.some(entry => entry.id === tip)) heard.push({ chain: c, id: tip, n });
  return line(tip);
}

// Nur die Sprachausgabe wiederholen, keine Gegenstände, Dialogaktionen oder Tippstufen.
function review() {
  if (S.busy || !lastSpeech || S.f.gezaehlt || S.done) return;
  hideMenu();
  const heard = (S.f.heard || []).filter(t => Object.hasOwn(LINES, t.id));
  if (!heard.length) return run(() => say(...lastSpeech));
  const names = ['Sicherung', 'Hebel', 'Zahlencode', 'Buchstaben', 'Schlüssel'];
  const dialog = document.createElement('dialog');
  dialog.className = 'settings replay';
  dialog.innerHTML = '<form method="dialog"><h2>Noch mal hören</h2><button value="last">Letzter Satz</button><div class="switches"></div><footer><button>Zurück</button></footer></form>';
  heard.forEach(({chain, n}, i) => {
    const b = document.createElement('button');
    b.value = String(i);
    b.textContent = names[CHAINS.indexOf(chain)] + (n === 3 ? ' · Lösung' : ' · Tipp ' + n);
    dialog.querySelector('.switches').prepend(b);
  });
  dialog.querySelector('form').onsubmit = (event) => {
    const choice = event.submitter?.value;
    if (choice === 'last') run(() => say(...lastSpeech));
    else if (choice && heard[choice]) run(() => line(heard[choice].id));
  };
  dialog.onclose = () => dialog.remove();
  document.body.append(dialog);
  dialog.showModal();
}

// ================= Szenenwechsel =================
async function goTo(scene) {
  hideMenu();
  labelEl.style.display = 'none';
  sfx.steps();
  S.focus = null;
  S.pad = false;
  S.sel = null;
  S.scene = scene;
  render();
  saveGame();
  if (scene === 'schuppen' && !S.f.licht && !S.f.schuppenInfo) {
    S.f.schuppenInfo = true;
    await line('schuppen_dunkel');
  }
  if (scene === 'pult' && !S.f.pultInfo) {
    S.f.pultInfo = true;
    await line('pult_fehlt');
  }
  if (scene === 'fernglas' && !S.f.fernInfo) {
    S.f.fernInfo = true;
    await line('fernglas_raketen');
  }
  if (scene === 'lager' && S.f.pkGesehen && !S.f.pkInfo && !S.f.pkSchluessel) {
    S.f.pkInfo = true;
    if (S.voice && VOICE_MODE !== 'tts') ['pk_1', 'pk_frage', 'pk_2', ...(options.story ? ['pk_bett'] : [])].forEach((id) => loadVoice(id));
    await line('pk_1');
    if (options.story) await line('pk_bett');
    await line('pk_frage');
    await line('pk_2');
    S.pkFace = 'neutral';
    render();
  }
}
$('#btnBack').addEventListener('click', (e) => {
  e.stopPropagation();
  if (!S.busy && !S.talking) run(() => goTo(SCENES[S.scene].back));
});

// ================= HUD =================
$('#btnHint').addEventListener('click', (e) => {
  e.stopPropagation();
  if (S.scene !== 'titel' && !S.talking) run(hint);
});
function toggleBtn(sel, key, setter) {
  const btn = $(sel);
  btn.innerHTML = icon(key);
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    S[key] = !S[key];
    setter(S[key]);
    if (key === 'voice' && !S.voice) stopVoice();
    btn.classList.toggle('off', !S[key]);
    btn.setAttribute('aria-pressed', S[key]);
  });
}
S.music = true;
S.sfx = true;
toggleBtn('#btnMusic', 'music', setMusic);
toggleBtn('#btnSound', 'sfx', setSfx);
toggleBtn('#btnVoice', 'voice', setVoice);
loadImg('funki_neutral').then((src) => {
  if (src) $('#btnHint').innerHTML = `<img src="${src}" alt="Tipp">`;
});

const snowLayers = {};
function snow(which, on) {
  const canvas = $(which === 'full' ? '#snow' : '#scenesnow');
  canvas.style.display = on ? 'block' : 'none';
  if (on) (snowLayers[which] ??= createSnow(canvas, { count: which === 'full' ? 320 : 150, speed: 0.76 })).resume();
  else snowLayers[which]?.pause();
}

// ================= Videos & Overlays =================
function overlay(html = '') {
  const d = document.createElement('div');
  d.className = 'full';
  d.innerHTML = html;
  layer.appendChild(d);
  return d;
}
// Dasselbe Element lädt und spielt die ausgewählte Fassung. Der Ton läuft separat über Web Audio.
function prepareVideo() {
  const v = document.createElement('video');
  Object.assign(v, { muted: true, playsInline: true, preload: 'auto' });
  v.setAttribute('playsinline', '');
  v.src = 'assets/video/' + show.video + '.mp4';
  return v;
}

function playVideo() {
  return new Promise((resolve) => {
    const v = finaleClip ??= prepareVideo();
    if (v.error) return resolve(null);
    const d = overlay();
    let ended = false, timer, track;
    const silence = () => {
      if (track) track.stop();
      track = null;
    };
    const complete = (ok) => {
      if (ended) return;
      ended = true;
      clearTimeout(timer);
      silence();
      if (!ok) {
        v.pause();
        d.remove();
      }
      resolve(ok ? d : null);
    };
    const arm = () => {
      clearTimeout(timer);
      timer = setTimeout(() => complete(false), 9000);
    };
    v.addEventListener('playing', () => {
      if (ended) return;
      silence();
      track = sfx.feuerwerk(show.sound, v.currentTime);
      d.classList.add('fade');
      arm();
    });
    v.addEventListener('waiting', silence);
    v.addEventListener('pause', silence);
    v.addEventListener('timeupdate', () => {
      if (!ended) arm();
    });
    v.addEventListener('ended', () => complete(true));
    v.addEventListener('error', () => complete(false));
    arm();
    d.appendChild(v);
    v.play().catch(() => complete(false));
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
  setupOptions(t);
  snow('full', true);
  preload();
  t.querySelector('.startbtn').addEventListener(
    'click',
    (e) => {
      e.stopPropagation();
      startGame(t, saved);
    },
    { once: true }
  );
  t.querySelector('.newbtn')?.addEventListener(
    'click',
    (e) => {
      e.stopPropagation();
      clearGame();
      startGame(t, null);
    },
    { once: true }
  );
}
function preload() {
  [
    'bg_lager',
    'raetsel_polaroid',
    'raetsel_wimmelbild',
    'raetsel_zettel',
    'sicherung_eingesetzt',
    'schluessel_steckt',
    'bg_pult',
    'bg_pult_nah',
    'bg_feld',
    'bg_titel',
    'bg_schuppen',
    'bg_schuppen_hell',
    'bg_feld_fernglas',
    'bg_feld_fernglas_muetze',
    'funki_neutral',
    'funki_aufgeregt',
    'funki_jubelnd',
    'pumpernickel_neutral',
    'pumpernickel_trotzig',
    'pumpernickel_begeistert',
    'brummel_schlafend',
    'brummel_erschrocken',
    ...CODE_SYM,
    ...Object.values(ITEMS).map((it) => it.img),
  ].forEach((n) => loadImg(n));
}
async function startGame(t, saved) {
  if (t.dataset.starting) return;
  t.dataset.starting = 'yes';
  t.querySelectorAll('button').forEach((b) => (b.disabled = true));
  if (options.replay) {
    const replay = document.createElement('button');
    replay.id = 'btnReview';
    replay.title = 'Noch mal hören';
    replay.setAttribute('aria-label', replay.title);
    replay.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4v6h6M3 10a9 9 0 1 1 2 9"/><path d="m10 9 5 3-5 3z" fill="currentColor"/></svg>';
    replay.onclick = review;
    $('#btnHint').after(replay);
  }
  show = options.longFireworks ? LONG_SHOW : SHORT_SHOW;
  initAudio(show.sound);
  startMusic();
  if (options.life) setInterval(() => {
    if (S.scene === 'bauwagen' && !S.busy && !S.done && !document.hidden && Math.random() < .6)
      sfx.wood();
  }, 9800);
  if (VOICE_MODE !== 'tts') {
    const firstLines = saved ? ['zurueck'] : ['intro_1', 'intro_2', 'intro_3', 'intro_4'];
    firstLines.forEach((id) => loadVoice(id));
  }
  setTimeout(() => { finaleClip ??= prepareVideo(); }, 8000);
  try {
    if (S.voice && VOICE_MODE !== 'audio' && window.speechSynthesis && window.SpeechSynthesisUtterance) {
      const u = new SpeechSynthesisUtterance(' ');
      u.volume = 0;
      u.lang = 'de-DE';
      speechSynthesis.speak(u);
    }
  } catch {
    /* Auch ohne Gerätestimme bleiben die Dialoge lesbar. */
  }
  try {
    await document.documentElement.requestFullscreen?.({ navigationUI: 'hide' });
  } catch {}
  try {
    await screen.orientation?.lock?.('landscape');
  } catch {}
  fit();
  t.querySelector('.startbtn').remove();
  t.querySelector(".settingsButton")?.remove();
  t.querySelector('.newbtn')?.remove();
  t.querySelector('.loading')?.remove();
  if (saved) return continueGame(t, saved);
  t.querySelectorAll('.title, .subtitle, .tonhinweis').forEach((el) => {
    el.style.transition = 'opacity 1s';
    el.style.opacity = 0;
  });
  S.busy = true;
  S.scene = 'bauwagen';
  t.querySelector('img')?.classList.add('kb-in');
  await wait(2600); // Fahrt zum Bauwagenfenster, dann in den Innenraum überblenden
  render();
  t.style.transition = 'opacity 1.2s';
  t.style.opacity = 0;
  snow('full', false);
  await wait(1200);
  t.remove();
  document.body.classList.remove('hide-ui');
  await line('intro_1');
  await line('intro_2');
  await line('intro_3');
  await line('intro_4');
  S.busy = false;
  S.started = true;
  clockRun(true);
  saveGame();
  idleHint();
}
async function continueGame(t, d) {
  S.busy = true;
  Object.assign(S, { scene: d.scene, inv: d.inv, f: { ...S.f, ...d.f }, hint: { ...S.hint, ...d.hint } });
  playMs = d.playMs || 0;
  render();
  t.querySelectorAll('.title, .subtitle, .tonhinweis').forEach((el) => {
    el.style.transition = 'opacity .6s';
    el.style.opacity = 0;
  });
  t.style.transition = 'opacity 1s';
  t.style.opacity = 0;
  snow('full', false);
  await wait(1000);
  t.remove();
  document.body.classList.remove('hide-ui');
  S.started = true;
  clockRun(true);
  saveGame();
  await line('zurueck');
  S.busy = false;
  idleHint();
}
// Nach 75 Sekunden ohne Fortschritt meldet sich Funki leise (einmal je Flaute)
function idleHint() {
  let last = Date.now(),
    lastState = '',
    said = false;
  setInterval(() => {
    const state = JSON.stringify([S.inv, S.f]);
    if (state !== lastState) {
      lastState = state;
      last = Date.now();
      said = false;
    }
    if (!document.querySelector('dialog[open]') && !said && !S.f.gezaehlt && !S.busy && !S.talking && !S.done && Date.now() - last > 75000) {
      said = true;
      run(() => line('leerlauf'));
    }
  }, 5000);
}

// ================= Finale =================
async function finale() {
  stopVoice();
  clockRun(false);
  S.done = true;
  labelEl.style.display = 'none';
  sceneEl.querySelector('.cue')?.remove();
  uhr('0:00');
  document.body.classList.add('hide-ui');
  stopMusic();   // im Finale nur der Ton des Feuerwerksvideos
  await wait(400);
  const friends = options.ending ? loadImg('bg_freunde') : null;
  // Blick aufs Abschussfeld (Startbild des Feuerwerksvideos), dann Video oder gezeichnetes Feuerwerk
  const feld = await loadFirst(['bg_feld', 'bg_lager']);
  const still = overlay(feld ? `<img src="${feld}" alt="">` : '');
  still.classList.add('fade');
  await wait(2200);
  // Der Ton des Videos liegt als eigene Datei vor und läuft über Web Audio (zuverlässig auch auf dem iPhone)
  let out = await playVideo();
  if (out) still.remove();
  else {
    out = still;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    c.className = 'fwcanvas';
    out.appendChild(c);
    const GESTELLE = [
      [250, 560],
      [520, 590],
      [650, 590],
      [780, 590],
      [1015, 515],
      [1390, 515],
    ];
    await fireworks(c, { duration: show.fallbackMs, text: '2027', from: GESTELLE, onLaunch: (d) => sfx.rocket(d) });
  }
  if (friends) {
    const src = await Promise.race([friends, wait(700)]);
    if (src) {
      const ending = overlay('<img alt="Funki, Pumpernickel und Brummel mit Gehörschutz im Schnee">');
      ending.firstChild.src = src;
      ending.classList.add('friends', 'fade');
      out.remove();
      out = ending;
    }
  }
  const card = document.createElement('div');
  card.className = 'endcard';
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
  out.appendChild(card);
  void card.offsetWidth;
  card.classList.add('on');
  clearGame();
  if (has('konfetti')) confetti(out);
  await wait(1200);
  await line('finale');
  const again = document.createElement('button');
  again.className = 'startbtn endbtn';
  again.textContent = 'Nochmal spielen';
  again.addEventListener('click', () => location.reload());
  out.appendChild(again);
}
function confetti(parent) {
  const cols = ['#ffd45e', '#ff6bb5', '#6bd0ff', '#9dff8a', '#ff8a5e'];
  for (let i = 0; i < 90; i++) {
    const p = document.createElement('i');
    p.className = 'konfetti';
    Object.assign(p.style, {
      left: Math.random() * W + 'px',
      background: cols[i % cols.length],
      animationDelay: Math.random() * 2.5 + 's',
      animationDuration: 3 + Math.random() * 3 + 's',
      transform: `rotate(${Math.random() * 360}deg)`,
    });
    parent.appendChild(p);
  }
}

titleScreen();
