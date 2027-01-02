/* Orangerie, der zweite Flügel hinter der alten Tür, ohne Grafik: Auftrag, Bauzeit, Wärmepumpe und welche Pflanze wohin darf.
   g.orangerie ist null oder {rest: Nächte bis zur Fertigstellung}. Bei 0 steht sie, und ihre Beete hängen hinten an g.beete und g.orte.
   Welches Beet im Warmen steht, sagt allein sein Ort (z < 0, siehe bau.js). */
import {ARTEN} from './sorten.js';
import {TROPENORTE,imWarmen as ortWarm} from './bau.js';
export const PREIS=10000,BAUTAGE=7,WAERME=40; /* WAERME: Strom der Wärmepumpe am Tag */
/* Was nach jeder Nacht dazugekommen ist, Tag 1 bis 7 */
export const BAUTEXT=['Der Platz hinter der alten Tür ist geräumt, und das Fundament liegt.','Der Boden ist gefliest, und der Sockel ist gemauert.','Die Pfeiler und Fensterbögen stehen.','Der Dachstuhl sitzt.','Das Glas ist eingesetzt.','Draußen steht die Wärmepumpe, drinnen die neue Heizung.','Die Orangerie ist fertig! Tippe auf die alte Tür, um hineinzugehen.'];
export const tropisch=k=>ARTEN[k.slice(0,2)].gruppe==='Tropen';
export const imWarmen=(g,b)=>ortWarm(g.orte[b]);
/* Tropenpflanzen wachsen nur in der Orangerie, alle anderen nur im Gewächshaus */
export const passt=(g,b,k)=>tropisch(k)===imWarmen(g,b);
export const fertig=g=>g.orangerie?.rest===0;
/* Warum kann man sie gerade nicht bauen? Leer heißt: es kann losgehen. tuer: Die alte Tür ist repariert */
export function hindernis(g,tuer){return g.orangerie?'Die Orangerie ist schon bestellt.':!tuer?'Der Weg führt durch die alte Tür in der Rückwand. Sie muss zuerst repariert sein.':g.geld<PREIS?`Dir fehlen noch ${(PREIS-g.geld).toLocaleString('de-DE')} Münzen.`:''}
export function beauftragen(g,tuer){if(hindernis(g,tuer))return false;g.geld-=PREIS;g.orangerie={rest:BAUTAGE};return true}
/* Eine Nacht auf der Baustelle. Ergebnis: Text zum Fortschritt oder '' */
export function bauNacht(g){const o=g.orangerie;if(!o?.rest)return'';if(!--o.rest)for(const q of TROPENORTE){g.orte.push([...q]);g.beete.push(Array(g.beete[0].length).fill(null))}return BAUTEXT[BAUTAGE-1-o.rest]}
/* Die Wärmepumpe läuft immer, solange sie eingeschaltet ist, auch bei leeren Beeten. So stimmt der Gesamtstrom mit dem überein, was am Schalter steht */
export const heizt=g=>fertig(g)&&!g.technik.aus.waerme;
