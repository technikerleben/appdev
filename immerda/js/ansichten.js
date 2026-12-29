// Nahaufnahmen, Karte, Notizbuch, Verdacht und Fallbilanz.
import * as L from './logik.js';
import { GESPRAECH, LEXIKON, IDEEN, TIPPS, LAEUTEN, AUFLOESUNG, SCHLUSS, NAMEN, DINGE } from './texte.js';
import { ziffern, zug, kopfTeil } from './kunst.js';
import { BILDER } from './bilder.js';
import { vorlesbar } from './stimme.js';

// Die Titelschrift zeigt ß wie ein B
export const gross = t => t.replace(/ß/g, 'ss');
const je = (w, s, f) => w.querySelectorAll(s).forEach((b, i) => b.addEventListener('click', () => f(b, i)));
export const schalter = m => `<span class="schalter" role="group" aria-label="Schwierigkeit"><button data-modus="leicht" aria-pressed="${m === 'leicht'}">Leicht</button><button data-modus="schwer" aria-pressed="${m === 'schwer'}">Schwer</button></span>`;

// Eine Eingabe prüfen: Treffer schließt das Blatt, ein Fehler wird im Blatt gemeldet.
function pruefe(app, w, name, wert, danach) {
  const { ok, out } = L.RAETSEL[name](app.S, wert);
  if (ok) { app.schliesse(); app.spiele(out, danach); return true; }
  app.ton('falsch'); out.forEach(e => e.ton && app.ton(e.ton)); app.speichern();
  const t = out.find(e => e.sag)?.sag; w.querySelector('.meldung').textContent = t ? (t[0] === 'jetzt' ? '' : NAMEN[t[0]] + ': ') + t[1] : 'Falsch.';
  if (t) app.sprich(t[0], t[1]);
  return false;
}
const MELDUNG = '<p class="meldung" role="status"></p>';
const schloss = (n, knopf) => `<div class="reihe mitte">${[...Array(n)].map((_, i) => `<div class="rad"><button data-r="${i}" data-d="1" aria-label="Rad ${i + 1} hoch">▲</button><output>0</output><button data-r="${i}" data-d="9" aria-label="Rad ${i + 1} runter">▼</button></div>`).join('')}</div><p class="reihe mitte"><button id="pruef" class="rot">${knopf}</button></p>${MELDUNG}`;
const raeder = (app, w, name) => { const v = [...w.querySelectorAll('output')]; je(w, '[data-r]', b => { const o = v[b.dataset.r]; o.textContent = (+o.textContent + +b.dataset.d) % 10; app.ton('klick'); }); w.querySelector('#pruef').onclick = () => pruefe(app, w, name, v.map(o => o.textContent).join('')); };

const welle = (s, farbe) => { let d = 'M0 30'; for (let i = 0; i <= 200; i += 4) d += `L${i} ${(30 + Math.sin(i / s[0]) * s[1] + Math.sin(i / s[2]) * s[3]).toFixed(1)}`; return `<svg viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" fill="none" stroke="${farbe}" stroke-width="3"/></svg>`; };
const MUSTER = { probe: [5, 10, 13, 13], eis_k: [9, 14, 4, 5], eis_h: [5, 10, 31, 13], eis_d: [5, 10, 13, 13] };

const stern = (hoch) => `<svg viewBox="0 0 100 300" aria-hidden="true">${[40, 120, 200, 280].map((y, i) => `<g transform="translate(50 ${y}) rotate(${hoch ? 0 : 180})"><path d="M0 26V-14M0 6Q-26 4 -24 -18Q-4 -16 0 6Q26 4 24 -18Q4 -16 0 6" fill="${i % 2 ? '#c8582a' : '#6a4a86'}" stroke="#1d1626" stroke-width="3"/><circle cy="-20" r="7" fill="#fff1cf" stroke="#1d1626" stroke-width="3"/></g>`).join('')}</svg>`;

// Was die Kommissarin gehört hat. Ob es wichtig ist, entscheidet, wer spielt.
function gehoertes(app) {
  const alle = app.S.gehoert.map((g, n) => ({ ...g, n })).reverse(), leer = '<p class="leise">Diese Liste ist gerade leer.</p>';
  if (!alle.length) return '<p class="leise">Was die Leute sagen, landet hier von selbst, Wort für Wort. Ob es wichtig ist, entscheiden Sie.</p>';
  const satz = g => `<div class="notiz"><small>${g.wer ? NAMEN[g.wer] : 'Beobachtet'} · ${L.ORTE[g.ort]}</small><p>${app.esc(g.text)}</p><div class="reihe">${[[1, 'Wichtig'], [-1, 'Unwichtig']].map(([w, t]) => `<button data-n="${g.n}" data-w="${w}" aria-pressed="${g.w === w}">${t}</button>`).join('')}</div></div>`;
  const listen = [[0, 'Neu'], [1, 'Wichtig'], [-1, 'Unwichtig']].map(([w, t]) => [w, t, alle.filter(g => (g.w || 0) === w)]), hier = app.sorte || 0;
  return `<div class="reihe sorten">${listen.map(([w, t, l]) => `<button data-s="${w}" aria-pressed="${w === hier}">${t} (${l.length})</button>`).join('')}</div>${listen.find(l => l[0] === hier)[2].map(satz).join('') || leer}`;
}

export const modusText = modus => modus === 'schwer'
  ? 'Ein Tipp pro Rätsel. Die Fallakte zeigt nur den Zähler.'
  : 'Drei Tipps pro Rätsel, offene Spuren und Hilfe beim Suchen.';

function fortschrittsBalken(n, seit) {
  return `<div class="stand"><b>${n} von ${L.ANZAHL} Rätseln gelöst</b>
    <div class="marken" aria-hidden="true">${Array.from({ length: L.ANZAHL }, (_, i) => `<i class="${i >= seit ? 'seit' : i < n ? 'fertig' : ''}"></i>`).join('')}</div></div>`;
}

function fallakte(S) {
  const n = L.fortschritt(S);
  let html = fortschrittsBalken(n);
  if (n === L.ANZAHL) return html + '<p><b>Alle Rätsel gelöst!</b> Gehen Sie zur Standuhr im Flur und tippen Sie sie an, um den Fall abzuschließen.</p>';
  html += '<p>Lösen Sie alle Rätsel im Haus. Auf der Verdachtstafel können Sie freiwillig Ihren Hauptverdacht festhalten.</p>';
  if (S.modus === 'schwer') return html;
  return html + L.GRUPPEN.map(([titel, ids]) => {
    const offen = ids.filter(id => !L.geloest(S, id));
    const bekannt = TIPPS.filter(t => offen.includes(t.id) && t.entdeckt(S));
    const unbekannt = offen.length - bekannt.length;
    return `<div class="spur ${offen.length ? '' : 'erledigt'}">
      <div><b>${titel}</b><b>${ids.length - offen.length} / ${ids.length}</b></div>
      ${bekannt.map(t => `<p>${t.titel}</p>`).join('')}
      ${unbekannt ? `<small>Noch ${unbekannt} ${unbekannt === 1 ? 'Spur' : 'Spuren'} zu entdecken</small>` : ''}
    </div>`;
  }).join('');
}

function hauptverdacht(S) {
  if (!S.getroffen.length) return '<p>Lernen Sie erst die Bewohner kennen.</p>';
  const v = S.verlauf.at(-1);
  return `<div class="hauptverdacht">
    <label for="verdacht"><b>Mein Hauptverdacht</b></label>
    <select id="verdacht"><option value="">Kein Verdacht</option>${S.getroffen.map(p =>
      `<option value="${p}" ${v?.person === p ? 'selected' : ''}>${NAMEN[p]}</option>`).join('')}</select>
    ${v?.person ? `<p><b>Festgelegt bei ${v.stand} von ${L.ANZAHL} gelösten Rätseln</b></p>` : ''}
    <small>Freiwillig und jederzeit änderbar. Am Ende zählt, seit wann Ihr letzter Verdacht besteht. Ein Irrtum hat keine Folgen.</small>
  </div>`;
}

function fallbilanz(app) {
  const S = app.S, ergebnis = L.bilanz(S);
  let text, kommentar;
  if (ergebnis.art === 'richtig') {
    const n = ergebnis.stand, rest = L.ANZAHL - n;
    text = n === 0 ? 'Schon vor dem ersten gelösten Rätsel hatten Sie Gerda im Verdacht.'
      : `Nach ${n === 1 ? 'dem ersten Rätsel' : n + ' gelösten Rätseln'} haben Sie sich auf Gerda festgelegt.`;
    if (rest) text += rest === 1 ? ' Ein Rätsel war noch offen.' : ` Damals waren noch ${rest} Rätsel offen.`;
    kommentar = rest ? 'Ich wusste es natürlich schon vorher. Ich bin schließlich die ganze Zeit hier.' : 'Pünktlich auf den letzten Schlag. Das mag ich.';
  } else if (ergebnis.art === 'anders') {
    text = `Ihr letzter Verdacht fiel auf ${NAMEN[ergebnis.person]}. Die Spuren führten zu Gerda.`;
    kommentar = 'Ich lag auch einmal daneben. Da war die Uhr frisch geölt.';
  } else {
    text = 'Am Schluss war kein Verdacht eingetragen. Die Spuren führten zu Gerda.';
    kommentar = 'Erst alles prüfen, dann den Schnabel aufmachen. Sollte ich auch mal versuchen.';
  }
  const verlauf = S.verlauf.length ? `<details class="verlauf"><summary>Mein Verdachtsverlauf</summary>
    <ol>${S.verlauf.map(v => `<li><b>${NAMEN[v.person] || 'Verdacht aufgehoben'}</b> · ${v.stand} von ${L.ANZAHL} gelöst</li>`).join('')}</ol></details>` : '';
  return `<h3>Fall vollständig aufgeklärt</h3>${fortschrittsBalken(L.fortschritt(S), ergebnis.stand)}
    ${ergebnis.stand < L.ANZAHL ? '<p class="legende">Mit Gerda im Verdacht gelöst</p>' : ''}
    <h3>Ihr kriminalistischer Spürsinn</h3><p>${text}</p>${verlauf}
    <div class="kommentar"><span>${app.kopf('kuckuck')}</span><p>„${kommentar}“</p></div>`;
}

function vorlesen(an) {
  const geht = vorlesbar();
  if (geht === 'fehlt') return '<p>Dieser Browser kann nicht vorlesen.</p>';
  return `<p><button id="stimme">${an ? 'Vorlesen ausschalten' : 'Vorlesen einschalten'}</button></p><p>${geht === 'keine'
    ? 'Auf diesem Gerät ist keine deutsche Stimme installiert. Es klingt daher vielleicht falsch oder bleibt still.'
    : 'Ihr Gerät liest die Sprechblasen mit seiner eigenen Stimme vor.'}</p>`;
}

export const ANSICHT = {
  klingel: app => { const f = []; return { titel: 'Fünf Klingelzüge', html: `<p>Welche fünf Züge, in welcher Reihenfolge?</p><div class="reihe mitte" style="align-items:start">${[1, 2, 3, 4, 5].map(n => `<button class="zug" aria-label="Zug ${n}"><span style="height:${[70, 40, 100, 130, 85][n - 1]}px"></span><u>${n}</u></button>`).join('')}</div><p class="gross reihe mitte" id="folge">– – – – –</p>${MELDUNG}`,
    an: w => je(w, '.zug', (b, i) => { app.ton(i); f.push(i + 1); w.querySelector('#folge').textContent = [0, 1, 2, 3, 4].map(x => f[x] || '–').join(' '); if (f.length === 5) { if (!pruefe(app, w, 'klingel', f)) { f.length = 0; } } else w.querySelector('.meldung').textContent = ''; }) }; },
  spieluhr: app => ({ titel: 'Leopolds Spieluhr', html: `<p>Beim Kurbeln springen die Stifte nacheinander hoch.</p><div class="reihe mitte stifte">${[1, 2, 3, 4, 5].map(n => `<div class="stift">${n}</div>`).join('')}</div><p class="reihe mitte"><button id="kurbeln" class="rot">Kurbeln</button></p><p class="gross reihe mitte" id="noten" aria-live="polite"></p>`,
    an: w => { let lauf; w.querySelector('#kurbeln').onclick = e => { clearInterval(lauf); const b = e.currentTarget, s = w.querySelectorAll('.stift'), o = w.querySelector('#noten'); let i = 0; b.disabled = true; o.textContent = '';
      lauf = setInterval(() => { s.forEach(x => x.classList.remove('hoch')); if (i >= 5 || !w.contains(b)) { clearInterval(lauf); b.disabled = false; return; } const n = L.MELODIE[i++]; setTimeout(() => s[n - 1].classList.add('hoch'), 120); app.ton(n - 1, 'spieluhr'); o.textContent += n + ' '; }, 750); }; } }),
  parole: app => ({ titel: 'Nils verlangt eine Parole', html: `<p>Unter der Tür schiebt sich ein Zettel hervor:</p><p class="gross reihe mitte">${L.geheim(L.PAROLE)}</p><p class="reihe mitte">„Schlüssel: Papas Katzen.“</p><form><input type="text" id="wort" aria-label="Parole" maxlength="12" autocomplete="off" autocapitalize="characters" spellcheck="false"><p class="reihe mitte"><button class="rot">Parole sagen</button>${L.hat(app.S, 'scheibe') ? '<button type="button" id="sch">Detektivscheibe</button>' : ''}</p></form>${MELDUNG}`,
    an: w => { w.querySelector('form').onsubmit = e => { e.preventDefault(); pruefe(app, w, 'parole', w.querySelector('#wort').value); }; const s = w.querySelector('#sch'); if (s) s.onclick = () => app.zeige('scheibe', 'parole'); } }),
  scheibe: (app, von) => { app.dreh ||= 0; const A = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'], n = app.dreh;
    const ring = (b, rad, g, f) => b.map((c, i) => { const t = i / 26 * 6.2832; return `<text x="${(150 + Math.sin(t) * rad).toFixed(1)}" y="${(150 - Math.cos(t) * rad + g / 3).toFixed(1)}" font-size="${g}" text-anchor="middle" fill="${f}" font-family="Comic Neue" font-weight="700">${c}</text>`; }).join('');
    return { titel: 'Detektivscheibe', html: `<div class="zwei"><p>Außen steht die Geheimschrift, innen der Klartext. Gedreht um <b>${n}</b>.</p><svg class="schaubild" viewBox="0 0 300 300" style="width:min(340px,100%);margin:auto" role="img" aria-label="Scheibe, um ${n} gedreht">${BILDER['icon/scheibe'] ? `<image href="${BILDER['icon/scheibe']}" width="300" height="300" preserveAspectRatio="none"/>` : '<circle cx="150" cy="150" r="146" fill="#f2c94c" stroke="#1d1626" stroke-width="5"/><circle cx="150" cy="150" r="110" fill="#fff" stroke="#1d1626" stroke-width="4"/>'}${ring(A, 126, 21, BILDER['icon/scheibe'] ? '#fff' : '#a9211c')}${ring(A.map((_, i) => A[(i - n + 26) % 26]), 94, 19, '#1d1626')}<text x="150" y="172" font-size="62" text-anchor="middle" font-family="Bangers">${n}</text></svg><div class="reihe mitte"><button data-d="-1">◀ zurück</button><button data-d="1">vor ▶</button>${von ? '<button id="heim">Zur Parole</button>' : ''}</div></div>`,
      an: w => { je(w, '[data-d]', b => { app.dreh = (n + +b.dataset.d + 26) % 26; app.ton('klick'); app.erneut(); }); const h = w.querySelector('#heim'); if (h) h.onclick = () => app.zeige('parole'); } }; },
  bauplan: () => ({ titel: 'Bauplan, Anno 1893', html: `<div class="zwei"><svg class="schaubild" viewBox="0 0 660 270" role="img" aria-label="Bauplan des Flurs: Küche, Herrenzimmer, Gartentür, große Uhr, Wohnzimmer"><rect width="660" height="270" fill="#3f6fae"/><g fill="none" stroke="#fff" stroke-width="4"><path d="M20 20 645 26 636 250 16 244ZM20 150H640M150 20V150M330 22V150M480 24V150"/><path d="M60 150a40 40 0 0 1 40-36M215 150a40 40 0 0 1 40-36M540 150a40 40 0 0 1 40-36"/><path stroke="#f7c93e" d="M380 150a40 40 0 0 1 40-36"/></g><g fill="#fff" font-family="Bangers" font-size="22" text-anchor="middle"><text x="84" y="70">Küche</text><text x="240" y="70">Herrenzimmer</text><text x="405" y="70" fill="#f7c93e">Gartentür</text><text x="562" y="70">Wohnzimmer</text><text x="320" y="210" font-size="30">Flur</text></g></svg><p>Zwischen Herrenzimmer und Wohnzimmer ist eine <b>Gartentür</b> eingezeichnet. Im Flur habe ich dort nur Tapete gesehen.</p></div>` }),
  tapete: app => ({ titel: 'Tapete abklopfen', html: `<p>Fünf Bahnen. Hinter einer muss die Gartentür liegen. Tapezierer machen Fehler.</p><div class="bahnen">${[1, 2, 3, 4, 5].map(n => `<button data-n="${n}" aria-label="Bahn ${n}${n === L.TAPETENBAHN ? ', Blumen hängen kopfüber' : ', Blumen stehen aufrecht'}">${stern(n !== L.TAPETENBAHN)}</button>`).join('')}</div>${MELDUNG}`, an: w => je(w, '[data-n]', b => pruefe(app, w, 'tapete', +b.dataset.n)) }),
  ahnen: app => { const S = app.S; let hand = app.hand; const leute = L.AHNEN.filter(p => S.fotos.includes(p)).sort(); const N = { leopold: 'Leopold', lola: 'Lola', horst: 'Horst und Gerda', uwe: 'Uwe', nils: 'Nils' };
    const gesicht = p => app.kopf(p === 'horst' ? 'gerda' : p);
    return { titel: 'Die sechs Rahmen', html: `<div class="zwei ahnen"><p>Vom Ältesten zum Jüngsten? Erst ein Foto antippen, dann einen Rahmen. Im sechsten Rahmen steht: „Noch nicht geboren“.</p><div class="rahmen schaubild">${S.rahmen.map((p, i) => `<button data-i="${i}" aria-label="Rahmen ${i + 1}${p ? ': ' + N[p] : ', leer'}"><span class="bildrahmen">${p ? gesicht(p) : i + 1}</span>${p ? N[p] : ''}</button>`).join('')}<button disabled><span class="bildrahmen">?</span></button></div><div><h3 style="margin-top:14px">Gesammelte Fotos</h3><div class="reihe fotos">${leute.map(p => `<button data-p="${p}" class="${hand === p ? 'an' : ''}">${gesicht(p)}${N[p]}</button>`).join('')}</div><p class="leise">${leute.length < 5 ? 'Es bleiben Rahmen leer. In anderen Zimmern gibt es noch Porträts.' : 'Die Rückseiten und Bildunterschriften stehen im Notizbuch unter „Gehört“.'}</p>${MELDUNG}<p class="reihe mitte"><button id="pruef" class="rot" ${S.rahmen.includes(null) ? 'disabled' : ''}>Geraderücken</button></p></div></div>`,
      an: w => { je(w, '[data-p]', b => { app.hand = b.dataset.p; app.erneut(); }); je(w, '[data-i]', b => { const i = +b.dataset.i; if (app.hand) { S.rahmen = S.rahmen.map(x => x === app.hand ? null : x); S.rahmen[i] = app.hand; app.hand = null; } else S.rahmen[i] = null; app.ton('klick'); app.speichern(); app.erneut(); }); w.querySelector('#pruef').onclick = () => pruefe(app, w, 'ahnen', S.rahmen); } }; },
  kammer: app => ({ titel: 'Korks Kammer', html: `<p>Vier Zahlenräder. Darunter eingeritzt: „Steht in Stein.“</p>${schloss(4, 'Öffnen')}`, an: w => raeder(app, w, 'kammer') }),
  koffer: app => ({ titel: 'Koffer „Montag“', html: `<p>Drei Rädchen. Über den ersten beiden steht „Tag“, über dem dritten „Monat“.</p>${schloss(3, 'Öffnen')}`, an: w => raeder(app, w, 'koffer') }),
  skizze: app => { const o = L.hat(app.S, 'skizze_o'), u = L.hat(app.S, 'skizze_u'); return { titel: 'Skizzen', html: `<div class="zwei"><svg class="schaubild" viewBox="-10 -34 124 120" style="width:min(420px,100%);margin:auto;background:#fff;border:3px solid"><g id="sk1">${o ? ziffern('oben') : ''}</g><g id="sk2">${u ? ziffern('unten') : ''}</g></svg>${o && u ? '<p><label>Untere Skizze verschieben <input type="range" id="schieb" min="0" max="34" value="34" style="width:100%"></label></p>' : `<p>Nur ${o ? 'obere' : 'untere'} Hälften. Allein ergibt das keinen Sinn.</p>`}</div>`,
    an: w => { const s = w.querySelector('#schieb'); if (!s) return; const f = () => w.querySelector('#sk2').setAttribute('transform', `translate(${s.value / 3} ${s.value})`); s.oninput = f; f(); } }; },
  lexikon: () => ({ titel: 'Lexikon der Erfindungen', html: `<table>${LEXIKON.map(([a, b]) => `<tr><th>${a}</th><td style="text-align:left">${b}</td></tr>`).join('')}</table>` }),
  ideen: app => ({ titel: 'Eine Erfindung für Leopold', html: `<p>Leopold lebt im Jahr 1893. Was kennt er noch nicht?</p><div class="liste">${IDEEN.map(([i, t]) => `<button data-i="${i}">${t}</button>`).join('')}</div>${MELDUNG}`, an: w => je(w, '[data-i]', b => pruefe(app, w, 'idee', b.dataset.i)) }),
  probe: app => { const p = app.S.f.laborprobe || [], da = p.includes('probe'); return { titel: 'Wasservergleicher', html: `<p>${da ? 'Welches Muster gleicht dem Wasser aus dem Flur?' : 'Es fehlt noch Wasser aus der Pfütze im Flur.'}</p>${da ? `<div class="probe">Pfütze im Flur${welle(MUSTER.probe, '#f7c93e')}</div><hr>` : ''}${['eis_k', 'eis_h', 'eis_d'].filter(i => p.includes(i)).map(i => `<button class="probe" data-i="${i}" ${da ? '' : 'disabled'}>${DINGE[i][0]}${welle(MUSTER[i], '#5ff0d8')}</button>`).join('') || '<p>Zum Vergleichen fehlt noch Eis.</p>'}<p class="leise">Passt nichts? Vielleicht gibt es im Haus noch anderes Eis.</p>${MELDUNG}`, an: w => je(w, '[data-i]', b => pruefe(app, w, 'probe', b.dataset.i)) }; },
  tagebuch: app => ({ titel: 'Korks Tagebuch', html: L.TAGEBUCH.map((t, i) => `<div class="seite"><b>Seite ${i + 1}</b><br>${t}</div>`).join('') + '<p>Die letzte Seite ist herausgerissen.</p>' + (L.hat(app.S, 'flieger') && !app.S.f.flieger ? '<p class="reihe mitte"><button id="los" class="rot">Papierflieger danebenlegen</button></p>' : ''), an: w => { const b = w.querySelector('#los'); if (b) b.onclick = () => app.zeige('buch'); } }),
  fliegertext: () => ({ titel: 'Papierflieger', html: `<p>Eine herausgerissene Seite. Nur Zahlenpaare:</p><p class="gross" style="line-height:1.5">${L.BUCHCODE.map(([a, b]) => `${a}/${b}`).join(' &nbsp; ')}</p><p>Seite und Wort? Dazu müsste es ein Buch geben.</p>` }),
  buch: app => { let i = 0; return { titel: 'Buchchiffre', html: `<p>Erste Zahl: Seite. Zweite Zahl: Wort. Tippen Sie die Wörter der Reihe nach an.</p><div class="kleb"><p class="gross reihe" id="code" style="font-size:1.4rem"></p><p id="klar" aria-live="polite" style="min-height:1.5em;font-weight:700"></p>${MELDUNG}</div>${L.TAGEBUCH.map((t, s) => `<div class="seite"><b>Seite ${s + 1}</b><br>${t.split(' ').map((x, n) => `<button class="wort" data-s="${s + 1}" data-n="${n + 1}">${x}</button>`).join(' ')}</div>`).join('')}`,
    an: w => { const mal = () => { w.querySelector('#code').innerHTML = L.BUCHCODE.map(([a, b], n) => `<span style="${n === i ? 'background:#f7c93e;padding:0 6px' : n < i ? 'opacity:.35' : ''}">${a}/${b}</span>`).join(' '); }; mal(); const klar = [];
      je(w, '.wort', b => { const [s, n] = L.BUCHCODE[i]; if (+b.dataset.s === s && +b.dataset.n === n) { b.classList.add('da'); klar.push(b.textContent.replace(/[.,?!]/g, '')); w.querySelector('#klar').textContent = klar.join(' '); w.querySelector('.meldung').textContent = ''; app.ton('klick'); i++; if (i === L.BUCHCODE.length) return pruefe(app, w, 'buch'); mal(); } else { app.ton('falsch'); w.querySelector('.meldung').textContent = `Gesucht ist Seite ${s}, Wort ${n}.`; } }); } }; },
  platte: app => ({ titel: 'Uwes Plattenspieler', html: `<p>Lolas Platte liegt auf. Welche Geschwindigkeit?</p><div class="reihe mitte">${[33, 45, 78].map(u => `<button data-u="${u}" class="gross">${u}</button>`).join('')}</div>${MELDUNG}`, an: w => je(w, '[data-u]', b => pruefe(app, w, 'platte', +b.dataset.u)) }),
  spiegel: app => ({ titel: 'Nils’ Sofortbild', html: `<div class="zwei"><svg class="schaubild" viewBox="0 0 420 300" style="width:min(460px,100%);margin:auto" role="img" aria-label="Nils und Ilvy beim Rechnen. Im Spiegel hinter ihnen eine spiegelverkehrte Uhr, der kurze Zeiger zeigt im Bild nach links oben auf die elfte Position."><path d="${zug([[6, 8], [414, 4], [410, 294], [10, 296]])}" fill="#fff" stroke="#1d1626" stroke-width="5"/><rect x="26" y="26" width="366" height="220" fill="#7ec0e8" stroke="#1d1626" stroke-width="4"/><path d="M222 38 372 32 376 176 226 180Z" fill="#d9ecf2" stroke="#8c5a2e" stroke-width="10"/><g transform="translate(300 106) scale(-1 1)"><circle r="54" fill="#fff" stroke="#1d1626" stroke-width="5"/>${[...Array(12)].map((_, i) => `<text x="${(Math.sin((i + 1) / 12 * 6.2832) * 42).toFixed(1)}" y="${(-Math.cos((i + 1) / 12 * 6.2832) * 42 + 5).toFixed(1)}" font-size="14" text-anchor="middle" font-weight="700" font-family="Comic Neue">${i + 1}</text>`).join('')}<path d="M0 0V-32" stroke="#1d1626" stroke-width="4"/><path d="M0 0 12 -21" stroke="#d3322b" stroke-width="7"/></g><svg x="40" y="86" width="110" height="140" viewBox="-70 -95 140 180">${kopfTeil('nils')}</svg><svg x="126" y="66" width="120" height="156" viewBox="-70 -95 140 180">${kopfTeil('ilvy')}</svg><text x="210" y="280" font-family="Bangers" font-size="24" text-anchor="middle">Brüche mit Tante Ilvy</text></svg><div><p>Im Spiegel hinter den beiden hängt eine Uhr. Wie spät war es?</p><div class="reihe mitte">${[11, 1, 7, 5].map(h => `<button data-h="${h}">${h} Uhr</button>`).join('')}</div>${MELDUNG}</div></div>`, an: w => je(w, '[data-h]', b => pruefe(app, w, 'spiegel', +b.dataset.h)) }),
  laeuten: app => { const S = app.S; return { titel: 'Korks Dienstglocke', html: `<p>Die Türen stehen einen Spalt offen. Die Kommissarin läutet und sieht genau hin.</p><div class="paare">${S.getroffen.map(p => `<div class="reihe" style="flex-wrap:nowrap"><span style="width:64px;flex:none">${app.kopf(p)}</span><p><b>${NAMEN[p]}</b><br>${LAEUTEN[p][1]}</p></div>`).join('')}</div><p class="leise">Wer eine Tür sieht, schaut hin. Wer nur eine Wand sieht, schaut woandershin.${Object.keys(LAEUTEN).some(p => !S.getroffen.includes(p)) ? ' In Zimmer, die ich nicht kenne, kann ich nicht schauen.' : ''}</p>`,
    an: () => { const z = L.kontext(S); S.getroffen.forEach(p => z.sag('', `Beim Läuten: ${NAMEN[p]}. ${LAEUTEN[p][1]}`, true)); app.speichern(); } }; },

  gespraech: (app, p) => { const S = app.S, G = GESPRAECH[p]; const th = G.themen.filter(t => !t.wenn || t.wenn(S)); const neu = !S.gefragt.includes('gruss_' + p);
    return { titel: NAMEN[p], sagt: neu && [p, G.gruss[1]], html: `<div class="reihe" style="flex-wrap:nowrap;align-items:start"><span style="width:96px;flex:none">${app.kopf(p)}</span><p>${neu ? `„${G.gruss[1]}“` : 'Noch eine Frage?'}</p></div><div class="liste">${th.map(t => `<button data-t="${t.id}">${S.gefragt.includes(t.id) ? '✓ ' : ''}${t.frage}</button>`).join('')}</div>`,
      an: w => { if (neu) { S.gefragt.push('gruss_' + p); app.speichern(); } je(w, '[data-t]', b => { const t = th.find(x => x.id === b.dataset.t); if (!S.gefragt.includes(t.id)) S.gefragt.push(t.id); if (t.id === 'l5') return app.zeige('ideen'); app.schliesse(); const z = L.kontext(S), merke = L.gemerkt(t.zeilen); t.zeilen.forEach(q => z.sag(q[0], q[1].replace(/^\*/, ''), merke.includes(q))); app.spiele(z.out, () => app.zeige('gespraech', p)); }); } }; },
  tipps: app => { const S = app.S, limit = L.tippLimit(S), th = TIPPS.filter(t => t.entdeckt(S) && !L.geloest(S, t.id)); return { titel: 'Der Kuckuck gibt nach', html: `<p>„Na schön. Über den Täter sage ich nichts. Aber bei Kleinkram helfe ich.“</p>${th.map(t => { const n = Math.min(limit, S.tipps[t.id] || 0); return `<div class="notiz"><b>${t.titel}</b>${t.t.slice(0, n).map(x => `<p>${x}</p>`).join('')}${n < limit ? `<button data-t="${t.id}">${['Kleiner Tipp', 'Größerer Tipp', 'Lösung verraten'][n]}</button>` : ''}</div>`; }).join('') || '<p>„Gerade hängen Sie nirgends fest. Sehen Sie sich um und fassen Sie Dinge an.“</p>'}`, an: w => je(w, '[data-t]', b => { S.tipps[b.dataset.t] = (S.tipps[b.dataset.t] || 0) + 1; app.speichern(); app.erneut(); }) }; },

  karte: app => { const S = app.S, jahr = k => k === 'kueche' ? '1958' : L.JAHR[k];
    // Eckpunkte und Namensschild (x, y) je Raum, in den Pixeln von bilder/karte.webp; dazu die Tür zum Flur und die Spitze der Nadel
    const P = {
      flur: { e: [[45, 530], [1475, 525], [1455, 680], [42, 685]], n: [748, 599], nadel: [1150, 650] },
      kueche: { e: [[50, 140], [330, 140], [322, 512], [48, 512]], n: [187, 363], tuer: [213, 500], nadel: [187, 502] },
      herren: { e: [[336, 125], [610, 118], [600, 510], [330, 512]], n: [474, 357], tuer: [449, 500], nadel: [474, 502] },
      draussen: { e: [[622, 60], [780, 10], [952, 10], [915, 508], [604, 510]], n: [765, 345], tuer: [746, 500], nadel: [765, 498] },
      wohn: { e: [[960, 125], [1200, 125], [1195, 508], [915, 510]], n: [1057, 354], tuer: [1060, 500], nadel: [1057, 502] },
      musik: { e: [[1205, 125], [1508, 112], [1490, 508], [1200, 510]], n: [1354, 361], tuer: [1340, 500], nadel: [1354, 502] },
      kind: { e: [[46, 690], [388, 690], [382, 975], [35, 978]], n: [237, 804], tuer: [240, 688], nadel: [290, 952] },
      labor: { e: [[398, 700], [1080, 698], [1075, 970], [390, 968]], n: [664, 825], tuer: [756, 692], nadel: [664, 962] },
      kammer: { e: [[1096, 690], [1355, 695], [1360, 970], [1088, 978]], n: [1213, 808], tuer: [1213, 692], nadel: [1170, 948] },
    };
    const teil = (k, x, y, b, h, extra = '') => `<image href="${BILDER['karte/' + k]}" x="${x}" y="${y}" width="${b}" height="${h}" preserveAspectRatio="none" ${extra}/>`;
    const neu = [];
    // Unbekannt: der Raum liegt unter Wolken. Umriss: Die Tür ist gefunden, die Wolke trägt ein Fragezeichen.
    const wolken = (k, p, st) => { const xs = p.e.map(q => q[0]), ys = p.e.map(q => q[1]), x = Math.min(...xs), y = Math.min(...ys), b = Math.max(...xs) - x, h = Math.max(...ys) - y;
      const m = b > h * 1.6 ? [['wolke3', -.08, -.12, .62, 1.24], ['wolke3', .46, -.12, .62, 1.24]] : [['wolke2', -.16, -.08, .72, 1.12], ['wolke2', .44, -.06, .72, 1.12]];
      return `<path d="M${p.e.map(q => q.join(' ')).join('L')}Z" fill="#c9b4d2" stroke="#c9b4d2" stroke-width="26" stroke-linejoin="round"/>${m.map(([w, u, v, c, d]) => teil(w, x + u * b, y + v * h, c * b, d * h)).join('')}${teil('wolke3', x + b * .06, y + h * .12, b * .88, h * .76)}${st ? '' : p.tuer ? teil('wolke4', p.tuer[0] - 75, p.tuer[1] - 62, 150, 126) : ''}`; };
    const g = Object.entries(P).map(([k, p]) => { const st = S.orte[k], da = st === 'bekannt', geht = da || ['kueche', 'herren', 'wohn'].includes(k), [x, y] = p.n;
      if (da && k !== 'flur' && !S.f['plan_' + k]) neu.push(k);
      const frisch = neu.includes(k), flaeche = `<path class="flaeche" d="M${p.e.map(q => q.join(' ')).join('L')}Z" fill="transparent"/>`;
      const schild = da ? `<text class="name" x="${x}" y="${y + 2}" font-size="${k === 'flur' ? 44 : 37}" text-anchor="middle" fill="#1d1626">${k === 'kammer' ? 'Kammer' : gross(L.ORTE[k])}</text><text class="jahr" x="${x}" y="${y + 28}" font-size="24" text-anchor="middle" fill="#5a3350">${jahr(k)}</text>` : '';
      const mitte = [p.e.reduce((s, q) => s + q[0], 0) / p.e.length, p.e.reduce((s, q) => s + q[1], 0) / p.e.length];
      const decke = !da || frisch ? `<g class="wolken${frisch ? ' auf' : ''}">${wolken(k, p, st)}${st && !da ? `<text x="${mitte[0]}" y="${mitte[1] + 44}" font-size="130" text-anchor="middle" fill="#4b2f6b">?</text>` : ''}</g>` : '';
      return st ? `<g class="raum" ${geht ? `data-k="${k}" role="button" tabindex="0"` : 'role="img"'} aria-label="${da ? L.ORTE[k] : 'Unbekannter Raum'}">${schild}${decke}${flaeche}</g>` : decke; });
    // Im Flur steht die Nadel dort, wo man gerade ist: oben vor der Nordwand, unten vor der Südwand, nie auf dem Schild
    const hier = S.raum === 'flur' ? app.flurOrt() : P[S.raum].nadel;
    return { titel: 'Korks Hausplan', html: `<div class="zwei"><svg class="karte schaubild" viewBox="0 0 1536 1010">${teil('plan', 0, 0, 1536, 1024)}${teil('kompass', 1375, 745, 135, 160)}${g.join('')}<g class="nadel">${teil('nadel', hier[0] - 33, hier[1] - 98, 66, 98)}</g></svg><div><p>Tippen Sie auf einen Raum, um hinzugehen. Die rote Nadel zeigt, wo Sie sind.</p><div class="reihe orte">${Object.keys(P).filter(k => S.orte[k] === 'bekannt' && k !== S.raum).map(k => `<button data-k="${k}">${L.ORTE[k]}<small>${jahr(k)}</small></button>`).join('')}</div></div></div>`,
      an: w => { if (neu.length) { neu.forEach(k => S.f['plan_' + k] = true); app.speichern(); }
        je(w, '[data-k]', b => app.reise(b.dataset.k)); w.querySelectorAll('[data-k]').forEach(b => b.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); app.reise(b.dataset.k); } }); } }; },

  notizbuch: app => { const S = app.S, r = app.reiter ||= 'notizen'; const ziele = [['', 'Allgemein'], ...Object.entries(L.ORTE).filter(([k]) => S.orte[k] === 'bekannt').map(([k, n]) => ['o_' + k, n]), ...S.getroffen.map(p => ['p_' + p, NAMEN[p]])]; const zn = z => ziele.find(x => x[0] === z)?.[1] || 'Allgemein';
    const e = app.bearbeite && S.notizen.find(n => n.id === app.bearbeite);
    const inhalt = r === 'notizen' ? `<form><textarea id="nt" rows="3" maxlength="2000" aria-label="Notiz" placeholder="Wer lügt? Was passt nicht?">${e ? app.esc(e.text) : ''}</textarea><div class="reihe" style="margin-top:6px"><select id="nz" aria-label="Notiz gehört zu" style="flex:1;width:auto">${ziele.map(([k, n]) => `<option value="${k}" ${(e?.ziel ?? '') === k ? 'selected' : ''}>${n}</option>`).join('')}</select><button class="rot">${e ? 'Ändern' : 'Notieren'}</button></div></form>${[...S.notizen].reverse().map(n => `<div class="notiz"><small>${zn(n.ziel)}</small><p>${app.esc(n.text)}</p><button data-e="${n.id}">Bearbeiten</button> <button data-l="${n.id}">Löschen</button></div>`).join('') || '<p class="leise">Noch keine Notizen.</p>'}`
      : r === 'gehoert' ? gehoertes(app)
      : r === 'akte' ? fallakte(S)
      : S.getroffen.filter(p => p !== 'nils').length ? `<p>Tippen Sie zum Ankreuzen. Ob es stimmt, müssen Sie selbst wissen.${L.fragen(S).length < 3 ? ' Neue Fragen kommen dazu, sobald Sie etwas Wichtiges herausfinden.' : ''}</p><table><tr><th></th>${L.fragen(S).map(i => `<th>${L.FRAGEN[i]}</th>`).join('')}</tr>${S.getroffen.filter(p => p !== 'nils').map(p => `<tr><th>${NAMEN[p]}</th>${L.fragen(S).map(i => { const v = S.tafel[p + i] || 0; return `<td><button data-z="${p + i}" aria-label="${NAMEN[p]}, ${L.FRAGEN[i]}: ${['offen', 'ja', 'nein', 'unklar'][v]}">${['·', '✓', '✗', '?'][v]}</button></td>`; }).join('')}</tr>`).join('')}</table>` : '';
    return { titel: 'Notizbuch', html: `<div class="reihe reiter" role="tablist">${[['notizen', 'Eigene Notizen'], ['gehoert', 'Gehört'], ['tafel', 'Verdachtstafel'], ['akte', `Fallakte ${L.fortschritt(S)}/${L.ANZAHL}`]].map(([k, n]) => `<button role="tab" data-k="${k}" aria-selected="${r === k}">${n}</button>`).join('')}</div>${r === 'tafel' ? hauptverdacht(S) : ''}${inhalt}`,
      an: w => { je(w, '[role=tab]', b => { app.reiter = b.dataset.k; app.bearbeite = null; app.zeige('notizbuch'); }); const f = w.querySelector('form'); if (f) f.onsubmit = ev => { ev.preventDefault(); const t = w.querySelector('#nt').value.trim(), z = w.querySelector('#nz').value; if (!t) return; if (e) Object.assign(e, { text: t, ziel: z }); else S.notizen.push({ id: Date.now().toString(36), text: t, ziel: z }); app.bearbeite = null; app.speichern(); app.erneut(); };
        const auswahl = w.querySelector('#verdacht');
        if (auswahl) auswahl.onchange = () => {
          if (L.vormerken(S, auswahl.value)) {
            app.speichern(); app.erneut();
            w.querySelector('#verdacht').focus({ preventScroll: true });
          }
        };
        je(w, '[data-w]', b => { const g = S.gehoert[b.dataset.n], v = +b.dataset.w; g.w = g.w === v ? 0 : v; app.speichern(); app.erneut(); }); je(w, '[data-s]', b => { app.sorte = +b.dataset.s; app.erneut(); });
        je(w, '[data-e]', b => { app.bearbeite = b.dataset.e; app.zeige('notizbuch'); w.querySelector('#nt').focus(); }); je(w, '[data-l]', b => { S.notizen = S.notizen.filter(n => n.id !== b.dataset.l); app.bearbeite = null; app.speichern(); app.erneut(); }); je(w, '[data-z]', b => { S.tafel[b.dataset.z] = ((S.tafel[b.dataset.z] || 0) + 1) % 4; app.speichern(); app.erneut(); }); } }; },

  abschluss: app => ({
    titel: 'Die dreizehnte Stunde',
    html: `<p>Alle ${L.ANZAHL} Rätsel sind gelöst. Im Flur hält selbst der Kuckuck den Schnabel.</p>
      <p>Sie können Ihren Verdacht noch im Notizbuch ändern oder den Fall gleich abschließen.</p>
      <div class="reihe mitte"><button id="pruefen">Verdacht ansehen</button><button id="film" class="rot">Fall abschließen</button></div>`,
    an: w => {
      w.querySelector('#pruefen').onclick = () => { app.reiter = 'tafel'; app.zeige('notizbuch'); };
      w.querySelector('#film').onclick = () => app.ende();
    },
  }),

  ende: (app, film) => {
    const aufloesung = AUFLOESUNG.map(([frage, antwort]) => `<p><b>${frage}</b><br>${antwort}</p>`).join('');
    const geschichte = SCHLUSS.map(t => `<p>${t}</p>`).join('');
    return { titel: 'Montag', fest: true,
      html: (film ? '' : '<h3>Was geschehen ist</h3>' + aufloesung + '<h3>Montag</h3>' + geschichte) + fallbilanz(app)
        + (film ? `<details class="schlussgeschichte"><summary>Was geschehen ist</summary>${aufloesung}</details>` : '')
        + (film ? `<details class="schlussgeschichte"><summary>Schlussgeschichte lesen</summary>${geschichte}</details>` : '')
        + '<p class="reihe mitte"><button id="fort" class="rot">Neuer Anfang</button></p>',
      an: w => { w.querySelector('#fort').onclick = () => { app.neu(); app.schliesse(); app.titel(); }; },
    };
  },

  menue: app => ({ titel: 'Menü', html: `<h3>Schwierigkeit</h3><p>${schalter(app.S.modus)}</p><p>${modusText(app.S.modus)}</p><h3>Ton</h3><p><button id="ton">${app.opt.ton ? 'Ton ausschalten' : 'Ton einschalten'}</button></p><h3>Vorlesen</h3>${vorlesen(app.opt.stimme)}${app.S.modus === 'leicht' ? '<h3>Hilfe</h3><p><button data-a="zeigen">Anklickbares kurz zeigen</button></p>' : ''}<h3>Fall</h3><p id="neustart"><button id="vorn">Von vorn beginnen</button></p><p class="leise">Gespeichert wird automatisch in diesem Browser. Tipps gibt der Kuckuck im Flur.</p><p class="leise quelle">Geräusche: elevenlabs.io</p>`,
    an: w => { je(w, '[data-modus]', b => { app.optionen({ modus: b.dataset.modus }); app.erneut(); }); w.querySelector('#ton').onclick = () => { app.optionen({ ton: !app.opt.ton }); app.erneut(); }; const v = w.querySelector('#stimme'); if (v) v.onclick = () => { app.optionen({ stimme: !app.opt.stimme }); app.erneut(); app.sprich('jetzt', 'Ab jetzt lese ich vor.'); }; w.querySelector('#vorn').onclick = () => { w.querySelector('#neustart').innerHTML = 'Alles löschen, auch die Notizen? <button id="wirklich" class="rot">Ja, von vorn</button>'; w.querySelector('#wirklich').onclick = () => app.start(false); }; } }),
};

