/* Fenster des Raritätenhändlers. Die Regeln stehen in haendler.js */
import {ARTEN,beschreibe} from './sorten.js';
import {rarpreis,kaufen,hatWare,SAMEN,PAUSE} from './haendler.js';
import {muenzen} from './laden.js';
/* spiel: {g(), bild(k), gekauft(k)} */
export function haendlerFenster(el,spiel){
 function male(fokus){const g=spiel.g(),h=g.haendler;
  const karte=k=>{const[art,...merkmale]=beschreibe(k).split(', '),a=ARTEN[k.slice(0,2)],p=rarpreis(k),weg=h.weg.includes(k),fehlt=p-g.geld;
   return`<article class="${weg?'weg':''}">${spiel.bild(k)}<div><small>${a.gruppe}</small><b>${art}</b><p>${merkmale.join(', ')}</p></div>${weg?'<em>Im Beutel</em>':`<button data-kauf="${k}" ${fehlt>0?'disabled':''} aria-label="${art}, ${merkmale.join(', ')}, für ${muenzen(p)} kaufen">${fehlt>0?`${muenzen(p)}<small>Es fehlen ${fehlt}</small>`:`Kaufen<small>${muenzen(p)}</small>`}</button>`}</article>`};
  el.innerHTML=`<div class="kopf"><h2>Raritätenhändler</h2><button id="auslagezu" aria-label="Raritätenhändler schließen">×</button></div><div class="gruss">${spiel.bild('haendler')}<p>${hatWare(g)?`„Drei Farben, die du in keinem Laden findest! In jedem Tütchen sind ${SAMEN===2?'zwei':SAMEN} Samen.“`:'„Alles verkauft! So ein Tag ist mir der liebste.“'}</p></div><div class="stuecke">${h.ware.map(karte).join('')}</div><p role="status">Du hast ${muenzen(g.geld)}. Er bleibt bis heute Abend und kommt in ${PAUSE[0]} bis ${PAUSE[1]} Tagen wieder.</p>`;
  (fokus&&el.querySelector('[data-kauf]:not(:disabled)')||el.querySelector('#auslagezu')).focus({preventScroll:true})}
 el.addEventListener('click',e=>{if(e.target===el)return el.close();const b=e.target.closest('button');if(!b)return;if(b.id==='auslagezu')return el.close();
  const k=b.dataset.kauf;if(k&&kaufen(spiel.g(),k)){spiel.gekauft(k);male(true)}});
 return{auf(){if(!spiel.g().haendler.ware.length)return;spiel.g().haendler.gesehen=true;male();if(!el.open)el.showModal();male()}}}
