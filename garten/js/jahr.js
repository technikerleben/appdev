/* Fenster zum Rückblick nach 365 Tagen. Die Zahlen kommen aus rueckblick.js */
import {rueckblick,FESTTAGE} from './rueckblick.js';
import {buchkopf} from './buch.js';
const z=n=>n.toLocaleString('de-DE'),mz=n=>n===1?'1 Münze':`${z(n)} Münzen`;
/* spiel: {st(), bild(k), hin(), zeige(buch)} */
export function jahresfenster(el,spiel){
 el.addEventListener('click',e=>{const b=e.target.closest('button');if(e.target===el||b?.id==='jahrzu')return el.close();if(b?.id==='zumbrunnen'){el.close();spiel.hin()}const z=b?.dataset.buch;if(z&&z!=='jahr'){el.close();spiel.zeige(z)}});
 return{auf(geschenk){const r=rueckblick(spiel.st()),alt=r.ab>1,zeile=(n,t)=>`<li><b>${n}</b> ${t}</li>`,
   posten=[[`Ernte`,r.erloes],['Honig',r.honig],...(r.obst?[['Obst von der Streuobstwiese',r.obst]]:[]),['Lohn für neue Sorten',r.lohn]];
  /* Am Geburtstag steht der Titel allein, später ist der Rückblick eines der drei Bücher */const titel=`<h2>${z(r.tage)} Tage im alten Gewächshaus</h2>`;
  el.innerHTML=`${geschenk?`<div class="kopf">${titel}<button id="jahrzu" aria-label="Rückblick schließen">×</button></div>`:buchkopf(spiel.st().garten,'jahr','jahrzu')+titel}
<div class="geschenk">${spiel.bild('brunnen')}<div><p>${geschenk?`<b>Ein Geschenk für dich:</b> Auf deiner Terrasse plätschert jetzt ein kleiner Brunnen. Und weil Geburtstag ist, bleibt der Garten ${FESTTAGE===7?'eine Woche':FESTTAGE+' Tage'} lang geschmückt.`:'Der Brunnen auf der Terrasse erinnert an dein erstes Jahr.'}</p><button id="zumbrunnen">Zum Brunnen gehen</button></div></div>
<div class="spalten"><section><h3>Deine Bilanz</h3><p class="summe">${alt?'Mindestens ':''}<b>${mz(r.gesamt)}</b> erwirtschaftet</p>
<table>${alt?`<tr><td>Bis Tag ${z(r.ab)}, geschätzt</td><td>${z(r.vorher)}</td></tr>`:''}${posten.map(([t,n])=>`<tr><td>${t}</td><td>${z(n)}</td></tr>`).join('')}<tr><td>Für Strom bezahlt</td><td>${r.strom?'−':''}${z(r.strom)}</td></tr><tr><td>Bester Tag</td><td>${z(r.bester)}</td></tr><tr><td>Heute im Beutel</td><td>${z(r.geld)}</td></tr></table>
${alt?`<p class="klein">Mitgezählt wird erst seit Tag ${z(r.ab)}. Die Zeit davor ist aus deinem Geld und deinen Anschaffungen zurückgerechnet. Was du damals für Samen, Dünger und Strom ausgegeben hast, fehlt darin.</p>`:''}</section>
<section><h3>Das hast du geschafft</h3><ul>${[
   zeile(z(r.efeu),r.efeu===1?'Efeuplatz freigelegt':'Efeuplätze freigelegt'),r.scheiben&&zeile(z(r.scheiben),r.scheiben===1?'Scheibe ersetzt':'Scheiben ersetzt'),r.waende&&(r.waende===r.alleWaende?zeile('Alle',`${r.alleWaende} Wände gestrichen`):zeile(r.waende,`von ${r.alleWaende} Wänden gestrichen`)),
   zeile(z(r.beete),r.orangerie?'Beete angelegt, samt eigener Orangerie':'Beete angelegt'),r.baeume&&zeile(z(r.baeume),r.baeume===1?'Obstbaum auf der Streuobstwiese':'Obstbäume auf der Streuobstwiese'),r.geerntet&&zeile(z(r.geerntet),`Pflanzen geerntet${alt?` seit Tag ${z(r.ab)}`:''}${r.liebling?`, am häufigsten ${r.liebling[0]} (${z(r.liebling[1])})`:''}`),
   r.gegossen&&zeile(z(r.gegossen),'Pflanzen von Hand gegossen'),zeile(z(r.sorten),'Sorten im Samenbuch'),r.gezuechtet&&zeile(z(r.gezuechtet),'davon selbst gezüchtet'),r.raritaeten&&zeile(z(r.raritaeten),r.raritaeten===1?'Rarität gesammelt':'Raritäten gesammelt'),r.gespendet&&zeile(z(r.gespendet),'Münzen ans Dorf gespendet')].filter(Boolean).join('')}</ul></section></div>`;
  if(!el.open)el.showModal();el.scrollTop=0;el.querySelector(geschenk?'#zumbrunnen':'#jahrzu').focus({preventScroll:true})}}}
