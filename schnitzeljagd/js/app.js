import { entfernung, richtung, zaehleTreffer, temperatur, meterText, MAX_UNGENAU } from './geo.js';
import { KARTE, STANDARD, richtig, pruefe, entpacke, erneuere } from './strecke.js';
import { zeigeEltern } from './eltern.js';

const L = window.L, $ = id => document.getElementById(id);
const lies = k => { try { return JSON.parse(localStorage.getItem('schnitzeljagd.' + k)); } catch { return null; } };
const merke = (k, v) => { try { v === null ? localStorage.removeItem('schnitzeljagd.' + k) : localStorage.setItem('schnitzeljagd.' + k, JSON.stringify(v)); } catch { /* privates Fenster */ } };

// Kleiner Baukasten: Text landet immer als Text, nie als HTML (Strecken kommen auch per Link)
export function h(tag, attr = {}, ...kinder) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attr)) k.startsWith('on') ? e.addEventListener(k.slice(2), v) : k in e && k !== 'list' ? e[k] = v : e.setAttribute(k, v);
  e.append(...kinder.filter(x => x !== null && x !== undefined));
  return e;
}
const gras = art => h('img', { src: 'gras.svg', alt: '', className: 'gras ' + (art || '') });
const wer = o => o.pokemon?.trim();

let strecke = erneuere(lies('strecke'));
if (!strecke || pruefe(strecke).length) strecke = structuredClone(STANDARD);
const NEU = { i: 0, offen: false, fertig: false, tipps: 0 };
let stand = lies('stand');
if (!stand || !(stand.i >= 0 && stand.i <= strecke.stationen.length)) stand = null;
let probe = false, laeuft = false, ich = null, kurs = null, kompassDa = false, treffer = 0, watch = null, sperre = null, tonAn = null, kartenWahl = null, gpsFehler = '';

const ziel = () => strecke.stationen[stand.i] || strecke.finale;
const amEnde = () => stand.i >= strecke.stationen.length;
const sichere = () => { if (!probe) merke('stand', stand); };

// ---------- Karte ----------
const karte = L.map('karte', { zoomControl: false, maxZoom: 20, minZoom: 13 }).setView([51.40145, 7.3433], 17);
karte.attributionControl.setPrefix(false).setPosition('bottomleft');
const ATTR = '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap-Mitwirkende</a>';
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxNativeZoom: 19, maxZoom: 20, attribution: ATTR, className: 'blass' }).addTo(karte);
const bild = L.imageOverlay(KARTE.bild, KARTE.grenzen, { attribution: ATTR, zIndex: 5 }).addTo(karte);
const marken = L.layerGroup().addTo(karte);
let ichMarke = null, ungenau = null;
karte.on('click', e => {
  const p = { lat: e.latlng.lat, lon: e.latlng.lng };
  if (kartenWahl) { const f = kartenWahl; kartenWahl = null; f(p); }
  else if (laeuft && probe) neuerOrt({ ...p, genau: 5 }, true);
});

function zeichneMarken() {
  marken.clearLayers();
  const setze = (o, t) => L.marker([o.lat, o.lon], { icon: L.divIcon({ className: '', html: `<div class="marke">${t}</div>`, iconSize: [36, 36] }), keyboard: false }).addTo(marken);
  strecke.stationen.slice(0, stand.i).forEach((o, n) => setze(o, n + 1));
  if (strecke.zielZeigen || probe) {
    L.circle([ziel().lat, ziel().lon], { radius: ziel().radius, color: '#d9432f', weight: 3, fillOpacity: .12, interactive: false }).addTo(marken);
    setze(ziel(), '?');
  }
}
function zentriere() {
  const p = ich || { lat: 51.40145, lon: 7.3433 }, z = Math.max(karte.getZoom(), 17);
  // Punkt in die Mitte der freien Fläche über dem Suchfeld legen
  karte.setView(karte.unproject(karte.project([p.lat, p.lon], z).add([0, $('suche').offsetHeight / 2]), z), z);
}

// Im Probelauf Gruppe und Ziel zusammen zeigen, damit man weiß, wohin man tippen kann
function zeigeBeide() {
  karte.fitBounds([[ich.lat, ich.lon], [ziel().lat, ziel().lon]], { paddingTopLeft: [50, 100], paddingBottomRight: [50, $('suche').offsetHeight + 60], maxZoom: 18 });
}

// ---------- Standort ----------
function neuerOrt(p, sofort) {
  const erster = !ich; ich = p;
  const ll = [p.lat, p.lon];
  if (!ichMarke) {
    ungenau = L.circle(ll, { radius: p.genau, color: '#d9432f', weight: 1, fillOpacity: .08, interactive: false }).addTo(karte);
    ichMarke = L.marker(ll, { icon: L.divIcon({ className: '', html: '<div class="ich"></div>', iconSize: [26, 26] }), keyboard: false, interactive: false, zIndexOffset: 1000 }).addTo(karte);
  }
  ichMarke.setLatLng(ll); ungenau.setLatLng(ll).setRadius(p.genau);
  if (erster) zentriere();
  if (!laeuft) return;
  if (!stand.offen && !stand.fertig) {
    treffer = zaehleTreffer(treffer, entfernung(p, ziel()), ziel().radius, p.genau);
    if (treffer >= (sofort ? 1 : 2)) freigeben();
  }
  male();
}
function starteGps() {
  if (watch !== null) return;
  if (!('geolocation' in navigator)) { gpsFehler = 'Dieser Browser kann kein GPS.'; return; }
  watch = navigator.geolocation.watchPosition(
    p => { gpsFehler = ''; if (!kompassDa) kurs = p.coords.speed > .7 && Number.isFinite(p.coords.heading) ? p.coords.heading : kurs;
      neuerOrt({ lat: p.coords.latitude, lon: p.coords.longitude, genau: p.coords.accuracy }); },
    e => { gpsFehler = e.code === 1 ? 'Der Standort ist gesperrt. Erlaubt ihn in den Einstellungen des Browsers und ladet die Seite neu.' : 'Noch kein GPS-Signal. Geht ein Stück ins Freie.'; if (laeuft) male(); },
    { enableHighAccuracy: true, maximumAge: 1000, timeout: 20000 });
}
function stoppeGps() { if (watch !== null) navigator.geolocation.clearWatch(watch); watch = null; }

async function starteKompass() {
  const D = window.DeviceOrientationEvent;
  if (!D) return;
  // iPhone: fragt nur direkt nach einem Tipp
  try { if (D.requestPermission && await D.requestPermission() !== 'granted') return; } catch { return; }
  const dreh = e => {
    const k = Number.isFinite(e.webkitCompassHeading) ? e.webkitCompassHeading : e.absolute && e.alpha !== null ? 360 - e.alpha : null;
    if (k === null) return;
    kompassDa = true; kurs = k; if (laeuft) maleKompass();
  };
  window.addEventListener('ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation', dreh);
}
async function wachBleiben() {
  try { if (!sperre || sperre.released) sperre = await navigator.wakeLock.request('screen'); } catch { /* geht nicht überall */ }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && laeuft) wachBleiben(); });

// ---------- Ton ----------
function klang(noten) {
  try {
    tonAn ||= new (window.AudioContext || window.webkitAudioContext)();
    tonAn.resume();
    noten.forEach((f, i) => {
      const o = tonAn.createOscillator(), g = tonAn.createGain(), t = tonAn.currentTime + i * .13;
      o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t);
      g.gain.exponentialRampToValueAtTime(.25, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .32);
      o.connect(g).connect(tonAn.destination); o.start(t); o.stop(t + .35);
    });
  } catch { /* ohne Ton geht es auch */ }
}
let hTimer;
export function hinweis(t, ms = 3500) { $('hinweis').textContent = t; $('hinweis').classList.add('an'); clearTimeout(hTimer); hTimer = setTimeout(() => $('hinweis').classList.remove('an'), ms); }

// ---------- Suchen ----------
function maleSchloss(neu = -1) {
  $('schloss').replaceChildren(...strecke.stationen.map((_, n) => h('b', { className: (n < stand.i ? 'da' : '') + (n === neu ? ' neu' : '') }, n < stand.i ? strecke.code[n] : '?')));
}
function maleKompass() {
  $('nord').style.transform = `rotate(${-(kurs || 0)}deg)`;
  $('pfeil').classList.toggle('an', !!ich);
  if (ich) $('pfeil').style.transform = `rotate(${richtung(ich, ziel()) - (kurs || 0)}deg)`;
}
function male() {
  $('weg').textContent = ziel().weg;
  $('oeffnen').hidden = !stand.offen;
  $('oeffnen').textContent = amEnde() ? 'Schloss öffnen' : 'Rätsel öffnen';
  maleKompass();
  const s = $('status');
  if (gpsFehler && !probe) { s.textContent = gpsFehler; s.className = 'warn'; } else {
    s.className = '';
    s.textContent = probe ? 'Probelauf: Tippt auf die Karte, um dorthin zu laufen.'
      : ich && ich.genau > MAX_UNGENAU ? `GPS ist noch ungenau (± ${Math.round(ich.genau)} m). Bleibt kurz im Freien stehen.`
      : ich && kurs === null ? 'Ohne Kompass: Der Pfeil zeigt wie auf der Karte, oben ist Norden.' : '';
  }
  if (!ich) { $('meter').textContent = '–'; $('temp').textContent = gpsFehler ? '' : 'Suche GPS …'; return; }
  const m = entfernung(ich, ziel()), t = stand.offen ? 'Gefunden!' : temperatur(m, ziel().radius);
  $('meter').textContent = meterText(m);
  $('temp').textContent = t === 'Gefunden!' && !stand.offen ? 'Gleich da, bleibt stehen' : t; $('suche').dataset.t = t;
}
export function freigeben() {
  stand.offen = true; treffer = 0; sichere();
  navigator.vibrate?.([120, 60, 220]); klang([523, 659, 784, 1047]);
  male(); amEnde() ? zeigeSchloss() : zeigeRaetsel();
}

// ---------- Blätter ----------
export function blatt(dunkel, ...inhalt) {
  $('hinweis').classList.remove('an'); document.querySelectorAll('.konfetti').forEach(k => k.remove());
  const b = $('blatt'); b.className = dunkel ? 'dunkel' : '';
  b.replaceChildren(h('div', {}, ...inhalt)); b.hidden = false; b.scrollTop = 0;
  const k = b.querySelector('h1,h2'); if (k) { k.tabIndex = -1; k.style.outline = 'none'; k.focus({ preventScroll: true }); }
  return b;
}
export function schliesse() { $('blatt').hidden = true; if (laeuft) { male(); zeichneMarken(); } }

function starte(alsProbe, weiter) {
  probe = alsProbe; laeuft = true; treffer = 0; ich = null; gpsFehler = '';
  if (ichMarke) { ichMarke.remove(); ungenau.remove(); ichMarke = null; }
  if (!weiter || probe) stand = { ...NEU };
  sichere(); klang([392, 523]); wachBleiben();
  ['oben', 'suche', 'mitte'].forEach(i => { $(i).hidden = false; });
  maleSchloss(); schliesse();
  if (probe) { stoppeGps(); kurs = null; const z = ziel(); neuerOrt({ lat: z.lat + .0004, lon: z.lon + .0011, genau: 5 }); zeigeBeide(); }
  else { starteKompass(); starteGps(); zentriere(); }
  if (stand.fertig) zeigeEnde();
}
export function zeigeStart() {
  laeuft = false; ['oben', 'suche', 'mitte'].forEach(i => { $(i).hidden = true; });
  if (!probe && stand && (stand.i || stand.offen)) {
    return blatt(true, gras(), h('h1', {}, strecke.titel), h('p', {}, stand.fertig ? 'Ihr habt den Schatz schon gefunden.' : `Ihr habt schon ${stand.i} von ${strecke.stationen.length} Zahlen.`), team(),
      h('button', { className: 'gross', onclick: () => starte(false, true) }, stand.fertig ? 'Noch einmal ansehen' : 'Weitersuchen'),
      h('button', { className: 'gross zweit', onclick: () => { if (confirm('Wirklich von vorn anfangen? Die gefundenen Zahlen sind dann weg.')) starte(false, false); } }, 'Von vorn anfangen'), elternKnopf());
  }
  blatt(true, gras(), h('h1', {}, strecke.titel), h('p', {}, strecke.intro),
    h('button', { className: 'gross', onclick: () => starte(false, false) }, 'Los geht’s'),
    h('button', { className: 'gross zweit', onclick: () => starte(true, false) }, 'Zu Hause ausprobieren'), elternKnopf());
}

function zeigeRaetsel() {
  const s = ziel(), tippBox = h('div');
  const maleTipps = () => tippBox.replaceChildren(...s.tipps.slice(0, stand.tipps).map(t => h('p', { className: 'tipp' }, t)),
    stand.tipps < s.tipps.length ? h('button', { className: 'text', onclick: () => { stand.tipps++; sichere(); maleTipps(); } }, stand.tipps ? 'Noch ein Tipp' : 'Tipp holen') : '');
  const nein = e => { klang([220, 175]); e.classList.remove('falsch'); void e.offsetWidth; e.classList.add('falsch'); hinweis('Das passt noch nicht. Versucht es noch einmal!'); };
  let feld;
  if (s.art === 'reihenfolge') {
    let gewaehlt = [];
    const gemischt = s.loesungen.map(t => ({ t, z: Math.random() })).sort((a, b) => a.z - b.z).map(o => o.t);
    if (gemischt.length > 1 && gemischt.every((t, i) => t === s.loesungen[i])) gemischt.reverse();
    feld = h('div', { className: 'teile' });
    const zeichne = () => feld.replaceChildren(...gemischt.map(t => {
      const n = gewaehlt.indexOf(t);
      return h('button', { className: n >= 0 ? 'da' : '', onclick: () => {
        gewaehlt = n >= 0 ? gewaehlt.slice(0, n) : [...gewaehlt, t]; zeichne();
        if (gewaehlt.length < gemischt.length) return;
        if (richtig(s, gewaehlt)) geloest(); else { nein(feld); gewaehlt = []; setTimeout(zeichne, 500); }
      } }, h('i', {}, n >= 0 ? String(n + 1) : ''), t);
    }));
    zeichne();
  } else {
    const e = h('input', { className: 'antwort', autocomplete: 'off', autocapitalize: 'off', spellcheck: false, 'aria-label': 'Eure Antwort', placeholder: 'Eure Antwort' });
    feld = h('form', { onsubmit: ev => { ev.preventDefault(); richtig(s, e.value) ? geloest() : nein(e); } }, e, h('button', { className: 'gross' }, 'Antwort prüfen'));
  }
  blatt(false, gras('raschelt'), h('p', { className: 'ortname' }, s.ort), h('h2', {}, wer(s) ? `Ein wildes ${wer(s)} erscheint!` : 'Hier raschelt etwas!'), h('p', { className: 'frage' }, s.frage), feld, tippBox, h('button', { className: 'text', onclick: schliesse }, 'Zurück zur Karte'));
  maleTipps();
}
function geloest() {
  const z = strecke.code[stand.i], freund = wer(ziel());
  stand = { ...NEU, i: stand.i + 1 }; treffer = 0; sichere();
  klang([523, 784, 1047]); maleSchloss();
  blatt(true, h('h2', {}, freund ? `Richtig! ${freund} kommt in euer Team und bringt euch eine Zahl.` : 'Richtig! Ihr bekommt eine Zahl.'), h('div', { className: 'ziffer' }, z),
    h('p', {}, amEnde() ? 'Euer Team ist komplett.' : `Noch ${strecke.stationen.length - stand.i} ${strecke.stationen.length - stand.i === 1 ? 'Zahl fehlt' : 'Zahlen fehlen'}.`),
    h('button', { className: 'gross', onclick: () => { schliesse(); maleSchloss(stand.i - 1); if (ich) probe ? zeigeBeide() : zentriere(); } }, amEnde() ? 'Auf zum Schatz' : 'Weiter geht’s'));
}
function zeigeSchloss() {
  const w = strecke.stationen.map(() => 0);
  const raeder = h('div', { className: 'raeder' }, ...w.map((_, n) => h('button', { 'aria-label': `Rad ${n + 1}: 0`, onclick: e => {
    w[n] = (w[n] + 1) % 10; e.currentTarget.textContent = w[n]; e.currentTarget.setAttribute('aria-label', `Rad ${n + 1}: ${w[n]}`); klang([330]); } }, '0')));
  blatt(true, h('h2', {}, strecke.finale.ort), h('p', {}, strecke.finale.text), h('p', {}, 'Tippt auf die Räder: ' + [...strecke.code].join(' · ')), raeder,
    h('button', { className: 'gross', onclick: () => {
      if (w.join('') === strecke.code) { stand.fertig = true; sichere(); zeigeEnde(); }
      else { klang([220, 175]); raeder.classList.remove('falsch'); void raeder.offsetWidth; raeder.classList.add('falsch'); hinweis('Klack … das Schloss bleibt zu.'); }
    } }, 'Schloss öffnen'), h('button', { className: 'text', onclick: schliesse }, 'Zurück zur Karte'));
}
const team = () => { const t = strecke.stationen.slice(0, stand.i).map(wer).filter(Boolean); return t.length ? h('div', {}, h('p', {}, 'Euer Team:'), h('ul', { className: 'team' }, ...t.map(n => h('li', {}, n)))) : null; };
function zeigeEnde() {
  klang([523, 659, 784, 1047, 1319]); navigator.vibrate?.([100, 50, 100, 50, 400]);
  blatt(true, gras(), h('h1', {}, 'Geschafft!'), h('p', { className: 'frage' }, strecke.finale.ende), team(),
    h('button', { className: 'gross', onclick: () => { probe = false; stoppeGps(); stand = lies('stand'); zeigeStart(); } }, 'Zum Anfang'));
  konfetti();
}
function konfetti() {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const c = h('canvas', { className: 'konfetti' }); document.body.append(c);
  const W = c.width = innerWidth, H = c.height = innerHeight, x = c.getContext('2d'), start = performance.now();
  const t = Array.from({ length: 130 }, () => ({ x: Math.random() * W, y: -Math.random() * H * .8, v: 120 + Math.random() * 200, r: Math.random() * 6, f: ['#ffc83d', '#58b6a6', '#d9432f', '#fff'][Math.random() * 4 | 0] }));
  (function bild(jetzt) {
    const s = Math.max(0, jetzt - start) / 1000; x.clearRect(0, 0, W, H);
    for (const p of t) { x.save(); x.translate(p.x + Math.sin(s * 2 + p.r) * 20, p.y + p.v * s); x.rotate(p.r + s * 3); x.fillStyle = p.f; x.fillRect(-6, -4, 12, 8); x.restore(); }
    s < 7 && c.isConnected ? requestAnimationFrame(bild) : c.remove();
  })(start);
}

// ---------- Eltern ----------
// Mittelt einige Sekunden lang, genaue Messungen zählen mehr
function messeOrt(sek = 10) {
  return new Promise((ok, nein) => {
    if (!navigator.geolocation) return nein(new Error('Kein GPS'));
    const p = [];
    const w = navigator.geolocation.watchPosition(g => p.push(g.coords), e => { if (e.code === 1) { fertig(); } }, { enableHighAccuracy: true, maximumAge: 0 });
    const uhr = setTimeout(fertig, sek * 1000);
    function fertig() {
      clearTimeout(uhr); navigator.geolocation.clearWatch(w);
      if (!p.length) return nein(new Error('Kein Standort. Ist GPS für diese Seite erlaubt?'));
      const g = p.map(c => 1 / Math.max(c.accuracy, 3) ** 2), sum = g.reduce((a, b) => a + b);
      ok({ lat: p.reduce((a, c, i) => a + c.latitude * g[i], 0) / sum, lon: p.reduce((a, c, i) => a + c.longitude * g[i], 0) / sum, genau: Math.min(...p.map(c => c.accuracy)) });
    }
  });
}
const umgebung = {
  h, blatt, hinweis, messeOrt,
  strecke: () => strecke, stand: () => laeuft ? stand : null, laeuft: () => laeuft,
  zurueck: () => laeuft ? schliesse() : zeigeStart(),
  freigeben, ueberspringen: () => { if (amEnde()) return freigeben(); geloest(); }, zeigeStart,
  waehleAufKarte: o => new Promise(ok => {
    $('blatt').hidden = true; ['suche', 'mitte', 'oben'].forEach(i => { $(i).hidden = true; });
    bild.setUrl(KARTE.genau); karte.setView([o.lat, o.lon], 18); marken.clearLayers();
    L.circle([o.lat, o.lon], { radius: o.radius, color: '#d9432f', interactive: false }).addTo(marken);
    hinweis('Tippt auf den neuen Ort', 6000);
    kartenWahl = p => { ['suche', 'mitte', 'oben'].forEach(i => { $(i).hidden = !laeuft; }); marken.clearLayers(); bild.setUrl(KARTE.bild); ok(p); };
  }),
  speichere: s => {
    strecke = structuredClone(s); merke('strecke', strecke);
    if (stand && stand.i > strecke.stationen.length) stand = { ...NEU };
    if (laeuft) { maleSchloss(); treffer = 0; }
  },
  standard: () => structuredClone(STANDARD)
};
const elternKnopf = () => h('button', { className: 'text', onclick: elternTor }, 'Für Eltern: Strecke einrichten');
// Nur pro forma, damit Kinder nicht aus Versehen spicken. Die PIN steht offen im Code.
const PIN = '2468';
function elternTor() {
  const e = h('input', { className: 'antwort', inputMode: 'numeric', autocomplete: 'off', maxLength: 4, 'aria-label': 'PIN', placeholder: 'PIN' });
  const pruefePin = () => {
    if (e.value === PIN) return zeigeEltern(umgebung);
    e.value = ''; e.classList.remove('falsch'); void e.offsetWidth; e.classList.add('falsch'); hinweis('Die PIN stimmt nicht.');
  };
  e.addEventListener('input', () => { if (e.value.length === 4) pruefePin(); });
  blatt(false, h('h2', {}, 'Für Eltern'), h('p', {}, 'Bitte die PIN eingeben.'),
    h('form', { onsubmit: ev => { ev.preventDefault(); pruefePin(); } }, e, h('button', { className: 'gross' }, 'Öffnen')),
    h('button', { className: 'text', onclick: () => umgebung.zurueck() }, 'Zurück'));
  e.focus();
}
$('eltern').addEventListener('click', elternTor);

$('mitte').addEventListener('click', zentriere);
$('oeffnen').addEventListener('click', () => amEnde() ? zeigeSchloss() : zeigeRaetsel());
new ResizeObserver(() => document.documentElement.style.setProperty('--sucheH', $('suche').offsetHeight + 'px')).observe($('suche'));

// ---------- Start ----------
// Nur mit Schrägstrich am Ende greift der Offline-Speicher
if (!location.pathname.endsWith('/')) history.replaceState(null, '', location.pathname + '/' + location.hash);
function ausLink() {
  if (!location.hash.startsWith('#s=')) return false;
  let neu = null; try { neu = erneuere(entpacke(location.hash.slice(3))); } catch { /* unten gemeldet */ }
  history.replaceState(null, '', location.pathname);
  if (!neu || pruefe(neu).length) { zeigeStart(); hinweis('Der Link ist unvollständig. Bitte neu schicken lassen.', 6000); return true; }
  blatt(true, gras(), h('h2', {}, 'Neue Strecke bekommen'), h('p', {}, `„${neu.titel}“ mit ${neu.stationen.length} Stationen. Sie ersetzt die Strecke auf diesem Handy.`),
    h('button', { className: 'gross', onclick: () => { stand = null; merke('stand', null); umgebung.speichere(neu); zeigeStart(); } }, 'Übernehmen'),
    h('button', { className: 'gross zweit', onclick: zeigeStart }, 'Nicht übernehmen'));
  return true;
}
window.addEventListener('hashchange', ausLink);
if (!ausLink()) zeigeStart();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
