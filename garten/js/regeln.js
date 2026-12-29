/* Spielregeln fürs Gärtnern, ohne Grafik: pflanzen, gießen, ernten, verkaufen, bestellen, Nacht.
   Alles arbeitet auf einem einfachen Datenobjekt g, das im Spielstand gesichert wird. */
import {ARTEN,selten} from './sorten.js';
import {ORTE} from './bau.js';
import {buchen,reifen} from './zucht.js';
export const PLAETZE=10,BEETZAHL=6;
export const art=k=>ARTEN[k.slice(0,2)];
export const neuerGarten=()=>({geld:40,samen:{ra010:4,ba010:2,to010:1,sl010:1,ri111:1,da411:1},ernte:{},kiste:{},bestellt:{},paket:{},besitz:{},material:{},heil:false,gegossen:0,geduengt:[],gruen:0,buch:{},kreuz:[],leer:0,orte:ORTE.map(o=>[...o]),beete:Array.from({length:BEETZAHL},()=>Array(PLAETZE).fill(null))});
const plus=(o,k,n=1)=>{o[k]=(o[k]||0)+n;if(o[k]<=0)delete o[k]};
export const anzahl=o=>Object.values(o).reduce((a,b)=>a+b,0);

/* Waren außer Saatgut. bald: noch nicht lieferbar, der Text nennt den Grund. einmal: nur einmal kaufen. menge: Verbrauchsware, landet im Material. kompost: kostet zusätzlich Kompost */
export const WAREN={
 tuete:{rubrik:0,name:'Über\u00adraschungs\u00adtütchen',preis:8,text:'Ein Samen einer seltenen Sorte, die es sonst nicht zu kaufen gibt.'},
 kanne:{rubrik:1,name:'Große Gießkanne',preis:30,text:'Gießt ein ganzes Beet auf einmal statt sechs Pflanzen.',einmal:true},
 schere:{rubrik:1,name:'Gute Gartenschere',preis:45,text:'Kappt zwei Efeustämme auf einem Weg.',einmal:true},
 glas:{rubrik:1,name:'Fensterglas mit Kitt',preis:8,text:'Ersetzt eine kaputte Scheibe. Dazu brauchst du das Kittmesser.',menge:true},
 duenger:{rubrik:1,name:'Dünger',preis:5,kompost:3,text:'Ein Beet wächst über Nacht doppelt so weit. Wird mit deinem Kompost gemischt.',menge:true},
 topf:{rubrik:2,name:'Tontopf',preis:5,text:'Für eine Pflanze, überall aufzustellen.',bald:'Kommt mit der Bauansicht'},
 kuebel:{rubrik:2,name:'Holzkübel',preis:18,text:'Für hohe Pflanzen wie Sonnenblumen.',bald:'Kommt mit der Bauansicht'},
 ampel:{rubrik:2,name:'Hängeampel',preis:22,text:'Hängt am Dachbalken.',bald:'Kommt mit der Bauansicht'},
 tonne:{rubrik:3,name:'Zulauf für die Regentonne',preis:800,text:'Füllt die alte Tonne über Nacht.',bald:'Bald im Sortiment'},
 schlauch:{rubrik:3,name:'Tropfschlauch',preis:1400,text:'Gießt sechs Felder jeden Morgen.',bald:'Bald im Sortiment'},
 solar:{rubrik:3,name:'Solaranlage',preis:2800,text:'Strom für Pumpe und Pflanzenlicht.',bald:'Kommt, wenn das Dach repariert ist'}};
export const preis=id=>WAREN[id]?.preis??art(id).saat;
export const summe=korb=>Object.entries(korb).reduce((s,[k,n])=>s+preis(k)*n,0);

export const kompostpreis=korb=>Object.entries(korb).reduce((s,[k,n])=>s+(WAREN[k]?.kompost||0)*n,0);

export const reif=p=>p.tage>=art(p.k).tage;
export const durstig=p=>!reif(p)&&!p.nass;
/* Ausreifen für Samen: p.reift zählt die Nächte herunter. So lange lassen Ernte und Korb die Pflanze stehen. */
export const REIFEZEIT=2,SAMEN=2;
export const erntereif=p=>reif(p)&&!p.reift;
/* Schaltet das Ausreifen an oder wieder aus. Ergebnis: true, wenn die Pflanze jetzt Samen ansetzt */
export function ausreifen(g,b,i){const p=g.beete[b][i];if(!p||!reif(p))return false;if(p.reift){delete p.reift;return false}p.reift=REIFEZEIT;return true}
export const nochTage=p=>Math.max(0,art(p.k).tage-p.tage);
/* Wuchs 0–1 für die Zeichnung. Nach einer Ernte bleibt das Grün stehen, nur die Früchte wachsen nach. */
export function wuchs(p){const a=art(p.k);return p.ernten?.58+.42*Math.min(1,(p.tage-(a.tage-a.abstand))/a.abstand):.14+.86*Math.min(1,p.tage/a.tage)}

export function pflanzen(g,b,i,k){if(g.beete[b][i]||!g.samen[k])return false;plus(g.samen,k,-1);g.beete[b][i]={k,tage:0,nass:false,welk:false,ernten:0};return true}
/* Gießt durstige Pflanzen, nah am angetippten Platz zuerst. Ergebnis: wie viele */
export function giessen(g,b,i=0){const n=g.besitz.kanne?PLAETZE:6,ab=j=>Math.abs(j%5-i%5)+Math.abs((j/5|0)-(i/5|0));
 const l=g.beete[b].map((p,j)=>p&&durstig(p)?j:-1).filter(j=>j>=0).sort((x,y)=>ab(x)-ab(y)).slice(0,n);
 for(const j of l){const p=g.beete[b][j];p.nass=true;p.welk=false}g.gegossen+=l.length;return l.length}
/* Erntet alle reifen Pflanzen derselben Art im Beet */
export function ernten(g,b,i){const q=g.beete[b][i];if(!q||!erntereif(q))return 0;let n=0;
 g.beete[b].forEach((p,j)=>{if(!p||!erntereif(p)||p.k.slice(0,2)!==q.k.slice(0,2))return;const a=art(p.k);plus(g.ernte,p.k);n++;if(p.ernten<a.weitere){p.ernten++;p.tage=a.tage-a.abstand;p.nass=false}else{g.beete[b][j]=null;g.gruen++}});return n}
/* Mit dem Erntekorb: alles Reife im Beet, egal welche Art */
export function ernteBeet(g,b){let n=0;for(let i=0;i<PLAETZE;i++)n+=ernten(g,b,i);return n}
/* Das Grün von je vier abgeernteten Pflanzen ergibt einen Kompost. Ergebnis: wie viel neu dazukommt */
export function kompostieren(g){const n=g.gruen/4|0;g.gruen%=4;return n}
/* Gedüngt wächst ein Beet in der nächsten Nacht zwei Tage statt einem, sofern es gegossen ist */
export const waechst=(g,b)=>g.beete[b].some(p=>p&&!reif(p));
export function duengen(g,b){if(!g.material.duenger||g.geduengt.includes(b)||!waechst(g,b))return false;plus(g.material,'duenger',-1);g.geduengt.push(b);return true}
export function verkaufen(g){const n=anzahl(g.ernte);for(const k in g.ernte)plus(g.kiste,k,g.ernte[k]);g.ernte={};return n}
export const kistenwert=g=>Object.entries(g.kiste).reduce((s,[k,n])=>s+(art(k).erloes+(g.heil?1:0))*n,0);
/* kompost: Vorrat des Spielers. Abziehen muss ihn der Aufrufer */
export function bestellen(g,korb,kompost=0){const s=summe(korb);if(!s||s>g.geld||kompostpreis(korb)>kompost||Object.keys(korb).some(k=>WAREN[k]?.bald))return false;g.geld-=s;for(const k in korb)plus(g.bestellt,k,korb[k]);return true}
export function auspacken(g,zufall){const p={...g.paket};for(let i=p.tuete||0;i-->0;)plus(p,selten(zufall));delete p.tuete;const l=Object.entries(p);for(const[k,n]of l)WAREN[k]?.menge?plus(g.material,k,n):WAREN[k]?g.besitz[k]=true:plus(g.samen,k,n);g.paket={};buchen(g);return l}
/* Über Nacht: Gegossenes wächst, Trockenes welkt, die Kiste wird bezahlt, das Paket kommt */
export function nacht(g,zufall=Math.random){const r={erloes:kistenwert(g),paket:anzahl(g.bestellt)>0,welk:0,reif:0,geschenk:false,samen:[],kreuz:reifen(g,zufall)};
 g.beete.forEach((b,i)=>{const schub=g.geduengt.includes(i)?2:1;let gewirkt=false;for(const p of b){if(!p)continue;if(reif(p)){/* Ausgereift: Die Pflanze gibt ihre Samen und macht Platz */if(p.reift&&!--p.reift){plus(g.samen,p.k,SAMEN);r.samen.push(p.k);b[b.indexOf(p)]=null;g.gruen++}continue}if(p.nass){p.tage=Math.min(art(p.k).tage,p.tage+schub);gewirkt=true;if(reif(p))r.reif++}else{p.welk=true;r.welk++}p.nass=false}
  /* Ohne Wasser bleibt der Dünger für die nächste Nacht liegen */
  if(gewirkt)g.geduengt=g.geduengt.filter(j=>j!==i)});
 g.geld+=r.erloes;g.kiste={};for(const k in g.bestellt)plus(g.paket,k,g.bestellt[k]);g.bestellt={};
 /* Niemand bleibt stecken: ohne Geld, Samen, Pflanzen und Ernte liegen zwei Tütchen vor der Tür */
 if(g.geld<3&&!anzahl(g.samen)&&!anzahl(g.ernte)&&!anzahl(g.paket)&&g.beete.every(b=>b.every(p=>!p))){plus(g.paket,'ra010',2);r.geschenk=r.paket=true}
 return r}

/* Giersch wächst auf Bodenfeldern [x,z] in drei Flecken. Zustand je Feld: 0 bewachsen, -1 frei.
   Reihenfolge nie ändern, nur hinten ergänzen. Unter MESSERFELD liegt das Kittmesser. */
export const GIERSCH=[[0,7],[1,7],[2,7],[3,7],[4,7],[4,6],[7,1],[8,1],[7,2],[8,2],[8,3],[9,7],[10,7],[11,7]],MESSERFELD=9;
const FLECK=[0,0,0,0,0,0,1,1,1,1,1,2,2,2],abstand=(i,j)=>Math.hypot(GIERSCH[i][0]-GIERSCH[j][0],GIERSCH[i][1]-GIERSCH[j][1]);
/* Ein Stich mit der Grabegabel: das angetippte Feld und bis zu zwei nahe im selben Fleck */
export function gierschGraben(l,i){const w=l.map((z,j)=>z===0&&FLECK[j]===FLECK[i]&&abstand(i,j)<2.3?j:-1).filter(j=>j>=0).sort((a,b)=>abstand(i,a)-abstand(i,b)).slice(0,3);for(const j of w)l[j]=-1;return w}
/* Felder, die der Giersch noch hat oder zurückholen kann */
export const gierschLand=l=>GIERSCH.filter((_,i)=>l.some((z,j)=>z===0&&FLECK[j]===FLECK[i]));
/* Jeden zweiten Morgen erobert jeder Fleck ein freies Nachbarfeld zurück. Ein ganz geräumter Fleck bleibt weg. */
export function gierschNacht(l,tag,gesperrt=-1){if(tag%2)return[];const neu=[];
 for(const f of[0,1,2]){const j=l.findIndex((z,j)=>z===-1&&FLECK[j]===f&&j!==gesperrt&&l.some((y,i)=>y===0&&FLECK[i]===f&&abstand(i,j)===1));if(j>=0)neu.push(j)}
 for(const j of neu)l[j]=0;return neu}
