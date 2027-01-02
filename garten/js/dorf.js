/* Spenden ans Dorf, ohne Grafik. Sechs Vorhaben mit je drei Stufen. Ist eine Stufe bezahlt, baut das Dorf sie über Nacht.
   g.dorf = {offen, geld, gebaut, neu, fest, wind}. offen: Das Anschlagbrett steht. geld: gespendete Münzen je Vorhaben.
   gebaut: fertige Stufen je Vorhaben. neu: Vorhaben, an denen zuletzt gebaut wurde und die noch niemand angesehen hat. fest: Alles ist fertig.
   wind: Das Windrad ist angekündigt. In Gärten, die das Dorf schon vorher kannten, fehlt das Feld, dann kommt die Nachricht einmal am Morgen.
   Kennungen und die Reihenfolge der Stufen nie ändern, sie stehen in den Spielständen. */
import {RAR,raritaeten} from './sorten.js';
import {buchen} from './zucht.js';
/* So viel Strom gibt der Stromspeicher des Dorfs jeden Tag an den Garten ab, in Münzen */
export const DORFSTROM=30;
/* Eine Stufe ist [Münzen, Name, was danach zu sehen ist]. plus: was ein Vorhaben dem Garten bringt */
export const PROJEKTE=[
 {id:'wiese',name:'Bienenwiese',text:'Hinter deinem Zaun liegt ein Streifen trockenes Gras.',stufen:[
  [800,'Erste Aussaat','Mohn und Kornblumen blühen hinter dem Zaun.'],[1400,'Insektenhotel','Die Wiese ist dichter, und das Insektenhotel ist bezogen.'],[2300,'Ganze Wiese','Der ganze Streifen blüht, Bienen und Falter sind unterwegs.']]},
 {id:'haeuser',name:'Bunte Häuser',text:'An den Häusern blättert seit Jahren der Putz.',stufen:[
  [1800,'Zwei Häuser','Zwei Häuser haben frische Farbe und neue Dächer.'],[2700,'Zwei weitere','Vier Häuser sind jetzt bunt.'],[4500,'Die ganze Straße','Jedes Haus ist gestrichen, vor den Fenstern blühen Kästen.']]},
 {id:'garten',name:'Schulgarten',text:'Neben der Schule liegt ein Stück Erde, auf dem nur Unkraut wächst.',stufen:[
  [1500,'Beete und Zaun','Die Kinder ziehen Salat, Möhren und Tomaten.'],[2300,'Geräteschuppen','Schuppen, Regentonne und eine Vogelscheuche sind da.'],[3700,'Kleines Gewächshaus','Die Schule hat ein Gewächshaus wie deines, nur kleiner.']]},
 {id:'platz',name:'Dorfplatz',text:'Der Dorfplatz besteht aus Matsch und Pfützen.',stufen:[
  [2300,'Pflaster und Linde','Der Platz ist gepflastert, in der Mitte steht eine Linde.'],[3700,'Bänke und Laternen','Auf den Bänken sitzt man bis in den Abend.'],[6000,'Wochenmarkt','Drei Marktstände verkaufen auch dein Gemüse.']]},
 {id:'muehle',name:'Alte Mühle',text:'Die Mühle hat ihre Flügel vor langer Zeit verloren.',stufen:[
  [4000,'Turm und Haube','Der Turm ist weiß verputzt und hat wieder ein dichtes Dach.'],[5500,'Neue Flügel','Die Mühle hat ihre vier Flügel zurück.'],[7500,'Mahlwerk und Kornfeld','Die Flügel drehen sich, und daneben steht Korn.']]},
 {id:'wind',name:'Windrad',text:'Der Strom im Dorf kommt aus einem knatternden Dieselaggregat.',plus:`Der Stromspeicher versorgt auch deinen Garten, mit Strom für ${DORFSTROM} Münzen am Tag.`,stufen:[
  [3000,'Turm','Der Turm steht, der Rotor fehlt noch.'],[5000,'Rotor','Das Windrad läuft. Abends brennt jetzt in jedem Haus Licht.'],[4000,'Stromspeicher',`Was das Dorf nicht braucht, liegt im Speicher. Dein Garten bekommt davon jeden Tag Strom für ${DORFSTROM} Münzen.`]]}];
export const PROJEKT=Object.fromEntries(PROJEKTE.map(p=>[p.id,p]));
export const STUFEN=PROJEKTE.reduce((n,p)=>n+p.stufen.length,0),GESAMT=PROJEKTE.reduce((n,p)=>n+p.stufen.reduce((m,s)=>m+s[0],0),0);
/* Beträge auf den Knöpfen. Dazu kommt immer einer für alles, was an der Stufe noch fehlt */
export const BETRAEGE=[100,500,1000],DANKSAMEN=2;
export const neuesDorf=()=>({offen:false,geld:{},gebaut:{},neu:[],fest:false,wind:true});
const dorf=g=>g.dorf??=neuesDorf();
/* Wie weit ist ein Vorhaben? bezahlt und gebaut: Stufen. topf: Münzen für die laufende Stufe, preis: was sie kostet, rest: was noch fehlt (0, wenn alles bezahlt ist) */
export function stand(g,id){const d=dorf(g),l=PROJEKT[id].stufen;let topf=d.geld[id]||0,n=0;while(n<l.length&&topf>=l[n][0])topf-=l[n++][0];
 const preis=l[n]?.[0]??0;return{bezahlt:n,gebaut:d.gebaut[id]||0,topf,preis,rest:preis&&preis-topf}}
export const stufen=g=>Object.fromEntries(PROJEKTE.map(p=>[p.id,dorf(g).gebaut[p.id]||0]));
export const gebautZahl=g=>Object.values(stufen(g)).reduce((a,b)=>a+b,0);
export const gespendet=g=>Object.values(dorf(g).geld).reduce((a,b)=>a+b,0);
export const dorfstrom=g=>stufen(g).wind>2?DORFSTROM:0;
export const offen=g=>dorf(g).offen;
export const neues=g=>dorf(g).neu;
export const gesehen=(g,id)=>{const d=dorf(g);d.neu=d.neu.filter(q=>q!==id)};
/* Gespendet wird immer nur für die laufende Stufe, nie mehr, als ihr fehlt. Ergebnis: true, wenn die Münzen angekommen sind */
export function spenden(g,id,n){const d=dorf(g);if(!d.offen||!(n>0)||!Number.isInteger(n)||n>g.geld||n>stand(g,id).rest)return false;g.geld-=n;d.geld[id]=(d.geld[id]||0)+n;return true}
/* Zum Dank gibt es eine Rarität, am liebsten eine, die im Samenbuch noch fehlt */
function dank(g,zufall){const l=Object.keys(RAR).flatMap(raritaeten),f=l.filter(k=>!g.buch[k]),q=f.length?f:l,k=q[zufall()*q.length|0];g.samen[k]=(g.samen[k]||0)+DANKSAMEN;buchen(g);return k}
/* Über Nacht. reich: Der Spieler hatte schon einmal richtig viel Geld, dann stellt das Dorf sein Anschlagbrett auf.
   Ergebnis: {neu: Das Brett ist neu, gebaut: [[Vorhaben, Stufe]], samen: Dank für fertige Vorhaben, fest: Heute ist alles fertig geworden, wind: Das Windrad wird angekündigt} */
export function dorfNacht(g,reich,zufall=Math.random){const d=dorf(g),r={neu:false,gebaut:[],samen:[],fest:false,wind:false};
 if(!d.offen&&reich)d.offen=r.neu=d.wind=true;
 if(d.offen&&!d.wind){d.wind=r.wind=true;d.neu.push('wind')}
 /* Je Vorhaben eine Stufe pro Nacht */
 for(const p of PROJEKTE){const s=stand(g,p.id);if(s.gebaut>=s.bezahlt)continue;d.gebaut[p.id]=s.gebaut+1;r.gebaut.push([p.id,s.gebaut]);if(!d.neu.includes(p.id))d.neu.push(p.id);if(s.gebaut+1===p.stufen.length)r.samen.push(dank(g,zufall))}
 if(!d.fest&&gebautZahl(g)===STUFEN)d.fest=r.fest=true;return r}
/* Was am Morgen dazu zu sagen ist, oder '' */
export function dorfText(r){if(r.neu)return'Am Weg vor der Terrasse steht ein neues Anschlagbrett. Das Dorf hinter dem Zaun sucht Spenden, im Menü kommst du auch hin.';
 const wind=r.wind?'Das Dorf hat ein neues Vorhaben, ein Windrad mit Stromspeicher. Im Menü unter „Dorf und Spenden“ siehst du es dir an.':'';if(!r.gebaut.length)return wind;const wo=r.gebaut.map(([id])=>PROJEKT[id].name).join(', ').replace(/, (?=[^,]*$)/,' und ');
 return`Im Dorf wurde gebaut: ${wo}. Im Menü unter „Dorf und Spenden“ siehst du es dir an.${r.samen.length?' Zum Dank liegen seltene Samen in deinem Beutel.':''}${r.fest?' Jetzt ist alles fertig, und das Dorf feiert.':''}${r.wind?' Außerdem plant es ein Windrad mit Stromspeicher.':''}`}
