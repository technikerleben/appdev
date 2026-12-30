/* Umzug auf die eigene Adresse. Browser trennen Spielstände nach Adresse, deshalb reisen sie im Teil des Links hinter #,
   den der Browser nie an einen Server schickt. Die alte Adresse behält alles. Ohne Grafik, mit Tests. */
import {ANZAHL,fach} from './staende.js';
export const ALTE='appdev-pi.vercel.app',NEUE='das-alte-gewaechshaus.vercel.app';
const LAUF='gewaechshaus_2',GANZ_ALT='gewaechshaus_ecke_1',MARKE='#umzug=';
const FAECHER=[LAUF,...Array.from({length:ANZAHL},(_,i)=>fach(i))];
const les=t=>{try{return JSON.parse(t)}catch{return null}};
const gut=(k,t)=>{const a=les(t);return typeof t==='string'&&(k===LAUF?Array.isArray(a?.efeu):Array.isArray(a?.st?.efeu)&&!!a.st.garten)};
/* Alle lesbaren Stände einer Adresse als {Fach: Text} */
export function sammeln(ablage){const p={};for(const k of FAECHER){const t=ablage.getItem(k)??(k===LAUF?ablage.getItem(GANZ_ALT):null);if(gut(k,t))p[k]=t}return p}
export const leer=p=>!Object.keys(p).length,gleich=(a,b)=>FAECHER.every(k=>a[k]===b[k]);
/* „dein laufender Garten (Tag 72) und 3 Speicherstände“ */
export function inhalt(p){const n=Object.keys(p).filter(k=>k!==LAUF).length,l=[];if(p[LAUF])l.push(`der laufende Garten (Tag\u00a0${+les(p[LAUF]).tag||1})`);if(n)l.push(n===1?'ein Speicherstand':`${n} Speicherstände`);return l.join(' und ')}
const durch=(b,s)=>new Response(new Blob([b]).stream().pipeThrough(s)).arrayBuffer();
export async function packen(p){const u=new Uint8Array(await durch(JSON.stringify(p),new CompressionStream('deflate-raw')));let s='';for(const b of u)s+=String.fromCharCode(b);return MARKE+btoa(s).replaceAll('+','-').replaceAll('/','_').replaceAll('=','')}
/* null: kein Umzug oder unterwegs beschädigt */
export async function auspacken(hash){if(!hash.startsWith(MARKE))return null;
 try{const s=atob(hash.slice(MARKE.length).replaceAll('-','+').replaceAll('_','/')),a=JSON.parse(new TextDecoder().decode(await durch(Uint8Array.from(s,c=>c.charCodeAt(0)),new DecompressionStream('deflate-raw')))),p={};
  for(const k of FAECHER)if(gut(k,a?.[k]))p[k]=a[k];return leer(p)?null:p}catch{return null}}
/* Ersetzt alles durch das Mitgebrachte. Klappt ein Fach nicht, liegt danach wieder der alte Inhalt da. */
export function einziehen(ablage,p){const vorher=FAECHER.map(k=>ablage.getItem(k)),lege=(k,t)=>t==null?ablage.removeItem(k):ablage.setItem(k,t);
 try{for(const k of FAECHER)lege(k,p[k]);return true}catch{for(const k of FAECHER)ablage.removeItem(k);FAECHER.forEach((k,i)=>{if(vorher[i]!==null)lege(k,vorher[i])});return false}}

/* Fenster mit einem oder zwei Knöpfen. Ergebnis: true beim ersten Knopf, sonst false */
function frage(titel,text,ja,nein){const d=document.getElementById('umzug');d.innerHTML='<h2></h2><p></p><button class="zettel"></button><button class="zettel"></button>';
 const[h,p,a,b]=d.children;h.textContent=titel;p.textContent=text;a.textContent=ja;b.textContent=nein??'';b.hidden=!nein;d.returnValue='';a.onclick=()=>d.close('ja');b.onclick=()=>d.close();d.showModal();
 return new Promise(f=>d.addEventListener('close',()=>f(d.returnValue==='ja'),{once:true}))}
/* Vor dem Lesen des Spielstands aufrufen */
export async function ankunft(ablage){if(!location.hash.startsWith(MARKE))return;const p=await auspacken(location.hash);
 history.replaceState(history.state,'',location.pathname+location.search);
 if(!p)return void await frage('Der Umzug hat nicht geklappt','Die Spielstände kamen nicht vollständig an. Unter der alten Adresse ist alles noch da. Öffne sie und versuch es noch einmal.','Verstanden');
 let da;try{da=sammeln(ablage)}catch{da={}}
 if(gleich(da,p))return;
 if(!leer(da)&&!await frage('Hier wächst schon ein Garten',`Hier liegt schon ${inhalt(da)}. Mitgebracht hast du: ${inhalt(p)}. Ersetzen löscht alles, was bisher hier liegt.`,'Durch das Mitgebrachte ersetzen','Behalten, was hier liegt'))return;
 let ok=false;try{ok=einziehen(ablage,p)}catch{}
 await(ok?frage('Willkommen im neuen Zuhause',`Mitgekommen ist: ${inhalt(p)}. Spiel ab jetzt am besten nur noch hier und leg dir ein neues Lesezeichen an.`,'Weiterspielen'):frage('Der Umzug hat nicht geklappt','Der Browser legt hier gerade nichts ab. Unter der alten Adresse ist alles noch da.','Verstanden'))}
/* Nur unter der alten Adresse: bei jedem Start den Umzug anbieten */
export async function aufbruch(ablage){if(location.hostname!==ALTE)return;let p;try{p=sammeln(ablage)}catch{p={}}
 const mit=leer(p)?'':` Mit kommt: ${inhalt(p)}. Hier bleibt alles als Kopie liegen.`;
 if(!await frage('Das Gewächshaus ist umgezogen',`Es steht jetzt unter ${NEUE}.${mit}`,leer(p)?'Zur neuen Adresse':'Mit allen Spielständen umziehen','Noch hier spielen'))return;
 try{location.assign(`https://${NEUE}/${leer(p)?'':await packen(p)}`)}catch{await frage('Der Umzug hat nicht geklappt','Dieser Browser kann die Spielstände nicht einpacken. Bitte aktualisiere ihn und versuch es noch einmal.','Verstanden')}}
