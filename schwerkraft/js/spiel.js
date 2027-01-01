import initJolt from '../lib/jolt-physics.wasm.js';
import { baueWelt, SCHRITT } from './welt.js';
import { AUGEN, baueSzene } from './szene.js';
import { STATIONEN, WAENDE } from './raum.js';
import { ruhe, setzeTon, spiele, wecke } from './ton.js';
import { laenge, minus } from './mathe.js';

const $ = id => document.getElementById(id);
let welt, szene;
try {
  const jolt = await initJolt({ locateFile: d => new URL('../lib/' + d, import.meta.url).href });
  welt = baueWelt(jolt); szene = await baueSzene($('bild'), welt);
} catch (e) { console.error(e); $('laden').textContent = 'Der Raum konnte nicht geladen werden. Der Browser braucht WebGL und WebAssembly.'; throw e; }

// ---------- Einstellungen ----------
const ABLAGE = 'schwerkraft-einstellungen'; let ein = { ton: true };
try { ein = { ...ein, ...JSON.parse(localStorage.getItem(ABLAGE)) }; } catch {}
const merke = () => { try { localStorage.setItem(ABLAGE, JSON.stringify(ein)); } catch {} };
$('ton').checked = ein.ton; setzeTon(ein.ton);

// ---------- Anzeige ----------
const wuerfel = (el, nr) => { if (el.dataset.nr === String(nr)) return; el.dataset.nr = nr; el.style.setProperty('--f', WAENDE[nr].farbe); el.innerHTML = Array.from({ length: 9 }, (_, i) => `<i${AUGEN[nr].includes(i) ? ' class="auge"' : ''}></i>`).join(''); };
// Aufgeklappter Würfel, so wie man ihn vom Start aus sieht
const PLATZ = { 6: '1/2', 2: '2/1', 3: '2/2', 5: '2/3', 4: '2/4', 1: '3/2' };
for (const nr of [6, 2, 3, 5, 4, 1]) {
  const b = document.createElement('button'), w = document.createElement('span'); w.className = 'wuerfel'; wuerfel(w, nr); b.append(w); b.style.gridArea = PLATZ[nr]; b.dataset.wand = nr; b.setAttribute('aria-label', `${WAENDE[nr].name} wird unten`);
  b.onclick = () => { welt.waehleWand(nr); netz(false); }; $('netz').append(b);
}
const netz = auf => { $('netz').hidden = !auf; $('unten').setAttribute('aria-expanded', auf); };
$('unten').onclick = () => netz($('netz').hidden);
let hinweisBis = 0;
const hinweis = (text, s = 2.6) => { $('hinweis').textContent = text; $('hinweis').classList.add('da'); hinweisBis = performance.now() + s * 1000; };
let gesehen = 0, alt = '';
function zeige() {
  const sk = welt.schwerkraft, blick = welt.blickWand(), halt = !!welt.gehalten(), st = [sk.an, sk.wand, blick, halt].join();
  if (st !== alt) {
    alt = st; gesehen = blick; wuerfel($('unten').firstElementChild, sk.wand); $('untentext').textContent = sk.an ? `${WAENDE[sk.wand].name} ist unten` : 'Schwerelos';
    wuerfel($('dorthin').firstElementChild, blick); $('dorthin').setAttribute('aria-label', `${WAENDE[blick].name} wird unten`); $('dorthin').style.opacity = sk.an && blick === sk.wand ? 0.45 : 1;
    $('anaus').setAttribute('aria-pressed', sk.an); $('anaus').lastElementChild.textContent = sk.an ? 'Schwerkraft an' : 'Schwerkraft aus'; $('werfen').hidden = !halt;
    for (const b of $('netz').children) b.setAttribute('aria-pressed', sk.an && +b.dataset.wand === sk.wand);
  }
  const rest = Math.ceil(welt.restzeit()); $('uhr').hidden = !rest; if (rest && $('uhr').textContent !== String(rest)) { $('uhr').textContent = rest; spiele('tick'); }
  if (hinweisBis && performance.now() > hinweisBis) { hinweisBis = 0; $('hinweis').classList.remove('da'); }
}
function verarbeite() {
  for (const e of welt.ereignisse.splice(0)) {
    if (e.art === 'stoss') e.nah = 1 / (1 + laenge(minus(e.pos, welt.spieler.pos)) * 0.18);
    spiele(e.art, e);
    if (e.art === 'fern') hinweis('Zu weit weg.');
    if (e.art === 'zuschwer') hinweis(`Zu schwer: ${e.kg} kg.`);
    if (e.art === 'geloest') hinweis(`${e.station.name}: gelöst`, 3.5);
    if (e.art === 'zurueck' || e.art === 'ball') szene.gleicheAb();
  }
}

// ---------- Steuerung ----------
const dorthin = () => welt.waehleWand(welt.blickWand()), werfen = () => welt.lasseLos(9);
$('anaus').onclick = () => welt.schalteSchwerkraft(); $('dorthin').onclick = dorthin; $('werfen').onclick = werfen;
function tippe(x, y) {
  const t = szene.treffer(x, y);
  if (t.was) return welt.bediene(t.was);
  if (welt.gehalten()) return welt.lasseLos();
  if (t.koerper?.tragbar) welt.nimm(t.koerper);
}
const bild = $('bild'); let zeiger = null;
bild.addEventListener('pointerdown', e => { if (zeiger || e.button > 0) return; netz(false); zeiger = { id: e.pointerId, x: e.clientX, y: e.clientY, weg: 0, t: performance.now() }; try { bild.setPointerCapture(e.pointerId); } catch {} });
bild.addEventListener('pointermove', e => { if (zeiger?.id !== e.pointerId) return; const dx = e.clientX - zeiger.x, dy = e.clientY - zeiger.y; zeiger.x = e.clientX; zeiger.y = e.clientY; zeiger.weg += Math.hypot(dx, dy); if (zeiger.weg > 8) { const f = 3.4 / Math.min(innerWidth, innerHeight, 620); welt.schaue(-dx * f, -dy * f); } });
const ende = e => { if (zeiger?.id !== e.pointerId) return; if (e.type === 'pointerup' && zeiger.weg <= 8 && performance.now() - zeiger.t < 500) tippe(e.clientX, e.clientY); zeiger = null; };
bild.addEventListener('pointerup', ende); bild.addEventListener('pointercancel', ende);

const kn = $('knueppel'), kugel = kn.firstElementChild; let daumen = null, stick = [0, 0];
const lenke = e => { const b = kn.getBoundingClientRect(), r = b.width / 2; let x = (e.clientX - b.left - r) / (r * 0.75), y = (e.clientY - b.top - r) / (r * 0.75); const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } stick = l < 0.12 ? [0, 0] : [x, -y]; kugel.style.transform = `translate(${x * r * 0.6}px,${y * r * 0.6}px)`; };
kn.addEventListener('pointerdown', e => { daumen = e.pointerId; try { kn.setPointerCapture(daumen); } catch {} lenke(e); });
kn.addEventListener('pointermove', e => { if (e.pointerId === daumen) lenke(e); });
const loslassen = e => { if (e && e.pointerId !== daumen) return; daumen = null; stick = [0, 0]; kugel.style.transform = ''; };
for (const a of ['pointerup', 'pointercancel', 'lostpointercapture']) kn.addEventListener(a, loslassen);

const tasten = new Set(), menue = $('menue');
addEventListener('keydown', e => {
  if (menue.open || e.ctrlKey || e.metaKey || e.altKey) return; tasten.add(e.code); if (e.repeat) return;
  if (e.code === 'Space' && !(e.target instanceof HTMLButtonElement && e.target.matches(':focus-visible'))) { e.preventDefault(); welt.schalteSchwerkraft(); }
  else if (e.code === 'KeyF') dorthin(); else if (e.code === 'KeyR') werfen(); else if (/^(Digit|Numpad)[1-6]$/.test(e.code)) welt.waehleWand(+e.code.slice(-1)); else if (e.code === 'Escape') netz(false);
});
// Nach einem Mausklick soll die Leertaste nicht noch einmal denselben Knopf drücken
addEventListener('click', e => { if (e.detail && !menue.open) document.activeElement?.blur?.(); });
addEventListener('keyup', e => tasten.delete(e.code)); addEventListener('blur', () => { tasten.clear(); loslassen(); });
const druck = (...c) => c.some(x => tasten.has(x)) ? 1 : 0;
function gehen() { let x = stick[0] + druck('KeyD', 'ArrowRight') - druck('KeyA', 'ArrowLeft'), y = stick[1] + druck('KeyW', 'ArrowUp') - druck('KeyS', 'ArrowDown'); const l = Math.hypot(x, y); return l > 1 ? [x / l, y / l] : [x, y]; }
for (const a of ['pointerdown', 'keydown']) addEventListener(a, wecke);
for (const a of ['contextmenu', 'gesturestart', 'dblclick']) addEventListener(a, e => e.preventDefault());

// ---------- Menü ----------
$('menueauf').onclick = () => { netz(false); $('stationen').innerHTML = STATIONEN.map(s => `<li class="${welt.geloest.has(s.id) ? 'fertig' : ''}"><b>${s.name}${welt.geloest.has(s.id) ? ' (gelöst)' : ''}</b><p>${s.text}</p></li>`).join(''); tasten.clear(); menue.showModal(); };
$('menuezu').onclick = () => menue.close(); menue.addEventListener('click', e => { if (e.target === menue) menue.close(); });
$('staerke').onchange = e => welt.waehleStaerke(e.target.value); $('stiefel').onchange = e => welt.setzeStiefel(e.target.checked);
$('ton').onchange = e => { ein.ton = e.target.checked; setzeTon(ein.ton); merke(); }; $('zurueck').onclick = () => { welt.zurueck(); menue.close(); };

// ---------- Ablauf ----------
let vorher = 0, rest = 0;
function bildlauf(t) {
  requestAnimationFrame(bildlauf); const dt = Math.min(0.1, (t - vorher) / 1000 || 0); vorher = t; if (menue.open || document.hidden) return;
  welt.spieler.gehen = gehen(); rest += dt; while (rest >= SCHRITT) { welt.schritt(); rest -= SCHRITT; }
  verarbeite(); zeige(); szene.zeichne(rest / SCHRITT, dt);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) ruhe(); });
$('laden').hidden = true; $('anzeige').hidden = false; hinweis(matchMedia('(pointer: coarse)').matches ? 'Wischen zum Umsehen, antippen zum Benutzen.' : 'Ziehen zum Umsehen, W A S D zum Gehen, anklicken zum Benutzen.', 6); requestAnimationFrame(bildlauf);
if (new URLSearchParams(location.search).has('pruefen')) globalThis.pruefstand = { welt, szene };
