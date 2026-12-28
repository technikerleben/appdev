import { schreibe as S, GESETZ, wortAbstand } from './laute.js';
import { ORTE, WEGE, ALLE, WOERTER, NEUES, WORT, ENDE, ERSTE_WELT } from './welt.js';
import { erzaehle, stand, lebt, verstehen, weg } from './geschichte.js';
import { zeichne } from './karte.js';
import { sprich, schweig } from './stimme.js';

const $ = s => document.querySelector(s);
const FARBEN = ['#a3201a','#1b4a9c','#1a6240','#6d2a86','#7a4a00','#0d6270','#8c1d5c','#3c3f46'];
const breit = matchMedia('(min-width:900px)');
let g, jahr = 0, wort = 'fluss', sicht, laeuft = false, uhr, reihe = 0, ansicht = { art:'start' };
const el = {}, linien = [];

const h = t => String(t).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const w = f => `<em class="w">${h(typeof f==='string' ? f : S(f))}</em>`;
const d = s => WORT[s].d, zit = s => `„${d(s)}“`;
const und = l => l.length<2 ? l.join('') : l.slice(0,-1).join(', ')+' und '+l.at(-1);
const lage = o => ORTE[o].lage;
const name = (o, j=jahr) => { const n = S(stand(g.doerfer[o].name, j).form); return n[0].toUpperCase()+n.slice(1); };
const hier = (o, s) => stand(g.doerfer[o].woerter[s], jahr);
const lebende = () => Object.keys(ORTE).filter(o => lebt(g,o,jahr));

// ---- Sätze zu Ereignissen ----
const grund = e => e.grund==='gleich' ? `weil ${w(e.alt||[])} auch ${und(e.mit.map(zit))} hieß` : e.grund==='kurz' ? `weil von ${w(e.alt||[])} kaum noch etwas zu hören war` : '';
function satz(e) {
  const o = `<b>${lage(e.ort)}:</b> `;
  switch (e.art) {
    case 'gruendung': return `<b>${lage(e.ort)}</b> entsteht ein neues Dorf. Die Leute kommen ${ORTE[e.von].aus} und nennen es ${w(name(e.ort,e.jahr))}.`;
    case 'laut': { let i = e.woerter.indexOf(wort); if (i<0) i = 0;
      return `${o}${GESETZ[e.gesetz].name}. ${w(e.alt[i])} → ${w(e.neu[i])} ${zit(e.woerter[i])}${e.von ? `. Die Mode kommt ${ORTE[e.von].aus}` : ''}.`; }
    case 'zusammenfall': return `${o}${und(e.woerter.map(zit))} klingen jetzt gleich: ${w(e.form)}.`;
    case 'neu': return e.grund==='erfunden' ? `${o}Für ${zit(e.wort)} gab es noch kein Wort. Man sagt ${w(e.form)}, also ${e.teile.map(t=>d(t.s)).join('-')}.`
      : `${o}${zit(e.wort)} heißt jetzt ${w(e.form)}, also ${e.teile.map(t=>d(t.s)).join('-')}, ${grund(e)}.`;
    case 'lehn': return `${o}Das Wort für ${zit(e.wort)} kommt ${ORTE[e.von].aus}: ${w(e.form)}.`;
    case 'sinn': return `${o}Wer ${w(e.form)} ${zit(e.wort)} sagt, meint inzwischen oft auch „${e.sinn}“.`;
    case 'bruch': return `<b>${lage(e.ort)}</b> versteht man die Leute ${ORTE[e.von].aus} kaum noch.`;
  }
}
const gewicht = e => e.art==='bruch'||e.art==='zusammenfall' ? 4 : e.art==='gruendung' ? 5 : e.grund==='erfunden' ? 4.5 : (e.wort===wort || (e.art==='laut' && e.woerter.includes(wort))) ? 3 : e.art==='neu' ? 2 : 1;

// ---- Karte ----
function baueKarte() {
  $('#orte').innerHTML = ''; $('#wege').innerHTML = ''; linien.length = 0;
  for (const [a,b] of WEGE) { const l = document.createElementNS('http://www.w3.org/2000/svg','line'); $('#wege').append(l); linien.push([a,b,l]); }
  for (const o in ORTE) {
    const x = document.createElement('div'); x.className = 'ort '+ORTE[o].seite;
    x.innerHTML = '<button type="button"><i></i><span><span class="form"></span><span class="name"></span></span></button>';
    x.firstChild.onclick = () => { halt(); zeige({ art:'wort', ort:o }); };
    $('#orte').append(x); el[o] = { x, form:x.querySelector('.form'), name:x.querySelector('.name'), knopf:x.firstChild };
  }
}
function passe() {
  const k = $('#karte'), W = k.clientWidth, H = k.clientHeight; if (!W||!H) return;
  const s = Math.min(W/100, H/124); sicht = { s, ox:(W-100*s)/2, oy:(H-124*s)/2+1 };
  zeichne($('#land'), W, H, sicht);
  for (const o in ORTE) { el[o].x.style.left = ORTE[o].x*s+sicht.ox+'px'; el[o].x.style.top = ORTE[o].y*s+sicht.oy+'px'; }
  for (const [a,b,l] of linien) { l.setAttribute('x1',ORTE[a].x*s+sicht.ox); l.setAttribute('y1',ORTE[a].y*s+sicht.oy); l.setAttribute('x2',ORTE[b].x*s+sicht.ox); l.setAttribute('y2',ORTE[b].y*s+sicht.oy); }
}
// Gleiche Herkunft, gleiche Farbe: Reihenfolge nach erstem Auftreten in der ganzen Geschichte
let farbe = {};
function mischeFarben() {
  const auf = []; for (const o in ORTE) for (const e of g.doerfer[o].woerter[wort]||[]) auf.push([e.jahr,e.etym]);
  farbe = {}; let n = 0; for (const [,e] of auf.sort((a,b)=>a[0]-b[0])) farbe[e] ??= FARBEN[n++ % FARBEN.length];
}
const stufe = (a,b) => { const v = verstehen(g,a,b,jahr), p = v.ok/v.n; return p>=.6 ? 'klar' : p>=.35 ? 'muehe' : 'bruch'; };

function male(sprung) {
  $('#jahrzahl').textContent = jahr; $('#wahlwort').textContent = d(wort);
  const z = $('#zeit'); z.value = jahr; z.style.setProperty('--p', jahr/ENDE*100+'%'); z.setAttribute('aria-valuetext','Jahr '+jahr);
  for (const o in ORTE) {
    const da = lebt(g,o,jahr), E = el[o]; E.x.hidden = !da; if (!da) { E.form.textContent=''; continue; }
    const e = hier(o,wort), t = e ? S(e.form) : 'kein Wort';
    if (E.form.textContent !== t) { const alt = E.form.textContent; E.form.textContent = t; if (alt && !sprung) { E.x.classList.remove('neu'); void E.x.offsetWidth; E.x.classList.add('neu'); } }
    E.form.classList.toggle('leer', !e); E.form.dataset.lang = t.length>10 ? 2 : t.length>7 ? 1 : 0; E.x.style.setProperty('--f', e ? farbe[e.etym] : '#4c6269');
    const n = name(o); if (E.name.textContent!==n) E.name.textContent = n;
    E.knopf.setAttribute('aria-label', `${lage(o)}, ${n}: ${t}`);
  }
  for (const [a,b,l] of linien) { const da = lebt(g,a,jahr)&&lebt(g,b,jahr); l.setAttribute('class', da ? stufe(a,b) : ''); l.style.display = da ? '' : 'none'; }
  melde();
}
function melde() {
  const m = $('#meldung');
  if (jahr===0) { m.innerHTML = `Ein Dorf am Fluss, ${WOERTER.length} Wörter. Lass die Zeit laufen und sieh zu, was aus ihnen wird.`; m.ziel = null; return; }
  let best = null; for (const e of g.chronik) if (e.jahr<=jahr && e.jahr>jahr-40) { const p = gewicht(e) - (jahr-e.jahr)*.06; if (!best || p>=best[0]) best = [p,e]; }
  if (!best) { const e = g.chronik.filter(e => e.jahr<=jahr).at(-1); if (!e) { m.textContent = ''; m.ziel = null; return; } best = [0,e]; }
  m.innerHTML = satz(best[1]); m.ziel = best[1];
}
$('#meldung').onclick = () => { const e = $('#meldung').ziel; if (!e) return; halt(); if (e.wort||e.art==='laut'||e.art==='zusammenfall') { setzeWort(e.art==='laut' ? (e.woerter.includes(wort)?wort:e.woerter[0]) : e.wort||e.woerter[0]); zeige({ art:'wort', ort:e.ort }); } else zeige({ art:'dorf', ort:e.ort }); };

// ---- Zeit ----
function geh(j, sprung) { jahr = Math.max(0, Math.min(ENDE, j)); male(sprung); if (breit.matches || $('#tafel').classList.contains('offen')) { if (ansicht.art!=='woerter') fuelle(true); } }
function tick() {
  if (!laeuft) return;
  geh(jahr+10);
  if (jahr>=ENDE) { halt(); merke(); return; }
  const p = Math.max(0, ...g.chronik.filter(e=>e.jahr===jahr).map(gewicht));
  uhr = setTimeout(tick, p>=4 ? 2100 : p>=3 ? 1200 : p>=1 ? 260 : 140);
}
function halt() { if (laeuft) { laeuft = false; clearTimeout(uhr); merke(); } reihe++; for (const o in el) el[o].x.classList.remove('spricht'); $('#lauf').textContent = jahr>=ENDE ? 'Von vorn' : jahr ? 'Weiterlaufen' : 'Zeit starten'; }
$('#lauf').onclick = () => { if (laeuft) return halt(); halt(); if (jahr>=ENDE) geh(0,true); schliesse(); laeuft = true; $('#lauf').textContent = 'Anhalten'; uhr = setTimeout(tick, 200); };
$('#zeit').oninput = e => { halt(); geh(+e.target.value, true); $('#lauf').textContent = jahr>=ENDE ? 'Von vorn' : jahr ? 'Weiterlaufen' : 'Zeit starten'; };
$('#zeit').onchange = () => merke();

$('#reihum').onclick = async () => {
  halt(); schliesse(); const ich = ++reihe;
  for (const o of lebende().sort((a,b)=>ORTE[a].y-ORTE[b].y)) {
    const e = hier(o,wort); if (!e) continue;
    el[o].x.classList.add('spricht'); const t = sprich(e.form, o);
    await new Promise(r => setTimeout(r, t*1000+260)); el[o].x.classList.remove('spricht');
    if (ich!==reihe) return;
  }
};

// ---- Tafel ----
function zeige(a) { ansicht = a; fuelle(); $('#tafel').classList.add('offen'); $('#tafel').scrollTop = 0; $('#tafel').focus({ preventScroll:true }); }
function schliesse() { $('#tafel').classList.remove('offen'); if (breit.matches && ansicht.art!=='start') { ansicht = { art:'start' }; fuelle(); } }
$('#zu').onclick = () => { if (breit.matches) { ansicht = { art:'start' }; fuelle(); } else schliesse(); };
addEventListener('keydown', e => { if (e.key==='Escape') schliesse(); });
$('#mehr').onclick = () => { halt(); zeige({ art:'start' }); };
$('#wahl').onclick = () => { halt(); zeige({ art:'woerter' }); };

function setzeWort(s) { wort = s; mischeFarben(); marken(); male(true); merke(); }

function fuelle(leise) {
  const t = $('#tafel'), oben = t.scrollTop;
  if (ansicht.ort && !lebt(g,ansicht.ort,jahr)) ansicht = { art:'start' };
  $('#zu').classList.toggle('auf', ansicht.art!=='start'); $('#zu').textContent = breit.matches ? 'Zurück zur Chronik' : 'Schließen';
  $('#inhalt').innerHTML = ({ start:tStart, woerter:tWoerter, wort:tWort, dorf:tDorf })[ansicht.art]();
  if (leise) t.scrollTop = oben;
}
const strich = k => `<svg viewBox="0 0 48 12"><line x1="3" x2="45" y1="6" y2="6" ${k===1?'stroke-dasharray="7 5"':k===2?'stroke-dasharray=".1 7"':''}/></svg>`;

function tStart() {
  const ev = g.chronik.filter(e => e.jahr<=jahr && gewicht(e)>=2).slice(-60).reverse();
  const alleTot = jahr<ENDE ? '' : (() => { const l = lebende(); let bestes=[9,''], fern=[-1,'']; for (const a of l) for (const b of l) if (a<b) { const v=verstehen(g,a,b,jahr).ok; if (v>fern[0]) fern=[v,a,b]; if (bestes[0]===9||v<bestes[0]) bestes=[v,a,b]; }
    return `<p>Nach ${ENDE} Jahren stehen sich ${w(name(fern[1]))} und ${w(name(fern[2]))} am nächsten: ${fern[0]} von ${WOERTER.length} Wörtern erkennt man wieder. Zwischen ${w(name(bestes[1]))} und ${w(name(bestes[2]))} sind es noch ${bestes[0]}.</p>`; })();
  return `<h2>Tapak</h2>
  <p>So heißt der Fluss, an dem alles anfängt. Leute ziehen fort, und in jeder Gegend schleifen sich die Laute anders ab. Niemand beschließt das. Jedes Lautgesetz hier hat es irgendwo wirklich gegeben, nur etwas verwickelter.</p>
  ${alleTot}
  <div class="zeichen">${strich(0)}<span>Man versteht sich gut</span>${strich(1)}<span>Man versteht sich mit Mühe</span>${strich(2)}<span>Man versteht sich kaum noch</span></div>
  <p class="leise">Wörter in gleicher Farbe haben dieselbe Herkunft, auch wenn man es ihnen nicht mehr ansieht. Tippe auf ein Dorf, um seinem Wort bis zum Anfang zu folgen. Ein ĕ klingt wie das e am Ende von „Katze“.</p>
  <h3>Chronik bis zum Jahr ${jahr}</h3>
  ${ev.length ? `<ol class="chronik">${ev.map(e=>`<li><span class="j">${e.jahr}</span><span>${satz(e)}</span></li>`).join('')}</ol>` : '<p class="leise">Noch ist nichts passiert.</p>'}
  <h3>Andere Welten</h3>
  <p>${g.seed===ERSTE_WELT ? 'Das hier ist die erste Welt.' : `Das hier ist Welt ${g.seed}.`} Mit denselben Wörtern kann die Geschichte völlig anders ausgehen.</p>
  <div class="tasten"><button class="taste" data-welt="neu">Neue Welt auslosen</button>${g.seed===ERSTE_WELT?'':'<button class="taste zart" data-welt="erste">Zur ersten Welt</button>'}</div>`;
}
function tWoerter() {
  const knopf = x => { const da = lebende().some(o => hier(o,x.s)); return `<button type="button" data-wahl="${x.s}" aria-pressed="${x.s===wort}" ${da?'':'disabled'}>${x.d}</button>`; };
  const besonders = WOERTER.filter(x=>x.erklaert);
  return `<h2>Welches Wort?</h2>
  <h3>Wörter, die uns fehlen</h3>${besonders.map(x=>`<button type="button" class="zeile" data-wahl="${x.s}"><span><b>${x.d}</b></span><small>${x.erklaert}</small></button>`).join('')}
  <h3>Der Alltag des ersten Dorfs</h3><div class="gitter">${WOERTER.filter(x=>!x.erklaert).map(knopf).join('')}</div>
  <h3>Was erst später kam</h3><p class="leise">Diese Dinge kannte im ersten Dorf niemand. Ihre Namen entstehen irgendwo und wandern dann von Ort zu Ort.</p><div class="gitter">${NEUES.map(knopf).join('')}</div>`;
}
const kopf = (o, titel, unter) => `<h2>${h(titel)}</h2><p>${unter}</p>
  <div class="reiter"><button data-sicht="wort" aria-pressed="${ansicht.art==='wort'}">Das Wort</button><button data-sicht="dorf" aria-pressed="${ansicht.art==='dorf'}">Das Dorf</button></div>`;

function tWort() {
  const o = ansicht.ort, e = hier(o,wort), D = g.doerfer[o], x = WORT[wort];
  if (!e) return kopf(o,'Noch kein Wort',`${lage(o)} (${w(name(o))}) hat noch niemand von ${zit(wort)} gehört.`);
  const sinn = D.sinn[wort], gl = Object.keys(D.woerter).filter(s => s!==wort && hier(o,s) && S(hier(o,s).form)===S(e.form));
  const kette = weg(g,o,wort,jahr);
  const li = kette.map((k,i) => {
    const kpf = (f,cls='') => `<li class="${cls}"><span class="j">${k.jahr}</span><span class="f">${f}</span>`;
    if (k.art==='ur') return `${kpf(S(k.form))}<p>So sagte man im ersten Dorf.</p></li>`;
    if (k.art==='mit') return `${kpf('Umzug','umzug')}<p>Leute ${ORTE[k.eltern].aus} gründen ${w(name(k.ort,k.jahr))} und nehmen das Wort mit.</p></li>`;
    if (k.art==='laut') return `${kpf(S(k.form))}<p>${GESETZ[k.gesetz].name}.</p><p class="echt">${GESETZ[k.gesetz].echt}</p></li>`;
    if (k.art==='neu') return `${kpf(S(k.form))}<p>${lage(k.ort)} neu gebildet aus ${k.teile.map(t=>`${w(t.form)} ${zit(t.s)}`).join(' und ')}${k.grund==='erfunden' ? '. Vorher brauchte niemand ein Wort dafür' : ', '+grund(k)}.</p></li>`;
    return `${kpf(S(k.form))}<p>${lage(k.ort)} übernommen ${ORTE[k.von].aus}${k.grund==='neu' ? ', zusammen mit der Sache' : ', '+grund(k)}.${S(k.vonForm)!==S(k.form) ? ` Dort hieß es ${w(k.vonForm)}, aber dieser Klang war hier fremd.` : ''}</p></li>`;
  }).join('');
  const andere = lebende().filter(q => q!==o && hier(q,wort)).sort((a,b)=>wortAbstand(hier(a,wort).form,e.form)-wortAbstand(hier(b,wort).form,e.form));
  return kopf(o, S(e.form), `${zit(wort)}${x.erklaert ? ', '+x.erklaert : ''}. So sagt man ${lage(o)[0].toLowerCase()+lage(o).slice(1)} im Jahr ${jahr}.`) + `
  <div class="tasten"><button class="taste" data-sprich="${o}">Anhören</button></div>
  ${sinn && sinn.jahr<=jahr ? `<p>Seit dem Jahr ${sinn.jahr} meint man damit oft auch <b>„${sinn.d}“</b>.</p>` : ''}
  ${gl.length ? `<p>Klingt hier genauso wie ${und(gl.map(zit))}.</p>` : ''}
  <h3>Der Weg dieses Worts</h3><ol class="kette">${li}</ol>
  ${andere.length ? `<h3>Dasselbe anderswo</h3>${andere.map(q=>`<button class="zeile" data-ort="${q}"><span>${lage(q)}</span><span class="w r" style="color:${farbe[hier(q,wort).etym]}">${S(hier(q,wort).form)}</span></button>`).join('')}` : ''}`;
}
function tDorf() {
  const o = ansicht.ort, D = g.doerfer[o], n0 = S(D.name[0].form);
  const teile = D.nameTeile.map(t => { const e = hier(o,t.s); return e.etym!==t.etym ? `Das alte Wort ${w(t.form)} für ${zit(t.s)} sagt hier niemand mehr. Es steckt nur noch im Ortsnamen.` : S(e.form)!==S(t.form) ? `${zit(t.s)} heißt inzwischen ${w(e.form)}.` : ''; }).filter(Boolean);
  const nb = lebende().filter(q=>q!==o).map(q=>[q,verstehen(g,o,q,jahr)]).sort((a,b)=>b[1].ok-a[1].ok);
  const ges = g.chronik.filter(e => e.ort===o && e.art==='laut' && e.jahr<=jahr).reverse();
  const gruppe = {}; for (const x of ALLE) { const e = hier(o,x.s); if (e) (gruppe[S(e.form)] ??= []).push(x.s); }
  return kopf(o, name(o), `${lage(o)}, ${D.eltern ? `gegründet im Jahr ${D.jahr} von Leuten ${ORTE[D.eltern].aus}` : 'das erste Dorf'}.`) + `
  <div class="tasten"><button class="taste" data-name="${o}">Ortsnamen anhören</button></div>
  <p>Der Name war einmal ${w(n0)}, aus ${D.nameTeile.map(t=>`${w(t.form)} ${zit(t.s)}`).join(' und ')}. ${teile.join(' ')}</p>
  ${nb.length ? `<h3>Wen man hier versteht</h3>${nb.map(([q,v])=>`<button class="zeile" data-ort="${q}"><span>${lage(q)}</span><span class="r">${v.ok} von ${v.n} Wörtern</span><span class="balken" style="--p:${v.ok/v.n*100}%"></span></button>`).join('')}` : ''}
  <h3>Alle Wörter</h3>${ALLE.filter(x=>hier(o,x.s)).map(x=>{ const f=S(hier(o,x.s).form), gl=gruppe[f].filter(s=>s!==x.s), si=D.sinn[x.s]; return `<button class="zeile" data-wort="${x.s}"><span>${x.d}</span><span class="w r">${f}</span>${gl.length?`<small>klingt wie ${und(gl.map(zit))}</small>`:''}${si&&si.jahr<=jahr?`<small>meint oft auch „${si.d}“</small>`:''}</button>`; }).join('')}
  ${ges.length ? `<h3>Was hier mit den Lauten passiert ist</h3><ol class="chronik">${ges.map(e=>`<li><span class="j">${e.jahr}</span><span>${GESETZ[e.gesetz].name}. ${w(e.alt[0])} → ${w(e.neu[0])}, dazu ${e.woerter.length-1} weitere Wörter.</span></li>`).join('')}</ol>` : ''}`;
}
$('#inhalt').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; const D = b.dataset;
  if (D.wahl) { setzeWort(D.wahl); if (breit.matches) { ansicht = { art:'start' }; fuelle(); } else schliesse(); }
  if (D.sprich) sprich(hier(D.sprich,wort).form, D.sprich);
  if (D.name) sprich(stand(g.doerfer[D.name].name,jahr).form, D.name);
  if (D.sicht) zeige({ ...ansicht, art:D.sicht });
  if (D.ort) zeige({ ...ansicht, ort:D.ort });
  if (D.wort) { setzeWort(D.wort); zeige({ ...ansicht, art:'wort' }); }
  if (D.welt) { halt(); jahr = 0; if (NEUES.some(n=>n.s===wort)) wort = 'fluss'; starte(D.welt==='neu' ? 1+Math.floor(Math.random()*99999) : ERSTE_WELT); schliesse(); fuelle(); halt(); }
};

// ---- Marken über der Zeitleiste: Wandel des gewählten Worts ----
function marken() {
  $('#marken').innerHTML = g.chronik.filter(e => gewicht(e)>=3).map(e => { const k = gewicht(e)===3; return `<rect x="${e.jahr-3}" y="${k?4:0}" width="6" height="${k?6:10}" fill="${k?'#f2b632':'#dfeaec'}"/>`; }).join('');
}
function merke() { history.replaceState(null,'',`${location.pathname}${location.search}#welt=${g.seed}&jahr=${jahr}&wort=${wort}`); }
function starte(seed) { g = erzaehle(seed); mischeFarben(); marken(); male(true); merke(); }

const q = new URLSearchParams(location.hash.slice(1));
if (WORT[q.get('wort')]) wort = q.get('wort');
jahr = Math.max(0, Math.min(ENDE, Math.round((+q.get('jahr')||0)/10)*10));
baueKarte(); starte(Math.floor(+q.get('welt')) || ERSTE_WELT); fuelle(); halt();
let rt; new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(passe, sicht ? 120 : 0); }).observe($('#karte'));
breit.onchange = () => fuelle();
addEventListener('pagehide', schweig);
