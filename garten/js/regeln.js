/* Spielregeln fürs Gärtnern, ohne Grafik: pflanzen, gießen, ernten, verkaufen, bestellen, Nacht.
   Alles arbeitet auf einem einfachen Datenobjekt g, das im Spielstand gesichert wird. */
import {ARTEN} from './sorten.js';
export const PLAETZE=10,BEETZAHL=6;
export const art=k=>ARTEN[k.slice(0,2)];
export const neuerGarten=()=>({geld:40,samen:{ra010:4,ba010:2,to010:1,sl010:1,ri111:1,da411:1},ernte:{},kiste:{},bestellt:{},paket:{},besitz:{},gegossen:0,beete:Array.from({length:BEETZAHL},()=>Array(PLAETZE).fill(null))});
const plus=(o,k,n=1)=>{o[k]=(o[k]||0)+n;if(o[k]<=0)delete o[k]};
export const anzahl=o=>Object.values(o).reduce((a,b)=>a+b,0);

/* Waren außer Saatgut. bald: noch nicht lieferbar, der Text nennt den Grund. einmal: nur einmal kaufen */
export const WAREN={
 kanne:{rubrik:1,name:'Große Gießkanne',preis:30,text:'Gießt ein ganzes Beet auf einmal statt sechs Pflanzen.',einmal:true},
 schere:{rubrik:1,name:'Gute Gartenschere',preis:45,text:'Kappt zwei Efeustämme auf einem Weg.',bald:'Bald im Sortiment'},
 topf:{rubrik:2,name:'Tontopf',preis:5,text:'Für eine Pflanze, überall aufzustellen.',bald:'Kommt mit der Bauansicht'},
 kuebel:{rubrik:2,name:'Holzkübel',preis:18,text:'Für hohe Pflanzen wie Sonnenblumen.',bald:'Kommt mit der Bauansicht'},
 ampel:{rubrik:2,name:'Hängeampel',preis:22,text:'Hängt am Dachbalken.',bald:'Kommt mit der Bauansicht'},
 tonne:{rubrik:3,name:'Zulauf für die Regentonne',preis:60,text:'Füllt die alte Tonne über Nacht.',bald:'Bald im Sortiment'},
 schlauch:{rubrik:3,name:'Tropfschlauch',preis:90,text:'Gießt sechs Felder jeden Morgen.',bald:'Bald im Sortiment'},
 solar:{rubrik:3,name:'Solaranlage',preis:150,text:'Strom für Pumpe und Pflanzenlicht.',bald:'Kommt, wenn das Dach repariert ist'}};
export const preis=id=>WAREN[id]?.preis??art(id).saat;
export const summe=korb=>Object.entries(korb).reduce((s,[k,n])=>s+preis(k)*n,0);

export const reif=p=>p.tage>=art(p.k).tage;
export const durstig=p=>!reif(p)&&!p.nass;
export const nochTage=p=>Math.max(0,art(p.k).tage-p.tage);
/* Wuchs 0–1 für die Zeichnung. Nach einer Ernte bleibt das Grün stehen, nur die Früchte wachsen nach. */
export function wuchs(p){const a=art(p.k);return p.ernten?.58+.42*Math.min(1,(p.tage-(a.tage-a.abstand))/a.abstand):.14+.86*Math.min(1,p.tage/a.tage)}

export function pflanzen(g,b,i,k){if(g.beete[b][i]||!g.samen[k])return false;plus(g.samen,k,-1);g.beete[b][i]={k,tage:0,nass:false,welk:false,ernten:0};return true}
/* Gießt durstige Pflanzen, nah am angetippten Platz zuerst. Ergebnis: wie viele */
export function giessen(g,b,i=0){const n=g.besitz.kanne?PLAETZE:6,ab=j=>Math.abs(j%5-i%5)+Math.abs((j/5|0)-(i/5|0));
 const l=g.beete[b].map((p,j)=>p&&durstig(p)?j:-1).filter(j=>j>=0).sort((x,y)=>ab(x)-ab(y)).slice(0,n);
 for(const j of l){const p=g.beete[b][j];p.nass=true;p.welk=false}g.gegossen+=l.length;return l.length}
/* Erntet alle reifen Pflanzen derselben Art im Beet */
export function ernten(g,b,i){const q=g.beete[b][i];if(!q||!reif(q))return 0;let n=0;
 g.beete[b].forEach((p,j)=>{if(!p||!reif(p)||p.k.slice(0,2)!==q.k.slice(0,2))return;const a=art(p.k);plus(g.ernte,p.k);n++;if(p.ernten<a.weitere){p.ernten++;p.tage=a.tage-a.abstand;p.nass=false}else g.beete[b][j]=null});return n}
/* Mit dem Erntekorb: alles Reife im Beet, egal welche Art */
export function ernteBeet(g,b){let n=0;for(let i=0;i<PLAETZE;i++)n+=ernten(g,b,i);return n}
export function verkaufen(g){const n=anzahl(g.ernte);for(const k in g.ernte)plus(g.kiste,k,g.ernte[k]);g.ernte={};return n}
export const kistenwert=g=>Object.entries(g.kiste).reduce((s,[k,n])=>s+art(k).erloes*n,0);
export function bestellen(g,korb){const s=summe(korb);if(!s||s>g.geld||Object.keys(korb).some(k=>WAREN[k]?.bald))return false;g.geld-=s;for(const k in korb)plus(g.bestellt,k,korb[k]);return true}
export function auspacken(g){const l=Object.entries(g.paket);for(const[k,n]of l)WAREN[k]?g.besitz[k]=true:plus(g.samen,k,n);g.paket={};return l}
/* Über Nacht: Gegossenes wächst, Trockenes welkt, die Kiste wird bezahlt, das Paket kommt */
export function nacht(g){const r={erloes:kistenwert(g),paket:anzahl(g.bestellt)>0,welk:0,reif:0,geschenk:false};
 for(const b of g.beete)for(const p of b){if(!p||reif(p))continue;if(p.nass){p.tage++;if(reif(p))r.reif++}else{p.welk=true;r.welk++}p.nass=false}
 g.geld+=r.erloes;g.kiste={};for(const k in g.bestellt)plus(g.paket,k,g.bestellt[k]);g.bestellt={};
 /* Niemand bleibt stecken: ohne Geld, Samen, Pflanzen und Ernte liegen zwei Tütchen vor der Tür */
 if(g.geld<3&&!anzahl(g.samen)&&!anzahl(g.ernte)&&!anzahl(g.paket)&&g.beete.every(b=>b.every(p=>!p))){plus(g.paket,'ra010',2);r.geschenk=r.paket=true}
 return r}
