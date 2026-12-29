/* Einkauf, der Onlineshop auf dem alten Tablet, und der Samenbeutel */
import {beschreibe,HANDEL,ARTEN} from './sorten.js';
import {WAREN,art,preis,summe,kompostpreis,anzahl,sperre} from './regeln.js';
const RUB=['Saatgut','Werkzeug','Gefäße','Technik'],$=i=>document.getElementById(i);
const rein=s=>s.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
export const muenzen=n=>n===1?'1 Münze':`${n} Münzen`;
/* Eigene Namen aus dem Samenbuch */
let namen=()=>({});export const nenneAus=f=>{namen=f};
const kurz=k=>{if(WAREN[k])return WAREN[k].name;const e=namen()[k]?.n;if(e)return`„${e.replace(/[<>&"]/g,'')}“, ${ARTEN[k.slice(0,2)].name}`;const[a,f]=beschreibe(k).split(', ');return HANDEL.includes(k)?`${a}, ${f}`:beschreibe(k)};
const satz=k=>{const a=art(k);return`Erste Ernte nach ${a.tage} Tagen${a.weitere?`, danach noch ${a.weitere}-mal`:''}. Bringt je ${a.erloes}.`};
export const warenname=kurz;
/* spiel: {g(), kompost(), unnoetig(k): Grund oder leer, bild(k), bestellt(korb), inHand(), nimm(k), zu()} */
export function laden(spiel){
 let rubrik=0,such='',korb={};const el=$('shop'),beutel=$('beutel');
 const alles=[...HANDEL.map(k=>({k,r:0,name:kurz(k),text:satz(k)}))];alles.unshift(...Object.entries(WAREN).map(([k,w])=>({k,r:w.rubrik,name:w.name,text:w.text,bald:w.bald,einmal:w.einmal})));
 const weg=x=>x.bald||(x.einmal&&(spiel.g().besitz[x.k]?'Hast du schon':spiel.g().bestellt[x.k]||spiel.g().paket[x.k]?'Schon bestellt':korb[x.k]?'Liegt im Korb':spiel.unnoetig(x.k)))||(!korb[WAREN[x.k]?.braucht]&&WAREN[x.k]?.braucht||WAREN[x.k]?.hoechstens?sperre(spiel.g(),x.k,(korb[x.k]||0)+1):'');
 const kosten=k=>muenzen(preis(k))+(WAREN[k]?.kompost?` + ${WAREN[k].kompost} Kompost`:''),teuer=(k,n)=>preis(k)*n>spiel.g().geld-summe(korb)||kompostpreis({...korb,[k]:(korb[k]||0)+n})>spiel.kompost()&&!!WAREN[k]?.kompost;
 function karten(){const l=alles.filter(x=>such?(x.name+x.text+(WAREN[x.k]?'':ARTEN[x.k.slice(0,2)].gruppe)).replaceAll('\u00ad','').toLowerCase().includes(such.toLowerCase()):x.r===rubrik),rest=spiel.g().geld-summe(korb);
  $('karten').innerHTML=l.map(x=>{const w=weg(x);return`<article class="karte ${w?'zu':''}">${spiel.bild(x.k)}<b>${x.name}</b><small>${w||x.text}</small><div class="u"><b>${kosten(x.k)}</b>${w?'':`<span>${x.einmal||WAREN[x.k]?.hoechstens?'':`<button data-plus="${x.k}" data-zahl="10" class="rund zehn" ${teuer(x.k,10)?'disabled':''} aria-label="10× ${x.name} in den Korb">+10</button>`}<button data-plus="${x.k}" class="rund" ${teuer(x.k,1)?'disabled':''} aria-label="${x.name} in den Korb">+</button></span>`}</div></article>`}).join('')||'<p>Dazu haben wir leider nichts.</p>';
  const s=summe(korb);$('korb').innerHTML=`<div class="korbkopf"><h2>Warenkorb</h2>${s?'<button id="leeren">Leeren</button>':''}</div><ul>${Object.entries(korb).map(([k,n])=>`<li>${spiel.bild(k)}<span>${n}× ${kurz(k)}</span><button data-minus="${k}" class="rund klein" aria-label="Eins weniger">−</button></li>`).join('')||'<li>Noch leer</li>'}</ul><span>Bleiben ${muenzen(rest)}${kompostpreis(korb)?`, ${spiel.kompost()-kompostpreis(korb)} Kompost`:''}<br>Lieferung: morgen früh</span><button id="kaufen" ${s?'':'disabled'}>Bestellen${s?' · '+s:''}</button>`;
  el.querySelectorAll('nav button').forEach((b,i)=>b.setAttribute('aria-pressed',!such&&i===rubrik))}
 function auf(){beutelZu();korb={};such='';el.hidden=false;
  el.innerHTML=`<div class="tablet" role="dialog" aria-label="Einkauf"><div class="glas"><div class="leiste"><strong>Einkauf</strong><input id="such" type="search" placeholder="Suchen" aria-label="Suchen"><nav>${RUB.map((n,i)=>`<button data-rub="${i}">${n}</button>`).join('')}</nav><button id="shopzu" aria-label="Einkauf schließen">×</button></div><div class="verkauf"><div id="karten"></div><aside id="korb"></aside></div></div></div>`;
  karten();$('such').oninput=e=>{such=e.target.value.trim();karten()}}
 const zu=()=>{el.hidden=true;el.innerHTML='';spiel.zu()};
 el.addEventListener('click',e=>{if(e.target===el)return zu();const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(b.id==='shopzu')return zu();if(d.rub){rubrik=+d.rub;such=$('such').value='';$('karten').scrollTop=0}
  if(d.plus)korb[d.plus]=(korb[d.plus]||0)+(+d.zahl||1);if(b.id==='leeren')korb={};if(d.minus&&!--korb[d.minus])delete korb[d.minus];
  /* Was ohne ein anderes Teil nicht geht, fällt mit ihm aus dem Korb */
  for(let i=0;i<2;i++)for(const k in korb){const v=WAREN[k]?.braucht;if(v&&!korb[v]&&sperre(spiel.g(),k,0))delete korb[k]}
  if(b.id==='kaufen'){const k=korb;korb={};zu();return spiel.bestellt(k)}karten()});
 const beutelZu=()=>{beutel.hidden=true};
 function beutelAuf(){const g=spiel.g(),l=Object.entries(g.samen),h=spiel.inHand();beutel.hidden=false;
  beutel.innerHTML=`<div class="kopf"><h2>Samenbeutel</h2><button id="beutelzu" aria-label="Samenbeutel schließen">×</button></div><div class="tuetchen">${l.map(([k,n])=>`<button data-samen="${k}" aria-pressed="${k===h}">${spiel.bild(k)}<span>${kurz(k)}</span><b>${n}</b></button>`).join('')||'<p>Der Beutel ist leer. Im Einkauf gibt es Nachschub.</p>'}</div>${h?'<button id="weglegen" class="zettel">Samen weglegen</button>':''}${anzahl(g.ernte)?`<p>Im Erntekorb: ${Object.entries(g.ernte).map(([k,n])=>`${n}× ${rein(kurz(k))}`).join(', ')}. Bring ihn zur Kiste an der Doppeltür.</p>`:''}`}
 beutel.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;beutelZu();if(b.id!=='beutelzu')spiel.nimm(b.dataset.samen??null)});
 addEventListener('keydown',e=>{if(e.key==='Escape'){if(!el.hidden)zu();else beutelZu()}});
 return{auf,zu,beutelAuf,beutelZu,istAuf:()=>!el.hidden,beutelOffen:()=>!beutel.hidden}}
