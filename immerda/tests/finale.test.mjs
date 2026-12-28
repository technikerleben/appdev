import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { finaleFilm, ladeFinale } from '../js/finale.js';
import { ANSICHT } from '../js/ansichten.js';
import { neu, vormerken } from '../js/logik.js';

const tick = () => new Promise(resolve => setImmediate(resolve));
const ausDatei = async url => new Response(await readFile(url));

test('alle Teile ergeben bytegenau das 60-FPS-MP4 mit Auflösung', async () => {
  const prozente = [];
  const film = await ladeFinale(new AbortController().signal, p => prozente.push(p), ausDatei);
  assert.equal(film.type, 'video/mp4');
  assert.equal(film.size, 39201350);
  assert.equal(createHash('sha256').update(Buffer.from(await film.arrayBuffer())).digest('hex'),
    'a3fbae3ca0d2169b5057fff3cf74801a1beb31d80090bca7c4260aa5c26a13f8');
  assert.equal(prozente.at(-1), 100);
  assert.equal(prozente.length, 14);
  assert.deepEqual(prozente, [...prozente].sort((a, b) => a - b));
});

test('ungültige Dateilänge und abgebrochene Übertragung werden erkannt', async () => {
  await assert.rejects(() => ladeFinale(new AbortController().signal, () => {}, async () => new Response('kaputt')), /unvollständig/);
  const c = new AbortController(); c.abort();
  let requests = 0;
  await assert.rejects(() => ladeFinale(c.signal, () => {}, async () => { requests++; }));
  assert.equal(requests, 0);
});

function spieler({ muted = false, laden, block = false } = {}) {
  const calls = [], skip = {}, start = { focus() { calls.push('focus'); } }, status = {};
  let tries = 0;
  const film = {
    pause() { calls.push('pause'); },
    removeAttribute(n) { delete this[n]; },
    load() { calls.push('load'); },
    play() {
      tries++;
      if (block && tries === 1) return Promise.reject(new DOMException('Autoplay', 'NotAllowedError'));
      this.onplaying?.(); return Promise.resolve();
    }
  };
  const dialog = { open: false, querySelector(s) { return {video:film,'[data-film-skip]':skip,'[data-film-start]':start,'.film-status':status}[s]; },
    showModal() { this.open = true; }, close() { this.open = false; } };
  finaleFilm(dialog, !muted, () => calls.push('fertig'), () => calls.push('ersatz'),
    laden || (async (_, p) => { p(100); return new Blob(['film'], { type:'video/mp4' }); }));
  return { calls, skip, start, status, film, dialog };
}

test('Finale öffnet sich, Ton-Einstellung wird respektiert und normales Ende räumt auf', async () => {
  const x = spieler({ muted: true });
  assert.equal(x.dialog.open, true); assert.equal(x.film.muted, true);
  await tick();
  assert.match(x.film.src, /^blob:/); assert.equal(x.status.hidden, true);
  const late = x.film.onerror; x.film.onended(); late();
  assert.deepEqual(x.calls, ['pause', 'load', 'fertig']);
  assert.equal(x.dialog.open, false); assert.equal(x.film.src, undefined);
});

test('Überspringen während des Ladens bricht alle Downloads ab, Escape ebenso', async () => {
  for (const escape of [false, true]) {
    let signal, finish;
    const x = spieler({ laden: s => { signal = s; return new Promise(r => { finish = r; }); } });
    await tick(); assert.equal(signal.aborted, false);
    if (escape) { let prevented = false; x.dialog.oncancel({preventDefault(){ prevented=true; }}); assert.equal(prevented,true); }
    else x.skip.onclick();
    assert.equal(signal.aborted, true);
    finish(new Blob(['late'])); await tick();
    assert.equal(x.film.src, undefined); assert.equal(x.dialog.open, false);
    assert.deepEqual(x.calls, ['pause','load','fertig']);
  }
});

test('Autoplay gesperrt: Startknopf startet nach Nutzerklick', async () => {
  const x = spieler({ block:true }); await tick();
  assert.equal(x.start.hidden,false); assert.equal(x.dialog.open,true);
  await x.start.onclick();
  assert.equal(x.start.hidden,true); assert.equal(x.status.hidden,true);
  x.film.onended(); assert.equal(x.calls.at(-1),'fertig');
});

test('Lade- und Dekodierfehler zeigen den ursprünglichen Schlusstext', async () => {
  let x = spieler({ laden: async () => { throw new Error('404'); } }); await tick();
  assert.equal(x.calls.at(-1),'ersatz'); assert.equal(x.dialog.open,false);
  x = spieler(); await tick(); x.film.onerror();
  assert.equal(x.calls.at(-1),'ersatz');
});

test('Fallbilanz nach Film und bei Ladefehler, auch ohne richtigen Verdacht', () => {
  const S = neu(), app = { S, kopf: () => '' };
  S.getroffen.push('uwe', 'gerda');
  Object.assign(S.f, { auf_musik: true, auf_kind: true, auf_draussen: true, auf_kammer: true, auf_labor: true });
  vormerken(S, 'uwe');
  vormerken(S, 'gerda');
  Object.assign(S.f, { gelaeutet: true, wasser: true, handschuh: true, koffer: true, lola_alibi: true,
    ilvy_alibi: true, schrift: true, flieger: true, uhr: true });
  for (const film of [true, false]) {
    const ende = ANSICHT.ende(app, film);
    assert.equal(ende.titel, 'Montag');
    assert.match(ende.html, /14 von 14/);
    assert.match(ende.html, /Nach 5 gelösten Rätseln/);
    assert.match(ende.html, /9 Rätsel offen/);
    assert.equal(ende.html.match(/class="seit"/g).length, 9);
    assert.match(ende.html, /Neuer Anfang/);
    assert.equal(ende.html.includes('Schlussgeschichte lesen'), film);
    assert.match(ende.html, /Hast du die Milch/);
    assert.match(ende.html, /Was geschehen ist/);
    assert.match(ende.html, /Speiseaufzug.*Goldmark.*1893.*1958/);
    assert.match(ende.html, /Haarspange.*Armband/);
    assert.match(ende.html, /Eisblock.*Topfhandschuh.*Mammuthaar/);
  }
  vormerken(S, 'uwe');
  assert.match(ANSICHT.ende(app, true).html, /letzter Verdacht fiel auf Uwe/);
  vormerken(S, '');
  assert.match(ANSICHT.ende(app, true).html, /kein Verdacht eingetragen/);
});

test('Verdachtstafel speichert neutral und zeigt nur bekannte Personen', () => {
  const S = neu();
  S.getroffen.push('gerda', 'uwe');
  const app = { S, reiter: 'tafel', speichern() { this.stand = JSON.stringify(S); }, erneut() {} };
  const auswahl = { value: 'gerda', focus() {} };
  const dialog = { querySelectorAll: () => [], querySelector: id => id === '#verdacht' ? auswahl : null };
  ANSICHT.notizbuch(app).an(dialog);
  for (const person of ['gerda','uwe','']) {
    auswahl.value = person;
    auswahl.onchange();
    assert.equal(JSON.parse(app.stand).verlauf.at(-1).person, person);
    const { html } = ANSICHT.notizbuch(app);
    assert.doesNotMatch(html, /Ilvy|Gerda war|Falsch!|Neuer Anfang|Täterin/);
    if (person) assert.ok(html.includes('value="' + person + '" selected'));
  }
});

test('Fallakte und Kuckuck zeigen nur entdeckte, offene Rätsel und beachten den Moduswechsel', () => {
  const S = neu(), app = { S, reiter: 'akte' };
  const akte = () => ANSICHT.notizbuch(app).html;
  const tipps = () => ANSICHT.tipps(app).html;
  assert.doesNotMatch(akte(), /Lolas Platte/);
  S.f.platte = true;
  assert.match(akte(), /Lolas Platte/);
  S.tipps.platte = 3;
  assert.match(tipps(), /78 wählen/);
  S.modus = 'schwer';
  assert.doesNotMatch(akte(), /Lolas Platte|Alibis und Motiv/);
  assert.match(tipps(), /Hier fehlt eine Nadel/);
  assert.doesNotMatch(tipps(), /78 wählen|Größerer Tipp|Uwe hat einen Plattenspieler/);
  S.f.lola_alibi = true;
  S.modus = 'leicht';
  assert.doesNotMatch(akte() + tipps(), /Lolas Platte/);
  assert.match(akte(), /1 von 14/);
});

test('Türhinweise erklären die Herkunft, Gerdas Honorar erst nach dem Schriftvergleich', async () => {
  const { GESPRAECH, LAEUTEN } = await import('../js/texte.js');
  const S = neu();
  const aussage = (person, id) => GESPRAECH[person].themen.find(t => t.id === id);
  const wortlaut = (person, id) => aussage(person, id).zeilen.map(([,text]) => text).join(' ');
  assert.deepEqual(Object.keys(LAEUTEN).filter(p => LAEUTEN[p][0]), ['gerda', 'lola', 'ilvy']);
  assert.match(wortlaut('lola', 'm3'), /Spange.*1989.*Tür/);
  assert.match(wortlaut('ilvy', 'i4'), /Band.*1989.*Kork.*Tür/);
  assert.equal(!!aussage('gerda', 'g9').wenn(S), false);
  S.f.schrift = true;
  assert.ok(aussage('gerda', 'g9').wenn(S));
  assert.match(wortlaut('gerda', 'g9'), /Speiseaufzug/);
  assert.doesNotMatch(ANSICHT.abschluss({ S }).html, /Gerda|Goldmark|Eisblock/);
});
