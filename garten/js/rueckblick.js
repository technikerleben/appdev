/* Rückblick und Bilanz nach einem Jahr, ohne Grafik. Gezählt wird in g.bilanz (regeln.js), der Brunnen für die Terrasse ist das Geschenk dazu.
   g.bilanz = {ab, vorher, erloes, honig, obst, lohn, strom, ernte, bester}. ab: Tag, ab dem gezählt wird. vorher: zurückgerechnete Münzen aus der Zeit davor.
   ernte: Stück je Art. bester: höchste Tageseinnahme aus Ernte, Honig und Obst. obst fehlt in älteren Spielständen. */
import {ARTEN,istRar} from './sorten.js';
import {WAREN,neueBilanz,anzahl} from './regeln.js';
import {BEETPREIS,imHaus,ORTE} from './bau.js';
import {PREIS} from './orangerie.js';
import {WAENDE} from './haus.js';
import {gespendet} from './dorf.js';
export const JAHR=365;
/* Was der Garten nachweislich gekostet hat, zu heutigen Preisen: alles, was noch da ist. Samen, Dünger, Tütchen und Strom hinterlassen keine Spur. */
export function anlagewert(st){const g=st.garten;let n=(imHaus(g.orte).length-ORTE.length)*BEETPREIS+(g.orangerie?PREIS:0)+(st.ganz?.length||0)*WAREN.glas.preis+(st.haus?.lack.length||0)*WAREN.lack.preis;
 for(const k in WAREN){const w=WAREN[k],da=w.zaehlt?g.technik[w.zaehlt]||0:w.menge?g.material[k]||0:+!!g.besitz[k];n+=(da+(g.bestellt[k]||0)+(g.paket[k]||0))*w.preis}return n}
/* Für Gärten aus der Zeit vor dem Zählwerk: Was da ist, muss verdient worden sein, abzüglich des Startgelds. Das ist eine Untergrenze. */
export const nachtrag=(st,startgeld)=>({...neueBilanz(),ab:st.tag,vorher:st.tag>1?Math.max(0,st.garten.geld+anlagewert(st)-startgeld):0});
/* Nach 365 vollen Tagen, also am Morgen von Tag 366. Ältere Gärten bekommen es beim nächsten Mal. */
export const faellig=st=>st.tag>JAHR&&!st.garten.besitz.brunnen;
/* Danach wird sieben Tage lang gefeiert. g.fest ist der erste Tag davon */
export const FESTTAGE=7,festRest=st=>st.garten.fest?Math.max(0,st.garten.fest+FESTTAGE-st.tag):0;
export function rueckblick(st){const g=st.garten,b=g.bilanz,buch=Object.keys(g.buch),arten=Object.entries(b.ernte).sort((p,q)=>q[1]-p[1]);
 return{tage:st.tag-1,ab:b.ab,vorher:b.vorher,gesamt:b.vorher+b.erloes+b.honig+(b.obst||0)+b.lohn,erloes:b.erloes,honig:b.honig,obst:b.obst||0,baeume:Object.keys(g.wiese?.baeume??{}).length,lohn:b.lohn,strom:b.strom,bester:b.bester,geld:g.geld,
  geerntet:anzahl(b.ernte),liebling:arten[0]?[ARTEN[arten[0][0]].name,arten[0][1]]:null,gegossen:g.gegossen,
  sorten:buch.length,gezuechtet:buch.filter(k=>g.buch[k].e).length,raritaeten:buch.filter(istRar).length,
  efeu:st.efeu.filter(z=>z==='weg').length,scheiben:st.ganz.length,waende:st.haus.lack.length,alleWaende:Object.keys(WAENDE).length,beete:g.beete.length,orangerie:g.orangerie?.rest===0,gespendet:gespendet(g)}}
