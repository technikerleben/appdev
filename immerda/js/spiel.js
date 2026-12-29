// Oberfläche: Bühne, Sprechblasen, Inventar und Speichern.
import * as L from './logik.js';
import { SELBST } from './handlung.js';
import { NAMEN, DINGE } from './texte.js';
import { RAEUME, buehne } from './raeume.js';
import { szene, kopf, icon, haus } from './kunst.js';
import { ton, stelleTon, raumton, ladeToene } from './ton.js';
import { sprich, still, stelleStimme, wecke, blattText } from './stimme.js';
import { ANSICHT, schalter, modusText, gross } from './ansichten.js';
import { BILDER } from './bilder.js';
import { introFilm } from './intro.js';
import { finaleFilm } from './finale.js';

const $ = s => document.querySelector(s), blatt = $('#blatt'), rolle = $('#rolle');
const KEY = 'immerda-1', OPT = 'immerda-optionen';
const lies = k => { try { return localStorage.getItem(k); } catch { return null; } };
const schreib = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* privat: spielt ohne Speichern */ } };
export const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

let opt = { ton: true, stimme: false, modus: 'leicht' };
try { opt = { ...opt, ...JSON.parse(lies(OPT) || '{}') }; } catch { /* Standard */ }
stelleTon(opt.ton); stelleStimme(opt.stimme);

// Nahaufnahmen mit viel Text bekommen bei eingeschaltetem Vorlesen einen eigenen Knopf
const LESBAR = ['tagebuch', 'laeuten', 'lexikon', 'tipps', 'ende'];

const app = {
  S: L.neu(opt.modus), gewaehlt: null, warte: [], ansicht: null,
  speichern() { if (!app.vorbei) schreib(KEY, JSON.stringify(app.S)); },
  // Ereignisse aus der Logik nacheinander zeigen
  spiele(out, danach) { app.warte.push(...out, ...(danach ? [{ dann: danach }] : [])); app.speichern(); if ($('#rede').hidden) app.weiter(); },
  weiter() {
    const rede = $('#rede'); rede.hidden = true; still();
    rolle.classList.remove('aufklappen');
    while (app.warte.length) {
      const e = app.warte.shift();
      if (e.sag) {
        const [wer, text] = e.sag;
        rede.className = wer ? '' : 'erzaehlt';
        rede.innerHTML = `${wer ? kopf(wer) : ''}<span>${wer ? `<b>${NAMEN[wer]}</b>` : ''}${esc(text)}</span><i aria-hidden="true">▶</i>`;
        if (blatt.open) schliesse();
        rede.hidden = false; rede.focus({ preventScroll: true });
        zeichne(); platziere(wer); sprich(wer, text); return;
      }
      if (e.ton) {
        ton(e.ton);
        if (e.ton === 'aufzug' && app.ziel === 'durchreiche') rolle.classList.add('schacht-offen', 'aufklappen');
      }
      if (e.geh) { app.gewaehlt = null; zeichne(true); }
      if (e.zeig) { zeichne(); app.zeige(e.zeig, e.x); }
      if (e.dann) e.dann();
    }
    rolle.classList.remove('schacht-offen');
    app.ziel = null; zeichne(); hinweisZumFinale();
  },
  zeige(name, x) {
    app.ansicht = [name, x];
    const a = ANSICHT[name](app, x);
    still();
    blatt.innerHTML = `<header><h2>${gross(a.titel)}</h2>${opt.stimme && LESBAR.includes(name) ? '<button data-a="lies">Vorlesen</button>' : ''}${a.fest ? '' : '<button data-a="zu">Schließen</button>'}</header>${a.html}`;
    blatt.dataset.fest = a.fest ? '1' : '';
    if (!blatt.open) blatt.showModal();
    blatt.scrollTop = 0; a.an?.(blatt);
    if (a.sagt) sprich(...a.sagt);
  },
  erneut() { const y = blatt.scrollTop; app.zeige(...app.ansicht); blatt.scrollTop = y; },
  schliesse, zeichne, esc, icon, kopf, ton, sprich,
  reise(r) { schliesse(); if (L.reise(app.S, r)) { app.gewaehlt = null; ton('tuer'); app.speichern(); zeichne(true); } },
  optionen(o) { opt = { ...opt, ...o }; if (o.modus) app.S.modus = o.modus; stelleTon(opt.ton); stelleStimme(opt.stimme); schreib(OPT, JSON.stringify(opt)); if (!$('#spiel').hidden) app.speichern(); },
  get opt() { return opt; },
  // Stelle im Flur in den Pixeln von karte.webp
  flurOrt() { const t = (app.flurX ?? 850) / RAEUME[buehne(app.S)].breite, x = 90 + (app.S.sued ? 1 - t : t) * 1330; return [x > 380 && x < 1110 ? (x < 748 ? 380 : 1110) : x, app.S.sued ? 672 : 615]; },
  neu() { app.S = L.neu(opt.modus); app.reiter = 'notizen'; app.bearbeite = app.sorte = null; app.flurX = alterRaum = undefined; app.gewaehlt = null; app.warte = []; $('#rede').hidden = true; app.vorbei = true; schreib(KEY, null); },
  start(weiter) {
    app.vorbei = false; wecke();
    if (!weiter) { app.neu(); app.vorbei = false; app.flurX = RAEUME.flur.start + 150; }
    $('#spiel').hidden = false; schliesse(); zeichne(true); vorladen(); ladeToene();
    if (weiter) hinweisZumFinale();
    if (!weiter) {
      app.speichern();
      raumton(null);
      introFilm($('#intro-film'), opt.ton, weg => { zeichne(); if (weg) app.spiele([{ sag: ['jetzt', 'Vor der Standuhr liegt jemand auf dem Boden. Den sehe ich mir zuerst an.'] }]); }, () => app.spiele([
      { sag: ['', 'Dienstagabend. Ein Anruf ohne Namen, eine Adresse: Haus Immerda. Die Haustür fällt hinter Ihnen ins Schloss.'] },
      { sag: ['jetzt', 'Jetzt. Kommissarin Henrike Jetzt. Ist hier jemand?'] },
      { sag: ['kuckuck', 'Kommt darauf an, wann.'] },
      { sag: ['jetzt', 'Da liegt jemand vor der Standuhr. Den sehe ich mir zuerst an.'] },
      ]));
    }
  },
  ende() {
    if (app.vorbei || !L.vollstaendig(app.S)) return;
    app.vorbei = true;
    schreib(KEY, null);
    schliesse(); raumton(null);
    finaleFilm($('#finale-film'), opt.ton,
      () => app.zeige('ende', true),
      () => app.zeige('ende', false));
  },
  titel() { $('#spiel').hidden = true; raumton(null); titel(); },
};

// Das letzte Rätsel kann auch eine Nahaufnahme öffnen (z. B. die Glocke).
// Mit dem Hinweis warten, bis der letzte Dialog und alle Sprechblasen zu sind.
function hinweisZumFinale() {
  const S = app.S;
  if (app.vorbei || S.f.finaleHinweis || !L.vollstaendig(S) ||
      blatt.open || !$('#rede').hidden || app.warte.length || $('#spiel').hidden) return;
  S.f.finaleHinweis = true;
  app.spiele([
    { ton: 'kuckuck' },
    { sag: ['kuckuck', 'So. Jetzt wissen Sie alles. Das ist erfahrungsgemäß der unangenehmste Teil.'] },
    { sag: ['jetzt', S.raum === 'flur' && !S.sued
      ? 'Dann wollen wir mal sehen, ob ich auch alles verstanden habe. Noch ein Blick auf die Standuhr!'
      : 'Dann wollen wir mal sehen, ob ich auch alles verstanden habe. Zurück zur Standuhr im Flur!'] },
  ]);
}
blatt.addEventListener('close', hinweisZumFinale);

// Alle Bilder nacheinander im Hintergrund laden: Ein neuer Raum ist dann sofort da, auch bei langsamem oder verlorenem Netz
let vorrat;
async function vorladen() {
  if (vorrat) return; vorrat = [];
  for (const u of new Set(Object.entries(BILDER).filter(([, v]) => v).sort(([a], [b]) => b.startsWith('raum/') - a.startsWith('raum/')).map(([, v]) => v))) {
    const b = new Image(); vorrat.push(b);
    await new Promise(r => { b.onload = b.onerror = r; b.src = u; });
  }
}
function schliesse() { still(); if (blatt.open) blatt.close(); app.ansicht = null; }

let alterRaum;
function zeichne(neu) {
  const S = app.S, B = buehne(S), R = RAEUME[B], x = rolle.scrollLeft;
  $('#ort').innerHTML = `${gross(L.ORTE[S.raum]).replace(/(zimmer|kammer)$/, '­$1')} <small>${L.JAHR[S.raum]}</small>`;
  const fokus = document.activeElement?.closest?.('.ding')?.dataset.id;
  rolle.innerHTML = szene(B, S, (id, name, art) => `<g class="ding" data-id="${id}" role="button" tabindex="0" aria-label="${esc(name)}">${art}</g>`);
  masse();
  if (neu || alterRaum !== B) {
    const s = hoehe() / 600;
    // In den Flur tritt man vor der Tür, aus der man kommt
    const tuer = alterRaum && !alterRaum.startsWith('flur') && R.dinge.find(d => d[0] === (alterRaum === 'draussen' ? 'tapete' : 't_' + alterRaum));
    if (S.raum === 'flur' && tuer) app.flurX = tuer[2] + tuer[4] / 2;
    const mitte = S.raum === 'flur' ? (app.flurX ?? R.start + 150) : R.breite / 2;
    rolle.scrollLeft = mitte * s - rolle.clientWidth / 2;
  } else rolle.scrollLeft = x;
  alterRaum = B;
  if (!$('#spiel').hidden && !app.vorbei) raumton(S.raum);
  $('.umdrehen').hidden = S.raum !== 'flur';
  if (fokus && $('#rede').hidden && !blatt.open) rolle.querySelector(`[data-id="${fokus}"]`)?.focus({ preventScroll: true });
  $('#wahl').hidden = true;
  if (app.gewaehlt && !L.hat(S, app.gewaehlt)) app.gewaehlt = null;
  $('#inventar').innerHTML = S.inv.length ? S.inv.map(i => `<button data-item="${i}" aria-pressed="${i === app.gewaehlt}" aria-label="${DINGE[i][0]}" title="${DINGE[i][0]}">${icon(i)}</button>`).join('') : '<p>Noch keine Gegen­stände.</p>';
  const g = app.gewaehlt;
  $('#aktiv').innerHTML = g ? `<span><b>${DINGE[g][0]}</b> benutzen mit …</span><button data-a="besehen">${SELBST[g] ? 'Benutzen' : 'Ansehen'}</button><button data-a="ablegen">Ablegen</button>` : '';
  pfeile();
}
// Im Hochformat wird die Bühne niedriger, damit mehr vom Raum zu sehen ist
// und quer passt ein Raum, der nur knapp zu breit wäre, ganz ins Bild
const hoehe = () => { const h = Math.min(rolle.clientHeight, rolle.clientWidth * 1.3), ganz = rolle.clientWidth * 600 / (RAEUME[buehne(app.S)].breite); return ganz < h && ganz > h * .8 ? ganz : h; };
function masse() { const s = $('#szene'); if (s) { s.style.height = hoehe() + 'px'; s.style.width = hoehe() * s.dataset.breite / 600 + 'px'; } }
function pfeile() {
  const m = rolle.scrollWidth - rolle.clientWidth;
  $('.links').hidden = m < 8 || rolle.scrollLeft < 8; $('.rechts').hidden = m < 8 || rolle.scrollLeft > m - 8;
  if (app.S.raum === 'flur' && rolle.clientHeight) app.flurX = (rolle.scrollLeft + rolle.clientWidth / 2) / (hoehe() / 600);
}
// Die Sprechblase weicht aus: Sie nimmt den Platz, an dem sie Gesichter und das eben Angeklickte am wenigsten verdeckt.
// Solange der neue Platz nicht deutlich besser ist, bleibt sie stehen und springt nicht im Gespräch.
const LIEGT = ['kork', 'mammut', 'kuckuck'], LEUTE = ['gerda', 'leopold', 'uwe', 'lola', 'nils', 'ilvy'];
let platz = 'unten mitte';
function platziere(wer) {
  const rede = $('#rede'), b = $('#buehne').getBoundingClientRect(), w = rede.offsetWidth, h = rede.offsetHeight, frei = b.width - w;
  const wichtig = [...rolle.querySelectorAll('.ding')].map(d => {
    const id = d.dataset.id, r = d.querySelector('.feld').getBoundingClientRect(), mensch = LEUTE.includes(id);
    const x1 = Math.max(r.left - b.left, 0), x2 = Math.min(r.right - b.left, b.width), y1 = r.top - b.top, y2 = y1 + r.height * (mensch ? .45 : 1);
    return { x1, x2, y1, y2, zaehlt: id === app.ziel || id === wer ? 5 : mensch || LIEGT.includes(id) ? 2 : .15 };
  }).filter(r => r.x2 > r.x1);
  const kosten = {};
  for (const [senkrecht, y, a] of [['unten', b.height - h - 10, 0], ['oben', 10, .1]]) for (const [waagrecht, x, c] of [['mitte', frei / 2, 0], ...(frei > 120 ? [['links', 10, .2], ['rechts', frei - 10, .2]] : [])]) {
    kosten[senkrecht + ' ' + waagrecht] = a + c + wichtig.reduce((n, r) => n + r.zaehlt * Math.max(0, Math.min(x + w, r.x2) - Math.max(x, r.x1)) * Math.max(0, Math.min(y + h, r.y2) - Math.max(y, r.y1)) / ((r.x2 - r.x1) * (r.y2 - r.y1)), 0);
  }
  const best = Object.keys(kosten).reduce((m, k) => kosten[k] < kosten[m] ? k : m);
  if (!(kosten[platz] < kosten[best] + .4)) platz = best;
  rede.dataset.platz = platz;
}
let wahlX = 0;
rolle.addEventListener('scroll', () => { if (Math.abs(rolle.scrollLeft - wahlX) > 12) $('#wahl').hidden = true; pfeile(); }, { passive: true });
rolle.addEventListener('wheel', e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) rolle.scrollLeft += e.deltaY; }, { passive: true });
new ResizeObserver(() => { const f = app.flurX; masse(); if (app.S.raum === 'flur' && f) rolle.scrollLeft = f * hoehe() / 600 - rolle.clientWidth / 2; pfeile(); }).observe(rolle);

const VERB = { ansehen: 'Ansehen', nehmen: 'Nehmen', benutzen: 'Benutzen', reden: 'Reden', tipp: 'Um einen Tipp bitten' };
function tippe(el) {
  const id = el.dataset.id, S = app.S;
  app.ziel = id;
  if (app.gewaehlt) { const i = app.gewaehlt; app.gewaehlt = null; return app.spiele(L.gib(S, i, id)); }
  const v = L.verben(id);
  if (v.length === 1) return app.spiele(L.tu(S, id, v[0]));
  const w = $('#wahl'), b = $('#buehne').getBoundingClientRect(), r = el.querySelector('.feld').getBoundingClientRect();
  w.innerHTML = `<b>${el.getAttribute('aria-label')}</b>` + v.map(x => `<button data-verb="${x}" data-ziel="${id}">${VERB[x]}</button>`).join('');
  w.hidden = false; wahlX = rolle.scrollLeft;
  w.style.left = Math.max(6, Math.min(b.width - w.offsetWidth - 6, r.left + r.width / 2 - b.left - w.offsetWidth / 2)) + 'px';
  w.style.top = Math.max(6, Math.min(b.height - w.offsetHeight - 6, r.top + r.height / 2 - b.top - w.offsetHeight / 2)) + 'px';
  w.querySelector('button').focus({ preventScroll: true });
}

// Kleine Dinge dürfen knapp verfehlt werden: Jedes Feld reagiert auf mindestens 44 × 44 Pixel, solange dort nichts anderes liegt
function daneben(e) {
  if (!e.target.closest?.('#szene')) return null;
  let nah = null, best = Infinity;
  for (const d of rolle.querySelectorAll('.ding')) {
    const r = d.querySelector('.feld').getBoundingClientRect(), x = Math.max(r.left - e.clientX, e.clientX - r.right, 0), y = Math.max(r.top - e.clientY, e.clientY - r.bottom, 0);
    if (x <= Math.max(0, 44 - r.width) / 2 && y <= Math.max(0, 44 - r.height) / 2 && x + y < best) { nah = d; best = x + y; }
  }
  return nah;
}

const AKT = {
  zu: () => { const a = app.ansicht; schliesse(); if (a?.[0] === 'titel') titel(); zeichne(); },
  lies: () => { const k = blatt.querySelector('[data-a=lies]'), aus = () => { k.textContent = 'Vorlesen'; }; if (k.textContent === 'Stopp') { still(); return aus(); } if (sprich('', blattText(blatt), aus)) k.textContent = 'Stopp'; },
  zeigen: () => { schliesse(); rolle.classList.add('zeigen'); setTimeout(() => rolle.classList.remove('zeigen'), 1800); },
  karte: () => app.S.f.kork ? app.zeige('karte') : app.spiele([{ sag: ['jetzt', 'Ich habe noch keinen Plan vom Haus. Vielleicht hat der Herr auf dem Boden einen.'] }]),
  buch: () => { ton('papier'); app.zeige('notizbuch'); }, menue: () => app.zeige('menue'),
  links: () => rolle.scrollBy({ left: -rolle.clientWidth * .7, behavior: 'smooth' }), rechts: () => rolle.scrollBy({ left: rolle.clientWidth * .7, behavior: 'smooth' }),
  vollbild: () => { (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen({ navigationUI: 'hide' })).catch(() => {}); },
  // Was eben links war, ist nach dem Umdrehen rechts
  umdrehen: () => { const von = RAEUME[buehne(app.S)].breite, x = app.flurX ?? von / 2; L.umdrehen(app.S); app.flurX = (1 - x / von) * RAEUME[buehne(app.S)].breite; ton('klick'); app.speichern(); zeichne(true); $('#szene').classList.add('dreh'); },
  ablegen: () => { app.gewaehlt = null; zeichne(); },
  besehen: () => { const i = app.gewaehlt; app.gewaehlt = null; const z = L.kontext(app.S); SELBST[i] ? SELBST[i](app.S, z) : z.ich(DINGE[i][1]); app.spiele(z.out); },
};
document.addEventListener('click', e => {
  const t = e.target.closest('[data-a],[data-item],[data-verb],.ding,#rede') || daneben(e);
  if (!t) { $('#wahl').hidden = true; return; }
  if (t.id === 'rede') return app.weiter();
  if (t.dataset.a) return AKT[t.dataset.a]?.();
  if (!$('#rede').hidden) return app.weiter();
  if (t.dataset.item) { const i = t.dataset.item, g = app.gewaehlt;
    if (g && g !== i) { app.gewaehlt = null; return app.spiele(L.kombiniere(app.S, g, i)); }
    app.gewaehlt = g === i ? null : i; ton('klick'); return zeichne(); }
  if (t.dataset.verb) { $('#wahl').hidden = true; return app.spiele(L.tu(app.S, t.dataset.ziel, t.dataset.verb)); }
  tippe(t);
});
document.addEventListener('keydown', e => {
  const d = e.target.closest?.('.ding');
  if (d && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); $('#rede').hidden ? tippe(d) : app.weiter(); }
  if (e.key === 'Escape' && !blatt.open) { $('#wahl').hidden = true; if (app.gewaehlt) { app.gewaehlt = null; zeichne(); } }
});
blatt.addEventListener('cancel', e => { if (blatt.dataset.fest) e.preventDefault(); else { still(); app.ansicht = null; setTimeout(zeichne); } });
document.addEventListener('visibilitychange', () => { if (document.hidden && !$('#spiel').hidden) app.speichern(); });

// Vollbild gibt es nur, wo der Browser es erlaubt (nicht auf dem iPhone)
const vollknopf = () => { const an = !!document.fullscreenElement, k = $('.voll'); k.hidden = !document.fullscreenEnabled; k.setAttribute('aria-label', an ? 'Vollbild beenden' : 'Vollbild'); k.classList.toggle('drin', an); const t = $('#titelvoll'); if (t) { t.hidden = !document.fullscreenEnabled; t.textContent = an ? 'Vollbild beenden' : 'Vollbild'; } };
document.addEventListener('fullscreenchange', vollknopf);

function titel() {
  const alt = L.lade(lies(KEY));
  blatt.innerHTML = `<div id="titel">${haus()}<div class="kopfzeile"><h1>Kommissarin Jetzt <span>und das Haus Immerda</span></h1><p>Ein Haus, ein Verbrechen. In jedem Zimmer eine andere Zeit.</p></div><div class="tafel"><p>${schalter(opt.modus)}</p><p class="leise" id="modustext"></p><div class="reihe mitte">${alt ? '<button id="weiter">Weiterspielen</button>' : ''}<button id="neu" class="rot">${alt ? 'Von vorn beginnen' : 'Fall übernehmen'}</button><button id="titelvoll" data-a="vollbild" hidden>Vollbild</button></div></div></div>`;
  blatt.dataset.fest = '1'; app.ansicht = null;
  if (!blatt.open) blatt.showModal();
  const text = () => { $('#modustext').textContent = modusText(opt.modus); };
  if (alt) opt.modus = alt.modus;
  const setze = () => { text(); blatt.querySelectorAll('[data-modus]').forEach(b => b.setAttribute('aria-pressed', b.dataset.modus === opt.modus)); };
  blatt.querySelectorAll('[data-modus]').forEach(b => b.onclick = () => { opt.modus = b.dataset.modus; schreib(OPT, JSON.stringify(opt)); setze(); });
  setze(); vollknopf();
  $('#neu').onclick = () => app.start(false);
  if (alt) $('#weiter').onclick = () => { app.S = alt; app.S.modus = opt.modus; app.start(true); };
}
if (new URLSearchParams(location.search).has('debug')) window.__app = app;
titel();


