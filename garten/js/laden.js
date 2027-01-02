/* Einkauf, der Onlineshop auf dem alten Tablet, und der Samenbeutel */
import {beschreibe,lies,HANDEL,ARTEN} from './sorten.js';
import {tropisch} from './orangerie.js';
import {WAREN,art,preis,summe,kompostpreis,anzahl,sperre} from './regeln.js';
/* Rubriken in der Leiste mit ihrer Nummer in WAREN */
const RUB=[['Samen',0],['Werkzeug',1],['Technik',3],['Gemütliches',2]],GRUPPEN=[...new Set(Object.values(ARTEN).map(a=>a.gruppe)),'Seltenes'],$=i=>document.getElementById(i);
const rein=s=>s.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
/* Große Zahlen überall mit Punkt: 18.450 */
export const zahl=n=>n.toLocaleString('de-DE');
export const muenzen=n=>n===1?'1 Münze':`${zahl(n)} Münzen`;
/* Eigene Namen aus dem Samenbuch */
let namen=()=>({});export const nenneAus=f=>{namen=f};
const kurz=k=>{if(WAREN[k])return WAREN[k].name;const e=namen()[k]?.n;if(e)return`„${e.replace(/[<>&"]/g,'')}“, ${ARTEN[k.slice(0,2)].name}`;const[a,f]=beschreibe(k).split(', ');return HANDEL.includes(k)?`${a}, ${f}`:beschreibe(k)};
const satz=k=>{const a=art(k);return`Erste Ernte nach ${a.tage} Tagen${a.weitere?`, danach noch ${a.weitere} weitere`:''}. Bringt je ${a.erloes}.`};
export const warenname=kurz;
/* spiel: {g(), kompost(), unnoetig(k): Grund oder leer, bedarf(k): so viele sind höchstens noch nützlich, selbst(): wer die Ernte abends holt, bild(k), bestellt(korb), inHand(), nimm(k), zu()} */
export function laden(spiel){
 let rubrik=0,gruppe=GRUPPEN[0],such='',korb={},klapp=false,altAuf=false,offen='';const farbe={},el=$('shop'),beutel=$('beutel');
 const punkt=k=>`#${lies(k).farbe.toString(16).padStart(6,'0')}`;
 /* Eine Zeile je Pflanzenart, die Farbe wählt man darin. k ist die gerade gewählte Sorte. */
 const pflanzen=Object.entries(ARTEN).map(([a,x])=>{const l=HANDEL.filter(k=>k.startsWith(a));return{get k(){return farbe[a]??l[0]},l,r:0,gruppe:x.gruppe,suche:`${x.name} ${x.gruppe} ${x.gruppe==='Beeren'?'Obst ':''}${l.map(kurz).join(' ')}`}});
 const waren=Object.entries(WAREN).map(([k,w])=>({k,r:w.rubrik,gruppe:'Seltenes',einmal:w.einmal,suche:w.name+' '+w.text}));
 const tages=()=>({k:spiel.g().angebot,r:0,gruppe:'Seltenes',tages:true,suche:'Sorte des Tages selten '+beschreibe(spiel.g().angebot)});
 const hat=x=>!!x.einmal&&!!spiel.g().besitz[x.k];
 const weg=x=>(x.einmal&&(hat(x)?'Hast du schon':spiel.g().bestellt[x.k]||spiel.g().paket[x.k]?'Schon bestellt':korb[x.k]?'Liegt im Korb':spiel.unnoetig(x.k)))||(spiel.bedarf(x.k)<=(korb[x.k]||0)?'Mehr brauchst du nicht':'')||(!korb[WAREN[x.k]?.braucht]&&WAREN[x.k]?.braucht||WAREN[x.k]?.hoechstens||WAREN[x.k]?.orangerie||!WAREN[x.k]&&tropisch(x.k)?sperre(spiel.g(),x.k,(korb[x.k]||0)+1):'');
 const kosten=k=>muenzen(preis(k))+(WAREN[k]?.kompost?` + ${WAREN[k].kompost} Kompost`:''),teuer=(k,n)=>preis(k)*n>spiel.g().geld-summe(korb)||kompostpreis({...korb,[k]:(korb[k]||0)+n})>spiel.kompost()&&!!WAREN[k]?.kompost;
 function zeile(x){const k=x.k,w=weg(x),name=x.tages?'Sorte des Tages':kurz(k),text=x.tages?`${beschreibe(k)}. Nur heute zu haben. ${satz(k)}`:WAREN[k]?.text??satz(k);
  return`<article class="ware ${w?'zu':''}">${spiel.bild(k)}<div class="was"><b>${name}</b><small>${w?`<strong>${w}.</strong> `:''}${text}</small></div><div class="kauf">${x.l?`<span class="farben">${x.l.map(q=>`<button data-farbe="${q}" aria-pressed="${q===k}" aria-label="${kurz(q)}"><i style="background:${punkt(q)}"></i></button>`).join('')}</span>`:''}<b>${kosten(k)}</b>${w?'':`<span>${x.einmal||WAREN[k]?.hoechstens||spiel.bedarf(k)<Infinity?'':`<button data-plus="${k}" data-zahl="10" class="rund zehn" ${teuer(k,10)?'disabled':''} aria-label="10× ${name} in den Korb">+10</button>`}<button data-plus="${k}" class="rund" ${teuer(k,1)?'disabled':''} aria-label="${name} in den Korb${korb[k]?`, ${korb[k]} liegen schon darin`:''}">+${korb[k]?`<i class="im">${korb[k]}</i>`:''}</button></span>`}</div></article>`}
 function karten(){/* Von Tropenpflanzen ist erst die Rede, wenn die Orangerie bestellt ist */const da=!!spiel.g().orangerie;if(!da&&gruppe==='Tropen')gruppe=GRUPPEN[0];const alle=[...pflanzen.filter(x=>da||x.gruppe!=='Tropen'),tages(),...waren],rest=spiel.g().geld-summe(korb);
  const l=alle.filter(x=>such?x.suche.replaceAll('\u00ad','').toLowerCase().includes(such.toLowerCase()):x.r===rubrik&&(rubrik||x.gruppe===gruppe)),/* Was man schon hat, liegt zugeklappt am Ende. Nur die Suche zeigt es gleich */alt=such?[]:l.filter(hat),neu=such?l:l.filter(x=>!hat(x));
  $('gruppen').hidden=!!such||rubrik!==0;$('gruppen').querySelector('[data-gruppe=Tropen]').hidden=!da;$('gruppen').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.gruppe===gruppe));
  $('karten').innerHTML=(neu.map(zeile).join('')||(alt.length?'<p>Hier hast du schon alles.</p>':'<p>Dazu haben wir leider nichts.</p>'))+(alt.length?`<button id="altauf" aria-expanded="${altAuf}">Schon gekauft (${alt.length})</button>${altAuf?alt.map(zeile).join(''):''}`:'');
  const s=summe(korb),fehlt=rest<0||kompostpreis(korb)>spiel.kompost();if(!s)klapp=false;$('korb').classList.toggle('leer',!s);$('korb').classList.toggle('klapp',klapp);$('korb').innerHTML=`<div class="korbkopf"><h2>Warenkorb</h2>${s?'<button id="leeren">Leeren</button>':''}</div><ul>${Object.entries(korb).map(([k,n])=>`<li>${spiel.bild(k)}<span>${n}× ${kurz(k)}</span><button data-minus="${k}" class="rund klein" aria-label="Eins weniger">−</button></li>`).join('')||'<li>Noch leer</li>'}</ul><button id="korbauf" aria-expanded="${klapp}">${klapp?'Korb zuklappen':`Korb ansehen (${anzahl(korb)})`}</button><span>${rest<0?`Es fehlen ${muenzen(-rest)}`:`Bleiben ${muenzen(rest)}`}${kompostpreis(korb)?`, ${spiel.kompost()-kompostpreis(korb)} Kompost`:''}<br><em>Lieferung: morgen früh</em></span><button id="kaufen" ${s&&!fehlt?'':'disabled'}>Bestellen${s?' · '+zahl(s):''}</button>`;
  el.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-pressed',!such&&+b.dataset.rub===rubrik))}
 /* Der Korb bleibt liegen, bis man bestellt. Was es inzwischen nicht mehr gibt oder schon da ist, fällt heraus. */
 function aufraeumen(){const g=spiel.g();for(const k in korb){const w=WAREN[k];if(!w&&!HANDEL.includes(k)&&k!==g.angebot||w?.einmal&&(g.besitz[k]||g.bestellt[k]||g.paket[k]||spiel.unnoetig(k)))delete korb[k];else if(spiel.bedarf(k)<korb[k]){korb[k]=spiel.bedarf(k);if(!korb[k])delete korb[k]}}ohneTeil();
  for(const k in korb)if(WAREN[k]?.hoechstens)while(korb[k]&&sperre(g,k,korb[k]))if(!--korb[k])delete korb[k]}
 /* Was ohne ein anderes Teil nicht geht, fällt mit ihm aus dem Korb */
 function ohneTeil(){for(let i=0;i<2;i++)for(const k in korb){const v=WAREN[k]?.braucht;if(v&&!korb[v]&&sperre(spiel.g(),k,0))delete korb[k]}}
 function auf(){beutelZu();aufraeumen();klapp=false;such='';el.hidden=false;
  el.innerHTML=`<div class="tablet" role="dialog" aria-label="Einkauf"><div class="glas"><div class="leiste"><strong>Einkauf</strong><input id="such" type="search" placeholder="Suchen" aria-label="Suchen"><nav>${RUB.map(([n,i])=>`<button data-rub="${i}">${n}</button>`).join('')}</nav><button id="shopzu" aria-label="Einkauf schließen">×</button></div><div class="verkauf"><div class="regal"><div id="gruppen" role="group" aria-label="Samen nach Gruppe">${GRUPPEN.map(n=>`<button data-gruppe="${n}">${n}</button>`).join('')}</div><div id="karten"></div></div><aside id="korb"></aside></div></div></div>`;
  karten();$('such').oninput=e=>{such=e.target.value.trim();
   /* Wer „gelb“ sucht, bekommt gleich die gelbe Sorte gezeigt */
   const passt=k=>kurz(k).toLowerCase().includes(such.toLowerCase());if(such)for(const x of pflanzen){const q=!passt(x.k)&&x.l.find(passt);if(q)farbe[q.slice(0,2)]=q}karten()}}
 const zu=()=>{el.hidden=true;el.innerHTML='';spiel.zu()};
 el.addEventListener('click',e=>{if(e.target===el)return zu();const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(b.id==='shopzu')return zu();if(d.rub){rubrik=+d.rub;such=$('such').value='';$('karten').scrollTop=0}if(d.gruppe){gruppe=d.gruppe;$('karten').scrollTop=0}if(d.farbe)farbe[d.farbe.slice(0,2)]=d.farbe;
  if(d.plus)korb[d.plus]=(korb[d.plus]||0)+(+d.zahl||1);if(b.id==='leeren')korb={};if(d.minus&&!--korb[d.minus])delete korb[d.minus];
  if(b.id==='korbauf')klapp=!klapp;if(b.id==='altauf')altAuf=!altAuf;ohneTeil();
  if(b.id==='kaufen'){const k=korb;korb={};zu();return spiel.bestellt(k)}karten()});
 const beutelZu=()=>{beutel.hidden=true};
 /* Viele Sorten: je Pflanzenart eine Zeile zum Aufklappen, immer nur eine ist offen. Arten mit nur einer Sorte stehen gleich als Tütchen da */
 const VIELE=8;
 function beutelAuf(){const h=spiel.inHand();if(h)offen=h.slice(0,2);maleBeutel();beutel.scrollTop=0;beutel.querySelector('[data-art][aria-expanded=true]')?.scrollIntoView({block:'nearest'})}
 function maleBeutel(){const g=spiel.g(),l=Object.entries(g.samen),h=spiel.inHand(),tuete=([k,n])=>`<button data-samen="${k}" aria-pressed="${k===h}">${spiel.bild(k)}<span>${kurz(k)}</span><b>${n}</b></button>`;
  const arten=Object.keys(ARTEN).map(a=>[a,l.filter(([k])=>k.startsWith(a))]).filter(([,q])=>q.length);
  const gruppe=([a,q])=>q.length===1?tuete(q[0]):`<button data-art="${a}" aria-expanded="${a===offen}"><span>${ARTEN[a].name} <small>${q.length} Sorten</small></span><b>${q.reduce((n,[,m])=>n+m,0)}</b></button>${a===offen?`<div class="tuetchen">${q.map(tuete).join('')}</div>`:''}`;
  const ernte=anzahl(g.ernte)?`<p>Im Erntekorb: ${Object.entries(g.ernte).map(([k,n])=>`${n}× ${rein(kurz(k))}`).join(', ')}. ${spiel.selbst()||'Bring ihn zur Kiste an der Doppeltür.'}</p>`:'';
  beutel.hidden=false;beutel.innerHTML=`<div class="kopf"><h2>Samenbeutel</h2><button id="beutelzu" aria-label="Samenbeutel schließen">×</button></div>${h?'<button id="weglegen" class="zettel">Samen weglegen</button>':''}${ernte}<div class="tuetchen">${(l.length>VIELE?arten.map(gruppe):arten.flatMap(([,q])=>q.map(tuete))).join('')||'<p>Der Beutel ist leer. Im Einkauf gibt es Nachschub.</p>'}</div>`}
 beutel.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.art;
  if(a){const oben=beutel.scrollTop;offen=a===offen?'':a;maleBeutel();beutel.scrollTop=oben;const q=beutel.querySelector(`[data-art="${a}"]`);q?.focus({preventScroll:true});if(q&&q.offsetTop<beutel.scrollTop+50)beutel.scrollTop=q.offsetTop-50;return}
  beutelZu();if(b.id!=='beutelzu')spiel.nimm(b.dataset.samen??null)});
 addEventListener('keydown',e=>{if(e.key==='Escape'){if(!el.hidden)zu();else beutelZu()}});
 return{auf,zu,beutelAuf,beutelZu,istAuf:()=>!el.hidden,beutelOffen:()=>!beutel.hidden}}
