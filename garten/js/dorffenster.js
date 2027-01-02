/* Spendenansicht: Die Kamera steht im Dorf, daneben stehen Vorhaben, Stand und Spendenknöpfe. Regeln in dorf.js, Bild in dorfbild.js */
import {PROJEKTE,PROJEKT,BETRAEGE,DANKSAMEN,stand,gespendet} from './dorf.js';
const z=n=>n.toLocaleString('de-DE');
/* spiel: {g(), zeig(id), spende(id, münzen), zu()} */
export function dorfFenster(el,spiel){let id=PROJEKTE[0].id,liste=false;
 const nummer=()=>PROJEKTE.findIndex(p=>p.id===id);
 /* Übersicht: alle Vorhaben mit ihren Stufen und dem, was als Nächstes fehlt */
 const uebersicht=g=>`<div class="kopf"><b>Vorhaben im Dorf</b><button id="dorfzu" aria-label="Dorf verlassen">×</button></div><div class="inhalt alle">${PROJEKTE.map(p=>{const s=stand(g,p.id),n=p.stufen.length;return`<button data-vorhaben="${p.id}" ${p.id===id?'aria-current="true"':''}><span><b>${p.name}</b><small>${s.gebaut===n?'fertig':s.bezahlt>s.gebaut?'wird heute Nacht gebaut':`${p.stufen[s.bezahlt][1]}: ${s.topf?'noch ':''}${z(s.rest)}`}</small></span><i aria-label="${s.gebaut} von ${n} Stufen fertig">${p.stufen.map((_,i)=>`<u class="${i<s.gebaut?'fertig':''}"></u>`).join('')}</i></button>`}).join('')}</div><p class="klein">${z(g.geld)} Münzen im Beutel, ${z(gespendet(g))} gespendet.</p>`;
 function male(){const g=spiel.g();if(liste)return void(el.innerHTML=uebersicht(g));const p=PROJEKT[id],s=stand(g,id),n=p.stufen.length,wartet=s.bezahlt>s.gebaut,fertig=s.gebaut===n,jetzt=s.gebaut?p.stufen[s.gebaut-1][2]:p.text;
  /* Alle Knöpfe behalten ihren Platz, auch wenn sie gerade nicht gehen */
  const knopf=(m,t)=>`<button data-spende="${m}" ${m&&m<=s.rest&&m<=g.geld?'':'disabled'}>${t}</button>`;
  el.innerHTML=`<div class="kopf"><button id="dorfvor" aria-label="Voriges Vorhaben">‹</button><button id="dorfliste" aria-label="${p.name}, alle Vorhaben zeigen"><b>${p.name}</b></button><button id="dorfnach" aria-label="Nächstes Vorhaben">›</button><button id="dorfzu" aria-label="Dorf verlassen">×</button></div>
<div class="inhalt"><ol class="stufen" aria-label="${s.gebaut} von ${n} Stufen fertig">${p.stufen.map((q,i)=>`<li class="${i<s.gebaut?'fertig':i<s.bezahlt?'bezahlt':i===s.bezahlt?'dran':''}">${q[1]}</li>`).join('')}</ol><p>${jetzt}</p>
${wartet?`<p class="gleich">${p.stufen[s.gebaut][1]}: bezahlt, gebaut wird über Nacht.</p>`:''}</div>
${s.rest?`<div class="topf"><span>${p.stufen[s.bezahlt][1]}</span><b>${z(s.topf)} von ${z(s.preis)}</b><progress max="${s.preis}" value="${s.topf}" aria-label="Gespendet für ${p.stufen[s.bezahlt][1]}"></progress></div>
<div class="geben">${BETRAEGE.map(m=>knopf(m,z(m))).join('')}${knopf(s.rest,`Rest: ${z(s.rest)}`)}</div>`:`<p class="ganz">${fertig?'Dieses Vorhaben ist fertig.':'Alles bezahlt. Morgen früh ist es fertig.'}</p>`}
<p class="klein">${z(g.geld)} Münzen im Beutel, ${z(gespendet(g))} gespendet.${fertig||s.rest===0?'':` Zum Schluss gibt es ${DANKSAMEN} seltene Samen${p.plus?' und '+p.plus:''}.`}</p>`}
 const geh=d=>{if(liste)return;const l=PROJEKTE.length;id=PROJEKTE[(nummer()+d+l)%l].id;spiel.zeig(id);male()};
 el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(b.id==='dorfzu')return spiel.zu();if(b.id==='dorfliste'){liste=true;return male()}if(b.dataset.vorhaben){id=b.dataset.vorhaben;liste=false;spiel.zeig(id);return male()}if(b.id==='dorfvor')return geh(-1);if(b.id==='dorfnach')return geh(1);
  if(b.dataset.spende){spiel.spende(id,+b.dataset.spende);male();/* Nach dem Malen ist der Knopf neu, der Tastaturfokus soll bleiben */el.querySelector('.geben button:not(:disabled)')?.focus({preventScroll:true})}});
 return{geh,male,/* alle: mit der Übersicht beginnen */auf(neu,alle=false){id=neu;liste=alle;male()},id:()=>id}}
