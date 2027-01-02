/* Samenroboter: eine Seite im Fenster „Technik“. Dort wählt man die Sorte, die er in einem Beet zieht. Die Regeln stehen in regeln.js */
import {roboSorte,roboWahl,stromplan,samenzahl,kistenwert,PLAETZE} from './regeln.js';
import {ARTEN} from './sorten.js';
import {warenname} from './laden.js';
/* Ab so vielen Sorten wählt man zuerst die Art */
const VIELE=8;
/* Was tut er hier gerade? Ein bis zwei kurze Sätze */
function lage(g,b){const k=roboSorte(g,b);if(!k)return'Hier arbeitet er nicht. Wähle die Sorte, von der du Samen möchtest.';
 if(!stromplan(g,g.geld+kistenwert(g)).saat)return'Er steht still, weil das Geld für den Strom fehlt.';
 const l=g.beete[b].filter(p=>p),da=l.filter(p=>p.k===k).length,fremd=l.length-da;
 if(!da&&!g.samen[k])return'Er wartet: Von dieser Sorte ist kein Samen mehr da.';
 if(fremd)return`Zuerst ${fremd===1?'reift eine andere Pflanze':`reifen ${fremd} andere Pflanzen`} aus. Auch davon bekommst du die Samen.`;
 if(da+(g.samen[k]||0)<PLAETZE)return'Noch reichen die Samen nicht für das ganze Beet. Es füllt sich nach und nach.';
 return da<PLAETZE?'Heute Abend sät er das Beet voll.':`Das Beet ist voll. Jede Pflanze gibt ${samenzahl(g)} Samen, dann sät er neu.`}
/* Ergebnis: {html, art}. art ist die gezeigte Pflanzenart, sie kann sich von der gewünschten unterscheiden */
export function roboSeite(g,beet,art,bild){const k=roboSorte(g,beet),wahl=roboWahl(g,beet),arten=Object.keys(ARTEN).filter(a=>wahl.some(q=>q.startsWith(a))),viele=wahl.length>VIELE&&arten.length>1;if(!arten.includes(art))art=k.slice(0,2)||arten[0];
 const sorten=wahl.filter(q=>!viele||q.startsWith(art)).sort((a,b)=>arten.indexOf(a.slice(0,2))-arten.indexOf(b.slice(0,2))||(a<b?-1:1));
 return{art,html:`<section class="was"><div class="wer"><p role="status">${k?`<b>${warenname(k)}</b><br>`:''}${lage(g,beet)}</p>${k?'<button id="roboweg">Abstellen</button>':''}</div>${viele?`<nav aria-label="Pflanzenarten">${arten.map(a=>`<button data-art="${a}" aria-pressed="${a===art}">${ARTEN[a].name}</button>`).join('')}</nav>`:''}<div class="tuetchen rolle">${sorten.map(q=>`<button data-sorte="${q}" aria-pressed="${q===k}">${bild(q)}<span>${warenname(q)}</span><b>${g.samen[q]||0}</b></button>`).join('')||'<p>Der Samenbeutel ist leer. Im Einkauf gibt es Nachschub.</p>'}</div></section>`}}
