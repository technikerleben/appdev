/* Technik: Geräte schalten, Tropfschlauch, Lampen und Erntehelfer auf die Beete verteilen */
import {stromplan,roboSorte,haenge,helferDarf,amSchlauch,schlaeuche,legeSchlauch,SCHLAUCHBEETE,WAREN} from './regeln.js';
import {muenzen} from './laden.js';
/* spiel: {g(), beete(): [[Nummer, Name]], geaendert()} */
export function technik(el,spiel){
 const schalter=(name,an,daten,sperr='')=>`<button class="schalter" role="switch" aria-checked="${an}" ${daten} ${sperr}><span>${name}</span><i></i></button>`;
 function male(fokus){const g=spiel.g(),t=g.technik,b=g.besitz,p=stromplan(g),oben=el.querySelector('.beete')?.scrollTop,elektrisch=b.pumpe||b.anzucht||b.helfer||b.saatrobo||t.lampen;
  const geraete=[b.pumpe&&schalter(`Pumpe <small>${WAREN.pumpe.strom} am Tag</small>`,!t.aus.pumpe,'data-aus="pumpe"'),b.mischer&&schalter(`Düngemischer <small>${WAREN.mischer.kompostJeNacht} Kompost</small>`,!t.aus.mischer,'data-aus="mischer"'),b.anzucht&&schalter(`Anzuchtregal <small>${WAREN.anzucht.strom} am Tag</small>`,!t.aus.anzucht,'data-aus="anzucht"'),b.helfer&&schalter(`Erntehelfer <small>${WAREN.helfer.strom} am Tag</small>`,!t.aus.helfer,'data-aus="helfer"')].filter(Boolean).join('');
  const strom=elektrisch||t.solar?`<p class="strom"><b>${p.kosten?`Strom kostet ${muenzen(p.kosten)} am Tag`:'Der Strom kostet gerade nichts'}</b><br>Bedarf ${p.bedarf}${t.solar?`, die Sonne liefert ${p.sonne}`:''}</p>`:'';
  const wahl=(b.schlauch&&!amSchlauch(g,-1))||t.lampen||b.helfer&&!t.aus.helfer;
  const reihen=wahl?spiel.beete().map(([n,name])=>`<li><b>${name}</b>${b.schlauch&&!amSchlauch(g,-1)?`<button data-schlauch="${n}" aria-pressed="${schlaeuche(g).includes(n)}" ${!schlaeuche(g).includes(n)&&schlaeuche(g).length>=SCHLAUCHBEETE?'disabled':''}>Schlauch</button>`:''}${t.lampen?`<button data-licht="${n}" aria-pressed="${t.licht.includes(n)}" ${!t.licht.includes(n)&&t.licht.length>=t.lampen?'disabled':''}>Licht</button>`:''}${roboSorte(g,n)?'<em>Samenroboter</em>':b.helfer&&!t.aus.helfer?`<button data-ohne="${n}" aria-pressed="${!t.ohne.includes(n)}">Helfer</button>`:''}</li>`).join(''):'';
  const info=[b.tonne&&!b.schlauch&&'Die Regentonne ist angeschlossen. Beim Gießen reicht das Wasser für ein zweites Beet.',b.schlauch&&(amSchlauch(g,-1)?'Der Tropfschlauch gießt alle Beete.':`Der Tropfschlauch liegt in ${schlaeuche(g).length} von ${SCHLAUCHBEETE} Beeten.`),b.mischer&&!t.aus.mischer&&'Der Düngemischer düngt jede Nacht das Beet, in dem am meisten wächst.',b.anzucht&&!t.aus.anzucht&&'Das Anzuchtregal braucht nur Strom, wenn du etwas gesät hast.',b.saatrobo&&`Der Samenroboter braucht ${WAREN.saatrobo.strom} am Tag, sobald er ein Beet hat. Das stellst du unter „Samenroboter“ ein.`,b.sortierer&&'Die Sortiermaschine bringt 1 Münze mehr je Stück.',t.lampen&&`${t.lampen===1?(t.licht.length?'Deine Lampe hängt.':'Deine Lampe hängt noch nirgends.'):`${t.licht.length} von ${t.lampen} Lampen hängen.`} Ohne wachsende Pflanzen kostet das Licht keinen Strom.`,b.helfer&&!t.aus.helfer&&'Der Helfer fährt jeden Morgen los und erntet nur in Beeten, in denen „Helfer“ markiert ist. Pflanzen, die Samen ansetzen, lässt er immer stehen. Zum Kreuzen nimm das Beet vorher aus.'].filter(Boolean);
  el.innerHTML=`<div class="kopf"><h2>Technik</h2><button id="technikzu" aria-label="Technik schließen">×</button></div><div class="spalten"><section>${strom}${geraete}${info.map(i=>`<p>${i}</p>`).join('')}</section>${reihen?`<section class="beete"><ol>${reihen}</ol></section>`:''}</div>`;
  if(oben)el.querySelector('.beete').scrollTop=oben;(fokus&&el.querySelector(fokus)||el.querySelector('#technikzu')).focus({preventScroll:true})}
 el.addEventListener('click',e=>{if(e.target===el)return el.close();const k=e.target.closest('button');if(!k)return;if(k.id==='technikzu')return el.close();
  const g=spiel.g(),t=g.technik,d=k.dataset;let f;
  if(d.aus){t.aus[d.aus]=!t.aus[d.aus];f=`[data-aus=${d.aus}]`}
  if(d.schlauch){legeSchlauch(g,+d.schlauch);f=`[data-schlauch="${d.schlauch}"]`}
  if(d.licht){haenge(g,+d.licht);f=`[data-licht="${d.licht}"]`}
  if(d.ohne){helferDarf(g,+d.ohne);f=`[data-ohne="${d.ohne}"]`}
  spiel.geaendert();male(f)});
 return{auf(){male();if(!el.open)el.showModal();male()}}}
