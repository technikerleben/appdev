/* Kreuzen und Samenbuch, ohne Grafik. Arbeitet auf dem Garten g aus regeln.js:
   g.buch   entdeckte Sorten {Kennung: {n: eigener Name, e: [Elternsorte, Elternsorte]}}, beides nur, wenn vorhanden
   g.kreuz  Kreuzungen dieses Tages [[Sorte, Sorte]], am Morgen wird daraus je ein Samen
   g.leer   Kreuzungen in Folge ohne neue Sorte */
import {ARTEN,alleSorten,HANDEL,kennung,istRar,raritaeten} from './sorten.js';
export const JE_TAG=3,MIT_PINSELN=5,GEDULD=3,LOHN=20,LAUNE=.2,NAMENLAENGE=22;
/* So viele Kreuzungen gehen am Tag. Mehr davon gibt es nur mit den feinen Pinseln aus dem Einkauf. */
export const jeTag=g=>g.besitz.feinpinsel?MIT_PINSELN:JE_TAG;
/* Welche zwei Farben eine dritte ergeben. Alle anderen Paare geben nur die Farbe eines Elternteils weiter. */
export const MISCH={
 to:'rot+gelb=orange,rot+weiß=rosa,rot+grün=schwarzrot,rosa+grün=schwarzrot,orange+weiß=gelb,schwarzrot+weiß=rosa',
 pa:'rot+gelb=orange,orange+grün=gelb',
 ra:'violett+weiß=rot',
 sa:'hellgrün+rotbraun=gesprenkelt,dunkelgrün+rotbraun=gesprenkelt',
 ba:'violett+hellgrün=grün',
 sl:'violett+weiß=rosa',
 la:'blauviolett+weiß=hellblau,rosa+hellblau=blauviolett',
 ri:'gelb+orange=aprikose,gelb+kupfer=orange',
 da:'weiß+rot=rosa,gelb+rot=orange,weiß+violett=rosa,rot+violett=weinrot,weiß+weinrot=rosa,gelb+weinrot=orange,weiß+orange=gelb',
 ko:'weiß+weinrot=rosa',
 so:'gelb+rostrot=orange,zitronengelb+orange=gelb,zitronengelb+rostrot=orange',
 mo:'rot+weiß=rosa,weiß+violett=rosa',
 er:'rot+weiß=rosa',
 ch:'rot+gelb=orange',
 mh:'orange+weiß=gelb',
 pe:'dunkelgrün+hellgrün=grün',
 hb:'rot+gelb=aprikose,purpur+gelb=rot',
 jb:'rot+weiß=rosa,schwarz+weiß=rot',
 ka:'rot+gelb=orange,gelb+rosa=orange',
 hd:'hellblau+rosa=blau',
 sg:'grün+rot=gelb',
 bb:'schwarz+weiß=dunkelrot',
 rk:'rot+weiß=rosa,rot+gelb=orange,rosa+orange=lachs',
 au:'schwarzviolett+weiß=violett,violett+weiß=rosa',
 gu:'grün+weiß=hellgrün,grün+gelb=hellgrün',
 zi:'gelb+grün=hellgelb',
 or:'blutrot+goldgelb=orange',
 kk:'gelb+rot=orange',
 oc:'weiß+violett=rosa,rosa+gelb=lachs'};
/* Nummer der Mischfarbe oder -1 */
export function mischfarbe(art,a,b){const f=ARTEN[art].farben.map(q=>q[0]);
 for(const z of MISCH[art]?.split(',')??[]){const[p,q,r]=z.split(/[+=]/).map(n=>f.indexOf(n));if(p===a&&q===b||p===b&&q===a)return r}return-1}
const werte=k=>[...k.slice(2)].map(Number);
/* Der Nachwuchs: jedes Merkmal von einem Elternteil, Farben mischen sich manchmal, klein und groß ergibt manchmal mittel.
   Selten (LAUNE) macht ein Merkmal, was es will. */
export function kind(a,b,zufall=Math.random){const art=a.slice(0,2),A=ARTEN[art],p=werte(a),q=werte(b),wahl=i=>zufall()<.5?p[i]:q[i],m=mischfarbe(art,p[0],q[0]);
 let f=m>=0&&zufall()<.4?m:wahl(0),g=Math.abs(p[1]-q[1])===2&&zufall()<.4?1:wahl(1),s=wahl(2);
 if(zufall()<LAUNE){const w=zufall()*3|0;if(w===0)f=zufall()*A.farben.length|0;else if(w===1)g=Math.max(0,Math.min(2,g+(zufall()<.5?-1:1)));else s=zufall()*A.formen.length|0}
 return kennung(art,f,g,s)}
const fern=(a,b)=>{const p=werte(a),q=werte(b);return(p[0]!==q[0])+Math.abs(p[1]-q[1])+(p[2]!==q[2])};
/* Darf man diese beiden kreuzen? Leer heißt ja, sonst steht hier der Grund. */
export function hinderung(g,a,b){if(g.kreuz.length>=jeTag(g))return`Für heute ist Schluss: Mehr als ${jeTag(g)} Kreuzungen gehen nicht am Tag.`;
 if(a&&b&&a.slice(0,2)!==b.slice(0,2))return`Das passt nicht zusammen. Zu ${ARTEN[a.slice(0,2)].name} gehört wieder ${ARTEN[a.slice(0,2)].name}.`;
 if(a&&a===b)return'Das ist dieselbe Sorte. Nimm eine andere Sorte dieser Art.';return''}
/* In welchen Beeten steht eine reife Pflanze, die zu Sorte k passt: gleiche Art, andere Sorte? */
const reife=l=>l.filter(p=>p&&p.tage>=ARTEN[p.k.slice(0,2)].tage).map(p=>p.k);
export const partner=(g,k)=>g.beete.flatMap((l,b)=>reife(l).some(q=>q!==k&&q.slice(0,2)===k.slice(0,2))?[b]:[]);
/* Arten, von denen gerade zwei verschiedene Sorten reif sind */
export const paare=g=>[...new Set(g.beete.flatMap(reife).filter(k=>partner(g,k).length).map(k=>k.slice(0,2)))];
export function kreuzen(g,a,b){if(hinderung(g,a,b))return false;g.kreuz.push([a,b]);return true}
/* Am Morgen. Nach GEDULD vergeblichen Kreuzungen kommt sicher eine neue Sorte, und zwar eine, die den Eltern ähnelt. */
export function reifen(g,zufall=Math.random){const l=g.kreuz;g.kreuz=[];return l.map(([a,b])=>{
 let k=kind(a,b,zufall);/* Raritäten entstehen nur, wenn schon ein Elternteil eine ist */const offen=[...alleSorten(a.slice(0,2)),...(istRar(a)||istRar(b)?raritaeten(a.slice(0,2)):[])].filter(s=>!g.buch[s]);
 if(g.buch[k]&&offen.length){if(g.leer>=GEDULD){const w=s=>fern(s,a)+fern(s,b),d=Math.min(...offen.map(w)),n=offen.filter(s=>w(s)===d);k=n[zufall()*n.length|0]}else g.leer++}
 const neu=!g.buch[k];if(neu){g.leer=0;g.buch[k]={e:[a,b]};g.geld+=LOHN}
 /* Aus dem Tütchen bekannt, jetzt selbst gekreuzt: Auch das steht im Buch, seltene Falter achten darauf */else if(!g.buch[k].e&&benennbar(k))g.buch[k].e=[a,b];
 g.samen[k]=(g.samen[k]||0)+1;return{k,neu}})}
/* Alles, was man besitzt, steht im Buch. Das holt auch alte Spielstände nach. */
export function buchen(g){for(const k of[...Object.keys(g.samen),...Object.keys(g.ernte),...Object.keys(g.kiste),...g.beete.flat().filter(p=>p).map(p=>p.k)])g.buch[k]??={}}
/* Eigene Namen gibt es für alles, was der Einkauf nicht führt */
export const benennbar=k=>!HANDEL.includes(k);
export function benenne(g,k,name){const n=name.replace(/[<>&"]/g,'').replace(/\s+/g,' ').trim().slice(0,NAMENLAENGE).trim(),q=g.buch[k];if(!q||!benennbar(k))return;if(n)q.n=n;else delete q.n}
