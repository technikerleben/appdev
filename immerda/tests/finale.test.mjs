import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { finaleFilm, ladeFinale } from '../js/finale.js';
import { ANSICHT } from '../js/ansichten.js';
import { neu, lade, beschuldige } from '../js/logik.js';

const tick = () => new Promise(resolve => setImmediate(resolve));
const ausDatei = async url => new Response(await readFile(url));

test('alle Teile ergeben bytegenau das originale 60-FPS-MP4', async () => {
  const prozente = [];
  const film = await ladeFinale(new AbortController().signal, p => prozente.push(p), ausDatei);
  assert.equal(film.type, 'video/mp4');
  assert.equal(film.size, 29924796);
  assert.equal(createHash('sha256').update(Buffer.from(await film.arrayBuffer())).digest('hex'),
    '3e782abc82cb899e7dfecf8adef3f079503279d6b6c6da6e524cc10a4eec2c43');
  assert.equal(prozente.at(-1), 100);
  assert.equal(prozente.length, 10);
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

test('Nur der Filmabschluss bietet die optionale Schlussgeschichte an', () => {
  const app = { S: neu(), vergiss() {} };
  const film = ANSICHT.endeFilm(app);
  assert.equal(film.titel, 'Montag');
  assert.match(film.html, /<details[^>]*><summary>Schlussgeschichte lesen<\/summary>/);
  assert.match(film.html, /Neuer Anfang/);
  for (const art of ['geloest','glueck','daneben','nils','verloren','bestes']) {
    assert.doesNotMatch(ANSICHT.ende(app,art).html, /<details/);
  }
});

test('Gerda zu früh erkannt: weiterspielen, neu laden und den Fall später abschließen', () => {
  for (const modus of ['leicht', 'schwer']) {
    const S = neu(modus);
    S.raum = 'kueche';
    S.getroffen.push('gerda');
    S.inv.push('glas');
    S.notizen.push({ text: 'Der Herd ist an.' });
    if (modus === 'leicht') beschuldige(S, 'uwe');
    let gespeichert, ansicht, geschlossen = false, gezeichnet = false;
    const app = {
      S, kopf: () => '', ton() {},
      speichern() { gespeichert = JSON.stringify(this.S); },
      vergiss() { gespeichert = null; },
      ende(art) { ansicht = ANSICHT.ende(this, art); },
      schliesse() { geschlossen = true; },
      zeichne() { gezeichnet = true; },
    };
    for (const [flags, hinweis] of [
      [{}, /Sammeln Sie alle drei Beweise/],
      [{ uhr: true }, /Standuhr läuft schon/],
      [{ uhr: false, gelaeutet: true, wasser: true, handschuh: true, koffer: true, flieger: true }, /Alle drei Beweise liegen vor/],
    ]) {
      Object.assign(app.S.f, flags);
      const vorher = structuredClone(app.S);
      const knopf = { '#nein': {}, '#ja': {}, '#fort': {} };
      const dialog = { querySelector: id => knopf[id] };
      ANSICHT.verdacht(app, 'gerda').an(dialog);
      knopf['#ja'].onclick();
      assert.equal(ansicht.fest, false);
      assert.match(ansicht.titel, /Gerda/);
      assert.match(ansicht.html, /Der Fall ist noch offen/);
      assert.match(ansicht.html, hinweis);
      assert.match(ansicht.html, /Beschuldigen Sie Gerda erneut/);
      assert.match(ansicht.html, /Weiterspielen/);
      assert.doesNotMatch(ansicht.html, /Neuer Anfang/);
      geschlossen = gezeichnet = false;
      ansicht.an(dialog);
      knopf['#fort'].onclick();
      assert.ok(geschlossen && gezeichnet);
      assert.deepEqual(app.S, vorher);
      app.S = lade(gespeichert);
      assert.deepEqual(app.S, vorher);
    }
    app.S.f.uhr = true;
    assert.equal(beschuldige(app.S, 'gerda').art, 'bestes');
    assert.equal(ANSICHT.endeFilm(app).fest, true);
    assert.equal(gespeichert, null);
  }
});
