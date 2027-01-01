/* Die Katze unterwegs: Tagsüber ruht sie eine Weile, schlendert dann durchs Haus oder über die Terrasse, setzt sich zwischendurch
   und sucht sich einen neuen Platz. Nachts bleibt sie liegen. Ihre Sprüche stehen in katze.js. */
import * as T from '../lib/grafik.js';
import {Satz,V,kugel} from './zeichnen.js';
const TEMPO=1.15,FELL=0xd98a42,KOPF=0xe09a52,WEISS=0xf7ead2,SCHWANZ=0xc87832;
/* Dieselbe Katze im Stehen, sie schaut nach +z. Beine und Schwanz hängen an eigenen Gelenken */
function gehende(){const g=new T.Group(),s=new Satz(),kopf=new T.Group(),h=new Satz(),beine=[];
 s.add(kugel(.25).scale(.88,.86,1.6),FELL,0,.42,-.06).add(kugel(.15).scale(1,1,.9),WEISS,0,.4,.24);s.bau(g);
 h.add(kugel(.24),KOPF,0,0,0).add(kugel(.1),WEISS,0,-.06,.17).add(new T.ConeGeometry(.09,.18,4),FELL,-.15,.22,-.02,0,0,.2).add(new T.ConeGeometry(.09,.18,4),FELL,.15,.22,-.02,0,0,-.2)
  .add(kugel(.032),0x2e3b2a,-.09,.04,.21).add(kugel(.032),0x2e3b2a,.09,.04,.21).add(kugel(.025),0xc9607a,0,-.03,.265);h.bau(kopf);kopf.position.set(0,.66,.4);g.add(kopf);
 for(const[x,z]of[[-.13,.2],[.13,.2],[-.13,-.32],[.13,-.32]]){const b=new T.Group(),q=new Satz();q.stab([0,0,0],[0,-.27,0],.062,FELL).add(kugel(.075),WEISS,0,-.265,.025);q.bau(b);b.position.set(x,.34,z);g.add(b);beine.push(b)}
 const schwanz=new T.Group(),q=new Satz(),p=[[0,0,0],[0,.13,-.14],[0,.3,-.2],[0,.46,-.16],[0,.56,-.06]];for(let i=1;i<p.length;i++)q.stab(p[i-1],p[i],.055,SCHWANZ).add(kugel(.055),SCHWANZ,...p[i]);q.bau(schwanz);schwanz.position.set(0,.48,-.42);g.add(schwanz);
 return{g,kopf,beine,schwanz}}
const drehe=(n,u,k)=>{const q=u-n.rotation.y;n.rotation.y+=Math.atan2(Math.sin(q),Math.cos(q))*k};
/* netz: Gruppe mit der sitzenden Katze. plaetze: [x, y, z, Drehung]. gelaende: raster(), frei(x,z), route(von,ziele,raster), ort(i), feld(x,z), boden(x,z).
   Ergebnis: hut (hier hängt der Partyhut), morgens(tag), bewege(dt, darf, schlaf, figur), halt(winkel), laeuft() */
export function streuner(netz,plaetze,gelaende,zufall=Math.random){
 const{raster,frei,route,ort,feld,boden}=gelaende,sitz=new T.Group(),lauf=gehende(),hut=new T.Group(),p=netz.position;sitz.add(...[...netz.children]);netz.add(sitz,lauf.g,hut);
 let platz=0,ziel=0,ruhe=0,pfad=[],stopps=0,sprung=null,gang=0,sperre=0,alt=null;
 const wartezeit=(a,b)=>a+zufall()*(b-a),haltung=geht=>{sitz.visible=!geht;lauf.g.visible=geht;hut.position.set(geht?-.02:0,geht?-.13:0,geht?.28:0)};
 /* Durch die Tür zur Orangerie geht sie nicht. Mit figur macht sie einen Bogen um die Figur */
 const karte=figur=>{const d=raster().slice();for(let i=0;i<d.length;i++)if(!d[i]){const[x,z]=ort(i);if(z<.5||figur&&Math.hypot(x-figur.x,z-figur.z)<.6)d[i]=1}return d};
 const suche=(x,z,figur)=>{const d=karte(figur),s=ort(frei(p.x,p.z,d)),r=route(V(s[0],0,s[1]),new Set([frei(x,z,d)]),d);return r&&[V(s[0],0,s[1]),...r.weg]};
 /* Auf die Fensterbank springt sie, am Boden geht sie einfach weiter */
 const erhoeht=i=>plaetze[i][1]>boden(plaetze[i][0],plaetze[i][2])+.2;
 function zumPlatz(figur){const[x,,z]=plaetze[ziel],w=suche(x,z,figur);if(!w)return false;pfad=w;stopps=0;return true}
 function bummel(figur){const d=karte(),l=[];for(let i=0;i<d.length;i++)if(!d[i]){const[x,z]=ort(i),e=Math.hypot(x-p.x,z-p.z);if(e>2&&e<7)l.push([x,z])}if(!l.length)return false;const w=suche(...l[zufall()*l.length|0],figur);if(!w)return false;pfad=w;return true}
 function los(figur){if(platz>=0){ziel=(platz+1+(zufall()*(plaetze.length-1)|0))%plaetze.length;stopps=1+(zufall()*2|0)}
  const geht=stopps>0&&bummel(figur)||zumPlatz(figur);/* Kein Weg, etwa weil die Figur in der Tür steht: gleich woandershin */if(!geht){if(platz<0){ziel=zufall()*plaetze.length|0;stopps=1}ruhe=wartezeit(2,4);return}
  if(platz>=0&&erhoeht(platz)){const q=pfad.shift();sprung={a:p.clone(),b:q.setY(boden(q.x,q.z)),t:0}}platz=-1;haltung(true)}
 const setz=()=>{haltung(false);gang=0};
 function angekommen(){if(stopps>0){stopps--;setz();ruhe=wartezeit(3,7);return}
  const[x,y,z]=plaetze[ziel];if(erhoeht(ziel)){sprung={a:p.clone(),b:V(x,y,z),t:0,an:true};return}
  if(Math.hypot(x-p.x,z-p.z)>.05){pfad=[V(x,y,z)];return}da()}
 function da(){platz=ziel;p.set(...plaetze[platz].slice(0,3));setz();ruhe=wartezeit(14,30)}
 function morgens(tag){platz=ziel=tag%plaetze.length;pfad=[];sprung=null;stopps=0;alt=raster();p.set(...plaetze[platz].slice(0,3));netz.rotation.y=plaetze[platz][3];setz();ruhe=wartezeit(8,18)}
 function bewege(dt,darf,schlaf,figur){if(!darf||!netz.visible)return;sperre-=dt;
  if(sprung){const s=sprung,q=s.t=Math.min(1,s.t+dt/.5);p.lerpVectors(s.a,s.b,q);p.y+=Math.sin(q*Math.PI)*.3;drehe(netz,Math.atan2(s.b.x-s.a.x,s.b.z-s.a.z),Math.min(1,dt*12));if(q===1){sprung=null;if(s.an)da()}return}
  /* Umgebaut: Steht jetzt etwas auf ihrem Weg, sucht sie neu */
  if(raster()!==alt){alt=raster();if(platz<0){const[x,z]=ort(frei(p.x,p.z,karte()));if(alt[feld(p.x,p.z)])p.set(x,boden(x,z),z);pfad=[];setz();ruhe=1}}
  if(!pfad.length){if(platz>=0&&!sitz.visible)setz();if(platz>=0)drehe(netz,plaetze[platz][3],Math.min(1,dt*5));if(schlaf&&platz>=0)return;if((ruhe-=dt)<=0){if(schlaf)stopps=0;los(figur)}return}
  if(ruhe>0){ruhe-=dt;if(ruhe<=0)haltung(true);return}
  const z=pfad[0],x=z.x-p.x,y=z.z-p.z,l=Math.hypot(x,y),s=dt*TEMPO;
  /* Steht die Figur im Weg, geht sie außen herum oder wartet kurz */
  const fx=figur.x-p.x,fz=figur.z-p.z;if(sperre<=0&&Math.hypot(fx,fz)<.65&&fx*x+fz*y>0){sperre=1.2;const e=pfad.at(-1),w=suche(e.x,e.z,figur);if(w){if(Math.hypot(w[0].x-p.x,w[0].z-p.z)<.35)w.shift();pfad=w.length?w:pfad;if(!w.length)ruhe=1}else{setz();ruhe=1.5}return}
  if(l<=s){p.x=z.x;p.z=z.z;pfad.shift();if(!pfad.length)angekommen()}else{p.x+=x/l*s;p.z+=y/l*s;drehe(netz,Math.atan2(x,y),Math.min(1,dt*9))}
  if(sprung)return;p.y+=(boden(p.x,p.z)-p.y)*Math.min(1,dt*14);
  gang+=dt*9;const w=Math.sin(gang)*.55;lauf.beine.forEach((b,i)=>b.rotation.x=i===0||i===3?w:-w);lauf.schwanz.rotation.z=Math.sin(gang*.4)*.25;lauf.kopf.position.y=.66+Math.abs(w)*.03}
 /* Angesprochen: Sie setzt sich, schaut her und bleibt eine Weile */
 function halt(winkel){if(sprung)return;if(platz<0){setz();drehe(netz,winkel,1)}ruhe=Math.max(ruhe,6)}
 haltung(false);return{hut,morgens,bewege,halt,laeuft:()=>lauf.g.visible}}
