/* Samenroboter: Beet wählen, dann die Sorte, die er dort zieht. Die Regeln stehen in regeln.js */
import {roboSorte,roboWahl,stelleRobo,stromplan,samenzahl,kistenwert,PLAETZE} from './regeln.js';
import {ARTEN} from './sorten.js';
import {warenname} from './laden.js';
/* Ab so vielen Sorten wählt man zuerst die Art */
const VIELE=8;
/* spiel: {g(), beete(): [[Nummer, Name]], bild(k), geaendert()} */
export function samenroboter(el,spiel){
 let beet=0,art='';
 /* Was tut er hier gerade? Ein bis zwei kurze Sätze */
 function lage(g,b){const k=roboSorte(g,b);if(!k)return'Hier arbeitet er nicht. Wähle die Sorte, von der du Samen möchtest.';
  if(!stromplan(g,g.geld+kistenwert(g)).saat)return'Er steht still, weil das Geld für den Strom fehlt.';
  const l=g.beete[b].filter(p=>p),da=l.filter(p=>p.k===k).length,fremd=l.length-da;
  if(!da&&!g.samen[k])return'Er wartet: Von dieser Sorte ist kein Samen mehr da.';
  if(fremd)return`Zuerst ${fremd===1?'reift eine andere Pflanze':`reifen ${fremd} andere Pflanzen`} aus. Auch davon bekommst du die Samen.`;
  if(da+(g.samen[k]||0)<PLAETZE)return'Noch reichen die Samen nicht für das ganze Beet. Es füllt sich nach und nach.';
  return da<PLAETZE?'Heute Abend sät er das Beet voll.':`Das Beet ist voll. Jede Pflanze gibt ${samenzahl(g)} Samen, dann sät er neu.`}
 function male(fokus){const g=spiel.g(),l=spiel.beete();if(!l.some(([n])=>n===beet))beet=l[0]?.[0];
  if(beet===undefined)return void(el.innerHTML='<div class="kopf"><h2>Samenroboter</h2><button id="robozu" aria-label="Samenroboter schließen">×</button></div><p>Noch ist kein Beet frei. Grabe zuerst die Ackerwinde aus.</p>');
  const k=roboSorte(g,beet),wahl=roboWahl(g,beet),arten=Object.keys(ARTEN).filter(a=>wahl.some(q=>q.startsWith(a))),viele=wahl.length>VIELE&&arten.length>1;if(!arten.includes(art))art=k.slice(0,2)||arten[0];
  const sorten=wahl.filter(q=>!viele||q.startsWith(art)).sort((a,b)=>arten.indexOf(a.slice(0,2))-arten.indexOf(b.slice(0,2))||(a<b?-1:1));
  const oben=el.querySelector('.tuetchen')?.scrollTop,quer=el.querySelector('nav')?.scrollLeft;
  el.innerHTML=`<div class="kopf"><h2>Samenroboter</h2><button id="robozu" aria-label="Samenroboter schließen">×</button></div><div class="spalten"><section class="wo">${l.map(([n,name])=>{const q=roboSorte(g,n);return`<button data-beet="${n}" aria-pressed="${n===beet}" aria-label="${name}, ${q?`zieht ${warenname(q).replaceAll('"','')}`:'ohne Roboter'}"><span>${name}</span>${q?spiel.bild(q):'<i>–</i>'}</button>`}).join('')}</section>
<section class="was"><p role="status"><b>${l.find(([n])=>n===beet)[1]}${k?`: ${warenname(k)}`:''}</b><br>${lage(g,beet)}</p>${k?'<button id="roboweg">Roboter hier abstellen</button>':''}${viele?`<nav aria-label="Pflanzenarten">${arten.map(a=>`<button data-art="${a}" aria-pressed="${a===art}">${ARTEN[a].name}</button>`).join('')}</nav>`:''}<div class="tuetchen">${sorten.map(q=>`<button data-sorte="${q}" aria-pressed="${q===k}">${spiel.bild(q)}<span>${warenname(q)}</span><b>${g.samen[q]||0}</b></button>`).join('')||'<p>Der Samenbeutel ist leer. Im Einkauf gibt es Nachschub.</p>'}</div></section></div>`;
  if(oben)el.querySelector('.tuetchen').scrollTop=oben;const nav=el.querySelector('nav');if(nav){nav.scrollLeft=quer||0;nav.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'})}
  (fokus&&el.querySelector(fokus)||el.querySelector('#robozu')).focus({preventScroll:true})}
 el.addEventListener('click',e=>{if(e.target===el)return el.close();const b=e.target.closest('button');if(!b)return;if(b.id==='robozu')return el.close();
  const d=b.dataset,g=spiel.g();let f='';
  if(d.beet){beet=+d.beet;art=roboSorte(g,beet).slice(0,2);f=`[data-beet="${beet}"]`}
  if(d.art){art=d.art;f=`[data-art="${art}"]`}
  if(d.sorte){stelleRobo(g,beet,d.sorte);f=`[data-sorte="${d.sorte}"]`;spiel.geaendert()}
  if(b.id==='roboweg'){stelleRobo(g,beet,'');f=`[data-beet="${beet}"]`;spiel.geaendert()}
  male(f)});
 return{auf(b){if(b!=null)beet=b;art=roboSorte(spiel.g(),beet).slice(0,2);male();if(!el.open)el.showModal();male()}}}
