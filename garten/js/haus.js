/* Regeln fürs Renovieren, ohne Grafik: Scheiben putzen, Streben streichen, alte Tür reparieren.
   h = st.haus = {sauber, lack, tuer}. sauber: geputzte Felder. lack: gestrichene Wände. tuer: repariert. Alte Spielstände haben noch ein Feld offen, es zählt nicht mehr.
   Kennungen nie ändern, sie stehen in den Spielständen. */
import {selten} from './sorten.js';
import {buchen} from './zucht.js';
export const neuesHaus=()=>({sauber:[],lack:[],tuer:false});
/* Felder sind die Efeuplätze (Zahl) oder die ganze Wand (Buchstabe). dach und die Wand teilen sich Lack und Sauberkeit. */
export const TUERFELD=2,WAENDE={
 z:{felder:[0,1,2,6,7,8],dach:'dn'},x:{felder:[3,4,9]},o:{felder:['o']},s:{felder:['s'],dach:'ds'},
 pw:{felder:['pw'],dach:'pdw'},po:{felder:['po'],dach:'pdo'},pf:{felder:['pf']}};
export const FELDER=Object.values(WAENDE).flatMap(w=>w.felder);
/* Zu welcher Wand gehört dieses Stück? Dachflächen zählen zu der Wand, auf der sie liegen */
export const wandVon=n=>WAENDE[n]?n:Object.keys(WAENDE).find(k=>WAENDE[k].dach===n);
const bewachsen=(efeu,f)=>typeof f==='number'&&efeu[f]!=='weg';
export const rostfrei=(efeu,n)=>!WAENDE[n].felder.some(f=>bewachsen(efeu,f));
/* Was ist an diesem Feld zu tun? 'efeu', 'putzen', 'streichen', 'lack' (es fehlt Lack), 'warten' (anderswo an der Wand noch Efeu) oder '' */
export function aufgabe(h,efeu,material,n,f){if(bewachsen(efeu,f))return'efeu';if(!h.sauber.includes(f))return'putzen';if(h.lack.includes(n))return'';return!rostfrei(efeu,n)?'warten':material.lack?'streichen':'lack'}
/* Gibt es an dieser Wand noch etwas zu tun, das nicht der Efeu erledigt? */
export const offen=(h,efeu,n)=>!h.lack.includes(n)||WAENDE[n].felder.some(f=>!h.sauber.includes(f)&&!bewachsen(efeu,f));
export function putzen(h,f){if(h.sauber.includes(f))return false;h.sauber.push(f);return true}
export function streichen(h,material,n){if(h.lack.includes(n)||!material.lack)return false;if(!--material.lack)delete material.lack;h.lack.push(n);return true}
/* Neue Scharniere dran, die Tür schwingt auf. In der Blechdose dahinter liegen seltene Samen. Ergebnis: ihre Kennungen */
export const DOSE=3;
export function tuerReparieren(h,g,zufall){if(h.tuer||!g.besitz.scharnier)return null;h.tuer=true;const l=Array.from({length:DOSE},()=>selten(zufall));for(const k of l)g.samen[k]=(g.samen[k]||0)+1;buchen(g);return l}
/* So viele Dosen Lack haben noch eine Wand vor sich. vorrat: was schon da oder bestellt ist */
export const lackBedarf=(h,vorrat=0)=>Math.max(0,restLack(h)-vorrat);
/* Wo an dieser gestrichenen Wand fehlt noch Glasputz? Ein Satz, oder '' */
export function wandRest(h,n){const l=WAENDE[n].felder.filter(f=>!h.sauber.includes(f));return!l.length?'':l.every(f=>f===TUERFELD)?'Hier ist alles schön. Nur das Glas der alten Tür ist noch schmutzig.':'Hier ist alles schön. Ein Stück weiter an dieser Wand ist das Glas noch schmutzig.'}
export const restPutzen=h=>FELDER.filter(f=>!h.sauber.includes(f)).length,restLack=h=>Object.keys(WAENDE).filter(n=>!h.lack.includes(n)).length;
