/* Introvideo und Startbildschirm. Der Startbildschirm erscheint nur beim allerersten Öffnen, danach geht es immer direkt ins Spiel. */
import {ruhe} from './ton.js';
const MARKE='gewaechshaus_intro';
/* Frisch ist der Browser, solange kein Fach des Spiels darin liegt. Wer gerade umzieht, bringt seinen Garten mit. */
export function frisch(ablage,hash=''){if(hash.startsWith('#umzug='))return false;try{return!Object.keys(ablage).some(k=>k.startsWith('gewaechshaus'))}catch{return false}}
export const laeuft=()=>document.getElementById('film').open;
export function zeigFilm(){const d=document.getElementById('film'),v=d.querySelector('video'),p=d.querySelector('p');if(d.open)return;
 p.textContent='Das Intro lädt …';v.src=`film/${innerHeight>innerWidth?'hoch':'quer'}.mp4`;ruhe(true);d.showModal();
 v.onplaying=()=>{p.textContent=''};v.onended=()=>d.close();v.onerror=()=>{if(d.open)p.textContent='Das Intro lässt sich gerade nicht abspielen.'};
 v.play().catch(()=>{})}
if(typeof document!=='undefined'){const film=document.getElementById('film'),start=document.getElementById('start'),v=film.querySelector('video');
 film.querySelector('button').onclick=()=>film.close();
 film.addEventListener('close',()=>{v.pause();v.onerror=null;v.removeAttribute('src');v.load();ruhe(false)});
 let ablage=null;try{ablage=localStorage}catch{}
 /* Sofort merken, nicht erst beim Schließen: Lädt die Seite dazwischen neu, käme der Startbildschirm sonst wieder */
 const merke=()=>{try{ablage.setItem(MARKE,'1')}catch{}};
 document.getElementById('spielen').onclick=()=>{merke();start.close()};document.getElementById('introauf').onclick=()=>{merke();zeigFilm()};
 start.addEventListener('close',merke);
 if(ablage&&frisch(ablage,location.hash))start.showModal()}
