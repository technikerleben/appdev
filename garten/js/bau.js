/* Regeln für den Baumodus, ohne Grafik: Wo darf ein Beet stehen, und bleibt der Weg dorthin frei?
   Ein Ort ist die Mitte des Beets [x,z], bei gedrehten Beeten [x,z,1]. g.orte läuft parallel zu g.beete. */
/* OT: So weit reicht das Laufraster hinter die Rückwand, dort steht die Orangerie */
/* ZV: So weit reicht es vor der Doppeltür, dort liegt der Vorgarten */
/* OW: So weit reicht es links vom Haus, dort liegt die Streuobstwiese (wiese.js) */
export const HAUS={LX:14,LZ:8,PX:5,PB:5,PZ:11,OT:6.5,ZV:18.5,OW:16},R=.25,NX=(HAUS.LX+HAUS.OW)/R,NZ=(HAUS.ZV+HAUS.OT)/R;
const {LX,LZ,PX,PB,PZ,OT,ZV,OW}=HAUS,PM=PX+PB/2;
/* Orangerie hinter der alten Tür: Grundriss und ihre vier festen Beete. Alles mit z < 0 liegt im Warmen. */
export const ORANGERIE={X1:1,X2:9.8,Z1:-6.2,M:5.4},TROPENORTE=[[2.8,-1.95],[8,-1.95],[2.8,-4.35],[8,-4.35]];
export const imWarmen=([,z])=>z<0,imHaus=orte=>orte.filter(o=>!imWarmen(o));
/* Palmen in Kübeln [x,z,Höhe]: sechs an der Rückwand, je eine an den Seiten zwischen den Beeten */
export const PALMEN=[[1.62,-5.58,1.75],[2.68,-5.6,1.3],[3.72,-5.58,1.6],[7.08,-5.58,1.5],[8.12,-5.6,1.25],[9.18,-5.58,1.65],[1.6,-3.15,.5],[9.2,-3.15,.3]];
/* Heizung samt Palmenreihe und die Kübel an den Seiten [x1,x2,z1,z2], mit Abstand für die Füße */
const WARMDINGE=[[1,9.8,-6.2,-5.1],[1,2.25,-3.7,-2.6],[8.55,9.8,-3.7,-2.6]];
const warmFrei=(x,z)=>{const{X1,X2,Z1}=ORANGERIE;return x>5&&x<5.85&&z>-.5&&z<.5||x>X1+.4&&x<X2-.4&&z>Z1+.4&&z<-.4&&!WARMDINGE.some(([a,b,c,d])=>x>a&&x<b&&z>c&&z<d)};
/* Vorgarten: eine Terrasse vor der Doppeltür. Links wird gekocht und gegessen, rechts liegt die ruhige Ecke mit Bank und Teich, dahinter stehen die Bienen.
   Platz der Dinge als [x, z, Drehung] und der Boden, den sie versperren [x1,x2,z1,z2], schon mit Abstand für die Füße. Die Mitte bleibt frei. Ein Test prüft, dass man alles erreicht.
   Die Kamera schaut meist von vorn rechts, deshalb zeigen die Dinge nach vorn oder nach rechts. */
export const TERRASSE=[.7,13.8,11.25,17.95];
/* Gemauerte Blumenkästen [x1,x2,z1,z2]: hinter der Bank und vorn links und rechts vom Zugang */
export const KAESTEN=[[10.55,12.5,11.2,11.65],[1,5.75,17.3,17.75],[9.25,13.5,17.3,17.75]];
export const VORGARTEN={
 grill:{ort:[1.75,13.25,1.571],zu:[[.9,2.65,12.1,14.3]]},pizzaofen:{ort:[1.85,15.75,1.571],zu:[[.75,3,14.55,16.95]]},theke:{ort:[1.65,14.45,1.571],zu:[[.9,2.45,14,14.95]]},
 tisch:{ort:[4.6,14.75,.4],zu:[[3.55,5.65,14.15,15.35],[4,5.2,13.7,15.8]]},
 bank:{ort:[11.5,12.3,0],zu:[[10.45,12.55,11.75,12.9]]},teich:{ort:[11.85,15.25,.06],zu:[[10,13.7,14.3,16.2],[10.6,13.1,13.95,16.55]]},vogelbad:{ort:[9.3,14.95,-.5],zu:[[8.7,9.9,14.35,15.55]]},
 futterhaus:{ort:[10.85,11.42,.3],zu:[[10.4,11.3,11,11.85]]},nistkasten:{ort:[12.25,11.42,.35],zu:[[11.9,12.75,11,11.85]]},fahne:{ort:[1.25,11.65,0],zu:[[.85,1.65,11.25,12.1]]},
 brunnen:{ort:[3.95,12.65,.39],zu:[[3.2,4.7,12.15,13.15],[3.45,4.45,11.9,13.4]]},
 /* steht nur in der Geburtstagswoche da */
 torte:{ort:[9.4,16.4],zu:[[8.95,9.85,15.95,16.85]]},
 laterne:{zu:[[5.85,6.45,11.45,12.05],[8.55,9.15,11.45,12.05],[5.75,6.35,17,17.6],[8.65,9.25,17,17.6]]},sortierer:{ort:[2.6,9.95,.25],zu:[[1.75,3.45,9.25,10.6]]},
 bienen:{orte:[[10.95,9.6,.15],[11.95,9.6,.1],[12.95,9.6,.05]],zu:[[10.4,13.5,9.1,10.2]]}};
/* Der Raritätenhändler steht nur an manchen Tagen da, geradeaus vor der Tür. Links kommt man an ihm vorbei */
VORGARTEN.haendler={ort:[7.35,15.2,.45],zu:[[6.3,8.45,14.35,16.05]]};
/* Buchskugeln, die offenen Türflügel und die Blumenkästen stehen immer da */
const VORNE=[[4.8,6,11.5,12.7],[9,10.2,11.5,12.7],[5.9,6.95,10.8,11.95],[8.05,9.1,10.8,11.95],...KAESTEN.map(([a,b,c,d])=>[a-.22,b+.22,c-.22,d+.22])];
/* Was im Vorgarten im Weg steht. da(k): Gibt es dieses Ding schon? */
export const vorgarten=da=>[...VORNE,...Object.entries(VORGARTEN).flatMap(([k,v])=>da(k)?v.zu:[])];
export const draussen=(x,z)=>x<-.2||z>PZ+.2||z>LZ+.6&&(x<PX||x>PX+PB);
/* Höhe des Bodens: drinnen liegen Platten, vor der Tür geht es über eine Stufe hinunter */
export const boden=(x,z)=>!draussen(x,z)?.04:Math.abs(x-PM)<.9&&z<PZ+.6?-.11:-.27;
const vorFrei=(x,z)=>x>=.45&&x<=LX-.35&&(z>=PZ+.35&&z<=ZV-.35||z>=9.2&&z<PZ+.35&&(x<PX-.4||x>PX+PB+.4)||Math.abs(x-PM)<.5&&z>PZ-.5&&z<PZ+.5);
/* Anfangsplätze. 0 bis 3 tragen Ackerwinde, deshalb die Reihenfolge nie ändern. */
export const ORTE=[[3.1,2.55],[3.1,4.35],[10.9,2.55],[10.9,6.15],[3.1,6.15],[10.9,4.35]];
export const BEETPREIS=50,HOECHSTENS=12;
export const drin=(x,z)=>x>0&&x<LX&&z>0&&z<LZ||x>PX&&x<PX+PB&&z>0&&z<PZ;
/* Raster von 30 cm, in dem alle Anfangsplätze liegen. Nachbarbeete rasten dadurch bündig ein. */
export const raster=(x,z)=>[.1+.3*Math.round((x-.1)/.3),.15+.3*Math.round((z-.15)/.3)].map(v=>Math.round(v*100)/100);
/* Liegt der Punkt in einem Rechteck um das Beet? l und k: halbe Länge und halbe Breite, gedrehte Beete liegen längs in z */
export const auf=([bx,bz,q],x,z,l,k)=>Math.abs(x-bx)<(q?k:l)&&Math.abs(z-bz)<(q?l:k);
/* Abstand des Punkts von diesem Rechteck */
export const rand=([bx,bz,q],x,z,l,k)=>Math.hypot(Math.max(0,Math.abs(x-bx)-(q?k:l)),Math.max(0,Math.abs(z-bz)-(q?l:k)));
/* Von der Beetmitte aus dx längs und dz quer zum Beet. Passt zur Drehung des Netzes um 90°. */
export const lokal=([bx,bz,q],dx,dz)=>q?[bx+dz,bz-dx]:[bx+dx,bz+dz];
/* Halbe Ausdehnung in x und z */
const halb=q=>q?[.65,1.4]:[1.4,.65];
/* Feste Dinge [x1,x2,z1,z2]: Pflanztisch, Regentonne, Töpfe, Kiste, Paket, alte Tür, Eingang */
const DINGE=[[12.9,13.8,1.8,5.55],[12.6,13.6,6.5,7.5],[5.3,6,8.4,9.65],[9.1,9.75,8.45,9.15],[8.8,9.8,9.85,10.65],[5.5,6.4,9.95,10.6],[4.8,6,0,.9],[6.7,8.4,10.2,11]];
/* Dieselben Dinge mit Abstand für die Füße der Figur */
const LAUFDINGE=[[12.75,14,1.7,5.65],[12.4,14,6.3,7.7],[5,6,8.3,9.8],[9,10,8.4,9.2],[8.75,9.85,9.8,10.7],[5.4,6.5,9.85,10.7]];
export const feld=(x,z)=>Math.min(NZ-1,Math.max(0,(z+OT)/R|0))*NX+Math.min(NX-1,Math.max(0,(x+OW)/R|0));
export const ort=i=>[(i%NX+.5)*R-OW,((i/NX|0)+.5)*R-OT];
/* Laufraster: 1 = versperrt. Was man vom Eingang aus nicht erreicht, zählt auch als versperrt. */
const begehbar=(orte,i,vor,wiese)=>{const[x,z]=ort(i),a=.45;if(x<a)return!!wiese?.(x,z);if(vor&&z>PZ-.5&&vorFrei(x,z)||vor&&draussen(x,z))return vorFrei(x,z)&&!vor.some(([a1,b1,c1,d1])=>x>a1&&x<b1&&z>c1&&z<d1);return(drin(x,z)&&x>=a&&z>=a&&x<=LX-.35&&!(z>LZ-.35&&(x<PX+.4||x>PX+PB-.4))&&z<=PZ-.35||z<.5&&warmFrei(x,z)&&orte.some(imWarmen))&&!orte.some(o=>auf(o,x,z,1.55,.8))&&!LAUFDINGE.some(([a1,b1,c1,d1])=>x>a1&&x<b1&&z>c1&&z<d1)};
/* vor: Hindernisse im Vorgarten, siehe vorgarten(). Ohne Angabe endet der Weg an der Doppeltür, so rechnet der Baumodus. wiese: Gelände der Streuobstwiese, siehe gelaende() in wiese.js */
export function gitter(orte,vor,wiese){const d=new Uint8Array(NX*NZ).fill(1),frei=i=>begehbar(orte,i,vor,wiese);
 const s=feld(7.5,10.4),l=[s];if(!frei(s))return d;d[s]=0;
 while(l.length){const c=l.pop(),x=c%NX,y=c/NX|0;for(const[X,Y]of[[x-1,y],[x+1,y],[x,y-1],[x,y+1]]){const n=Y*NX+X;if(X>=0&&Y>=0&&X<NX&&Y<NZ&&d[n]&&frei(n)){d[n]=0;l.push(n)}}}return d}
/* Abgeschnittene Fläche in Feldern: frei, aber vom Eingang aus nicht zu erreichen */
const TOT=12,abgeschnitten=(orte,d)=>{let n=0;for(let i=0;i<d.length;i++)if(d[i]&&begehbar(orte,i))n++;return n};
/* Freie Felder rund um ein Beet, auf denen die Figur stehen kann */
export function davor(d,o){const l=[];for(let i=0;i<d.length;i++)if(!d[i]){const[x,z]=ort(i);if(auf(o,x,z,1.95,1.2))l.push([x,z])}return l}
const trifft=(x,z,[a,b,c,d],[hx,hz])=>x+hx>a&&x-hx<b&&z+hz>c&&z-hz<d;
const platzAn=(x,z,quer)=>quer?[x,z,1]:[x,z];
/* Darf Beet b (oder ein neues, b = -1) hier stehen? Ergebnis: '' oder der Grund. wild: Flächen mit Wildwuchs. quer: um 90° gedreht, ohne Angabe wie bisher */
export function hindernis(orte,b,x,z,wild=[],quer=orte[b]?.[2]){const w=.34,h=halb(quer),[hx,hz]=h;
 if(!(x-hx>w&&x+hx<LX-w&&z-hz>w&&z+hz<LZ-w)&&!(x-hx>PX+w&&x+hx<PX+PB-w&&z-hz>w&&z+hz<PZ-w))return'Da ist die Wand im Weg.';
 if(orte.some(([ox,oz,oq],i)=>i!==b&&Math.abs(ox-x)<halb(oq)[0]+hx-.01&&Math.abs(oz-z)<halb(oq)[1]+hz-.01))return'Da steht schon ein Beet.';
 if(DINGE.some(q=>trifft(x,z,q,h)))return'Da ist etwas im Weg.';
 if(wild.some(q=>trifft(x,z,q,h)))return'Da wuchert es noch. Räume den Fleck zuerst ganz frei.';
 const neu=orte.map(o=>o);neu[b<0?neu.length:b]=platzAn(x,z,quer);const d=gitter(neu);
 if(!neu.every(o=>davor(d,o).length)||[[8.5,9.6],[6.7,9.6],[5.41,1.1]].some(q=>d[feld(...q)])||abgeschnitten(neu,d)>TOT)return'So wäre der Laufweg versperrt.';
 return''}
/* Der freie Platz, der der Raummitte am nächsten liegt, oder null */
export function freierOrt(orte,wild=[]){const l=[];for(let x=.1;x<LX;x+=.3)for(let z=.15;z<PZ;z+=.3)l.push(raster(x,z));
 l.sort((a,b)=>Math.hypot(a[0]-7.6,a[1]-4.5)-Math.hypot(b[0]-7.6,b[1]-4.5));return l.find(([x,z])=>!hindernis(orte,-1,x,z,wild))??null}
export const leer=(g,b)=>g.beete[b].every(p=>!p);
/* Verschieben und Drehen kosten nichts, gehen aber nur unbepflanzt. Ergebnis: '' oder der Grund */
export function verschieben(g,b,x,z,wild,quer=g.orte[b][2]){if(imWarmen(g.orte[b]))return'Die Beete der Orangerie sind gemauert.';if(!leer(g,b))return'Hier wächst noch etwas. Verschieben und drehen geht erst, wenn das Beet leer ist.';
 const h=hindernis(g.orte,b,x,z,wild,quer);if(!h)g.orte[b].splice(0,3,...platzAn(x,z,quer));return h}
export function bauen(g,x,z,wild,quer){if(imHaus(g.orte).length>=HOECHSTENS)return`Mehr als ${HOECHSTENS} Beete passen nicht ins Gewächshaus.`;if(g.geld<BEETPREIS)return`Ein neues Beet kostet ${BEETPREIS} Münzen.`;
 const h=hindernis(g.orte,-1,x,z,wild,quer);if(!h){g.geld-=BEETPREIS;g.orte.push(platzAn(x,z,quer));g.beete.push(Array(g.beete[0].length).fill(null))}return h}
