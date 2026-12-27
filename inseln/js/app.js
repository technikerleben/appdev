import * as D from './daten.js';
import * as M from './modell.js';
import { zeichneInsel, zeichneKarte, SB, SH, BODEN, KB, KH } from './szene.js';
import { zeichen } from './zeichen.js';
import { ton, spiel, wecke, schlafe } from './ton.js';

const $ = (id) => document.getElementById(id);
const { GUT_IDS, GUETER, INSEL_IDS, INSELN, GEBAEUDE, PLAETZE, KOSTEN } = D;
const SPEICHER = 'drei-kuesten-1', OPTIONEN = 'drei-kuesten-optionen';
const ruhig = matchMedia('(prefers-reduced-motion: reduce)');

let s = laden() || M.neu((Math.random() * 1e9) | 0);
let ansicht = s.schiff.ort || 'tannhorn', tempo = 1, blatt = null, sicher = '';
const TEMPI = [1, 3, 0];

function laden() {
  try {
    const o = JSON.parse(localStorage.getItem(OPTIONEN)); if (o) Object.assign(ton, o);
    const d = JSON.parse(localStorage.getItem(SPEICHER));
    return d?.v === 1 && d.inseln?.halmerau && d.schiff ? d : null;
  } catch { return null; }
}
function sichern() { try { localStorage.setItem(SPEICHER, JSON.stringify(s)); localStorage.setItem(OPTIONEN, JSON.stringify(ton)); } catch { /* privat: dann eben ohne */ } }

// ---------- kleine Bausteine ----------
const setze = (el, html) => { if (el._h !== html) { el._h = html; el.innerHTML = html; } };
const preis = (k, lager) => `<span class="preis">${Object.entries(k).map(([g, n]) => `<span class="${lager && lager[g] + 1e-6 < n ? 'zu' : ''}">${zeichen(g, 20)} ${n}<span hidden> ${GUETER[g].name}</span></span>`).join('')}</span>`;
const knopf = (a, text, r = { ok: true }, extra = '', art = '') => `<button type="button" class="knopf ${art}" data-a="${a}" aria-disabled="${!r.ok}">${text}${extra}${r.ok ? '' : `<span class="grund">${r.grund}</span>`}</button>`;
const balken = (w, matt) => `<div class="balken"><i class="${matt ? 'matt' : ''}" style="width:${Math.round(Math.max(0, Math.min(1, w)) * 100)}%"></i></div>`;
const kopf = (t, z = '') => `<div class="titel">${z}<h2 id="blatttitel">${t}</h2><button type="button" data-a="zu" aria-label="Schließen">×</button></div>`;
const zahl = (n) => n.toLocaleString('de-DE', { maximumFractionDigits: 1, minimumFractionDigits: 0 });
const windwort = (m) => (m > 0.35 ? 'Rückenwind' : m < -0.35 ? 'Gegenwind' : 'Seitenwind');

let meldeUhr = 0; const schlange = [];
function melde(text) { if (schlange.length < 3 && schlange.at(-1) !== text) schlange.push(text); if (!meldeUhr) naechsteMeldung(); }
function naechsteMeldung() {
  const t = schlange.shift(), el = $('meldung');
  if (!t) { el.classList.remove('da'); meldeUhr = 0; return; }
  el.textContent = t; el.classList.add('da'); meldeUhr = setTimeout(naechsteMeldung, 3400);
}

const SAISON = ['Frühling. Das Korn wächst wieder.', 'Sommer. Lange Tage, volle Netze.', 'Herbst. Jetzt Vorräte anlegen, und Obacht vor Sturm.', 'Winter. Die Felder ruhen, die Öfen wollen Holz.'];
function ereignis(art, a, b) {
  if (art === 'jahreszeit') melde(SAISON[a]);
  else if (art === 'sturm') melde('Sturm kommt auf! Wer jetzt ablegt, braucht länger.');
  else if (art === 'ankunft') { if (!s.schiff.auto) { melde(`Das Schiff liegt vor ${INSELN[a].name}.`); spiel('glocke'); } }
  else if (art === 'lieferung') { if (a === ansicht && !blatt) spiel('ware'); }
  else if (art === 'auftrag') { spiel('fest'); if (a < M.AUFTRAEGE.length - 1) melde(`Geschafft: ${M.AUFTRAEGE[a].titel}!`); else setTimeout(() => zeige({ art: 'ende' }), 1200); }
}

// ---------- Anzeige ----------
let W = SB, H = SH, faktor = 1, karteY = 0;
const LEISTE = 132; // Höhe der Schiffsleiste auf der Seekarte
const ctx = $('bild').getContext('2d');
function masse() {
  const r = $('sicht').getBoundingClientRect(), karte = ansicht === 'karte', frei = r.height - (karte ? LEISTE : 0);
  if (frei <= 0) return;
  faktor = Math.min(r.width / (karte ? KB : SB), frei / (karte ? KH : SH));
  W = Math.round(r.width / faktor); H = Math.round(r.height / faktor); karteY = Math.round((frei / faktor - KH) / 2);
  if ($('bild').width !== W || $('bild').height !== H) { $('bild').width = W; $('bild').height = H; ctx.imageSmoothingEnabled = false; }
}
function wechsle(ziel) {
  if (ziel === ansicht) return;
  const alle = [...INSEL_IDS, 'karte'], c = $('bild'), dir = alle.indexOf(ziel) > alle.indexOf(ansicht) ? 'links' : 'rechts';
  ansicht = ziel; masse(); c.className = ''; void c.offsetWidth; c.className = dir; $('stellen')._h = null; anzeige();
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
  const a = M.AUFTRAEGE[s.auftrag];
  setze($('auftrag'), a ? `<b>${a.titel}</b><span>Wie geht das?</span>` : '<b>Der Leuchtturm brennt. Alles Weitere ist Kür.</b>');
  setze($('wahl'), [...INSEL_IDS, 'karte'].map((id) => `<button type="button" data-a="geh:${id}" aria-current="${id === ansicht}" class="${id !== 'karte' && !s.inseln[id].besiedelt ? 'fremd' : ''}">${id === 'karte' ? 'Seekarte' : INSELN[id].name}${s.schiff.ort === id ? '<i class="hierschiff" title="Schiff liegt hier"></i>' : ''}</button>`).join(''));
  stellen(); if (blatt) blattNeu();
}
function stellen() {
  const px = (n) => `${Math.round(n * faktor)}px`;
  if (ansicht === 'karte') {
    const ox = Math.round((W - KB) / 2), oy = karteY - 8, sch = s.schiff;
    const ladung = GUT_IDS.filter((g) => sch.ladung[g]);
    const wo = sch.ziel ? `Nach ${INSELN[sch.ziel].name}, noch ${Math.ceil((1 - sch.p) * sch.dauer)} s` : `Liegt vor ${INSELN[sch.ort].name}`;
    setze($('stellen'), INSEL_IDS.map((id) => { const [x, y] = INSELN[id].karte; return `<button type="button" class="karteninsel" data-a="insel:${id}" style="left:${px(ox + x)};top:${px(oy + y + 4)};width:${px(84)};height:${px(76)}"><span>${INSELN[id].name}</span></button>`; }).join('')
      + `<div id="schiffleiste"><b>${wo}</b>${sch.auto ? ' (Fahrplan)' : ''}<br><span class="preis">${ladung.length ? ladung.map((g) => `<span>${zeichen(g, 20)} ${sch.ladung[g]}</span>`).join('') : 'Laderaum leer'}</span><div class="zwei">${knopf('ladeblatt', 'Beladen', { ok: true }, '', sch.ort && s.inseln[sch.ort].besiedelt ? '' : 'zwei')}${knopf('fahrplan', 'Fahrplan', { ok: true }, '', 'zwei')}</div></div>`);
    return;
  }
  const i = s.inseln[ansicht], ox = Math.round((W - SB) / 2), oy = H - SH;
  if (!i.besiedelt) {
    const hier = s.schiff.ort === ansicht, r = hier ? { ok: M.reicht(s.schiff.ladung, KOSTEN.siedeln), grund: `An Bord fehlen ${M.fehlt(s.schiff.ladung, KOSTEN.siedeln)}.` } : null;
    setze($('stellen'), `<div class="unbewohnt"><h2>Noch unbewohnt</h2><p>${INSELN[ansicht].text}</p>${hier ? knopf('siedle', 'Kontor gründen', r, preis(KOSTEN.siedeln, s.schiff.ladung)) : knopf('geh:karte', 'Zur Seekarte')}</div>`);
    return;
  }
  const stelle = (a, x, e, name, w = 34, h = 38) => `<button type="button" class="stelle" data-a="${a}" aria-label="${name}" style="left:${px(ox + x)};top:${px(oy + BODEN[e] + 7)};width:${px(w)};height:${px(h + 4)}"></button>`;
  setze($('stellen'), stelle('kontor', 52, 0, 'Kontor') + PLAETZE.map(([e, x], n) => { const b = i.plaetze[n]; return stelle(`platz:${n}`, x, e, `${b ? GEBAEUDE[b.typ].name + (b.halt ? ', ' + (HALTTEXT[b.halt] || b.halt) : '') : 'Freier Bauplatz'}, ${D.STUFEN[e]}`); }).join('')
    + (s.schiff.ort === ansicht ? stelle('ladeblatt', 192, 0, 'Schiff beladen', 40, 30) : ''));
}

// ---------- Blätter ----------
let vorher = null;
function zeige(b) {
  if (!blatt) vorher = document.activeElement?.dataset?.a;
  blatt = b; sicher = ''; const el = $('blatt'); el._h = null; el.hidden = false; $('schleier').hidden = false; blattNeu(); el.scrollTop = 0; el.focus({ preventScroll: true });
}
function zu() { if (!blatt) return; blatt = null; $('blatt').hidden = $('schleier').hidden = true; if (vorher) document.querySelector(`[data-a="${vorher}"]`)?.focus({ preventScroll: true }); }
let gedrueckt = false;
function blattNeu() {
  if (gedrueckt) return; // nie einen Knopf unter dem Finger austauschen
  const el = $('blatt'), fokus = el.contains(document.activeElement) ? document.activeElement.dataset.a : null, h = BLATT[blatt.art](blatt);
  if (h === null) return zu();
  if (el._h === h) return;
  setze(el, h); if (fokus) el.querySelector(`[data-a="${fokus}"]`)?.focus({ preventScroll: true });
}
const abriss = (n, was) => knopf(`abriss:${n}`, sicher === `abriss:${n}` ? 'Ja, wirklich abreißen' : 'Abreißen', { ok: true }, sicher === `abriss:${n}` ? `<span class="grund">${was}</span>` : '', sicher === `abriss:${n}` ? 'warn' : 'zwei');

const BLATT = {
  platz({ insel, n }) {
    const i = s.inseln[insel], b = i.plaetze[n], e = PLAETZE[n][0], l = M.lage(s, insel);
    if (!b) {
      const liste = Object.entries(GEBAEUDE).filter(([, g]) => g.stufen.includes(e) && (!g.braucht || INSELN[insel].kann.includes(g.braucht)));
      return kopf(`Bauplatz am ${D.STUFEN[e]}`) + `<p class="leise">Hier geht, was Höhe und Boden erlauben. Abreißen erstattet alles.</p>` + liste.map(([t, g]) => { const r = M.baubar(s, insel, n, t); return `<button type="button" class="bau" data-a="baue:${n}:${t}" aria-disabled="${!r.ok}"><b>${g.name}</b>${preis(g.kosten, i.lager)}<small>${g.text}${r.ok ? '' : ` <b class="grund">${r.grund}</b>`}</small></button>`; }).join('');
    }
    const g = GEBAEUDE[b.typ];
    if (b.typ === 'haus') {
      const meister = b.stufe === 2, voll = D.HAUS_PLATZ[b.stufe], will = (meister ? ['fisch', 'wolle', 'brot'] : ['fisch']).concat(M.jahreszeit(s) === 3 ? ['holz'] : []);
      return kopf(meister ? 'Handwerkerhaus' : 'Fischerhaus') + `<p>${b.leute} von ${voll} Plätzen bewohnt.${b.leute < voll && i.satt.fisch <= 0.5 ? ' Ohne Fisch zieht niemand ein.' : ''}</p><h3>Was sie brauchen</h3><div class="zeilen">${will.map((x) => `<div class="zl"><span>${zeichen(x, 22)} ${GUETER[x].name}</span>${balken(i.satt[x], i.satt[x] < 0.6)}<span>${i.satt[x] > 0.6 ? 'gut' : 'fehlt'}</span></div>`).join('')}</div><p class="leise" style="margin-top:10px">Fehlt etwas, arbeiten alle langsamer. Weg zieht hier niemand.</p>`
        + (meister ? '' : knopf(`auf:${n}`, 'Zum Handwerkerhaus ausbauen', M.aufwertbar(s, insel, n), preis(KOSTEN.aufwerten, i.lager)) + '<p class="leise" style="margin-top:6px">Dann wohnen hier 6 Handwerker. Sie backen, aber sie fischen und fällen nicht mehr.</p>') + abriss(n, `${b.leute} Leute ziehen aus, das Material kommt zurück.`);
    }
    if (b.typ === 'lager') return kopf(g.name) + `<p>${g.text}</p><p>Jetzt passen auf ${INSELN[insel].name} <b>${M.raum(i)}</b> von jeder Ware.</p>` + abriss(n, 'Das Material kommt zurück.');
    if (b.typ === 'leuchtturm') return kopf(g.name) + '<p>Man sieht ihn von allen drei Küsten. Gesche tut, als wäre er ihre Idee gewesen.</p>';
    const da = g.meister ? l.dichteM : l.dichteF, laune = g.meister ? l.launeM : l.launeF, takt = g.zeit / Math.max(0.01, da * (0.6 + 0.5 * laune)) + M.tragezeit(i, e), ware = Object.keys(g.gibt)[0];
    const grund = { voll: 'Das Lager ist voll. Bring etwas weg oder bau ein Lagerhaus.', leute: g.meister ? 'Hier fehlen Handwerker. Werte ein volles Wohnhaus auf.' : 'Hier fehlen Fischerleute. Bau ein Wohnhaus.', winter: 'Winterruhe. Im Frühling geht es weiter.' }[b.halt] || (b.halt ? `Es fehlt ${GUETER[b.halt].name}.` : '');
    return kopf(g.name, zeichen(ware, 30)) + (grund ? `<p><b>${grund}</b></p>` : `<p>${b.phase === 'trage' ? 'Ware ist auf dem Weg zum Hafen.' : 'Hier wird gearbeitet.'}</p>${balken(b.p)}`)
      + `<h3>Leistung</h3><p>${b.halt ? 'Steht gerade still.' : `Etwa <b>${zahl((g.gibt[ware] * 60) / takt)} ${GUETER[ware].name}</b> pro Minute.`}${g.nimmt ? ` Verbraucht je Durchgang ${Object.entries(g.nimmt).map(([x, m]) => `${m} ${GUETER[x].name}`).join(' und ')}.` : ''}</p><div class="zeilen"><div class="zl"><span>Leute</span>${balken(da, da < 1)}<span>${Math.round(da * 100)} %</span></div><div class="zl"><span>Stimmung</span>${balken(laune, laune < 0.6)}<span>${Math.round(laune * 100)} %</span></div></div><p class="leise" style="margin-top:8px">Weg zum Hafen: ${zahl(M.tragezeit(i, e))} s${e && !i.aufzug ? '. Ein Lastenaufzug verkürzt ihn (im Kontor).' : '.'}</p>` + abriss(n, 'Das Material kommt vollständig zurück.');
  },
  kontor({ insel }) {
    const i = s.inseln[insel], l = M.lage(s, insel), z = (a, b, c) => `<div class="zl"><span>${a}</span>${balken(b ? Math.min(1, c / b) : 1, c < b)}<span>${c} da, ${b} gebraucht</span></div>`;
    return kopf(`Kontor ${INSELN[insel].name}`) + `<p>${INSELN[insel].text}</p><h3>Arbeitskräfte</h3><div class="zeilen">${z('Fischer', l.wollenF, l.fischer)}${z('Handwerker', l.wollenM, l.meister)}</div>`
      + `<h3>Ausbau</h3>` + (i.aufzug ? '<p>Der Lastenaufzug läuft.</p>' : knopf('aufzug', 'Lastenaufzug bauen', M.reicht(i.lager, KOSTEN.aufzug) ? { ok: true } : { ok: false, grund: `Es fehlen ${M.fehlt(i.lager, KOSTEN.aufzug)}.` }, preis(KOSTEN.aufzug, i.lager)))
      + (s.schiff.gross ? '<p style="margin-top:10px">Das Schiff ist ausgebaut und trägt 48.</p>' : knopf('schiffplus', 'Schiff vergrößern (24 auf 48)', s.schiff.ort !== insel ? { ok: false, grund: 'Dafür muss es hier im Hafen liegen.' } : M.reicht(i.lager, KOSTEN.schiff) ? { ok: true } : { ok: false, grund: `Es fehlen ${M.fehlt(i.lager, KOSTEN.schiff)}.` }, preis(KOSTEN.schiff, i.lager)));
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
  insel({ insel }) {
    const sch = s.schiff, i = s.inseln[insel]; let k = '';
    if (sch.ort && sch.ort !== insel) { const f = M.fahrzeit(s, sch.ort, insel); k = knopf(`segle:${insel}`, 'Schiff hierher segeln', { ok: true }, `<span class="grund">${Math.round(f.sek)} s, ${windwort(f.mit)}, ${M.geladen(s)} Waren an Bord</span>`); }
    return kopf(INSELN[insel].name) + `<p class="leise">${INSELN[insel].art}</p><p>${INSELN[insel].text}</p>${i.besiedelt ? '' : `<p>Für ein Kontor brauchst du 10 Holz <b>an Bord</b>.</p>`}${k}${knopf(`geh:${insel}`, 'Insel ansehen', { ok: true }, '', 'zwei')}`;
  },
  fahrplan() {
    const an = s.schiff.auto, r = M.besiedelt(s).length > 1 ? { ok: true } : { ok: false, grund: 'Dafür braucht es zwei besiedelte Inseln.' };
    return kopf('Fahrplan') + `<p>Das Schiff fährt im Kreis. <b>Holt</b> heißt: Hier wird geladen, 6 bleiben immer da. <b>Bringt</b> heißt: Hier wird abgeladen, aber nur so viel, wie gebraucht wird.</p><div class="plan"><b></b>${INSEL_IDS.map((id) => `<b>${INSELN[id].name}</b>`).join('')}${GUT_IDS.map((g) => `<span>${zeichen(g, 22)} ${GUETER[g].name}</span>` + INSEL_IDS.map((id) => { const w = s.fahrplan[id][g]; return `<button type="button" data-a="plan:${id}:${g}" class="${w || ''} ${s.inseln[id].besiedelt ? '' : 'fremd'}" aria-label="${GUETER[g].name} auf ${INSELN[id].name}: ${w || 'nichts'}">${w || '–'}</button>`; }).join('')).join('')}</div>`
      + knopf('auto', an ? 'Fahrplan anhalten' : 'Fahrplan starten', r, '', an ? 'warn' : '') + knopf('planneu', 'Auf Vorschlag zurücksetzen', { ok: true }, '', 'zwei');
  },
  auftrag() { const a = M.AUFTRAEGE[s.auftrag]; return a ? kopf(a.titel) + `<p>${a.tipp}</p><p class="leise">Gesche, Hafenmeisterin. Auftrag ${s.auftrag + 1} von ${M.AUFTRAEGE.length}, und nein, es eilt nicht.</p>` : kopf('Alles erledigt') + '<p>Gesche sitzt am Kai und trinkt Tee. Du darfst weiterbauen.</p>'; },
  menue() {
    const sw = (a, t, an) => `<button type="button" class="schalter" data-a="${a}" aria-pressed="${an}">${t}<b>${an ? 'an' : 'aus'}</b></button>`;
    return kopf('Menü') + sw('klang', 'Klänge', ton.klang) + sw('musik', 'Musik', ton.musik) + `<h3>So geht es</h3><p>Keine Insel hat alles. Tippe auf freie Plätze zum Bauen, auf Waren oben für Engpässe und wische zur Seite für die nächste Insel. Verlieren kann man nicht, Mangel kostet nur Zeit.</p><p class="leise">Der Spielstand liegt nur in diesem Browser. Ist die Seite nicht im Bild, steht die Zeit still.</p>` + knopf('neu', sicher === 'neu' ? 'Ja, alles löschen und neu anfangen' : 'Neues Spiel', { ok: true }, '', sicher === 'neu' ? 'warn' : 'zwei');
  },
  start: () => kopf('Drei Küsten') + '<p>Drei steile Inseln, ein Schiff, und keine Insel hat alles. Tannhorn hat Holz und Fisch, aber keinen Stein. Den Rest findest du übers Wasser.</p><p>Lass dir Zeit. Hier geht niemand pleite.</p><p class="leise">Gesche, Hafenmeisterin</p>' + knopf('zu', 'Anfangen'),
  ende: () => kopf('Das Licht brennt') + `<p>Nach ${Math.round(s.gewonnen / 60)} Minuten Inselzeit steht der Leuchtturm. ${M.leuteGesamt(s)} Menschen wohnen an den drei Küsten, das Schiff ist ${s.fahrten} Mal eingelaufen.</p><p>Gesche hat kurz genickt. Mehr Lob gibt es bei ihr nicht.</p>` + knopf('zu', 'Weiterbauen'),
};

// ---------- Eingabe ----------
const pruef = (r, klang = 'bau', schliessen = true) => { if (r.ok) { spiel(klang); if (schliessen) zu(); sichern(); } else { spiel('nein'); melde(r.grund); } return r.ok; };
const TAT = {
  zu, menue: () => zeige({ art: 'menue' }), auftrag: () => zeige({ art: 'auftrag' }), fahrplan: () => zeige({ art: 'fahrplan' }), ladeblatt: () => zeige({ art: 'laden' }),
  tempo: () => { tempo = TEMPI[(TEMPI.indexOf(tempo) + 1) % 3]; },
  gut: (gut) => zeige({ art: 'gut', gut }), kontor: () => zeige({ art: 'kontor', insel: ansicht }), insel: (insel) => zeige({ art: 'insel', insel }),
  platz: (n) => zeige({ art: 'platz', insel: ansicht, n: +n }),
  geh: (z) => { zu(); wechsle(z); },
  baue: (n, t) => pruef(M.baue(s, blatt.insel, +n, t)),
  auf: (n) => pruef(M.werteAuf(s, blatt.insel, +n), 'fest'),
  abriss: (n) => { if (sicher !== `abriss:${n}`) sicher = `abriss:${n}`; else pruef(M.reisseAb(s, blatt.insel, +n)); },
  aufzug: () => pruef(M.baueAufzug(s, blatt.insel)), schiffplus: () => pruef(M.vergroessereSchiff(s)),
  siedle: () => pruef(M.siedle(s), 'fest'),
  lade: (g, n) => { if (!M.lade(s, g, +n)) { spiel('nein'); melde(+n > 0 ? 'Mehr passt nicht an Bord.' : 'Das Lager an Land ist voll.'); } },
  allesraus: () => { for (const g of GUT_IDS) M.lade(s, g, -999); },
  segle: (z) => { if (pruef(M.segle(s, z), 'glocke')) wechsle('karte'); },
  plan: (id, g) => { const f = [undefined, 'holt', 'bringt'], p = s.fahrplan[id]; p[g] = f[(f.indexOf(p[g]) + 1) % 3]; },
  planneu: () => { s.fahrplan = JSON.parse(JSON.stringify(D.FAHRPLAN_VORSCHLAG)); },
  auto: () => { const an = !s.schiff.auto; pruef(M.setzeAuto(s, an), 'glocke', an); },
  klang: () => { ton.klang = !ton.klang; }, musik: () => { ton.musik = !ton.musik; },
  neu: () => { if (sicher !== 'neu') { sicher = 'neu'; return; } s = M.neu((Math.random() * 1e9) | 0); ansicht = 'tannhorn'; tempo = 1; masse(); zeige({ art: 'start' }); sichern(); },
};
$('spiel').addEventListener('click', (ev) => {
  if (wischte) return;
  const b = ev.target.closest('[data-a]'); if (!b || b.disabled) return;
  wecke(); gedrueckt = false; const [a, ...r] = b.dataset.a.split(':');
  if (!['abriss', 'neu'].includes(a)) sicher = '';
  if (!['baue', 'auf', 'siedle', 'segle', 'aufzug', 'schiffplus', 'auto'].includes(a)) spiel('tipp');
  TAT[a](...r); anzeige(); if (a === 'klang' || a === 'musik') sichern();
});
let start = null, wischte = false;
addEventListener('pointerdown', (e) => { gedrueckt = !!e.target.closest?.('#blatt'); wischte = false; start = e.target.closest?.('#sicht') && !blatt ? [e.clientX, e.clientY] : null; }, true);
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, (e) => {
  setTimeout(() => { gedrueckt = false; }, 60);
  if (!start || t === 'pointercancel') { start = null; return; }
  const dx = e.clientX - start[0], dy = e.clientY - start[1]; start = null;
  if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
  wischte = true; setTimeout(() => { wischte = false; }, 80);
  const alle = [...INSEL_IDS, 'karte'], n = alle.indexOf(ansicht) + (dx < 0 ? 1 : -1); if (alle[n]) wechsle(alle[n]);
}, true);
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') zu();
  if (e.key === 'Tab' && blatt) { // Fokus bleibt im offenen Blatt
    const f = [...$('blatt').querySelectorAll('button:not(:disabled)')], a = document.activeElement;
    if (e.shiftKey && (a === f[0] || a === $('blatt'))) { e.preventDefault(); f.at(-1).focus(); } else if (!e.shiftKey && a === f.at(-1)) { e.preventDefault(); f[0].focus(); }
  }
});

// ---------- Schleife ----------
let zuletzt = 0, rest = 0, uhrBild = 0, uhrText = 0, uhrSicher = 0, z = 0;
function schleife(t) {
  requestAnimationFrame(schleife);
  if (t - uhrBild < 30) return; uhrBild = t;
  const dt = Math.min(0.25, (t - zuletzt) / 1000); zuletzt = t;
  const laeuft = tempo && !['start', 'ende'].includes(blatt?.art);
  if (laeuft) { rest += dt * tempo; while (rest >= 0.1) { M.tick(s, 0.1, ereignis); rest -= 0.1; } }
  z += laeuft ? dt * (tempo > 1 ? 1.8 : 1) : 0;
  if (ansicht === 'karte') zeichneKarte(ctx, W, H, s, z, { ruhig: ruhig.matches, oy: karteY }); else zeichneInsel(ctx, W, H, s, ansicht, z, { ruhig: ruhig.matches, wahl: blatt?.art === 'platz' ? blatt.n : -1 });
  if (t - uhrText > 250) { uhrText = t; anzeige(); }
  if (t - uhrSicher > 8000) { uhrSicher = t; sichern(); }
}
document.addEventListener('visibilitychange', () => { if (document.hidden) { sichern(); schlafe(); } else { zuletzt = performance.now(); if (navigator.userActivation?.hasBeenActive) wecke(); } });
addEventListener('pagehide', sichern);
new ResizeObserver(() => { masse(); anzeige(); }).observe($('sicht'));
masse(); anzeige(); if (!s.t) zeige({ art: 'start' });
requestAnimationFrame((t) => { zuletzt = t; schleife(t); });
window.dreiKuesten = { get s() { return s; }, set s(n) { s = n; }, tick: (sek) => { for (let k = 0; k < sek * 5; k++) M.tick(s, 0.2, ereignis); anzeige(); } }; // zum Ausprobieren in der Konsole
