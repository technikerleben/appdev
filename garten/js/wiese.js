/* Streuobstwiese, das Großprojekt links vom Haus, ohne Grafik: vier Etappen, Bäume aus der Baumschule, Sitzplätze und Schmuck.
   g.wiese ist null oder {fertig, rest, baeume, dinge, korb, ganz}.
   fertig: abgeschlossene Etappen (0 bis 4). rest: Nächte bis zum Ende der laufenden Etappe, 0 heißt: es wird nicht gebaut.
   baeume: {Platz: {s: Sorte, alter, seit}}. alter: Nächte seit dem Pflanzen, -1 heißt bestellt. seit: Nächte seit der letzten Ernte.
   dinge: {Kennung: 1 steht da, 0 ist bestellt}. korb: Wert des gepflückten Obstes, das heute Nacht abgeholt wird. ganz: Die Meldung zum Abschluss kam schon.
   Kennungen und Reihenfolge der Plätze nie ändern, sie stehen in den Spielständen. */

/* ---------- Etappen ---------- */
/* nacht: Was nach jeder Nacht dazugekommen ist, so viele Einträge wie Bautage */
export const ETAPPEN=[
 {name:'Wiese freilegen',preis:4000,text:'Die Brombeeren kommen weg, ein Zaun mit Gartentor kommt hin. Danach ist Platz für vier Bäume.',nacht:['Auf der Wiese sind die ersten Brombeeren gerodet.','Die Wiese ist gemäht, und die Zaunpfähle stehen.','Die Wiese ist frei! Am alten Apfelbaum hängen reife Äpfel. Hinein geht es durch das Gartentor links von der Terrasse.']},
 {name:'Wege und Blumen',preis:5000,text:'Ein Weg aus Trittsteinen und eine Wiese voller Blumen. Dazu vier weitere Baumplätze.',nacht:['Auf der Wiese ist der neue Weg abgesteckt.','Auf der Wiese liegen die ersten Trittsteine.','Der Weg über die Wiese ist fertig.','Auf der Wiese blüht es jetzt zwischen den Bäumen. Vier neue Baumplätze sind vorbereitet.']},
 {name:'Trockenmauer',preis:7000,text:'Eine Mauer aus Feldsteinen mit Kräutern in den Fugen. Dazu die letzten vier Baumplätze.',nacht:['Neben der Wiese liegen die Feldsteine bereit.','Die halbe Trockenmauer steht.','Die Trockenmauer steht in ganzer Länge.','In den Mauerfugen wachsen Thymian und Glockenblumen. Die letzten vier Baumplätze sind bereit.']},
 {name:'Laube mit Mostpresse',preis:9000,text:'Ein offenes Gartenhaus mit Rosen und Bänken. Mit der Presse darin bringt dein Obst die Hälfte mehr.',nacht:['Auf der Wiese liegt das Fundament der Laube.','Die Pfosten der Laube stehen.','Die Laube hat einen Dachstuhl.','Das Dach der Laube ist gedeckt.','Die Laube ist fertig, und die Mostpresse steht bereit. Dein Obst bringt ab jetzt die Hälfte mehr.']}];
export const bauzeit=i=>ETAPPEN[i].nacht.length;
export const neueWiese=()=>({fertig:0,rest:0,baeume:{},dinge:{},korb:0});
const wert=g=>g.wiese??null;
/* Fertige Bauabschnitte in Nächten, von 0 bis BAUNAECHTE. null: noch nicht bestellt. Danach richtet sich das Bild. */
export const BAUNAECHTE=ETAPPEN.reduce((n,_,i)=>n+bauzeit(i),0);
export function fortschritt(g){const w=wert(g);if(!w)return null;let n=0;for(let i=0;i<w.fertig;i++)n+=bauzeit(i);return n+(w.rest?bauzeit(w.fertig)-w.rest:0)}
/* Kann man die Wiese betreten? */
export const offen=g=>(wert(g)?.fertig??0)>0;
/* Warum kann die nächste Etappe gerade nicht beginnen? Leer heißt: es kann losgehen. frei: Das Gewächshaus ist ganz freigelegt */
export function hindernis(g,frei){const w=wert(g),i=w?.fertig??0;return!frei?'Lege zuerst das ganze Gewächshaus frei.':w?.rest?'Hier wird gerade gebaut.':i>=ETAPPEN.length?'Alles ist gebaut.':g.geld<ETAPPEN[i].preis?`Dir fehlen noch ${(ETAPPEN[i].preis-g.geld).toLocaleString('de-DE')} Münzen.`:''}
export function beauftragen(g,frei){if(hindernis(g,frei))return false;const w=g.wiese??=neueWiese();g.geld-=ETAPPEN[w.fertig].preis;w.rest=bauzeit(w.fertig);return true}

/* ---------- Bäume ---------- */
/* preis in der Baumschule, takt: Nächte von einer Ernte zur nächsten, ertrag: Münzen je Ernte */
export const SORTEN={
 boskoop:{art:'Apfel',name:'Boskoop',preis:800,takt:6,ertrag:40},
 parmaene:{art:'Apfel',name:'Goldparmäne',preis:850,takt:6,ertrag:43},
 zwetschge:{art:'Zwetschge',name:'Hauszwetschge',preis:900,takt:6,ertrag:45},
 birne:{art:'Birne',name:'Gute Luise',preis:950,takt:7,ertrag:56},
 mirabelle:{art:'Mirabelle',name:'Mirabelle von Nancy',preis:1000,takt:6,ertrag:52},
 kirsche:{art:'Süßkirsche',name:'Große Schwarze Knorpelkirsche',preis:1100,takt:5,ertrag:46},
 quitte:{art:'Quitte',name:'Konstantinopeler Apfelquitte',preis:1150,takt:8,ertrag:78},
 walnuss:{art:'Walnuss',name:'Geisenheimer Walnuss',preis:1650,takt:9,ertrag:125}};
/* Nächte vom Pflanzen bis zum ausgewachsenen Baum */
export const WUCHSZEIT=14;
/* Der alte Apfelbaum stand schon immer da. Er trägt von Anfang an. */
export const ALT='alt',ALTSORTE={art:'Apfel',name:'Der alte Apfelbaum',takt:6,ertrag:40};
/* Baumplätze [x,z], je Etappe vier */
export const PLAETZE=[[-3.1,5.7],[-6.2,4.6],[-9.3,4.5],[-12.4,4.8],[-14.1,7.6],[-14,10.8],[-11.2,12.2],[-8.2,7.2],[-13.9,13.9],[-13.5,16.7],[-10.8,14.9],[-7.5,16.6]],JE_ETAPPE=4,ALTORT=[-5,8.8];
export const platzzahl=g=>Math.min(PLAETZE.length,(wert(g)?.fertig??0)*JE_ETAPPE);
export const baumOrt=i=>i===ALT?ALTORT:PLAETZE[i];
export const baum=(g,i)=>wert(g)?.baeume[i]??null;
export const sorte=b=>b.s===ALT?ALTSORTE:SORTEN[b.s];
/* „Birne, Gute Luise“, aber nicht „Zwetschge, Hauszwetschge“ */
export const vollname=s=>!s.art||s===ALTSORTE||s.name.toLowerCase().includes(s.art.toLowerCase())?s.name:`${s.art}, ${s.name}`;
export const freiePlaetze=g=>PLAETZE.map((_,i)=>i).filter(i=>i<platzzahl(g)&&!baum(g,i));
export const ausgewachsen=b=>b.alter>=WUCHSZEIT;
export const reif=b=>ausgewachsen(b)&&b.seit>=sorte(b).takt;
/* So viele Nächte noch bis zur nächsten Ernte */
export const nochNaechte=b=>Math.max(0,WUCHSZEIT-b.alter)+Math.max(0,sorte(b).takt-b.seit);
/* 'bestellt', 'jung', 'laub', 'bluete', 'frucht' oder 'reif' */
export const phase=b=>b.alter<0?'bestellt':!ausgewachsen(b)?'jung':reif(b)?'reif':b.seit<1?'laub':b.seit<3?'bluete':'frucht';
/* Die Nummern kommen aus Object.keys als Text, der alte Baum heißt ALT */
export const reifeBaeume=g=>Object.entries(wert(g)?.baeume??{}).filter(([,b])=>reif(b)).map(([i])=>i);
/* Einen Baum bestellen. Ohne Platz nimmt die Baumschule den ersten freien. Ergebnis: Platz oder -1 */
export function baumKaufen(g,s,i=freiePlaetze(g)[0]){if(!SORTEN[s]||!freiePlaetze(g).includes(i)||g.geld<SORTEN[s].preis)return-1;g.geld-=SORTEN[s].preis;g.wiese.baeume[i]={s,alter:-1,seit:0};return i}
export const presse=g=>(wert(g)?.fertig??0)>=ETAPPEN.length;
export const ernteWert=(g,b)=>Math.round(sorte(b).ertrag*(presse(g)?1.5:1));
/* Pflückt einen reifen Baum leer. Ergebnis: Wert der Ernte in Münzen, 0 wenn nichts reif ist */
export function pfluecken(g,i){const b=baum(g,i);if(!b||!reif(b))return 0;const n=ernteWert(g,b);b.seit=0;g.wiese.korb+=n;return n}

/* ---------- Sitzplätze und Schmuck ---------- */
/* ort: [x, z, Drehung]. zu: Boden, den das Ding versperrt [x1,x2,z1,z2], schon mit Abstand für die Füße. vor: Hier steht die Figur beim Antippen.
   Zur Kamera (vorn rechts) hin bleibt die Mitte offen, hohe Dinge stehen am Rand. */
export const DINGE={
 picknick:{sitz:true,name:'Picknickdecke',preis:240,text:'Mit Korb und Kuchen auf der Wiese hinter dem Zaun.',ort:[-2.6,16.3,.3],zu:[[-3.7,-1.5,15.5,17.1]],vor:[-2.6,15.1]},
 haengematte:{sitz:true,name:'Hängematte',preis:600,text:'Zwischen zwei Pfosten, mit Blick in die Bäume.',ort:[-5.2,16.5,.15],zu:[[-6.7,-3.8,15.9,17.1]],vor:[-5.1,15.6]},
 schaukel:{sitz:true,name:'Schaukel',preis:700,text:'Ein breites Brett an zwei Seilen. Tippe darauf, und du schaukelst.',ort:[-7.7,12.6,.6],zu:[[-8.9,-6.6,11.7,13.6]],vor:[-6.3,13.4]},
 baumbank:{sitz:true,name:'Rundbank',preis:800,text:'Eine Bank rings um den alten Apfelbaum.',ort:[...ALTORT,0],zu:[[-6.2,-3.8,7.6,10]],vor:[-4.9,10.3]},
 tafel:{sitz:true,name:'Lange Tafel',preis:1250,text:'Ein gedeckter Tisch mit zwei Bänken für das Erntefest.',ort:[-3.9,13.5,.12],zu:[[-5.6,-2.2,12.4,14.6]],vor:[-3.9,14.9]},
 scheuche:{name:'Vogelscheuche',preis:300,text:'Bewacht die Kirschen. Die Meisen sitzen gern auf ihrem Arm.',ort:[-9.2,13.4,.7],zu:[[-9.7,-8.9,13,13.8]],vor:[-9,14.2]},
 karre:{name:'Blumenkarre',preis:320,text:'Eine alte Schubkarre, bepflanzt mit Margeriten und Mohn.',ort:[-1.9,14.3,-.5],zu:[[-2.15,-1,13.6,15]],vor:[-1.9,13.2]},
 insekten:{name:'Insektenhotel',preis:350,text:'Schilf, Holz und Ziegel für Wildbienen und Florfliegen.',ort:[-1.7,12.2,-.9],zu:[[-2.1,-1,11.7,12.7]],vor:[-2.1,11.4]},
 leiter:{name:'Leiter und Obstkisten',preis:380,text:'Lehnt bereit, mit drei Kisten voller Äpfel.',ort:[-2.6,8.9,.35],zu:[[-3.4,-1.8,8.3,9.6]],vor:[-2.6,10]},
 lampions:{name:'Lampions',preis:950,text:'Bunte Papierlaternen über dem Festplatz. Sie leuchten nachts.',ort:[-3.9,13.5,0],zu:[[-6.5,-6,11.3,11.8],[-1.75,-1,10.95,11.5],[-6.5,-6,14.9,15.4],[-1.75,-1,15,15.5]],vor:null},
 schafe:{name:'Zwei Schafe',preis:2400,text:'Frieda und Ottilie halten das Gras kurz und laufen frei herum.',ort:[-9.4,10.6,0],zu:[],vor:null},
 schaeferwagen:{name:'Schäferwagen',preis:4100,text:'Ein Holzwagen mit Treppchen, Ofenrohr und Vorhängen. Nachts brennt Licht.',ort:[-10.8,17,0],zu:[[-12.4,-9.2,16,18.1]],vor:[-10.4,15.9]}};
export const hat=(g,k)=>wert(g)?.dinge[k]===1,bestellt=(g,k)=>wert(g)?.dinge[k]===0;
export function dingKaufen(g,k){if(!offen(g)||!DINGE[k]||k in g.wiese.dinge||g.geld<DINGE[k].preis)return false;g.geld-=DINGE[k].preis;g.wiese.dinge[k]=0;return true}

/* ---------- Nacht ---------- */
/* Bauarbeiten, Lieferung, Wuchs und Bezahlung. Ergebnis: {bau: Text, obst: Münzen, gepflanzt: [Sorten], geliefert: [Kennungen], reif: neu reife Bäume, etappe: eine ist heute fertig geworden, ganz: alles ist vollendet}.
   Gezahlt wird hier nicht, das macht nacht() in regeln.js zusammen mit allem anderen. */
export function wiesenNacht(g){const r={bau:'',obst:0,gepflanzt:[],geliefert:[],reif:0,etappe:false,ganz:false},w=wert(g);if(!w)return r;
 r.obst=w.korb;w.korb=0;
 for(const b of Object.values(w.baeume)){const war=reif(b);if(b.alter<0)r.gepflanzt.push(b.s);if(ausgewachsen(b))b.seit++;else b.alter++;if(reif(b)&&!war)r.reif++}
 for(const k in w.dinge)if(!w.dinge[k]){w.dinge[k]=1;r.geliefert.push(k)}
 if(w.rest){const e=ETAPPEN[w.fertig];r.bau=e.nacht[e.nacht.length-w.rest];if(!--w.rest){r.etappe=true;if(!w.fertig++)w.baeume[ALT]={s:ALT,alter:WUCHSZEIT,seit:ALTSORTE.takt}}}
 if(!w.ganz&&presse(g)&&PLAETZE.every((_,i)=>w.baeume[i]&&ausgewachsen(w.baeume[i])))w.ganz=r.ganz=true;
 return r}

/* ---------- Laufwege ---------- */
/* Zaun rundum [x1,x2,z1,z2] und das Gartentor in der rechten Seite, gleich neben der Terrasse */
export const ZAUN=[-15.5,-.75,2.9,18.15],TOR=10.7;
/* Kamin und Hortensien am Haus */
const FEST=[[-1.75,0,5.4,8.15],[-2.15,0,1,5.1]];
/* Die Laube: Mitte und halbe Breite. Nach vorn rechts ist sie offen, man kann hineingehen. */
export const LAUBE=[-11.2,8.4,1.55];
/* Trockenmauer vor dem linken Zaun, x ist ihre Mitte */
export const MAUER={x:-15.1,z1:4,z2:17.2};
const baumRand=.5;
/* Ergebnis: null, solange die Wiese zu ist, sonst frei(x,z): Kann man dort gehen? */
export function gelaende(g){if(!offen(g))return null;const w=g.wiese,[x1,x2,z1,z2]=ZAUN,zu=[...FEST],p=fortschritt(g),um=([x,z],r)=>zu.push([x-r,x+r,z-r,z+r]);
 um(ALTORT,.55);for(const i in w.baeume)if(i!==ALT&&w.baeume[i].alter>=0)um(PLAETZE[i],baumRand);for(const k in DINGE)if(hat(g,k))zu.push(...DINGE[k].zu);
 if(p>bauzeit(0)+bauzeit(1))zu.push([x1,MAUER.x+.55,z1,z2]);
 /* Auf der Baustelle der Laube läuft niemand herum. Danach stehen dort Rückwand, Bänke und Presse */
 const[lx,lz,lr]=LAUBE;if(p>BAUNAECHTE-bauzeit(3)&&p<BAUNAECHTE)um(LAUBE,lr+.3);else if(p===BAUNAECHTE)zu.push([lx-lr-.3,lx-lr+.95,lz-lr-.3,lz+lr+.3],[lx-lr-.3,lx+lr+.3,lz-lr-.3,lz-lr+.95],[lx+lr-.3,lx+lr+.3,lz+lr-.3,lz+lr+.3]);
 return(x,z)=>x>-1.2?x<.6&&Math.abs(z-TOR)<.45:x>x1+.4&&x<x2-.35&&z>z1+.4&&z<z2-.4&&!zu.some(([a,b,c,d])=>x>a&&x<b&&z>c&&z<d)}
