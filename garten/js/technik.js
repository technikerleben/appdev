/* Technik: Unter „Geräte“ steht jedes Gerät mit Schalter und Erklärung, unter „Beete“ bekommt jedes Beet Licht, Helfer oder Samenroboter */
import {stromplan,roboSorte,stelleRobo,haenge,helferDarf,amSchlauch,schlaeuche,legeSchlauch,SCHLAUCHBEETE,SOLARMEHR,SOLAR,WAREN} from './regeln.js';
import {fertig,imWarmen,WAERME} from './orangerie.js';
import {muenzen,warenname} from './laden.js';
import {roboSeite} from './robo.js';
/* Was sich je Beet einstellen lässt. Mit der Pumpe liegt der Schlauch überall, dann gibt es nichts zu verteilen */
const jeBeet=g=>({schlauch:!!g.besitz.schlauch&&!amSchlauch(g,-1),licht:g.technik.lampen>0,helfer:!!g.besitz.helfer&&!g.technik.aus.helfer,robo:!!g.besitz.saatrobo});
export const beetGeraete=g=>Object.values(jeBeet(g)).some(Boolean);
/* spiel: {g(), beete(): [[Nummer, Name]], bild(k), geaendert()} */
export function technik(el,spiel){
 /* beete: Reiter „Beete“ ist vorn. hier: das Beet, von dem aus man kam. robo: für dieses Beet wird gerade die Sorte gewählt, sonst null */
 let beete=false,hier=null,robo=null,art='';
 const zeile=(name,strom,text,aus,an)=>{const t=`<span><b>${name}</b>${strom?` <small>${strom}</small>`:''}<em>${text}</em></span>`;return aus?`<button class="schalter" role="switch" aria-checked="${an}" data-aus="${aus}">${t}<i></i></button>`:`<div class="geraet">${t}</div>`};
 function geraete(g){const t=g.technik,b=g.besitz,p=stromplan(g),l=[],tag=n=>`${n} am Tag`,lose=`unter „Beete“`;
  const auf=(k,name,strom,text)=>l.push(zeile(name,strom,text,k,!t.aus[k])),fest=(...q)=>l.push(zeile(...q));
  if(fertig(g))auf('waerme','Wärmepumpe',tag(WAERME),t.aus.waerme?'Sie ist aus. In der Orangerie ruht alles, bis du sie wieder einschaltest.':'Heizt die Orangerie, auch wenn die Beete leer sind.');
  if(b.beregnung&&fertig(g))auf('beregnung','Beregnungs\u00adanlage',tag(WAREN.beregnung.strom),t.aus.waerme&&!t.aus.beregnung?'Ohne Wärme bleibt auch sie aus.':'Gießt alle Beete der Orangerie.');
  if(b.pumpe)auf('pumpe','Pumpe',tag(WAREN.pumpe.strom),'Mit ihr gießt der Tropfschlauch alle Beete.');
  if(b.mischer)auf('mischer','Düngemischer',`${WAREN.mischer.kompostJeNacht} Kompost`,'Düngt jede Nacht das Beet, in dem am meisten wächst.');
  if(b.anzucht)auf('anzucht','Anzuchtregal',tag(WAREN.anzucht.strom),'Braucht nur Strom, wenn du etwas gesät hast.');
  if(b.helfer)auf('helfer','Erntehelfer',tag(WAREN.helfer.strom),t.aus.helfer?'Er ist aus, geerntet wird von Hand.':`Erntet morgens, was reif ist. In welchen Beeten, stellst du ${lose} ein.`);
  if(b.saatrobo)fest('Samenroboter',tag(WAREN.saatrobo.strom),`Zieht Samen einer Sorte, sobald er ein Beet hat. Das gibst du ihm ${lose}.`);
  if(t.lampen)fest('Pflanzenlicht',`${WAREN.lampe.strom} je Beet`,`${t.lampen===1?(t.licht.length?'Deine Lampe hängt.':'Deine Lampe hängt noch nirgends.'):`${t.licht.length} von ${t.lampen} Lampen hängen.`} Ohne wachsende Pflanzen kostet das Licht keinen Strom.`);
  if(b.schlauch&&!b.pumpe)fest('Tropfschlauch','',`Liegt in ${schlaeuche(g).length} von ${SCHLAUCHBEETE} Beeten. Verteilen kannst du ihn ${lose}.`);
  else if(b.schlauch)fest('Tropfschlauch','',t.aus.pumpe?`Die Pumpe ist aus, er gießt nur ${SCHLAUCHBEETE} Beete.`:'Liegt in allen Beeten.');
  if(b.tonne&&!b.schlauch)fest('Regentonne','','Beim Gießen reicht das Wasser für ein zweites Beet.');
  if(t.solar||fertig(g)&&p.kosten){const platz=fertig(g)?SOLARMEHR:SOLAR;fest('PV-Anlage','',`${t.solar?`${t.solar} von ${platz}, sie ${t.solar===1?'liefert':'liefern'} ${p.sonne} am Tag.`:`Platz ist für ${platz}, du hast noch keine.`}${p.kosten&&t.solar<platz?' Mit weiteren aus dem Einkauf wird der Strom billiger.':''}`)}
  if(b.sortierer)fest('Sortiermaschine','','Bringt 1 Münze mehr je Stück und braucht keinen Strom.');
  const ora=(p.warm?WAERME:0)+(p.regen?WAREN.beregnung.strom:0)+p.licht.filter(n=>imWarmen(g,n)).length*WAREN.lampe.strom;
  const strom=b.pumpe||b.anzucht||b.helfer||b.saatrobo||t.lampen||fertig(g)||t.solar||p.dorf;
  return`${strom?`<p class="strom"><b>${p.kosten?`Strom kostet ${muenzen(p.kosten)} am Tag`:'Der Strom kostet gerade nichts'}</b><br>Bedarf ${p.bedarf}${ora?`, davon Orangerie ${ora}`:''}${t.solar?`. Die Sonne liefert ${p.sonne}`:''}${p.dorf?`. Das Dorf liefert ${p.dorf}`:''}.</p>`:''}<div class="liste">${l.join('')}</div>`}
 function verteilen(g){const t=g.technik,j=jeBeet(g),s=schlaeuche(g);
  const knopf=(was,n,an,name,zu,text=name)=>`<button data-${was}="${n}" aria-pressed="${an}" aria-label="${text}" ${zu?'disabled':''}>${name}</button>`;
  const info=[j.schlauch&&`Der Schlauch liegt in ${s.length} von ${SCHLAUCHBEETE} Beeten.`,j.licht&&(t.lampen===1?(t.licht.length?'Deine Lampe hängt.':'Deine Lampe hängt noch nirgends.'):`${t.licht.length} von ${t.lampen} Lampen hängen.`),j.helfer&&`Der Helfer erntet, wo er markiert ist. Willst du dort kreuzen, nimm das Beet vorher aus.${j.robo?' In Beete des Roboters fährt er nicht.':''}`].filter(Boolean).join(' ');
  return`${info?`<p>${info}</p>`:''}<ol class="liste">${spiel.beete().map(([n,name])=>{const k=roboSorte(g,n);return`<li data-n="${n}" ${n===hier?'class="hier"':''}><b>${name}${k?`<small>${warenname(k)}</small>`:''}</b><span>${j.schlauch?knopf('schlauch',n,s.includes(n),'Schlauch',!s.includes(n)&&s.length>=SCHLAUCHBEETE,`Schlauch in ${name}`):''}${j.licht?knopf('licht',n,t.licht.includes(n),'Licht',!t.licht.includes(n)&&t.licht.length>=t.lampen,`Licht über ${name}`):''}${j.helfer?knopf('ohne',n,!k&&!t.ohne.includes(n),'Helfer',!!k,`Helfer erntet ${name}`):''}${j.robo?knopf('robo',n,!!k,`${k?spiel.bild(k):''}Roboter`,false,k?`Samenroboter in ${name}, zieht ${warenname(k).replaceAll('"','')}`:`Samenroboter in ${name}`):''}</span></li>`}).join('')}</ol>`}
 function male(fokus){const g=spiel.g(),geht=beetGeraete(g)&&spiel.beete().length>0;if(!geht)beete=false;if(!geht||!g.besitz.saatrobo)robo=null;
  const rolle=el.querySelector('.rolle')?.scrollTop,quer=el.querySelector('nav')?.scrollLeft,zu='<button id="technikzu" aria-label="Technik schließen">×</button>';
  if(robo!==null){const s=roboSeite(g,robo,art,spiel.bild);art=s.art;el.innerHTML=`<div class="kopf"><button id="technikzurueck" aria-label="Zurück zu den Beeten">‹</button><h2>Samenroboter <small>${spiel.beete().find(([n])=>n===robo)[1]}</small></h2>${zu}</div>${s.html}`}
  else el.innerHTML=`<div class="kopf"><h2>Technik</h2>${geht?`<div class="reiter"><button data-reiter="" aria-pressed="${!beete}">Geräte</button><button data-reiter="1" aria-pressed="${beete}">Beete</button></div>`:''}${zu}</div><div class="rolle">${beete?verteilen(g):geraete(g)}</div>`;
  const r=el.querySelector('.rolle');if(r&&rolle)r.scrollTop=rolle;const nav=el.querySelector('nav');if(nav){nav.scrollLeft=quer||0;nav.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'})}
  (fokus&&el.querySelector(fokus)||el.querySelector('#technikzu')).focus({preventScroll:true})}
 /* Neue Seite: oben anfangen, es sei denn, ein bestimmtes Beet ist gemeint */
 const seite=(fokus,n)=>{male(fokus);const r=el.querySelector('.rolle');r.scrollTop=0;if(n!=null)r.querySelector(`[data-n="${n}"]`)?.scrollIntoView({block:'center'})};
 const zurueck=()=>{const n=robo;robo=null;seite(`[data-robo="${n}"]`,n)};
 el.addEventListener('click',e=>{if(e.target===el)return el.close();const k=e.target.closest('button');if(!k)return;if(k.id==='technikzu')return el.close();if(k.id==='technikzurueck')return zurueck();
  const g=spiel.g(),t=g.technik,d=k.dataset;
  if(d.reiter!==undefined){beete=!!d.reiter;return seite(`[data-reiter="${d.reiter}"]`)}
  if(d.robo){robo=+d.robo;art=roboSorte(g,robo).slice(0,2);return seite('#technikzurueck')}
  if(d.art){art=d.art;return seite(`[data-art="${art}"]`)}
  let f='#technikzurueck';
  if(d.aus){t.aus[d.aus]=!t.aus[d.aus];f=`[data-aus=${d.aus}]`}
  else if(d.schlauch){legeSchlauch(g,+d.schlauch);f=`[data-schlauch="${d.schlauch}"]`}
  else if(d.licht){haenge(g,+d.licht);f=`[data-licht="${d.licht}"]`}
  else if(d.ohne){helferDarf(g,+d.ohne);f=`[data-ohne="${d.ohne}"]`}
  else if(d.sorte){stelleRobo(g,robo,d.sorte);f=`[data-sorte="${d.sorte}"]`}
  else if(k.id==='roboweg')stelleRobo(g,robo,'');
  spiel.geaendert();male(f)});
 /* Zurück oder Escape führt von der Sortenwahl erst wieder zu den Beeten */
 el.addEventListener('cancel',e=>{if(robo!==null){e.preventDefault();zurueck()}});
 /* b: gleich die Liste der Beete zeigen, mit diesem Beet in Sicht */
 return{auf(b){hier=b??null;robo=null;if(b!=null)beete=true;if(!el.open)el.showModal();seite('',hier)}}}
