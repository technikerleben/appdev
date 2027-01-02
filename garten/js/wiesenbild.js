/* Die Streuobstwiese als Bild: Brombeeren, Zaun, Bäume, Weg, Mauer, Laube, Sitzplätze und Schmuck. Regeln, Plätze und Laufwege stehen in wiese.js.
   Alles entsteht erst, wenn es gebraucht wird. Die Obstbäume sind eigene, sparsame Formen: Ein Baum aus tree.js hat rund 35.000 Dreiecke, einer von hier rund 5.000 bis 6.500. */
import * as T from '../lib/grafik.js';
import {HERZ,Satz,V,ZIPFEL,dreh,haufen,kiste,kugel,rng,rohr,toon,tusche,weich} from './zeichnen.js';
import {DING} from './bilder.js';
import * as W from './wiese.js';
const Y=-.3,H=0x9a6236,D=0x7d4c28,G=0x8a7a62,ST=0xc9b38c,ROT=0xb8413a,CREME=0xf3ead2;
const blattMat=toon(0xffffff,{side:T.DoubleSide}),fruchtMat=toon(0xffffff,{}),scheibe=new T.CircleGeometry(1,6);
const ZN=V(0,0,1),nach=(n,roll)=>new T.Quaternion().setFromUnitVectors(ZN,n).multiply(dreh(0,0,roll));

/* Alle Umrisse einer Gruppe zu einem Netz: halbiert die Zeichenaufrufe */
function sparsam(g){const l=g.children.filter(o=>o.material===tusche);if(l.length>1){const m=new T.Mesh(T.mergeGeometries(l.map(o=>o.geometry)),tusche);g.remove(...l);g.add(m)}return g}

/* ---------- Obstbäume ---------- */
/* stamm: Höhe bis zur Krone, k: Kugeln der Krone [x,y,z,r] über dem Stamm, l: Blattfarben, b: Blütenfarben, f: [Form, Größe, unreif, reif...] */
const apfel=()=>kugel(1,8),birne=()=>T.mergeGeometries([kugel(.95,8).toNonIndexed(),rohr(.28,.8,1.2,8).toNonIndexed().translate(0,.85,0)]),pflaume=()=>kugel(1,8).scale(.78,1.25,.78),paar=()=>T.mergeGeometries([kugel(.8,7).toNonIndexed().translate(-.75,0,0),kugel(.8,7).toNonIndexed().translate(.75,-.25,.2)]);
const RUND=[[0,.75,0,.95],[.75,.5,.25,.72],[-.72,.55,.2,.74],[.1,.5,.78,.7],[-.1,.55,-.75,.7]],HOCH=[[0,.6,0,.86],[.38,1.15,.2,.68],[-.36,1.25,-.1,.66],[.05,1.85,.05,.6],[.3,.5,.55,.55],[-.45,.5,.35,.55]],BREIT=[[0,1.05,0,1.1],[.95,.7,.3,.85],[-.9,.75,.25,.88],[.1,.7,.95,.85],[-.1,.8,-.9,.85],[.35,1.55,-.1,.75]];
const FORM={
 boskoop:{stamm:1.05,k:RUND,l:[0x5b8f34,0x6fa03d,0x4b7d2e],b:[0xffffff,0xf9d3dc],f:[apfel,.105,0x9dbb4a,0xb4522c,0xc4702e]},
 parmaene:{stamm:1.05,k:RUND,l:[0x6a9a38,0x7caa42,0x578832],b:[0xffffff,0xf6c3d0],f:[apfel,.1,0xa9c04c,0xe8a52c,0xdf7d2b]},
 zwetschge:{stamm:.95,k:HOCH.map(([x,y,z,r])=>[x*1.1,y*.8,z*1.1,r*.95]),l:[0x4f8040,0x62934a,0x417036],b:[0xffffff,0xf4f6ea],f:[pflaume,.088,0x8fae58,0x4a4a94,0x5b4288]},
 birne:{stamm:1,k:HOCH,l:[0x5f9a3c,0x76ac48,0x4c8434],b:[0xffffff,0xfdf3ec],f:[birne,.1,0x93b548,0xd9c044,0xcfa23a]},
 mirabelle:{stamm:.9,k:RUND.map(([x,y,z,r])=>[x*.92,y*.95,z*.92,r*.9]),l:[0x74a445,0x86b450,0x5f913a],b:[0xffffff,0xfbf7e6],f:[apfel,.072,0xa8bd55,0xf0b92e,0xf3ca48]},
 kirsche:{stamm:1.2,k:HOCH.map(([x,y,z,r])=>[x*1.35,y*.85,z*1.35,r*1.08]),l:[0x4f8a38,0x639c42,0x40742f],b:[0xffffff,0xfde9ee],f:[paar,.07,0xb9bf58,0x7a1428,0x94182e]},
 quitte:{stamm:.7,k:RUND.map(([x,y,z,r])=>[x,y*.85,z,r*.88]),l:[0x6f9a52,0x86ad62,0x5b8546],b:[0xf9dce3,0xf4c4d0],f:[apfel,.13,0xb5bd6a,0xf0c52c,0xe6b322]},
 walnuss:{stamm:1.35,k:BREIT,l:[0x5d8c3a,0x70a044,0x4a7830],b:[0xb9c267,0xa7b558],f:[apfel,.085,0x8fb04a,0x7d9a3a,0x8a6236]}};
const innen=(k,i,p)=>k.some(([x,y,z,r],j)=>j!==i&&(p.x-x)**2+(p.y-y)**2+(p.z-z)**2<(r*.9)**2);
/* Zufällige Stellen auf der Krone: [Ort, Richtung nach außen] */
function stellen(k,n,r,u=1){const l=[];for(let v=0;l.length<n&&v<n*6;v++){const i=v%k.length,[x,y,z,R]=k[i],a=r()*6.283,h=r()*1.75-.75,c=Math.sqrt(Math.max(0,1-h*h)),d=V(Math.cos(a)*c,h,Math.sin(a)*c),p=V(x,y,z).addScaledVector(d,R*u);if(!innen(k,i,p))l.push([p,d])}return l}
const KISTE=(s,x,y,z,ry,c)=>{const q=(w,h,t,a,b,d)=>{const v=V(a,b,d).applyAxisAngle(V(0,1,0),ry);s.add(kiste(w,h,t),H,x+v.x,y+v.y,z+v.z,0,ry,0)};q(.5,.03,.36,0,.03,0);for(const e of[-1,1]){for(const h of[.1,.22])q(.5,.09,.03,0,h,e*.18);q(.03,.24,.36,e*.25,.14,0)}if(c)for(let i=0;i<9;i++){const v=V((i%3-1)*.14,.22+(i%2)*.03,((i/3|0)-1)*.1).applyAxisAngle(V(0,1,0),ry);s.add(kugel(.075,8),c[i%c.length],x+v.x,y+v.y,z+v.z)}};
/* Ein Baum. phase(p, u): p wie in wiese.js, u: Wuchs von 0 bis 1 */
function obstbaum(s,seed){const f=FORM[s],r=rng(seed*7+3),g=new T.Group(),baum=new T.Group(),st=f.stamm,holz=s==='kirsche'?0x7a4a3c:s==='walnuss'?0x8c7c66:0x86603f,q=new Satz();
 q.add(rohr(.1,.17,st+.3,9),holz,0,st/2,0).add(rohr(.16,.25,.16,9),holz,0,.06,0);for(const[x,y,z]of f.k.slice(1,5))q.stab([0,st*.8,0],[x*.85,st+y*.85,z*.85],.055,holz);q.bau(baum);
 const kern=new Satz();for(const[x,y,z,R]of f.k)kern.add(kugel(R*.86,9),f.l[2],x,st+y,z);kern.bau(baum,false);
 const lag=(p)=>p.add(V(0,st,0)),blaetter=haufen(HERZ,blattMat,stellen(f.k,300,r,.9).map(([p,d])=>({p:lag(p),q:nach(d.clone().add(V(0,.25,0)).normalize(),r()*6.283),s:.24+r()*.13,c:f.l[d.y>.45?1:d.y<-.1?2:r()*2|0]})));baum.add(blaetter);
 const bl=haufen(scheibe,blattMat,stellen(f.k,120,r,1.09).map(([p,d])=>({p:lag(p),q:nach(d,r()*6),s:.055+r()*.045,c:f.b[r()<.65?0:1]})));baum.add(bl);
 const[geo,gr,unreif,...reife]=f.f,orte=stellen(f.k,s==='mirabelle'||s==='kirsche'?34:24,r,.97).map(([p])=>lag(p)),fr=haufen(geo(),fruchtMat,orte.map(p=>({p,q:dreh(0,r()*6,0),s:gr,c:reife[r()*reife.length|0]})));baum.add(fr);
 const gruen=haufen(fr.geometry,fruchtMat,orte.map(p=>({p,q:dreh(0,r()*6,0),s:gr*.6,c:unreif})));baum.add(gruen);
 const boden=new Satz().add(rohr(.5,.56,.06,16),0x6b4527,0,.03,0).bau(g,false),pfahl=new T.Group();new Satz().stab([.3,0,.1],[.3,1.25,.1],.035,D).stab([.3,.8,.1],[0,.8,0],.02,0xe2cda0).bau(pfahl);sparsam(baum);sparsam(pfahl);
 const korb=new T.Group(),ks=new Satz();KISTE(ks,.62,0,.5,.5,reife);ks.bau(korb);sparsam(korb);g.add(baum,pfahl,korb);
 return{g,baum,phase(p,u){const voll=p!=='jung';baum.scale.setScalar(.3+.7*u);pfahl.visible=!voll;bl.visible=p==='bluete';fr.visible=korb.visible=p==='reif';gruen.visible=p==='frucht'}}}
/* Ein freier Platz: Erde, Pflock und Schild. Bestellt: ein ausgehobenes Loch */
function platzhalter(voll){const s=new Satz().add(rohr(.5,.56,.06,16),voll?0x4d3020:0x6b4527,0,.03,0);if(voll)for(const[x,z,r]of[[.55,.2,.2],[.42,.45,.17],[.66,-.08,.13]])s.add(kugel(r,8),0x6b4527,x,.06,z);s.stab([0,0,0],[0,.62,0],.03,D).add(kiste(.34,.2,.03),CREME,0,.58,.03,-.15).add(kiste(.04,.1,.01),0x5b8f34,0,.56,.055,-.15).add(kugel(.05,7),0x5b8f34,0,.62,.05);return sparsam(s.bau(new T.Group()))}

/* ---------- Sitzplätze und Schmuck ---------- */
/* Stoffbahn, die in der Mitte durchhängt: zum Liegen in x-Richtung */
const bahn=(l,z,b,tief)=>{const n=new T.BoxGeometry(l,.03,b,14,1,1),p=n.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)/(l/2),q=(p.getZ(i)+z);p.setZ(i,q*(1-.55*x*x*x*x));p.setY(i,p.getY(i)+tief*x*x+q*q*.55*(1-x*x))}n.computeVertexNormals();return n};
const teller=(s,x,y,z)=>s.add(rohr(.11,.08,.02,14),0xfbf6ea,x,y,z);
const brot=(s,x,y,z)=>s.add(kugel(.12,9).scale(1.5,.7,1),0xc98a45,x,y,z);
const BAU={
 picknick(s){for(let i=0;i<6;i++)for(let j=0;j<5;j++)s.add(kiste(.28,.025,.28),(i+j)%2?CREME:ROT,-.7+i*.28,.02,-.56+j*.28);s.add(kiste(.46,.24,.3),0xb07a48,-.45,.16,-.3,0,.3).add(kiste(.5,.04,.34),H,-.45,.3,-.3,0,.3).add(new T.TorusGeometry(.17,.02,6,14,Math.PI),D,-.45,.3,-.3,0,.3);
  s.add(rohr(.2,.2,.1,18),0xc98a45,.2,.1,-.1).add(rohr(.17,.17,.03,18),0x8f2340,.2,.16,-.1);teller(s,.5,.045,.2);teller(s,.05,.045,.35);s.add(kugel(.17,9).scale(1.3,.45,1),0x4f86b8,-.5,.1,.4).add(kugel(.17,9).scale(1.3,.45,1),0xe0b54a,.62,.1,-.42);for(const x of[-.12,.02,-.04])s.add(kugel(.05,8),ROT,x-.1,.07,.02+x)},
 haengematte(s){for(const q of[-1,1])s.stab([q*1.3,0,0],[q*1.38,1.35,0],.065,D).add(kugel(.08,8),H,q*1.38,1.37,0).add(rohr(.16,.2,.08,10),ST,q*1.3,.03,0)},
 /* Der Teil der Hängematte, der schaukelt */
 haengestoff(s){[ROT,CREME,0x4f86b8,CREME,ROT].forEach((c,i)=>s.add(bahn(1.95,(i-2)*.17,.17,.42),c,0,.52,0));for(const q of[-1,1])for(const z of[-.16,0,.16])s.stab([q*.97,.95,z],[q*1.36,1.2,0],.012,CREME);s.add(kugel(.16,9).scale(.8,.5,1.3),0xe0b54a,-.66,.78,0)},
 schaukel(s){for(const q of[-1,1]){s.stab([q*.95,0,-.62],[q*.8,2.15,0],.06,D).stab([q*.95,0,.62],[q*.8,2.15,0],.06,D).stab([q*.9,.75,-.4],[q*.9,.75,.4],.04,D)}s.stab([-1,2.17,0],[1,2.17,0],.07,H)},
 schaukelbrett(s){for(const q of[-1,1])s.stab([q*.46,0,0],[q*.46,-1.6,0],.018,CREME);s.add(kiste(1.04,.05,.3),ROT,0,-1.62,0)},
 baumbank(s){for(let i=0;i<8;i++){const a=i*Math.PI/4+Math.PI/8,x=Math.cos(a),z=Math.sin(a),w=Math.PI/2-a;for(const r of[.78,.92,1.06])s.add(kiste(r*.84,.05,.115),H,x*r,.46,z*r,0,w);const b=a+Math.PI/8;for(const r of[.74,1.06])s.add(kiste(.07,.44,.07),D,Math.cos(b)*r,.22,Math.sin(b)*r,0,-b)}s.add(kugel(.18,9).scale(1.2,.45,1),ROT,.45,.53,.78).add(kugel(.18,9).scale(1.2,.45,1),0xe0b54a,.82,.53,.4)},
 tafel(s){for(const z of[-.25,0,.25])s.add(kiste(2.7,.06,.24),H,0,.74,z);for(const x of[-1.05,1.05])s.stab([x,0,-.34],[x,.72,.24],.05,D).stab([x,0,.34],[x,.72,-.24],.05,D);s.add(kiste(2.72,.02,.34),CREME,0,.78,0);
  for(const q of[-1,1]){s.add(kiste(2.4,.06,.3),H,0,.44,q*.76);for(const x of[-.95,.95])s.add(kiste(.08,.42,.26),D,x,.21,q*.76);for(const x of[-.9,-.3,.3,.9])teller(s,x,.785,q*.27)}
  s.add(rohr(.1,.13,.26,12),0x4b7f8c,-.55,.91,.02).add(rohr(.15,.15,.09,16),0xc98a45,.05,.83,0).add(kugel(.13,8).scale(1,.35,1),0x8f2340,.05,.88,0).add(rohr(.2,.13,.09,16),0xf7f2e4,.62,.83,0);brot(s,-1.02,.86,0);brot(s,1.1,.86,.02);for(const[x,z]of[[.55,.05],[.69,.04],[.62,-.07]])s.add(kugel(.075,8),ROT,x,.9,z);for(let i=0;i<5;i++)s.add(kugel(.05,7),[0xf7f2e4,0xf0a22e,0xe58aa8][i%3],-.55+Math.cos(i*1.3)*.08,1.1+i%2*.05,.02+Math.sin(i*1.3)*.08)},
 scheuche(s){s.stab([0,0,0],[0,1.75,0],.04,D).stab([-.72,1.25,0],[.72,1.3,0],.035,D).add(rohr(.2,.3,.66,10),0x4f86b8,0,1,0).add(rohr(.28,.32,.3,10),0x7a5a3a,0,.6,0);for(const q of[-1,1])s.add(rohr(.09,.13,.42,8),0x4f86b8,q*.36,1.27,0,0,0,q*1.5).add(new T.ConeGeometry(.1,.2,6),0xe6c35a,q*.66,1.27,0,0,0,q*1.57);
  s.add(kugel(.2,10),0xe6c98e,0,1.6,0).add(rohr(.36,.38,.03,16),0xd8b04a,0,1.72,0).add(rohr(.14,.22,.2,12),0xd8b04a,0,1.82,0).add(rohr(.225,.23,.05,12),ROT,0,1.76,0).add(kugel(.03,6),0x2e2013,-.07,1.62,.185).add(kugel(.03,6),0x2e2013,.07,1.62,.185).add(new T.ConeGeometry(.03,.14,6),0xe07a2a,0,1.57,.25,Math.PI/2).add(kiste(.26,.06,.03),ROT,0,1.38,.17).add(kiste(.13,.13,.02),0xe0b54a,.08,1,.25);
  s.add(kugel(.08,8),0xf0cf4a,.5,1.4,0).add(kugel(.062,8),0x4f86b8,.5,1.5,.03).add(rohr(.015,.001,.05,5),0x2e2013,.5,1.49,.1,Math.PI/2)},
 karre(s){s.add(kiste(.62,.26,.92),H,0,.44,0).add(kiste(.56,.05,.86),0x5a3823,0,.56,0).add(rohr(.22,.22,.08,16),D,0,.22,.68,0,0,Math.PI/2).add(rohr(.07,.07,.12,10),0xe0b54a,0,.22,.68,0,0,Math.PI/2);for(const q of[-1,1])s.stab([q*.3,.34,.45],[q*.1,.22,.7],.03,D).stab([q*.3,.36,-.4],[q*.3,.5,-.95],.03,D).stab([q*.27,.34,-.3],[q*.27,0,-.34],.03,D);
  for(let i=0;i<20;i++){const a=i*2.4,r=.05+i*.016,x=Math.cos(a)*r*.8,z=Math.sin(a)*r*1.3;s.add(kugel(.11,7),i%2?0x5a8a3c:0x6fa03d,x,.62,z).add(kugel(.06,7),[0xf7f2e4,0xd6402b,0xf0a22e,0xf7f2e4][i%4],x*1.1,.76+i%3*.05,z*1.1)}},
 insekten(s){s.stab([-.32,0,0],[-.32,.5,0],.045,D).stab([.32,0,0],[.32,.5,0],.045,D).add(kiste(.94,1,.3),D,0,.95,-.03).add(kiste(1.2,.06,.52),0x3f6b56,-.0,1.52,0).add(kiste(.8,.06,.46),0x3f6b56,0,1.62,0);
  for(const[x,y,c]of[[-.22,1.25,0xd9b878],[.22,1.25,0x9a6236],[-.22,.93,0xb8613f],[.22,.93,0xd9b878],[-.22,.61,0x9a6236],[.22,.61,0xe6c98e]]){s.add(kiste(.4,.28,.03),0x3a2817,x,y,.13);for(let i=0;i<8;i++)s.add(rohr(.04,.04,.05,7),c,x-.14+i%4*.094,y+(i>3?.065:-.065),.15,Math.PI/2)}},
 leiter(s){for(const q of[-1,1])s.stab([q*.3,0,.35],[q*.17,1.9,0],.035,H).stab([q*.28,0,-.45],[q*.15,1.85,-.03],.03,D);for(let i=1;i<7;i++)s.stab([-.28+i*.018,i*.28,.35-i*.05],[.28-i*.018,i*.28,.35-i*.05],.025,H);KISTE(s,.5,0,.1,.25,[ROT,0xd0662e]);KISTE(s,-.48,0,.28,-.3,[0xe0b02c,0xcf9a2e]);KISTE(s,.5,.29,.08,.5,[0x9dbb4a,0xb9c552])},
 schaeferwagen(s){const r=0x4f7f78;for(const x of[-.85,.85])for(const z of[-.62,.62]){s.add(new T.TorusGeometry(.3,.045,6,18),D,x,.33,z*1.06).add(rohr(.08,.08,.1,10),0xe0b54a,x,.33,z*1.06,Math.PI/2);for(let i=0;i<3;i++)s.add(kiste(.56,.04,.04),H,x,.33,z*1.06,0,0,i*Math.PI/3)}
  s.add(kiste(2.5,.12,1.3),D,0,.66,0).add(kiste(2.4,1.25,1.2),r,0,1.34,0);for(let i=0;i<9;i++)s.add(kiste(.025,1.24,.02),0x3f6b64,-1.05+i*.262,1.34,.605);s.add(rohr(.78,.78,2.7,20).scale(1,1,.5),0xa9553a,0,1.95,0,0,0,Math.PI/2).add(rohr(.06,.06,.62,10),0x3a3a3a,-.7,2.5,-.15).add(new T.ConeGeometry(.12,.12,8),0x3a3a3a,-.7,2.86,-.15);
  s.add(kiste(.72,.62,.05),CREME,-.3,1.42,.61).add(kiste(.78,.05,.16),CREME,-.3,1.08,.66).add(kiste(.66,.14,.14),0xb8613f,-.3,1.02,.72);for(let i=0;i<6;i++)s.add(kugel(.075,7),[0xd6402b,0xf7f2e4,0xe58aa8][i%3],-.57+i*.108,1.14,.73);
  s.add(kiste(.05,1,.58),CREME,1.21,1.24,0).add(kiste(.04,.9,.48),ROT,1.235,1.23,0).add(kugel(.035,7),0xe0b54a,1.27,1.2,.17);for(let i=0;i<3;i++)s.add(kiste(.24,.05,.6),H,1.36+i*.22,.52-i*.18,0);for(const q of[-1,1])s.stab([1.24,.6,q*.27],[1.9,.04,q*.27],.03,D);s.stab([-1.25,.6,0],[-1.95,.12,0],.05,D)}};
/* Schaf: Körper mit Locken, Beine, Gesicht. kopf bewegt sich beim Grasen */
function schaf(fell,seed){const g=new T.Group(),s=new Satz(),r=rng(seed);s.add(kugel(.34,10).scale(.85,.8,1.2),fell,0,.5,0);for(let i=0;i<26;i++){const a=i*2.4,h=1-i/13,c=Math.sqrt(1-h*h);s.add(kugel(.1+r()*.03,7),fell,Math.cos(a)*c*.27,.5+h*.24,Math.sin(a)*c*.38)}for(const x of[-.14,.14])for(const z of[-.24,.24])s.add(rohr(.04,.035,.3,7),0x4a3a30,x,.15,z);s.bau(g);
 const kopf=new Satz().add(kugel(.14,9).scale(.85,1,1.15),0x4a3a30,0,0,.1).add(kugel(.12,8),fell,0,.11,.02).add(kugel(.025,6),CREME,-.07,.05,.22).add(kugel(.025,6),CREME,.07,.05,.22).add(kugel(.06,7).scale(1.7,.5,.9),0x4a3a30,-.16,.05,.04).add(kugel(.06,7).scale(1.7,.5,.9),0x4a3a30,.16,.05,.04).bau(new T.Group());kopf.position.set(0,.66,.42);g.add(kopf);return{g,kopf}}
const LAMPION=[0xe2574c,0xf0b42e,0x5aa6a0,0xe58a3a,0xb46aa6],lampion=(s,c,x,y,z)=>s.add(kugel(.17,10).scale(1,.92,1),c,x,y,z).add(rohr(.06,.06,.05,8),D,x,y+.16,z).add(rohr(.06,.06,.05,8),D,x,y-.16,z);

/* ---------- Bilder fürs Fenster, dieselben Formen wie auf der Wiese ---------- */
const warenbild=(h,hoch,bau)=>[h,()=>{},()=>{const g=new T.Group();bau(g);g.position.y=hoch;return g}],aus=(...n)=>g=>n.forEach(k=>{const s=new Satz();BAU[k](s);s.bau(g)});
for(const s in W.SORTEN)DING['baum_'+s]=warenbild(s==='walnuss'?4.2:3.7,.1,g=>{const b=obstbaum(s,5);b.phase('reif',1);g.add(b.g)});
const MASS={picknick:[1.7,.55],haengematte:[2.4,.5],schaukel:[2.5,.05],baumbank:[2.1,.65],tafel:[2.5,.7],scheuche:[2,0],karre:[1.6,.25],insekten:[1.8,0],leiter:[2,0],schaeferwagen:[3.3,.1]};
for(const k in MASS)DING['wiese_'+k]=warenbild(...MASS[k],g=>{aus(k)(g);if(k==='haengematte')aus('haengestoff')(g);if(k==='schaukel'){const t=new T.Group();aus('schaukelbrett')(t);t.position.y=2.15;g.add(t)}});
DING.wiese_lampions=warenbild(1.5,.75,g=>{const s=new Satz(),y=u=>.45-.35*(1-u*u);for(let i=0;i<8;i++)s.stab([-1+i*.25,y(-1+i*.25),0],[-.75+i*.25,y(-.75+i*.25),0],.014,0x3a2817);for(let i=0;i<4;i++){const u=-.72+i*.48;lampion(s,LAMPION[i],u,y(u)-.2,0)}s.bau(g)});
DING.wiese_schafe=warenbild(1.5,.25,g=>{const a=schaf(CREME,3),b=schaf(0xcdbba0,8);a.g.position.set(-.38,0,0);a.g.rotation.y=.7;b.g.position.set(.5,0,-.35);b.g.rotation.y=.1;g.add(a.g,b.g)});

/* ---------- Die Wiese ---------- */
/* Der Weg: vom Tor zur Laube, ein Abzweig an der Tafel vorbei zum Schäferwagen */
const WEGE=[[[-.3,10.7],[-1.9,10.75],[-4.6,11.2],[-7.9,10.5],[-9.5,9.3]],[[-5.9,11.5],[-6.35,13.4],[-6.5,14.9],[-8.3,15.9],[-8.8,17]]];
const wegStellen=WEGE.flatMap(p=>{const l=[];let rest=.25;for(let i=0;i+1<p.length;i++){const[a,b]=[p[i],p[i+1]],n=Math.hypot(b[0]-a[0],b[1]-a[1]);for(;rest<n;rest+=.56)l.push([a[0]+(b[0]-a[0])*rest/n,a[1]+(b[1]-a[1])*rest/n]);rest-=n}return l});
/* schein(farbe, größe, x, y, z) baut einen Lichtschein.
   Ergebnis: zeig(garten) stellt alles nach dem Spielstand hin, froh(k) lässt etwas reagieren, verdeckt(ja) blendet Hohes aus, bewege(t, dt, nacht, ruhig) */
export function wiesenBild(szene,schein,altbaum){
 const alles=new T.Group(),hoch=new T.Group(),r=rng(71);alles.add(hoch);szene.add(alles);
 const[x1,x2,z1,z2]=W.ZAUN,netz={},froh={},baeume=new Map(),leer=new Map();let stand=null,frei=null,schafe=[],nachts=-1,schwung=0,weit=.035;
 /* Baut ein Teil beim ersten Mal und zeigt oder versteckt es danach nur noch */
 const teil=(k,da,bau,ziel=alles)=>{if(da&&!netz[k]){netz[k]=new T.Group();netz[k].position.y=Y;bau(netz[k]);ziel.add(sparsam(netz[k]))}if(netz[k])netz[k].visible=da;return netz[k]};
 const streu=(n,pruef,f)=>{const l=[];for(let v=0;l.length<n&&v<n*12;v++){const x=x1+.3+r()*(x2-x1-.9),z=z1+.3+r()*(z2-z1-.6);if(pruef(x,z))l.push(f(x,z))}return l};
 const abseits=(x,z,m=.6)=>x<-2.2||z>8.3?[...W.PLAETZE,W.ALTORT].every(([a,b])=>Math.hypot(a-x,b-z)>m)&&wegStellen.every(([a,b])=>Math.hypot(a-x,b-z)>.42)&&!(Math.abs(x-W.LAUBE[0])<1.9&&Math.abs(z-W.LAUBE[1])<1.9)&&x>W.MAUER.x+.6:false;
 /* Wildnis: Brombeerhügel mit Ranken und Beeren, dazu Reste eines alten Zauns. n: Wie viele Hügel noch stehen */
 const HUEGEL=[[-2.8,12.4,1.1],[-7.4,11.6,1.3],[-11.8,13.2,1.2],[-3.6,16.6,1.2],[-12.8,8.6,1.4],[-9.6,7.6,1.2],[-7.9,15.4,1.1],[-13.6,16.4,1.2],[-10.6,10.6,1],[-5.4,13.9,.95],[-7.4,5.2,1.2],[-11,4.9,1.1],[-3.1,5.8,.9],[-13.9,11.8,1]];
 const gestruepp=(g,[x,z,m],i)=>{const q=rng(40+i),s=new Satz(),l=[],beeren=[];for(let j=0;j<5;j++){const a=j*1.3+q(),d=j?m*.55:0,h=m*(j?.5:.72);s.add(kugel(h,8).scale(1,.72,1),0x3f6a2c,x+Math.cos(a)*d,.12,z+Math.sin(a)*d);for(let k=0;k<34;k++){const w=q()*6.283,o=q()*1.1-.1,c=Math.sqrt(Math.max(0,1-o*o)),n=V(Math.cos(w)*c,o,Math.sin(w)*c),p=V(x+Math.cos(a)*d+n.x*h,.12+n.y*h*.74,z+Math.sin(a)*d+n.z*h);l.push({p,q:nach(n,q()*6),s:.2+q()*.12,c:[0x4f7d33,0x5f9040,0x3f6a2c][q()*3|0]});if(k%9===0)beeren.push({p:p.clone().addScaledVector(n,.05),q:dreh(0,0,0),s:.06,c:q()<.6?0x2e1a3a:0xa8283a})}}
  for(let j=0;j<5;j++){const a=j*1.26+q(),e=m*(1.25+q()*.35);let v=null;for(let k=0;k<=6;k++){const u=k/6,p=[x+Math.cos(a)*e*u,.35*m+Math.sin(u*2.9)*m*.62*(1-u*.35)-u*.25,z+Math.sin(a)*e*u];if(v)s.stab(v,p,.02,0x8a4a3c);v=p}}
  s.bau(g,false);g.add(haufen(HERZ,blattMat,l),haufen(kugel(1,6),fruchtMat,beeren))};
 const zaunPfahl=(s,x,z,h=.95)=>s.add(rohr(.06,.07,h,7),G,x,h/2,z).add(new T.ConeGeometry(.075,.1,7),G,x,h+.04,z);
 const STRECKEN=[[[x1,z1],[-2.5,z1]],[[x1,z1],[x1,z2]],[[x1,z2],[x2,z2]],[[x2,8.5],[x2,W.TOR-.6]],[[x2,W.TOR+.6],[x2,z2]]],felder=([a,b])=>{const n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/1.45));return Array.from({length:n+1},(_,i)=>[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n])};
 const rosen=(s,x,y,z,n,m,c)=>{for(let i=0;i<n;i++){const a=r()*6.283,b=r()*m;s.add(kugel(.11+r()*.05,7),i%2?0x5a8a3c:0x4d7a35,x+Math.cos(a)*b,y+(r()-.5)*m,z+Math.sin(a)*b);if(i%2)s.add(kugel(.065,7),c[i%c.length],x+Math.cos(a)*(b+.1),y+(r()-.5)*m,z+Math.sin(a)*(b+.1))}};
 const DINGBAU={picknick:0,baumbank:0,tafel:0,karre:0,insekten:0,leiter:0,scheuche:0,schaukel:0,haengematte:0,schaeferwagen:0};
 const hohe={scheuche:1,schaukel:1,schaeferwagen:1,leiter:1};
 const fensterglas=new T.MeshToonNodeMaterial({color:0x5f7a80,emissive:0xf0a84a,emissiveIntensity:0}),lampionMat=new T.MeshBasicNodeMaterial({color:0xffffff}),lichter=[];
 function zeig(g){const p=W.fortschritt(g)??0,w=g.wiese,hat=k=>W.hat(g,k),E=[3,7,11,W.BAUNAECHTE];stand=g;frei=W.gelaende(g);
  altbaum.visible=!p;
  teil('wild1',p<1,q=>HUEGEL.slice(0,7).forEach((o,i)=>gestruepp(q,o,i)),hoch);teil('wild2',p<2,q=>{HUEGEL.slice(7).forEach((o,i)=>gestruepp(q,o,i+7));const s=new Satz();for(const[x,z,a]of[[-1,12.6,.2],[-1.1,15,-.3],[-.9,17.4,.12],[-4,18,-.15],[-7.2,18.1,.3]])s.add(rohr(.06,.07,.9,7),G,x,.4,z,a,0,a);s.stab([-1,.7,12.7],[-1.1,.25,15],.035,G).stab([-4,.5,18],[-7.1,.72,18.1],.035,G);s.bau(q)},hoch);
  teil('gras',p>=1,q=>{const s=new Satz();for(const[x,z,a]of[[-8.1,10.6,7.1],[-5.2,8.2,4.6],[-11,7.3,4.4],[-10.9,13.9,4.2],[-4.9,14.1,4]])s.add(rohr(a,a,.02,40).scale(1,1,x===-8.1?.98:1),0x97b24e,x,-.018+a*.0004,z);s.bau(q,false);
   q.add(haufen(ZIPFEL,blattMat,streu(420,(x,z)=>abseits(x,z,.7),(x,z)=>({p:V(x,-.02,z),q:dreh(r()*.5-.25,r()*6.283,r()*.4-.2),s:.16+r()*.16,c:[0x8fa83c,0x7f9c38,0xa3b748][r()*3|0]}))))});
  teil('pfaehle',p>=2,q=>{const s=new Satz();STRECKEN.flatMap(felder).forEach(([x,z])=>zaunPfahl(s,x,z));s.bau(q)});
  teil('zaun',p>=3,q=>{const s=new Satz();for(const l of STRECKEN){const f=felder(l);for(let i=0;i+1<f.length;i++)for(const y of[.38,.72])s.stab([f[i][0],y+r()*.04,f[i][1]],[f[i+1][0],y+r()*.04,f[i+1][1]],.035,G)}
   for(const e of[-1,1])s.stab([x2,0,W.TOR+e*.6],[x2,2.05,W.TOR+e*.6],.06,CREME);let v=null;for(let i=0;i<=8;i++){const a=Math.PI*i/8,o=[x2,2.05+Math.sin(a)*.42,W.TOR+Math.cos(a)*.6];if(v)s.stab(v,o,.05,CREME);v=o}
   /* Das Gartentor steht offen */for(const y of[.25,.7])s.stab([x2-.05,y,W.TOR-.56],[x2-1,y,W.TOR-.86],.03,CREME);for(let i=0;i<5;i++)s.stab([x2-.1-i*.21,.1,W.TOR-.575-i*.066],[x2-.1-i*.21,.9+Math.sin(i/4*3.14)*.08,W.TOR-.575-i*.066],.03,CREME);
   s.bau(q)});
  teil('rosenbogen',p>=E[1],q=>{const s=new Satz();for(const e of[-1,1])for(const y of[.5,1,1.5,1.95])rosen(s,x2,y,W.TOR+e*.62,7,.2,[0xe58aa8,0xf7d6de]);for(let i=1;i<7;i++){const a=Math.PI*i/7;rosen(s,x2,2.1+Math.sin(a)*.42,W.TOR+Math.cos(a)*.6,6,.18,[0xe58aa8,0xf7d6de])}s.bau(q,false)});
  /* Abgesteckter Weg, dann Trittsteine */
  teil('schnur',p===4||p===5,q=>{const s=new Satz();for(const l of WEGE)for(let i=0;i<l.length;i++){s.stab([l[i][0],0,l[i][1]],[l[i][0],.5,l[i][1]],.03,D);if(i)s.stab([l[i-1][0],.42,l[i-1][1]],[l[i][0],.42,l[i][1]],.014,ROT)}s.bau(q)});
  const steine=teil('steine',p>=5,q=>{const n=haufen(rohr(1,1.06,.07,7),toon(0xffffff,{}),wegStellen.map(([x,z])=>({p:V(x+(r()-.5)*.1,.005,z+(r()-.5)*.1),q:dreh(0,r()*6,0),s:.24+r()*.05,c:[0xd8bf90,0xc9b38c,0xbda888][r()*3|0]})));n.castShadow=false;const m=new T.Matrix4(),e=V(1,1,1);/* flach lassen: nur in der Ebene strecken */for(let i=0;i<n.count;i++){n.getMatrixAt(i,m);e.setFromMatrixColumn(m,0);const k=e.length();m.scale(V(1,1/k,1));n.setMatrixAt(i,m)}q.add(n);q.userData.n=n});if(steine)steine.userData.n.count=p===5?wegStellen.length>>1:wegStellen.length;
  teil('blumen',p>=E[1],q=>{const l=[],st=[];streu(330,(x,z)=>abseits(x,z,.75),(x,z)=>{const h=.12+r()*.16,f=Math.sin(x*1.1+z*.5)+Math.cos(z*1.3-x*.4),c=f>.7?[0xf7f2e4,0xf7f2e4,0xf0cf4a]:f>-.3?[0xd6402b,0xf7f2e4,0x6f8fd0]:[0xb78fd6,0xf3b6c8,0xf0cf4a];l.push({p:V(x,h,z),q:dreh(-1.2+r()*.5,.78+r()*.8-.4,0),s:.07+r()*.035,c:c[r()*3|0]});st.push({p:V(x,-.03,z),q:dreh(0,r()*6,0),s:h*1.05,c:0x6d9636})});q.add(haufen(scheibe,blattMat,l),haufen(ZIPFEL,blattMat,st))});
  /* Trockenmauer: erst ein Steinhaufen, dann Lage für Lage von hinten nach vorn */
  teil('steinhaufen',p===8||p===9,q=>{q.add(haufen(kiste(1,.6,.8),toon(0xffffff,{}),Array.from({length:34},(_,i)=>({p:V(-13.1+Math.cos(i*2.4)*(.9-i*.02),.1+(i/12|0)*.2,10.9+Math.sin(i*2.4)*(.9-i*.02)),q:dreh(r()*.5,r()*6,r()*.4),s:.3+r()*.14,c:[0xb9ab90,0xa8997e,0xcabb9d][r()*3|0]}))))});
  const mauer=teil('mauer',p>=9,q=>{const{x,z1:a,z2:b}=W.MAUER,l=[];for(let z=a,i=0;z<b;z+=.42,i++)for(let y=0;y<3;y++)l.push({p:V(x+(r()-.5)*.07,.12+y*.23,z+(y%2?.21:0)),q:dreh((r()-.5)*.08,(r()-.5)*.16,(r()-.5)*.06),s:.4+r()*.05,c:[0xb9ab90,0xa8997e,0xcabb9d,0x9f9382][r()*4|0]});for(let z=a;z<b;z+=.55)l.push({p:V(x,.74,z+.1),q:dreh(0,(r()-.5)*.1+Math.PI/2,0),s:.56,c:0xcabb9d});/* Die Decksteine liegen zuletzt in der Liste */
   const n=haufen(kiste(1.02,.56,1.02),toon(0xffffff,{}),l);q.add(n);q.userData={n,halb:Math.round((l.length-Math.ceil((b-a)/.55))/2)}});if(mauer)mauer.userData.n.count=p===9?mauer.userData.halb:mauer.userData.n.instanceMatrix.count;
  teil('mauerkraut',p>=E[2],q=>{const s=new Satz(),{x,z1:a,z2:b}=W.MAUER;for(let z=a+.3,i=0;z<b;z+=.55+r()*.5,i++){const y=[.84,.5,.28][i%3],X=x+(y>.8?(r()-.5)*.3:.27);s.add(kugel(.15,7).scale(1,.6,1.2),0x6d9a48,X,y,z);for(let k=0;k<6;k++)s.add(kugel(.045,6),[0xb78fd6,0x7f8fdc,0xf3b6c8][i%3],X+.04+(r()-.5)*.2,y+.08+r()*.05,z+(r()-.5)*.3)}s.bau(q,false)});
  /* Laube: Fundament, Pfosten, Dachstuhl, Dach, zuletzt Bänke, Mostpresse und Rosen */
  const[lx,lz,lr]=W.LAUBE,laube=(k,ab,bau)=>teil(k,p>=ab,q=>{q.position.set(lx,Y,lz);const s=new Satz();bau(s);s.bau(q)},hoch);
  laube('l1',12,s=>{s.add(kiste(lr*2+.3,.1,lr*2+.3),ST,0,.03,0);for(let i=0;i<8;i++)s.add(kiste(lr*2,.03,lr*2/8-.03),H,0,.09,-lr+lr/8+i*lr/4)});
  laube('l2',13,s=>{for(const a of[-1,1])for(const b of[-1,1])s.add(kiste(.13,2.25,.13),CREME,a*lr,1.15,b*lr);for(const a of[-1,1])s.add(kiste(lr*2+.2,.13,.13),CREME,0,2.27,a*lr).add(kiste(.13,.13,lr*2+.2),CREME,a*lr,2.27,0);/* Rankgitter an den beiden Rückseiten */for(let i=1;i<8;i++){const u=-lr+i*lr/4;s.add(kiste(.035,1.5,.035),CREME,u,1,-lr).add(kiste(.035,1.5,.035),CREME,-lr,1,u)}for(const y of[.35,.75,1.15,1.55])s.add(kiste(lr*2,.035,.035),CREME,0,y,-lr).add(kiste(.035,.035,lr*2),CREME,-lr,y,0)});
  laube('l3',14,s=>{for(const a of[-1,1])for(const b of[-1,1])s.stab([a*(lr+.22),2.25,b*(lr+.22)],[0,3.35,0],.055,H);for(const a of[-1,1])s.stab([a*lr,2.35,0],[0,3.3,0],.045,H).stab([0,2.35,a*lr],[0,3.3,0],.045,H)});
  laube('l4',15,s=>{for(let i=0;i<5;i++){const o=(lr+.32)*1.414*(1-i*.2);s.add(rohr(o-.34*1,o,.27,4).rotateY(Math.PI/4),i%2?0x8c5f45:0x9a6b4c,0,2.42+i*.235,0)}s.add(kugel(.11),0xe0b54a,0,3.62,0)});
  laube('l5',16,s=>{for(const[w,t,x,z]of[[lr*1.35,.42,.35,-lr+.32],[.42,lr*1.35,-lr+.32,.35]])s.add(kiste(w,.07,t),H,x,.5,z).add(kiste(w*.9,.38,t*.8),D,x,.28,z);s.add(kugel(.19,9).scale(1.1,.5,1),ROT,.7,.58,-lr+.35).add(kugel(.19,9).scale(1,.5,1.1),0x4f86b8,-lr+.35,.58,.8);
   /* Mostpresse auf drei Beinen: Korb aus Latten, Spindel, Auslauf, Krug */const x=.5,z=.35;for(let i=0;i<3;i++){const a=i*2.09;s.stab([x+Math.cos(a)*.42,.1,z+Math.sin(a)*.42],[x+Math.cos(a)*.3,.45,z+Math.sin(a)*.3],.045,D)}s.add(rohr(.42,.4,.08,18),0x3f6b56,x,.47,z);for(let i=0;i<14;i++){const a=i/14*6.283;s.add(kiste(.11,.55,.035),H,x+Math.cos(a)*.3,.8,z+Math.sin(a)*.3,0,Math.PI/2-a)}for(const y of[.62,.98])s.add(new T.TorusGeometry(.325,.02,6,20),0x3a3a3a,x,y,z,Math.PI/2);s.add(rohr(.27,.27,.07,16),D,x,1.1,z).add(rohr(.045,.045,.75,10),0x8a8a86,x,1.42,z).stab([x-.42,1.72,z-.1],[x+.42,1.72,z+.1],.035,ROT).add(kiste(.14,.05,.2),0x3f6b56,x+.1,.44,z+.46).add(rohr(.1,.12,.2,12),0x4b7f8c,x+.12,.2,z+.62);
   rosen(s,lr,1.2,lr,12,.24,[0xd6402b,0xe8705c]);rosen(s,lr,1.8,lr,12,.26,[0xd6402b,0xe8705c]);rosen(s,lr,.5,lr,9,.24,[0xd6402b,0xe8705c]);for(let i=0;i<7;i++){rosen(s,-lr+i*.5,1.75+r()*.3,-lr,5,.24,[0xd6402b,0xe8705c]);rosen(s,-lr,1.7+r()*.3,-lr+i*.5,5,.24,[0xd6402b,0xe8705c])}});
  /* Bäume und freie Plätze */
  for(let i=0;i<W.PLAETZE.length;i++){const b=w?.baeume[i],da=i<W.platzzahl(g),[x,z]=W.PLAETZE[i],wachs=b&&b.alter>=0;
   for(const art of['frei','loch']){const soll=da&&!wachs&&art===(b?'loch':'frei'),k=art+i;if(soll&&!leer.has(k)){const n=platzhalter(art==='loch');n.position.set(x,Y,z);n.rotation.y=Math.PI/4;alles.add(n);leer.set(k,n)}if(leer.has(k))leer.get(k).visible=soll}
   let n=baeume.get(i);if(n&&(!wachs||n.s!==b.s)){hoch.remove(n.g);baeume.delete(i);n=null}if(wachs&&!n){n={...obstbaum(b.s,i+1),s:b.s};n.g.position.set(x,Y,z);n.g.rotation.y=i*1.7;hoch.add(n.g);baeume.set(i,n)}if(n)n.phase(W.phase(b),Math.min(1,b.alter/W.WUCHSZEIT))}
  const alt=w?.baeume[W.ALT];teil('altkorb',!!alt&&W.reif(alt),q=>{q.position.set(W.ALTORT[0],Y,W.ALTORT[1]);const s=new Satz();KISTE(s,1.5,0,.55,.4,[ROT,0xd0662e]);KISTE(s,1.3,0,1.1,-.5,[ROT,0xd9a02c]);for(let i=0;i<9;i++){const a=i*2.4;s.add(kugel(.07,7),i%3?ROT:0xd9a02c,Math.cos(a)*(1.3+i*.05),.05,Math.sin(a)*(1.3+i*.05))}s.bau(q)});
  /* Dinge */
  for(const k in DINGBAU){const[x,z,d]=W.DINGE[k].ort;teil(k,hat(k),q=>{q.position.set(x,Y,z);q.rotation.y=d;aus(k)(q);
    if(k==='schaukel'){const b=q.userData.b=new T.Group();aus('schaukelbrett')(b);b.position.y=2.15;q.add(b)}
    if(k==='haengematte'){const b=q.userData.b=new T.Group(),i=new T.Group();aus('haengestoff')(i);i.position.y=-1.2;b.position.y=1.2;b.add(i);q.add(b)}
    if(k==='schaeferwagen'){const f=new T.Mesh(kiste(.58,.5,.03),fensterglas);f.position.set(-.3,1.43,.64);q.add(f);q.add(new Satz().add(kiste(.04,.5,.03),CREME,-.3,1.43,.66).add(kiste(.58,.04,.03),CREME,-.3,1.43,.66).bau(new T.Group(),false));const l=schein(0xffb860,2,-.3,1.45,1);lichter.push([l,.75]);q.add(l)}},hohe[k]?hoch:alles)}
  teil('lampions',hat('lampions'),q=>{const s=new Satz(),P=W.DINGE.lampions.zu.map(([a,b,c,d])=>[(a+b)/2,(c+d)/2]),HH=2.7,l=[];for(const[x,z]of P)s.add(rohr(.035,.05,HH,8),D,x,HH/2,z).add(kugel(.07,8),0xe0b54a,x,HH,z);
   for(const[a,b]of[[0,3],[1,2]]){const o=u=>[P[a][0]+(P[b][0]-P[a][0])*u,HH-.06-.5*4*u*(1-u),P[a][1]+(P[b][1]-P[a][1])*u];for(let i=0;i<12;i++){s.stab(o(i/12),o((i+1)/12),.013,0x3a2817);if(i%2){const[x,y,z]=o(i/12);l.push({p:V(x,y-.24,z),q:dreh(0,i,0),s:1,c:LAMPION[(i+a*3)%5]});s.stab([x,y,z],[x,y-.1,z],.01,0x3a2817).add(rohr(.06,.06,.05,8),D,x,y-.08,z)}}}
   s.bau(q);const k=haufen(kugel(.17,10).scale(1,.92,1),lampionMat,l);k.receiveShadow=false;q.add(k);l.forEach((o,i)=>{if(i%2)return;const e=schein(o.c,1.5,o.p.x,o.p.y,o.p.z);lichter.push([e,.55]);q.add(e)})},hoch);
  teil('schafe',hat('schafe'),q=>{schafe=[[CREME,3,-9.4,10.4],[0xcdbba0,8,-6.8,9.6]].map(([c,n,x,z],i)=>{const o=schaf(c,n);o.g.position.set(x,0,z);o.g.rotation.y=i*2+.6;q.add(o.g);return{...o,x,z,w:i*2+.6,ziel:null,ruhe:2+i*3,r:rng(90+i)}})});
  /* Ein Schaf, dem man etwas vor die Füße gebaut hat, geht zur nächsten freien Stelle */
  if(frei)for(const o of schafe)for(let n=0;n<60&&!platz(o.x,o.z);n++){o.x=-11+o.r()*8;o.z=6+o.r()*10;o.g.position.set(o.x,0,o.z);o.ziel=null}}
 const platz=(x,z)=>x<-2.1&&!!frei&&[[0,0],[.35,0],[-.35,0],[0,.35],[0,-.35]].every(([a,b])=>frei(x+a,z+b));
 const sicht=(a,b,c,d)=>{const n=Math.ceil(Math.hypot(c-a,d-b)/.25);for(let i=1;i<=n;i++)if(!platz(a+(c-a)*i/n,b+(d-b)*i/n))return false;return true};
 return{zeig,schafe:()=>schafe,netz,froh(k){froh[k]=1},
  /* Schaukel: wie weit sie ausschlagen soll, und wo die Füße der sitzenden Figur wären. ort wird gefüllt, Ergebnis: [Blickrichtung, Neigung] */
  schaukeln(n){schwung=n},schaukelsitz(ort){const q=netz.schaukel,b=q.userData.b;q.updateWorldMatrix(true,true);b.localToWorld(ort.set(0,-2.13,-.1));return[q.rotation.y,b.rotation.x]},
  /* Steht die Kamera links vom Haus, verdecken Bäume und Laube sonst das Gewächshaus */
  verdeckt(ja){if(hoch.visible===ja)hoch.visible=!ja},
  bewege(t,dt,nacht,ruhig){for(const k in froh)froh[k]=Math.max(0,froh[k]-dt/(k==='haengematte'?7:1.2));
   for(const[i,b]of baeume){const q=froh['baum'+i]||0;b.baum.rotation.z=ruhig?0:Math.sin(t*.03)*q*.05}
   const wieg=(k,a,v)=>{const b=netz[k]?.visible&&netz[k].userData.b;if(b)b.rotation.x=ruhig?0:Math.sin(t*v)*(.035+a*weich(froh[k]||0))};wieg('haengematte',.3,.0017);
   {const b=netz.schaukel?.userData.b,soll=.035+schwung;if(b){weit+=Math.sign(soll-weit)*Math.min(Math.abs(soll-weit),dt*.28);b.rotation.x=ruhig?0:Math.sin(t*.0023)*weit}}
   if(nacht!==nachts){nachts=nacht;fensterglas.emissiveIntensity=1.6*nacht;lampionMat.color.setScalar(.86+.55*nacht);for(const[l,o]of lichter){l.visible=nacht>.05;l.material.opacity=o*nacht}}
   if(netz.schafe?.visible)for(const o of schafe){const f=froh.schafe||0;let kopf=.95;
    if(ruhig||nacht>.5)kopf=.35;else if(f>0)kopf=-.35;else if(o.ziel){const dx=o.ziel[0]-o.x,dz=o.ziel[1]-o.z,d=Math.hypot(dx,dz),w=Math.atan2(dx,dz);let e=(w-o.w+Math.PI*3)%(Math.PI*2)-Math.PI;o.w+=Math.sign(e)*Math.min(Math.abs(e),dt*2.2);kopf=.15;if(Math.abs(e)<.5){const s=Math.min(d,dt*.42);o.x+=dx/d*s;o.z+=dz/d*s;o.g.position.set(o.x,Math.abs(Math.sin(t*.009))*.03,o.z)}if(d<.05||!platz(o.x,o.z)){o.ziel=null;o.ruhe=5+o.r()*9}}
    else if((o.ruhe-=dt)<0)for(let n=0;n<8&&!o.ziel;n++){const x=o.x+(o.r()-.5)*6,z=o.z+(o.r()-.5)*6,a=schafe.find(q=>q!==o);if(platz(x,z)&&Math.hypot((a.ziel??[a.x])[0]-x,(a.ziel??[0,a.z])[1]-z)>1.3&&sicht(o.x,o.z,x,z))o.ziel=[x,z]}
    if(o.ruhe<-1)o.ruhe=2;o.g.rotation.y=o.w;const k=kopf>.9&&!ruhig?kopf+Math.sin(t*.006+o.w)*.12:kopf;o.kopf.rotation.x+=(k-o.kopf.rotation.x)*Math.min(1,dt*4);o.kopf.position.y=.66-.26*Math.max(0,o.kopf.rotation.x)}}}}
