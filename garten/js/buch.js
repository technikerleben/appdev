/* Samenbuch: alle entdeckten Sorten mit Bild, Herkunft und eigenem Namen */
import {ARTEN,alleSorten,raritaeten,istRar,beschreibe} from './sorten.js';
import {benennbar,benenne,NAMENLAENGE,LOHN} from './zucht.js';
import {warenname,muenzen} from './laden.js';
import {GAESTE,zahl as gastzahl} from './gaeste.js';
const alle=a=>[...alleSorten(a),...raritaeten(a)],arten=Object.keys(ARTEN),gesamt=arten.reduce((n,a)=>n+alle(a).length,0);
/* Kopf der drei Bücher: Samenbuch, Gästebuch und, ab dem ersten vollen Jahr, der Rückblick. Ein Tipp wechselt das Buch */
export const buchkopf=(g,da,zu)=>`<div class="kopf"><div class="reiter">${[['buch','Samenbuch',`${Object.keys(g.buch).length} von ${gesamt}`],['gaeste','Gäste',`${gastzahl(g)} von ${GAESTE.length}`],...(g.besitz.brunnen?[['jahr','Rückblick','']]:[])].map(([id,n,t])=>`<button data-buch="${id}" aria-pressed="${id===da}"><span>${n}${t?`<small>${t}</small>`:''}</span></button>`).join('')}</div><button id="${zu}" aria-label="Bücher schließen">×</button></div>`;
/* spiel: {g(), bild(k), geaendert(), zeige(buch)} */
export function samenbuch(el,spiel){
 let art=arten[0],zeigt=null,neue=[];
 const buch=()=>spiel.g().buch,zahl=a=>alle(a).filter(k=>buch()[k]).length;
 const merkmale=k=>beschreibe(k).split(', ').slice(1).join(', ');
 const feld=k=>`<label>Eigener Name<input data-name="${k}" maxlength="${NAMENLAENGE}" autocomplete="off" enterkeyhint="done" placeholder="Noch ohne Namen" value="${buch()[k].n??''}"></label>`;
 const eltern=k=>buch()[k].e?`<p>Gekreuzt aus:</p><div class="eltern">${buch()[k].e.map(e=>`<span>${spiel.bild(e)}${warenname(e)}</span>`).join('<b>×</b>')}</div>`:istRar(k)?'<p>Eine Rarität vom Händler.</p>':benennbar(k)?'<p>Eine seltene Sorte aus dem Einkauf.</p>':'<p>Gibt es im Einkauf.</p>';
 const kopf=(t,zurueck)=>`<div class="kopf">${zurueck?'<button id="buchzurueck" aria-label="Zurück zur Übersicht">‹</button>':''}<h2>${t}</h2><button id="buchzu" aria-label="Samenbuch schließen">×</button></div>`;
 function male(){
  if(neue.length)el.innerHTML=`${kopf(neue.length===1?'Eine neue Sorte!':`${neue.length} neue Sorten!`)}<div class="neue">${neue.map(k=>`<article>${spiel.bild(k)}<div><b>${ARTEN[k.slice(0,2)].name}</b><p>${merkmale(k)}</p>${feld(k)}</div></article>`).join('')}</div><p>${neue.length===1?'Der Samen liegt':'Die Samen liegen'} im Beutel. Für die Entdeckung gibt es ${muenzen(LOHN*neue.length)}.</p><button id="eintragen">Ins Samenbuch</button>`;
  else if(zeigt)el.innerHTML=`${kopf(warenname(zeigt),true)}<div class="blatt">${spiel.bild(zeigt)}<div>${warenname(zeigt)===beschreibe(zeigt)?'':`<p>${beschreibe(zeigt)}</p>`}${eltern(zeigt)}${benennbar(zeigt)?feld(zeigt):''}</div></div>`;
  else{/* Entdecktes zuerst */const l=alle(art).sort((a,b)=>!buch()[a]-!buch()[b]);el.innerHTML=`${buchkopf(spiel.g(),'buch','buchzu')}<nav aria-label="Arten">${arten.map(a=>`<button data-art="${a}" aria-pressed="${a===art}">${ARTEN[a].name} <small>${zahl(a)}/${alle(a).length}</small></button>`).join('')}</nav><div class="sorten">${l.map(k=>buch()[k]?`<button data-sorte="${k}">${spiel.bild(k)}<span>${buch()[k].n??merkmale(k)}</span></button>`:istRar(k)?'<div class="rar" aria-label="Rarität, noch nicht entdeckt">?</div>':'<div aria-label="Noch nicht entdeckt">?</div>').join('')}</div>`;
   el.querySelector('nav [aria-pressed=true]').scrollIntoView({block:'nearest',inline:'center'})}
  el.querySelector('#eintragen,#buchzurueck,#buchzu').focus({preventScroll:true})}
 const merken=()=>{const l=el.querySelectorAll('[data-name]');l.forEach(i=>benenne(spiel.g(),i.dataset.name,i.value));if(l.length)spiel.geaendert()};
 el.addEventListener('change',merken);
 el.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('input'))e.target.blur()});
 el.addEventListener('click',e=>{if(e.target===el)return el.close();const b=e.target.closest('button');if(!b)return;merken();const d=b.dataset;
  if(b.id==='buchzu'||b.id==='eintragen')return el.close();
  if(d.buch){if(d.buch!=='buch'){el.close();spiel.zeige(d.buch)}return}
  if(b.id==='buchzurueck')zeigt=null;if(d.sorte)zeigt=d.sorte;if(d.art)art=d.art;male()});
 el.addEventListener('close',()=>{merken();neue=[];zeigt=null;el.innerHTML=''});
 const auf=()=>{male();if(!el.open)el.showModal();male()};
 return{auf(){neue=[];zeigt=null;auf()},neu(l){neue=[...new Set(l)];art=neue[0].slice(0,2);auf()}}}
