// Spielt den ganzen Fall über die echte Oberfläche. Aufruf aus appdev:
//   node immerda/tests/durchlauf.cjs [desktop|hoch|quer] [Bilderordner]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const wurzel = path.resolve(__dirname, '../..');
const typ = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.webp': 'image/webp', '.png': 'image/png', '.mp4': 'video/mp4' };
const csp = JSON.parse(fs.readFileSync(path.join(wurzel, 'immerda/vercel.json'))).headers.find(h => h.source === '/(.*)').headers.find(h => h.key === 'Content-Security-Policy').value;
const server = http.createServer((q, a) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/immerda') p = '/immerda/index.html'; if (p.endsWith('/')) p += 'index.html'; const f = path.join(wurzel, p); if (!f.startsWith(wurzel) || !fs.existsSync(f)) { a.writeHead(404); return a.end(); } a.writeHead(200, { 'Content-Type': typ[path.extname(f)] || 'text/plain', 'Content-Security-Policy': csp }); a.end(fs.readFileSync(f)); });
const art = process.argv[2] || 'desktop', ordner = process.argv[3];
const FENSTER = { desktop: { viewport: { width: 1280, height: 720 } }, hoch: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, quer: { viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } };

(async () => {
  await new Promise(r => server.listen(0, r));
  const b = await chromium.launch(), c = await b.newContext(FENSTER[art]), p = await c.newPage(), fehler = [];
  p.setDefaultTimeout(5000);
  p.on('pageerror', e => fehler.push(e.message)); p.on('console', m => m.type() === 'error' && fehler.push(m.text()));
  const S = () => p.evaluate(() => JSON.parse(JSON.stringify(window.__app.S)));
  const foto = async n => ordner && p.screenshot({ path: path.join(ordner, `${art}-${n}.png`) });
  const lesen = async () => { while (await p.locator('#rede').isVisible()) await p.click('#rede'); };
  const zu = async () => { if (await p.locator('#blatt[open] [data-a=zu]').count()) await p.click('#blatt [data-a=zu]'); };
  // Ding antippen; bei den Türen führt der erste sichtbare Punkt zum Ziel
  const ding = async id => { const e = p.locator(`.ding[data-id="${id}"]`); if (!await e.count() && (await S()).raum === 'flur') { await p.click('.umdrehen'); await p.evaluate(() => Promise.all(document.querySelector('#szene').getAnimations().map(x => x.finished))); } await e.evaluate(n => { const r = n.querySelector('.feld').getBoundingClientRect(), s = document.querySelector('#rolle'); s.scrollLeft += r.left + r.width / 2 - s.clientWidth / 2; }); await p.waitForTimeout(60);
    const pt = await e.evaluate(n => { const r = n.querySelector('.feld').getBoundingClientRect(); for (const [x, y] of [[.5, .5], [.5, .25], [.3, .7], [.7, .3], [.15, .15], [.85, .85], [.5, .8]]) { const X = r.left + r.width * x, Y = r.top + r.height * y; if (document.elementFromPoint(X, Y)?.closest('.ding') === n) return [X, Y]; } return null; });
    assert(pt, id + ' ist verdeckt'); await p.mouse.click(...pt); };
  const tu = async (id, verb) => { await ding(id); if (verb) await p.click(`#wahl [data-verb=${verb}]`); await lesen(); };
  const gib = async (item, id) => { const hoch = () => p.evaluate(() => document.querySelector('#szene').getBoundingClientRect().height), vorher = await hoch(); await p.click(`[data-item=${item}]`); assert.equal(await hoch(), vorher, 'Das Spielbild ändert beim Wählen seine Größe'); await ding(id); await lesen(); };
  const geh = async r => { await p.click('[data-a=karte]'); await p.locator(`button[data-k=${r}], .raum[data-k=${r}]`).first().click(); assert.equal((await S()).raum, r); };
  const frage = async (wer, ...t) => { await tu(wer, 'reden'); for (const x of t) { await p.click(`[data-t=${x}]`); await lesen(); } await zu(); };
  const raeder = async code => { for (let i = 0; i < code.length; i++) for (let n = 0; n < +code[i]; n++) await p.click(`[data-r="${i}"][data-d="1"]`); await p.click('#pruef'); await lesen(); };

  await p.goto(`http://localhost:${server.address().port}/immerda?debug`); await foto('01-titel');
  await p.click('#neu'); if (await p.locator('#intro-film[open]').count()) await p.click('#intro-film button'); assert.match(await p.textContent('#rede'), /Standuhr|Immerda/); await lesen();
  // Die Sprechblase lässt Kork frei
  await ding('kork'); assert(await p.evaluate(() => { const r = document.querySelector('#rede').getBoundingClientRect(), k = document.querySelector('[data-id=kork] .feld').getBoundingClientRect(); return r.height > 0 && (r.bottom <= k.top + 1 || r.top >= k.bottom - 1); }), 'Sprechblase verdeckt Kork'); await lesen(); await foto('02-flur');
  await tu('standuhr'); await tu('pfuetze', 'ansehen'); await tu('t_kueche');
  await tu('muehle', 'nehmen'); await tu('pudding', 'nehmen'); await tu('herd', 'nehmen'); await tu('glas', 'nehmen'); await tu('kuehl', 'nehmen'); await tu('hochzeit', 'nehmen'); await frage('gerda', 'g2', 'g3'); await p.click('[data-a=buch]'); await p.click('[data-k=tafel]'); assert.doesNotMatch(await p.textContent('#blatt'), /Eis|Türen|Lola|Ilvy/); await p.selectOption('#verdacht', 'gerda'); assert.equal((await S()).verlauf[0].stand, 0); await foto('03-tafel'); await zu(); await foto('03-kueche');
  await geh('herren'); await gib('kurbel', 'spieluhr'); await p.click('#kurbeln'); await p.waitForTimeout(4600); assert.equal((await p.textContent('#noten')).trim(), '3 1 4 4 2'); await foto('04-spieluhr'); await zu();
  await tu('bauplan'); await foto('05-bauplan'); await zu(); await tu('kamin'); await tu('eisschrank', 'nehmen'); await tu('post', 'nehmen'); await tu('visite', 'nehmen'); await frage('leopold', 'l4');
  await geh('flur'); await tu('t_musik'); for (const n of [3, 1, 4, 4, 2]) await p.locator('.zug').nth(n - 1).click(); await lesen();
  await geh('wohn'); await gib('kartoffel', 'halter'); await tu('muesli', 'nehmen'); await tu('pass', 'nehmen'); for (let i = 1; i <= 7; i++) await tu('katze' + i); await frage('uwe', 'u6'); assert.equal(await p.evaluate(() => innerWidth), FENSTER[art].viewport.width); await foto('06-wohn');
  await geh('flur'); await tu('t_kind'); await p.click('#sch'); for (let i = 0; i < 7; i++) await p.click('[data-d="1"]'); await foto('07-scheibe'); await p.click('#heim'); await p.fill('#wort', 'Mammut'); await p.click('form .rot'); await lesen();
  await tu('tapete'); await foto('08-tapete'); await p.click('[data-n="1"]'); await p.click('[data-n="3"]'); await lesen(); await gib('klinke', 'tapete');
  await tu('t_musik'); await tu('triangel', 'nehmen'); await tu('fackel', 'nehmen'); await tu('grammophon', 'nehmen'); await tu('autogramm', 'nehmen'); await tu('koffer'); await foto('09-koffer'); await raeder('159'); await foto('10-musik');
  await geh('flur'); await tu('t_kind'); await tu('lexikon'); await zu(); await tu('klassenfoto', 'nehmen'); await tu('flieger', 'nehmen'); await foto('11-kind');
  await geh('flur'); await tu('tapete'); await foto('12-draussen'); await tu('findling'); await tu('eiswand', 'nehmen'); await gib('muesli', 'mammut'); await tu('ball', 'nehmen'); await gib('fackel', 'loch');
  await geh('kind'); await gib('ball', 'nils'); await foto('13-sofortbild'); await p.click('[data-h="11"]'); await p.click('[data-h="1"]'); await lesen();
  await geh('kueche'); await gib('handschuh', 'haken');
  await geh('flur'); await tu('ahnen'); await foto('14-ahnen'); let i = 0; for (const x of ['leopold', 'lola', 'horst', 'uwe', 'nils']) { await p.click(`[data-p=${x}]`); await p.click(`.rahmen [data-i="${i++}"]`); } await p.click('#pruef'); await lesen();
  await gib('glas', 'pfuetze'); await tu('t_labor'); await foto('15-labor'); for (const x of ['probe', 'eis_k', 'eis_h', 'eis_d']) { await gib(x, 'geraet'); if (x !== 'eis_d') await zu(); } await foto('16-probe'); await p.click('[data-i=eis_h]'); await p.click('[data-i=eis_d]'); await lesen();
  await geh('flur'); await p.click('[data-item=skizze_o]'); await p.click('[data-item=skizze_u]'); await lesen(); await p.locator('#schieb').evaluate(e => { e.value = 0; e.oninput(); }); await foto('17-skizze'); await zu();
  await tu('t_kammer'); await raeder('2814'); await tu('t_kammer'); await tu('schluesselbrett', 'nehmen'); await tu('glocke', 'nehmen'); await foto('18-kammer');
  await gib('flieger', 'tagebuch'); await foto('19-buch'); const code = await p.evaluate(async () => (await import('/immerda/js/logik.js')).BUCHCODE); for (const [s, n] of code) await p.click(`.wort[data-s="${s}"][data-n="${n}"]`); await lesen();
  await p.click('[data-item=glocke]'); await p.click('[data-item=stab]'); await lesen(); await geh('flur'); await p.click('[data-item=glocke_ok]'); await p.click('[data-a=besehen]'); await foto('20-laeuten'); await zu();
  await geh('herren'); await tu('leopold', 'reden'); await p.click('[data-t=l5]'); await p.click('[data-i=telefon]'); await p.click('[data-i=filter]'); await lesen(); await geh('kueche'); await gib('ideenbrief', 'zettel');
  await geh('wohn'); await gib('brief', 'uwe'); await gib('platte', 'plattenspieler'); await p.click('[data-u="33"]'); await p.click('[data-u="78"]'); await lesen();
  await geh('flur'); for (const x of ['zeiger', 'pendel', 'schluessel']) await gib(x, 'standuhr'); assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Seite ist breiter als der Bildschirm'); await foto('21-flur');
  await p.click('[data-a=karte]'); await foto('22-karte'); await zu();
  await p.click('[data-a=buch]'); await p.click('[data-k=notizen]'); await p.fill('#nt', 'Kartoffeln <b>nie</b> gar!'); await p.click('form .rot'); assert.match(await p.textContent('.notiz p'), /<b>nie/); await foto('23-notiz'); await p.click('[data-k=gehoert]'); await p.locator('[data-w="1"]').first().click(); await p.locator('.notiz [data-w="-1"][aria-pressed=false]').first().click(); assert.match(await p.textContent('#blatt'), /Wichtig \(1\)[\s\S]*Unwichtig \(1\)/); await foto('23-gehoert'); await p.click('[data-k=tafel]'); await p.click('[data-z=gerda0]'); await foto('24-tafel'); await zu();
  await p.reload(); await p.click('#weiter'); assert.equal((await S()).notizen.length, 1); assert.equal(await p.locator('#intro-film[open]').count(), 0);
  assert.deepEqual((await S()).verlauf, [{ person: 'gerda', stand: 0 }]);
  assert.equal((await S()).f.finaleHinweis, true);
  await foto('25-weiter'); await tu('standuhr'); await p.click('#film'); await p.locator('#finale-film[open]').waitFor();
  // Der Film muss wirklich geladen und gestartet sein (nicht nur der Dialog).
  await p.waitForFunction(() => { const v = document.querySelector('#finale-film video'); return v.duration >= 132 || !document.querySelector('[data-film-start]').hidden; }, null, { timeout: 95000 });
  if (await p.locator('[data-film-start]').isVisible()) await p.click('[data-film-start]');
  await p.waitForFunction(() => { const v = document.querySelector('#finale-film video'); return !v.paused && v.currentTime > 0 && v.duration >= 132; }, null, { timeout: 20000 });
  await p.click('[data-film-skip]'); assert.equal(await p.textContent('#blatt h2'), 'Montag'); assert.match(await p.textContent('#blatt'), /vor dem ersten gelösten Rätsel/); await foto('26-ende');
  await p.click('#fort'); assert.equal(await p.locator('#weiter').count(), 0);
  await p.click('[data-modus=schwer]'); await p.click('#neu'); if (await p.locator('#intro-film[open]').count()) await p.click('#intro-film button'); await lesen(); await tu('t_wohn'); await p.click('[data-a=buch]'); await p.click('[data-k=tafel]'); await p.selectOption('#verdacht', 'uwe');
  await p.click('[data-k=akte]'); assert.match(await p.textContent('#blatt'), /0 von 14/); await foto('27-schwer');
  await p.reload(); await p.click('#weiter'); assert.equal((await S()).verlauf[0].person, 'uwe');
  assert.deepEqual(fehler, []); console.log(art + ': kompletter Durchlauf bestanden');
  await b.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });


