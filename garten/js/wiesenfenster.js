/* Fenster der Streuobstwiese: Ausbau in Etappen, Baumschule, Sitzplätze und Schmuck. Die Regeln stehen in wiese.js */
import * as W from './wiese.js';
import {muenzen} from './laden.js';
const naechte=n=>n===1?'eine Nacht':`${n} Nächte`;
/* Wie es einem Baum geht, als Satz. Die Figur sagt dasselbe, wenn man ihn antippt */
export function baumText(g,b){const s=W.sorte(b),p=W.phase(b),n=W.nochNaechte(b);
 return p==='bestellt'?'Kommt morgen früh aus der Baumschule.':p==='reif'?`Reif. Die Ernte bringt ${muenzen(W.ernteWert(g,b))}.`:p==='jung'?`Noch jung. Die erste Ernte gibt es in ${n===1?'einem Tag':n+' Tagen'}.`:`${p==='bluete'?'Blüht gerade.':p==='frucht'?'Die Früchte wachsen.':'Frisch geerntet.'} Reif in ${n===1?'einem Tag':n+' Tagen'}, das bringt ${muenzen(W.ernteWert(g,b))}.`}
/* spiel: {g(), frei(): Gewächshaus ganz freigelegt, bild(k), gebaut(), baum(platz), ding(k), hin(), ernten()} */
export function wiesenfenster(el,spiel){
 let reiter='bau',platz=null;
 const knopf=(daten,preis,was,laut)=>{const fehlt=preis-spiel.g().geld;return`<button ${daten} ${fehlt>0?'disabled':''} aria-label="${laut}">${fehlt>0?`${muenzen(preis)}<small>Es fehlen ${fehlt.toLocaleString('de-DE')}</small>`:`${was}<small>${muenzen(preis)}</small>`}</button>`};
 function ausbau(g){const w=g.wiese,i=w?.fertig??0,grund=W.hindernis(g,spiel.frei());
  return`${W.offen(g)?'':'<p>Links vom Haus liegt eine alte Obstwiese unter Brombeeren. Du kannst sie in vier Etappen herrichten und mit Bäumen aus der Baumschule bepflanzen.</p>'}<ol class="etappen">${W.ETAPPEN.map((e,n)=>{const da=n<i,jetzt=n===i,baut=jetzt&&!!w?.rest;
   return`<li class="${da?'da':baut?'baut':jetzt?'dran':'spaeter'}"><div><b>${n+1}. ${e.name}</b><p>${da?'Fertig.':baut?`${w.rest===W.bauzeit(n)?'Bestellt. Morgen früh fangen die Gärtner an.':e.nacht[W.bauzeit(n)-w.rest-1]} Noch ${naechte(w.rest)}.`:e.text}</p></div>${baut?`<progress max="${W.bauzeit(n)}" value="${W.bauzeit(n)-w.rest}" aria-label="Baufortschritt"></progress>`:jetzt?`<button id="wiesebau" ${grund?'disabled':''}>Beauftragen<small>${muenzen(e.preis)}, ${W.bauzeit(n)} Tage</small></button>`:da?'':`<small>${muenzen(e.preis)}</small>`}</li>`}).join('')}</ol>${grund&&!w?.rest&&i<W.ETAPPEN.length?`<p role="status"><b>${grund}</b></p>`:''}`}
 function baeume(g){const frei=W.freiePlaetze(g),reif=W.reifeBaeume(g).length,l=Object.entries(g.wiese.baeume).sort(([,a],[,b])=>W.nochNaechte(a)-W.nochNaechte(b));if(!frei.includes(platz))platz=null;
  const mehr=W.platzzahl(g)<W.PLAETZE.length?' Die nächste Etappe schafft vier weitere.':'';
  return`<p>${frei.length?`${frei.length===1?'Ein Baumplatz ist':frei.length+' Baumplätze sind'} frei.`:'Alle Baumplätze sind bepflanzt.'+mehr} Ein Baum wächst ${W.WUCHSZEIT} Tage, danach trägt er immer wieder. Gießen musst du ihn nicht.</p>${frei.length?`<div class="stuecke">${Object.entries(W.SORTEN).map(([k,s])=>`<article>${spiel.bild('baum_'+k)}<div><b>${s.art}</b><p>${s.name}. Alle ${s.takt} Tage Obst für ${muenzen(W.presse(g)?Math.round(s.ertrag*1.5):s.ertrag)}.</p></div>${knopf(`data-baum="${k}"`,s.preis,'Pflanzen',`${W.vollname(s)} für ${muenzen(s.preis)} pflanzen`)}</article>`).join('')}</div>`:''}
  <div class="bestandkopf"><h3>Deine Bäume</h3>${reif?`<button id="wieseernte">${reif===1?'Einen reifen Baum':`Alle ${reif} reifen Bäume`} ernten</button>`:''}</div><ul class="bestand">${l.map(([,b])=>`<li${W.reif(b)?' class="reif"':''}><b>${W.vollname(W.sorte(b))}:</b> ${baumText(g,b)}</li>`).join('')}</ul>`}
 const dinge=g=>['sitz',''].map(q=>`<h3>${q?'Sitzplätze':'Schmuck'}</h3><div class="stuecke">${Object.entries(W.DINGE).filter(([,d])=>!!d.sitz===!!q).map(([k,d])=>`<article class="${W.hat(g,k)?'weg':''}">${spiel.bild('wiese_'+k)}<div><b>${d.name}</b><p>${d.text}</p></div>${W.hat(g,k)?'<em>Steht auf der Wiese</em>':W.bestellt(g,k)?'<em>Kommt morgen früh</em>':knopf(`data-ding="${k}"`,d.preis,'Kaufen',`${d.name} für ${muenzen(d.preis)} kaufen`)}</article>`).join('')}</div>`).join('');
 function male(oben=false){const g=spiel.g(),offen=W.offen(g),rolle=oben?0:el.querySelector('.inhalt')?.scrollTop??0;if(!offen)reiter='bau';
  const R=[['bau','Ausbau'],['baeume','Bäume'],['dinge','Sitzen und Schmuck']];
  el.innerHTML=`<div class="kopf"><h2>Streuobstwiese</h2><button id="wiesezu" aria-label="Streuobstwiese schließen">×</button></div>${offen?`<div class="reiter" role="group" aria-label="Bereich">${R.map(([k,n])=>`<button data-reiter="${k}" aria-pressed="${k===reiter}">${n}</button>`).join('')}</div>`:''}<div class="inhalt">${reiter==='bau'?ausbau(g):reiter==='baeume'?baeume(g):dinge(g)}</div><div class="fuss"><span role="status">Du hast ${muenzen(g.geld)}.</span>${g.wiese?'<button id="wiesehin">Ansehen</button>':''}</div>`;el.querySelector('.inhalt').scrollTop=rolle}
 el.addEventListener('click',e=>{if(e.target===el)return el.close();const b=e.target.closest('button');if(!b)return;const g=spiel.g(),d=b.dataset;
  if(b.id==='wiesezu')return el.close();if(b.id==='wiesehin'){el.close();return spiel.hin()}if(b.id==='wieseernte'){el.close();return spiel.ernten()}
  if(d.reiter){reiter=d.reiter;male(true);return el.querySelector(`[data-reiter=${reiter}]`).focus()}
  if(b.id==='wiesebau'){if(W.beauftragen(g,spiel.frei())){el.close();spiel.gebaut()}return}
  if(d.baum){const i=W.baumKaufen(g,d.baum,platz??undefined);platz=null;if(i>=0){spiel.baum(i);male()}return}
  if(d.ding&&W.dingKaufen(g,d.ding)){spiel.ding(d.ding);male()}});
 /* r: Reiter, der offen sein soll. i: Baumplatz, für den man gerade einen Baum sucht */
 return{auf(r,i=null){const g=spiel.g();platz=i;reiter=r??(W.offen(g)&&!g.wiese.rest&&W.freiePlaetze(g).length?'baeume':reiter);male(true);if(!el.open)el.showModal();el.querySelector('#wiesezu').focus({preventScroll:true})}}}
