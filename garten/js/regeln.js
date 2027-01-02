/* Spielregeln fürs Gärtnern, ohne Grafik: pflanzen, gießen, ernten, verkaufen, bestellen, Nacht.
   Alles arbeitet auf einem einfachen Datenobjekt g, das im Spielstand gesichert wird. */
import {ARTEN,HANDEL,selten} from './sorten.js';
import {ORTE} from './bau.js';
import {buchen,reifen,LOHN} from './zucht.js';
import {neuerHaendler,haendlerMorgen,SCHWELLE} from './haendler.js';
import {neueGaeste,gaesteMorgen} from './gaeste.js';
import {wiesenNacht} from './wiese.js';
import {neuesDorf,dorfNacht,dorfstrom} from './dorf.js';
import {WAERME,passt,tropisch,fertig,heizt,imWarmen,bauNacht} from './orangerie.js';
export const PLAETZE=10,BEETZAHL=6;
export const art=k=>ARTEN[k.slice(0,2)];
/* lampen, solar, bienen: Anzahl im Besitz. licht: Beete mit Lampe. schlauch: Beete am Tropfschlauch (in alten Spielständen eine einzelne Nummer). aus: abgeschaltete Geräte. ohne: Beete, die der Erntehelfer auslässt. saat: Beete des Samenroboters {Nummer: Sorte}. fahrt: Der Erntehelfer ist heute Morgen noch unterwegs, siehe fahrtziele */
export const neueTechnik=()=>({lampen:0,solar:0,bienen:0,licht:[],schlauch:[],aus:{pumpe:false,helfer:false},ohne:[],saat:{}});
/* Zählwerk für den Rückblick, siehe rueckblick.js */
export const STARTGELD=40,neueBilanz=()=>({ab:1,vorher:0,erloes:0,honig:0,obst:0,lohn:0,strom:0,ernte:{},bester:0});
export const neuerGarten=()=>({geld:STARTGELD,bilanz:neueBilanz(),samen:{ra010:4,ba010:2,to010:1,sl010:1,ri111:1,da411:1},ernte:{},kiste:{},bestellt:{},paket:{},besitz:{},material:{},heil:false,gegossen:0,geduengt:[],gruen:0,buch:{},angebot:'er100',kreuz:[],leer:0,technik:neueTechnik(),haendler:neuerHaendler(),gaeste:neueGaeste(),dorf:neuesDorf(),orangerie:null,wiese:null,orte:ORTE.map(o=>[...o]),beete:Array.from({length:BEETZAHL},()=>Array(PLAETZE).fill(null))});
const plus=(o,k,n=1)=>{o[k]=(o[k]||0)+n;if(o[k]<=0)delete o[k]};
export const anzahl=o=>Object.values(o).reduce((a,b)=>a+b,0);

/* So viele PV-Anlagen passen neben das Haus, mit der Orangerie werden es mehr */
export const SOLAR=4,SOLARMEHR=12;
/* Waren außer Saatgut. rubrik: 0 Samen, 1 Werkzeug, 2 Gemütliches, 3 Technik. einmal: nur einmal kaufen. braucht: diese Ware muss vorher da sein. zaehlt: Feld in g.technik, das mitzählt, hoechstens so viele. strom: Münzen am Tag. orangerie: gibt es erst, wenn sie bestellt ist. menge: Verbrauchsware, landet im Material. kompost: kostet zusätzlich Kompost */
export const WAREN={
 tuete:{rubrik:0,name:'Über\u00adraschungs\u00adtütchen',preis:8,text:'Ein Samen einer seltenen Sorte. Welche es ist, siehst du erst beim Auspacken.'},
 glas:{rubrik:1,name:'Fensterglas mit Kitt',preis:8,text:'Ersetzt eine kaputte Scheibe. Dazu brauchst du das Kittmesser.',menge:true},
 duenger:{rubrik:1,name:'Dünger',preis:5,kompost:3,text:'Ein Beet wächst über Nacht doppelt so weit. Wird mit deinem Kompost gemischt.',menge:true},
 lack:{rubrik:1,name:'Rostschutz\u00adlack',preis:40,text:'Eine Dose macht eine rostige Wand samt Dach wieder schön. Sieben reichen für das ganze Haus.',menge:true},
 kanne:{rubrik:1,name:'Große Gießkanne',preis:30,text:'Gießt ein ganzes Beet auf einmal statt sechs Pflanzen.',einmal:true},
 schere:{rubrik:1,name:'Gute Gartenschere',preis:45,text:'Kappt zwei Efeustämme auf einem Weg.',einmal:true},
 pflanzholz:{rubrik:1,name:'Pflanzholz',preis:60,text:'Bepflanzt in der Beetansicht alle freien Plätze auf einmal.',einmal:true},
 scharnier:{rubrik:1,name:'Tür\u00adscharniere',preis:60,text:'Damit geht die alte Tür in der Rückwand wieder auf.',einmal:true},
 komposter:{rubrik:1,name:'Komposter',preis:120,text:'Abgeerntete Pflanzen geben doppelt so viel Kompost.',einmal:true},
 wagen:{rubrik:1,name:'Bollerwagen',preis:180,text:'Bringt den Erntekorb abends von selbst zur Holzkiste.',einmal:true},
 sieb:{rubrik:1,name:'Samensieb',preis:220,text:'Beim Samenziehen bekommst du drei Samen statt zwei.',einmal:true},
 feinpinsel:{rubrik:1,name:'Feine Pinsel',preis:400,text:'Fünf Kreuzungen am Tag statt drei.',einmal:true},
 bienen:{rubrik:1,name:'Bienenstock',preis:240,text:'Bringt jeden Morgen Honig für 20 Münzen, dazu 10 Münzen für jede Blume, die im Beet blüht. Höchstens 80 je Stock.',zaehlt:'bienen',hoechstens:3},
 laterne:{rubrik:2,name:'Laternen',preis:40,text:'Vier Stück vor dem Eingang. Sie leuchten nachts.',einmal:true},
 bank:{rubrik:2,name:'Gartenbank',preis:80,text:'Ein Platz in der Sonne auf der Terrasse.',einmal:true},
 vogelbad:{rubrik:2,name:'Vogelbad',preis:95,text:'Steht vor der Tür. Ein Rotkehlchen ist schon da.',einmal:true},
 kette:{rubrik:2,name:'Lichter\u00adkette',preis:120,text:'Hängt quer durchs Gewächshaus und leuchtet nachts.',einmal:true},
 nistkasten:{rubrik:2,name:'Nistkasten',preis:45,text:'Steht zwischen den Blumen hinter der Bank. Ein Vogel ist schon eingezogen.',einmal:true},
 futterhaus:{rubrik:2,name:'Vogel\u00adfutter\u00adhäuschen',preis:55,text:'Steht am Rand der Terrasse. Bald holt sich eine Meise ihre Körner.',einmal:true},
 fahne:{rubrik:2,name:'Fahnenmast',preis:150,text:'Mit einer grünen Fahne, darauf ein Bild deines Gewächshauses.',einmal:true},
 grill:{rubrik:2,name:'Grillplatz',preis:260,text:'Aus Ziegeln gemauert. Mit gedecktem Tisch auf der Terrasse.',einmal:true},
 katze:{rubrik:2,name:'Katze',preis:350,text:'Streift tagsüber herum und hat zu allem etwas zu sagen. Antippen lohnt sich.',einmal:true},
 teich:{rubrik:2,name:'Fischteich',preis:420,text:'Ein kleiner Teich mit Seerosen und drei Goldfischen.',einmal:true},
 pizzaofen:{rubrik:2,name:'Pizzaofen',preis:480,text:'Ein Steinofen mit Kuppel. Mit gedecktem Tisch auf der Terrasse.',einmal:true},
 tonne:{rubrik:3,name:'Zulauf für die Regentonne',preis:800,text:'Füllt die alte Tonne. Beim Gießen reicht das Wasser gleich noch für ein zweites Beet.',einmal:true},
 schlauch:{rubrik:3,name:'Tropf\u00adschlauch',preis:1400,text:'Gießt jeden Tag drei Beete deiner Wahl, ganz ohne Strom.',einmal:true,braucht:'tonne'},
 pumpe:{rubrik:3,name:'Pumpe',preis:1200,strom:5,text:'Bringt den Tropfschlauch in alle Beete. Braucht Strom für 5 Münzen am Tag.',einmal:true,braucht:'schlauch'},
 mischer:{rubrik:3,name:'Düngemischer',preis:1000,kompostJeNacht:2,text:'Düngt jede Nacht das vollste Beet und verbraucht dabei 2 Kompost.',einmal:true,braucht:'schlauch'},
 lampe:{rubrik:3,name:'Pflanzen\u00adlicht',preis:600,strom:6,text:'Ein Beet wächst doppelt so schnell. Braucht Strom für 6 Münzen am Tag.',zaehlt:'lampen',hoechstens:12},
 beregnung:{rubrik:3,name:'Beregnungs\u00adanlage',preis:2200,strom:8,text:'Gießt jeden Tag die ganze Orangerie. In der feuchten Luft wächst dort alles jede dritte Nacht einen Tag mehr. Braucht Strom für 8 Münzen am Tag.',einmal:true,orangerie:true},
 anzucht:{rubrik:3,name:'Anzuchtregal',preis:900,strom:4,text:'Samen wachsen in ihrer ersten Nacht einen Tag mehr. Braucht dann Strom für 4 Münzen.',einmal:true},
 helfer:{rubrik:3,name:'Erntehelfer',preis:1800,strom:6,text:'Fährt jeden Morgen durch die Beete, die du erlaubst, erntet alles Reife und gießt, was weiterträgt. Braucht Strom für 6 Münzen am Tag.',einmal:true},
 saatrobo:{rubrik:3,name:'Samen\u00adroboter',preis:1600,strom:6,text:'Zieht in den Beeten deiner Wahl immer weiter Samen einer Sorte: Er sät, gießt und sammelt sie ein. Braucht dann Strom für 6 Münzen am Tag.',einmal:true},
 sortierer:{rubrik:3,name:'Sortier\u00admaschine',preis:1200,text:'Jedes verkaufte Stück bringt 1 Münze mehr. Läuft mit einer Kurbel, ganz ohne Strom.',einmal:true},
 solar:{rubrik:3,name:'PV-Anlage',preis:700,text:'Liefert jeden Tag Strom für 9 Münzen.',zaehlt:'solar',hoechstens:SOLAR}};
/* Sorte des Tages: eine seltene Sorte in g.angebot, sie wechselt jede Nacht */
export const SELTENPREIS=15;
export const preis=id=>WAREN[id]?.preis??(HANDEL.includes(id)?art(id).saat:SELTENPREIS);
export const summe=korb=>Object.entries(korb).reduce((s,[k,n])=>s+preis(k)*n,0);

export const kompostpreis=korb=>Object.entries(korb).reduce((s,[k,n])=>s+(WAREN[k]?.kompost||0)*n,0);

/* Neben der Orangerie ist Platz für weitere PV-Anlagen, sonst reichte die Sonne nie für die Wärmepumpe */
const platzFuer=(g,k)=>k==='solar'&&g.orangerie?SOLARMEHR:WAREN[k]?.hoechstens;
const unterwegs=(g,k)=>(g.bestellt[k]||0)+(g.paket[k]||0);
/* Hatte der Spieler je mehr als SCHWELLE Münzen? In alten Spielständen verrät es auch ein teures Gerät, wenn das Geld wieder ausgegeben ist */
const warReich=g=>g.geld>SCHWELLE||!!g.orangerie||Object.keys(WAREN).some(k=>WAREN[k].preis>SCHWELLE&&(g.besitz[k]||unterwegs(g,k)));
/* Warum gibt es die Ware gerade nicht? n: so viele sollen dazukommen. Leer heißt: lieferbar */
export function sperre(g,k,n=1){const w=WAREN[k];if(!w&&tropisch(k)&&!fertig(g))return'Wächst nur in der Orangerie';if(w?.orangerie&&!g.orangerie)return'Erst mit der Orangerie';if(w?.braucht&&!g.besitz[w.braucht]&&!unterwegs(g,w.braucht))return`Braucht zuerst: ${WAREN[w.braucht].name}`;
 const max=platzFuer(g,k);if(max&&(g.technik[w.zaehlt]||0)+unterwegs(g,k)+n>max)return k==='solar'&&!g.orangerie?`Mehr als ${max} erst mit der Orangerie`:`Mehr als ${max} passen nicht`;return''}

/* ---------- Bienen ---------- */
/* Jeder Stock bringt nachts etwas Honig, mehr für jede reife Blume, die noch im Gewächshaus steht. Alte Spielstände kennen g.technik.bienen nicht */
export const HONIG={grund:20,blume:10,hoechstens:80};
export const stoecke=g=>g.technik.bienen||0;
export const blueten=g=>g.beete.reduce((n,l,b)=>n+(imWarmen(g,b)?0:l.filter(p=>p&&reif(p)&&art(p.k).gruppe==='Blumen').length),0);
export const honig=g=>stoecke(g)&&Math.min(stoecke(g)*HONIG.hoechstens,stoecke(g)*HONIG.grund+blueten(g)*HONIG.blume);

/* ---------- Wasser und Strom ---------- */
export const SONNE=9;
/* Was läuft heute Nacht, was kostet es? Reicht das Geld nicht für alles, bleiben die letzten Geräte stehen. Schulden gibt es nie.
   Umsonst ist, was die PV-Anlagen (sonne) und der Stromspeicher im Dorf (dorf) liefern.
   Eine Lampe zieht nur Strom, solange in ihrem Beet etwas wächst. warm: Die Wärmepumpe läuft heute Nacht. kalt: Dafür fehlt das Geld */
export function stromplan(g,geld=Infinity){const t=g.technik,sonne=t.solar*SONNE,dorf=dorfstrom(g),frei=sonne+dorf,r={bedarf:0,sonne,dorf,kosten:0,pumpe:false,helfer:false,saat:false,anzucht:false,licht:[],still:0,warm:false,kalt:false,regen:false};
 const an=(v,f,sonst=()=>r.still++)=>{if(Math.max(0,r.bedarf+v-frei)>geld)return void sonst();r.bedarf+=v;f()};
 /* Die Wärmepumpe zuerst: Ohne sie ruht die ganze Orangerie, dann nützt dort auch kein Licht */
 if(heizt(g))an(WAERME,()=>r.warm=true,()=>r.kalt=true);
 if(r.warm&&beregnet(g))an(WAREN.beregnung.strom,()=>r.regen=true);
 if(g.besitz.pumpe&&!t.aus.pumpe)an(WAREN.pumpe.strom,()=>r.pumpe=true);if(g.besitz.helfer&&!t.aus.helfer)an(WAREN.helfer.strom,()=>r.helfer=true);
 if(roboBeete(g).length)an(WAREN.saatrobo.strom,()=>r.saat=true);
 for(const b of t.licht)if(waechst(g,b)&&(r.warm||!imWarmen(g,b)))an(WAREN.lampe.strom,()=>r.licht.push(b));
 /* Das Anzuchtregal läuft nur, wenn frisch Gesätes da ist */
 if(vorgezogen(g)&&g.beete.some(l=>l.some(p=>p&&!p.tage)))an(WAREN.anzucht.strom,()=>r.anzucht=true);
 r.kosten=Math.max(0,r.bedarf-frei);return r}
/* Beregnungsanlage der Orangerie. Ohne Wärmepumpe ruht dort alles, dann bleibt auch sie aus. t.regen zählt die Nächte bis zum nächsten Wachstumsschub */
export const REGENTAKT=3,beregnet=g=>!!g.besitz.beregnung&&!g.technik.aus.beregnung&&heizt(g);
const vorgezogen=g=>!!g.besitz.anzucht&&!g.technik.aus.anzucht;
/* Beete am Tropfschlauch. Alte Spielstände kennen nur eine Nummer, sie wird hier zur Liste */
export const SCHLAUCHBEETE=3;
export function schlaeuche(g){const t=g.technik;if(!Array.isArray(t.schlauch))t.schlauch=t.schlauch==null?[]:[t.schlauch];return t.schlauch}
/* Schlauch in ein Beet legen oder wieder herausnehmen. false, wenn er schon überall liegt, wo er hinreicht */
export function legeSchlauch(g,b){const l=schlaeuche(g),i=l.indexOf(b);if(i>=0){l.splice(i,1);return true}if(l.length>=SCHLAUCHBEETE)return false;l.push(b);return true}
/* Liegt der Tropfschlauch in diesem Beet? Die Pumpe schafft alle, ohne sie reicht der Druck der Tonne für drei */
export const amSchlauch=(g,b,pumpe=g.besitz.pumpe&&!g.technik.aus.pumpe)=>!!g.besitz.schlauch&&(!!pumpe||schlaeuche(g).includes(b));
/* Pflanzen in diesem Beet, die heute noch die Kanne brauchen. Was Schlauch oder Samenroboter über Nacht gießen, zählt nicht, außer ihnen fehlt der Strom */
export const ohneWasser=(g,b)=>{const plan=stromplan(g,g.geld+kistenwert(g));return amSchlauch(g,b,plan.pumpe)||plan.regen&&imWarmen(g,b)||plan.saat&&roboSorte(g,b)?[]:g.beete[b].filter(p=>p&&durstig(p))};
export const durstZahl=g=>g.beete.reduce((n,_,b)=>n+ohneWasser(g,b).length,0);
/* Wer gießt dieses Beet von selbst? Für die Texte im Spiel */
export const giesser=(g,b)=>beregnet(g)&&imWarmen(g,b)?'die Beregnungsanlage':amSchlauch(g,b)?'der Tropfschlauch':'der Samenroboter';
const tropfen=(g,plan)=>g.beete.forEach((l,b)=>{if(amSchlauch(g,b,plan.pumpe)||plan.regen&&imWarmen(g,b))for(const p of l)if(p&&durstig(p)){p.nass=true;p.welk=false}});
/* Lampe an ein Beet hängen oder wieder abnehmen. false, wenn keine frei ist */
export function haenge(g,b){const l=g.technik.licht,i=l.indexOf(b);if(i>=0){l.splice(i,1);return true}if(l.length>=g.technik.lampen)return false;l.push(b);return true}
/* So viele gegossene Nächte fehlen noch, mit Dünger, Licht und Beregnung gerechnet */
export function naechte(g,b,p){let n=nochTage(p)-(g.geduengt.includes(b)?1:0)-(!p.tage&&vorgezogen(g)?1:0),k=0,c=g.technik.regen||0;const je=g.technik.licht.includes(b)?2:1,regen=beregnet(g)&&imWarmen(g,b);
 while(n>0){k++;c=(c+1)%REGENTAKT;n-=je+(regen&&!c)}return Math.max(1,k)}
/* Mit voller Regentonne reicht ein Gang für ein zweites Beet: das durstigste. Ergebnis: seine Nummer oder -1 */
export function mitgiessen(g,b){if(!g.besitz.tonne)return-1;let best=-1,d=0;g.beete.forEach((_,i)=>{const n=i===b?0:ohneWasser(g,i).length;if(n>d)d=n,best=i});if(best>=0)giessen(g,best);return best}

export const reif=p=>p.tage>=art(p.k).tage;
export const durstig=p=>!reif(p)&&!p.nass;
/* Ausreifen für Samen: p.reift zählt die Nächte herunter. So lange lassen Ernte und Korb die Pflanze stehen. */
export const REIFEZEIT=2;
/* Mit dem Samensieb gibt es einen Samen mehr */
export const samenzahl=g=>g.besitz.sieb?3:2;
export const erntereif=p=>reif(p)&&!p.reift;
/* Schaltet das Ausreifen an oder wieder aus. Ergebnis: true, wenn die Pflanze jetzt Samen ansetzt */
export function ausreifen(g,b,i){const p=g.beete[b][i];if(!p||!reif(p))return false;if(p.reift){delete p.reift;return false}p.reift=REIFEZEIT;return true}
export const nochTage=p=>Math.max(0,art(p.k).tage-p.tage);
/* Wuchs 0–1 für die Zeichnung. Nach einer Ernte bleibt das Grün stehen, nur die Früchte wachsen nach. */
export function wuchs(p){const a=art(p.k);return p.ernten?.58+.42*Math.min(1,(p.tage-(a.tage-a.abstand))/a.abstand):.14+.86*Math.min(1,p.tage/a.tage)}

export function pflanzen(g,b,i,k){if(g.beete[b][i]||!g.samen[k]||!passt(g,b,k))return false;plus(g.samen,k,-1);g.beete[b][i]={k,tage:0,nass:amSchlauch(g,b)||beregnet(g)&&imWarmen(g,b),welk:false,ernten:0};return true}
/* Mit dem Pflanzholz: alle freien Plätze des Beets, solange die Samen reichen. Ergebnis: wie viele */
export function allePflanzen(g,b,k){if(!g.besitz.pflanzholz)return 0;let n=0;for(let i=0;i<PLAETZE;i++)n+=pflanzen(g,b,i,k);return n}
/* Gießt durstige Pflanzen, nah am angetippten Platz zuerst. Ergebnis: wie viele */
export function giessen(g,b,i=0){const n=g.besitz.kanne?PLAETZE:6,ab=j=>Math.abs(j%5-i%5)+Math.abs((j/5|0)-(i/5|0));
 const l=g.beete[b].map((p,j)=>p&&durstig(p)?j:-1).filter(j=>j>=0).sort((x,y)=>ab(x)-ab(y)).slice(0,n);
 for(const j of l){const p=g.beete[b][j];p.nass=true;p.welk=false}g.gegossen+=l.length;return l.length}
/* Erntet genau diese Pflanze, damit andere zum Kreuzen stehen bleiben. Ergebnis: 1 oder 0 */
export function ernten(g,b,i){const p=g.beete[b][i];if(!p||!erntereif(p))return 0;const a=art(p.k);
 plus(g.ernte,p.k);plus(g.bilanz.ernte,p.k.slice(0,2));if(p.ernten<a.weitere){p.ernten++;p.tage=a.tage-a.abstand;p.nass=false}else{g.beete[b][i]=null;g.gruen++}return 1}
/* Mit dem Erntekorb: alles Reife im Beet, egal welche Art */
export function ernteBeet(g,b){let n=0;for(let i=0;i<PLAETZE;i++)n+=ernten(g,b,i);return n}
/* Räumt ein Beet: Alles darin ist weg, ohne Münzen, Ernte, Samen oder Kompost. Dünger bleibt in der Erde, der Samenroboter bleibt eingestellt. Ergebnis: wie viele Pflanzen */
export function leeren(g,b){const n=g.beete[b].filter(p=>p).length;g.beete[b].fill(null);return n}
/* ---------- Morgenfahrt des Erntehelfers ---------- */
/* Die Nacht setzt g.technik.fahrt. Danach fährt er Beet für Beet ab, jedes wird erst geerntet, wenn er davorsteht. Bis dahin gehört es noch dem Spieler. */
const fuerHelfer=(g,b)=>!g.technik.aus.helfer&&!g.technik.ohne.includes(b)&&!roboSorte(g,b);
/* Beete, die er auf dieser Fahrt noch vor sich hat */
export const fahrtziele=g=>g.technik.fahrt?g.beete.flatMap((l,b)=>fuerHelfer(g,b)&&l.some(p=>p&&erntereif(p))?[b]:[]):[];
/* Er erntet ein Beet und gießt, was weiterträgt. Die Ernte zählt sofort zur Kiste, damit beim Schließen des Spiels nichts verloren geht. Ergebnis: [[Platz, Sorte]] */
export function helferErnte(g,b){const r=[];g.beete[b].forEach((p,i)=>{if(!p||!ernten(g,b,i))return;plus(g.ernte,p.k,-1);plus(g.kiste,p.k);r.push([i,p.k]);const q=g.beete[b][i];if(q&&!reif(q)){q.nass=true;q.welk=false}});return r}
/* Was er bis zum Abend nicht geschafft hat, ist auf einen Schlag erledigt */
export function fahrtEnde(g){for(const b of fahrtziele(g))helferErnte(g,b);g.technik.fahrt=false}
/* Das Grün von je vier abgeernteten Pflanzen ergibt einen Kompost, mit dem Komposter von je zwei. Ergebnis: wie viel neu dazukommt */
export function kompostieren(g){const je=g.besitz.komposter?2:4,n=g.gruen/je|0;g.gruen%=je;return n}
/* Gedüngt wächst ein Beet in der nächsten Nacht zwei Tage statt einem, sofern es gegossen ist */
/* Darf der Erntehelfer in dieses Beet? Schaltet um. */
export function helferDarf(g,b){const o=g.technik.ohne,i=o.indexOf(b);i<0?o.push(b):o.splice(i,1);return i>=0}
/* ---------- Samenroboter ---------- */
/* Welche Sorte zieht der Roboter in welchem Beet? Alte Spielstände kennen das Feld nicht, deshalb nur hierüber lesen */
const saatplan=g=>g.technik.saat??={};
export const roboSorte=(g,b)=>g.besitz.saatrobo?saatplan(g)[b]??'':'';
export const roboBeete=g=>g.besitz.saatrobo?Object.keys(saatplan(g)).map(Number):[];
/* Sorte für ein Beet einstellen. Leer schickt den Roboter weg, die Pflanzen bleiben stehen */
export function stelleRobo(g,b,k){const s=saatplan(g);if(k)s[b]=k;else delete s[b]}
/* Zur Wahl steht, wovon es Samen gibt oder was in diesem Beet schon wächst */
export const roboWahl=(g,b)=>[...new Set([...Object.keys(g.samen),...g.beete[b].filter(p=>p).map(p=>p.k),...(roboSorte(g,b)?[roboSorte(g,b)]:[])])].filter(k=>passt(g,b,k));
/* Er lässt alles Reife Samen ansetzen, sät freie Plätze neu und gießt. Auch fremde Sorten reifen aus, so geht keine verloren. Ergebnis: gesäte Samen */
function roboArbeit(g){let n=0;for(const b of roboBeete(g)){const l=g.beete[b];for(const p of l)if(p&&reif(p))p.reift??=REIFEZEIT;for(let i=0;i<PLAETZE;i++)n+=pflanzen(g,b,i,roboSorte(g,b));for(const p of l)if(p&&durstig(p)){p.nass=true;p.welk=false}}return n}
export const waechst=(g,b)=>g.beete[b].some(p=>p&&!reif(p));
export function duengen(g,b){if(!g.material.duenger||g.geduengt.includes(b)||!waechst(g,b))return false;plus(g.material,'duenger',-1);g.geduengt.push(b);return true}
export function verkaufen(g){const n=anzahl(g.ernte);for(const k in g.ernte)plus(g.kiste,k,g.ernte[k]);g.ernte={};return n}
/* Wer bringt den Erntekorb heute Abend zur Kiste, ohne dass man etwas tut? 'wagen', 'helfer' oder '' */
export const traeger=g=>g.besitz.wagen?'wagen':stromplan(g,g.geld+kistenwert(g)).helfer?'helfer':'';
export const kistenwert=g=>Object.entries(g.kiste).reduce((s,[k,n])=>s+(art(k).erloes+(g.heil?1:0)+(g.besitz.sortierer?1:0))*n,0);
/* kompost: Vorrat des Spielers. Abziehen muss ihn der Aufrufer */
export function bestellen(g,korb,kompost=0){const s=summe(korb);if(!s||s>g.geld||kompostpreis(korb)>kompost||Object.keys(korb).some(k=>!WAREN[k]&&!HANDEL.includes(k)&&k!==g.angebot||sperre(g,k,korb[k])&&!korb[WAREN[k]?.braucht]))return false;g.geld-=s;for(const k in korb)plus(g.bestellt,k,korb[k]);return true}
export function auspacken(g,zufall){const p={...g.paket};for(let i=p.tuete||0;i-->0;)plus(p,selten(zufall));delete p.tuete;const l=Object.entries(p);for(const[k,n]of l)WAREN[k]?.zaehlt?g.technik[WAREN[k].zaehlt]=(g.technik[WAREN[k].zaehlt]||0)+n:WAREN[k]?.menge?plus(g.material,k,n):WAREN[k]?g.besitz[k]=true:plus(g.samen,k,n);g.paket={};buchen(g);
 /* Der Tropfschlauch liegt zuerst in den vollsten Beeten */
 if(p.schlauch){const v=g.beete.map(b=>b.filter(q=>q).length);g.technik.schlauch=v.map((_,b)=>b).filter(b=>v[b]).sort((a,b)=>v[b]-v[a]).slice(0,SCHLAUCHBEETE)}return l}
/* Der Düngemischer sucht das Beet, in dem am meisten Gegossenes wächst. Ergebnis: verbrauchter Kompost */
function mischen(g,kompost){const w=WAREN.mischer.kompostJeNacht;if(!g.besitz.mischer||g.technik.aus.mischer||kompost<w)return 0;let best=-1,d=0;g.beete.forEach((l,b)=>{const n=g.geduengt.includes(b)?0:l.filter(p=>p&&p.nass&&!reif(p)).length;if(n>d)d=n,best=b});if(best<0)return 0;g.geduengt.push(best);return w}
/* kompost: Vorrat des Spielers. r.kompost sagt, was der Düngemischer davon verbraucht hat. Abziehen muss es der Aufrufer.
   Über Nacht: Gegossenes wächst, Trockenes welkt, die Kiste wird bezahlt, das Paket kommt */
/* frei: Das Gewächshaus ist ganz freigelegt. Vorher kommen keine Gäste */
export function nacht(g,zufall=Math.random,kompost=0,frei=true){fahrtEnde(g);/* Gäste lockt, was schon am Abend reif war und stehen blieb */const abends=new Set(g.beete.flat().filter(p=>p&&reif(p)));let plan=stromplan(g,g.geld+kistenwert(g));
 /* Zuerst der Samenroboter. Was er sät, zählt danach schon für Lampen und Anzuchtregal */
 if(plan.saat){roboArbeit(g);plan=stromplan(g,g.geld+kistenwert(g))}
 /* Abends leeren Erntehelfer oder Bollerwagen den Erntekorb. Danach läuft das Wasser */
 if(plan.helfer||g.besitz.wagen)verkaufen(g);tropfen(g,plan);if(plan.regen)g.technik.regen=((g.technik.regen||0)+1)%REGENTAKT;
 const r={kompost:mischen(g,kompost),erloes:kistenwert(g),honig:honig(g),strom:plan.kosten,kalt:plan.kalt,still:plan.still,fahrt:0,paket:anzahl(g.bestellt)>0,welk:0,reif:0,geschenk:false,samen:[],kreuz:reifen(g,zufall)};
 g.beete.forEach((b,i)=>{/* Ohne Wärmepumpe ruht in der Orangerie alles, nichts wächst und nichts welkt */if(imWarmen(g,i)&&!plan.warm)return;const schub=1+g.geduengt.includes(i)+plan.licht.includes(i)+(plan.regen&&imWarmen(g,i)&&!g.technik.regen);let gewirkt=false;for(const p of b){if(!p)continue;if(reif(p)){/* Ausgereift: Die Pflanze gibt ihre Samen und macht Platz */if(p.reift&&!--p.reift){plus(g.samen,p.k,samenzahl(g));r.samen.push(p.k);b[b.indexOf(p)]=null;g.gruen++}continue}if(p.nass){p.tage=Math.min(art(p.k).tage,p.tage+schub+(plan.anzucht&&!p.tage));gewirkt=true;if(reif(p)&&!(plan.saat&&roboSorte(g,i))&&!(plan.helfer&&fuerHelfer(g,i)))r.reif++}else{p.welk=true;r.welk++}p.nass=false}
  /* Ohne Wasser bleibt der Dünger für die nächste Nacht liegen */
  if(gewirkt)g.geduengt=g.geduengt.filter(j=>j!==i)});
 r.wiese=wiesenNacht(g);const obst=r.wiese.obst;g.geld+=r.erloes+r.honig+obst-r.strom;{const z=g.bilanz;z.erloes+=r.erloes;z.honig+=r.honig;z.obst=(z.obst||0)+obst;z.strom+=r.strom;z.lohn+=r.kreuz.filter(q=>q.neu).length*LOHN;z.bester=Math.max(z.bester,r.erloes+r.honig+obst)}r.bau=bauNacht(g);g.kiste={};/* Morgens sät er gleich wieder, dann steht das Beet am Tag voll da */r.gesaet=plan.saat?roboArbeit(g):0;tropfen(g,plan);for(const k in g.bestellt)plus(g.paket,k,g.bestellt[k]);g.bestellt={};g.angebot=selten(zufall);
 /* Morgens fährt der Erntehelfer los. r.fahrt: so viele Pflanzen sind reif für ihn */
 g.technik.fahrt=plan.helfer;for(const b of fahrtziele(g))r.fahrt+=g.beete[b].filter(p=>p&&erntereif(p)).length;g.technik.fahrt=r.fahrt>0;
 r.haendler=haendlerMorgen(g,warReich(g),zufall);
 r.gaeste=!frei?{neu:[],eingezogen:[]}:gaesteMorgen(g,g.beete.flatMap((l,b)=>imWarmen(g,b)?[]:l.flatMap((p,i)=>p&&abends.has(p)?[[b,i,p.k]]:[])),zufall);
 r.dorf=dorfNacht(g,warReich(g),zufall);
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
