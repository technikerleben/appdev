/* Gästebuch: wer schon da war, als Bild mit Namen. Wer noch fehlt, steht als Umriss mit einem Hinweis darin */
import {GAESTE,GAST,BLEIBT,bekannt,wohnt,heute} from './gaeste.js';
import {buchkopf} from './buch.js';
/* spiel: {g(), frei(), bild(k), zeige(buch)} */
export function gaestebuch(el,spiel){
 const bild=id=>spiel.bild('gast_'+id);
 const stand=(g,a)=>{const b=bekannt(g,a.id);return wohnt(g,a.id)?'Wohnt jetzt bei dir.':`${b[0]===1?'Einmal':'Zweimal'} zu Besuch, zuerst an Tag ${b[1]}.`};
 const karte=(g,a)=>bekannt(g,a.id)?`<article>${bild(a.id)}<div><b>${a.name}</b><p>${a.text}</p><p class="klein">${stand(g,a)}${heute(g).some(h=>h[0]===a.id)?` ${a.nacht?'Heute Nacht':'Heute'} da.`:''}</p></div></article>`:`<article class="fremd">${bild(a.id)}<div><b>Noch unbekannt</b><p>${a.mag}</p></div></article>`;
 const teil=(g,t,l)=>`<h3>${t} <small>${l.filter(a=>bekannt(g,a.id)).length} von ${l.length}</small></h3><div class="gaeste">${[...l].sort((a,b)=>!bekannt(g,a.id)-!bekannt(g,b.id)).map(a=>karte(g,a)).join('')}</div>`;
 el.addEventListener('click',e=>{const b=e.target.closest('button');if(e.target===el||b?.id==='gaestezu'||b?.id==='gastok')return el.close();const z=b?.dataset.buch;if(z&&z!=='gaeste'){el.close();spiel.zeige(z)}});
 const auf=html=>{el.innerHTML=html;if(!el.open)el.showModal();el.scrollTop=0;(el.querySelector('#gastok')??el.querySelector('#gaestezu')).focus({preventScroll:true})};
 return{auf(){const g=spiel.g();auf(`${buchkopf(g,'gaeste','gaestezu')}
<p>${spiel.frei()?'':'<b>Noch ist es zu verwildert. Gäste kommen, sobald Efeu, Ackerwinde und Giersch ganz weg sind.</b><br>'}Gäste kommen zu Pflanzen, die über Nacht reif im Beet stehen bleiben. Tippe einen Gast an, dann steht er hier. Nach ${BLEIBT} Besuchen zieht er ein.</p>${teil(g,'Falter',GAESTE.filter(a=>a.falter&&!a.selten))}${teil(g,'Seltene Falter',GAESTE.filter(a=>a.selten))}${teil(g,'Andere Tiere',GAESTE.filter(a=>!a.falter))}`)},
  neu(id){const a=GAST[id];auf(`<div class="kopf"><h2>Ein neuer Gast!</h2><button id="gaestezu" aria-label="Gästebuch schließen">×</button></div><div class="neuergast">${bild(id)}<div><b>${a.name}</b><p>${a.text}</p><p>${a.mag}</p></div></div><button id="gastok">Schön, dass du da bist</button>`)}}}
