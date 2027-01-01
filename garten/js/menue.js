/* Menü: Spielregeln, Geräusche, Vollbild, Neustart und fünf Speicherstände */
import {ANZAHL,lesen,schreiben,gespeichertIn,unveraendert} from './staende.js';
import {muenzen} from './laden.js';
import {KAPITEL} from './anleitung.js';
import {zeigFilm} from './film.js';
const bild=p=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`;
const VOLL='M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',KLEIN='M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5',VERGL='M12 3v18M3 6h18v12H3zM8 9l-2 3 2 3M16 9l2 3-2 3',JAHR='M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4',FALTER='M12 7v12M12 9q-7-8-9-3t9 7M12 9q7-8 9-3t-9 7M12 13q-7 0-5 5 3 2 5-4M12 13q7 0 5 5-3 2-5-4M12 7l-2-4M12 7l2-4',INTRO='M4 5h16v14H4zM10 9l5 3-5 3z',BUCH='M12 6q-3-2-8-2v14q5 0 8 2 3-2 8-2V4q-5 0-8 2zM12 6v14',NEU='M4 12a8 8 0 1 0 3-6M7 2v5h5';
const DORF='M3 20V11l5-4 5 4v9M13 20v-6l4-3 4 3v6M2 20h20M7 20v-4h2v4M8 7V3h4v2H8';
const kurz=st=>`Tag\u00a0${st.tag} · ${muenzen(st.garten.geld).replace(' ','\u00a0')}`;
const wann=z=>new Date(z).toLocaleString('de-DE',{day:'2-digit',month:'2-digit',year:'2-digit',hour:'2-digit',minute:'2-digit'});

/* Vollbild. Safari kannte es lange nur mit Vorsilbe, das iPhone kennt es für Webseiten gar nicht. */
const seite=document.documentElement,an=seite.requestFullscreen??seite.webkitRequestFullscreen,aus=document.exitFullscreen??document.webkitExitFullscreen;
const geht=!!an&&(document.fullscreenEnabled??document.webkitFullscreenEnabled)!==false,istVoll=()=>!!(document.fullscreenElement??document.webkitFullscreenElement);

/* spiel: {st(), schalte('ton'|'hinter'), wechsle(st oder null für ein neues Spiel), vergleich(), rueckblick(), gaeste(), dorf()} */
export function menue(el,spiel){
 let frage=null,regeln=false,hinweis='';const ablage=localStorage;
 const schalter=(id,name,an)=>`<button id="${id}" class="schalter" role="switch" aria-checked="${an}"><span>${name}</span><i></i></button>`;
 function male(fokus){const st=spiel.st();
  if(frage)el.innerHTML=`<div class="frage"><h2>${frage.titel}</h2><p>${frage.text}</p><div class="paar"><button id="nein">Abbrechen</button><button id="ja">${frage.ja}</button></div></div>`;
  else if(regeln)el.innerHTML=`<div class="kopf"><button id="zurueck" aria-label="Zurück zum Menü">‹</button><h2>Spielregeln</h2><button id="menuezu" aria-label="Menü schließen">×</button></div><div class="regeln">${KAPITEL.map(([t,i])=>`<details name="regeln"><summary>${t}</summary>${i}</details>`).join('')}</div>`;
  else el.innerHTML=`<div class="kopf"><h2>Menü</h2><button id="menuezu" aria-label="Menü schließen">×</button></div><div class="spalten"><section><h3>Geräusche</h3>${schalter('hinter','Hintergrund',st.hinter)}${schalter('ton','Aktionen',st.ton)}<h3 id="hspiel">Spiel</h3><button id="regeln">${bild(BUCH)}<span>Spielregeln</span></button><button id="gbuch">${bild(FALTER)}<span>Gästebuch</span></button>${st.garten.dorf.offen?`<button id="zumdorf">${bild(DORF)}<span>Dorf und Spenden</span></button>`:''}<button id="vergl">${bild(VERGL)}<span>Vorher und nachher</span></button>${st.garten.besitz.brunnen?`<button id="rueck">${bild(JAHR)}<span>Rückblick</span></button>`:''}<button id="intro">${bild(INTRO)}<span>Intro ansehen</span></button><button id="voll" aria-pressed="${istVoll()}" ${geht?'':'disabled'}>${bild(istVoll()?KLEIN:VOLL)}<span>${!geht?'Vollbild geht hier nicht':istVoll()?'Vollbild beenden':'Vollbild'}</span></button><button id="neu">${bild(NEU)}<span>Neu anfangen</span></button></section>
<section><h3>Speicherstände</h3><ol>${Array.from({length:ANZAHL},(_,i)=>{const a=lesen(ablage,i);return`<li><b>${i+1}</b><span>${a?`${kurz(a.st)}<small>${wann(a.zeit)}</small>`:'Leer'}</span>${a?`<button data-laden="${i}" aria-label="Stand ${i+1} laden">Laden</button>`:''}<button data-sichern="${i}" aria-label="In Stand ${i+1} speichern">Speichern</button></li>`}).join('')}</ol><p role="status">${hinweis||`Das laufende Spiel (${kurz(st)}) sichert sich von selbst.`}</p></section></div>`;
  (fokus&&el.querySelector(fokus)||el.querySelector('#nein,#zurueck,#menuezu'))?.focus({preventScroll:true})}
 const fragen=(titel,text,ja,tu,zurueck)=>{frage={titel,text,ja,tu,zurueck};male()};
 function sichere(i){const ok=schreiben(ablage,i,spiel.st());hinweis=ok?`In Stand ${i+1} gespeichert.`:'Speichern hat nicht geklappt. Der Browser lässt hier nichts ablegen.';male(`[data-sichern="${i}"]`)}
 const offen=()=>gespeichertIn(ablage,spiel.st())<0&&!unveraendert(ablage,spiel.st(),spiel.geladen());
 function klick(e){if(e.target===el)return el.close();const b=e.target.closest('button');if(!b)return;const d=b.dataset,st=spiel.st();
  if(frage){const f=frage;frage=null;return b.id==='ja'?f.tu():male(f.zurueck)}
  hinweis='';
  if(b.id==='menuezu')return el.close();
  if(b.id==='vergl'){el.close();return spiel.vergleich()}
  if(b.id==='gbuch'){el.close();return spiel.gaeste()}
  if(b.id==='zumdorf'){el.close();return spiel.dorf()}
  if(b.id==='rueck'){el.close();return spiel.rueckblick()}
  if(b.id==='intro'){el.close();return zeigFilm()}
  if(b.id==='regeln'||b.id==='zurueck'){regeln=b.id==='regeln';male(regeln?'':'#regeln');return void(el.scrollTop=0)}
  if(b.id==='ton'||b.id==='hinter'){spiel.schalte(b.id);return male('#'+b.id)}
  if(b.id==='voll')return void Promise.resolve(istVoll()?aus.call(document):an.call(seite)).catch(()=>{hinweis='Vollbild hat der Browser abgelehnt.';male('#voll')});
  if(b.id==='neu')return fragen('Wirklich neu anfangen?',`Du beginnst wieder an Tag 1. ${offen()?`Dein laufendes Spiel (${kurz(st)}) ist noch in keinem Speicherstand und geht verloren.`:'Dein laufendes Spiel ist gespeichert.'} Die fünf Speicherstände bleiben erhalten.`,'Neu anfangen',()=>spiel.wechsle(null),'#neu');
  if(d.sichern){const i=+d.sichern,a=lesen(ablage,i);return a?fragen(`Stand ${i+1} überschreiben?`,`Bisher liegt dort ${kurz(a.st)}. Neu wäre ${kurz(st)}.`,'Überschreiben',()=>sichere(i),`[data-sichern="${i}"]`):sichere(i)}
  if(d.laden){const i=+d.laden,a=lesen(ablage,i);if(!a)return male();return offen()?fragen(`Stand ${i+1} laden?`,`Dein laufendes Spiel (${kurz(st)}) ist noch in keinem Speicherstand und geht verloren.`,'Trotzdem laden',()=>spiel.wechsle(a.st),`[data-laden="${i}"]`):spiel.wechsle(a.st)}}
 el.addEventListener('click',klick);
 /* Escape bricht erst die Frage ab oder verlässt die Spielregeln, dann schließt es das Menü */
 el.addEventListener('cancel',e=>{if(frage){e.preventDefault();const z=frage.zurueck;frage=null;male(z)}else if(regeln){e.preventDefault();regeln=false;male('#regeln')}});
 /* Ein aufgeklapptes Kapitel beginnt oben im Fenster, auch wenn darüber ein langes zugeht */
 el.addEventListener('toggle',e=>{const d=e.target;if(d.open)d.scrollIntoView({block:d.offsetHeight>el.clientHeight-70?'start':'nearest'})},true);
 for(const n of['fullscreenchange','webkitfullscreenchange'])document.addEventListener(n,()=>{if(el.open&&!frage&&!regeln)male('#voll')});
 return{auf(){frage=null;regeln=false;hinweis='';if(!el.open)el.showModal();male()}}}
