/* Das alte Gewächshaus – freilegen, erster Bauabschnitt
   Aufbau: 1 Spielstand · 2 Bühne · 3 Welt · 4 Bewuchs · 5 Figur · 6 Licht · 7 Regeln · 8 Eingabe · 9 Schleife */
import * as T from '../lib/grafik.js';
import {V,rng,weich,toon,Satz,kiste,kugel,rohr,blattform,HERZ,ZIPFEL,dreh,haufen} from './zeichnen.js';
import {Beet} from './pflanze.js';
import {lies,ARTEN} from './sorten.js';
import * as Garten from './regeln.js';
import * as Bau from './bau.js';
import * as Ora from './orangerie.js';
import {orangerie,trog,PUMPE,DUESEN} from './fluegel.js';
import {vorgartenBild} from './hof.js';
import {warenbilder,DING} from './bilder.js';
import {laden,muenzen,zahl,warenname,nenneAus} from './laden.js';
import * as Zucht from './zucht.js';
import {samenbuch} from './buch.js';
import {technik,beetGeraete} from './technik.js';
import {hatWare} from './haendler.js';
import {haendlerFenster} from './auslage.js';
import {faellig,nachtrag,festRest,FESTTAGE} from './rueckblick.js';
import {jahresfenster} from './jahr.js';
import {festBild,BUNT} from './fest.js';
import {spruch} from './katze.js';
import {streuner} from './streuner.js';
import * as Gast from './gaeste.js';
import {gaesteBild} from './gaestebild.js';
import {gaestebuch} from './gaestebuch.js';
import {menue} from './menue.js';
import * as Wiese from './wiese.js';
import {wiesenBild} from './wiesenbild.js';
import {wiesenfenster,baumText} from './wiesenfenster.js';
import * as Dorf from './dorf.js';
import {dorfBild,SICHT,BRETT} from './dorfbild.js';
import {dorfFenster} from './dorffenster.js';
import * as Haus from './haus.js';
import {vergleich} from './vergleich.js';
import {laeuft as filmLaeuft} from './film.js';
import {laufendes} from './staende.js';
import {ankunft as einzug,aufbruch} from './umzug.js';
import {klang,stelleTon,stelleHintergrund,stimmung} from './ton.js';
const {createPlant,painterly,commonIvy,apple,hydrangea,mergeGeometries}=T;

const $=i=>document.getElementById(i);
const ruhig=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- 1 Spielstand ---------- */
const FACH='gewaechshaus_2',ALT='gewaechshaus_ecke_1',EFEU=10,WINDE=4;
const frisch=()=>({tag:1,nacht:false,efeu:Array(EFEU).fill('gruen'),gewarnt:Array(EFEU).fill(false),riss:Array(EFEU).fill(false),winde:Array(WINDE).fill(0),giersch:Array(Garten.GIERSCH.length).fill(0),ganz:[],gabel:false,messer:false,kompost:0,ton:true,hinter:true,tuer:false,haus:Haus.neuesHaus(),garten:Garten.neuerGarten()});
await einzug(localStorage_());
let st=frisch(),zuletzt=null,altesHaus=false,roh=null;try{zuletzt=localStorage.getItem(FACH)}catch{}
/* Listen dürfen wachsen: Fehlendes wird mit dem Anfangszustand aufgefüllt. Die Nummern bestehender Plätze nie ändern. */
try{const a=JSON.parse(localStorage.getItem(FACH)??localStorage.getItem(ALT));if(Array.isArray(a?.efeu)){roh=structuredClone(a);const neu=a.efeu.length<EFEU||!a.giersch;a.hinter??=a.ton??true;for(const k of['efeu','gewarnt','riss','winde','giersch'])a[k]=st[k].map((v,i)=>a[k]?.[i]??v);if(neu)a.fertig=false;altesHaus=!a.haus;a.haus={...st.haus,...a.haus};const zaehlt=!!a.garten?.bilanz;a.garten={...st.garten,...a.garten};st={...st,...a};/* Alte Gärten haben noch nicht mitgezählt */if(!zaehlt)st.garten.bilanz=nachtrag(st,Garten.STARTGELD)}}catch{}
Zucht.buchen(st.garten);nenneAus(()=>st.garten.buch);
/* wechselt: Ein anderer Spielstand ist abgelegt, die Seite lädt gleich neu. Bis dahin darf nichts mehr hineinschreiben. */
let wechselt=false,gefuellt=null;
let klemmt=false;
const sichern=()=>{if(wechselt)return false;const t=JSON.stringify(st),e=laufendes(localStorage_(),FACH,t,zuletzt);if(e==='fremd'){andererTab();return false}
 const neu=klemmt!==(e==='fehler');klemmt=e==='fehler';if(!klemmt)zuletzt=t;if(neu){zeigStand();if(klemmt)melde('Speichern klappt nicht','Der Browser legt gerade nichts ab. Du kannst weiterspielen, aber dein Fortschritt geht verloren, sobald du das Spiel schließt. Oft hilft es, Speicherplatz freizugeben oder den privaten Modus zu verlassen.','Verstanden')}return!klemmt};
/* Schon der Zugriff kann verboten sein. Dann scheitert erst das Ablegen, und die Warnung erscheint. */
function localStorage_(){try{return localStorage}catch{return null}}
/* Meldung, die über allem liegt. Ohne tu schließt der Knopf sie, sonst bleibt sie stehen, bis er gedrückt ist. */
let meldeTu=null;
function melde(titel,text,knopf,tu=null){meldeTu=tu;const d=$('meldung');d.innerHTML='<h2></h2><p></p><button class="zettel"></button>';d.children[0].textContent=titel;d.children[1].textContent=text;d.children[2].textContent=knopf;d.children[2].onclick=()=>meldeTu?meldeTu():d.close();if(!d.open)d.showModal()}
$('meldung').addEventListener('close',()=>{if(meldeTu)$('meldung').showModal()});
const neuLaden=()=>{meldeTu=null;location.reload()};
/* Zwei Tabs: Nur wer zuletzt gespielt hat, schreibt. Der andere bleibt stehen, bis er den neueren Stand lädt. */
function andererTab(){if(wechselt)return;wechselt=true;melde('Anderswo weitergespielt','Das Spiel läuft schon in einem anderen Tab, und dort ist der neuere Stand. Dieser Tab speichert nichts mehr.','Hier weiterspielen',neuLaden)}
addEventListener('storage',e=>{if(e.key===FACH&&e.newValue!==null&&e.newValue!==zuletzt)andererTab()});

/* ---------- 2 Bühne ---------- */
const ren=new T.WebGPURenderer({antialias:true});
await ren.init();
/* Handys nehmen Seiten im Hintergrund manchmal die Grafik weg. Neu laden baut alles aus dem gesicherten Spiel wieder auf.
   Wiederholt es sich sofort oder wäre etwas nicht gesichert, entscheidet der Spieler. */
let grafikWeg=false;
ren.onDeviceLost=()=>{if(grafikWeg)return;grafikWeg=true;ren.setAnimationLoop(null);if(wechselt)return;const ok=sichern();if(wechselt)return;let vorhin=0;try{vorhin=+sessionStorage.getItem('gewaechshaus_grafik')||0;sessionStorage.setItem('gewaechshaus_grafik',Date.now())}catch{vorhin=Date.now()}
 if(!ok||Date.now()-vorhin<30000)return melde('Die Grafik ist ausgefallen',ok?'Dein Spiel ist gesichert. Nach dem Neuladen geht es weiter.':'Dein Fortschritt seit dem letzten Speichern geht beim Neuladen verloren, weil der Browser nichts ablegt.','Neu laden',neuLaden);
 const los=()=>{if(!document.hidden)neuLaden()};document.hidden?document.addEventListener('visibilitychange',los):los()};
ren.setPixelRatio(Math.min(devicePixelRatio,1.75));
ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFShadowMap;
$('welt').append(ren.domElement);
const scene=new T.Scene();scene.background=new T.Color();scene.fog=new T.Fog(0,30,60);
const cam=new T.PerspectiveCamera(28,1,1,170);

const F={wiese:0x9fae58,platte:0xd9b483,ziegel:0xb8613f,rahmen:0x3f6b56,holz:0x9a6236,erde:0x5a3823,stein:0xc9b38c,ton:0xc8683f,stahl:0xaab4b4};
const BLATT=[0x86ad45,0x6c9a3c,0xa3be57];

/* ---------- 3 Welt ---------- */
/* Grundriss nach den Referenzbildern: Hauptschiff 14 × 8 mit Satteldach, davor ein Quergiebel mit Doppeltür.
   Die Kamera kreist frei. Jede Wand und jede Dachfläche ist ein eigenes Stück mit Außenrichtung.
   Zeigt sie zur Kamera, verschwindet sie ganz, samt Scheiben und Efeu. Nur der niedrige Ziegelsockel bleibt. */
const {LX,LZ,PX,PB,PZ}=Bau.HAUS,TRAUF=3.3,NEIG=.86,FIRST=TRAUF+LZ/2*NEIG,PFIRST=TRAUF+PB/2*NEIG,PM=PX+PB/2,r=rng(11);
const PFOSTEN=[0,1.18,2.36,3.54,4.72,6.1,7.28,8.46,9.64,10.82,12,13,14],WZ=LZ/7;
const drin=Bau.drin;
/* Mitte jedes Beets. Gehört zum Spielstand, der Baumodus ändert sie. */
const BEETE=st.garten.orte;
const glasMat=new T.MeshBasicNodeMaterial({color:0xd6ecdc,transparent:true,opacity:.2,side:T.DoubleSide,depthWrite:false});
/* nx, nz: Richtung nach außen. ab: ab welchem Winkel das Stück ausgeblendet wird (Dach früher als Wand) */
const STUECKE={},FIRSTE=[];
function stueck(name,nx,nz,ab,satz,extra,glas){let scheibenGlas=null;const voll=new T.Group();satz.bau(voll);extra?.bau(voll);scene.add(voll);
 if(glas){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(glas,3));voll.add(new T.Mesh(g,scheibenGlas=glasMat.clone()))}
 return STUECKE[name]={nx,nz,ab,voll,zu:null,glas:scheibenGlas,flaeche:glas}}
const TUERX=4.84,tuerNetz=new T.Group(),tuerAlt=new T.Group(),tuerNeu=new T.Group();
const viereck=(a,b,c,d)=>[a,b,c,a,c,d].flat();
{const s=new Satz(),R=F.rahmen,t=.05;
 /* Bodenplatte und Ziegelsockel bleiben immer stehen */
 s.add(kiste(LX+.4,.3,LZ+.4),F.stein,LX/2,-.17,LZ/2).add(kiste(PB+.4,.3,PZ-LZ+.2),F.stein,PM,-.17,(PZ+LZ)/2+.1);
 const H=.5,sockel=(x1,z1,x2,z2)=>{const q=z1===z2,l=q?x2-x1:z2-z1;s.add(q?kiste(l,H,.24):kiste(.24,H,l),F.ziegel,(x1+x2)/2,H/2,(z1+z2)/2).add(q?kiste(l+.06,.09,.34):kiste(.34,.09,l+.06),F.stein,(x1+x2)/2,H+.04,(z1+z2)/2)};
 sockel(0,0,4.72,0);sockel(6.1,0,LX,0);sockel(0,0,0,LZ);sockel(0,LZ,PX,LZ);sockel(PX+PB,LZ,LX,LZ);sockel(LX,0,LX,LZ);sockel(PX,LZ,PX,PZ);sockel(PX+PB,LZ,PX+PB,PZ);sockel(PX,PZ,PM-.85,PZ);sockel(PM+.85,PZ,PX+PB,PZ);
 const E=TRAUF,MI=2.05,kz=LZ/2+(FIRST-PFIRST)/NEIG;
 /* Rückwand mit der alten Tür zum nächsten Flügel */
 {const w=new Satz(),x2=new Satz();for(const x of PFOSTEN)w.stab([x,x>4.7&&x<6.2?0:H,0],[x,E,0],x>4.7&&x<6.2?.075:t,R);w.stab([0,MI,0],[4.72,MI,0],.045,R).stab([6.1,MI,0],[LX,MI,0],.045,R).stab([0,E,0],[LX,E,0],.08,R);
stueck('z',0,-1,.1,w);
  /* Der Türflügel dreht sich um seine linke Kante. Kaputt hängt er schief, mit durchgerosteten Scharnieren und einem Notbrett. */
  const X=TUERX;x2.add(kiste(1.1,.8,.1),F.holz,5.41-X,.42,0).add(kiste(1.2,.12,.12),F.holz,5.41-X,2.62,0).add(kiste(.1,2.6,.12),F.holz,4.86-X,1.32,0).add(kiste(.1,2.6,.12),F.holz,5.96-X,1.32,0).add(kiste(.06,1.8,.08),F.holz,5.41-X,1.7,0).add(kiste(1.1,.06,.08),F.holz,5.41-X,1.75,0).add(kugel(.07),0xe0b54a,5.9-X,1.1,.12).bau(tuerNetz);
  for(const[g,f]of[[tuerAlt,0x8f4a26],[tuerNeu,0xe0b54a]]){const q=new Satz();for(const y of[.55,2.2])q.add(kiste(.34,.1,.05),f,.14,y,.08).add(rohr(.045,.045,.2,10),f,-.02,y,.08);if(g===tuerAlt)q.add(kiste(1.25,.13,.05),0xb98a58,.57,.5,.1,0,0,.42);q.bau(g);tuerNetz.add(g)}
  tuerNetz.position.x=X;STUECKE.z.voll.add(tuerNetz)}
 /* Giebel links (mit Kamin) und rechts */
 for(const[n,x,nx]of[['x',0,-1],['o',LX,1]]){const w=new Satz();for(let i=1;i<=7;i++){const z=i*WZ;w.stab([x,H,z],[x,Math.max(E,FIRST-Math.abs(z-LZ/2)*NEIG),z],t,R)}
  w.stab([x,H,0],[x,E,0],.06,R).stab([x,MI,0],[x,MI,LZ],.045,R).stab([x,E,0],[x,E,LZ],.07,R).stab([x,E,0],[x,FIRST,LZ/2],.08,R).stab([x,E,LZ],[x,FIRST,LZ/2],.08,R);
  let k;if(!x){k=new Satz();k.add(kiste(1.1,1.2,1.9),F.ziegel,-.72,1.3,6.75).add(kiste(.95,1.5,1.3),F.ziegel,-.66,2.6,6.75).add(kiste(.8,4.6,.85),F.ziegel,-.6,5,6.75).add(kiste(1.05,.16,1.1),F.stein,-.6,7.3,6.75).add(kiste(.55,.3,.6),F.ziegel,-.6,7.5,6.75).add(kiste(1.2,.08,2),F.stein,-.72,1.93,6.75);s.add(kiste(1.1,1,1.9),F.ziegel,-.72,.2,6.75)}
  const gl=[x,E,0,x,FIRST,LZ/2,x,E,LZ];if(x)gl.push(...viereck([x,H,0],[x,H,LZ],[x,E,LZ],[x,E,0]));stueck(n,nx,0,.1,w,k,gl)}
 /* Vorderwand links und rechts vom Quergiebel */
 {const w=new Satz();for(const x of PFOSTEN)if(x<PX||x>PX+PB)w.stab([x,H,LZ],[x,E,LZ],t,R);for(const[a,b]of[[0,PX],[PX+PB,LX]])w.stab([a,E,LZ],[b,E,LZ],.07,R).stab([a,MI,LZ],[b,MI,LZ],.045,R);
  stueck('s',0,1,.1,w,null,[...viereck([0,H,LZ],[PX,H,LZ],[PX,E,LZ],[0,E,LZ]),...viereck([PX+PB,H,LZ],[LX,H,LZ],[LX,E,LZ],[PX+PB,E,LZ])])}
 /* Quergiebel: Seiten, Front, zwei Dachflächen */
 for(const q of[-1,1]){const x=PM+q*PB/2,w=new Satz(),d=new Satz();for(const z of[LZ,9.5,PZ])w.stab([x,H,z],[x,E,z],.055,R);w.stab([x,E,LZ],[x,E,PZ],.07,R).stab([x,MI,LZ],[x,MI,PZ],.045,R);
  stueck(q<0?'pw':'po',q,0,.1,w,null,viereck([x,H,LZ],[x,H,PZ],[x,E,PZ],[x,E,LZ]));
  d.stab([x,E,LZ],[PM,PFIRST,kz],.06,R).stab([x,E,PZ],[PM,PFIRST,PZ],.07,R);for(const z of[8.75,9.5,10.25])d.stab([x,E,z],[PM,PFIRST,z],.03,R);
  stueck(q<0?'pdw':'pdo',q,0,-.2,d,null,[x,E,LZ,PM,PFIRST,kz,PM,PFIRST,PZ,x,E,LZ,PM,PFIRST,PZ,x,E,PZ])}
 {const w=new Satz();for(const q of[-1,1])w.stab([PM+q*.85,0,PZ],[PM+q*.85,E+(PB/2-.85)*NEIG,PZ],.06,R).stab([PM+q*1.7,H,PZ],[PM+q*1.7,E+(PB/2-1.7)*NEIG,PZ],.035,R);for(const q of[-1,1])w.stab([PM+q*PB/2,H,PZ],[PM+q*PB/2,E,PZ],.055,R).stab([PM+q*PB/2,E,PZ],[PM,PFIRST,PZ],.07,R);w.stab([PX,E,PZ],[PX+PB,E,PZ],.055,R).stab([PM-.85,2.5,PZ],[PM+.85,2.5,PZ],.05,R);
  stueck('pf',0,1,.1,w,null,[...viereck([PX,H,PZ],[PM-.85,H,PZ],[PM-.85,E,PZ],[PX,E,PZ]),...viereck([PM+.85,H,PZ],[PX+PB,H,PZ],[PX+PB,E,PZ],[PM+.85,E,PZ]),PX,E,PZ,PX+PB,E,PZ,PM,PFIRST,PZ])}
 /* Dach des Hauptschiffs: hintere und vordere Fläche */
 {const w=new Satz(),v=new Satz(),h=(E+FIRST)/2;for(const x of PFOSTEN){if(x&&x<LX)w.stab([x,E,0],[x,FIRST,LZ/2],.038,R);const im=x>PX&&x<PX+PB,z=im?Math.min(LZ,LZ/2+(FIRST-(PFIRST-Math.abs(x-PM)*NEIG))/NEIG):LZ;if(x&&x<LX)v.stab([x,FIRST,LZ/2],[x,FIRST-(z-LZ/2)*NEIG,z],.038,R)}
  w.stab([0,h,LZ/4],[LX,h,LZ/4],.03,R);stueck('dn',0,-1,-.2,w,null,viereck([0,E,0],[LX,E,0],[LX,FIRST,LZ/2],[0,FIRST,LZ/2]));stueck('ds',0,1,-.2,v,null,[...viereck([0,FIRST,LZ/2],[PX,FIRST,LZ/2],[PX,E,LZ],[0,E,LZ]),...viereck([PX+PB,FIRST,LZ/2],[LX,FIRST,LZ/2],[LX,E,LZ],[PX+PB,E,LZ])])}
 /* Ein First ist da, solange eine seiner beiden Dachflächen zu sehen ist */
 {const f=new Satz(),q=new Satz();f.stab([0,FIRST,LZ/2],[LX,FIRST,LZ/2],.09,R);for(let x=.35;x<LX;x+=.7)f.stab([x,FIRST,LZ/2],[x,FIRST+.34,LZ/2],.018,R).add(kugel(.05,8),R,x,FIRST+.36,LZ/2);q.stab([PM,PFIRST,PZ],[PM,PFIRST,kz],.07,R);
  for(const[z,a,b]of[[f,'dn','ds'],[q,'pdw','pdo']]){const g=z.bau(new T.Group());scene.add(g);FIRSTE.push([g,a,b])}}
 /* Doppeltür, weit offen */
 for(const q of[-1,1]){const g=new Satz(),d=new T.Group();g.add(kiste(.8,.85,.07),R,-q*.4,.45,0).add(kiste(.8,.08,.07),R,-q*.4,2.42,0).add(kiste(.07,2.4,.07),R,-q*.04,1.25,0).add(kiste(.07,2.4,.07),R,-q*.76,1.25,0).add(kiste(.04,1.6,.05),R,-q*.4,1.65,0).add(kiste(.8,.04,.05),R,-q*.4,1.65,0).add(kugel(.05,8),0xe0b54a,-q*.7,1.05,.07);g.bau(d);d.position.set(PM+q*.85,0,PZ+.05);d.rotation.y=q*2.05;STUECKE.pf.voll.add(d)}
 /* Pflanztisch am rechten Giebel, Regentonne, Töpfe im Eingang */
 s.add(kiste(.8,.1,2),F.holz,13.35,.95,4.5);for(const x of[13.05,13.65])for(const z of[3.6,5.4])s.add(kiste(.1,.9,.1),F.holz,x,.47,z);
 const topf=(x,y,z,k)=>s.add(rohr(.22*k,.15*k,.36*k),F.ton,x,y+.18*k,z).add(rohr(.25*k,.25*k,.09*k),F.ton,x,y+.36*k,z).add(rohr(.2*k,.2*k,.02),F.erde,x,y+.41*k,z);
 for(const q of[/* Das rechte Ende des Tisches bleibt frei für das Anzuchtregal */[13.3,1,3.74,.9],[13.52,1,4.14,.7],[13.2,1,4.46,1],[13.35,.03,2.1,.95],[13.4,.03,2.65,.7],[5.65,.03,8.7,1.2],[5.6,.03,9.35,.9],[9.4,.03,8.8,1.35]])topf(...q);
 s.add(rohr(.48,.42,1.1,20),0x4b6f78,13.1,.57,7);for(const y of[.3,.85])s.add(new T.TorusGeometry(.47,.035,6,24),R,13.1,y,7,Math.PI/2);
 /* Gepflasterter Vorplatz mit Buchskugeln */
 for(let k=0;k<4;k++)s.add(new T.RingGeometry(k*.95+(k?.04:0),k*.95+.91,40,1).rotateX(-Math.PI/2),k%2?0xc08a66:0xcf9f78,PM,-.27+k*.001,PZ+.5);
 for(const q of[-1,1]){s.add(rohr(.42,.3,.75,4),F.ton,PM+q*2.1,.08,PZ+1.1,0,Math.PI/4).add(kugel(.46),0x4d7a35,PM+q*2.1,.82,PZ+1.1)}
 /* Niedrige Hecke rundum vorn */
 for(let x=.4;x<PX-.3;x+=.62)s.add(kugel(.33,9),0x5a8a3c,x,-.05,LZ+.75);for(let x=PX+PB+.6;x<LX+.6;x+=.62)s.add(kugel(.33,9),0x5a8a3c,x,-.05,LZ+.75);for(let z=.3;z<LZ+.5;z+=.62)s.add(kugel(.33,9),0x5a8a3c,LX+.8,-.05,z);
 /* Laterne hängt am First */
 s.stab([PM,FIRST,LZ/2],[PM,3.95,LZ/2],.015,R).add(new T.ConeGeometry(.3,.22,4),R,PM,3.92,LZ/2,0,Math.PI/4);
 /* Villa */
 const w=new Satz();w.add(kiste(11,5.6,4),F.stein,0,2.8,0).add(kiste(2.4,9,2.4),F.stein,-5.6,4.5,.8).add(new T.ConeGeometry(2.2,2.6,4),F.ziegel,-5.6,10.3,.8,0,Math.PI/4);
 const dach=new T.ConeGeometry(8.4,2.8,4).rotateY(Math.PI/4);dach.scale(1,1,.42);w.add(dach,F.ziegel,0,7,0);
 const villa=w.bau(new T.Group());villa.position.set(-7.5,-.3,-9);villa.rotation.y=Math.PI/4;scene.add(villa);kulisse(villa,.35);
 for(const x of[-3.6,-1.2,1.2,3.6])for(const y of[1.8,4.1]){const f=new T.Mesh(kiste(.9,1.3,.1),fensterMat(r()<.6));f.position.set(x,y,2.03);villa.add(f)}
 s.bau(scene);
 const wiese=new T.Mesh(new T.CircleGeometry(75,40).rotateX(-Math.PI/2),toon(F.wiese));wiese.position.y=-.32;wiese.receiveShadow=true;scene.add(wiese);
 const fl=[];for(let z=0;z<PZ;z++)for(let x=0;x<LX;x++)if(drin(x+.5,z+.5))fl.push([x,z]);
 const pl=new T.InstancedMesh(kiste(.94,.08,.94),toon(0xffffff,{}),fl.length);pl.receiveShadow=true;const M=new T.Matrix4(),c=new T.Color();
 fl.forEach(([x,z],i)=>{pl.setMatrixAt(i,M.makeRotationY((r()-.5)*.03).setPosition(x+.5,.01+r()*.025,z+.5));pl.setColorAt(i,c.set(F.platte).offsetHSL(0,0,(r()-.5)*.09))});scene.add(pl)}
/* Beete: je ein eigenes Netz, damit der Baumodus sie verschieben kann */
const beetForm=(()=>{const s=new Satz();for(const q of[-1,1])s.add(kiste(2.7,.42,.1),F.holz,0,.23,q*.6).add(kiste(.1,.42,1.25),F.holz,q*1.34,.23,0);return s.add(kiste(2.6,.34,1.12),F.erde,0,.2,0).bau(new T.Group())})();
const trogForm=trog();
/* Netz an einen Beetplatz [x,z,gedreht] stellen */
const stell=(n,[x,z,q],y=0)=>{n.position.set(x,y,z);n.rotation.y=q?Math.PI/2:0;return n};
const neuesNetz=(...o)=>{const g=stell((o[1]<0?trogForm:beetForm).clone(),o);scene.add(g);return g},beetNetz=BEETE.map(o=>neuesNetz(...o));
/* Technik: Zulauf, Pumpe, Helfer und Solarplatten stehen fest, Schlauch und Lampe gehören zu ihrem Beet */
const ding=(id,x,y,z,m,dr=0)=>{const s=new Satz(),g=new T.Group();DING[id][1](s);s.bau(g);g.scale.setScalar(m);g.position.set(x,y,z);g.rotation.y=dr;g.visible=false;scene.add(g);return g};
const pumpeNetz=ding('pumpe',13.6,.04,6.42,.5,-1.57),helferNetz=ding('helfer',9.5,.04,9.45,.62,-.9),solarNetz=Array.from({length:Garten.SOLARMEHR},(_,i)=>ding('solar',16.3+(i/4|0)*2.1,-.3,.9+i%4*2,1.05,1.2));
/* Was fest steht und keinen Weg versperrt: neue Technik und Gemütliches. Die Plätze im Vorgarten stehen in bau.js */
const draus=(k,m)=>{const[x,z,d]=Bau.VORGARTEN[k].ort;return ding(k,x,-.3,z,m,d)};
const festNetz={mischer:ding('mischer',13.55,.04,7.62,.42,2.4),anzucht:ding('anzucht',13.4,1,5.1,.56,-1.57),sortierer:draus('sortierer',.85),bank:draus('bank',1.05),vogelbad:draus('vogelbad',.95),laterne:new T.Group(),kette:new T.Group()};
const LATERNEN=[[PM-1.35,PZ+.75],[PM+1.35,PZ+.75],[PM-1.45,PZ+6.3],[PM+1.45,PZ+6.3]],BIRNEN=[];
{const s=new Satz();DING.laterne[1](s);const q=s.bau(new T.Group());for(const[x,z]of LATERNEN){const g=q.clone();g.scale.setScalar(.52);g.position.set(x,-.27,z);festNetz.laterne.add(g)}
 const k=new Satz(),y=x=>3.05-.38*Math.sin(x/LX*4*Math.PI)**2;for(let x=0;x<LX;x+=.5){k.stab([x,y(x),LZ/2],[x+.5,y(x+.5),LZ/2],.014,0x3a2817);if(x)BIRNEN.push([x,y(x)-.14,LZ/2])}for(const[x,h,z]of BIRNEN)k.add(rohr(.035,.045,.07,8),0x3a2817,x,h+.1,z);k.bau(festNetz.kette);
 BIRNEN.forEach(([x,h,z],i)=>{const m=new T.Mesh(kugel(.085,10),new T.MeshBasicNodeMaterial({color:[0xffd25a,0xff9f5a,0xffe9a0][i%3]}));m.position.set(x,h,z);festNetz.kette.add(m)});for(const k of['laterne','kette']){festNetz[k].visible=false;scene.add(festNetz[k])}}
/* Die Katze liegt morgens jeden Tag woanders und läuft tagsüber herum, siehe streuner.js */
const KATZE=[[5.7,-.3,13.3,.5],[2.4,.57,LZ,.2],[9.9,-.3,13.4,-.3],[11.9,.57,LZ,-.2]],katzeNetz=ding('katze',0,0,0,.78);let katzeZiel=null,katzeFroh=0;
const stelleKatze=()=>{katzeNetz.visible=!!st.garten.besitz.katze};
const zulaufNetz=(()=>{const s=new Satz(),g=new T.Group();s.stab([13.1,TRAUF-.1,7.88],[13.1,1.5,7.7],.04,F.rahmen).stab([13.1,1.5,7.7],[13.1,1.3,7.2],.04,F.rahmen).add(rohr(.42,.42,.03,20),0x6fc0dc,13.1,1.12,7);s.bau(g);g.visible=false;scene.add(g);return g})();
const lampenLicht=new T.MeshBasicNodeMaterial({color:0xffb3e0});
const schlauchForm=(()=>{const s=new Satz();s.stab([-1.25,.4,0],[1.25,.4,0],.028,0x2f5a45);for(let i=-2;i<3;i++)s.stab([i*.5,.4,-.2],[i*.5,.4,.2],.018,0x3f7a5c);return s.bau(new T.Group())})();
const lampenForm=(()=>{const s=new Satz(),g=new T.Group();for(const q of[-1,1])s.stab([q*1.36,.1,-.62],[q*1.36,2.15,-.62],.03,F.rahmen).stab([q*1.36,2.15,-.62],[q*1.36,2.2,-.42],.03,F.rahmen);s.add(kiste(2.8,.07,.26),F.rahmen,0,2.24,-.45);s.bau(g);const l=new T.Mesh(kiste(2.6,.05,.18),lampenLicht);l.position.set(0,2.18,-.45);g.add(l);return g})();
/* Der Schein der Lampen über den Beeten, nachts stärker */
const scheinMat=new T.MeshBasicNodeMaterial({color:0xff9fd8,transparent:true,opacity:.1,blending:T.AdditiveBlending,depthWrite:false});
/* Der Samenroboter sitzt auf dem Rand eines seiner Beete, jeden Tag auf einem anderen. Ohne Beet wartet er neben dem Erntehelfer. Ein Schild markiert jedes seiner Beete. */
const roboNetz=ding('saatrobo',0,0,0,.42);
function stelleRoboter(){const g=st.garten,l=Garten.roboBeete(g);roboNetz.visible=!!g.besitz.saatrobo;if(l.length){const o=BEETE[l[st.tag%l.length]],[x,z]=Bau.lokal(o,1.24,.5);roboNetz.position.set(x,.44,z);roboNetz.rotation.y=.35+(o[2]?Math.PI/2:0)}else{roboNetz.position.set(9.5,.04,8.2);roboNetz.rotation.y=-.5}}
const schildForm=(()=>{const s=new Satz();s.stab([-1.22,.2,.6],[-1.22,.86,.6],.03,0x7d4c28).add(kiste(.44,.32,.05),0x5fae9c,-1.22,.92,.62).add(rohr(.085,.05,.05,10),0x5a3823,-1.22,.9,.66,Math.PI/2);return s.bau(new T.Group())})();
const beetTechnik=[];
const hatDing=k=>k==='torte'?festRest(st)>0:k==='tisch'?!!(st.garten.besitz.grill||st.garten.besitz.pizzaofen):k==='theke'?!!(st.garten.besitz.grill&&st.garten.besitz.pizzaofen):k==='bienen'?Garten.stoecke(st.garten)>0:k==='haendler'?st.garten.haendler.ware.length>0:!!st.garten.besitz[k];
/* Das Dorf hinter dem Zaun, so weit es gebaut ist */
const zeigDorf=()=>{const g=st.garten;dorfbild.zeig(Dorf.stufen(g),g.dorf.fest,Dorf.offen(g),Dorf.neues(g).length>0)};
function zeigTechnik(){const g=st.garten,t=g.technik;zeigDorf();zeigGaeste();zeigOrangerie();vorhof.zeig(hatDing,Garten.stoecke(g));obst.zeig(g);fest.zeig(festRest(st)>0);zulaufNetz.visible=!!g.besitz.tonne;for(const k in festNetz)festNetz[k].visible=!!g.besitz[k];stelleKatze();pumpeNetz.visible=!!g.besitz.pumpe;helferNetz.visible=!!g.besitz.helfer;solarNetz.forEach((n,i)=>n.visible=i<t.solar);solarBaum.position.x=t.solar>4?5.5:0;stelleRoboter();
 beetNetz.forEach((n,b)=>{let q=beetTechnik[b];if(!q){q=beetTechnik[b]={s:schlauchForm.clone(),l:lampenForm.clone(),h:new T.Mesh(kiste(2.6,1.7,1.1),scheinMat)};q.h.position.y=1.3;q.r=schildForm.clone();n.add(q.s,q.l,q.h,q.r)}q.r.visible=!!Garten.roboSorte(g,b);
  q.s.visible=beetFrei(b)&&Garten.amSchlauch(g,b);q.l.visible=t.licht.includes(b);q.h.visible=nah===null&&t.licht.includes(b)&&Garten.waechst(g,b)})}
/* Rost: Jede Wand hat ihr eigenes Rostkleid, das der Lack gegen das saubere Grün tauscht. Dach und First gehören zur Wand darunter. */
const rostBild=(()=>{const c=document.createElement('canvas');c.width=64;c.height=256;const g=c.getContext('2d'),q=rng(8);g.fillStyle='#8a6a4c';g.fillRect(0,0,64,256);
 for(let i=0;i<130;i++){g.fillStyle=['#a4532a','#8f4423','#b9672f','#6d3a22','#56705c','#4a6655','#7d6a4d'][q()*7|0];g.globalAlpha=.55+q()*.4;const x=q()*64,y=q()*256,a=3+q()*13,b=4+q()*17;for(const o of[-256,0,256]){g.beginPath();g.ellipse(x,y+o,a,b,q()*.5,0,6.3);g.fill()}}
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(1,2);t.colorSpace=T.SRGBColorSpace;return t})();
const rost={};for(const n in Haus.WAENDE)rost[n]={mat:toon(0xffffff,{map:rostBild,emissive:0xffb020,emissiveIntensity:0}),netze:[]};
{const gruen=toon(F.rahmen),nimm=(o,n)=>o.traverse(q=>{if(q.material===gruen)rost[n].netze.push(q)});for(const n in STUECKE)nimm(STUECKE[n].voll,Haus.wandVon(n));for(const[g,a]of FIRSTE)nimm(g,Haus.wandVon(a))}
/* Mit Lack im Vorrat schimmern die Wände golden, die sich streichen lassen */
function zeigRost(){for(const n in rost){const q=rost[n],neu=st.haus.lack.includes(n);q.mat.emissiveIntensity=!neu&&st.garten.material.lack&&Haus.rostfrei(st.efeu,n)?.5:0;for(const m of q.netze)m.material=neu?toon(F.rahmen):q.mat}}
/* Alte Tür: schief, zu oder offen. Sie ist zu, bis jemand hindurchgeht oder sie antippt, und fällt danach von selbst zu. sofort: ohne Schwung.
   Zur fertigen Orangerie klappt sie ganz an die Wand, sonst stünde der Flügel dort im Laufweg. */
let tuerAuf=false;const tuerSoll=()=>!st.haus.tuer?.13:!tuerAuf?0:Ora.fertig(st.garten)?2.85:1.75,
 /* Steht jemand in der Tür oder dort, wo der Flügel schwingt? */
 inTuer=p=>p.z<0?Math.hypot(p.x-TUERX,p.z)<1.5:Math.hypot(p.x-5.41,p.z)<1.1;
function zeigTuer(sofort){const h=st.haus;tuerAlt.visible=!h.tuer;tuerNeu.visible=h.tuer;tuerNetz.rotation.z=h.tuer?0:-.045;tuerNetz.userData.ziel=tuerSoll();if(sofort)tuerNetz.rotation.y=tuerNetz.userData.ziel}
/* Hinter der Tür: die Reste des nächsten Flügels, voller Farn */
const altFluegel=new T.Group();
{const s=new Satz(),l=[],q=rng(33);s.add(kiste(3.2,.1,2.6),F.stein,5.41,-.25,-1.55).add(kiste(.22,.5,2.4),F.ziegel,3.9,0,-1.5).add(kiste(.22,.3,1.5),F.ziegel,6.95,-.1,-1.05).add(kiste(1.7,.42,.22),F.ziegel,4.7,-.04,-2.75).stab([3.9,.2,-2.6],[3.98,1.9,-2.6],.05,0x8f4a26).stab([6.95,0,-.4],[6.85,1.3,-.4],.05,0x8f4a26);s.bau(altFluegel);
 for(const[x,z,k]of[[4.5,-1.1,1],[6.3,-1.3,1.15],[5.35,-2.1,1.3],[4.4,-2.2,.9],[6.4,-2.3,.8]])for(let a=0;a<9;a++){const w=a*.7+q()*.4;/* Ein Wedel: ein Bogen aus Fiederblättern */for(let i=1;i<9;i++){const u=i/9,d=(u*.35+u*u*.5)*k,y=-.18+Math.sin(u*2.1)*1.45*k;for(const e of[-1,1])l.push({p:V(x+Math.sin(w)*d,y,z+Math.cos(w)*d),q:dreh(1.05,w+e*1.15,0),s:.3*k*(1.1-u),c:BLATT[q()*3|0]})}}
 altFluegel.add(haufen(ZIPFEL,toon(0xffffff,{side:T.DoubleSide}),l));scene.add(altFluegel)}
/* Orangerie: Sie wächst in sieben Tagen an der Stelle, an der vorher die Reste des alten Flügels lagen. altesDort räumt der Bau weg. */
const ora=orangerie(scene),altesDort=[altFluegel];let feuer=null,regnet=false,seite=0;/* seite: Weg der Kamera auf die Streuobstwiese (0–1) */
const bautag=()=>st.garten.orangerie?Ora.BAUTAGE-st.garten.orangerie.rest:null;
function zeigOrangerie(){const t=bautag(),{warm,regen}=Garten.stromplan(st.garten,st.garten.geld+Garten.kistenwert(st.garten));regnet=regen;ora.zeig(t,warm);feuer.visible=warm;for(const o of altesDort)o.visible=!t;baumRand.position.x=t?3:0;
 schattenfeld()}
/* Der Schatten muss den Vorgarten und den neuen Flügel mit erfassen. Auf der Streuobstwiese wandert das Feld mit nach links */
function schattenfeld(){const c=sonne.shadow.camera,[o,z,x]=seite>.5?[17,8,-1.5]:bautag()?[15.5,4.8,7]:[13,5.6,7];if(c.right===o)return;Object.assign(c,{left:-o,right:o,top:o-1,bottom:1-o});sonne.target.position.set(x,0,z);sonne.position.set(x-10,14,seite>.5?.7:-2.5);c.updateProjectionMatrix();ren.shadowMap.needsUpdate=true}
/* Villa und Bäume verschwinden, wenn sie zwischen Kamera und Gewächshaus stehen */
function kulisse(o,ab){(kulisse.l??=[]).push({o,ab,r:Math.atan2(o.position.x-LX/2,o.position.z-LZ/2)})}
function fensterMat(an){fensterMat.a??=new T.MeshToonNodeMaterial({color:0x4c5f66,emissive:0xe09a38,emissiveIntensity:0});fensterMat.b??=toon(0x4c5f66,{});return an?fensterMat.a:fensterMat.b}
const glut=new T.MeshBasicNodeMaterial({color:0xfff0c0});{const g=new T.Mesh(kiste(.3,.38,.3),glut);g.position.set(PM,3.62,LZ/2);scene.add(g)}

/* Büsche und Bäume draußen, von tree.js gewachsen */
let baumRand,solarBaum,wildBaum,altApfel;/* rückt zur Seite, wenn mehr als vier PV-Anlagen stehen */
{const a=painterly.apply(apple,undefined,{targetHeight:[4,5]}),h=painterly.apply(hydrangea);
 for(const[x,z,s]of[[-4.6,1,3],[-5,8.8,8],[3.4,-4.2,5],[11.6,-4,12],[19,3,9],[17,14,5],[-2,15,14]]){const b=createPlant(a,{seed:s,season:.35});b.position.set(x,-.3,z);b.traverse(o=>{o.castShadow=false});kulisse(b,.55);/* Der eine weicht der Orangerie, der andere rückt zur Seite */const h=new T.Group();h.add(b);scene.add(h);if(x===3.4)altesDort.push(h);if(x===11.6)baumRand=h;if(x===19)solarBaum=h;if(x===-2)wildBaum=h;if(x===-5)altApfel=b}
 for(const[x,z,s]of[[-1.4,2,1],[-1.4,4.3,2],[2,-1.5,3],[8.4,-1.5,4],[12.6,-1.5,6]]){const b=createPlant(h,{seed:s,season:.35});b.position.set(x,-.3,z);b.traverse(o=>{o.castShadow=false});scene.add(b);if(z<0&&x<10)altesDort.push(b)}}

/* ---------- 4 Bewuchs ---------- */
/* Efeu-Plätze: 5 liegt am Boden über der Grabegabel, alle anderen hängen an den Wänden. Nur hinten ergänzen. */
const PLATZ=[{x:1.2,z:0,w:'z'},{x:3.45,z:0,w:'z'},{x:5.41,z:0,w:'z',tuer:true},{x:0,z:1.75,w:'x'},{x:0,z:3.95,w:'x'},{x:6,z:3.6,w:'b'},{x:7.7,z:0,w:'z'},{x:9.95,z:0,w:'z'},{x:12.3,z:0,w:'z'},{x:0,z:6.2,w:'x'}];
const WAND=PLATZ.map((p,i)=>p.w==='b'?-1:i).filter(i=>i>=0);
const efeuArt=(wand)=>({...commonIvy,
 climber:{...commonIvy.climber,reach:wand?[4,4.6]:[1.5,1.8],leaders:wand?5:7,sideSpacing:.3,density:1,leafSpacing:.15,radius:.035,hang:.2,leaderLag:.1,climbingTendency:wand?.8:.1},
 foliage:{...commonIvy.foliage,size:.25,density:1},flowers:undefined,fruit:undefined,
 season:{leafColor:[{t:0,value:'#4f8a3c'},{t:.3,value:'#5d9a42'},{t:.6,value:'#c2a44c'},{t:.95,value:'#c08a4a'}],leafCoverage:[{t:0,value:1},{t:.95,value:.72}]}});
const wandArt=painterly.apply(efeuArt(true)),bodenArt=painterly.apply(efeuArt(false));
/* Eine Efeupflanze samt Stamm. Auch das Vorher-Bild pflanzt sich damit seinen alten Efeu. */
function baueEfeu(p,i,pos){const o={},eltern=STUECKE[p.w]?.voll??scene;
 /* Unsichtbares Rankgerüst im Raum der Pflanze (Wurzel = Ursprung) */
 let host;if(p.w!=='b'){const h=new T.Mesh(p.w==='z'?kiste(2,3.4,.1):kiste(.1,3.4,2));h.position.set(p.w==='z'?0:-.12,1.7,p.w==='z'?-.12:0);h.updateMatrixWorld();host={objects:[h]}}
 o.pf=createPlant(p.w==='b'?bodenArt:wandArt,{seed:21+i*7,host,season:.25,mode:'climb',watchHost:false,worker:false});
 o.pf.position.copy(pos);eltern.add(o.pf);
 if(p.w!=='b'){/* dicker Stamm unten, hier wird gekappt */
  const g=new T.Group(),s=new Satz();for(let k=0;k<4;k++){const a=k*1.7+i;s.stab([Math.cos(a)*.1,0,Math.sin(a)*.05],[Math.cos(a+1.4)*.07,.34,Math.sin(a+1.4)*.04],.055,0x7a5a3c).stab([Math.cos(a+1.4)*.07,.34,Math.sin(a+1.4)*.04],[Math.cos(a+2.4)*.16,.8,0],.045,0x7a5a3c)}
  s.bau(g);g.position.copy(pos).add(p.w==='z'?V(0,0,.12):V(.12,0,0));if(p.w==='x')g.rotation.y=Math.PI/2;eltern.add(g);o.stamm=g}
 return o}
const efeu=PLATZ.map((p,i)=>{
 const nah=.2,pos=p.w==='z'?V(p.x,.04,nah):p.w==='x'?V(nah,.04,p.z):V(p.x,.06,p.z),o={pos,...p};
 if(st.efeu[i]==='weg'){o.weg=1;return o}
 Object.assign(o,baueEfeu(p,i,pos),{weg:0});
 if(o.stamm){const s2=new Satz();s2.add(rohr(.12,.12,.03,10),0xe6c890,0,.02,0);o.schnitt=s2.bau(new T.Group());o.schnitt.position.copy(o.stamm.position).setY(.3);o.schnitt.visible=false;STUECKE[p.w].voll.add(o.schnitt)}
 return o});

/* Scheiben: trüb unter Efeu, klar danach */
const scheiben=[];
const scheibe=(w,h,x,y,z,ry,platz)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicNodeMaterial({transparent:true,side:T.DoubleSide,depthWrite:false}));m.position.set(x,y,z);m.rotation.y=ry;STUECKE[ry?'x':'z'].voll.add(m);
 const s=[];for(const[a,b,c,d]of[[-.5,.3,-.1,.05],[-.1,.05,.5,.2],[-.1,.05,.1,-.5],[-.1,.05,-.3,-.5],[-.1,.05,.1,.5]])s.push(new Satz().stab([a*w,b*h,.02],[c*w,d*h,.02],.011,1).l.get(1)[0]);
 const riss=new T.Mesh(mergeGeometries(s),new T.MeshBasicNodeMaterial({color:0xffffff}));m.add(riss);scheiben.push({m,p:m.position.clone(),riss,platz,w:ry?'x':'z',alt:scheiben.length%6===1})};
/* Kaputt sind alte Schäden und Scheiben, die beim Abreißen von grünem Efeu sprangen. st.ganz merkt sich die ersetzten (Nummer in scheiben). */
const kaputt=i=>{const s=scheiben[i];return!st.ganz.includes(i)&&(s.alt||s.platz>=0&&!!st.riss[s.platz]&&s.p.y<2)};
const erreichbar=i=>{const p=scheiben[i].platz;return p<0||st.efeu[p]==='weg'};
const kaputte=()=>scheiben.map((_,i)=>i).filter(kaputt);
const naechster=(w,a)=>{let b=-1,d=1.25;PLATZ.forEach((p,i)=>{const q=Math.abs((w==='z'?p.x:p.z)-a);if(p.w===w&&!p.tuer&&q<d)d=q,b=i});return b};
for(const y of[1.4,2.67]){PFOSTEN.slice(1).forEach((x,i)=>{const a=PFOSTEN[i],m=(a+x)/2;if(i!==4)scheibe(x-a-.08,1.2,m,y,0,0,naechster('z',m))});for(let i=0;i<7;i++)scheibe(WZ-.08,1.2,0,y,(i+.5)*WZ,Math.PI/2,naechster('x',(i+.5)*WZ))}
scheibe(1,1.7,5.41,1.7,.0,0,2);
/* Die Türscheibe hängt am Türflügel */
const TUERGLAS=scheiben.length-1;{const m=scheiben[TUERGLAS].m;tuerNetz.add(m);m.position.x-=TUERX}
/* Schmutz: je Feld ein Netz mit Schlieren vor dem Glas, das beim Putzen verblasst. blank: 0 schmutzig, 1 geputzt */
const schmutzBild=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),q=rng(17),fleck=(x,y,a,b,f)=>{for(const u of[-256,0,256])for(const v of[-256,0,256]){g.fillStyle=f;g.beginPath();g.ellipse(x+u,y+v,a,b,0,0,6.3);g.fill()}};
 g.fillStyle='rgba(120,116,78,.3)';g.fillRect(0,0,256,256);for(let i=0;i<70;i++)fleck(q()*256,q()*256,8+q()*30,6+q()*22,`rgba(${96+q()*30|0},${92+q()*24|0},58,.16)`);for(let i=0;i<34;i++)fleck(q()*256,q()*256,1.500+q()*2.500,16+q()*46,'rgba(84,76,44,.3)');for(let i=0;i<60;i++)fleck(q()*256,q()*256,1+q()*3,1+q()*3,'rgba(70,62,36,.5)');
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;return t})();
const blank={},schmutz={};for(const f of Haus.FELDER){blank[f]=+st.haus.sauber.includes(f);schmutz[f]=new T.MeshBasicNodeMaterial({map:schmutzBild,transparent:true,side:T.DoubleSide,depthWrite:false})}
const schmutzNetze=[];function schmutzNetz(ecken,eltern,mat,x,y,z){const g=new T.BufferGeometry(),uv=[];for(let i=0;i<ecken.length;i+=3)uv.push((ecken[i]+ecken[i+2])*.38,(ecken[i+1]+(eltern===tuerNetz?0:ecken[i+2]*.4))*.38);g.setAttribute('position',new T.Float32BufferAttribute(ecken,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));const m=new T.Mesh(g,mat);m.position.set(x,y,z);m.renderOrder=1;eltern.add(m);schmutzNetze.push(m)}
for(const f of Haus.FELDER)if(typeof f==='number'){const e=[];for(const s of scheiben)if(s.platz===f){s.m.updateMatrix();const g=s.m.geometry.toNonIndexed().applyMatrix4(s.m.matrix);e.push(...g.attributes.position.array)}schmutzNetz(e,f===Haus.TUERFELD?tuerNetz:STUECKE[PLATZ[f].w].voll,schmutz[f],PLATZ[f].w==='x'?.02:0,0,PLATZ[f].w==='z'?.02:0)}
/* Dachflächen und Giebel über mehreren Feldern werden mit jedem Feld ein Stück sauberer */
const sauberkeit=n=>{const l=Haus.WAENDE[Haus.wandVon(n)].felder;return l.reduce((a,f)=>a+blank[f],0)/l.length};
for(const n in STUECKE){const q=STUECKE[n];if(q.flaeche)schmutzNetz(q.flaeche,q.voll,q.schmutz=schmutz[n]??schmutz.o.clone(),-q.nx*.02,-.02*(q.ab<0),-q.nz*.02)}
/* Lichtbahnen je Wandstück */
const strahlMat=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');let q=g.createLinearGradient(0,0,0,64);q.addColorStop(0,'#fff');q.addColorStop(1,'#000');g.fillStyle=q;g.fillRect(0,0,64,64);q=g.createLinearGradient(0,0,64,0);q.addColorStop(0,'#000');q.addColorStop(.5,'#fff');q.addColorStop(1,'#000');g.globalCompositeOperation='multiply';g.fillStyle=q;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
const strahlen=[];
PLATZ.forEach((p,i)=>{if(p.w==='b')return;for(const d of[-.55,.45]){const g=new T.BufferGeometry(),b=.85,q=p.w==='z'?[p.x+d,3.2,.05,p.x+d+b,3.2,.05,p.x+d+1.2,.06,3.6,p.x+d+b+1.5,.06,3.6]:[.05,3.2,p.z+d,.05,3.2,p.z+d+b,4.2,.06,p.z+d+.7,4.2,.06,p.z+d+b+1];
 g.setAttribute('position',new T.Float32BufferAttribute(q,3));g.setAttribute('uv',new T.Float32BufferAttribute([0,1,1,1,0,0,1,0],2));g.setIndex([0,2,1,1,2,3]);
 const m=new T.Mesh(g,new T.MeshBasicNodeMaterial({map:strahlMat,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false,opacity:0}));m.renderOrder=5;scene.add(m);strahlen.push({m,platz:i})}});

/* Ackerwinde in den Beeten, eigene Blätter */
const blattMat=toon(0xffffff,{side:T.DoubleSide}),bluetenMat=toon(0xffffff,{side:T.DoubleSide,emissive:0x9cc7d8,emissiveIntensity:0});
const winde=BEETE.slice(0,WINDE).map(([bx,bz])=>{const l=[],b=[];for(let k=0;k<9;k++){let x=(r()-.5)*2.2,z=(r()-.5)*.8,a=r()*6.3;for(let i=0;i<24;i++){a+=(r()-.5)*.8;x+=Math.cos(a)*.1;z+=Math.sin(a)*.08;const y=.12+Math.abs(Math.sin(i*.3+k))*.42;l.push({p:V(x,y,z),q:dreh(.7+r(),r()*6.3,0),s:.19+r()*.09,c:BLATT[r()*3|0]});if(i%7===3)for(let q=0;q<5;q++)b.push({p:V(x,y+.1,z),q:dreh(.85,q*1.257,0),s:.17,c:0xfff6f4})}}
 const g=new T.Group();g.add(haufen(HERZ,blattMat,l),haufen(ZIPFEL,bluetenMat,b));g.position.set(bx,.36,bz);scene.add(g);return{g,x:bx,z:bz,s:1,ziel:1}});

/* Giersch auf dem Boden, je Feld ein Netz, dazwischen ein paar weiße Dolden */
const OVAL=blattform([[0,0],[.3,.25],[.34,.55],[0,1]]);
const giersch=Garten.GIERSCH.map(([gx,gz],k)=>{const q=rng(90+k),l=[];for(let i=0;i<46;i++){const a=q()*6.3,d=Math.sqrt(q())*.58;l.push({p:V(Math.cos(a)*d,.05+q()*.26,Math.sin(a)*d),q:dreh(.75+q()*.6,q()*6.3,0),s:.25+q()*.17,c:BLATT[q()*3|0]})}
 for(let d=0;d<2;d++){const x=(q()-.5)*.6,z=(q()-.5)*.6,y=.42+q()*.12;for(let i=0;i<7;i++)l.push({p:V(x,y,z),q:dreh(1.2,i*.9,0),s:.13,c:0xfbf6e6})}
 const g=haufen(OVAL,blattMat,l);g.position.set(gx+.5,0,gz+.5);scene.add(g);return{g,x:gx+.5,z:gz+.5,s:1,ziel:1}});
const messerNetz=new T.Group();{const s=new Satz();DING.messer[1](s);const g=s.bau(new T.Group());g.scale.setScalar(.62);g.rotation.set(Math.PI/2,0,.9);messerNetz.add(g);const m=giersch[Garten.MESSERFELD];messerNetz.position.set(m.x-.1,.12,m.z-.15);scene.add(messerNetz)}

/* Pflanzen in den Beeten: je 5 × 2 Plätze. inHand ist der gewählte Samen. */
const saat=new Beet(scene);let inHand=null,werkzeug=null,nah=null,pollen=null; /* pollen: Sorte am Pinsel. werkzeug: schaufel, kanne, korb, schere, nur in der Beetansicht pinsel und tuete, oder null. Ohne Auswahl tut ein Tipp, was gerade passt. */
const platz=(b,i)=>Bau.lokal(BEETE[b],(i%5-2)*.5,i<5?-.27:.27);
/* Steht Beet b in der Beetansicht von Beet n davor oder dahinter? Dann verdeckt es die Sicht. */
const imWeg=(b,n)=>{const o=BEETE[b],m=BEETE[n],a=m[2]?1:0;return Math.abs(o[a]-m[a])<1.35+(!o[2]===!m[2]?1.35:.65)};
const beetFrei=b=>b>=WINDE||st.winde[b]===-1;
function maleBeete(){const l=[];st.garten.beete.forEach((beet,b)=>{const durst=Garten.ohneWasser(st.garten,b);if(beetFrei(b)&&(nah===null||b===nah||!imWeg(b,nah)))beet.forEach((p,i)=>{const hier=nah===b;const[x,z]=platz(b,i);if(p){l.push({k:p.k,x,y:.372,z,wuchs:Garten.wuchs(p),samen:b*31+i*7+3,welk:p.welk,nass:p.nass});if((hier||werkzeug==='kanne')&&durst.includes(p))l.push({x,y:.374,z,fleck:0x7fc4e0,gross:true});if(p.reift)l.push({x,y:.374,z,fleck:0x8c5ac0,gross:true});else if((hier||werkzeug==='korb')&&Garten.reif(p)&&(!hier||werkzeug!=='pinsel'||(pollen?p.k!==pollen&&p.k.slice(0,2)===pollen.slice(0,2):Zucht.partner(st.garten,p.k).length)))l.push({x,y:.374,z,fleck:hier&&werkzeug==='pinsel'?0xe8709a:0xffc93c,gross:true})}else if(inHand?Ora.passt(st.garten,b,inHand):hier||werkzeug==='schaufel')l.push({x,y:.372,z,fleck:0xc79a5e,gross:hier?!!inHand:werkzeug==='schaufel'})})});saat.setze(l)}
/* Verkaufskiste und Paket an der Doppeltür */
const kisteNetz=new T.Group(),kisteVoll=new T.Group(),paketNetz=new T.Group();
{const s=new Satz(),H=F.holz;s.add(kiste(.95,.08,.75),H,0,.1,0);for(const q of[-1,1])s.add(kiste(.95,.16,.06),H,0,.24,q*.36).add(kiste(.95,.16,.06),H,0,.46,q*.36).add(kiste(.06,.16,.7),H,q*.45,.24,0).add(kiste(.06,.16,.7),H,q*.45,.46,0);for(const x of[-.45,.45])for(const z of[-.35,.35])s.add(kiste(.09,.58,.09),0x7d4c28,x,.29,z);s.bau(kisteNetz);
 const v=new Satz();[[-.25,.12,0xd6402b],[.05,-.12,0xf2c230],[.28,.1,0x6f9a3a],[-.08,.14,0xcf2f55],[-.28,-.14,0x6f9a3a],[.25,-.16,0xd6402b]].forEach(([x,z,c],i)=>v.add(kugel(.15),c,x,.42+i%2*.05,z));v.bau(kisteVoll);kisteNetz.add(kisteVoll);kisteNetz.position.set(9.3,.04,10.25);scene.add(kisteNetz);
 const p=new Satz();DING.paket[1](p);p.bau(paketNetz);paketNetz.scale.setScalar(.72);paketNetz.position.set(5.95,.04,10.3);paketNetz.rotation.y=.35;scene.add(paketNetz)}
/* Ein goldener Pfeil hüpft über dem Paket, bis es ausgepackt ist */
const paketPfeil=(()=>{const g=new T.Group(),s=new Satz();s.add(rohr(.3,.001,.42,4),0xffc93c,0,0,0).add(kiste(.2,.38,.2),0xffc93c,0,.38,0);s.bau(g);g.position.set(5.95,1.75,10.3);scene.add(g);return g})();
/* Der Raritätenhändler mit seinem Karren auf dem Vorplatz, nur an Tagen, an denen er da ist */
const haendlerNetz=(([x,z,d])=>ding('haendler',x,-.3,z,.95,d))(Bau.VORGARTEN.haendler.ort);

/* Grabegabel unter dem Bodenefeu */
const gabelForm=()=>{const s=new Satz();s.stab([-.8,0,0],[.35,0,0],.04,F.holz).stab([-.8,0,-.14],[-.8,0,.14],.04,F.holz).stab([.35,0,-.2],[.35,0,.2],.032,F.stahl);for(const z of[-.2,-.07,.07,.2])s.stab([.35,0,z],[.85,.02,z],.024,F.stahl);return s.bau(new T.Group())};
const gabel=gabelForm();gabel.position.set(6,.12,3.6);gabel.rotation.y=-.5;scene.add(gabel);

const punkt=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'#fff');q.addColorStop(.25,'rgba(255,255,255,.55)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
const schein=(c,s,x,y,z)=>{const p=new T.Sprite(new T.SpriteNodeMaterial({map:punkt,color:c,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false}));p.scale.setScalar(s);p.position.set(x,y,z);p.renderOrder=6;scene.add(p);return p};
const paketGlanz=schein(0xffd25a,2.6,5.95,.5,10.3),glanz=schein(0xfff2b0,.7,6.3,.55,3.4),tuerGlanz=schein(0xffd25a,1.5,4.95,1.35,.4),hof=schein(0xffb454,4.4,PM,3.62,LZ/2);
feuer=schein(0xffb060,1.5,...ora.waermeOrt);
const vorhof=vorgartenBild(scene,schein);
/* Die Streuobstwiese links vom Haus. Der eine Baum weicht ihr, der alte Apfelbaum bleibt und gehört dann dazu */
const obst=wiesenBild(scene,schein,wildBaum);
const dorfbild=dorfBild(scene,schein);
/* Gäste sitzen auf der Spitze ihrer Pflanze. Ist sie geerntet, weichen sie zu den Blumenkästen auf der Terrasse aus */
const besuch=gaesteBild(scene,(b,i)=>{const q=st.garten.beete[b]?.[i];if(!q||!Garten.reif(q))return null;const[x,z]=platz(b,i);return[x,.42+lies(q.k).art.hoch,z]},cam);
const zeigGaeste=()=>besuch.zeig(Gast.heute(st.garten),id=>!Gast.bekannt(st.garten,id));
function gastTipp(id){const a=Gast.GAST[id];besuch.froh(id);if(Gast.eintragen(st.garten,id,st.tag)){klang('fund');zeigGaeste();sichern();sag(`${a.name} steht jetzt im Gästebuch.`);shop.beutelZu();gedrueckt.clear();return gaeste.neu(id)}klang('raschel');sag(`${a.name}: ${a.text}`)}
/* Morgens: wer neu ist, und wer jetzt bleibt */
const gastText=r=>[r.neu.length?(a=>a.nacht?'Ein unbekannter Gast wartet auf die Nacht. Schalte auf Nacht um und sieh draußen nach.':`Ein unbekannter Gast ist da. Such den goldenen Ring${st.nacht?', er ist bei Tag zu sehen':''}.`)(Gast.GAST[r.neu[0]]):'',r.eingezogen.length?`Zum dritten Mal da und jetzt eingezogen: ${Gast.GAST[r.eingezogen[0]].name}.`:''].filter(Boolean).join(' ');
/* Nachts scheinen Laternen und Lichterkette */
const gemuetlich=[...LATERNEN.map(([x,z])=>['laterne',schein(0xffb454,1.5,x,.02,z)]),...BIRNEN.filter((_,i)=>i%2).map(q=>['kette',schein(0xffc46a,.85,...q)])];
for(const[k,p]of gemuetlich)festNetz[k].add(p);
const fliegen=Array.from({length:30},()=>{const p=schein(0xffe58a,.2,0,0,0);p.userData.b=[r()*LX,.5+r()*2.6,r()*LZ];return p});

/* Fallende Blätter beim Abziehen */
const flug=[];const flugNetz=haufen(HERZ,blattMat,Array.from({length:70},()=>({p:V(0,-9,0),q:dreh(0,0,0),s:.001,c:0xffffff})));scene.add(flugNetz);
function wirbel(p,farbe,breit){for(let i=0;i<34;i++){const x=(Math.random()-.5)*breit;flug.push({p:V(p.x+(p.w==='x'?.3:x),.3+Math.random()*(p.w?2.8:.5),p.z+(p.w==='x'?x:.3)),v:V((p.w==='x'?1:0)*Math.random()*1.4+(Math.random()-.5),Math.random()*1.2,(p.w==='x'?0:1)*Math.random()*1.4+(Math.random()-.5)),a:Math.random()*6,s:.2,t:0,c:farbe[Math.random()*farbe.length|0]})}while(flug.length>70)flug.shift()}

/* ---------- 5 Figur ---------- */
const fig=new T.Group(),teil={};scene.add(fig);
{const jean=0x44668a,hemd=0xc94f34,haut=0xe8b48c;
 const nimm=(n,x,y,z,f)=>{const g=new T.Group();g.position.set(x,y,z);const s=new Satz();f(s);s.bau(g);fig.add(g);teil[n]=g};
 for(const[n,x]of[['bl',-.12],['br',.12]])nimm(n,x,.6,0,s=>s.add(rohr(.09,.1,.5,10),jean,0,-.24,0).add(kiste(.17,.14,.3),0x4a3526,0,-.52,.05));
 nimm('rumpf',0,0,0,s=>s.add(rohr(.2,.25,.55,14),jean,0,.8,0).add(rohr(.17,.215,.22,14),hemd,0,1.12,0).add(kugel(.2),haut,0,1.4,0).add(kugel(.21),0x6a3b22,0,1.39,-.05).add(rohr(.4,.42,.04,22),0xe6c069,0,1.52,0).add(rohr(.17,.22,.17,16),0xe6c069,0,1.61,0));
 for(const[n,x]of[['al',-.23],['ar',.23]])nimm(n,x,1.16,0,s=>s.add(rohr(.06,.06,.4,8),hemd,0,-.18,0).add(kugel(.075),haut,0,-.42,0));
 const h=gabelForm();h.rotation.set(0,0,-Math.PI/2);h.position.set(0,-.5,.1);h.visible=false;teil.ar.add(h);teil.gabel=h;
 for(const[k,m,y]of[['kanne',.42,-.72],['schere',.3,-.78],['korb',.36,-.78],['schaufel',.34,-.86]]){const s=new Satz();DING[k][1](s);const g=s.bau(new T.Group());g.scale.setScalar(m);g.position.set(0,y,.12);g.rotation.y=-Math.PI/2;g.visible=false;teil.ar.add(g);teil[k]=g}
 /* Fürs Renovieren: rechts das Werkzeug, links Eimer oder Lackdose */
 const halte=(n,arm,f)=>{const s=new Satz();f(s);const g=s.bau(new T.Group());g.visible=false;teil[arm].add(g);teil[n]=g};
 halte('lappen','ar',s=>s.add(kiste(.3,.07,.26),0xf3ead2,0,-.51,.02).add(kiste(.28,.2,.05),0x7fb4c9,0,-.58,.15));
 halte('eimer','al',s=>s.add(rohr(.17,.12,.26,16),0x7f9aa3,0,-.72,0).add(rohr(.15,.15,.02,16),0x9fdcf2,0,-.6,0).stab([-.16,-.6,0],[0,-.45,0],.014,F.stahl).stab([.16,-.6,0],[0,-.45,0],.014,F.stahl));
 halte('quast','ar',s=>s.stab([0,-.36,0],[0,-.66,0],.03,F.holz).add(kiste(.2,.08,.08),0xe0b54a,0,-.69,0).add(kiste(.19,.13,.07),0x6fa98c,0,-.79,0));
 halte('dose','al',s=>s.add(rohr(.13,.13,.22,16),0xd5dcda,0,-.7,0).add(rohr(.133,.133,.11,16),0x6fa98c,0,-.7,0).add(rohr(.11,.11,.02,16),0x6fa98c,0,-.59,0).stab([-.13,-.6,0],[0,-.45,0],.013,F.stahl).stab([.13,-.6,0],[0,-.45,0],.013,F.stahl));
 halte('messer','ar',s=>s.add(rohr(.04,.05,.26,10),F.holz,0,-.5,0).add(rohr(.055,.055,.03,10),0xe0b54a,0,-.64,0).add(kiste(.15,.22,.025),F.stahl,0,-.76,0));
 halte('dreher','ar',s=>s.add(rohr(.05,.06,.2,10),0xa3421f,0,-.48,0).stab([0,-.56,0],[0,-.86,0],.02,F.stahl).add(kiste(.06,.05,.02),F.stahl,0,-.87,0))}
const katze=streuner(katzeNetz,KATZE,{raster:()=>dicht,frei:freiesFeld,route,ort:Bau.ort,feld:Bau.feld,boden:Bau.boden}),fest=festBild(scene,teil.rumpf,katze.hut);
fig.position.set(PM,.04,9.6);fig.rotation.y=-2.6;fig.rotation.order='YXZ';

/* Wegsuche auf einem 25-cm-Raster, samt Vorgarten */
const {R,NX,NZ,feld}=Bau,laufraster=()=>Bau.gitter(BEETE,Bau.vorgarten(hatDing),Wiese.gelaende(st.garten));let dicht=laufraster();
function freiesFeld(zx,zz,d=dicht){const z=feld(zx,zz);if(!d[z])return z;let b=1e9,q=z;for(let i=0;i<d.length;i++)if(!d[i]){const a=(i%NX-z%NX)**2+((i/NX|0)-(z/NX|0))**2;if(a<b)b=a,q=i}return q}
function weg(zx,zz){const z=freiesFeld(zx,zz);/* Von der Schaukel geht es am Platz davor los */const l=route(sitzt?.vor??fig.position,new Set([z]),dicht)?.weg??[feldMitte(z)];return sitzt&&!l.length?[sitzt.vor.clone()]:l}
const feldMitte=c=>{const[x,z]=Bau.ort(c);return V(x,.04,z)};
/* Kürzester Weg zum nächsten der Zielfelder, null ohne Verbindung. eng: Felder, die möglichst gemieden und nicht schräg abgekürzt werden */
function route(start,ziele,dicht,eng){const s=feld(start.x,start.z);let ende=-1;
 const von=new Int32Array(NX*NZ).fill(-1),k=new Float32Array(NX*NZ).fill(1e9),offen=new Set([s]);k[s]=0;
 while(offen.size){let c=-1,b=1e9;for(const o of offen)if(k[o]<b)b=k[o],c=o;offen.delete(c);if(ziele.has(c)){ende=c;break}const x=c%NX,y=c/NX|0;
  for(let dx=-1;dx<2;dx++)for(let dy=-1;dy<2;dy++){const X=x+dx,Y=y+dy,n=Y*NX+X;if(X<0||Y<0||X>=NX||Y>=NZ||dicht[n]||(dx&&dy&&(dicht[y*NX+X]||dicht[Y*NX+x])))continue;const g=k[c]+(dx&&dy?1.414:1)*(eng?.[n]?1.6:1);if(g<k[n]-1e-4){k[n]=g;von[n]=c;offen.add(n)}}}
 if(ende<0)return null;const l=[];for(let c=ende;c>=0&&c!==s;c=von[c])l.unshift(feldMitte(c));
 /* Ecken glätten: Zwischenpunkte auf freier Sichtlinie auslassen */
 const frei=(a,b)=>{const n=Math.ceil(a.distanceTo(b)/.08);for(let i=0;i<=n;i++){const q=a.clone().lerp(b,i/n),c=feld(q.x,q.z);if(dicht[c]||eng?.[c])return false}return true};
 const aus=[];let a=V(start.x,.04,start.z);while(l.length){let i=l.length-1;while(i>0&&!frei(a,l[i]))i--;a=l[i];aus.push(a);l.splice(0,i+1)}return{weg:aus,ende}}

/* ---------- 6 Licht, Tag und Nacht ---------- */
const hemi=new T.HemisphereLight(),sonne=new T.DirectionalLight();sonne.position.set(-3,14,-2.5);sonne.target.position.set(7,0,4.8);const gegen=new T.DirectionalLight();gegen.position.set(16,9,14);gegen.target.position.set(7,0,4);scene.add(hemi,sonne,sonne.target,gegen,gegen.target);
sonne.castShadow=true;sonne.shadow.mapSize.setScalar(2048);sonne.shadow.bias=-.0008;sonne.shadow.normalBias=.04;Object.assign(sonne.shadow.camera,{left:-11,right:11,top:10,bottom:-10,near:1,far:36});
const lampe=new T.PointLight(0xffb454,0,19,1.45);lampe.position.set(PM,3.4,LZ/2+.4);scene.add(lampe);
const TAG={bg:0xf4dfae,himmel:0xfff0cf,boden:0x9a7a4a,h:1.9,sonne:0xffd48c,s:2.7,strahl:0xffe2a0,st:.34,glas:0xd6ecdc,trueb:0x8a935a},NACHT={bg:0x0f2730,himmel:0x7ba6c4,boden:0x20383a,h:.7,sonne:0x9ecbe8,s:1.05,strahl:0xa9dcf0,st:.22,glas:0x6fa9b8,trueb:0x2f4a42};
let nacht=st.nacht?1:0,hell=0;const c1=new T.Color(),c2=new T.Color(),mix=(z,a,b,k)=>z.set(a).lerp(c2.set(b),k);
const klar=PLATZ.map((_,i)=>st.efeu[i]==='weg'?1:0);
function licht(){const n=weich(nacht);hell=WAND.reduce((a,i)=>a+klar[i],0)/WAND.length;
 mix(scene.background,TAG.bg,NACHT.bg,n);scene.fog.color.copy(scene.background);
 mix(hemi.color,TAG.himmel,NACHT.himmel,n);mix(hemi.groundColor,TAG.boden,NACHT.boden,n);hemi.intensity=(TAG.h+(NACHT.h-TAG.h)*n)*(.78+.34*hell);
 mix(sonne.color,TAG.sonne,NACHT.sonne,n);gegen.color.copy(hemi.color);gegen.intensity=1.15-.75*n;sonne.intensity=TAG.s+(NACHT.s-TAG.s)*n;
 for(const m in STUECKE){const q=STUECKE[m];if(!q.glas)continue;const k=sauberkeit(m);mix(q.glas.color,TAG.trueb,NACHT.trueb,n).lerp(mix(new T.Color(),TAG.glas,NACHT.glas,n),.35+.65*k);q.glas.opacity=.3-.1*k;q.schmutz.color.setScalar(1-.62*n);q.schmutz.opacity=1-k}for(const f of Haus.FELDER){schmutz[f].color.setScalar(1-.62*n);schmutz[f].opacity=1-blank[f]}for(const m of schmutzNetze)m.visible=m.material.opacity>.01;lampe.intensity=34*n;mix(ora.glas.color,TAG.glas,NACHT.glas,n);feuer.material.opacity=.3+.45*n;glut.color.set(0xfff0c0).lerp(c2.set(0xffd27a),n);hof.material.opacity=.55*n;hof.visible=n>.01;fensterMat.a.emissiveIntensity=n;bluetenMat.emissiveIntensity=.45*n;scheinMat.opacity=.04+.1*n;
 scheiben.forEach((s,i)=>{const ka=kaputt(i),k=(s.platz<0?1:klar[s.platz]*(.6+.4*blank[s.platz]))*(ka?.6:1),ziel=ka&&st.messer&&!!st.garten.material.glas&&erreichbar(i);mix(c1,TAG.trueb,NACHT.trueb,n);s.m.material.color.copy(c1).lerp(mix(new T.Color(),TAG.glas,NACHT.glas,n),k);s.m.material.opacity=.7-.4*k;if(ziel){s.m.material.color.set(0xffc93c);s.m.material.opacity=.72}s.riss.visible=ka;s.riss.material.color.set(ziel?0x5a3823:n>.5?0xbfdfe6:0xffffff)});
 for(const s of strahlen){mix(s.m.material.color,TAG.strahl,NACHT.strahl,n);s.m.material.opacity=(TAG.st+(NACHT.st-TAG.st)*n)*klar[s.platz]*(.5+.5*blank[s.platz]);s.m.visible=klar[s.platz]>.01}
 fliegen.forEach(f=>f.visible=n>.05);for(const[,p]of gemuetlich){p.visible=n>.05;p.material.opacity=.75*n}}

/* ---------- 7 Regeln ---------- */
const sag=t=>$('text').textContent=t;
/* Die Figur auf der Schaukel, sonst null. k: 0 steht davor, 1 sitzt. ab: Sie steigt gerade ab, erst danach geht sie weiter. vor: Platz davor, mitte: Hierhin schaut die Kamera, damit sie nicht mitschwingt */
let sitzt=null;const SCHWUNG=[.45,.62,.78];
function aufsteigen(){if(pfad.length||tun||schlafend||bauAn||!Wiese.hat(st.garten,'schaukel'))return;const[x,z]=Wiese.DINGE.schaukel.ort;sitzt={k:0,ab:false,n:0,vor:fig.position.clone(),mitte:V(x,fig.position.y,z),dreh:fig.rotation.y};obst.schaukeln(SCHWUNG[0]);klang('raschel');sag('Du schaukelst. Tippe noch einmal auf die Schaukel, dann geht es höher. Tippst du woandershin, steigst du ab.')}
function anschubsen(){const n=sitzt.n=Math.min(SCHWUNG.length-1,sitzt.n+1);obst.schaukeln(SCHWUNG[n]);klang('raschel');sag(n<SCHWUNG.length-1?'Die Schaukel schwingt schon bis an die Zweige.':'Höher geht es nicht. Von hier oben siehst du über den Zaun.')}
function absteigen(sofort){if(!sitzt)return;obst.schaukeln(0);sitzt.ab=true;if(sofort){fig.position.copy(sitzt.vor);fig.rotation.x=0;teil.al.rotation.z=teil.ar.rotation.z=0;sitzt=null}}
/* Nach obst.bewege, damit die Figur genau auf dem Brett bleibt */
function sitze(dt){const s=sitzt;s.k=Math.max(0,Math.min(1,s.k+(s.ab?-1:1)*dt/(ruhig?.01:.5)));const k=weich(s.k),[dy,dx]=obst.schaukelsitz(c0),u=Math.atan2(Math.sin(dy-s.dreh),Math.cos(dy-s.dreh));
 fig.position.lerpVectors(s.vor,c0,k);fig.position.y+=Math.sin(k*Math.PI)*.25;fig.rotation.set(dx*k,s.dreh+u*k,0);
 /* Beim Vorschwingen streckt sie die Beine, beim Zurückschwingen zieht sie sie an */const b=(-1.35-dx*.35)*k;teil.bl.rotation.x=teil.br.rotation.x=b;teil.al.rotation.x=teil.ar.rotation.x=-2.7*k;teil.ar.rotation.z=.55*k;teil.al.rotation.z=-.55*k;
 if(s.ab&&!s.k)absteigen(true)}
let tun=null,pfad=[],akt=0,geraet=null,schlafend=false;
/* Mit Kanne oder Korb darf man mehrere Beete schnell hintereinander antippen. arbeit[0] läuft gerade, der Rest wartet. Jeder andere Weg verwirft die Reihe. */
const arbeit=[];
function anstellen(a){/* Zur Kiste geht es nach jedem weiteren Beet noch einmal */if((a.was==='kiste'?arbeit.slice(-1):arbeit).some(q=>q.was===a.was)&&!a.nochmal)return;arbeit.push(a);if(arbeit.length===1)weiter();else if(a.name)sag(`${a.name} kommt gleich dran.`)}
function erledige(a){if(a.fertig)return;a.fertig=true;a.f()}
function weiter(){const a=arbeit[0];if(a)geh(...a.ort(),()=>{const da=arbeit[0]===a;if(da)arbeit.shift();erledige(a);if(da)weiter()},a.blick,a.mit,true)}
/* mit nennt, was die Figur für diese Arbeit in der Hand hat, siehe zeigTeil. Ohne Angabe ist die Hand leer. */
function geh(x,z,f,blick,mit=()=>'',reihum=false){if(!reihum)arbeit.length=0;pfad=weg(x,z);absteigen();tun=f?{f,blick,mit}:null;akt=0;geraet=null;if(!pfad.length)ankunft();zeigTeil()}
function ankunft(){if(!tun)return;if(tun.blick)fig.rotation.y=Math.atan2(tun.blick.x-fig.position.x,tun.blick.z-fig.position.z);const q=tun;geraet=q.mit();zeigTeil();tun=null;akt=q.still?0:.0001;setTimeout(()=>{q.f();anzeige();sichern()},ruhig?50:420)}
const vor=o=>o.w==='z'?[o.x,.85]:o.w==='x'?[.85,o.z]:[o.x-.2,o.z+1];
function kappen(i){const o=efeu[i];if(st.efeu[i]!=='gruen')return ziehen(i);st.efeu[i]='gekappt';klang('schnipp');
 /* Die gute Schere nimmt den nächsten grünen Stamm gleich mit */
 let j=-1,d=1e9;if(st.garten.besitz.schere)for(const k of WAND){const a=st.efeu[k]==='gruen'?PLATZ[k]:null,e=a&&Math.hypot(a.x-o.x,a.z-o.z);if(a&&e<d)d=e,j=k}
 if(j>=0){st.efeu[j]='gekappt';return sag('Zwei Stämme auf einmal gekappt. Über Nacht vertrocknet der Efeu und lässt das Glas los.')}
 sag('Gekappt. Über Nacht vertrocknet der Efeu und lässt das Glas los.')}
function ziehen(i){const o=efeu[i],z=st.efeu[i];if(z==='weg')return;
 if(i!==5&&z!=='trocken'&&!st.gewarnt[i]){st.gewarnt[i]=true;klang('knirsch');o.zitter=1;return sag(z==='gekappt'?'Noch sitzt er fest, das Glas knirscht. Bis morgen warten?':'Das Glas knirscht! Der Efeu hält die Scheiben fest. Besser zuerst unten am Stamm kappen.')}
 const riss=i!==5&&z!=='trocken';st.efeu[i]='weg';setTimeout(()=>{pruefeGlas();sichern()},0);st.kompost++;o.fall=.0001;wirbel(PLATZ[i],z==='trocken'?[0xa08a3c,0x8a5f33,0xb99a4c]:[0x3f7034,0x568b3a,0x7ba044],1.9);klang('raschel');
 if(i===5){sag('Unter dem Efeu liegt eine Grabegabel! Tippe darauf, um sie aufzuheben.');return klang('fund')}
 if(riss){st.riss[i]=true;klang('klirr');sag('Licht fällt herein, aber beim Reißen sind Scheiben gesprungen. Mit einem Kittmesser lassen sie sich ersetzen.')}
 else{klang('licht');sag(i===2?'Eine alte Tür! Tippe sie an, um zu sehen, was ihr fehlt.':st.haus.sauber.includes(i)?'Der Efeu löst sich sauber, und Licht fällt herein.':'Der Efeu löst sich sauber, und Licht fällt herein. Tippe auf das schmutzige Glas, um es zu putzen.')}}
function graben(k){if(st.winde[k]!==0)return;const w=winde[k];w.ziel=0;wirbel({x:w.x,z:w.z},BLATT,2);
 if(st.gabel){st.winde[k]=-1;st.kompost++;klang('graben');sag('Mit der Wurzel ausgehoben. Jetzt ist das Beet frei zum Pflanzen.')}
 else{st.winde[k]=st.tag+2;klang('raschel');sag('Abgerissen, aber die Wurzel steckt noch in der Erde. Dafür bräuchtest du eine Grabegabel.')}}
/* Giersch: nur mit der Grabegabel, ein Stich nimmt bis zu drei Felder */
function gierschTipp(i){if(!st.gabel)return sag('Giersch! Die Wurzeln kriechen unter den Platten. Ohne Grabegabel ist da nichts zu machen.');
 const w=Garten.gierschGraben(st.giersch,i);for(const j of w){giersch[j].ziel=0;wirbel({x:giersch[j].x,z:giersch[j].z},BLATT,1)}st.kompost+=w.length;klang('graben');
 if(w.includes(Garten.MESSERFELD)&&!st.messer){klang('fund');return sag('Unter dem Giersch liegt ein Kittmesser! Tippe darauf, um es aufzuheben.')}
 sag(st.giersch.every(z=>z===-1)?'Der letzte Giersch ist weg, und er kommt nicht wieder.':'Ausgegraben. Räume den Fleck ganz, sonst kriecht der Giersch zurück.')}
/* Scheiben ersetzen mit Kittmesser und Fensterglas aus dem Einkauf */
function scheibeTipp(i){const g=st.garten;if(!kaputt(i))return;if(!st.messer)return sag('Diese Scheibe ist kaputt. Zum Ersetzen brauchst du ein Kittmesser. Vielleicht liegt eines unter dem Giersch.');
 if(!g.material.glas)return sag('Dafür fehlt dir Fensterglas. Du bekommst es im Einkauf beim Werkzeug.');
 if(!--g.material.glas)delete g.material.glas;st.ganz.push(i);if(scheiben[i].platz>=0)Haus.putzen(st.haus,scheiben[i].platz);klang('scheibe');klang('licht');const p=scheiben[i].m.getWorldPosition(V(0,0,0));for(let q=0;q<14;q++)flug.push({p:V(p.x+(Math.random()-.5)*.9,p.y+(Math.random()-.5),p.z+(Math.random()-.5)*.9),v:V((Math.random()-.5)*.8,.6,(Math.random()-.5)*.8),a:0,s:.08,t:1,c:0xfff2b0});while(flug.length>70)flug.shift();
 pruefeGlas();licht();const n=kaputte().length;sag(g.heil?'Die letzte Scheibe sitzt! Unter heilem Glas wird die Ernte schöner und bringt je Stück eine Münze mehr.':`Eingesetzt und verkittet. Noch ${n===1?'eine Scheibe ist':n+' Scheiben sind'} kaputt.`)}
/* Renovieren: Ein Tipp auf eine Wand putzt erst das Glas dieses Feldes und streicht dann die ganze Wand */
function funkeln(p,c,breit=1.6){for(let q=0;q<18;q++)flug.push({p:V(p.x+(p.w==='x'?0:(Math.random()-.5)*breit),.8+Math.random()*2.3,p.z+(p.w==='x'?(Math.random()-.5)*breit:0)),v:V((Math.random()-.5)*.6,.4,(Math.random()-.5)*.6),a:0,s:.08,t:1,c});while(flug.length>70)flug.shift()}
const LACKTEXT='Rostschutzlack gibt es im Einkauf beim Werkzeug, eine Dose reicht für eine Wand.';
function wandTat(n,f,p){const h=st.haus,g=st.garten,was=Haus.aufgabe(h,st.efeu,g.material,n,f);
 if(was==='efeu')return sag('Hier verdeckt noch Efeu das Glas. Er muss zuerst weg.');
 if(was==='putzen'){Haus.putzen(h,f);klang('giess');funkeln(p,0x9fdcf2);const r=Haus.restPutzen(h);
  if(f===Haus.TUERFELD)return sag(`Das Türglas ist sauber, dahinter stehen hohe Farne. ${tuerFehlt()}`);
  return sag(!r?'Die letzte Scheibe ist geputzt. So hell war es hier lange nicht!':r<=5?`Blitzblank! Noch ${r===1?'ein Stück Glas ist':r+' Stücke Glas sind'} schmutzig. Dreh die Ansicht, dann siehst du auch die anderen Wände.`:'Blitzblank! Jetzt kommt mehr Licht herein.')}
 if(was==='streichen'){Haus.streichen(h,g.material,n);klang('raschel');klang('licht');funkeln(p,0x6fa98c,3);const r=Haus.restLack(h);licht();
  return sag(r?`Frisch gestrichen, der Rost ist weg. Noch ${r===1?'eine Wand rostet':r+' Wände rosten'}${r<5?'. Dreh die Ansicht, um sie zu sehen':''}.`:'Die letzte Wand ist gestrichen! Im Menü zeigt „Vorher und nachher“, wie es hier einmal aussah.')}
 if(!was)return sag(Haus.wandRest(h,n)||'Hier ist alles sauber und frisch gestrichen.');
 if(was==='lack')return sag('Die Streben sind angerostet. '+LACKTEXT);
 if(was==='warten')return sag('Das Glas ist sauber, aber die Streben rosten. Streichen kannst du sie, wenn der Efeu an dieser Wand ganz weg ist.')}
/* Was der Tür noch fehlt, in einem Satz */
function tuerFehlt(){const g=st.garten,ka=kaputt(TUERGLAS),glas=ka?` Ihre Scheibe ist gesprungen, dafür brauchst du ${st.messer?'':'das Kittmesser und '}Fensterglas.`:'';
 return(st.haus.tuer?'':g.besitz.scharnier?'Die neuen Scharniere hast du schon. Tippe noch einmal auf die Tür.':'Die Tür klemmt, weil ihre Scharniere durchgerostet sind. Neue Türscharniere gibt es im Einkauf beim Werkzeug.')+glas}
function tuerTat(){const h=st.haus,g=st.garten;st.tuer=true;if(Ora.fertig(g)&&!(kaputt(TUERGLAS)&&glasDa()))return hinein();if(kaputt(TUERGLAS)&&st.messer&&g.material.glas)return scheibeTipp(TUERGLAS);
 if(!h.sauber.includes(Haus.TUERFELD))return wandTat('z',Haus.TUERFELD,{x:5.41,z:.3});
 if(!h.tuer){const l=Haus.tuerReparieren(h,g);if(!l){klang('tuer');return sag(tuerFehlt())}tuerAuf=true;zeigTuer();klang('tuer');klang('fund');return sag(`Die neuen Scharniere sitzen, und die Tür schwingt auf! Zwischen den Farnen steht eine Blechdose mit seltenen Samen: ${l.map(warenname).join('; ')}.`)}
 if(g.orangerie){if(!tuerAuf)klang('tuer');tuerAuf=true;zeigTuer();return sag(baustand())}tuerAuf=!tuerAuf;zeigTuer();klang('tuer');sag(tuerAuf?'Die Tür steht offen. Vom nächsten Flügel sind nur Mauerreste und Farne übrig. Unter „Bauen“ kannst du dort eine Orangerie bestellen.':'Die Tür ist zu.')}
/* Durch die Tür in die Orangerie und zurück */
const drueben=()=>fig.position.z<-.1;
function hinein(){geh(5.4,drueben()?1.6:-1.7,()=>sag(!drueben()?'Zurück im Gewächshaus.':kaltText()||'Warme, feuchte Luft. Hier wachsen die Tropenpflanzen. Tippe auf ein Beet.'));/* angekommen ist angekommen, hier greift sie nach nichts */if(tun)tun.still=true}
/* Führt der Weg durch die geschlossene alte Tür, bleibt davor stehen, wer kommt, und öffnet sie. Ergebnis: true, solange sie noch nicht weit genug offen ist */
function vorTuer(p,weg){if(!Ora.fertig(st.garten)||!inTuer(p)||p.z>.75||!weg.some(q=>q.z<0!==p.z<0))return false;
 if(!tuerAuf){tuerAuf=true;zeigTuer();if(nah===null)klang('tuer');if(p===fig.position)akt=.0001}
 return tuerSoll()-tuerNetz.rotation.y>.6}
const baustand=()=>{const n=st.garten.orangerie.rest;return n===Ora.BAUTAGE?'Der Platz für die Orangerie ist abgesteckt. Morgen früh fangen die Bauleute an.':`${Ora.BAUTEXT[Ora.BAUTAGE-1-n]} Noch ${n===1?'eine Nacht':n+' Nächte'}.`};
/* Warum es in der Orangerie gerade kalt ist, oder '' */
const kaltText=()=>{const g=st.garten;return!Ora.fertig(g)?'':g.technik.aus.waerme?'Die Wärmepumpe ist aus, deshalb ruht hier alles. Einschalten kannst du sie unter „Technik“.':Garten.stromplan(g,g.geld+Garten.kistenwert(g)).kalt?'Für den Strom der Wärmepumpe fehlt das Geld, deshalb ruht hier alles.':''};
/* Heil ist das Haus erst, wenn kein Efeu mehr eine Scheibe verdeckt und keine kaputt ist */
function pruefeGlas(){st.garten.heil=!kaputte().length&&WAND.every(i=>st.efeu[i]==='weg')}
/* Die Orangerie ist fertig: Netze und Tippflächen für ihre Beete, neue Laufwege */
function beeteNachziehen(){for(let b=beetNetz.length;b<BEETE.length;b++){beetNetz.push(neuesNetz(...BEETE[b]));neuesZiel(BEETE[b],b)}dicht=laufraster();klang('fund')}
/* wach: Bis dahin zählt kein Tipp auf „Schlafen“, sonst überspringt ein ungeduldiger zweiter Tipp den ganzen Tag */
let wach=0,schau=false;/* schau: Die Kamera zeigt die ganze Streuobstwiese, bis der Spieler ins Bild tippt */const DURCHATMEN=1200,schafZiel=[];
function schlafen(){if(schlafend||performance.now()<wach)return;schlafend=true;absteigen(true);pfad=[];/* Wohin die Figur noch unterwegs war, das erledigt sie vor dem Schlafen */const rest=arbeit.splice(0),noch=tun;tun=null;if(rest.length)rest.forEach(erledige);else if(noch)noch.f();if(rest.length||noch){anzeige();sichern()}const d=$('dunkel');d.textContent='Tag '+(st.tag+1);d.classList.add('an');
 setTimeout(()=>{st.tag++;let t=0,w=0;st.efeu.forEach((z,i)=>{if(z==='gekappt'){st.efeu[i]='trocken';t++}});st.winde.forEach((z,k)=>{if(z>0&&st.tag>=z){st.winde[k]=0;winde[k].ziel=1;w++}});const gn=Garten.gierschNacht(st.giersch,st.tag,st.messer?-1:Garten.MESSERFELD);gn.forEach(j=>giersch[j].ziel=1);fahrtAb();vorhof.aus();const n=Garten.nacht(st.garten,Math.random,st.kompost,!!st.fertig);st.kompost-=n.kompost;st.kompost+=Garten.kompostieren(st.garten);if(n.erloes||n.honig||n.wiese.obst)klang('muenze');/* Der Händler kommt oder geht */dicht=laufraster();ausweichen();katze.morgens(st.tag);const oraNeu=st.garten.orangerie?.rest===0&&!!n.bau;if(oraNeu)beeteNachziehen();
  const neu=n.kreuz.filter(q=>q.neu).map(q=>q.k),alt=n.kreuz.filter(q=>!q.neu);
  const rest=Garten.anzahl(st.garten.ernte),zahl=(n,eins,viele)=>n===1?eins:`${n} ${viele}`;
  /* Wichtiges zuerst, höchstens drei Meldungen. Was die Pflanzen brauchen, steht immer am Ende. Das Paket hat dazu seinen eigenen Knopf. */
  const m=[rest&&`Im Erntekorb ${rest===1?'liegt noch ein Stück':`liegen noch ${rest} Stück`}. Bring ihn zur Holzkiste.`,n.geschenk&&'Vor der Tür liegen zwei Samentütchen, ein Geschenk der Nachbarn.',n.still&&(n.still===1?'Ein Gerät stand still, weil das Geld für den Strom fehlte.':`${n.still} Geräte standen still, weil das Geld für den Strom fehlte.`),!oraNeu&&n.bau,n.wiese.bau,n.wiese.gepflanzt.length&&(n.wiese.gepflanzt.length===1?`Auf der Wiese steht jetzt ein junger Baum: ${Wiese.vollname(Wiese.SORTEN[n.wiese.gepflanzt[0]])}.`:`Auf der Wiese sind ${n.wiese.gepflanzt.length} junge Bäume gepflanzt.`),n.wiese.geliefert.length&&`Neu auf der Wiese: ${n.wiese.geliefert.map(k=>Wiese.DINGE[k].name).join(', ')}.`,n.kalt&&'In der Orangerie blieb es kalt, weil das Geld für den Strom der Wärmepumpe fehlte.',n.erloes&&`Deine Ernte hat ${muenzen(n.erloes)} gebracht${n.strom?`, der Strom hat ${n.strom} gekostet`:''}.`,!n.erloes&&n.strom&&`Der Strom hat ${muenzen(n.strom)} gekostet.`,n.honig&&`Die Bienen haben Honig für ${muenzen(n.honig)} gesammelt.`,n.wiese.obst&&`Dein Obst hat ${muenzen(n.wiese.obst)} gebracht.`,alt.length&&(alt.length===1?`Aus der Kreuzung wurde: ${warenname(alt[0].k)}.`:`${alt.length} Kreuzungen brachten bekannte Sorten.`),n.samen.length&&`${n.samen.length*Garten.samenzahl(st.garten)} eigene Samen sind fertig${n.gesaet?`, ${n.gesaet} davon hat der Samenroboter gleich wieder gesät`:' und liegen im Beutel'}.`,w&&'Die Ackerwinde ist wieder ausgetrieben. Ihre Wurzel muss heraus.',t&&'Der gekappte Efeu ist trocken und lässt sich abziehen.',gn.length&&'Der Giersch ist ein Stück zurückgekrochen.',n.paket&&!n.geschenk&&'An der Doppeltür steht ein Paket.'].filter(Boolean).slice(0,oraNeu?1:3);
  if(st.garten.fest&&st.tag===st.garten.fest+FESTTAGE)m.unshift('Die Geburtstagswoche ist vorbei, und der Schmuck ist wieder verstaut.');
  const gast=gastText(n.gaeste);if(gast)m.unshift(gast);if(m.length>3)m.length=3;
  if(n.haendler)m.unshift('Draußen wartet heute der Raritätenhändler.');
  {const t=Dorf.dorfText(n.dorf);if(t){m.unshift(t);if(m.length>3)m.length=3}}
  if(oraNeu)m.unshift(n.bau);
  if(n.wiese.ganz)m.unshift('Deine Streuobstwiese ist vollendet! Alles ist gebaut, und zwölf Bäume tragen Obst.');schau=n.wiese.etappe;if(schau||n.wiese.ganz)klang('fund');
  if(n.reif||n.welk)m.push(!n.reif?zahl(n.welk,'Eine Pflanze ist welk.','Pflanzen sind welk.'):zahl(n.reif,'Eine Pflanze ist reif','Pflanzen sind reif')+(n.welk?`, ${n.welk===1?'eine ist':n.welk+' sind'} welk.`:'.'));
  if(n.wiese.reif)m.push(n.wiese.reif===1?'Auf der Wiese ist ein Baum reif.':`Auf der Wiese sind ${n.wiese.reif} Bäume reif.`);
  if(n.fahrt)m.push(`Der Erntehelfer fährt los und holt ${n.fahrt===1?'eine reife Pflanze':n.fahrt+' reife Pflanzen'}.`);
  sag(m.join(' ')||'Ein neuer Morgen im Gewächshaus.');losfahren();maleBeete();anzeige();sichern();d.classList.remove('an');schlafend=false;wach=performance.now()+DURCHATMEN;if(neu.length){klang('fund');buch.neu(neu)}else jahr()},1300)}
/* Ein Tipp aufs Beet: pflanzen, ernten oder gießen, je nachdem, was gerade passt */
/* Ein Beet, das mit der Kanne angetippt wurde, wird gegossen, auch wenn inzwischen etwas anderes in der Hand liegt */
function mitWerkzeug(w,f){const alt=[werkzeug,inHand];if(werkzeug===w)return f();werkzeug=w;inHand=null;f();[werkzeug,inHand]=alt;maleBeete()}
function beetGiessen(b,i=0){const g=st.garten,l=g.beete[b];
 if(!Garten.ohneWasser(g,b).length)return sag(l.some(q=>q&&Garten.durstig(q))?`Hier gießt über Nacht ${Garten.giesser(g,b)}.`:l.some(q=>q&&!Garten.reif(q))?'Dieses Beet ist für heute feucht genug.':l.some(q=>q)?'Hier ist alles reif und braucht kein Wasser. Nimm den Erntekorb.':'In diesem Beet wächst noch nichts.');
 const n=Garten.giessen(g,b,i),zwei=Garten.mitgiessen(g,b),rest=l.some(q=>q&&Garten.durstig(q));klang('giess');tropfen(b);if(zwei>=0)tropfen(zwei);maleBeete();sag(rest?`${n} Pflanzen gegossen, die Kanne ist leer. Tippe noch einmal für den Rest.`:zwei>=0?`Gegossen, und das Wasser aus der Tonne hat auch für ${beetName(zwei)} gereicht.`:'Gegossen. Über Nacht wachsen sie weiter.')}
/* Bollerwagen oder Erntehelfer nehmen einem den Weg zur Kiste ab */
const vonSelbst=()=>({wagen:'Heute Abend rollt alles im Bollerwagen zur Kiste.',helfer:'Der Erntehelfer bringt heute Abend alles zur Kiste.'})[Garten.traeger(st.garten)]??'';
const falschText=b=>Ora.imWarmen(st.garten,b)?'In der Orangerie wachsen nur Tropenpflanzen.':'Tropenpflanzen brauchen Wärme. Sie wachsen nur in der Orangerie.';
/* Gießt der Tropfschlauch oder der Samenroboter, braucht niemand die Kanne */
const giessHinweis=b=>Garten.ohneWasser(st.garten,b).length?' Vergiss das Gießen nicht.':'';
function beetTipp(b,i){const g=st.garten,p=g.beete[b][i],durst=Garten.ohneWasser(g,b).length>0;
 if(werkzeug==='pinsel')return pinselTipp(p);if(werkzeug==='tuete')return tueteTipp(b,i);
 if(werkzeug==='korb'){const n=Garten.ernteBeet(g,b);if(n){st.kompost+=Garten.kompostieren(g);klang('ernte');maleBeete();return sag(`${n}× geerntet. ${vonSelbst()||'Bring den Korb zur Holzkiste an der Doppeltür, dann ist morgen alles bezahlt.'}`)}
  const l=g.beete[b].filter(q=>q);if(!l.length)return sag('In diesem Beet wächst noch nichts.');if(l.every(q=>q.reift))return sag('Hier reifen nur noch Samen heran. Die lässt der Erntekorb stehen.');const t=Math.min(...l.filter(q=>!q.reift).map(Garten.nochTage));return sag(`Hier ist noch nichts reif. Die erste Pflanze braucht noch ${t===1?'einen gegossenen Tag':t+' gegossene Tage'}.`)}
 if(werkzeug==='kanne'&&!durst)return beetGiessen(b);
 if(!p&&inHand){const k=inHand;if(!Ora.passt(g,b,k))return sag(falschText(b));if(Garten.pflanzen(g,b,i,k)){klang('pflanzen');maleBeete();sag(g.samen[k]?`${warenname(k)} gepflanzt. Tippe auf den nächsten Platz.`:`${warenname(k)} gepflanzt, das war der letzte Samen davon.${giessHinweis(b)}`)}return}
 if(p?.reift&&!(werkzeug==='kanne'&&durst))return sag(`${warenname(p.k)} setzt Samen an, noch ${p.reift===1?'eine Nacht':p.reift+' Nächte'}. ${Garten.roboSorte(g,b)?'Hier arbeitet der Samenroboter.':'Mit „Samen ziehen“ kannst du es abbrechen.'}`);
 if(p&&Garten.reif(p)&&!(werkzeug==='kanne'&&durst)){Garten.ernten(g,b,i);st.kompost+=Garten.kompostieren(g);klang('ernte');maleBeete();return sag(`${lies(p.k).art.name} geerntet, ${Garten.anzahl(g.ernte)} im Korb. ${vonSelbst()?'':'Bring ihn noch zur Holzkiste an der Doppeltür. '}„Ernten“ nimmt das ganze Beet.`)}
 if(durst)return beetGiessen(b,i);
 if(p&&Ora.imWarmen(g,b)&&kaltText())return sag(`${warenname(p.k)}: ${kaltText()}`);
 if(p){const n=Garten.naechte(g,b,p);return sag(`${warenname(p.k)}: ${p.nass?'heute schon gegossen':`${Garten.giesser(g,b)} gießt über Nacht`}, reif in ${n===1?'einem Tag':n+' Tagen'}.`)}
 if(!Garten.anzahl(g.samen))return sag('Freie, lockere Erde. Samen bekommst du im Einkauf.');
 sag('Freie, lockere Erde. Wähle zuerst einen Samen.')}
/* Kreuzen: erst Pollen von einer reifen Pflanze nehmen, dann eine zweite Sorte derselben Art betupfen, gern in einem anderen Beet */
const paarBeete=()=>st.garten.beete.flatMap((l,b)=>l.some(p=>p&&Garten.reif(p)&&Zucht.partner(st.garten,p.k).length)?[b]:[]),nahPaar=()=>paarBeete().includes(nah);
function pinselTipp(p){const g=st.garten,art=p&&lies(p.k).art.name;if(!p)return sag('Hier wächst nichts. Tippe auf eine reife Pflanze.');
 if(!Garten.reif(p))return sag(`${warenname(p.k)} ist noch nicht reif. Kreuzen geht erst dann.`);
 const grund=Zucht.hinderung(g,pollen,p.k);
 if(!pollen){if(grund)return sag(grund);const wo=Zucht.partner(g,p.k);if(!wo.length)return sag(`Zu ${warenname(p.k)} ist gerade keine zweite Sorte reif.`);pollen=p.k;klang('raschel');maleBeete();return sag(`Pollen von ${warenname(p.k)} am Pinsel. Tippe jetzt auf eine andere Sorte dieser Art${wo.includes(nah)?'':`. Sie steht in ${beetListe(wo)}`}.`)}
 if(pollen===p.k){pollen=null;maleBeete();return sag('Pinsel abgeklopft. Tippe auf die erste Pflanze.')}
 if(grund)return sag(grund);
 Zucht.kreuzen(g,pollen,p.k);pollen=null;klang('pflanzen');maleBeete();const n=Zucht.jeTag(g)-g.kreuz.length;
 sag(`Gekreuzt! Morgen früh liegt ein Samen im Beutel. ${n?`Heute ${n===1?'geht noch eine Kreuzung':`gehen noch ${n} Kreuzungen`}.`:'Das war die letzte Kreuzung für heute.'}`)}
/* Samen ziehen: Die Pflanze bleibt stehen und gibt am Ende Samen statt Ernte. Noch ein Tipp nimmt es zurück. */
function tueteTipp(b,i){const p=st.garten.beete[b][i];if(!p)return sag('Hier wächst nichts. Tippe auf eine reife Pflanze.');if(!Garten.reif(p))return sag(`${warenname(p.k)} ist noch nicht reif. Samen gibt es erst danach.`);if(p.reift&&Garten.roboSorte(st.garten,b))return sag('In diesem Beet zieht der Samenroboter Samen. Willst du ernten, stelle ihn hier zuerst ab.');
 const an=Garten.ausreifen(st.garten,b,i);klang('raschel');maleBeete();sag(an?`${warenname(p.k)} bleibt stehen und gibt in ${Garten.REIFEZEIT} Nächten ${Garten.samenzahl(st.garten)} Samen. Danach ist der Platz frei.`:'Abgebrochen. Du kannst die Pflanze wieder ernten.')}
function kisteTipp(){const g=st.garten,n=Garten.verkaufen(g);if(n)klang('erde');sag(n?`Alles in der Kiste. Morgen früh liegen ${muenzen(Garten.kistenwert(g))} bereit.`:Garten.anzahl(g.kiste)?`In der Kiste liegt Ernte für ${muenzen(Garten.kistenwert(g))}. Sie wird über Nacht abgeholt.`:'Die Verkaufskiste. Leg deine Ernte hinein, am nächsten Morgen ist sie bezahlt.')}
const paketGeh=()=>geh(6.7,9.6,paketTipp,V(5.95,0,10.3));
$('paketda').onclick=()=>{if(schlafend)return;shop.beutelZu();if(nah!==null)beetZu();paketGeh()};
function paketTipp(){if(!Garten.anzahl(st.garten.paket))return;const l=Garten.auspacken(st.garten);dicht=laufraster();klang('paket');licht();sag('Ausgepackt: '+l.slice(0,4).map(([k,n])=>Garten.WAREN[k]&&!Garten.WAREN[k].menge&&n===1?warenname(k):`${n}× ${warenname(k)}`).join('; ')+(l.length>4?` und ${l.length-4===1?'eine weitere Sache':l.length-4+' weitere Sachen'}`:'')+'.'+(l.some(([k])=>k==='lampe')&&st.garten.technik.lampen>st.garten.technik.licht.length?' Die Lampe hängst du unter „Technik“ auf.':'')+(l.some(([k])=>k==='schlauch')&&!st.garten.besitz.pumpe?` In welchen ${Garten.SCHLAUCHBEETE} Beeten der Schlauch liegt, bestimmst du unter „Technik“.`:'')+(l.some(([k])=>k==='saatrobo')?' Unter „Technik“ gibst du ihm bei „Beete“ ein Beet und eine Sorte.':'')+(l.some(([k])=>k in Bau.VORGARTEN)?' Geh durch die Doppeltür, draußen steht etwas Neues.':'')+(l.some(q=>q[0]==='scharnier')?' Tippe auf die alte Tür in der Rückwand, um die Scharniere anzubringen.':'')+(l.some(q=>q[0]==='lack')?' Tippe auf eine golden schimmernde Wand, um sie zu streichen.':''))}
/* Der Raritätenhändler bleibt bis zum Abend */
const haendlerDa=()=>hatDing('haendler'),haendlerGeh=()=>geh(7.3,13.9,()=>{if(!haendlerDa()||schlafend)return;klang('raschel');gedrueckt.clear();stand.auf();sag(hatWare(st.garten)?'Der Raritätenhändler zeigt dir, was er heute dabeihat.':'Der Raritätenhändler hat alles verkauft und strahlt.')},V(Bau.VORGARTEN.haendler.ort[0],0,Bau.VORGARTEN.haendler.ort[1]));
$('haendlerda').onclick=()=>{if(schlafend)return;shop.beutelZu();if(nah!==null)beetZu();haendlerGeh()};
/* Dünger wirkt sofort auf das ganze gezeigte Beet */
function duengen(b){const g=st.garten;if(g.geduengt.includes(b))return sag('Dieses Beet ist schon gedüngt.');if(!Garten.duengen(g,b))return sag('Hier wächst gerade nichts, was Dünger braucht.');klang('erde');maleBeete();anzeige();sichern();
 sag(Garten.ohneWasser(g,b).length?'Gedüngt. Gieß das Beet noch, dann wächst es über Nacht doppelt so weit.':'Gedüngt. Über Nacht wächst das Beet doppelt so weit.')}
/* Beet leeren: nur nach einer Rückfrage, denn es gibt nichts zurück */
let leerBeet=null;
function leerFrage(b){const g=st.garten,l=g.beete[b].filter(p=>p),n=l.length,f=l.filter(Garten.reif).length,d=$('beetleer');if(!n)return sag('Dieses Beet ist schon leer.');leerBeet=b;
 d.innerHTML=`<h2>${beetName(b)} leeren?</h2><p>${n===1?`Die einzige Pflanze kommt${f?', obwohl sie reif ist,':''} heraus.`:`Alle ${n} Pflanzen kommen heraus${f===n?', obwohl sie reif sind':f?`, auch ${f===1?'die reife':`die ${f} reifen`}`:''}.`} Du bekommst dafür keine Münzen, keine Ernte und keine Samen.${Garten.roboSorte(g,b)?' Der Samenroboter bleibt hier eingestellt und sät wieder neu.':''}</p><div class="paar"><button id="leernein" autofocus>Abbrechen</button><button id="leerja">Beet leeren</button></div>`;gedrueckt.clear();d.showModal()}
$('beetleer').onclick=e=>{const id=e.target.closest('button')?.id;if(!id&&e.target!==$('beetleer'))return;$('beetleer').close();if(id!=='leerja'||schlafend)return;
 Garten.leeren(st.garten,leerBeet);pollen=null;if(ZUCHT[werkzeug])werkzeug=null;klang('graben');maleBeete();anzeige();sichern();sag(`${beetName(leerBeet)} ist leer. Hier kannst du neu pflanzen.`)};
const ware=warenbilder(ren);
function nimmSamen(k){inHand=k;if(k)werkzeug=pollen=null;licht();maleBeete();anzeige();sag(k?`${warenname(k)} in der Hand. Tippe auf einen freien Platz im Beet.`:'Samen weggelegt.')}
const shop=laden({g:()=>st.garten,kompost:()=>st.kompost,unnoetig:k=>k==='schere'&&!gruen()?'Es gibt keinen Efeu mehr zum Kappen':'',bedarf:k=>k==='lack'?Haus.lackBedarf(st.haus,(st.garten.material.lack||0)+(st.garten.bestellt.lack||0)+(st.garten.paket.lack||0)):Infinity,selbst:()=>vonSelbst(),bild:ware.hol,inHand:()=>inHand,zu(){},
 nimm(k){nimmSamen(k)},
 bestellt(k){if(Garten.bestellen(st.garten,k,st.kompost)){st.kompost-=Garten.kompostpreis(k);klang('muenze');sag('Bestellt! Morgen früh steht das Paket an der Doppeltür.')}anzeige();sichern()}});
const stand=haendlerFenster($('haendler'),{g:()=>st.garten,bild:ware.hol,gekauft(k){klang('muenze');sag(`${warenname(k)} gekauft. Die Samen liegen im Beutel.`);anzeige();sichern()}});
const buch=samenbuch($('buch'),{g:()=>st.garten,bild:ware.hol,zeige:k=>buecher[k](),geaendert(){anzeige();sichern()}});
/* Nach 365 Tagen: Rückblick, Bilanz und der Brunnen. Liegt gerade ein anderes Fenster darüber, kommt es danach oder am nächsten Morgen */
/* Sie stellt sich dahinter, sonst verdeckt sie ihn */const brunnenGeh=()=>geh(2.9,11.9,()=>{vorhof.froh('brunnen');klang('giess');sag('Der Brunnen plätschert vor sich hin. Er steht hier, seit dein erstes Jahr im Garten voll ist.')},V(Bau.VORGARTEN.brunnen.ort[0],0,Bau.VORGARTEN.brunnen.ort[1]));
const rueck=jahresfenster($('jahr'),{st:()=>st,bild:ware.hol,zeige:k=>buecher[k](),hin(){folgt=false;beetZu();brunnenGeh()}});
function jahr(){if(!faellig(st)||schlafend||wechselt||document.querySelector('dialog[open]'))return;st.garten.besitz.brunnen=true;st.garten.fest=st.tag;absteigen(true);dicht=laufraster();ausweichen();klang('fund');shop.beutelZu();gedrueckt.clear();anzeige();sichern();rueck.auf(true)}
const konfetti=(x,z)=>wirbel({x,z},BUNT,3.4);
$('jahr').addEventListener('close',()=>{if(festRest(st)===FESTTAGE&&!ruhig)konfetti(fig.position.x,fig.position.z)});
$('buch').addEventListener('close',jahr);
const gaeste=gaestebuch($('gaeste'),{g:()=>st.garten,frei:()=>!!st.fertig,bild:ware.hol,zeige:k=>buecher[k]()});$('gaeste').addEventListener('close',()=>{if(!$('buch').open)jahr()});
/* Die drei Bücher liegen hinter einem Knopf, oben im Fenster wechselt man zwischen ihnen */
const buecher={buch:()=>buch.auf(),gaeste:()=>gaeste.auf(),jahr:()=>rueck.auf(false)};
$('buchauf').onclick=()=>{if(schlafend)return;shop.beutelZu();gedrueckt.clear();buecher.buch()};
const hatTechnik=()=>{const g=st.garten;return!!(Ora.fertig(g)||g.besitz.tonne||g.besitz.anzucht||g.besitz.sortierer||g.besitz.helfer||g.besitz.saatrobo||g.technik.lampen||g.technik.solar||Dorf.dorfstrom(g))};
const geraete=technik($('technik'),{g:()=>st.garten,bild:ware.hol,beete:()=>reihe().filter(beetFrei).map(b=>[b,beetName(b)]),geaendert(){maleBeete();licht();anzeige();sichern()}});const technikAuf=b=>{if(schlafend)return;shop.beutelZu();gedrueckt.clear();geraete.auf(b)};$('technikauf').onclick=()=>technikAuf();
$('shopauf').onclick=()=>{if(!schlafend)shop.auf()};$('beutelauf').onclick=()=>shop.beutelOffen()?shop.beutelZu():shop.beutelAuf();
/* Oben rechts: Werkzeug in die Hand nehmen, noch ein Tipp legt es weg */
const gruen=()=>WAND.some(i=>st.efeu[i]==='gruen');
/* Was dem Züchten gerade im Weg steht. Leer heißt: es kann losgehen. Die Knöpfe sind immer da und erklären sich so selbst. */
const reifeBeete=()=>reihe().filter(b=>st.garten.beete[b].some(p=>p&&Garten.reif(p)));
const beetListe=l=>reihe().filter(b=>l.includes(b)).map(beetName).join(', ').replace(/, (?=[^,]*$)/,' und ');
function zuchtFehlt(id){const g=st.garten,da=reifeBeete().length;if(id==='tuete')return da?'':'Samen ziehen geht mit reifen Pflanzen. Im Moment ist noch nichts reif.';
 return Zucht.hinderung(g)||(Zucht.paare(g).length?'':`Zum Kreuzen brauchst du zwei Sorten derselben Art, etwa eine rote und eine gelbe Tomate, und beide müssen reif sein. ${da?'Im Moment passt nichts zusammen.':'Im Moment ist noch nichts reif.'}`)}
function greifen(id){/* In der Beetansicht gießt der Knopf gleich das gezeigte Beet */if(id==='kanne'&&nah!==null){beetGiessen(nah);anzeige();return sichern()}const fehlt=ZUCHT[id]&&werkzeug!==id&&zuchtFehlt(id);if(fehlt)return sag(fehlt);const w=WERK.find(q=>q[2]===id);werkzeug=werkzeug===id?null:id;inHand=pollen=null;maleBeete();licht();anzeige();const n=Garten.durstZahl(st.garten);
 sag(!werkzeug?`${w[0]} weggelegt.`:id==='pinsel'?`Kreuzen kannst du gerade: ${Zucht.paare(st.garten).map(a=>ARTEN[a].name).join(', ')}. Tippe auf eine rosa markierte Pflanze${nahPaar()?'':` in ${beetListe(paarBeete())}`}.`:id==='tuete'?`Tippe auf eine reife Pflanze${reifeBeete().includes(nah)?'':` in ${beetListe(reifeBeete())}`}. Sie bleibt ${Garten.REIFEZEIT} Nächte stehen und gibt dann ${Garten.samenzahl(st.garten)} Samen ihrer Sorte.`:id==='schaufel'?(st.garten.beete.some((l,b)=>beetFrei(b)&&l.includes(null))?'Schaufel in der Hand. Tippe auf ein Beet und wähle dort einen Samen.':'Schaufel in der Hand. Im Moment ist in keinem Beet Platz zum Pflanzen.'):id==='kanne'?(n?`Gießkanne in der Hand. ${n===1?'Eine Pflanze hat':n+' Pflanzen haben'} Durst, sie sind blau markiert. Tippe auf das Beet.`:'Gießkanne in der Hand. Im Moment hat keine Pflanze Durst.'):id==='korb'?(k=>k?`Erntekorb in der Hand. ${k===1?'Eine Pflanze ist':k+' Pflanzen sind'} reif und golden markiert. Tippe auf das Beet.`:Garten.anzahl(st.garten.ernte)?`Im Moment ist nichts mehr reif. ${vonSelbst()||'Bring die Ernte zur Holzkiste an der Doppeltür.'}`:'Erntekorb in der Hand. Im Moment ist noch nichts reif.')(st.garten.beete.flat().filter(p=>p&&Garten.erntereif(p)).length):'Gartenschere in der Hand. Tippe auf Efeu an der Wand, um ihn unten zu kappen.')}
$('tools').onclick=e=>{const b=e.target.closest('button');if(b&&!schlafend)greifen(b.dataset.werk)};
/* Was die Figur in der Hand hält. Auf dem Weg zu einer Arbeit und währenddessen (geraet) ist es das passende Ding oder nichts, sonst das gewählte Werkzeug. */
const LINKS={lappen:'eimer',quast:'dose'},HALTBAR=['gabel','schaufel','kanne','schere','korb','lappen','quast','messer','dreher'];
function zeigTeil(){const w=geraet??(tun?tun.mit():werkzeug);for(const k of HALTBAR)teil[k].visible=k===w;for(const k in LINKS)teil[LINKS[k]].visible=k===w}
const WANDDING={putzen:'lappen',streichen:'quast'};
const wandMit=(n,f)=>WANDDING[Haus.aufgabe(st.haus,st.efeu,st.garten.material,n,f)]??'';
const glasDa=()=>st.messer&&st.garten.material.glas>0;
const scheibeMit=i=>glasDa()?'messer':wandMit(scheiben[i].w,scheiben[i].platz);
const tuerMit=()=>kaputt(TUERGLAS)&&glasDa()?'messer':wandMit('z',Haus.TUERFELD)==='lappen'?'lappen':!st.haus.tuer&&st.garten.besitz.scharnier?'dreher':'';
const efeuMit=(i,stamm)=>i!==5&&st.efeu[i]==='gruen'&&(stamm||werkzeug==='schere')?'schere':'',gabelMit=()=>st.gabel?'gabel':'';
function tropfen(b){st.garten.beete[b].forEach((p,i)=>{if(!p?.nass)return;const[x,z]=platz(b,i);for(let q=0;q<5;q++)flug.push({p:V(x+(Math.random()-.5)*.3,1.1+Math.random()*.7,z+(Math.random()-.5)*.3),v:V(0,-.6,0),a:Math.PI,s:.085,t:1.1,c:0x9fdcf2})});while(flug.length>70)flug.shift()}
/* Zum Züchten, nur in der Beetansicht */
const ZUCHT={pinsel:'Kreuzen',tuete:'Samen ziehen'};
/* Die Schere steht nur da, solange es grünen Efeu zu kappen gibt */
const WERK=[['Schaufel','<path d="M12 2v11M9 2h6M7 11h10v4q0 5-5 7-5-2-5-7z"/>','schaufel'],['Gießkanne','<path d="M6 10h9v10H6zM15 15l6-6M19 7l3 3M8 10c0-6 6-6 6 0"/>','kanne'],['Erntekorb','<path d="M3 11h18l-2 9H5zM7 11q0-7 5-7t5 7M9 14v3M12 14v3M15 14v3"/>','korb'],['Gartenschere','<circle cx="6" cy="18" r="3"/><circle cx="18" cy="18" r="3"/><path d="M8 16 17 3M16 16 7 3"/>','schere'],
 ['Pinsel','<path d="M20 3 11 12M9 11l4 4q-1 5-9 6 2-2 2-5t3-5z"/>','pinsel'],['Samentüte','<path d="M6 3h12v18H6zM6 7h12M12 17v-4M12 13q-3 0-3-3 3 0 3 3M12 13q3 0 3-3-3 0-3 3"/>','tuete']],werkzeuge=()=>WERK.filter(w=>!ZUCHT[w[2]]&&(w[2]!=='schere'||gruen()));
function zeigStand(){$('stand').innerHTML=`Tag ${st.tag} · ${muenzen(st.garten.geld)} · ${zahl(st.kompost)} Kompost${klemmt?'<b>Nicht gespeichert</b>':''}`}
/* Was unter den Namen in „Mehr“ steht. Obstwiese und Dorf kommen erst dazu, wenn es sie im Spiel gibt */
function zeigMehr(){const g=st.garten,w=g.wiese,reif=Wiese.reifeBaeume(g).length,baeume=Wiese.offen(g)?Object.keys(w.baeume).length:0,klein=(id,t)=>{$(id).querySelector('small').textContent=t};
 $('technikauf').hidden=!hatTechnik();klein('technikauf',g.besitz.saatrobo?'Geräte, Roboter':'Geräte schalten');klein('buchauf',g.besitz.brunnen?'Sorten, Gäste, Rückblick':'Sorten, Gäste');
 $('wiesenauf').hidden=!st.fertig;$('dorfauf').hidden=!dorfDa();$('draussen').hidden=!st.fertig&&!dorfDa();
 klein('wiesenauf',!w?'noch verwildert':reif?(reif===1?'1 Baum reif':`${reif} Bäume reif`):w.rest?`Bau: noch ${w.rest===1?'1 Nacht':w.rest+' Nächte'}`:baeume===1?'1 Baum':`${baeume} Bäume`);
 if(dorfDa())klein('dorfauf',Dorf.neues(g).length?'Es gibt Neues':Dorf.gebautZahl(g)===Dorf.STUFEN?'alles fertig':`${Dorf.gebautZahl(g)} von ${Dorf.STUFEN} Stufen`)}
function anzeige(){const g=st.garten;zeigTechnik();zeigRost();zeigTuer();zeigKiste();tuerGlanz.visible=!!g.besitz.scharnier&&!st.haus.tuer&&st.efeu[2]==='weg';zeigMehr();zeigStand();
 if(werkzeug==='schere'&&!gruen())werkzeug=null;
 if(inHand&&!g.samen[inHand]){inHand=null;maleBeete()}
 $('beutelauf').innerHTML=inHand?`${ware.hol(inHand)}<b>${g.samen[inHand]}×</b>`:`<svg viewBox="0 0 24 24"><path d="M6 8h12l1.500 9q.5 4-4 4h-7q-4.500 0-4-4zM8 8q-2-3 0-5h8q2 2 0 5M12 18v-4M12 14q-3 0-3-3 3 0 3 3"/></svg><b>${Garten.anzahl(g.samen)}</b>`;
 const paketDa=Garten.anzahl(g.paket)>0;paketNetz.visible=paketPfeil.visible=paketGlanz.visible=paketDa;$('paketda').hidden=!paketDa;haendlerNetz.visible=haendlerDa();$('haendlerda').hidden=!haendlerDa()||!hatWare(g);$('haendlerda').classList.toggle('ruhig',!!g.haendler.gesehen);
 $('tools').innerHTML=werkzeuge().map(([n,p,id])=>`<button data-werk="${id}" class="zettel" aria-pressed="${werkzeug===id}" aria-label="${n}"><svg viewBox="0 0 24 24">${p}</svg></button>`).join('');zeigTeil();
 $('licht').innerHTML=st.nacht?'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/></svg>':'<svg viewBox="0 0 24 24"><path d="M20 14A8.500 8.500 0 1 1 10 4a7 7 0 0 0 10 10z"/></svg>';
 stelleTon(st.ton);stelleHintergrund(st.hinter);stimmung(st.nacht?'nacht':'tag');
 $('schlaf').classList.toggle('ruf',st.efeu.filter(z=>z==='gekappt').length>2||st.efeu.includes('gekappt')&&!WAND.some(i=>st.efeu[i]==='gruen'));document.body.classList.toggle('nacht',st.nacht);
 /* So viele Pflanzen gingen jetzt durstig in die Nacht */
 const trocken=Garten.durstZahl(g);for(const id of['schlaf','nahschlaf']){const k=$(id),z=k.querySelector('.durst');z.hidden=!trocken;z.textContent=trocken;k.setAttribute('aria-label',trocken?`Schlafen, ${trocken===1?'eine Pflanze hat':trocken+' Pflanzen haben'} noch Durst`:'Schlafen')}
 nahPanel();bauPanel();
 efeu.forEach((o,i)=>{if(o.schnitt)o.schnitt.visible=st.efeu[i]!=='gruen'&&st.efeu[i]!=='weg'});
 if(st.efeu.every(z=>z==='weg')&&st.winde.every(z=>z===-1)&&st.giersch.every(z=>z===-1)&&!st.fertig){st.fertig=true;setTimeout(()=>sag('Das ganze Gewächshaus ist frei. Sieh dir das Licht an, auch bei Nacht. Von jetzt an kommen auch Tiere zu Besuch. Und die Tür?'),3200)}}

/* ---------- Beetansicht: ein Beet bildschirmfüllend, alles Nötige daneben ---------- */
/* nah ist die Nummer des Beets oder null, nahk der Weg der Kamera dorthin (0–1), nahw die Drehung um das Beet */
/* Gezählt wird nach Lage: von links nach rechts, von hinten nach vorn */
const reihe=()=>BEETE.map((_,i)=>i).sort((a,b)=>Bau.imWarmen(BEETE[a])-Bau.imWarmen(BEETE[b])||BEETE[a][0]-BEETE[b][0]||BEETE[a][1]-BEETE[b][1]);
/* Der Platz neben dem Beet, der der Figur am nächsten ist */
const vorBeet=b=>{const p=fig.position,w=([x,z])=>Math.hypot(x-p.x,z-p.z);return Bau.davor(dicht,BEETE[b]).reduce((a,q)=>w(q)<w(a)?q:a)};
let nahk=0,nahw=0,nahOrt=BEETE[0];
/* Höhe der Kamera als Winkel über dem Boden: neig in der Übersicht, nahn in der Beetansicht */
const NEIGUNG={weit:.56,nah:1.02,min:.3,max:1.35};let neig=NEIGUNG.weit,nahn=NEIGUNG.nah;
const neige=n=>{n=Math.max(NEIGUNG.min,Math.min(NEIGUNG.max,n));nah===null?neig=n:nahn=n};
const beetName=b=>{const i=reihe().indexOf(b),n=Bau.imHaus(BEETE).length;return i<n?'Beet '+(i+1):'Tropenbeet '+(i-n+1)};
function beetAuf(b){if(schlafend)return;nah=b;nahOrt=BEETE[b];nahw=0;nahn=NEIGUNG.nah;schwung=0;const graebt=werkzeug==='schaufel';if(!['kanne','korb','pinsel','tuete'].includes(werkzeug))werkzeug=null;const falsch=inHand&&!Ora.passt(st.garten,b,inHand);if(falsch)inHand=null;shop.beutelZu();geh(...vorBeet(b),null);
 document.body.classList.add('nah');$('nah').hidden=false;licht();maleBeete();anzeige();zeigArt();const l=st.garten.beete[b].filter(p=>p),d=Garten.ohneWasser(st.garten,b).length,f=l.filter(Garten.erntereif).length;
 sag(falsch?falschText(b):Ora.imWarmen(st.garten,b)&&l.length&&kaltText()?kaltText():graebt&&l.length?(l.length<Garten.PLAETZE?`${beetName(b)}: Wähle einen Samen und tippe auf einen freien Platz.`:`${beetName(b)} ist voll bepflanzt.`):!l.length?(inHand?`${beetName(b)} ist leer. Tippe auf einen Platz zum Pflanzen.`:`${beetName(b)} ist leer. Wähle einen Samen und tippe auf einen Platz.`):[f&&(f===1?'Eine Pflanze ist reif.':f+' Pflanzen sind reif.'),d&&(d===1?'Eine Pflanze hat Durst.':d+' Pflanzen haben Durst.'),nahPaar()&&!Zucht.hinderung(st.garten)&&'Vor dem Ernten kannst du hier kreuzen.'].filter(Boolean).join(' ')||'Alles versorgt. Über Nacht wächst es weiter.')}
function beetZu(){if(nah===null)return;nah=null;inHand=pollen=null;if(ZUCHT[werkzeug])werkzeug=null;document.body.classList.remove('nah');$('nah').hidden=true;maleBeete();anzeige();sag('Tippe auf ein Beet, um es groß zu sehen.')}
/* Ab so vielen Sorten im Beutel teilt die Beetansicht sie nach Arten auf */
const VIELE=8;let nahArt='';
function nahPanel(){if(nah===null)return;const g=st.garten,l=Object.entries(g.samen).filter(([k])=>Ora.passt(g,nah,k)),warm=Ora.imWarmen(g,nah);$('nahname').textContent=beetName(nah).replace('nb','n\u00adb').replace(' ','\u00a0');$('nahname').classList.toggle('lang',warm);
 $('nahgeraete').hidden=!beetGeraete(g);
 {const frei=g.beete[nah].filter(p=>!p).length,n=inHand?Math.min(frei,g.samen[inHand]||0):0;/* Der Knopf hat immer seinen Platz. Käme er erst mit der Wahl, läge er plötzlich dort, wo eben noch die Samen waren. */$('nahalle').hidden=!(g.besitz.pflanzholz&&l.length);$('nahalle').disabled=n<2;$('nahalle').textContent=n>1?`Beet füllen (${n})`:'Beet füllen'}
 $('nahtools').innerHTML=WERK.filter(w=>w[2]==='kanne'||w[2]==='korb').map(([,p,id])=>`<button data-werk="${id}" aria-pressed="${werkzeug===id}"><svg viewBox="0 0 24 24">${p}</svg><span>${id==='kanne'?'Gießen':'Ernten'}</span></button>`).join('')+WERK.filter(w=>ZUCHT[w[2]]).map(([,p,id])=>`<button data-werk="${id}" class="zucht${werkzeug!==id&&zuchtFehlt(id)?' noch':''}" aria-pressed="${werkzeug===id}"><svg viewBox="0 0 24 24">${p}</svg><span>${ZUCHT[id]}</span></button>`).join('')+(g.material.duenger||g.geduengt.includes(nah)?`<button id="duengen" aria-pressed="${g.geduengt.includes(nah)}"><svg viewBox="0 0 24 24"><path d="M8 7h8l3 9q1 5-4 5H9q-5 0-4-5zM8 7 7 3h10l-1 4M12 18v-5M12 14q-3 0-3-3 3 0 3 3M12 13q3 0 3-3-3 0-3 3"/></svg><span>${g.geduengt.includes(nah)?'Gedüngt':`Düngen (${g.material.duenger})`}</span></button>`:'')+`<button id="leerauf" aria-haspopup="dialog"${g.beete[nah].some(p=>p)?'':' class="noch"'}><svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/></svg><span>Leeren</span></button>`;
 /* Viele Sorten: oben die Art wählen, darunter stehen nur ihre Sorten. So bleibt die Liste auch hochkant kurz. */
 const arten=Object.keys(ARTEN).filter(a=>l.some(([k])=>k.startsWith(a))),viele=l.length>VIELE&&arten.length>1;if(inHand)nahArt=inHand.slice(0,2);if(!arten.includes(nahArt))nahArt=arten[0];
 $('naharten').hidden=!viele;$('naharten').innerHTML=viele?arten.map(a=>`<button data-art="${a}" aria-pressed="${a===nahArt}">${ARTEN[a].name}</button>`).join(''):'';
 $('nahsamen').innerHTML=l.filter(([k])=>!viele||k.startsWith(nahArt)).map(([k,n])=>`<button data-samen="${k}" aria-pressed="${k===inHand}">${ware.hol(k)}<span>${viele?warenname(k).replace(ARTEN[nahArt].name+', ','').replace(', '+ARTEN[nahArt].name,''):warenname(k)}</span><b>${n}</b></button>`).join('')||`<p>${warm?'Hier wachsen nur Tropenpflanzen. Samen gibt es im Einkauf unter „Tropen“.':'Keine Samen mehr. Im Einkauf gibt es Nachschub.'}</p>`}
/* Die gewählte Art in Sicht holen, nur beim Öffnen eines Beets */
const zeigArt=()=>$('naharten').querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'center'});
$('nah').onclick=e=>{const b=e.target.closest('button');if(!b||schlafend)return;const d=b.dataset;
 if(d.art){nahArt=d.art;inHand=null;maleBeete();nahPanel();return void($('nahsamen').scrollTop=0)}if(d.samen)return nimmSamen(d.samen===inHand?null:d.samen);if(d.werk)return greifen(d.werk);if(b.id==='duengen')return duengen(nah);if(b.id==='leerauf')return leerFrage(nah);if(b.id==='nahalle'){const k=inHand,n=Garten.allePflanzen(st.garten,nah,k);if(n){klang('pflanzen');maleBeete();sag(`${n}× ${warenname(k)} gepflanzt.${giessHinweis(nah)}`)}anzeige();return sichern()}if(b.id==='nahgeraete')return technikAuf(nah);if(b.id==='nahzu')return beetZu();if(b.id==='nahshop')return shop.auf();if(b.id==='nahschlaf')return schlafen();
 const l=reihe().filter(beetFrei),i=l.indexOf(nah),h=inHand;const z=l[(i+(b.id==='nahvor'?l.length-1:1))%l.length];beetAuf(z);if(h&&Ora.passt(st.garten,z,h))inHand=h};
addEventListener('keydown',e=>{if(e.key==='Escape'&&nah!==null&&!shop.istAuf()&&!document.querySelector('dialog[open]'))beetZu()},true);
function nahTipp(){if(nahk<.8)return;if(!werkzeug&&!inHand){const q=besuch.unter(strahl,.2);if(q)return gastTipp(q)}const y=.4,t=strahl.ray.at((y-strahl.ray.origin.y)/strahl.ray.direction.y,V(0,0,0)),i=platzVon(nah),da=st.garten.beete[nah][i];
 if(!da&&!Bau.auf(nahOrt,t.x,t.z,1.6,.95))return;const[x,z]=platz(nah,i);ring.position.set(x,.45,z);ring.userData.t=1;beetTipp(nah,i);anzeige();sichern()}

/* ---------- Dorfansicht: Die Kamera fliegt hinter den Zaun, daneben stehen die Vorhaben zum Spenden ---------- */
/* dorf ist das gezeigte Vorhaben oder null, dorfk der Weg der Kamera dorthin (0–1), dorfw und dorfn die Drehung und Höhe durch Wischen */
const DORFNEIG=.46;let dorf=null,dorfk=0,dorfw=0,dorfn=DORFNEIG,dorfFeld=[1,1];const dorfZiel=V(0,0,0),dorfMass=[10,8,0];
const dorfDa=()=>Dorf.offen(st.garten);
function dorfZeig(id){dorf=id;dorfw=0;dorfn=DORFNEIG;if(Dorf.neues(st.garten).includes(id)){Dorf.gesehen(st.garten,id);zeigDorf();sichern()}}
function dorfAuf(id){if(schlafend||bauAn||!dorfDa())return;if(nah!==null)beetZu();/* Ohne bestimmtes Ziel beginnt es mit dem Neuen, sonst mit der Übersicht aller Vorhaben */const neu=id??Dorf.neues(st.garten)[0];id=neu??dorffenster.id();folgt=schau=false;schwung=0;shop.beutelZu();gedrueckt.clear();
 if(dorfk===0){const[x,y,z,b,h,w]=SICHT[id];dorfZiel.set(x,y,z);dorfMass.splice(0,3,b,h,w)}
 document.body.classList.add('dorf');$('dorf').hidden=$('dorfblick').hidden=false;dorfZeig(id);dorffenster.auf(id,!neu)}
function dorfZu(){if(dorf===null)return;dorf=null;document.body.classList.remove('dorf');$('dorf').hidden=$('dorfblick').hidden=true;anzeige();sag('Zurück im Gewächshaus.')}
const dorffenster=dorfFenster($('dorf'),{g:()=>st.garten,zu:dorfZu,zeig:dorfZeig,spende(id,n){if(!Dorf.spenden(st.garten,id,n))return;klang('muenze');if(!Dorf.stand(st.garten,id).topf)klang('fund');anzeige();sichern()}});
/* Wischen dreht ein Stück weit, ein Tipp auf ein anderes Vorhaben springt dorthin */
{const b=$('dorfblick');let s=null;b.addEventListener('pointerdown',e=>{b.setPointerCapture(e.pointerId);s={x:e.clientX,y:e.clientY,w:dorfw,n:dorfn,zug:false}});
 b.addEventListener('pointermove',e=>{if(!s)return;const dx=e.clientX-s.x,dy=e.clientY-s.y;if(Math.hypot(dx,dy)>12)s.zug=true;if(s.zug){dorfw=Math.max(-.5,Math.min(.5,s.w-dx*.004));dorfn=Math.max(.3,Math.min(.9,s.n+dy*.003))}});
 b.addEventListener('pointerup',e=>{const tipp=s&&!s.zug;s=null;if(!tipp||dorfk<.8)return;const r=ren.domElement.getBoundingClientRect();maus.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);strahl.setFromCamera(maus,cam);const t=strahl.intersectObjects(dorfFlaechen,false)[0]?.object.userData.dorf;if(t&&t!==dorf){dorfZeig(t);dorffenster.auf(t)}});
 b.addEventListener('pointercancel',()=>s=null)}
addEventListener('keydown',e=>{if(dorf===null||document.querySelector('dialog[open]')||!['Escape','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','q','e'].includes(e.key))return;e.stopPropagation();if(e.key==='Escape')dorfZu();else if(e.key==='ArrowLeft')dorffenster.geh(-1);else if(e.key==='ArrowRight')dorffenster.geh(1)},true);
/* Führt die fertig gestellte Kamera der Übersicht ins Dorf und wieder zurück */
function dorfKamera(dt,w,h,mitte,ox,oy){dorfk=dorf===null?Math.max(0,dorfk-dt/(ruhig?.01:.9)):Math.min(1,dorfk+dt/(ruhig?.01:.9));cam.near=1;/* Der Dunst beginnt später, sonst wäre das Dorf hinter dem Haus kaum zu sehen */scene.fog.near+=10;scene.fog.far+=34;if(!dorfk)return;const k=weich(dorfk);
 if(dorf!==null){const q=ruhig?1:Math.min(1,dt*5),[x,y,z,...m]=SICHT[dorf];dorfZiel.lerp(c0.set(x,y,z),q);m.forEach((v,i)=>dorfMass[i]+=(v-dorfMass[i])*q);
  const r=$('dorf').getBoundingClientRect(),quer=r.width<w*.9;if(r.width)dorfFeld=quer?[r.left,h]:[w,r.top]}
 const[fw,fh]=dorfFeld,oben=46,D=Math.max(dorfMass[0]/fw,dorfMass[1]/(fh-oben-10))*h/.4987,a=dorfMass[2]+dorfw,px=(w/2-fw/2)*k+ox*(1-k),py=(h/2-(oben+fh-10)/2)*k+oy*(1-k);
 cam.position.lerp(c0.set(dorfZiel.x+Math.sin(a)*Math.cos(dorfn)*D,dorfZiel.y+Math.sin(dorfn)*D,dorfZiel.z+Math.cos(a)*Math.cos(dorfn)*D),k);cam.lookAt(mitte.lerp(dorfZiel,k));cam.setViewOffset(w,h,px,py,w,h);
 /* Alles, was zwischen Kamera und Dorf liegt, fällt vor die vordere Schnittebene: Dach, Palmen, Bäume */
 const tief=Math.min(1.45,dorfn+Math.atan((1-2*py/h)*Math.tan(.2443))),boden=(cam.position.y+.4)/Math.sin(tief)*Math.cos(tief-dorfn);cam.near=1+Math.max(0,Math.min(boden*.97,D-9)-1)*k*k;cam.updateProjectionMatrix();
 scene.fog.near+=(D+16-scene.fog.near)*k;scene.fog.far+=(D+48-scene.fog.far)*k;
 if(k>.2){for(const n in STUECKE)STUECKE[n].voll.visible=false;for(const[f]of FIRSTE)f.visible=false;for(const n in ora.waende)(ora.waende[n].voll??ora.waende[n]).visible=false;for(const q of kulisse.l)q.o.visible=false;fig.visible=festNetz.kette.visible=false}
 ora.gruppe.visible=k<=.2&&bautag()!==null}
const c0=V(0,0,0);

/* ---------- Baumodus: Beete verschieben und neu bauen, Blick von oben ---------- */
/* bau ist null oder {b,x,z,q,grund,griff}: das gewählte Beet (b = -1: ein neues), sein Platz zur Probe, q = 1 gedreht, und wo der Finger es hält */
let bauAn=false,bauk=0,bau=null,probe=null;
const marke=new T.Mesh(kiste(3.1,.05,1.66),new T.MeshBasicNodeMaterial({transparent:true,opacity:.9,depthWrite:false}));marke.renderOrder=2;marke.position.y=.1;marke.visible=false;scene.add(marke);
/* Grüne Felder zeigen, wo man laufen kann. Sie rechnen beim Ziehen mit. */
const wege=new T.InstancedMesh(kiste(R,.02,R),new T.MeshBasicNodeMaterial({color:0x9fce7a,transparent:true,opacity:.55,depthWrite:false}),NX*NZ);wege.frustumCulled=false;wege.visible=false;scene.add(wege);
function wegeZeig(){wege.visible=bauAn;if(!bauAn)return;const o=[...BEETE];if(bau)o[bau.b<0?o.length:bau.b]=[bau.x,bau.z,bau.q];const m=new T.Matrix4();let n=0;Bau.gitter(o).forEach((v,i)=>{const[x,z]=Bau.ort(i);if(!v&&z>0){wege.setMatrixAt(n++,m.makeTranslation(x,.085,z))}});wege.count=n;wege.instanceMatrix.needsUpdate=true}
/* Wo noch Wildwuchs steht oder zurückkommt, darf kein Beet hin */
const wildwuchs=()=>[...PLATZ.flatMap((p,i)=>st.efeu[i]==='weg'&&(i!==5||st.gabel)?[]:[p.w==='z'?[p.x-1.1,p.x+1.1,0,.75]:p.w==='x'?[0,.75,p.z-1.1,p.z+1.1]:[4.9,7.1,2.5,4.7]]),...[...Garten.gierschLand(st.giersch),...st.messer?[]:[Garten.GIERSCH[Garten.MESSERFELD]]].map(([x,z])=>[x+.5,x+.5,z+.5,z+.5])];
function bauAuf(){if(schlafend||nah!==null)return;bauAn=true;absteigen(true);schwung=0;werkzeug=inHand=null;shop.beutelZu();pfad=[];tun=null;arbeit.length=0;document.body.classList.add('bau');licht();maleBeete();anzeige();wegeZeig();sag('Ziehe ein leeres Beet an einen neuen Platz oder tippe es an und drehe es. Die grün markierten Laufwege müssen frei bleiben.')}
function bauWeg(){if(probe){probe.removeFromParent();probe=null}if(bau?.b>=0)stell(beetNetz[bau.b],BEETE[bau.b]);bau=null;bauZeig()}
function bauZu(){if(!bauAn)return;bauAn=false;bauWeg();document.body.classList.remove('bau');anzeige();sag('Tippe auf ein Beet, um es groß zu sehen.')}
function bauZeig(){marke.visible=!!bau;if(bau){const o=[bau.x,bau.z,bau.q];stell(marke,o,.1);marke.material.color.set(bau.grund?0xd6402b:0xffc93c);stell(probe??beetNetz[bau.b],o,bau.griff?.18:0)}wegeZeig();bauPanel()}
/* Gedreht, aber an diesem Platz noch nicht erlaubt */
const halbGedreht=()=>bau?.b>=0&&bau.q!==(BEETE[bau.b][2]??0);
function bauPanel(){$('bauknoepfe').hidden=!bauAn;const neu=bau?.b===-1;$('bauneu').innerHTML=`${neu?'Hier bauen':'Neues Beet'}<small>${muenzen(Bau.BEETPREIS)}</small>`;$('bauneu').disabled=neu&&!!bau.grund;$('baudreh').classList.toggle('blass',!bau);$('bauzu').textContent=neu||halbGedreht()?'Abbrechen':'Fertig';$('bauora').hidden=!!st.garten.orangerie}
function bauProbe(x,z,q=bau.q){[x,z]=Bau.raster(x,z);if(x===bau.x&&z===bau.z&&q===bau.q)return;bau.x=x;bau.z=z;bau.q=q;const a=BEETE[bau.b];bau.grund=a&&a[0]===x&&a[1]===z&&(a[2]??0)===q?'':Bau.hindernis(BEETE,bau.b,x,z,wildwuchs(),q);bauZeig();if(bau.griff)sag(bau.grund||'Hier passt es.')}
/* Steht etwas Neues dort, wo die Figur gerade ist, tritt sie zur Seite */
function ausweichen(){const p=fig.position;if(dicht[feld(p.x,p.z)]){const[x,z]=Bau.ort(freiesFeld(p.x,p.z));p.set(x,Bau.boden(x,z),z)}}
/* Nach jedem Umbau: Laufwege neu rechnen und die Figur notfalls zur Seite stellen */
function umgebaut(b){stell(beetNetz[b],BEETE[b]);stell(beetZiel[b],BEETE[b],.65).updateMatrixWorld();dicht=laufraster();
 ausweichen();
 if(fahrt?.pfad)naechstes();maleBeete();anzeige();sichern()}
/* Loslassen: passt der Platz, bleibt das Beet dort, sonst rutscht es zurück. Ein neues Beet wartet auf „Hier bauen“. */
function bauAb(){if(!bau)return;bau.griff=null;if(bau.b<0){bauZeig();return sag(bau.grund||'Passt. Ziehe es noch zurecht oder tippe auf „Hier bauen“.')}
 const{b,x,z,q}=bau,[ax,az,aq=0]=BEETE[b];if(x===ax&&z===az&&q===aq)return bauZeig();const grund=Bau.verschieben(st.garten,b,x,z,wildwuchs(),q);if(grund){if(q!==aq){bauZeig();return sag(grund+' Ziehe das gedrehte Beet an einen freien Platz oder drehe es zurück.')}bauWeg();return sag(grund+' Das Beet bleibt, wo es war.')}
 klang('erde');umgebaut(b);bauZeig();sag(q!==aq?'Beet gedreht.':'Beet verschoben.')}
function bauDrehen(){if(!bauAn||bauk<.8||bau?.griff)return;if(!bau)return sag('Tippe zuerst auf ein leeres Beet, dann kannst du es drehen.');bauProbe(bau.x,bau.z,bau.q?0:1);const a=BEETE[bau.b],zurueck=a&&a[0]===bau.x&&a[1]===bau.z&&!halbGedreht();bauAb();if(zurueck&&bau)sag('Das Beet steht wieder wie vorher.')}
$('baudreh').onclick=bauDrehen;
$('bauauf').onclick=bauAuf;$('bauzu').onclick=()=>{if(bau?.b===-1){bauWeg();sag('Kein neues Beet. Dein Geld bleibt bei dir.')}else if(halbGedreht()){bauWeg();sag('Das Beet bleibt, wie es war.')}else bauZu()};
$('bauneu').onclick=()=>{const g=st.garten;if(bau?.b===-1){const{x,z,q}=bau,grund=Bau.bauen(g,x,z,wildwuchs(),q);if(grund)return sag(grund);const b=BEETE.length-1;bauWeg();beetNetz.push(neuesNetz(x,z,q));neuesZiel(BEETE[b],b);klang('graben');umgebaut(b);return sag('Das neue Beet steht. Es ist gleich bereit zum Pflanzen.')}
 if(Bau.imHaus(BEETE).length>=Bau.HOECHSTENS)return sag(`Mehr als ${Bau.HOECHSTENS} Beete passen nicht ins Gewächshaus.`);if(g.geld<Bau.BEETPREIS)return sag(`Ein neues Beet kostet ${muenzen(Bau.BEETPREIS)}. Du hast ${muenzen(g.geld)}.`);
 const o=Bau.freierOrt(BEETE,wildwuchs());if(!o)return sag('Gerade ist nirgends genug Platz. Rücke Beete zusammen oder räume Wildwuchs weg.');bauWeg();probe=neuesNetz(...o);bau={b:-1,x:o[0],z:o[1],q:0,grund:'',griff:null};bauZeig();sag('Ziehe das neue Beet an seinen Platz und tippe auf „Hier bauen“.')};
addEventListener('keydown',e=>{if(!bauAn)return;if(e.key==='Escape')$('bauzu').click();if(e.key.toLowerCase()==='r'&&!e.repeat&&!e.ctrlKey&&!e.metaKey)bauDrehen()});
/* Die Orangerie bestellen: erst zeigen, was sie kostet und bringt, dann ein Knopf mit dem Preis */
const oraDialog=$('orangerie');
$('bauora').onclick=()=>{bauWeg();const grund=Ora.hindernis(st.garten,st.haus.tuer);
 oraDialog.innerHTML=`<div class="kopf"><h2>Orangerie</h2><button id="orazu" aria-label="Orangerie schließen">×</button></div><p>Ein zweiter Glasraum hinter der alten Tür, warm genug für Zitronen, Orangen, Kaffee, Kakao und Orchideen.</p><ul><li><b>Bauzeit:</b> ${Ora.BAUTAGE} Tage. Du siehst jeden Tag, was dazukommt.</li><li><b>Platz:</b> ${Bau.TROPENORTE.length} gemauerte Beete für je ${Garten.PLAETZE} Tropenpflanzen.</li><li><b>Pflanzen:</b> teure Samen und lange Wachstumszeiten, dafür eine wertvolle Ernte.</li><li><b>Betrieb:</b> Eine Wärmepumpe heizt mit Strom für ${muenzen(Ora.WAERME)} am Tag. Weitere PV-Anlagen können ihn liefern.</li></ul>${grund?`<p role="status"><b>${grund}</b></p>`:''}<button id="orabau" ${grund?'disabled':''}>Bauen lassen · ${muenzen(Ora.PREIS)}</button>`;oraDialog.showModal()};
oraDialog.addEventListener('click',e=>{const b=e.target.closest('button');if(e.target===oraDialog||b?.id==='orazu')return oraDialog.close();if(b?.id!=='orabau'||!Ora.beauftragen(st.garten,st.haus.tuer))return;oraDialog.close();bauZu();klang('muenze');klang('graben');anzeige();sichern();sag(baustand())});
/* Zeiger im Baumodus: Antippen wählt, Ziehen bewegt, ein Tipp auf freien Boden setzt das gewählte Beet dorthin */
function bodenPunkt(e){const b=ren.domElement.getBoundingClientRect();maus.set((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2);strahl.setFromCamera(maus,cam);return strahl.ray.at((.3-strahl.ray.origin.y)/strahl.ray.direction.y,V(0,0,0))}
function bauRunter(e){if(bauk<.8)return;const p=bodenPunkt(e),ab=o=>Bau.rand(o,p.x,p.z,1.4,.65);let b=-2,d=.3;
 /* Ein gewähltes Beet zählt dort, wo es gerade zur Probe steht */if(bau&&ab([bau.x,bau.z,bau.q])<d)b=bau.b;else BEETE.forEach((o,i)=>{const a=ab(o);if(o[1]>0&&a<d)d=a,b=i});
 if(b===-2)return;if(b>=0&&bau?.b===-1)return sag('Baue zuerst das neue Beet oder brich ab.');
 if(b>=0&&(!beetFrei(b)||!Bau.leer(st.garten,b))){bauWeg();return sag(beetFrei(b)?'Hier wächst noch etwas. Verschieben und drehen geht erst, wenn das Beet leer ist.':'Hier steckt noch Ackerwinde. Grabe sie zuerst samt Wurzel aus.')}
 if(b!==bau?.b){bauWeg();bau={b,x:BEETE[b][0],z:BEETE[b][1],q:BEETE[b][2]??0,grund:''}}bau.griff=[bau.x-p.x,bau.z-p.z];bauZeig();if(b>=0)sag('Ziehe das Beet an seinen neuen Platz oder tippe auf „Drehen“.')}
function bauZieh(e){if(!bau?.griff)return;const p=bodenPunkt(e);bauProbe(p.x+bau.griff[0],p.z+bau.griff[1])}
function bauHoch(tipp,e){if(!bau)return;if(bau.griff)return bauAb();if(tipp&&bauk>=.8){const p=bodenPunkt(e);if(drin(p.x,p.z)&&!BEETE.some(o=>Bau.auf(o,p.x,p.z,1.4,.65))){bauProbe(p.x,p.z);bauAb()}/* Ein Tipp neben das Haus hebt die Auswahl auf */else if(!drin(p.x,p.z)&&bau.b>=0){bauWeg();sag('Nichts ausgewählt. Tippe auf ein leeres Beet.')}}}

/* ---------- 8 Eingabe ---------- */
const ziele=[],unsicht=new T.MeshBasicNodeMaterial({visible:false});
const ziel=(w,h,d,x,y,z,da,f)=>{const m=new T.Mesh(kiste(w,h,d),unsicht);m.position.set(x,y,z);m.updateMatrixWorld();ziele.push({m,da,f});return m};
efeu.forEach((o,i)=>{const b=V(o.x,1,o.z),frei=()=>STUECKE[o.w]?.voll.visible??true,da=()=>st.efeu[i]!=='weg'&&frei();
 const ab=ziele.length;if(o.w!=='b')ziel(.8,.95,.8,o.pos.x+(o.w==='x'?.2:0),.45,o.pos.z+(o.w==='z'?.2:0),()=>st.efeu[i]==='gruen'&&frei(),()=>geh(...vor(o),()=>kappen(i),b,()=>efeuMit(i,true)));
 o.w==='b'?ziel(2.2,.4,2.2,o.x,.2,o.z,da,()=>geh(...vor(o),()=>werkzeug==='schere'&&i!==5&&st.efeu[i]==='gruen'?kappen(i):ziehen(i),b,()=>efeuMit(i))):ziel(o.w==='z'?2.1:.5,3.5,o.w==='z'?.5:2.1,o.w==='z'?o.x:.2,1.8,o.w==='z'?.2:o.z,da,()=>geh(...vor(o),()=>werkzeug==='schere'&&i!==5&&st.efeu[i]==='gruen'?kappen(i):ziehen(i),b,()=>efeuMit(i)));if(o.w!=='b')for(const q of ziele.slice(ab))q.m.userData.efeu=true});
/* Welcher Platz ist gemeint? Zuerst die Pflanze, die der Strahl trifft, sonst der Punkt auf der Erde */
function platzVon(b){let best=-1,d=1e9;const q=V(0,0,0);st.garten.beete[b].forEach((p,i)=>{if(!p)return;const[x,z]=platz(b,i),h=Math.max(.15,lies(p.k).art.hoch*Garten.wuchs(p));for(const f of[.15,.5,.85]){q.set(x,.4+h*f,z);const a=strahl.ray.distanceToPoint(q),e=q.distanceTo(cam.position);if(a<.2&&e<d)d=e,best=i}});if(best>=0)return best;
 const t=(.38-strahl.ray.origin.y)/strahl.ray.direction.y,p=strahl.ray.at(t,q);let w=1e9;for(let i=0;i<10;i++){const[x,z]=platz(b,i),a=(x-p.x)**2+(z-p.z)**2;if(a<w)w=a,best=i}return best}
const windeText=n=>`Die Wurzel der Ackerwinde steckt noch in der Erde. ${n>1?`In ${n} Tagen`:'Morgen'} treibt sie wieder aus, dann ${st.gabel?'gräbst du sie mit der Grabegabel aus':'kannst du sie ausgraben. Dafür brauchst du die Grabegabel'}.`;
const beetGeh=b=>{if(beetFrei(b)&&werkzeug!=='kanne'&&werkzeug!=='korb')return beetAuf(b);const[x,z]=BEETE[b],i=beetFrei(b)?platzVon(b):0;
 if(beetFrei(b)){const w=werkzeug;return anstellen({was:w+b,name:beetName(b),nochmal:w==='kanne'&&!st.garten.besitz.kanne,ort:()=>vorBeet(b),blick:V(x,0,z),mit:()=>w,f:()=>mitWerkzeug(w,()=>beetTipp(b,i))})}
 geh(...vorBeet(b),()=>st.winde[b]===0?graben(b):sag(windeText(st.winde[b]-st.tag)),V(x,0,z),()=>st.winde[b]===0?gabelMit():'')};
const beetZiel=[],neuesZiel=(o,b)=>{const m=beetZiel[b]=ziel(2.8,1.3,1.3,o[0],.65,o[1],()=>1,()=>beetGeh(b));stell(m,o,.65).updateMatrixWorld();m.userData.beet=b};BEETE.forEach(neuesZiel);
/* Welches Beet ist gemeint? Erst eine getroffene Pflanze, dann der Punkt auf der Erde, dann das nächste Beet im Umkreis.
   So stehen Tisch, Nachbarbeete und Ranken auf kleinen Bildschirmen nicht im Weg. */
function beetUnter(gilt,umkreis=1.1){let best=-1,d=1e9;const q=V(0,0,0);
 st.garten.beete.forEach((l,b)=>{if(gilt(b)&&beetFrei(b))l.forEach((p,i)=>{if(!p)return;const[x,z]=platz(b,i),h=Math.max(.15,lies(p.k).art.hoch*Garten.wuchs(p));for(const f of[.25,.6,.9]){q.set(x,.4+h*f,z);const a=strahl.ray.distanceToPoint(q),e=q.distanceTo(cam.position);if(a<.16&&e<d)d=e,best=b}})});if(best>=0)return best;
 strahl.ray.at((.38-strahl.ray.origin.y)/strahl.ray.direction.y,q);d=umkreis;BEETE.forEach((o,b)=>{if(!gilt(b))return;const a=Bau.rand(o,q.x,q.z,1.35,.6);if(a<d)d=a,best=b});return best}
ziel(1.1,.9,.95,9.3,.4,10.25,()=>1,()=>anstellen({was:'kiste',ort:()=>[8.5,9.6],blick:V(9.3,0,10.25),mit:()=>Garten.anzahl(st.garten.ernte)?'korb':'',f:kisteTipp}));
ziel(1.1,.9,1,5.95,.4,10.3,()=>Garten.anzahl(st.garten.paket)>0,paketGeh);
ziel(2.1,2,1.3,Bau.VORGARTEN.haendler.ort[0],.7,Bau.VORGARTEN.haendler.ort[1],haendlerDa,()=>haendlerGeh());
ziel(1.7,.5,1.1,6,.25,3.6,()=>st.efeu[5]==='weg'&&!st.gabel,()=>geh(5.8,4.5,()=>{st.gabel=true;klang('fund');sag('Grabegabel gefunden! Damit gräbst du Giersch und Ackerwinde samt Wurzel aus.')},V(6,0,3.6)));
giersch.forEach((o,i)=>ziel(1,.5,1,o.x,.25,o.z,()=>st.giersch[i]===0,()=>geh(o.x,o.z,()=>gierschTipp(i),null,gabelMit)));
ziel(1,.5,1,messerNetz.position.x,.25,messerNetz.position.z,()=>st.giersch[Garten.MESSERFELD]===-1&&!st.messer,()=>geh(messerNetz.position.x-.5,messerNetz.position.z+.4,()=>{st.messer=true;licht();klang('fund');sag('Kittmesser gefunden! Mit Fensterglas aus dem Einkauf ersetzt du damit kaputte Scheiben.')},messerNetz.position));
/* Scheiben: antippbar, sobald sie kaputt und frei sind */
const tuerGeh=()=>Ora.fertig(st.garten)&&!(kaputt(TUERGLAS)&&glasDa())?hinein():geh(5.41,.8,tuerTat,V(5.41,0,0),tuerMit);
/* Fehlt zum Ersetzen etwas, wird am selben Feld wenigstens geputzt oder gestrichen */
const scheibeTat=i=>{const s=scheiben[i],g=st.garten;if(!(st.messer&&g.material.glas)&&['putzen','streichen'].includes(Haus.aufgabe(st.haus,st.efeu,g.material,s.w,s.platz)))return wandTat(s.w,s.platz,{x:s.p.x,z:s.p.z,w:s.w});scheibeTipp(i)};
const scheibeGeh=i=>{if(i===TUERGLAS)return tuerGeh();const s=scheiben[i],p=s.p;s.w==='z'?geh(p.x,.85,()=>scheibeTat(i),V(p.x,0,0),()=>scheibeMit(i)):geh(.85,p.z,()=>scheibeTat(i),V(0,0,p.z),()=>scheibeMit(i))};
scheiben.forEach((s,i)=>{if(i===TUERGLAS)return;const p=s.p,z=s.w==='z';ziel(z?1.15:.12,1.2,z?.12:1.12,p.x,p.y,p.z,()=>kaputt(i)&&erreichbar(i)&&STUECKE[s.w].voll.visible,()=>scheibeGeh(i))});
/* Zielhilfe für kleine Bildschirme: die nächste kaputte Scheibe, das nächste Gierschfeld */
function scheibeUnter(d){let b=-1;const q=V(0,0,0);scheiben.forEach((s,i)=>{if(!kaputt(i)||!erreichbar(i)||!STUECKE[s.w].voll.visible||STUECKE[s.w].zu)return;const a=strahl.ray.distanceToPoint(q.copy(s.p));if(a<d)d=a,b=i});return b}
function gierschUnter(){let b=-1,d=.85;const q=strahl.ray.at((.15-strahl.ray.origin.y)/strahl.ray.direction.y,V(0,0,0));giersch.forEach((o,i)=>{if(st.giersch[i]!==0)return;const a=Math.hypot(o.x-q.x,o.z-q.z);if(a<d)d=a,b=i});return b}
ziel(1.2,2.6,.3,5.41,1.3,.1,()=>st.efeu[2]==='weg'&&STUECKE.z.voll.visible,tuerGeh);
/* Wände zum Putzen und Streichen. Sie liegen knapp hinter Scheiben und Efeu, damit diese zuerst zählen.
   Sind alle Wände eingeblendet, gilt ein Tipp durch eine vordere Wand (zu) dem, was dahinter liegt. */
function wandGeh(n,p){const q=STUECKE[n],quer=!!q.nz,a=quer?p.x:p.z,l=Haus.WAENDE[n].felder,ort=f=>PLATZ[f][quer?'x':'z'],f=l.length===1?l[0]:l.filter(f=>f!==Haus.TUERFELD).reduce((b,c)=>Math.abs(ort(c)-a)<Math.abs(ort(b)-a)?c:b);
 geh(quer?a:p.x-q.nx*.95,quer?p.z-q.nz*.95:a,()=>wandTat(n,f,{x:p.x-q.nx*.3,z:p.z-q.nz*.3,w:quer?'z':'x'}),V(p.x,0,p.z),()=>wandMit(n,f))}
{const h=TRAUF-.5,y=.5+h/2,wand=(n,w,d,x,z)=>{ziel(w,h,d,x,y,z,()=>STUECKE[n].voll.visible&&!STUECKE[n].zu&&Haus.offen(st.haus,st.efeu,n),p=>wandGeh(n,p)).userData.wand=true};
 wand('z',LX,.1,LX/2,-.13);wand('x',.1,LZ,-.13,LZ/2);wand('o',.1,LZ,LX+.1,LZ/2);wand('s',PX,.1,PX/2,LZ+.1);wand('s',LX-PX-PB,.1,(PX+PB+LX)/2,LZ+.1);wand('pw',.1,PZ-LZ,PX-.1,(LZ+PZ)/2);wand('po',.1,PZ-LZ,PX+PB+.1,(LZ+PZ)/2);wand('pf',PB,.1,PM,PZ+.1)}
ziel(1.1,1.2,1.1,13.1,.6,7,()=>1,()=>geh(12.2,7.3,()=>sag(st.garten.besitz.tonne?'Die Regentonne ist voll. Beim Gießen reicht das Wasser gleich für ein zweites Beet.':'Eine alte Regentonne, noch ohne Zulauf. Den gibt es im Einkauf bei der Technik.'),V(13.1,0,7),()=>werkzeug==='kanne'?'kanne':''));
katzeZiel=ziel(.75,.95,.75,0,0,0,()=>katzeNetz.visible,()=>{katzeFroh=1;klang('raschel');katze.halt(Math.atan2(cam.position.x-katzeNetz.position.x,cam.position.z-katzeNetz.position.z));sag(`Die Katze: „${spruch(st.garten).replace(/„/g,'‚').replace(/“/g,'‘')}“`);sichern()});katze.morgens(st.tag);
/* Vorgarten: Die Figur geht hin, dann passiert etwas. vor: Platz, an dem sie steht */
{const hin=(k,w,h,d,vor,tu,[x,z]=Bau.VORGARTEN[k].ort)=>ziel(w,h,d,x,h/2-.3,z,()=>hatDing(k),()=>geh(...vor,tu,V(x,0,z))),feuer=(k,an,aus)=>()=>{const brennt=vorhof.feuer(k);klang(brennt?'raschel':'giess');sag(brennt?an:aus)};
 hin('bank',1.7,1.1,.9,[11.5,13.3],()=>sag('Die Gartenbank. Hinter dir summt es in den Blumen, vor dir glitzert das Wasser.'));
 hin('vogelbad',1.2,1.2,1.2,[9.3,13.9],()=>sag('Das Rotkehlchen badet und lässt sich nicht stören.'));
 ziel(1.5,1.4,1.5,Bau.VORGARTEN.brunnen.ort[0],.4,Bau.VORGARTEN.brunnen.ort[1],()=>hatDing('brunnen'),()=>brunnenGeh());
 hin('torte',1.1,1.6,1.1,[9.4,15.8],()=>{const n=festRest(st);klang('fund');if(!ruhig)konfetti(9.4,16.4);sag(`Alles Gute zum Geburtstag, altes Gewächshaus! ${n===1?'Heute ist der letzte Tag der Feier.':`Gefeiert wird noch ${n} Tage.`}`)});
 hin('sortierer',1.5,1.2,1,[2.6,11],()=>sag('Die Sortiermaschine. Ordentlich sortiert bringt jedes Stück 1 Münze mehr.'));
 hin('teich',3.4,.4,2.4,[11.5,13.6],()=>{vorhof.froh('teich');klang('giess');sag('Die Goldfische kommen angeschwommen. Sie hoffen auf Futter.')});
 hin('futterhaus',1,1.8,.8,[10.8,10.6],()=>{vorhof.froh('futterhaus');klang('erde');sag('Du streust Körner nach. Die Meise hat schon darauf gewartet.')});
 hin('nistkasten',.8,2.1,.7,[12.2,10.6],()=>{vorhof.froh('nistkasten');klang('raschel');sag(st.nacht?'Im Nistkasten ist es still. Die Meise schläft.':'Eine kleine Meise schaut heraus.')});
 hin('grill',1.4,1.1,2,[3,13.2],feuer('grill','Das Holz knistert, und die Glut wird langsam rot. Bald gibt es Gemüsespieße.','Das Feuer ist gelöscht.'));
 hin('pizzaofen',1.9,2.1,1.9,[3.3,16.1],feuer('pizzaofen','Der Ofen ist angeheizt. Belegt wird mit deinen eigenen Tomaten.','Die Glut im Ofen ist aus.'));
 hin('fahne',.7,3,.7,[2.2,11.6],()=>sag('Die grüne Fahne mit deinem Gewächshaus. Man sieht sie schon von der Straße.'));
 hin('tisch',2,1,2,[5.9,14.7],()=>sag(st.nacht?'Die Lichterkette leuchtet, und auf dem Tisch stehen noch die Teller.':'Der Tisch ist gedeckt, mit Tomaten aus dem eigenen Beet.'));
 Bau.VORGARTEN.bienen.orte.forEach((o,i)=>ziel(.9,1.3,.9,o[0],.3,o[1],()=>Garten.stoecke(st.garten)>i,()=>geh(o[0],10.6,()=>{const n=Garten.blueten(st.garten);sag(`${st.nacht?'Die Bienen sind im Stock und summen leise.':'Es summt.'} Heute Nacht gibt es Honig für ${muenzen(Garten.honig(st.garten))}. ${n?`${n===1?'Eine Blume blüht':n+' Blumen blühen'} gerade.`:'Lass reife Blumen im Beet stehen, dann wird es mehr.'}`)},V(o[0],0,o[1]))))}
/* Anschlagbrett am Weg, und das Dorf selbst, wenn man es hinter dem Haus sieht */
ziel(1.5,2.2,1.2,BRETT[0],.8,BRETT[1],dorfDa,()=>geh(6.6,17.9,()=>dorfAuf(),V(BRETT[0],0,BRETT[1])));
const dorfFlaechen=Object.entries({wiese:[13,1.2,3.6,2.2,-13.6],haeuser:[21,4,5.5,1,-23.4],platz:[7.5,2.6,5,2.5,-18.6],garten:[6.4,1.8,4,12,-15.1],muehle:[6,6,5,17,-23],wind:[4.6,9,3.5,-9,-17.3]}).map(([id,[b,h,t,x,z]])=>{const m=ziel(b,h,t,x,h/2-.3,z,()=>dorf===null&&nah===null,()=>dorfDa()?dorfAuf(id):sag('Das Dorf hinter dem Zaun hat schon bessere Zeiten gesehen.'));m.userData.dorf=id;return m});
ziel(1,1.3,2.1,13.35,.65,4.5,()=>1,()=>geh(12.6,4.5,()=>sag(st.garten.besitz.anzucht?'Das Anzuchtregal. Hier bekommen frische Samen einen Tag Vorsprung.':'Der Pflanztisch. Die Töpfe sind leer, aber heil.'),V(13.35,0,4.5)));
/* Die Orangerie von außen: hineingehen oder nach dem Bau fragen. Drinnen zählt der Boden. */
{const{X1,X2,Z1}=Bau.ORANGERIE,mx=(X1+X2)/2,mz=Z1/2;ziel(X2-X1,3.2,-Z1-.3,mx,1.6,mz-.15,()=>!!st.garten.orangerie&&!drueben(),()=>{if(!Ora.fertig(st.garten))return sag(baustand());const b=beetUnter(b=>Ora.imWarmen(st.garten,b),.15);b>=0?beetGeh(b):hinein()});
 ziel(2.2,1.6,.9,5.4,.8,Z1+.5,()=>Ora.fertig(st.garten)&&drueben(),()=>geh(5.4,-5,()=>sag(kaltText()||'Die Heizung ist angenehm warm. Die Wärme kommt von der Wärmepumpe draußen.'),V(5.4,0,Z1)));
 ziel(1.1,1.4,1.8,...PUMPE,()=>Ora.fertig(st.garten),()=>sag(kaltText()||`Die Wärmepumpe surrt leise. Sie braucht Strom für ${muenzen(Ora.WAERME)} am Tag.`));
 ziel(X2-X1,.1,-Z1,mx,0,mz,()=>Ora.fertig(st.garten)&&drueben(),null)}
ziel(LX,.1,LZ,LX/2,0,LZ/2,()=>1,null);ziel(PB,.1,PZ-LZ,PM,0,(PZ+LZ)/2,()=>1,null);
/* Der Boden im Vorgarten: vor der Tür und links und rechts neben dem Quergiebel */
ziel(LX+1,.1,Bau.HAUS.ZV-PZ,LX/2,-.32,(Bau.HAUS.ZV+PZ)/2,()=>1,null);for(const x of[PX/2-.2,LX-1.8])ziel(PX-.6,.1,PZ-LZ-.9,x,-.32,(PZ+LZ+.9)/2,()=>1,null);
/* Die Streuobstwiese. Vorher steht dort Gestrüpp, und ein Tipp darauf öffnet den Auftrag */
const baumName=b=>Wiese.vollname(Wiese.sorte(b));
/* Was gewachsen und reif ist, pflückt die Figur der Reihe nach. Bezahlt wird es wie die Ernte am nächsten Morgen */
function baumGeh(i){const[x,z]=Wiese.baumOrt(i),b=Wiese.baum(st.garten,i);if(!b)return geh(x+.9,z+.6,()=>wiese.auf('baeume',i),V(x,0,z));
 if(!Wiese.reif(b))return geh(x+.9,z+.6,()=>sag(`${baumName(b)}: ${baumText(st.garten,b)}`),V(x,0,z));
 anstellen({was:'baum'+i,name:baumName(b),ort:()=>[x+.8,z+.8],blick:V(x,0,z),mit:()=>'korb',f(){const n=Wiese.pfluecken(st.garten,i);if(!n)return;klang('ernte');obst.froh('baum'+i);wirbel({x,z},[0x5b8f34,0x6fa03d,0x86b450],1.6);sag(`${baumName(b)}: Körbe voll! Morgen früh bekommst du dafür ${muenzen(st.garten.wiese.korb)}.`);anzeige();sichern()}})}
const wiese=wiesenfenster($('wiese'),{g:()=>st.garten,frei:()=>!!st.fertig,bild:ware.hol,
 gebaut(){klang('muenze');klang('graben');const e=Wiese.ETAPPEN[st.garten.wiese.fertig];sag(`${e.name}: Morgen früh fangen die Gärtner an. In ${e.nacht.length} Tagen ist alles fertig.`);schau=true;anzeige();sichern()},
 baum(i){klang('muenze');const s=Wiese.SORTEN[st.garten.wiese.baeume[i].s];sag(`${Wiese.vollname(s)}: Der Baum kommt morgen früh aus der Baumschule.`);anzeige();sichern()},
 ding(k){klang('muenze');sag(`${Wiese.DINGE[k].name} bestellt. Morgen früh steht alles an seinem Platz.`);anzeige();sichern()},
 hin(){beetZu();if(!st.garten.wiese||!Wiese.offen(st.garten)){schau=true;return}const[x,z]=[-3.2,10.9];schau=true;if(fig.position.x>-.6)geh(x,z,null)},
 ernten(){beetZu();let p=[fig.position.x,fig.position.z];const l=Wiese.reifeBaeume(st.garten);while(l.length){l.sort((a,b)=>{const d=i=>{const[x,z]=Wiese.baumOrt(i);return Math.hypot(x-p[0],z-p[1])};return d(a)-d(b)});const i=l.shift();p=Wiese.baumOrt(i);baumGeh(i)}}});
const wiesenAuf=(r,i)=>{if(schlafend)return;shop.beutelZu();gedrueckt.clear();wiese.auf(r,i)};
const WIESENTEXT={picknick:'Kirschkuchen auf der Decke. Ein paar Ameisen sind auch eingeladen.',haengematte:'Die Hängematte schaukelt. Nur fünf Minuten.',baumbank:'Auf der Rundbank sitzt man immer auf der richtigen Seite: Schatten gibt es rundum.',tafel:'Der Tisch ist gedeckt. Es gibt Brot, Apfelkuchen und Most.',scheuche:'Die Vogelscheuche trägt ein altes Hemd von dir. Die Meise auf ihrem Arm stört das nicht.',karre:'Margeriten und Mohn in der alten Schubkarre.',insekten:'In den Röhrchen wohnen Mauerbienen. Sie bestäuben die Obstbäume.',leiter:'Die Leiter lehnt bereit, die Kisten sind schon halb voll.',schaeferwagen:'Im Schäferwagen stehen ein Bett, ein Ofen und ein Regal voller Marmelade.'};
{const[a,b,c,d]=Wiese.ZAUN,da=()=>Wiese.offen(st.garten),W=k=>()=>Wiese.hat(st.garten,k);
 ziel(b-a,.1,d-c,(a+b)/2,-.32,(c+d)/2,da,null);ziel(b-a,1.3,d-c,(a+b)/2,.3,(c+d)/2,()=>!da()&&!!st.fertig,()=>st.garten.wiese?(schau=true,sag(wiesenstand())):wiesenAuf('bau'));
 for(const i of[Wiese.ALT,...Wiese.PLAETZE.keys()]){const[x,z]=Wiese.baumOrt(i),n=()=>Wiese.baum(st.garten,i);ziel(1.7,3.1,1.7,x,1.3,z,()=>!!n()&&n().alter>6,()=>baumGeh(i));if(i!==Wiese.ALT)ziel(1,1.1,1,x,.25,z,()=>i<Wiese.platzzahl(st.garten)&&!(n()?.alter>6),()=>baumGeh(i))}
 const M={picknick:[1.9,.5,1.6],haengematte:[2.9,1.4,1],schaukel:[2.1,2.3,1.4],baumbank:[2.4,.6,2.4],tafel:[2.9,1.1,2],scheuche:[1.3,2.1,.6],karre:[.9,1,1.8],insekten:[1.2,1.8,.7],leiter:[1.4,2,1.2],schaeferwagen:[2.9,2.7,1.5]};
 for(const k in M){const[x,z,q]=Wiese.DINGE[k].ort,vor=Wiese.DINGE[k].vor;ziel(...M[k],x,M[k][1]/2-.3,z,W(k),()=>k==='schaukel'?sitzt&&!sitzt.ab?anschubsen():geh(...vor,aufsteigen,V(x,0,z)):geh(...vor,()=>{obst.froh(k);klang(k==='tafel'||k==='leiter'?'paket':'raschel');sag(k==='schaeferwagen'&&st.nacht?'Im Schäferwagen brennt Licht, und der Ofen ist warm.':WIESENTEXT[k])},V(x,0,z))).rotation.y=q}
 for(const[n,name]of[[0,'Frieda'],[1,'Ottilie']]){const m=ziel(1,1.1,1.1,0,-9,0,W('schafe'),()=>{const o=obst.schafe()[n];obst.froh('schafe');klang('raschel');sag(st.nacht?`${name} döst im Gras.`:`${name} hebt den Kopf, kaut weiter und findet dich in Ordnung.`);if(o)ring.position.set(o.x,-.2,o.z)});schafZiel.push(m)}
 const[x,z,r]=Wiese.LAUBE;ziel(r*2,2.9,r*2,x,1.1,z,()=>Wiese.fortschritt(st.garten)>=12,()=>Wiese.presse(st.garten)?geh(x+.5,z+1.1,()=>sag('Die Mostpresse steht bereit. Mit ihr bringt dein Obst die Hälfte mehr.'),V(x,0,z)):geh(x+2.3,z+1.6,()=>sag(wiesenstand()),V(x,0,z)));
 for(const m of ziele)m.m.updateMatrixWorld()}
const wiesenstand=()=>{const w=st.garten.wiese,n=w.rest;if(!n)return'Auf der Wiese wird gerade nicht gebaut.';const e=Wiese.ETAPPEN[w.fertig];return`${n===e.nacht.length?'Morgen früh fangen die Gärtner an.':e.nacht[e.nacht.length-n-1]} Noch ${n===1?'eine Nacht':n+' Nächte'}.`};
const strahl=new T.Raycaster(),maus=new T.Vector2();
let klappte=false;function tippen(x,y){if(schlafend||klappte)return;if(shop.beutelOffen())return shop.beutelZu();const b=ren.domElement.getBoundingClientRect();maus.set((x-b.left)/b.width*2-1,1-(y-b.top)/b.height*2);strahl.setFromCamera(maus,cam);if(nah!==null)return nahTipp();
 /* Ein Gast zählt zuerst, solange nichts in der Hand ist */
 if(!werkzeug&&!inHand&&!bauAn){const q=besuch.unter(strahl);if(q)return gastTipp(q)}
 /* Mit Werkzeug oder Samen in der Hand zählt zuerst, wofür sie gedacht sind */
 const da=ziele.filter(z=>z.da()),zeige=(x,z)=>{ring.position.set(x,.45,z);ring.userData.t=1};
 const wofuer=inHand||werkzeug==='schaufel'?beetFrei:werkzeug==='kanne'||werkzeug==='korb'?b=>beetFrei(b)&&st.garten.beete[b].some(p=>p):null;
 if(wofuer){const b=beetUnter(wofuer,inHand?.2:werkzeug==='schaufel'?.6:1.1);if(b>=0){zeige(...BEETE[b]);return beetGeh(b)}}
 const wahl=werkzeug==='schere'?da.filter(z=>z.m.userData.efeu):da;
 let t=strahl.intersectObjects(wahl.map(z=>z.m),false)[0]??strahl.intersectObjects(da.map(z=>z.m),false)[0];
 /* Ohne etwas in der Hand helfen gefundene Werkzeuge beim Zielen, solange kein anderes Ziel gemeint ist */
 const leer=!werkzeug&&!inHand,trifft=t&&ziele.find(q=>q.m===t.object),amBeet=trifft?.m.userData.beet>=0;
 if(leer&&st.messer&&(!trifft?.f||trifft.m.userData.efeu||trifft.m.userData.wand||amBeet&&beetUnter(()=>true,.2)<0)){const i=scheibeUnter(trifft?.m.userData.efeu||trifft?.m.userData.wand?.45:.95);if(i>=0)return scheibeGeh(i)}
 if(!t)return;
 if(t.object.userData.beet>=0){const fremd=werkzeug==='schere',b=beetUnter(()=>true,fremd?.05:.2);if(b>=0){zeige(...BEETE[b]);return beetGeh(b)}
  /* Der Strahl streift nur den Raum über dem Beet: gemeint ist, was dahinter liegt */
  const rest=da.filter(z=>!(z.m.userData.beet>=0)),h=strahl.intersectObjects(rest.map(z=>z.m),false)[0];
  if(!fremd&&!inHand&&h&&!rest.find(q=>q.m===h.object).f){const n=beetUnter(()=>true,.35);if(n>=0){zeige(...BEETE[n]);return beetGeh(n)}}
  if(h)t=h}
 const z=ziele.find(q=>q.m===t.object);ring.position.copy(t.point).setY(Math.max(.07,t.point.y));ring.userData.t=1;ring.position.y=Bau.boden(t.point.x,t.point.z)+.04;
 if(leer&&st.gabel&&!z.f){const i=gierschUnter();if(i>=0){const o=giersch[i];zeige(o.x,o.z);return geh(o.x,o.z,()=>gierschTipp(i),null,gabelMit)}}
 z.f?z.f(t.point):geh(t.point.x,t.point.z)}
const ring=new T.Mesh(new T.RingGeometry(.2,.27,28).rotateX(-Math.PI/2),new T.MeshBasicNodeMaterial({color:0xffffff,transparent:true,depthWrite:false}));ring.userData.t=0;scene.add(ring);
let winkel=0,schwung=0,zoom=innerHeight<480?2.1:1.55,zoomHin=null;/* zoomHin: dahin fährt die Kamera von selbst, jeder eigene Griff bricht ab */const finger=new Map();let start=null,abstand=0;
const el=ren.domElement;
el.addEventListener('pointerdown',e=>{folgt=schau=false;zoomHin=null;el.setPointerCapture(e.pointerId);schwung=0;finger.set(e.pointerId,[e.clientX,e.clientY]);if(finger.size===1){start={x:e.clientX,y:e.clientY,w:nah===null?winkel:nahw,n:nah===null?neig:nahn,zug:false};if(bauAn)bauRunter(e)}else if(bauAn){start.zug=true;/* zweiter Finger: Ziehen abbrechen */if(bau?.griff){const[x,z]=BEETE[bau.b]??[bau.x,bau.z];bauProbe(x,z);bau.griff=null;bauZeig()}}else{start.zug=true;const[a,b]=[...finger.values()];abstand=Math.hypot(a[0]-b[0],a[1]-b[1])/zoom}});
el.addEventListener('pointermove',e=>{if(!finger.has(e.pointerId))return;finger.set(e.pointerId,[e.clientX,e.clientY]);
 if(bauAn){if(start&&finger.size===1){if(Math.hypot(e.clientX-start.x,e.clientY-start.y)>(e.pointerType==='touch'?10:5))start.zug=true;if(start.zug)bauZieh(e)}return}
 if(finger.size===2&&nah!==null)start.zug=true;else if(finger.size===2){const[a,b]=[...finger.values()];zoom=Math.max(.9,Math.min(3.4,Math.hypot(a[0]-b[0],a[1]-b[1])/abstand))}
 else if(start){const d=e.clientX-start.x;if(Math.hypot(d,e.clientY-start.y)>(e.pointerType==='touch'?14:9))start.zug=true;/* Die ersten Pixel zählen nicht, damit die Höhe beim seitlichen Wischen ruhig bleibt */if(start.zug){const s=e.clientY-start.y;neige(start.n+Math.sign(s)*Math.max(0,Math.abs(s)-18)*.005)}if(start.zug&&nah!==null)nahw=start.w-d*.0075;else if(start.zug){const neu=start.w-d*.0075;schwung=(neu-winkel)*.5+schwung*.5;winkel=neu}}});
const TASTE={q:-1,e:1,ArrowLeft:-1,ArrowRight:1},HOCH={ArrowUp:1,ArrowDown:-1},gedrueckt=new Set();addEventListener('keydown',e=>{if((e.key in TASTE||e.key in HOCH&&!istOffenOben())&&!e.target.closest?.('input'))gedrueckt.add(e.key)});addEventListener('keyup',e=>gedrueckt.delete(e.key));
const hoch=e=>{const war=finger.delete(e.pointerId);if(bauAn){if(war&&!finger.size)bauHoch(e.type==='pointerup'&&start&&!start.zug,e);return}if(war&&e.type==='pointerup'&&!finger.size&&start&&!start.zug)tippen(e.clientX,e.clientY);if(finger.size===1&&start){const[a]=[...finger.values()];start={x:a[0],y:a[1],w:nah===null?winkel:nahw,n:nah===null?neig:nahn,zug:true}}};
/* Sonst löst derselbe Fingertipp noch einen Klick auf dem aus, was gerade erst aufgegangen ist, etwa einen Samen in der Beetansicht */
el.addEventListener('touchend',e=>e.preventDefault(),{passive:false});
el.addEventListener('pointerup',hoch);el.addEventListener('pointercancel',hoch);
el.addEventListener('wheel',e=>{e.preventDefault();zoomHin=null;if(!bauAn)zoom=Math.max(.9,Math.min(3.4,zoom*Math.exp(-e.deltaY*.0012)))},{passive:false});
$('licht').onclick=()=>{st.nacht=!st.nacht;anzeige();sichern()};$('schlaf').onclick=schlafen;
/* Ein anderer Spielstand: ablegen und die Seite neu laden, dann baut sich alles daraus auf. Der Ton bleibt eingestellt, wie er ist. */
function wechsle(neu){if(wechselt)return;const alt=st;st={...neu??frisch(),ton:st.ton,hinter:st.hinter};if(!sichern()){st=alt;return}wechselt=true;location.reload()}
/* ---------- Vorher und nachher ---------- */
/* Der Ursprung ist für jeden Garten gleich, auch für alte Spielstände: ein frisches Spiel. Für ein Bild wird die Bühne kurz umgebaut
   und danach zurückgestellt, alles in einem Zug, damit Spielstand und Schleife nichts davon merken. */
let damals=null;
function buehne(alt){st.efeu.forEach((z,i)=>{klar[i]=+(z==='weg')});for(const f of Haus.FELDER)blank[f]=+st.haus.sauber.includes(f);
 beetNetz.forEach((n,b)=>{const o=st.garten.orte[b];n.visible=!!o;if(o)stell(n,o)});
 winde.forEach((w,k)=>{const da=st.winde[k]===0;w.g.visible=da;w.g.scale.setScalar(1);if(da)w.g.position.set(st.garten.orte[k][0],.36,st.garten.orte[k][1])});giersch.forEach((w,k)=>{w.g.visible=st.giersch[k]===0;w.g.scale.setScalar(1)});
 for(const o of efeu)for(const q of[o.pf,o.stamm])if(q)q.visible=!alt;if(alt)for(const o of efeu)if(o.schnitt)o.schnitt.visible=false;for(const o of damals)for(const q of[o.pf,o.stamm])if(q)q.visible=alt;
 gabel.visible=!st.gabel;messerNetz.visible=!alt&&messerNetz.visible;kisteVoll.visible=Garten.anzahl(st.garten.kiste)>0;saat.gruppe.visible=!alt;besuch.gruppe.visible=!alt;zeigTechnik();zeigRost();for(const n in rost)rost[n].mat.emissiveIntensity=0;/* ohne den goldenen Hinweis */zeigTuer(true);licht()}
function fotos(drehung,cAlt,cNeu){const w=innerWidth,h=innerHeight;damals??=PLATZ.map((p,i)=>baueEfeu(p,i,efeu[i].pos));
 const echt=st,hand=[werkzeug,inHand],weg=[fig,ring,flugNetz,fruchtNetz,paketNetz,paketPfeil,paketGlanz,glanz,tuerGlanz,haendlerNetz],war=weg.map(q=>q.visible),kl=[...klar],bl={...blank},ty=tuerNetz.rotation.y;
 const a=Math.PI/4+winkel+drehung*Math.PI/4,kx=Math.sin(a),kz=Math.cos(a),/* Mit der Orangerie rückt das Bild nach hinten und zeigt beide Flügel */zwei=bautag()!==null,D=Math.max(32,38/Math.max(w/h,.5))/(zwei?.95:1.12),e=.6,mitte=blick.clone();if(zwei)mitte.z-=2.6;
 for(const n in STUECKE){const q=STUECKE[n];q.voll.visible=q.nx*kx+q.nz*kz<=q.ab}for(const[f,x,y]of FIRSTE)f.visible=STUECKE[x].voll.visible||STUECKE[y].voll.visible;for(const q of ora.waende)q.voll.visible=kz>0&&q.nx*kx+q.nz*kz<=q.ab;const firstDa=kz>0;
 for(const q of kulisse.l)q.o.visible=Math.cos(a-q.r)<q.ab;gegen.position.set(7+kx*13,9,4+kz*13);
 cam.position.set(mitte.x+kx*Math.cos(e)*D,mitte.y+Math.sin(e)*D,mitte.z+kz*Math.cos(e)*D);cam.lookAt(mitte);cam.clearViewOffset();cam.updateProjectionMatrix();scene.fog.near=D+9;scene.fog.far=D+34;
 const knipse=c=>{ren.shadowMap.needsUpdate=true;ren.render(scene,cam);const q=ren.domElement;c.width=q.width;c.height=q.height;c.getContext('2d').drawImage(q,0,0)};
 try{werkzeug=inHand=null;for(const q of weg)q.visible=false;maleBeete();buehne(false);if(!firstDa)ora.waende.first.visible=false;knipse(cNeu);st={...frisch(),nacht:echt.nacht};buehne(true);knipse(cAlt)}
 finally{st=echt;[werkzeug,inHand]=hand;buehne(false);kl.forEach((v,i)=>klar[i]=v);Object.assign(blank,bl);tuerNetz.rotation.y=ty;weg.forEach((q,i)=>q.visible=war[i]);licht();maleBeete();anzeige()}}
const vergl=vergleich($('vergleich'),{male:fotos,tag:()=>st.tag,zu(){for(const o of damals??[]){o.pf.removeFromParent();o.pf.dispose();if(o.stamm){o.stamm.removeFromParent();o.stamm.traverse(q=>q.geometry?.dispose())}}damals=null}});
const menu=menue($('menue'),{st:()=>st,geladen:()=>roh&&{roh,gefuellt},vergleich:()=>vergl.auf(),schalte(k){st[k]=!st[k];anzeige();sichern()},wechsle});
$('menueauf').onclick=()=>{if(schlafend)return;shop.beutelZu();gedrueckt.clear();menu.auf()};
/* Wandansicht. st.sicht: fehlt (die Wand im Weg verschwindet), 'alle' oder 'keine'. Beetansicht und Baumodus zeigen nie Wände */
const WANDSICHT=[[undefined,'automatisch','M4 20v-9l8-7 8 7M4 20h16','Was im Weg steht, verschwindet wieder von selbst.'],['alle','alle','M4 20v-9l8-7 8 7v9zM4 11h16M9.500 11v9M14.500 11v9','Jetzt siehst du alle Wände und Dächer.'],['keine','keine','M4 20h16M4 20v-3M20 20v-3','Jetzt sind alle Wände und Dächer ausgeblendet.']],WEIT=1,sichtNr=()=>Math.max(0,WANDSICHT.findIndex(q=>q[0]===st.sicht));
let zoomVor=0;
function zeigSicht(){const[,name,bild]=WANDSICHT[sichtNr()],k=$('waende');k.innerHTML=`<svg viewBox="0 0 24 24"><path d="${bild}"/></svg><span>Wände<small>${name}</small></span>`;k.setAttribute('aria-label',`Wände: ${name}`)}
$('waende').onclick=()=>{const[wert,,,text]=WANDSICHT[(sichtNr()+1)%WANDSICHT.length];if(wert)st.sicht=wert;else delete st.sicht;zeigSicht();sichern();
 /* Für den Gesamteindruck rückt die Kamera vom Haus ab. Danach kommt sie zurück, wenn man sie nicht selbst bewegt hat */
 if(wert==='alle'){zoomVor=zoom;zoomHin=WEIT}else if(!wert&&zoomVor&&(zoomHin??zoom)===WEIT)zoomHin=zoomVor;
 /* Ohne Wände fehlt auch, was an ihnen noch zu tun ist */
 const zuTun=wert==='keine'&&(WAND.some(i=>st.efeu[i]!=='weg')||kaputte().length||Haus.restPutzen(st.haus)||Haus.restLack(st.haus));sag(text+(zuTun?' Arbeiten an Wänden und Glas gehen nur, wenn du sie siehst.':''))};zeigSicht();
/* Handy hochkant: Der Samenbeutel rückt zu den Werkzeugen, Wände und Menü in die Klappe „Mehr“. Sonst stehen alle an ihrem gewohnten Platz */
const schmal=matchMedia('(max-width:560px) and (min-height:431px)'),mehrOffen=()=>$('mehr').classList.contains('an'),mehr=an=>{$('mehr').classList.toggle('an',an);$('mehrauf').setAttribute('aria-expanded',an)};
const umhaengen=()=>{mehr(false);schmal.matches?($('tools').before($('beutelauf')),$('knoepfe').prepend($('mehrauf'))):$('links').append($('beutelauf'),$('mehrauf'))};umhaengen();schmal.addEventListener('change',umhaengen);
$('wiesenauf').onclick=()=>wiesenAuf();$('dorfauf').onclick=()=>dorfAuf();
$('mehrauf').onclick=()=>{if(schlafend)return;const an=!mehrOffen();shop.beutelZu();mehr(an)};
/* Jeder Tipp daneben und jede Wahl klappt sie wieder zu. Ein Tipp in den Garten schließt nur, sonst liefe die Figur los */
addEventListener('pointerdown',e=>{klappte=false;if(mehrOffen()&&!e.target.closest('#mehr,#mehrauf')){mehr(false);klappte=e.target===ren.domElement}},true);/* Die Wandansicht darf man mehrmals hintereinander umschalten */$('mehr').addEventListener('click',e=>{if(!e.composedPath().includes($('waende')))mehr(false)});addEventListener('keydown',e=>{if(e.key==='Escape'&&mehrOffen())mehr(false)});

/* ---------- Morgenfahrt des Erntehelfers ---------- */
/* fahrt ist null oder {tut, pfad, t, b, last}. tut: warten, hin (zum Beet b), ernte, kiste, leeren, heim. last: so viel Ernte liegt noch auf ihm */
const PARK=[9.5,.04,9.45,-.9],KORB=.6,kugelMat=toon(0xffffff,{}),kugeln=(r,n,l)=>haufen(kugel(r,10),kugelMat,Array.from({length:n},(_,i)=>({p:V(...l?.[i]??[0,-9,0]),q:dreh(0,0,0),s:1,c:0xffffff})));
/* Ladung im Korb und Greifarm fahren mit, fruchtNetz zeigt die Früchte in der Luft */
const ladung=kugeln(.13,9,[[0,.98,0],[.19,.96,.05],[-.18,.96,.08],[.05,.96,.2],[-.06,.96,-.2],[.16,.96,-.15],[-.17,.96,-.12],[.08,1.13,.05],[-.08,1.13,-.03]]),fruchtNetz=kugeln(.085,10),fruechte=[];ladung.count=0;ladung.visible=fruchtNetz.visible=false;scene.add(fruchtNetz);
const arm=(()=>{const s=new Satz(),g=new T.Group();s.stab([0,0,0],[0,.62,0],.035,F.stahl).stab([-.1,.62,0],[.1,.62,0],.03,F.stahl);for(const q of[-1,1])s.stab([q*.1,.62,0],[q*.06,.78,0],.028,0xa3421f);s.bau(g);g.position.set(-.42,.5,.12);g.rotation.x=-.35;return g})();helferNetz.add(ladung,arm);
let fahrt=null,folge=0,folgt=false; /* folgt: Die Kamera begleitet ihn, bis der Spieler ins Bild tippt */
/* Voll sieht die Kiste erst aus, wenn er abgeladen hat */
function zeigKiste(){kisteVoll.visible=Garten.anzahl(st.garten.kiste)>(fahrt?.last??0)}
function zeigLadung(){ladung.count=Math.min(9,fahrt?.last??0);ladung.visible=ladung.count>0}
function fahrtAb(){fahrt=null;fruechte.length=0;fruchtNetz.visible=false;helferNetz.position.set(...PARK);helferNetz.rotation.set(0,PARK[3],0);arm.rotation.x=-.35;zeigLadung()}
function losfahren(){fahrtAb();if(st.garten.technik.fahrt)fahrt={tut:'warten',pfad:null,t:0,last:0,geduld:0};folgt=!!fahrt}
/* Wohin als Nächstes: das Beet mit dem kürzesten Weg, dann zur Kiste, dann auf den Parkplatz. Um die Figur macht er einen Bogen, wenn Platz ist. */
function naechstes(){const g=st.garten,p=helferNetz.position,l=Garten.fahrtziele(g),um=dicht.slice(),beet=new Map();fahrt.t=0;
 dicht.forEach((_,i)=>{const[x,z]=Bau.ort(i);if(Math.hypot(x-fig.position.x,z-fig.position.z)<.6)um[i]=1});
 const fahr=(d,felder)=>{const z=new Set(felder);if(!z.size)return null;const eng=d.map((v,i)=>+(!v&&[-1,1,-NX,NX,-NX-1,-NX+1,NX-1,NX+1].some(a=>d[i+a]??1)));return route(p,z,d,eng)};
 if(l.length){const plaetze=d=>{beet.clear();for(const b of l){const[x,z,quer]=BEETE[b],a=Bau.davor(d,BEETE[b]),m=a.filter(q=>quer?Math.abs(q[1]-z)<.7&&Math.abs(q[0]-x)>.7:Math.abs(q[0]-x)<.7&&Math.abs(q[1]-z)>.7),/* Lieber auf der Seite zur Kamera, sonst verdecken ihn die Pflanzen */v=m.filter(q=>(quer?(q[0]-x)*Math.sin(Math.PI/4+winkel):(q[1]-z)*Math.cos(Math.PI/4+winkel))>0);for(const q of v.length?v:m.length?m:a)beet.set(feld(...q),b)}return beet.keys()};
  const r=fahr(um,plaetze(um))??fahr(dicht,plaetze(dicht));if(r){fahrt.tut='hin';fahrt.b=beet.get(r.ende);fahrt.pfad=r.weg;return}
  /* Kein Weg zu diesen Beeten: Das erledigt er ohne Fahrt */for(const b of l)fahrt.last+=Garten.helferErnte(g,b).length;maleBeete()}
 if(g.technik.fahrt){g.technik.fahrt=false;sichern()}
 fahrt.tut=fahrt.last?'kiste':'heim';const[x,z]=fahrt.last?[8.5,9.6]:PARK.filter((_,i)=>i%2===0);fahrt.pfad=(fahr(um,[freiesFeld(x,z,um)])??fahr(dicht,[freiesFeld(x,z)]))?.weg??[];if(!fahrt.last)fahrt.pfad.push(V(...PARK.slice(0,3)))}
function helferDreh(w,dt){const q=helferNetz.rotation,u=w-q.y,v=Math.atan2(Math.sin(u),Math.cos(u));q.y+=v*Math.min(1,dt*8)}
const wirf=(von,zu,c,ab)=>{if(!ruhig&&fruechte.length<10)fruechte.push({von,zu,c,t:-ab})};
const imKorb=()=>helferNetz.position.clone().setY(KORB+.04);
function fahre(dt){if(!fahrt)return;const f=fahrt,p=helferNetz.position,g=st.garten;f.t+=dt;let hub=-.35;
 if(f.tut==='warten'){if(f.t>1)naechstes()}
 else if(f.pfad?.length&&vorTuer(p,f.pfad)){/* wartet, bis die alte Tür offen ist */}
 else if(f.pfad?.length){const z=f.pfad[0],dx=z.x-p.x,dz=z.z-p.z,l=Math.hypot(dx,dz),s=dt*2.2,fx=fig.position.x-p.x,fz=fig.position.z-p.z;
  /* Steht die Figur im Weg, wartet er kurz und sucht dann einen Umweg */
  if(Math.hypot(fx,fz)<.62&&fx*dx+fz*dz>0&&f.geduld<.8){f.geduld+=dt;if(f.geduld>=.8)naechstes()}
  else{if(l<=s){p.set(z.x,.04,z.z);f.pfad.shift();f.t=0}else{p.x+=dx/l*s;p.z+=dz/l*s;helferDreh(Math.atan2(dx,dz),dt)}p.y=.04+(ruhig?0:Math.abs(Math.sin(f.t*13))*.012);if(Math.hypot(fx,fz)>.9)f.geduld=0}}
 else if(f.tut==='hin'){if(Garten.fahrtziele(g).includes(f.b)){f.tut='ernte';f.pfad=null;f.t=0;f.n=-1}else naechstes()}
 else if(f.tut==='ernte'){const[x,z,quer]=BEETE[f.b];helferDreh(quer&&Math.abs(p.x-x)>.7?(x>p.x?1:-1)*Math.PI/2:!quer&&Math.abs(p.z-z)>.7?(z>p.z?0:Math.PI):Math.atan2(x-p.x,z-p.z),dt);
  if(f.t>.4&&f.n<0){const l=Garten.fahrtziele(g).includes(f.b)?Garten.helferErnte(g,f.b):[];f.n=l.length;l.forEach(([i,k],j)=>{const[a,c]=platz(f.b,i),q=lies(k);if(f.last+j<9)ladung.setColorAt(f.last+j,c1.set(q.farbe));wirf(V(a,.5+q.art.hoch*.5,c),imKorb,q.farbe,j*.09)});if(l.length)ladung.instanceColor.needsUpdate=true;
   f.last+=l.length;if(!Garten.fahrtziele(g).length)g.technik.fahrt=false;if(l.length){klang('ernte');st.kompost+=Garten.kompostieren(g);maleBeete();zeigStand();if(nah!==null)nahPanel();if(nah===f.b)sag(`Der Erntehelfer hat hier ${l.length===1?'eine Pflanze':l.length+' Pflanzen'} geerntet.`)}sichern()}
  if(f.n>=0&&f.t>.8)zeigLadung();hub=ruhig?.9:.95+.45*Math.sin(f.t*11);if(f.n>=0&&f.t>1.1+f.n*.09)naechstes()}
 else if(f.tut==='kiste'){f.tut='leeren';f.pfad=null;f.t=0;f.n=-1}
 else if(f.tut==='leeren'){const k=kisteNetz.position;helferDreh(Math.atan2(k.x-p.x,k.z-p.z),dt);
  if(f.t>.45&&f.n<0){f.n=ladung.count;for(let i=0;i<f.n;i++){ladung.getColorAt(i,c1);wirf(imKorb(),()=>k.clone().setY(.5),c1.getHex(),i*.07)}ladung.visible=false;klang('erde')}
  if(f.n>=0&&f.t>1.1){f.last=0;zeigKiste()}hub=ruhig?.9:.8+.5*Math.sin(f.t*9);if(f.n>=0&&f.t>1.3+f.n*.07)naechstes()}
 else{/* geparkt */helferDreh(PARK[3],dt);if(f.t>.9)return fahrtAb()}
 arm.rotation.x+=(hub-arm.rotation.x)*Math.min(1,dt*12);
 for(let i=fruechte.length;i--;)if((fruechte[i].t+=dt/.55)>1)fruechte.splice(i,1);fruchtNetz.visible=fruechte.length>0;
 for(let i=0;i<10;i++){const q=fruechte[i],a=q&&Math.max(0,q.t);if(q&&q.t>-.4){const o=q.von.clone().lerp(q.zu(),a);fruchtNetz.setMatrixAt(i,M.makeTranslation(o.x,o.y+Math.sin(a*Math.PI)*.55,o.z));fruchtNetz.setColorAt(i,c1.set(q.c))}else fruchtNetz.setMatrixAt(i,M.makeScale(0,0,0))}
 fruchtNetz.instanceMatrix.needsUpdate=fruchtNetz.instanceColor.needsUpdate=true}

/* ---------- 9 Schleife ---------- */
winde.forEach((w,k)=>{w.s=w.ziel=st.winde[k]===0?1:0});giersch.forEach((w,k)=>{w.s=w.ziel=st.giersch[k]===0?1:0});
efeu.forEach((o,i)=>{o.welk=st.efeu[i]==='trocken'?1:0});
/* Leistungsschutz: ruckelt es, erst Schatten seltener rechnen, dann Auflösung senken */
let bilder=0,zeit=0,stufe=0;const dichte0=ren.getPixelRatio();
function schonen(ms){if(ms>250)return;bilder++;zeit+=ms;if(bilder<80)return;const m=zeit/bilder;bilder=zeit=0;if(m>27&&stufe<3){stufe++;if(stufe===1)ren.shadowMap.autoUpdate=false;else ren.setPixelRatio(Math.max(.8,dichte0*(stufe===2?.75:.55)))}}
let takt=0,nahFeld=[1,1],hinten=0,weite=0; /* hinten: Weg der Kamera in die Orangerie (0–1), weite: zum Überblick über die Streuobstwiese */
const blick=V(6.9,1.9,4.9),M=new T.Matrix4();let vorher=performance.now(),lauf=0;
/* Zurück-Taste am Handy: Sie schließt zuerst, was offen ist. Dafür liegt ein eigener Eintrag im Verlauf, solange etwas offen ist.
   Ist nichts offen, führt sie wie gewohnt aus dem Spiel. */
const dialog=()=>document.querySelector('dialog[open]:not(#meldung)'),istOffen=()=>!!dialog()||shop.istAuf()||shop.beutelOffen()||mehrOffen()||bauAn||nah!==null||dorf!==null;
/* Fenster, in denen die Pfeiltasten rollen */
const istOffenOben=()=>!!document.querySelector('dialog[open]')||shop.istAuf()||shop.beutelOffen();
function schliesse(){const d=dialog();if(d){if(d.dispatchEvent(new Event('cancel',{cancelable:true})))d.close()}else if(shop.istAuf())shop.zu();else if(shop.beutelOffen())shop.beutelZu();else if(mehrOffen())mehr(false);else if(bauAn)$('bauzu').click();else if(dorf!==null)dorfZu();else beetZu()}
addEventListener('popstate',e=>{if(e.state?.offen)return;istOffen()?schliesse():history.back()});
function bild(t){if(filmLaeuft())return;if(!history.state?.offen&&istOffen())history.pushState({offen:true},'');schonen(t-vorher);if(stufe&&++takt%4===0)ren.shadowMap.needsUpdate=true;/* Das erste Bild kann einen Zeitstempel vor dem Start tragen, ohne Grenze springt die Kamera kurz in den Baumodus */const dt=Math.max(0,Math.min(.05,(t-vorher)/1000));if(feuer.visible&&!ruhig)for(const w of ora.luefter)w.rotation.z-=dt*4;vorher=t;
 const w=innerWidth,h=innerHeight,g=ren.getSize(new T.Vector2());if(g.x!==w||g.y!==h){ren.setSize(w,h);cam.aspect=w/h;vergl.neu()}if(vergl.offen())return;
 if(zoomHin!==null){zoom+=(zoomHin-zoom)*(ruhig?1:Math.min(1,dt*4));if(Math.abs(zoomHin-zoom)<.004){zoom=zoomHin;zoomHin=null}}
 const d=Math.max(32,38/Math.max(cam.aspect,.5))/zoom,a0=Math.PI/4+winkel,e0=neig,k=weich((zoom-1)/.5);folge=fahrt&&folgt?Math.min(1,folge+dt/1.6):Math.max(0,folge-dt/1.6);const wer=(sitzt?sitzt.vor.clone().lerp(sitzt.mitte,weich(sitzt.k)):fig.position.clone()).lerp(helferNetz.position,weich(folge)),mitte=blick.clone().lerp(V(LX/2+(wer.x-LX/2)*1.25,1.1,wer.z*.8+.6+Math.max(0,wer.z-10.5)*.3),k);
 {const da=(fahrt&&folge>.5?helferNetz:fig).position.z<-.1;hinten=Math.max(0,Math.min(1,hinten+(da?1:-1)*dt/(ruhig?.01:.7)));mitte.lerp(V(5.4+(wer.x-5.4)*.55,1.3,-3+(wer.z+3)*.45),weich(hinten))}
 /* Auf der Wiese geht die Kamera mit. Mit schau zeigt sie alles auf einmal */
 const aufWiese=!bauAn&&nah===null&&(schau||fig.position.x<-.6&&!(fahrt&&folge>.5));seite=Math.max(0,Math.min(1,seite+(aufWiese?1:-1)*dt/(ruhig?.01:.9)));weite=Math.max(0,Math.min(1,weite+(schau&&aufWiese?1:-1)*dt/(ruhig?.01:.9)));const ks=weich(seite),kw=weich(weite);schattenfeld();
 if(ks>0)mitte.lerp(V(-7.8+(wer.x+7.8)*.72,.9,10.4+(wer.z-10.4)*.72),ks);if(kw>0)mitte.lerp(V(-8.2,.6,10.4),kw);
 if(!bauAn)for(const k of gedrueckt)if(k in HOCH)neige((nah===null?neig:nahn)+HOCH[k]*dt);else nah===null?winkel+=TASTE[k]*dt*1.8:nahw+=TASTE[k]*dt*1.8;if(!finger.size&&!ruhig&&Math.abs(schwung)>.0004){winkel+=schwung;schwung*=Math.exp(-dt*5)}else if(finger.size)schwung*=Math.exp(-dt*9);
 nahk=nah===null?Math.max(0,nahk-dt/(ruhig?.01:.55)):Math.min(1,nahk+dt/(ruhig?.01:.55));const kk=weich(nahk);bauk=bauAn?Math.min(1,bauk+dt/(ruhig?.01:.55)):Math.max(0,bauk-dt/(ruhig?.01:.55));const kb=weich(bauk),offen=Math.max(kk,kb)<.25,/* Ein gedrehtes Beet zeigt die Beetansicht von seiner Längsseite */laengs=nahk>0&&nahOrt[2]?Math.PI/2:0,a=a0+(Math.round((a0-laengs)/6.2832)*6.2832+(nahw+laengs)*(1-kb)-a0)*Math.max(kk,kb);
 const kx=Math.sin(a),kzz=Math.cos(a),drin2=hinten>.5,/* Steht die Figur vor dem Haus und die Kamera dahinter, ist es ganz im Weg */alle=st.sicht==='alle',mitWand=offen&&st.sicht!=='keine',vorn=!alle&&(drin2&&kzz>0||fig.position.z>PZ+.3&&kzz<-.2||seite>.5&&kx>.1&&kzz<.6);for(const n in STUECKE){const q=STUECKE[n],p=q.nx*kx+q.nz*kzz,zu=q.zu===null?p>q.ab:q.zu?p>q.ab-.05:p>q.ab+.05;if(zu!==q.zu){q.zu=zu}/* Von weit oben läge das Dach im Weg */q.voll.visible=mitWand&&(alle||!zu&&!(q.ab<0&&neig>.8)&&!vorn)}
 /* Von dem Flügel, in dem man gerade nicht ist, bleibt nur der Sockel, wenn er im Weg steht */
 const verdeckt=!alle&&!drin2&&kzz<0;for(const q of ora.waende){const p=q.nx*kx+q.nz*kzz;q.zu=q.zu?p>q.ab-.05:p>q.ab+.05;q.voll.visible=mitWand&&(alle||!q.zu&&!verdeckt&&!(q.ab<0&&neig>.8))}if(bautag()>=4)ora.waende.first.visible=mitWand&&!verdeckt;ora.waende.seite.visible=bautag()>=7&&offen;ora.beregnung.visible=!!st.garten.besitz.beregnung&&bautag()>=7&&offen&&!verdeckt;
  /* Alle paar Sekunden ein kurzer Schauer aus den Düsen, solange man in der Orangerie ist */
  if(regnet&&drin2&&offen&&!ruhig&&t%8000<2600&&flug.length<44){const[x,z]=DUESEN[Math.random()*DUESEN.length|0];flug.push({p:V(x+(Math.random()-.5)*.9,2.5,z+(Math.random()-.5)*.8),v:V(0,-1.6,0),a:Math.PI,s:.07,t:1.35,c:0x9fdcf2})}
 for(const[f,a,b]of FIRSTE)f.visible=offen&&(STUECKE[a].voll.visible||STUECKE[b].voll.visible);
 fig.visible=kk<.5;
 /* Ohne Fenster auch keine Lichtbahnen, die durch sie fallen */for(const s of strahlen)s.m.visible=st.sicht!=='keine'&&klar[s.platz]>.01;
 for(const q of kulisse.l)q.o.visible=Math.cos(a-q.r)<q.ab||seite>.5&&q.o===altApfel;obst.verdeckt(seite<.5&&Math.cos(a+1.18)>.4);gegen.position.set(7+kx*13,9,4+kzz*13);
 let D=d+(Math.max(26,17/.4987*h/w)-d)*kw,e=e0,ox=0,oy=h<480?h*.11:0;/* Auf flachen Bildschirmen rückt das Bild nach oben, damit die Leiste unten nichts verdeckt */
 if(kk>0){/* Das Beet füllt die Fläche neben oder über der Bedienleiste */const q=$('nah').getBoundingClientRect(),da=q.width>0;if(da){const quer=q.width<w*.9,fw=quer?q.left:w,fh=quer?h:q.top;nahFeld=[fw,fh]}
  const[fw,fh]=nahFeld,oben=46,unten=h>w?88:62/* hochkant ist der Text bis zu drei Zeilen hoch */,b=Math.max(3.2/fw,1.6/(fh-oben-unten))*h/.4987;D=d+(b-d)*kk;e=e0+(nahn-e0)*kk;ox=(w/2-fw/2)*kk;oy+=(h/2-(oben+fh-unten)/2-oy)*kk;mitte.lerp(V(nahOrt[0],.62,nahOrt[1]),kk)}
 if(kb>0){/* Der ganze Grundriss füllt die Fläche über den Knöpfen */const oben=w>h*1.3?8:58,unten=w<=680?166:76/* fest, sonst rückt das Bild beim Ziehen mit der Textlänge */,b=Math.max(15.2/w,11.6/(h-oben-unten))*h/.4987;D+=(b-D)*kb;e+=(1.25-e)*kb;ox*=1-kb;oy+=(h/2-(oben+h-unten)/2-oy)*kb;mitte.lerp(V(LX/2,0,PZ/2),kb)}
 cam.position.set(mitte.x+Math.sin(a)*Math.cos(e)*D,mitte.y+Math.sin(e)*D,mitte.z+Math.cos(a)*Math.cos(e)*D);cam.lookAt(mitte);ox||oy?cam.setViewOffset(w,h,ox,oy,w,h):cam.view&&cam.clearViewOffset();cam.updateProjectionMatrix();scene.fog.near=d+9+(D-d)*Math.max(kb,kw);scene.fog.far=d+34+(D-d)*Math.max(kb,kw);
 const dorfWeg=()=>dorfKamera(dt,w,h,mitte,ox,oy);
 /* Laufen */
 if(pfad.length&&!sitzt&&!vorTuer(fig.position,pfad)){const z=pfad[0],q=z.clone().sub(fig.position).setY(0),l=q.length(),s=dt*2.9;if(l<=s){fig.position.copy(z);pfad.shift();if(!pfad.length)ankunft()}else{fig.position.addScaledVector(q.normalize(),s);let u=Math.atan2(q.x,q.z)-fig.rotation.y;u=Math.atan2(Math.sin(u),Math.cos(u));fig.rotation.y+=u*Math.min(1,dt*12)}
  const v=lauf;lauf+=dt*9;if((v/Math.PI|0)!==(lauf/Math.PI|0))klang('schritt')}else lauf+=(Math.round(lauf/Math.PI)*Math.PI-lauf)*Math.min(1,dt*10);
if(!sitzt){const y=Bau.boden(fig.position.x,fig.position.z);fig.position.y+=(y-fig.position.y)*(ruhig?1:Math.min(1,dt*14))}
 const sw=Math.sin(lauf)*.65;teil.bl.rotation.x=sw;teil.br.rotation.x=-sw;teil.al.rotation.x=-sw*.7;teil.ar.rotation.x=sw*.7;teil.rumpf.position.y=Math.abs(sw)*.04;
 if(akt){akt+=dt;const q=Math.sin(Math.min(1,akt/.8)*Math.PI);/* Mit der Gabel wird tief gestochen, mit Eimer oder Dose bleibt der linke Arm unten */const a=(geraet==='gabel'?-.75:-1.5)*q+Math.sin(akt*22)*.18*q;teil.ar.rotation.x=a;if(!LINKS[geraet])teil.al.rotation.x=a;if(akt>.8){akt=0;geraet=null;zeigTeil()}}
 /* Der Erntehelfer wartet, solange ein Fenster die Sicht verdeckt */
 if(!istOffenOben())fahre(dt);
 /* Efeu */
 efeu.forEach((o,i)=>{if(!o.pf)return;const z=st.efeu[i]==='trocken'||(st.efeu[i]==='weg'&&o.welk>.5)?1:0;if(z&&o.welk<1)o.welk=Math.min(1,o.welk+dt*2);const se=.25+o.welk*.7;if(Math.abs(o.pf.season-se)>.001)o.pf.season=se;
  if(o.zitter>0){o.zitter-=dt*1.6;const y=Math.sin(t*.06)*.035*Math.max(0,o.zitter);o.pf.position.set(o.pos.x+y,o.pos.y,o.pos.z+y)}
  if(o.fall){o.fall+=dt/.95;const q=Math.min(1,o.fall),s=q*q;o.pf.position.set(o.pos.x+(o.w==='x'?s*.9:0),o.pos.y-s*(o.w==='b'?.6:.3),o.pos.z+(o.w==='z'?s*.9:0));o.pf.scale.set(1-(o.w==='b'?s:0)*.9,Math.max(.02,1-s),1-(o.w==='b'?s:0)*.9);
   if(o.stamm)o.stamm.scale.y=Math.max(.01,1-s);if(q===1){o.pf.removeFromParent();o.pf.dispose();if(o.stamm){o.stamm.removeFromParent();o.schnitt.removeFromParent();o.schnitt.visible=false}o.pf=null}}});
 let neuLicht=false;PLATZ.forEach((_,i)=>{if(st.efeu[i]==='weg'&&klar[i]<1){klar[i]=Math.min(1,klar[i]+dt/1.6);neuLicht=true}});
 for(const f of st.haus.sauber)if(blank[f]<1){blank[f]=Math.min(1,blank[f]+dt/(ruhig?.01:.9));neuLicht=true}
 if(tuerAuf&&!inTuer(fig.position)&&!inTuer(helferNetz.position)){tuerAuf=false;zeigTuer()}
 {const z=tuerNetz.userData.ziel,q=tuerNetz.rotation;if(Math.abs(z-q.y)>.001)q.y+=(z-q.y)*(ruhig?1:Math.min(1,dt*(z>q.y?5:2.6)))}if(tuerGlanz.visible)tuerGlanz.material.opacity=ruhig?.6:.35+.35*Math.sin(t*.004);
 const nz=st.nacht?1:0;if(nacht!==nz){nacht+=Math.sign(nz-nacht)*Math.min(Math.abs(nz-nacht),dt/(ruhig?.01:1.2));neuLicht=true}if(neuLicht)licht();
 [...winde,...giersch].forEach(o=>{o.s+=(o.ziel-o.s)*Math.min(1,dt*5);const s=Math.max(.001,o.s);o.g.visible=s>.02&&(nah===null||nahk<.25);o.g.scale.set(1,s,1)});
 festNetz.kette.visible=offen&&!vorn&&!!st.garten.besitz.kette;if(katzeFroh>0){katzeFroh=Math.max(0,katzeFroh-dt*1.4);const q=ruhig?0:Math.abs(Math.sin(katzeFroh*9))*katzeFroh*.12;katzeNetz.scale.set(.78,.78*(1+q),.78)}
 /* Im Baumodus und hinter Fenstern wartet sie. Ohne Bewegung (Systemeinstellung) bleibt sie an ihrem Platz */
 katze.bewege(dt,!ruhig&&!bauAn&&!istOffenOben(),st.nacht,fig.position);katzeZiel.position.set(katzeNetz.position.x,katzeNetz.position.y+.45,katzeNetz.position.z);katzeZiel.updateMatrixWorld();
 if(paketPfeil.visible){const q=ruhig?0:Math.sin(t*.005);paketPfeil.position.y=1.8+Math.abs(q)*.35;paketPfeil.rotation.y=ruhig?.4:t*.0015;paketGlanz.material.opacity=ruhig?.6:.55+.25*q;paketNetz.scale.setScalar(.72*(1+(ruhig?0:.04*q)))}
 gabel.visible=!st.gabel;const frei9=st.giersch[Garten.MESSERFELD]===-1&&!st.messer;messerNetz.visible=frei9;glanz.visible=!st.gabel||frei9;st.gabel?glanz.position.set(messerNetz.position.x,.5,messerNetz.position.z):glanz.position.set(6.3,.55,3.4);glanz.material.opacity=ruhig?.6:.25+.6*Math.max(0,Math.sin(t*.0032))**3;
 if(flug.length||flugNetz.userData.an){for(let i=0;i<70;i++){const o=flug[i];if(o){o.t+=dt;o.v.y-=dt*3;o.v.multiplyScalar(1-dt*1.3);o.p.addScaledVector(o.v,dt);o.a+=dt*4;if(o.p.y<.1){o.p.y=.1;o.v.set(0,0,0);o.a-=dt*4}flugNetz.setMatrixAt(i,M.compose(o.p,dreh(o.a,o.a*.7,0),V(1,1,1).multiplyScalar(o.s*weich((2.6-o.t)*2)+.0001)));flugNetz.setColorAt(i,c1.set(o.c))}else flugNetz.setMatrixAt(i,M.makeScale(0,0,0))}
  for(let i=flug.length;i--;)if(flug[i].t>2.6)flug.splice(i,1);flugNetz.userData.an=flug.length>0;flugNetz.instanceMatrix.needsUpdate=true;flugNetz.instanceColor.needsUpdate=true}
 if(nacht>.05)fliegen.forEach((f,i)=>{const b=f.userData.b,q=ruhig?0:t;f.position.set(b[0]+Math.sin(q/1700+i)*.5,b[1]+Math.sin(q/1100+i*2)*.3,b[2]+Math.cos(q/1900+i)*.5);f.material.opacity=nacht*(.45+.55*Math.sin(q/500+i*1.7)**2)});
 if(ring.userData.t>0){ring.userData.t-=dt*1.8;const q=Math.max(0,ring.userData.t);ring.material.opacity=q*.9;ring.scale.setScalar(1.7-q*.7)}ring.visible=ring.userData.t>0;
 obst.bewege(t,dt,nacht,ruhig);if(sitzt)sitze(dt);obst.schafe().forEach((o,i)=>{schafZiel[i].position.set(o.x,.2,o.z);schafZiel[i].updateMatrixWorld()});
 vorhof.bewege(t,dt,nacht,ruhig);fest.bewege(t,offen&&!vorn,ruhig);besuch.gruppe.visible=!bauAn;besuch.bewege(t,dt,nacht,ruhig,nahk>.25?nah??-1:null);
 if(ware.offen())ware.arbeite();
 dorfbild.bewege(t,dt,nacht,ruhig);dorfWeg();
 ren.render(scene,cam)}
pruefeGlas();licht();maleBeete();anzeige();zeigTuer(true);$('knoepfe').hidden=$('links').hidden=false;
sag(altesHaus&&st.efeu.includes('weg')?'Neu zu tun: Das Glas ist noch schmutzig, und die Streben rosten. Tippe auf eine Wand.':st.tag>1||st.kompost?'Willkommen zurück im Gewächshaus.':'Alles zugewachsen. Unter dem Efeu am Boden glänzt etwas. Tippe darauf.');
window.spiel={dorf:()=>[dorf,dorfk],st:()=>st,bau:()=>bau,nah:()=>nah,platz,saat,ziele,cam,ren,fig,teil,helfer:helferNetz,katze,katzeNetz,besuch,fahrt:()=>fahrt};
/* So sah das Geladene nach dem Auffüllen neuer Felder aus. Daran erkennt das Menü, dass noch nichts passiert ist. */
gefuellt=structuredClone(st);losfahren();
ren.setAnimationLoop(bild);
aufbruch(localStorage_());jahr();
