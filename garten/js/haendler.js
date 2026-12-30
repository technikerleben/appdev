/* Raritätenhändler, ohne Grafik. Er steht an manchen Tagen vor der Doppeltür und hat drei Raritäten aus verschiedenen Bereichen dabei.
   g.haendler = {in, ware, weg, gesehen}. in: Nächte bis zum nächsten Besuch, null vor dem ersten.
   ware: Sorten von heute, leer heißt, er ist nicht da. weg: davon schon verkauft. gesehen: Der Spieler war heute schon bei ihm. */
import {ARTEN,RAR,raritaeten} from './sorten.js';
import {buchen} from './zucht.js';
export const SCHWELLE=1000,PAUSE=[5,15],AUSWAHL=3,SAMEN=2;
export const neuerHaendler=()=>({in:null,ware:[],weg:[],gesehen:false});
/* Preis für ein Tütchen mit SAMEN Samen. Teure Arten bleiben auch als Rarität teurer. */
export const rarpreis=k=>100+20*ARTEN[k.slice(0,2)].saat;
const zieh=(l,zufall)=>l.splice(zufall()*l.length|0,1)[0];
/* Drei Bereiche, je eine Sorte. Zuerst kommen Arten, deren Rarität noch fehlt, dann fehlende Größen und Formen. */
export function auslage(g,zufall=Math.random){const arten=Object.keys(RAR),bereiche=[...new Set(arten.map(a=>ARTEN[a].gruppe))],oder=(l,f)=>{const q=l.filter(f);return q.length?q:[...l]};
 return Array.from({length:AUSWAHL},()=>{const b=zieh(bereiche,zufall),l=arten.filter(a=>ARTEN[a].gruppe===b),fehlt=k=>!g.buch[k];
  const a=zieh(oder(oder(l,a=>raritaeten(a).some(fehlt)),a=>raritaeten(a).every(fehlt)),zufall);return zieh(oder(raritaeten(a),fehlt),zufall)})}
/* Jeden Morgen. reich: Der Spieler hatte schon einmal mehr als SCHWELLE Münzen. Ergebnis: true, wenn der Händler heute da ist */
export function haendlerMorgen(g,reich,zufall=Math.random){const h=g.haendler;Object.assign(h,{ware:[],weg:[],gesehen:false});
 if(h.in===null?!reich:--h.in>0)return false;
 h.in=PAUSE[0]+(zufall()*(PAUSE[1]-PAUSE[0]+1)|0);h.ware=auslage(g,zufall);return true}
/* Ist er da und hat noch etwas zu verkaufen? */
export const hatWare=g=>g.haendler.ware.length>g.haendler.weg.length;
export function kaufen(g,k){const h=g.haendler,p=rarpreis(k);if(!h.ware.includes(k)||h.weg.includes(k)||g.geld<p)return false;
 g.geld-=p;h.weg.push(k);g.samen[k]=(g.samen[k]||0)+SAMEN;buchen(g);return true}
