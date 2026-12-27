import * as D from './daten.js';
import * as M from './modell.js';
import * as R from './runden.js';
import { lehre, KAPITEL } from './lehre.js';
import { TIPPS, tippMit, faellig, merke as merkeTipp, nachlesbar, nochOffen } from './tipps.js';
import { zeichneInsel, zeichneKarte, kartenlage, schiffsort, SB, SH, BODEN, KB, KH } from './szene.js';
import { zeichen, uebernehme } from './zeichen.js';
import { bereit } from './bilder.js';
import { ton, spiel, wecke, schlafe } from './ton.js';

const $ = (id) => document.getElementById(id);
const { GUT_IDS, GUETER, INSEL_IDS, INSELN, GEBAEUDE, PLAETZE, KOSTEN } = D;
// Prototyp: ?variante=a, b, c oder abc schaltet die Bausteine aus runden.js ein. Jede Variante hat einen eigenen Spielstand.
const VARIANTE = ['a', 'b', 'c'].filter((x) => (new URLSearchParams(location.search).get('variante') || '').includes(x)).join('');
const neuesSpiel = () => R.wuerfle(M.neu((Math.random() * 1e9) | 0, true), VARIANTE);
const SPEICHER = 'drei-kuesten-1' + (VARIANTE && `-${VARIANTE}`), OPTIONEN = 'drei-kuesten-optionen';
const ruhig = matchMedia('(prefers-reduced-motion: reduce)');

await bereit; uebernehme();
let s = laden() || neuesSpiel();
let ansicht = 'karte', tempo = 1, blatt = null, sicher = '', zielwahl = false;
const TEMPI = [1, 3, 0];

function laden() {
  try { const o = JSON.parse(localStorage.getItem(OPTIONEN)); if (o) Object.assign(ton, o); } catch { /* dann eben Vorgaben */ }
  let roh = null;
  try { roh = localStorage.getItem(SPEICHER); const d = M.wandle(JSON.parse(roh)); if (d) return d; } catch { /* unlesbar */ }
  if (roh) try { localStorage.setItem(SPEICHER + '-unlesbar', roh); } catch { /* voll */ } // nichts wegwerfen, was man noch retten könnte
  return null;
}
// Nur ein Tab spielt: Der zuletzt geöffnete trägt sich ein, ältere hören auf zu speichern.
const TAB = 'drei-kuesten-tab', ICH = Math.random().toString(36).slice(2);
let fremd = false;
function uebernimm() { fremd = false; try { localStorage.setItem(TAB, ICH); } catch { /* privat */ } }
function pruefeTab() {
  if (fremd) return false;
  try { const wer = localStorage.getItem(TAB); if (wer && wer !== ICH) { fremd = true; zeige({ art: 'fremd' }); return false; } } catch { /* privat */ }
  return true;
}
function sichern() { if (!pruefeTab()) return; try { localStorage.setItem(SPEICHER, JSON.stringify(s)); localStorage.setItem(OPTIONEN, JSON.stringify(ton)); } catch { /* privat: dann eben ohne */ } }
addEventListener('storage', (e) => { if (e.key === TAB) pruefeTab(); });

// ---------- kleine Bausteine ----------
let druck = null; // Knopf unter dem Finger: wird nie ausgetauscht, sonst verpufft der Tipp
const setze = (el, html) => { if (druck && el !== druck && el.contains(druck)) return; if (el._h !== html) { el._h = html; el.innerHTML = html; } };
const preis = (k, lager) => `<span class="preis">${Object.entries(k).map(([g, n]) => `<span class="${lager && lager[g] + 1e-6 < n ? 'zu' : ''}">${zeichen(g, 20)} ${n}<span hidden> ${GUETER[g].name}</span></span>`).join('')}</span>`;
const knopf = (a, text, r = { ok: true }, extra = '', art = '') => `<button type="button" class="knopf ${art}" data-a="${a}" aria-disabled="${!r.ok}">${text}${extra}${r.ok ? '' : `<span class="grund">${r.grund}</span>`}</button>`;
const balken = (w, matt) => `<div class="balken"><i class="${matt ? 'matt' : ''}" style="width:${Math.round(Math.max(0, Math.min(1, w)) * 100)}%"></i></div>`;
const kopf = (t, z = '') => `<div class="titel">${z}<h2 id="blatttitel">${t}</h2><button type="button" data-a="zu" aria-label="Schließen">×</button>${lehrsatz()}</div>`;
const zahl = (n) => n.toLocaleString('de-DE', { maximumFractionDigits: 1, minimumFractionDigits: 0 });
const windwort = (m) => (m > 0.35 ? 'Rückenwind' : m < -0.35 ? 'Gegenwind' : 'Seitenwind');

// ---------- Führung für den Anfang ----------
const OHNE_LEHRE = ['start', 'ende', 'fremd', 'kapitel'];
const lehrstand = () => (OHNE_LEHRE.includes(blatt?.art) ? null : lehre(s, { ansicht, blatt, tempo, zielwahl: zielwahl && !!s.schiff.ort, hilfe }));
function lehrsatz() { const l = blatt && lehrstand(); return l?.satz ? `<p class="gesche">${l.satz}</p>` : ''; }
let lehrziel = '', hilfe = false, probe = '', ruhe = 0, ruheAb = 0; // hilfe: beim Schritt ohne Rahmen nach 30 Sekunden Stillstand doch zeigen
const GEDULD = 30;
function schaueZu(l) {
  const jetzt = performance.now(), dt = Math.min(1, (jetzt - ruheAb) / 1000), welche = l?.probe ? `${l.kapitel}.${l.nr}` : ''; ruheAb = jetzt;
  if (welche !== probe) { probe = welche; hilfe = false; ruhe = 0; }
  if (!welche || hilfe) return;
  if (!l.warten) ruhe += dt; // Fahrten und Wartezeiten zählen nicht
  if (ruhe >= GEDULD) hilfe = true;
}
function fuehre() { // setzt den Rahmen um die nächste Stelle, nach jedem Neuzeichnen
  if (ansicht === 'tannhorn' && s.lehre) s.lehre.offen = true;
  let l = lehrstand(); schaueZu(l);
  if (l?.fertig) { if (!blatt) { const k = s.lehre.kapitel; s.lehre = KAPITEL[k + 1] ? { kapitel: k + 1, offen: true } : null; if (!s.lehre) s.tipps.naechster = s.t + 20; spiel('fest'); zeige({ art: 'kapitel', k }); sichern(); } l = null; }
  let el = l?.ziel ? (blatt ? $('blatt') : $('spiel')).querySelector(`[data-a="${l.ziel}"]`) : null;
  if (el?.classList.contains('stelle') && !$('hoehe').hidden) { // Bauplatz weggeschoben: erst zurückschieben
    const a = el.getBoundingClientRect(), b = $('sicht').getBoundingClientRect();
    if (a.top < b.top - 4 || a.bottom > b.bottom + 4) el = $('hoehe');
  }
  for (const x of document.querySelectorAll('.lehrziel')) if (x !== el) x.classList.remove('lehrziel');
  el?.classList.add('lehrziel');
  const neu = l ? `${blatt?.art}|${l.ziel}` : '';
  if (neu !== lehrziel) { lehrziel = neu; if (blatt) el?.scrollIntoView({ block: 'nearest' }); $('ansage').textContent = l?.satz || ''; }
}

// Tipps bei Gelegenheit: stehen eine Weile in der Auftragsleiste, danach im Menü unter Nachschlagen
let tippJetzt = null, tippBis = 0;
const TIPP_DAUER = 45000;
function pruefeTipps() {
  if (tippJetzt && performance.now() > tippBis) tippJetzt = null;
  if (tippJetzt || blatt || !tempo) return;
  const t = faellig(s); if (!t) return;
  merkeTipp(s, t.id); tippJetzt = t; tippBis = performance.now() + TIPP_DAUER; $('ansage').textContent = `Tipp von Gesche: ${t.titel}`; sichern();
}
const absaetze = (t) => (t.stichpunkte ? `<p>${t.text[0]}</p><ul>${t.text.slice(1).map((x) => `<li>${x}</li>`).join('')}</ul>` : t.text.map((x) => `<p>${x}</p>`).join(''));

let meldeUhr = 0; const schlange = [];
function melde(text) { if (schlange.length < 3 && schlange.at(-1) !== text) schlange.push(text); if (!meldeUhr) naechsteMeldung(); }
function naechsteMeldung() {
  const t = schlange.shift(), el = $('meldung');
  if (!t) { el.classList.remove('da'); meldeUhr = 0; return; }
  el.textContent = t; el.classList.add('da'); meldeUhr = setTimeout(naechsteMeldung, 3400);
}

const SAISON = ['Frühling. Das Korn wächst wieder.', 'Sommer. Lange Tage, volle Netze.', 'Herbst. Jetzt Vorräte anlegen, und Obacht vor Sturm.', 'Winter. Die Felder ruhen, die Öfen wollen Holz.'];
function ereignis(art, a, b) {
  if (art === 'jahreszeit') {
    melde(SAISON[a]); const v = s.schiff.auto && !s.nachBedarf && M.besiedelt(s).length > 2 ? Math.round(M.rundzeit(s) - M.rundzeit(s, -s.schiff.richtung)) : 0;
    if (v >= 5) melde(`Der Wind hat gedreht. Andersherum wäre das Schiff ${v} s schneller.`);
  }
  else if (art === 'sturm') melde('Sturm kommt auf! Wer jetzt ablegt, braucht länger.');
  else if (art === 'ankunft') { if (!s.schiff.auto) { melde(`Das Schiff liegt vor ${INSELN[a].name}.`); spiel('glocke'); } }
  else if (art === 'besuch') { melde(`Besuch auf ${INSELN[a].name}: ${s.runde.besuch.da.wer}.`); spiel('glocke'); }
  else if (art === 'lieferung') { if (a === ansicht && !blatt) spiel('ware'); }
  else if (art === 'auftrag') { spiel('fest'); const liste = R.auftraege(s); if (a < liste.length - 1) { if (!s.gewonnen) melde(`Geschafft: ${liste[a].titel}!`); } else setTimeout(() => zeige({ art: 'ende' }), 1200); }
}

// ---------- Anzeige ----------
let W = SB, H = SH, faktor = 1, lage = kartenlage(KB, KH), schub = 0, schubMax = 0; // faktor: CSS-Pixel je Szenenpixel
const LEISTE = 82; // Höhe der Schiffsleiste auf der Seekarte
const ctx = $('bild').getContext('2d');
const TIPP = 1.3; // kleinster Faktor, bei dem ein Bauplatz (34 breit) noch 44 Pixel misst
function masse() {
  const r = $('sicht').getBoundingClientRect(), karte = ansicht === 'karte', frei = r.height - (karte ? LEISTE : 0), dpr = window.devicePixelRatio || 1;
  if (frei <= 0 || !r.width) return;
  // Nur ganzzahlig vergrößern, gerechnet in echten Bildschirmpixeln: so ist jeder Szenenpixel gleich groß
  const breit = Math.floor((r.width * dpr) / (karte ? KB : SB - 4)), hoch = Math.floor((frei * dpr) / (karte ? KH : SH));
  const n = Math.max(1, karte ? Math.min(breit, hoch) : Math.max(Math.min(breit, hoch), Math.min(breit, Math.ceil(TIPP * dpr))));
  faktor = n / dpr; W = Math.ceil(r.width / faktor); H = Math.ceil(r.height / faktor);
  if (karte) lage = kartenlage(W, Math.floor(frei / faktor));
  schubMax = karte || !s.inseln[ansicht].besiedelt ? 0 : Math.max(0, SH - H); schub = Math.min(schub, schubMax);
  const c = $('bild'); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; ctx.imageSmoothingEnabled = false; }
  c.style.width = `${W * faktor}px`; c.style.height = `${H * faktor}px`;
  schiebe(schub);
}
function schiebe(v) { // Szene senkrecht schieben, wenn sie höher ist als der Bildschirm
  schub = Math.max(0, Math.min(schubMax, v));
  $('stellen').style.transform = schubMax ? `translateY(${Math.round(schub) * faktor}px)` : '';
  const k = $('hoehe'); k.hidden = schubMax * faktor < 40; if (schubMax) { const oben = schub > schubMax / 2; k.textContent = oben ? '▼ Hafen' : '▲ Gipfel'; k.classList.toggle('unten', oben); }
}
function wechsle(ziel) {
  if (ziel === ansicht) return;
  const alle = [...INSEL_IDS, 'karte'], c = $('bild'), dir = alle.indexOf(ziel) > alle.indexOf(ansicht) ? 'links' : 'rechts';
  ansicht = ziel; zielwahl = false; schub = 0; masse(); c.className = ''; void c.offsetWidth; c.className = dir; $('stellen')._h = null; anzeige(); if (blatt?.art === 'platz') zeigePlatz(blatt.n);
}
function zeigePlatz(n) { if (schubMax) schiebe(PLAETZE[n][0] >= 2 ? schubMax : 0); }
const WARNTEXT = (w) => (w.art === 'still' ? `${w.anzahl} ${w.anzahl > 1 ? 'stehen' : 'steht'} still` : `${GUETER[w.gut].name} ${w.art}`);
const warnbild = (w, gr) => zeichen(w.art === 'still' ? 'still' : w.gut, gr);
const gemeldet = {}; // Mangel auf anderen Inseln einmal melden, frühestens nach zwei Minuten wieder
function meldeMangel() {
  for (const id of INSEL_IDS) for (const w of M.warnungen(s, id)) {
    if (w.art !== 'fehlt') continue;
    const k = id + w.gut; if (!(k in gemeldet) || s.t - gemeldet[k] > 120 || s.t < gemeldet[k]) { if (id !== ansicht && ansicht !== 'karte') melde(`Auf ${INSELN[id].name} fehlt ${GUETER[w.gut].name}.`); gemeldet[k] = s.t; } else gemeldet[k] = Math.max(gemeldet[k], s.t - 60);
  }
}
const HALTTEXT = { voll: 'Lager voll', leute: 'keine Arbeitskräfte', winter: 'Winterruhe', korn: 'wartet auf Korn', holz: 'wartet auf Holz' };
function anzeige() {
  const karte = ansicht === 'karte', i = s.inseln[ansicht], jz = M.jahreszeit(s);
  $('ort').textContent = karte ? 'Seekarte' : INSELN[ansicht].name;
  const grad = Math.round((s.wind * 180) / Math.PI / 15) * 15;
  setze($('zeit'), `${D.JAHRESZEITEN[jz]}, Jahr ${M.jahr(s)}<br>${s.sturm > 0 ? 'Sturm' : 'Wind'} <span class="pfeil" style="transform:rotate(${grad}deg)">➜</span>`);
  setze($('tempo'), tempo ? `${tempo}×` : 'II'); $('tempo').setAttribute('aria-label', tempo ? `Tempo ${tempo}-fach` : 'Pause');
  setze($('waren'), GUT_IDS.map((g) => {
    let n, k = '', t = '';
    if (karte) { n = s.schiff.ladung[g]; t = 'an Bord'; } else {
      n = Math.floor(i.lager[g] + 1e-6); const b = M.bilanz(s, ansicht, g), d = b.plus - b.minus;
      k = `${d > 0.3 ? 'auf' : d < -0.3 ? 'ab' : ''} ${b.minus > 0 && n < 3 ? 'knapp' : ''} ${n >= M.raum(i) ? 'voll' : ''}`;
    }
    return `<button type="button" class="ware ${k}" data-a="gut:${g}" aria-label="${GUETER[g].name}: ${n} ${t}">${zeichen(g, 24)}${n}</button>`;
  }).join(''));
  const a = R.auftraege(s)[s.auftrag], gast = s.runde?.besuch?.da;
  const l = lehrstand(), fuehrt = !!l && !l.fertig; $('auftrag').classList.toggle('lehrt', fuehrt); pruefeTipps(); $('auftrag').classList.toggle('tipp', !fuehrt && !!(gast || tippJetzt));
  setze($('auftrag'), fuehrt ? `<span>Kapitel ${l.kapitel}, Schritt ${l.nr} von ${l.von}</span><b>${l.satz || l.titel}</b>` : gast ? `<b>${gast.wer} auf ${INSELN[gast.insel].name}</b><span>Besuch am Kai</span>` : tippJetzt ? `<b>${tippJetzt.titel}</b><span>Gesches Tipp</span>` : a ? `<b>${a.titel}</b><span>${a.wahl ? 'Jetzt wählen' : 'Wie geht das?'}</span>` : `<b>${s.runde?.ziel ? 'Geschafft' : 'Der Leuchtturm brennt'}. Alles Weitere ist Kür.</b>`);
  setze($('wahl'), [...INSEL_IDS, 'karte'].map((id) => `<button type="button" data-a="geh:${id}" aria-current="${id === ansicht}" class="${id !== 'karte' && !s.inseln[id].besiedelt ? 'fremd' : ''}">${id === 'karte' ? 'Seekarte' : INSELN[id].name}${id === 'karte' ? '' : `<span class="merker">${M.warnungen(s, id).slice(0, 2).map((w) => `<span class="${w.art}">${warnbild(w, 16)}<span class="nurvorlesen">${WARNTEXT(w)}</span></span>`).join('')}</span>`}${s.schiff.ort === id ? '<i class="hierschiff" title="Schiff liegt hier"></i>' : ''}</button>`).join(''));
  stellen(); if (blatt) blattNeu(); fuehre(); meldeMangel();
}
function stellen() {
  const px = (n) => `${Math.round(n * faktor)}px`;
  if (ansicht === 'karte') {
    const sch = s.schiff, wahl = zielwahl && sch.ort;
    // Das Gerüst ändert sich selten. Alles, was jede Sekunde zählt, steht in eigenen Feldern.
    setze($('stellen'), INSEL_IDS.map((id) => {
      const [x, y] = lage[id], i = s.inseln[id], rechts = x > W / 2, f = wahl && id !== sch.ort ? M.fahrzeit(s, sch.ort, id) : null;
      const kopfzeile = i.besiedelt ? `${zeichen(M.stimmungswort(M.stimmung(s, id)), 20)}<small>${M.lage(s, id).fischer + M.lage(s, id).meister}</small>` : '';
      const w = wahl ? [] : M.warnungen(s, id).slice(0, 2);
      return `<button type="button" class="karteninsel ${f ? 'ziel' : ''}" data-a="insel:${id}" aria-label="${INSELN[id].name}${i.besiedelt ? `, ${M.lage(s, id).fischer + M.lage(s, id).meister} Leute` : ', unbewohnt'}${f ? ', hierher segeln' : ''}" style="left:${px(x)};top:${px(y - 2)};width:${px(88)};height:${px(80)}"><span class="schild"><b>${INSELN[id].name}</b>${kopfzeile}${f ? `<em>${Math.round(f.sek)} s, ${windwort(f.mit)}</em>` : ''}</span></button>`
        + (w.length ? `<div class="warnungen" style="${rechts ? `top:calc(${px(y + 38)} + 44px);right:6px` : `top:${px(y - 22)};left:${px(x + 40)}`}">${w.map((q) => `<button type="button" class="${q.art}" data-a="warnung:${id}:${q.art}:${q.art === 'still' ? q.platz : q.gut}">${warnbild(q, 24)}<span>${WARNTEXT(q)}</span></button>`).join('')}</div>` : '');
    }).join('') + `<button type="button" id="schiffmarke" data-a="schiff" aria-label="Schiff auswählen"><span></span></button>`
      + `<div id="schiffleiste"><p><b></b><span class="preis"></span></p><div></div></div>`);
    const o = schiffsort(s, lage), marke = $('schiffmarke'), leiste = $('schiffleiste'), ladung = GUT_IDS.filter((g) => sch.ladung[g]), rest = Math.ceil((1 - sch.p) * sch.dauer);
    marke.style.left = px(o.x); marke.style.top = px(o.y - 14); marke.classList.toggle('gewaehlt', !!wahl);
    setze(marke.firstElementChild, `${sch.ziel ? `<b>${rest} s</b>` : ''}${ladung.slice(0, 4).map((g) => zeichen(g, 18)).join('')}`);
    setze(leiste.querySelector('b'), wahl ? 'Wohin soll das Schiff?' : sch.ziel ? `Nach ${INSELN[sch.ziel].name}, noch ${rest} s` : `Liegt vor ${INSELN[sch.ort].name}`);
    setze(leiste.querySelector('.preis'), wahl ? 'Tippe auf eine Insel.' : ladung.length ? ladung.map((g) => `<span>${zeichen(g, 18)} ${sch.ladung[g]}</span>`).join('') : sch.ruht ? 'Fahrplan ruht' : 'Laderaum leer');
    const vorteil = sch.auto && !s.nachBedarf && M.besiedelt(s).length > 2 ? Math.round(M.rundzeit(s) - M.rundzeit(s, -sch.richtung)) : 0;
    setze(leiste.lastElementChild, wahl ? knopf('schiff', 'Abbrechen', { ok: true }, '', 'zwei')
      : (vorteil >= 5 ? knopf('wende', `Wenden<small>${vorteil} s kürzer</small>`) : sch.ort ? knopf('ladeblatt', 'Beladen', { ok: true }, '', s.inseln[sch.ort].besiedelt && !sch.auto ? '' : 'zwei') : '') + knopf('fahrplan', 'Fahrplan', { ok: true }, '', 'zwei'));
    return;
  }
  const i = s.inseln[ansicht], ox = Math.round((W - SB) / 2), oy = H - SH; // den Schub macht schiebe()
  if (!i.besiedelt) {
    const hier = s.schiff.ort === ansicht, r = hier ? { ok: M.reicht(s.schiff.ladung, KOSTEN.siedeln), grund: `An Bord fehlen ${M.fehlt(s.schiff.ladung, KOSTEN.siedeln)}.` } : null;
    setze($('stellen'), `<div class="unbewohnt"><h2>Noch unbewohnt</h2><p>${INSELN[ansicht].text}</p>${eigenzeile(i)}${hier ? knopf('siedle', 'Kontor gründen', r, preis(KOSTEN.siedeln, s.schiff.ladung)) : s.schiff.ort ? knopf(`segle:${ansicht}`, 'Schiff hierher segeln', { ok: true }, `<span class="grund">${M.reicht(s.schiff.ladung, KOSTEN.siedeln) ? `${Math.round(M.fahrzeit(s, s.schiff.ort, ansicht).sek)} s, 10 Holz fürs Kontor sind an Bord` : `Für ein Kontor fehlen an Bord noch ${M.fehlt(s.schiff.ladung, KOSTEN.siedeln)}`}</span>`) : ''}${hier ? '' : knopf('geh:karte', 'Zur Seekarte', { ok: true }, '', 'zwei')}</div>`);
    return;
  }
  const stelle = (a, x, e, name, w = 34, h = 38) => `<button type="button" class="stelle" data-a="${a}" aria-label="${name}" style="left:${px(ox + x)};top:${px(oy + BODEN[e] + 7)};width:${px(w)};height:${px(h + 4)}"></button>`;
  setze($('stellen'), stelle('kontor', 52, 0, s.meisterei === ansicht ? 'Hafenmeisterei' : 'Kontor') + PLAETZE.map(([e, x], n) => { const b = i.plaetze[n]; return stelle(`platz:${n}`, x, e, `${b ? GEBAEUDE[b.typ].name + (b.halt ? ', ' + (HALTTEXT[b.halt] || b.halt) : '') : 'Freier Bauplatz'}, ${D.STUFEN[e]}`); }).join('')
    + (s.schiff.ort === ansicht ? stelle('ladeblatt', 192, 0, 'Schiff beladen', 40, 30) : ''));
}

// ---------- Blätter ----------
// Zurück-Taste: Ein offenes Blatt legt einen Eintrag in den Verlauf, Zurück schließt dann das Blatt statt des Spiels.
let vorher = null, eigene = 0; // eigene: selbst ausgelöste Schritte zurück, deren popstate noch kommt
const merke = () => { if (!history.state?.blatt) history.pushState({ blatt: 1 }, ''); };
addEventListener('popstate', () => {
  if (eigene) { eigene--; if (blatt) merke(); return; }
  if (!blatt) return;
  if (blatt.art === 'fremd') merke(); else zu(true);
});
if (history.state?.blatt) { eigene++; history.back(); } // Neuladen bei offenem Blatt
function zeige(b) {
  if (fremd && b.art !== 'fremd') return;
  if (!blatt) vorher = document.activeElement?.dataset?.a;
  blatt = b; sicher = ''; zielwahl = false; const el = $('blatt'); el._h = null; el.hidden = false; $('schleier').hidden = false; druck = null; if (!eigene) merke(); blattNeu(); el.scrollTop = 0; el.focus({ preventScroll: true });
  if (b.art === 'platz') zeigePlatz(b.n);
}
function zu(vonZurueck = false) {
  if (!blatt || fremd) return; blatt = null; $('blatt').hidden = $('schleier').hidden = true; druck = null;
  if (vonZurueck !== true && history.state?.blatt && !eigene) { eigene++; history.back(); }
  if (vorher) document.querySelector(`[data-a="${vorher}"]`)?.focus({ preventScroll: true });
}
let gedrueckt = false;
function blattNeu() {
  if (gedrueckt) return; // nie einen Knopf unter dem Finger austauschen
  const el = $('blatt'), fokus = el.contains(document.activeElement) ? document.activeElement.dataset.a : null, h = BLATT[blatt.art](blatt);
  if (h === null) return zu();
  if (el._h === h) return;
  setze(el, h); if (fokus) el.querySelector(`[data-a="${fokus}"]`)?.focus({ preventScroll: true });
}
const prozent = (w) => `${w < 0 ? '−' : '+'}${Math.round(Math.abs(w) * 100)} %`;
const eigenzeile = (i) => { const e = R.eigenheit(i); return e ? `<p class="eigen"><b>${e.name}.</b> ${e.text} ${Object.entries(e.plus).map(([t, n]) => `<span class="wert ${n > 0 ? 'gut' : 'schlecht'}">${GEBAEUDE[t].name} ${prozent(n)}</span>`).join('')}${Object.entries(e.start || {}).map(([g, n]) => `<span class="wert gut">${n} ${GUETER[g].name} zum Start</span>`).join('')}</p>` : ''; };
function platzwert(insel, n, t) { // Was dieser Bauplatz für diesen Betrieb bedeutet
  const i = s.inseln[insel], g = GEBAEUDE[t], liste = M.boni(i, n, t).map((b) => `${prozent(b.plus)} ${b.text}`), regel = D.NACHBARN[t];
  if (!liste.length && regel) liste.push(`Mag daneben: ${regel.mit === 'frei' ? 'freie Wiese' : GEBAEUDE[regel.mit].name}`);
  const weide = M.nachbarn(n).filter((k) => D.NACHBARN[i.plaetze[k]?.typ]?.mit === 'frei').length;
  return (g.zeit ? `<span class="wert">Weg zum Hafen ${Math.round(M.tragezeit(i, PLAETZE[n][0]))} s</span>` : '') + liste.map((x) => `<span class="wert ${{ '+': 'gut', '−': 'schlecht' }[x[0]] || ''}">${x}</span>`).join('') + (weide ? '<span class="wert schlecht">Nimmt den Schafen nebenan die Weide</span>' : '');
}
const abriss = (n, was) => knopf(`abriss:${n}`, sicher === `abriss:${n}` ? 'Ja, wirklich abreißen' : 'Abreißen', { ok: true }, sicher === `abriss:${n}` ? `<span class="grund">${was}</span>` : '', sicher === `abriss:${n}` ? 'warn' : 'zwei');

// Fahrplan der Hafenmeisterei: was jede Insel gerade braucht oder abgeben kann
function bedarfstafel() {
  const wort = (id, g) => {
    if (!s.inseln[id].besiedelt) return ['', '–'];
    const b = M.bedarf(s, id, g), n = Math.ceil(b.not), v = Math.floor(b.vorrat);
    return n ? ['not', `braucht ${n}`] : b.ueber ? ['gibt', `gibt ${b.ueber}`] : v ? ['will', `nimmt ${v}`] : ['', '–'];
  };
  return `<p>Gesche schaut in alle Lager. Was in den nächsten ${D.MEISTEREI.minuten} Minuten knapp wird, kommt zuerst an Bord. Bleibt Platz, füllt das Schiff die Vorräte auf.</p><div class="plan"><b></b>${INSEL_IDS.map((id) => `<b>${INSELN[id].name}</b>`).join('')}${GUT_IDS.map((g) => `<span>${zeichen(g, 22)} ${GUETER[g].name}</span>` + INSEL_IDS.map((id) => { const [k, t] = wort(id, g); return `<span class="feld ${k}">${t}</span>`; }).join('')).join('')}</div><p class="leise" style="margin-top:6px">Rot ist dringend, Blau füllt nur auf, Grün gibt ab.${M.besiedelt(s).length > 2 ? ' Dreht der Wind, wendet das Schiff von selbst.' : ''}</p>`;
}
// Prototyp der Runden: großes Ziel im Kontor, Zielwahl, Besuch am Kai
const zielblock = (insel) => { const z = R.zielAufKontor(s); return z && !s.gewonnen ? `<h3>${z.name}</h3>` + knopf('erreiche', z.knopf, R.zielReif(s, insel), preis(z.kosten, s.inseln[insel].lager)) : ''; };
function wirkung(w) {
  return [w.gaeste ? `${w.gaeste} Leute ziehen ein` : '', w.schub ? 'drei Minuten lang' : '', w.froh ? 'zwei Minuten sind alle zufrieden' : '', w.wind ? 'Rückenwind für den Fahrplan, bis die Jahreszeit wechselt' : ''].filter(Boolean).join('');
}
const BLATT = {
  besuch() {
    const v = s.runde?.besuch?.da; if (!v) return null;
    const { lager } = s.inseln[v.insel];
    return kopf(`${v.wer} auf ${INSELN[v.insel].name}`) + `<p>${v.text}</p>` + v.wahl.map((w, k) => knopf(`antworte:${k}`, w.text, { ok: M.reicht(lager, w.nimmt), grund: `Es fehlen ${M.fehlt(lager, w.nimmt)}.` },
      `<span class="handel">${preis(w.nimmt, lager)}<i>→</i>${w.gibt ? preis(w.gibt) : wirkung(w)}</span>`)).join('') + knopf('antworte:-1', 'Gute Reise!', { ok: true }, '<span class="grund">Kostet nichts, der nächste Besuch kommt bestimmt.</span>', 'zwei');
  },
  platz({ insel, n }) {
    const i = s.inseln[insel], b = i.plaetze[n], e = PLAETZE[n][0], l = M.lage(s, insel);
    if (!b) {
      const liste = Object.entries(GEBAEUDE).filter(([, g]) => g.stufen.includes(e) && (!g.braucht || INSELN[insel].kann.includes(g.braucht)) && (g !== GEBAEUDE.leuchtturm || !s.runde?.ziele || s.runde.ziel === 'leuchtturm'));
      return kopf(`Bauplatz am ${D.STUFEN[e]}`) + `<p class="leise">Hier geht, was Höhe und Boden erlauben. Abreißen erstattet alles.</p>` + liste.map(([t, g]) => { const r = M.baubar(s, insel, n, t); return `<button type="button" class="bau" data-a="baue:${n}:${t}" aria-disabled="${!r.ok}"><b>${g.name}</b>${preis(g.kosten, i.lager)}<small>${g.text}${platzwert(insel, n, t)}${r.ok ? '' : ` <b class="grund">${r.grund}</b>`}</small></button>`; }).join('');
    }
    const g = GEBAEUDE[b.typ];
    if (b.typ === 'haus') {
      const meister = b.stufe === 2, voll = D.HAUS_PLATZ[b.stufe], will = (meister ? ['fisch', 'wolle', 'brot'] : ['fisch']).concat(M.jahreszeit(s) === 3 ? ['holz'] : []);
      return kopf(meister ? 'Handwerkerhaus' : 'Fischerhaus') + `<p>${b.leute} von ${voll} Plätzen bewohnt.${b.leute < voll && i.satt.fisch <= 0.5 ? ' Ohne Fisch zieht niemand ein.' : ''}</p><h3>Was sie brauchen</h3><div class="zeilen">${will.map((x) => `<div class="zl"><span>${zeichen(x, 22)} ${GUETER[x].name}</span>${balken(i.satt[x], i.satt[x] < 0.6)}<span>${i.satt[x] > 0.6 ? 'gut' : 'fehlt'}</span></div>`).join('')}</div><p class="leise" style="margin-top:10px">Fehlt etwas, arbeiten alle langsamer. Weg zieht hier niemand.</p>`
        + (meister ? '' : knopf(`auf:${n}`, 'Zum Handwerkerhaus ausbauen', M.aufwertbar(s, insel, n), preis(KOSTEN.aufwerten, i.lager)) + '<p class="leise" style="margin-top:6px">Dann wohnen hier 6 Handwerker. Sie backen, aber sie fischen und fällen nicht mehr.</p>') + abriss(n, `${b.leute} Leute ziehen aus, das Material kommt zurück.`);
    }
    if (b.typ === 'lager') return kopf(g.name) + `<p>${g.text}</p><p>Jetzt passen auf ${INSELN[insel].name} <b>${M.raum(i)}</b> von jeder Ware.</p>` + abriss(n, 'Das Material kommt zurück.');
    if (b.typ === 'leuchtturm') return kopf(g.name) + '<p>Man sieht ihn von allen drei Küsten. Gesche tut, als wäre er ihre Idee gewesen.</p>';
    const da = g.meister ? l.dichteM : l.dichteF, laune = g.meister ? l.launeM : l.launeF, takt = M.proMinute(s, insel, n), ware = Object.keys(g.gibt)[0];
    const grund = { voll: 'Das Lager ist voll. Bring etwas weg oder bau ein Lagerhaus.', leute: g.meister ? 'Hier fehlen Handwerker. Werte ein volles Wohnhaus auf.' : 'Hier fehlen Fischerleute. Bau ein Wohnhaus.', winter: 'Winterruhe. Im Frühling geht es weiter.' }[b.halt] || (b.halt ? `Es fehlt ${GUETER[b.halt].name}.${s.schiff.auto && !s.nachBedarf && s.fahrplan[insel][b.halt] !== 'bringt' ? ` Stell es im Fahrplan für ${INSELN[insel].name} auf „bringt“.` : ''}` : '');
    return kopf(g.name, zeichen(ware, 30)) + (grund ? `<p><b>${grund}</b></p>` : `<p>${b.phase === 'trage' ? 'Ware ist auf dem Weg zum Hafen.' : 'Hier wird gearbeitet.'}</p>${balken(b.p)}`)
      + `<h3>Leistung</h3><p>${b.halt ? 'Steht gerade still.' : `Etwa <b>${zahl(g.gibt[ware] * takt)} ${GUETER[ware].name}</b> pro Minute.`}${g.nimmt ? ` Verbraucht je Durchgang ${Object.entries(g.nimmt).map(([x, m]) => `${m} ${GUETER[x].name}`).join(' und ')}.` : ''}</p><div class="zeilen"><div class="zl"><span>Leute</span>${balken(da, da < 1)}<span>${Math.round(da * 100)} %</span></div><div class="zl"><span>Stimmung</span>${balken(laune, laune < 0.6)}<span>${Math.round(laune * 100)} %</span></div></div><p class="boni">${M.boni(i, n).map((q) => `<span class="wert ${q.plus < 0 ? 'schlecht' : 'gut'}">${prozent(q.plus)} ${q.text}</span>`).join('') || (D.NACHBARN[b.typ] ? `<span class="wert">Schneller neben: ${D.NACHBARN[b.typ].mit === 'frei' ? 'freier Wiese' : GEBAEUDE[D.NACHBARN[b.typ].mit].name}</span>` : '')}</p><p class="leise">Weg zum Hafen: ${zahl(M.tragezeit(i, e))} s${e && !i.aufzug ? '. Ein Lastenaufzug verkürzt ihn (im Kontor).' : '.'}</p>` + abriss(n, 'Das Material kommt vollständig zurück.');
  },
  kontor({ insel }) {
    const i = s.inseln[insel], l = M.lage(s, insel), z = (a, b, c) => `<div class="zl"><span>${a}</span>${balken(b ? Math.min(1, c / b) : 1, c < b)}<span>${c} da, ${b} gebraucht</span></div>`;
    const neues = M.naechstesSchiff(s), jetzt = D.SCHIFFE[s.schiff.ausbau - 1], meister = s.meisterei === insel;
    return kopf(`${meister ? 'Hafenmeisterei' : 'Kontor'} ${INSELN[insel].name}`) + zielblock(insel) + `<p>${INSELN[insel].text}</p>${eigenzeile(i)}${M.ruf(i) ? `<p><span class="wert gut">Bekannt als ${D.RUF.namen[M.ruf(i)]}: ${GEBAEUDE[M.ruf(i)].name} ${prozent(D.RUF.plus)}</span></p>` : `<p class="leise">Ab ${D.RUF.ab} gleichen Betrieben macht sich die Insel einen Namen, dann arbeiten diese ${prozent(D.RUF.plus)} schneller. Es zählt nur der häufigste.</p>`}<h3>Arbeitskräfte</h3><div class="zeilen">${z('Fischer', l.wollenF, l.fischer)}${z('Handwerker', l.wollenM, l.meister)}</div>`
      + `<h3>Ausbau</h3>` + (i.aufzug ? '<p>Der Lastenaufzug läuft.</p>' : knopf('aufzug', 'Lastenaufzug bauen', M.reicht(i.lager, KOSTEN.aufzug) ? { ok: true } : { ok: false, grund: `Es fehlen ${M.fehlt(i.lager, KOSTEN.aufzug)}.` }, preis(KOSTEN.aufzug, i.lager)))
      + (meister ? '<p style="margin-top:10px">Gesche führt hier Buch über alle Lager.</p>' + knopf('fahrplan', 'Fahrplan ansehen', { ok: true }, '', 'zwei')
        : s.meisterei ? `<p class="leise" style="margin-top:10px">Die Hafenmeisterei steht auf ${INSELN[s.meisterei].name}. Eine genügt.</p>`
          : knopf('meisterei', 'Zur Hafenmeisterei ausbauen', M.meistereiBaubar(s, insel), preis(KOSTEN.meisterei, i.lager)) + '<p class="leise" style="margin-top:6px">Dann richtet sich der Fahrplan nach dem Bedarf: Was irgendwo knapp wird, kommt zuerst an Bord. Eine Hafenmeisterei genügt für alle Inseln.</p>')
      + (neues ? knopf('schiffplus', `Schiff ${neues.name === 'Kogge' ? 'zur' : 'zum'} ${neues.name} ausbauen`, s.schiff.ort !== insel ? { ok: false, grund: 'Dafür muss es hier im Hafen liegen.' } : M.reicht(i.lager, neues.kosten) ? { ok: true } : { ok: false, grund: `Es fehlen ${M.fehlt(i.lager, neues.kosten)}.` }, preis(neues.kosten, i.lager)) + `<p class="leise" style="margin-top:6px">Trägt dann ${neues.raum} statt ${jetzt.raum}${neues.tempo > jetzt.tempo ? ' und ist auf jeder Fahrt schneller' : ''}.</p>` : `<p style="margin-top:10px">Das Schiff ist ein ${jetzt.name} und trägt ${jetzt.raum}. Größer wird es nicht.</p>`);
  },
  gut({ gut }) {
    const wer = Object.values(GEBAEUDE).find((g) => g.gibt?.[gut]), wo = INSEL_IDS.filter((id) => (wer.braucht ? INSELN[id].kann.includes(gut) : true));
    return kopf(GUETER[gut].name, zeichen(gut, 32)) + `<p>Kommt aus: <b>${wer.name}</b>${wer.braucht ? ` auf ${wo.map((x) => INSELN[x].name).join(' und ')}` : ', auf jeder Insel'}.</p>`
      + INSEL_IDS.map((id) => { const i = s.inseln[id]; if (!i.besiedelt) return `<h3>${INSELN[id].name}</h3><p class="leise">noch unbewohnt</p>`; const b = M.bilanz(s, id, gut), n = Math.floor(i.lager[gut] + 1e-6), d = b.plus - b.minus; return `<h3>${INSELN[id].name}: ${n} von ${M.raum(i)}</h3>${balken(n / M.raum(i), n < 3 && b.minus > 0)}<p class="leise">+${zahl(b.plus)} und −${zahl(b.minus)} pro Minute${d < -0.3 && n ? `, reicht noch etwa ${zahl(Math.ceil(n / -d))} min` : d < -0.3 ? ', hier fehlt es' : ''}</p>`; }).join('')
      + `<p class="leise">An Bord: ${s.schiff.ladung[gut]}</p>`;
  },
  laden() {
    const sch = s.schiff, i = s.inseln[sch.ort];
    if (!sch.ort) return kopf('Beladen') + '<p>Das Schiff ist unterwegs. Beladen geht, sobald es im Hafen liegt.</p>';
    if (!i.besiedelt) return kopf('Beladen') + `<p>Auf ${INSELN[sch.ort].name} gibt es noch kein Kontor.</p>` + knopf(`geh:${sch.ort}`, 'Insel ansehen');
    return kopf(`Hafen ${INSELN[sch.ort].name}`) + `<p>An Bord: <b>${M.geladen(s)} von ${M.laderaum(s)}</b></p>${balken(M.geladen(s) / M.laderaum(s))}<div class="lade leise" style="margin-top:8px"><span>An Land</span><span></span><span></span><span>An Bord</span></div>`
      + GUT_IDS.map((g) => `<div class="lade"><span>${zeichen(g, 24)} ${Math.floor(i.lager[g] + 1e-6)}</span><button type="button" data-a="lade:${g}:-5" aria-label="5 ${GUETER[g].name} an Land" ${sch.ladung[g] ? '' : 'disabled'}>◀</button><button type="button" data-a="lade:${g}:5" aria-label="5 ${GUETER[g].name} an Bord" ${i.lager[g] >= 1 && M.geladen(s) < M.laderaum(s) ? '' : 'disabled'}>▶</button><span>${sch.ladung[g]}</span></div>`).join('')
      + '<p class="leise" style="margin-top:8px">Jeder Tipp bewegt 5.</p>' + knopf('allesraus', 'Alles an Land', { ok: true }, '', 'zwei')
      + INSEL_IDS.filter((x) => x !== sch.ort).map((x) => { const f = M.fahrzeit(s, sch.ort, x); return knopf(`segle:${x}`, `Nach ${INSELN[x].name}`, { ok: true }, `<span class="grund">${Math.round(f.sek)} s, ${windwort(f.mit)}</span>`); }).join('');
  },
  fahrplan() {
    const an = s.schiff.auto, r = M.besiedelt(s).length > 1 ? { ok: true } : { ok: false, grund: 'Dafür braucht es zwei besiedelte Inseln.' };
    const start = knopf('auto', an ? 'Fahrplan anhalten' : 'Fahrplan starten', r, '', an ? 'warn' : '');
    const wer = s.meisterei ? `<button type="button" class="schalter" data-a="nachbedarf" aria-pressed="${s.nachBedarf}">Nach Bedarf fahren<b>${s.nachBedarf ? 'an' : 'aus'}</b></button>` : '';
    if (s.nachBedarf) return kopf('Fahrplan') + wer + bedarfstafel() + start;
    return kopf('Fahrplan') + wer + `<p>Das Schiff fährt im Kreis. <b>Holt</b> heißt: Hier wird geladen, 6 bleiben immer da. <b>Bringt</b> heißt: Hier wird abgeladen, aber nur so viel, wie gebraucht wird.</p><div class="plan"><b></b>${INSEL_IDS.map((id) => `<b>${INSELN[id].name}</b>`).join('')}${GUT_IDS.map((g) => `<span>${zeichen(g, 22)} ${GUETER[g].name}</span>` + INSEL_IDS.map((id) => { const w = s.fahrplan[id][g]; return `<button type="button" data-a="plan:${id}:${g}" class="${w || ''} ${s.inseln[id].besiedelt ? '' : 'fremd'}" aria-label="${GUETER[g].name} auf ${INSELN[id].name}: ${w || 'nichts'}">${w || '–'}</button>`; }).join('')).join('')}</div>`
      + (M.besiedelt(s).length > 2 ? `<h3>Fahrtrichtung</h3><div class="richtung">${[1, -1].map((q) => `<button type="button" data-a="richtung:${q}" aria-pressed="${s.schiff.richtung === q}">${(q > 0 ? INSEL_IDS : [...INSEL_IDS].reverse()).map((id) => INSELN[id].name).join(' → ')}<b>${Math.round(M.rundzeit(s, q))} s</b></button>`).join('')}</div><p class="leise" style="margin-top:6px">Gegen den Wind muss das Schiff kreuzen. Dreht der Wind, kann die andere Richtung schneller sein.</p>` : '')
      + (s.meisterei ? '' : '<p class="leise">Eine Hafenmeisterei plant das von allein nach Bedarf. Ausbauen kannst du sie in jedem Kontor.</p>') + start + knopf('planneu', 'Auf Vorschlag zurücksetzen', { ok: true }, '', 'zwei');
  },
  auftrag() { const l = lehrstand(); if (l && !l.fertig) return kopf(l.titel) + `<p>${l.mehr}</p><p class="leise">Gesche, Hafenmeisterin. Kapitel ${l.kapitel}, Schritt ${l.nr} von ${l.von}.</p>` + knopf('lehreaus', 'Führung beenden', { ok: true }, '', 'zwei');
    const liste = R.auftraege(s), a = liste[s.auftrag];
    if (a?.wahl) return kopf(a.titel) + '<p>Die Inseln laufen. Worauf arbeitet ihr hin? Du entscheidest für diese Runde.</p>' + s.runde.ziele.map((z) => knopf(`waehle:${z}`, R.ZIELE[z].name, { ok: true }, `<span class="grund">${R.ZIELE[z].text}</span>`)).join('');
    return a ? kopf(a.titel) + `<p>${a.tipp}</p><p class="leise">Gesche, Hafenmeisterin. Auftrag ${s.auftrag + 1} von ${liste.length + (s.runde?.ziele && !s.runde.ziel ? 3 : 0)}, und nein, es eilt nicht.</p>` : kopf('Alles erledigt') + '<p>Gesche sitzt am Kai und trinkt Tee. Du darfst weiterbauen.</p>'; },
  menue() {
    const sw = (a, t, an) => `<button type="button" class="schalter" data-a="${a}" aria-pressed="${an}">${t}<b>${an ? 'an' : 'aus'}</b></button>`;
    return kopf('Menü') + sw('klang', 'Klänge', ton.klang) + sw('musik', 'Musik', ton.musik) + sw('tipps', 'Gesches Tipps', s.tipps.an) + `<h3>So geht es</h3><p>Keine Insel hat alles. Tippe auf freie Plätze zum Bauen, auf Waren oben für Engpässe und wische zur Seite für die nächste Insel. Verlieren kann man nicht, Mangel kostet nur Zeit.</p><p class="leise">Der Spielstand liegt nur in diesem Browser. Ist die Seite nicht im Bild, steht die Zeit still.</p>` + knopf('buch', 'Nachschlagen', { ok: true }, '', 'zwei') + (lehrstand() ? knopf('lehreaus', 'Führung beenden', { ok: true }, '', 'zwei') : '') + knopf('neu', sicher === 'neu' ? 'Ja, alles löschen und neu anfangen' : 'Neues Spiel', { ok: true }, '', sicher === 'neu' ? 'warn' : 'zwei');
  },
  fremd: () => `<div class="titel"><h2 id="blatttitel">Woanders geöffnet</h2></div><p>Drei Küsten läuft schon in einem anderen Tab. Damit nichts überschrieben wird, ruht das Spiel hier.</p>` + knopf('hier', 'Hier weiterspielen'),
  start: () => kopf('Drei Küsten') + '<p>Drei steile Inseln, ein Schiff, und keine Insel hat alles. Tannhorn hat Holz und Fisch, aber keinen Stein. Den Rest findest du übers Wasser.</p><p>Lass dir Zeit. Hier geht niemand pleite.</p><p class="leise">Gesche, Hafenmeisterin</p>' + knopf('lehrean', 'Zeig mir alles', { ok: true }, '<span class="grund">Ich führe dich durch die ersten Schritte.</span>') + knopf('lehreaus', 'Ich kenne mich aus', { ok: true }, '', 'zwei'),
  tipp({ id }) { const t = tippMit(id), wo = t.wo(s); return kopf(t.titel) + absaetze(t) + '<p class="leise">Gesche, Hafenmeisterin. Nachlesen kannst du das im Menü.</p>' + (wo ? knopf(wo, 'Hinsehen') : '') + knopf('zu', 'Danke', { ok: true }, '', wo ? 'zwei' : ''); },
  buch() {
    const eintrag = (titel, html) => `<details><summary>${titel}</summary>${html}</details>`, bis = s.lehre ? s.lehre.kapitel : Infinity, offen = nochOffen(s);
    return kopf('Nachschlagen') + Object.entries(KAPITEL).filter(([k]) => k <= bis).map(([k, x]) => `<h3>Kapitel ${k}</h3>` + x.schritte.map((q) => eintrag(q.titel, `<p>${q.mehr}</p>`)).join('')).join('')
      + `<h3>Gesches Tipps</h3>` + nachlesbar(s).map((t) => eintrag(t.titel, absaetze(t))).join('') + (offen ? `<p class="leise">${offen === TIPPS.length ? 'Noch keine.' : `Noch ${offen} offen.`} Sie kommen, wenn es so weit ist.</p>` : '');
  },
  kapitel({ k }) { const e = KAPITEL[k].ende; return kopf(e.titel) + e.text.map((x) => `<p>${x}</p>`).join('') + '<p class="leise">Gesche, Hafenmeisterin</p>' + knopf('zu', e.weiter) + (s.lehre ? knopf('lehreaus', 'Ab hier allein', { ok: true }, '', 'zwei') : ''); },
  ende: () => kopf(s.runde?.ziel ? R.ZIELE[s.runde.ziel].name : 'Das Licht brennt') + (s.runde?.ziel ? `<p>${R.ZIELE[s.runde.ziel].ende}</p>` : '') + `<p>Nach ${Math.round(s.gewonnen / 60)} Minuten Inselzeit ${s.runde?.ziel ? 'ist es geschafft' : 'steht der Leuchtturm'}. ${M.leuteGesamt(s)} Menschen wohnen an den drei Küsten, das Schiff ist ${s.fahrten} Mal eingelaufen.</p><p>Gesche hat kurz genickt. Mehr Lob gibt es bei ihr nicht.</p>` + knopf('zu', 'Weiterbauen') + (s.runde ? '<p class="leise">Im Menü beginnt mit „Neues Spiel“ eine Runde, die anders läuft.</p>' : ''),
};

// ---------- Eingabe ----------
const pruef = (r, klang = 'bau', schliessen = true) => { if (r.ok) { spiel(klang); if (schliessen) zu(); sichern(); } else { spiel('nein'); melde(r.grund); } return r.ok; };
const TAT = {
  zu, menue: () => zeige({ art: 'menue' }), auftrag: () => { if (!s.lehre && s.runde?.besuch?.da) return zeige({ art: 'besuch' }); const t = !s.lehre && tippJetzt; tippJetzt = null; zeige(t ? { art: 'tipp', id: t.id } : { art: 'auftrag' }); }, buch: () => zeige({ art: 'buch' }),
  sieh: (id, n) => { wechsle(id); zeige({ art: 'platz', insel: id, n: +n }); }, tipps: () => { s.tipps.an = !s.tipps.an; tippJetzt = null; sichern(); },
  fahrplan: () => zeige({ art: 'fahrplan' }), ladeblatt: () => zeige({ art: 'laden' }),
  hier: () => { uebernimm(); s = laden() || s; zu(); masse(); },
  schiff: () => { if (!s.schiff.ort) { melde(s.schiff.auto ? 'Unterwegs nach Fahrplan. Halte ihn an, wenn du selbst steuern willst.' : 'Das Schiff ist unterwegs.'); return; } zielwahl = !zielwahl; },
  insel: (id) => { if (zielwahl && s.schiff.ort && id !== s.schiff.ort) TAT.segle(id); else wechsle(id); },
  warnung: (id, art, was) => { wechsle(id); if (art !== 'still') zeige({ art: 'gut', gut: was }); else if (s.inseln[id].plaetze[was]?.typ) { zeige({ art: 'platz', insel: id, n: +was }); } },
  wende: () => { if (pruef(M.wende(s), 'glocke', false)) melde('Das Schiff fährt jetzt andersherum.'); },
  richtung: (q) => { if (s.schiff.richtung !== +q) M.wende(s); },
  hoehe: () => schiebe(schub > schubMax / 2 ? 0 : schubMax),
  tempo: () => { tempo = TEMPI[(TEMPI.indexOf(tempo) + 1) % 3]; },
  gut: (gut) => zeige({ art: 'gut', gut }), kontor: (id) => { if (id) wechsle(id); zeige({ art: 'kontor', insel: ansicht }); },
  platz: (n) => zeige({ art: 'platz', insel: ansicht, n: +n }),
  geh: (z) => { zu(); wechsle(z); },
  baue: (n, t) => pruef(M.baue(s, blatt.insel, +n, t)),
  auf: (n) => pruef(M.werteAuf(s, blatt.insel, +n), 'fest'),
  abriss: (n) => { if (sicher !== `abriss:${n}`) sicher = `abriss:${n}`; else pruef(M.reisseAb(s, blatt.insel, +n)); },
  aufzug: () => pruef(M.baueAufzug(s, blatt.insel)), schiffplus: () => pruef(M.vergroessereSchiff(s)),
  meisterei: () => { if (pruef(M.baueMeisterei(s, blatt.insel), 'fest')) melde('Gesche plant den Fahrplan jetzt nach Bedarf.'); }, nachbedarf: () => { s.nachBedarf = !!s.meisterei && !s.nachBedarf; sichern(); },
  antworte: (k) => pruef(R.antworte(s, +k), +k < 0 ? 'tipp' : 'fest'), waehle: (z) => { R.waehleZiel(s, z); spiel('fest'); zu(); sichern(); }, erreiche: () => pruef(R.erreiche(s, blatt.insel), 'fest'),
  siedle: () => pruef(M.siedle(s), 'fest'),
  lade: (g, n) => { if (!M.lade(s, g, +n)) { spiel('nein'); melde(+n > 0 ? 'Mehr passt nicht an Bord.' : 'Das Lager an Land ist voll.'); } },
  allesraus: () => { for (const g of GUT_IDS) M.lade(s, g, -999); },
  segle: (z) => { zielwahl = false; const r = M.segle(s, z); if (pruef(r, 'glocke')) { if (r.ruht) melde('Der Fahrplan ruht, bis du ihn wieder startest.'); wechsle('karte'); } },
  plan: (id, g) => { const f = [undefined, 'holt', 'bringt'], p = s.fahrplan[id]; p[g] = f[(f.indexOf(p[g]) + 1) % 3]; },
  planneu: () => { s.fahrplan = JSON.parse(JSON.stringify(D.FAHRPLAN_VORSCHLAG)); },
  auto: () => { const an = !s.schiff.auto; pruef(M.setzeAuto(s, an), 'glocke', an); },
  lehrean: () => { s.lehre = { ...M.LEHRE_ANFANG }; s.tipps.an = true; zu(); sichern(); },
  lehreaus: () => { if (blatt?.art === 'start') s.tipps.an = false; s.tipps.naechster = s.t + 20; s.lehre = null; zu(); sichern(); },
  klang: () => { ton.klang = !ton.klang; }, musik: () => { ton.musik = !ton.musik; },
  neu: () => { if (sicher !== 'neu') { sicher = 'neu'; return; } s = neuesSpiel(); tippJetzt = null; ansicht = 'karte'; tempo = 1; masse(); zeige({ art: 'start' }); sichern(); },
};
$('spiel').addEventListener('click', (ev) => {
  if (wischte) return;
  const b = ev.target.closest('[data-a]'); if (!b || b.disabled) return;
  wecke(); ruhe = 0; gedrueckt = false; druck = null; const [a, ...r] = b.dataset.a.split(':');
  if (!['abriss', 'neu'].includes(a)) sicher = ''; if (!['schiff', 'insel', 'segle'].includes(a)) zielwahl = false;
  if (!['baue', 'auf', 'siedle', 'segle', 'aufzug', 'schiffplus', 'meisterei', 'auto', 'antworte', 'waehle', 'erreiche'].includes(a)) spiel('tipp');
  TAT[a](...r); anzeige(); if (a === 'klang' || a === 'musik') sichern();
});
let start = null, wischte = false, zieht = false, schub0 = 0, loslassen = 0;
addEventListener('pointerdown', (e) => { if (!e.isPrimary) return; clearTimeout(loslassen); gedrueckt = !!e.target.closest?.('#blatt'); druck = e.target.closest?.('[data-a]') || null; wischte = zieht = false; schub0 = schub; start = e.target.closest?.('#sicht') && !blatt ? [e.clientX, e.clientY] : null; }, true);
addEventListener('pointermove', (e) => {
  if (!start || !schubMax || !e.isPrimary) return;
  const dx = e.clientX - start[0], dy = e.clientY - start[1];
  if (!zieht && Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) zieht = true;
  if (zieht) schiebe(schub0 + dy / faktor);
}, true);
$('sicht').addEventListener('wheel', (e) => { if (schubMax) schiebe(schub - e.deltaY / faktor); }, { passive: true });
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, (e) => {
  if (!e.isPrimary) return; clearTimeout(loslassen); loslassen = setTimeout(() => { gedrueckt = false; druck = null; }, 60);
  if (!start || t === 'pointercancel') { start = null; return; }
  const dx = e.clientX - start[0], dy = e.clientY - start[1]; start = null;
  if (zieht) { zieht = false; wischte = true; setTimeout(() => { wischte = false; }, 80); return; }
  if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
  wischte = true; setTimeout(() => { wischte = false; }, 80);
  const alle = [...INSEL_IDS, 'karte'], n = alle.indexOf(ansicht) + (dx < 0 ? 1 : -1); if (alle[n]) wechsle(alle[n]);
}, true);
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { if (blatt) zu(); else { zielwahl = false; anzeige(); } }
  if (e.key === 'Tab' && blatt) { // Fokus bleibt im offenen Blatt
    const f = [...$('blatt').querySelectorAll('button:not(:disabled), summary')], a = document.activeElement;
    if (e.shiftKey && (a === f[0] || a === $('blatt'))) { e.preventDefault(); f.at(-1).focus(); } else if (!e.shiftKey && a === f.at(-1)) { e.preventDefault(); f[0].focus(); }
  }
});

// ---------- Schleife ----------
const quer = matchMedia('(orientation: landscape) and (max-height: 480px)'); // Hinweis zum Drehen, siehe style.css
let zuletzt = 0, rest = 0, uhrBild = 0, uhrText = 0, uhrSicher = 0, z = 0;
function schleife(t) {
  requestAnimationFrame(schleife);
  if (t - uhrBild < 30) return; uhrBild = t;
  const dt = Math.min(0.25, (t - zuletzt) / 1000); zuletzt = t;
  const laeuft = tempo && !quer.matches && !OHNE_LEHRE.includes(blatt?.art);
  if (laeuft) { rest += dt * tempo; while (rest >= 0.1) { M.tick(s, 0.1, ereignis); rest -= 0.1; } }
  z += laeuft ? dt * (tempo > 1 ? 1.8 : 1) : 0;
  if (ansicht === 'karte') zeichneKarte(ctx, W, H, s, z, { ruhig: ruhig.matches, lage, zielwahl }); else zeichneInsel(ctx, W, H, s, ansicht, z, { ruhig: ruhig.matches, schub: Math.round(schub), wahl: blatt?.art === 'platz' ? blatt.n : -1 });
  if (t - uhrText > 250) { uhrText = t; anzeige(); }
  if (t - uhrSicher > 8000) { uhrSicher = t; sichern(); }
}
document.addEventListener('visibilitychange', () => { if (document.hidden) { sichern(); schlafe(); } else { pruefeTab(); zuletzt = performance.now(); if (navigator.userActivation?.hasBeenActive) wecke(); } });
addEventListener('pagehide', sichern);
new ResizeObserver(() => { masse(); anzeige(); }).observe($('sicht'));
uebernimm(); masse(); anzeige(); if (!s.t && !s.lehre?.offen) zeige({ art: 'start' });
requestAnimationFrame((t) => { zuletzt = t; schleife(t); });
window.dreiKuesten = { get s() { return s; }, set s(n) { s = n; }, tick: (sek) => { for (let k = 0; k < sek * 5; k++) M.tick(s, 0.2, ereignis); anzeige(); } }; // zum Ausprobieren in der Konsole
