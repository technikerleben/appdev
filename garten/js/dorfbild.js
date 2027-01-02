/* Das Dorf hinter dem Zaun als Bild: erst grau und verwildert, mit jeder gebauten Stufe (dorf.js) bunter. Reine Kulisse, niemand läuft hin.
   Es liegt hinter Villa und Orangerie, x von -10 bis 20 und z unter -11. Jede Stufe ist ein einziges Netz mit Farben je Ecke, das spart Zeichenaufrufe. */
import * as T from '../lib/grafik.js';
import {Satz,V,kiste,kugel,rng,rohr,toon,tusche} from './zeichnen.js';
const Y=-.3,stoff=toon(0xffffff,{vertexColors:true}),c=new T.Color();
/* Mitte des Blicks, Breite und Höhe des Ausschnitts, Blickrichtung der Kamera */
export const SICHT={wiese:[1.9,.4,-15.2,12.5,6.5,.12],haeuser:[1,.8,-19.9,16,9,.16],garten:[12,.5,-15.3,10.5,7.5,-.12],platz:[2.5,.7,-18.6,11.5,8,.2],muehle:[17.4,2,-22.4,10,8.6,.3],wind:[-8.3,4.2,-17,8,12.6,.25]};
export const BRETT=[5.35,18.55];
/* Alle Formen eines Satzes in ein Netz, dazu die Tuschelinie */
function malen(s,ziel,linie=true){const l=[];for(const[f,gs]of s.l){c.set(f);for(const g of gs){const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([c.r,c.g,c.b],i*3);g.setAttribute('color',new T.Float32BufferAttribute(a,3));l.push(g)}}
 const g=T.mergeGeometries(l);ziel.add(new T.Mesh(g,stoff));if(linie)ziel.add(new T.Mesh(g,tusche));return ziel}
/* Dreieckiger Giebel, liegt auf y = 0 */
function giebel(w,h,d){const a=w/2,b=d/2,p=[-a,0,b,a,0,b,0,h,b,a,0,-b,-a,0,-b,0,h,-b],g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(12),2));g.computeVertexNormals();return g}
/* Zeichnet um einen gedrehten Platz herum: setz(form, farbe, x, y, z, rx, ry, rz) */
const platz=(s,x,z,ry=0)=>(g,f,a=0,y=0,b=0,rx=0,ry2=0,rz=0)=>{const q=new T.Matrix4().makeRotationY(ry),h=(g.index?g.toNonIndexed():g.clone()).applyMatrix4(new T.Matrix4().makeRotationZ(rz)).applyMatrix4(new T.Matrix4().makeRotationX(rx)).applyMatrix4(new T.Matrix4().makeRotationY(ry2)).applyMatrix4(new T.Matrix4().makeTranslation(a,y,b)).applyMatrix4(q);s.add(h,f,x,Y,z)};

/* Häuser [x, z, Drehung, Breite, Tiefe, Wandhöhe, Farbe, Stufe, ab der es bunt ist] */
const HAEUSER=[[-4.7,-18,.85,2.9,2.5,2.1,0xe8937a,1],[-3.1,-22.6,.45,3,2.6,2.5,0xf0cb6c,2],[1.3,-24.9,.05,3.6,2.8,2.7,0xf6ecd2,1],[5.7,-24.3,-.25,2.8,2.5,2.2,0x8fc0c8,3],[8.9,-20.9,-.75,2.9,2.5,2.4,0xd77f8e,2],[-8.3,-22.2,.7,2.8,2.5,2.2,0xaecb8c,3],[10.1,-25.4,-.4,2.9,2.5,2.1,0xc7a5d1,3]];
const SCHULE=[13.4,-20.1,-.35];
function haus(s,fenster,[x,z,ry,w,d,h,farbe],bunt,turm){const p=platz(s,x,z,ry),wand=bunt?farbe:0xb7ab94,dach=bunt?0xc4523a:0x85756a,holz=bunt?0xfff6e0:0x8d7f6c,k=1.05,l=Math.hypot(w/2+.25,k)+.05,n=Math.atan2(k,w/2);
 p(kiste(w+.16,.3,d+.16),bunt?0xc9b38c:0x94886f,0,.1,0);p(kiste(w,h,d),wand,0,h/2,0);p(giebel(w,k,d),wand,0,h,0);
 for(const q of[-1,1])p(kiste(l,.13,d+.5),dach,q*(w/4+.07),h+k/2+.02,0,0,0,-q*n);
 p(kiste(.34,.9,.34),bunt?0xb8613f:0x7f7164,w*.24,h+1,-d*.2);
 p(kiste(.62,1.25,.08),bunt?0x3f6b56:0x6f6253,0,.72,d/2+.03);p(kiste(.8,.1,.2),holz,0,1.42,d/2+.05);
 for(const q of[-1,1]){p(kiste(.66,.72,.06),holz,q*w*.32,1.35,d/2+.02);fenster(.5,.56,q*w*.32,1.35,d/2+.06,x,z,ry);if(bunt)for(const e of[-1,1])p(kiste(.2,.72,.05),0x3f6b56,q*w*.32+e*.43,1.35,d/2+.04);
  /* Seitenfenster */const e=q*(w/2+.02);p(kiste(.06,.72,.66),holz,e,1.35,0)}
 p(kiste(.5,.5,.06),holz,0,h+.28,d/2+.02);fenster(.34,.34,0,h+.28,d/2+.06,x,z,ry);
 if(!bunt){/* Flecken im Putz und ein Loch im Dach */p(kiste(.5,.34,.03),0x9a8c74,-w*.12,h-.35,d/2+.02);p(kiste(.4,.5,.03),0x9a8c74,w*.42,.5,d/2+.02)}
 if(turm){p(kiste(.9,1.5,.9),wand,0,h+1.45,-.1);p(new T.ConeGeometry(.85,1.1,4),dach,0,h+2.75,-.1,0,Math.PI/4);p(rohr(.28,.28,.06,18),0xfff6e0,0,h+1.65,.38,Math.PI/2);p(kiste(.04,.22,.04),0x2e2013,0,h+1.74,.43);p(kiste(.16,.04,.04),0x2e2013,.07,h+1.65,.43)}}

/* Flache Flecken am Boden: l = [[x, z, Radius]] */
const fleck=(s,f,l,y=.02)=>l.forEach(([x,z,r],i)=>s.add(new T.CircleGeometry(r,18).rotateX(-Math.PI/2),f,x,Y+y+i*.0006,z));
const reihe=(a,b,n,r)=>Array.from({length:n},(_,i)=>{const u=i/(n-1);return[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,r]});
const linde=(s,x,z,k)=>{const p=platz(s,x,z);p(rohr(.16*k,.26*k,1.9*k,9),0x7a5636,0,.9*k,0);[[0,2.7,0,1.15,0x7fa83f],[.75,2.35,.2,.75,0x6c9a3c],[-.7,2.4,-.1,.8,0x8db548],[.1,2.3,.7,.75,0x93bb4e],[0,3.45,0,.7,0x9cc255]].forEach(([a,b,e,r,f])=>p(kugel(r*k,10),f,a*k,b*k,e*k))};
const bank=(s,x,z,ry)=>{const p=platz(s,x,z,ry);p(kiste(1.1,.07,.36),0x9a6236,0,.42,0);p(kiste(1.1,.3,.06),0x9a6236,0,.68,-.18);for(const q of[-.42,.42])p(kiste(.08,.42,.34),0x3f6b56,q,.21,0)};
function stand(s,x,z,ry,f,ware){const p=platz(s,x,z,ry);for(const a of[-.75,.75])for(const b of[-.4,.4])p(rohr(.035,.035,1.75,6),0x7d4c28,a,.87,b);p(kiste(1.55,.5,.8),0x9a6236,0,.4,0);for(let i=0;i<6;i++)p(kiste(.28,.06,1.1),i%2?0xfff6e0:f,-.7+i*.28,1.8,.05,.28);ware.forEach((w,i)=>{for(let k=0;k<4;k++)p(kugel(.11,7),w,-.55+i*.36+(k%2)*.14,.72,-.14+(k>>1)*.2)})}
/* Ein Mensch, rund 1,1 hoch */
function mensch(hemd,haar,hose,k=1){const s=new Satz();for(const q of[-.09,.09])s.add(rohr(.07,.08,.42,7),hose,q,.2,0);s.add(rohr(.14,.2,.48,10),hemd,0,.62,0).add(kugel(.16,9),0xe8b48c,0,.99,0).add(kugel(.17,9),haar,0,1.03,-.045);for(const q of[-.2,.2])s.add(rohr(.045,.045,.36,6),hemd,q,.64,0);const g=malen(s,new T.Group());g.scale.setScalar(k);return g}

/* schein wie im Vorgarten. Ergebnis: zeig(stufen, fest, brett, neues), bewege(t, dt, nacht, ruhig), netz */
export function dorfBild(szene,schein){const welt=new T.Group(),r=rng(71);szene.add(welt);
 /* Fenster leuchten abends, in jedem zweiten Haus brennt Licht */
 const hellM=new T.MeshBasicNodeMaterial({color:0x5d7480}),dunkelM=new T.MeshBasicNodeMaterial({color:0x5d7480}),scheiben=[[],[]];
 const fenster=(w,h,a,y,b,x,z,ry)=>{const g=kiste(w,h,.04).toNonIndexed().applyMatrix4(new T.Matrix4().makeTranslation(a,y,b)).applyMatrix4(new T.Matrix4().makeRotationY(ry)).applyMatrix4(new T.Matrix4().makeTranslation(x,Y,z));scheiben[r()<.65?0:1].push(g)};
 const gruppe=(f,linie)=>{const s=new Satz(),g=new T.Group();f(s);malen(s,g,linie);welt.add(g);return g};
 /* vor[id][n] ist zu sehen, solange weniger als n Stufen stehen, stufe[id][n] ab n Stufen */
 const stufe={wiese:[],haeuser:[],garten:[],platz:[],muehle:[],wind:[]},vor={wiese:[],haeuser:[],garten:[],platz:[],muehle:[],wind:[]},ab=(id,n,g)=>((stufe[id][n]??=[]).push(g),g),bis=(id,n,g)=>((vor[id][n]??=[]).push(g),g);

 /* ---------- Was immer da ist: Wege, Zaun, Schule ---------- */
 gruppe(s=>{fleck(s,0xc9a873,[...reihe([8.2,-11.2],[6,-16.3],12,.62),...reihe([5,-19],[12,-18],12,.6),...reihe([12,-18],[16.6,-20.6],8,.55),...reihe([-.6,-18.6],[-3.4,-17.6],5,.55),...reihe([1.5,-21],[1.3,-23.2],4,.55)]);
  fleck(s,0x8b9c4c,HAEUSER.concat([[...SCHULE]]).map(([x,z])=>[x,z,2.35]),.012)},false);
 gruppe(s=>{/* Zaun hinter der Orangerie, mit Gartentor */for(let x=-1.6;x<18;x+=.42){if(Math.abs(x-8.3)<.75)continue;s.add(kiste(.13,.78,.05),0xefe3c6,x,Y+.44,-11.2)}for(const[a,b]of[[-1.8,7.6],[9,18]])for(const y of[.28,.6])s.add(kiste(b-a,.07,.05),0xd9c9a4,(a+b)/2,Y+y,-11.24);for(const x of[7.55,9.05])s.add(kiste(.16,1.05,.16),0x9a6236,x,Y+.52,-11.2).add(kugel(.11,8),0xe0b54a,x,Y+1.13,-11.2);
  /* Büsche am Rand */for(let i=0;i<22;i++){const u=i/21,x=-10+u*31,z=-27.5-Math.sin(u*Math.PI)*1.6+r()*.8,k=.8+r()*.7;s.add(kugel(k,9).scale(1,.8,1),[0x6c8f42,0x7d9c4a,0x5f8440][i%3],x,Y+.3,z)}});
 gruppe(s=>haus(s,fenster,[...SCHULE,4,2.8,2.5,0xd99a6b],true,true));

 /* ---------- Häuser ---------- */
 HAEUSER.forEach((h,i)=>{const echt=fenster,leer=()=>{};bis('haeuser',h[7],gruppe(s=>haus(s,echt,h,false)));ab('haeuser',h[7],gruppe(s=>{haus(s,leer,h,true);/* Busch vor der Tür */const p=platz(s,h[0],h[1],h[2]);for(const q of[-1,1])p(kugel(.32,8),0x6c9a3c,q*(h[3]/2-.3),.25,h[4]/2+.35)}));
  ab('haeuser',3,gruppe(s=>{const p=platz(s,h[0],h[1],h[2]);for(const q of[-1,1]){p(kiste(.72,.14,.2),0x9a6236,q*h[3]*.32,.9,h[4]/2+.14);for(let k=0;k<4;k++)p(kugel(.1,6),[0xe0402f,0xf7f2e4,0xf0a22e,0xe884a8][(k+i)%4],q*h[3]*.32-.24+k*.16,1.03,h[4]/2+.16)}}))});
 for(const[l,m]of[[scheiben[0],hellM],[scheiben[1],dunkelM]])if(l.length)welt.add(new T.Mesh(T.mergeGeometries(l),m));

 /* ---------- Bienenwiese: links und rechts vom Weg ---------- */
 const streu=(n,sx,ex)=>{const l=[];while(l.length<n){const x=sx+r()*(ex-sx),z=-12.1-r()*3.3,u=Math.max(0,Math.min(1,(-11.2-z)/5.1));if(Math.abs(x-(8.2-2.2*u))>.85)l.push([x,z])}return l};
 const halm=new T.ConeGeometry(.035,.5,4).translate(0,.25,0),bluete=kugel(.095,6).scale(1,.75,1),weiss=toon(0xffffff,{}),M=new T.Matrix4();
 const viele=(geo,l,farbe,y,k=()=>1)=>{const m=new T.InstancedMesh(geo,weiss,l.length);l.forEach(([x,z],i)=>{const q=k(i);m.setMatrixAt(i,M.makeScale(q,q,q).setPosition(x,Y+y*q,z));m.setColorAt(i,c.set(farbe(i)))});m.frustumCulled=false;const g=new T.Group();g.add(m);welt.add(g);return g};
 gruppe(s=>fleck(s,0xb3a862,[[-2.4,-13.7,1.9],[.2,-13.9,1.9],[2.8,-13.6,1.9],[4.9,-13.1,1.6]],.008),false);
 viele(halm,streu(150,-4,8.9),i=>[0xb9a95a,0xa39a50,0xc4b36a][i%3],0,i=>.7+i%5*.12);
 [[130,-3.5,6.4,[0xe0402f,0x4a6fd0,0xe0402f,0xf7f2e4]],[150,-4,8.9,[0xf7f2e4,0xf2b62e,0x4a6fd0,0xe884a8]],[260,-4.4,8.9,[0xe0402f,0xf2b62e,0x4a6fd0,0xa277cc,0xf7f2e4,0xe884a8]]].forEach(([n,a,b,f],i)=>{const l=streu(n,a,b),k=j=>.85+j%4*.14;ab('wiese',i+1,viele(halm,l,j=>[0x6c9a3c,0x7fae45][j%2],0,k));ab('wiese',i+1,viele(bluete,l,j=>f[j%f.length],.53,k))});
 ab('wiese',1,gruppe(s=>fleck(s,0x8fb04a,[[-2.4,-13.7,2],[.2,-13.9,2],[2.8,-13.6,2],[4.9,-13.1,1.7]],.014),false));
 ab('wiese',2,gruppe(s=>{const p=platz(s,-.6,-15.3,.15);for(const q of[-.62,.62])p(kiste(.12,1.7,.3),0x7d4c28,q,.85,0);p(kiste(1.3,1.25,.26),0xc79a5e,0,.95,0);for(const q of[-1,1])p(kiste(.95,.1,.5),0xb8613f,q*.38,1.78,0,0,0,-q*.42);
  for(let i=0;i<5;i++)for(let j=0;j<5;j++)if((i+j)%3)p(rohr(.075,.075,.04,8),[0x5a3823,0x8a5f33,0xe6c890][(i*2+j)%3],-.48+i*.24,.48+j*.23,.14,Math.PI/2)}));
 ab('wiese',3,gruppe(s=>{bank(s,4.1,-15.2,-.1);const p=platz(s,-3.6,-14.9);for(let i=0;i<2;i++){p(kiste(.6,.7,.5),[0xf0cb6c,0x8fc0c8][i],i*.95,.5,0);p(kiste(.7,.08,.6),0x9a6236,i*.95,.89,0);p(kiste(.3,.05,.05),0x2e2013,i*.95,.28,.26)}}));
 const bienen=new T.InstancedMesh(kugel(.045,6),new T.MeshBasicNodeMaterial({color:0xffffff}),22);bienen.frustumCulled=false;for(let i=0;i<22;i++)bienen.setColorAt(i,c.set(i%3?0xe8a51e:[0xffffff,0xf0852e,0x7fb0e8][(i/3|0)%3]));{const g=new T.Group();g.add(bienen);welt.add(g);ab('wiese',3,g)}

 /* ---------- Dorfplatz ---------- */
 const[PX,PZ]=[2.5,-18.6];
 bis('platz',1,gruppe(s=>{fleck(s,0xa98a5e,[[PX,PZ,3.1],[PX-1.6,PZ+.7,1.9],[PX+1.8,PZ-.5,1.9]]);fleck(s,0x8a9aa0,[[PX-1.2,PZ+1,.75],[PX+1.4,PZ-.6,.9],[PX+.3,PZ+1.9,.45]],.03);s.add(rohr(.34,.42,.35,10),0x8a6a4c,PX,Y+.17,PZ).add(rohr(.3,.3,.03,10),0xcbb083,PX,Y+.35,PZ)},false));
 ab('platz',1,gruppe(s=>{for(let k=0;k<4;k++)s.add(new T.RingGeometry(k*.8+.02,k*.8+.78,36,1).rotateX(-Math.PI/2),k%2?0xd3a07c:0xe2c19a,PX,Y+.03,PZ)},false));
 ab('platz',1,gruppe(s=>{linde(s,PX,PZ,1);s.add(rohr(.78,.82,.26,18),0xc9b38c,PX,Y+.14,PZ).add(rohr(.7,.7,.03,18),0x5a3823,PX,Y+.28,PZ)}));
 const LATERNEN=[[PX-2.5,PZ+1.5],[PX+2.5,PZ+1.3],[PX-2.2,PZ-1.9],[PX+2.3,PZ-1.8]],lichtM=new T.MeshBasicNodeMaterial({color:0xf3ead2}),lichter=[];
 ab('platz',2,gruppe(s=>{bank(s,PX-1.9,PZ+.1,Math.PI/2);bank(s,PX+1.9,PZ+.2,-Math.PI/2);bank(s,PX,PZ-1.9,0);for(const[x,z]of LATERNEN)s.add(rohr(.045,.07,2,8),0x3f6b56,x,Y+1,z).add(new T.ConeGeometry(.24,.2,6),0x3f6b56,x,Y+2.33,z);for(const[x,z]of[[PX-1.1,PZ+2.5],[PX+1.1,PZ+2.5]]){s.add(rohr(.3,.22,.4,10),0xc8683f,x,Y+.22,z);for(let k=0;k<5;k++)s.add(kugel(.14,7),k%2?0xe0402f:0xf7f2e4,x+Math.cos(k*1.26)*.17,Y+.52,z+Math.sin(k*1.26)*.17)}}));
 {const g=new T.Group();for(const[x,z]of LATERNEN){const m=new T.Mesh(kugel(.15,8),lichtM);m.position.set(x,Y+2.12,z);const l=schein(0xffc06a,1.7,x,Y+2.12,z);g.add(m,l);lichter.push(l)}welt.add(g);ab('platz',2,g)}
 ab('platz',3,gruppe(s=>{stand(s,PX-3.7,PZ-.9,1.05,0xd6402b,[0xd6402b,0x6f9a3a,0xf0a22e,0x6b3f8c]);stand(s,PX+3.5,PZ-2.4,-.7,0x3f7f9c,[0xf2c230,0xd6402b,0x6f9a3a,0xe884a8]);stand(s,PX-1.7,PZ-3.5,.3,0xe0a02e,[0x6f9a3a,0xf7f2e4,0xd6402b,0xf0852e])}));

 /* ---------- Schulgarten ---------- */
 const[GX,GZ]=[12,-15.1];
 gruppe(s=>s.add(kiste(6,.04,3.6),0x8a6a45,GX,Y+.02,GZ),false);
 bis('garten',1,viele(halm,Array.from({length:90},()=>[GX-2.8+r()*5.6,GZ-1.6+r()*3.2]),i=>[0x8a9a4a,0xa39a50,0x6f8a3e][i%3],0,i=>.8+i%4*.3));
 ab('garten',1,gruppe(s=>{const latte=(x,z,q)=>s.add(kiste(q?.04:.12,.55,q?.12:.04),0xfff6e0,x,Y+.3,z);for(let x=GX-3;x<=GX+3.01;x+=.33){latte(x,GZ-1.85,0);if(Math.abs(x-GX)>.5)latte(x,GZ+1.85,0)}for(let z=GZ-1.7;z<=GZ+1.8;z+=.33){latte(GX-3.05,z,1);latte(GX+3.05,z,1)}
  [[-2.05,.9],[-.7,.9],[.9,.9],[2.2,.9]].forEach(([a,b],i)=>{const x=GX+a,z=GZ+b;s.add(kiste(1.05,.28,1.1),0x9a6236,x,Y+.15,z).add(kiste(.95,.06,1),0x5a3823,x,Y+.28,z);for(let j=0;j<6;j++){const u=x-.3+j%3*.3,v=z-.22+(j/3|0)*.45;if(i===0)s.add(kugel(.14,8).scale(1,.7,1),0x9cc255,u,Y+.36,v);else if(i===1){s.add(new T.ConeGeometry(.1,.34,5),0x6c9a3c,u,Y+.45,v)}else if(i===2){s.add(rohr(.02,.02,.7,5),0x7d4c28,u,Y+.6,v).add(kugel(.13,7),0x5a8a3c,u,Y+.66,v).add(kugel(.07,6),0xd6402b,u+.08,Y+.55,v+.1)}else s.add(kugel(.1,6),[0xf0a22e,0xe884a8][j%2],u,Y+.45,v).add(rohr(.02,.02,.3,5),0x5a8a3c,u,Y+.3,v)}})}));
 ab('garten',2,gruppe(s=>{const p=platz(s,GX+2.05,GZ-.95,-.1);p(kiste(1.3,1.25,1),0x6fa08f,0,.63,0);for(const q of[-1,1])p(kiste(.82,.09,1.2),0xb8613f,q*.36,1.45,0,0,0,-q*.45);p(giebel(1.3,.3,1),0x6fa08f,0,1.25,0);p(kiste(.5,.9,.05),0xfff6e0,0,.47,.52);s.add(rohr(.25,.22,.6,12),0x4b6f78,GX+1,Y+.3,GZ-1.2);
  /* Vogelscheuche */const v=platz(s,GX+.15,GZ+.75);v(rohr(.035,.035,1.5,6),0x7d4c28,0,.75,0);v(kiste(1,.06,.06),0x7d4c28,0,1,0);v(rohr(.14,.24,.55,8),0x4a6fd0,0,.88,0);v(kugel(.17,8),0xe6c890,0,1.35,0);v(rohr(.28,.3,.04,12),0x7d4c28,0,1.48,0);v(rohr(.13,.17,.18,10),0x7d4c28,0,1.58,0)}));
 const glasM=new T.MeshBasicNodeMaterial({color:0xd6ecdc,transparent:true,opacity:.4,side:T.DoubleSide,depthWrite:false});
 ab('garten',3,gruppe(s=>{const[x,z,w,d,h]=[GX-1.55,GZ-.95,2.1,1.35,1],R=0x3f6b56,st=(a,b)=>s.stab([x+a[0],Y+a[1],z+a[2]],[x+b[0],Y+b[1],z+b[2]],.035,R);s.add(kiste(w,.24,d),0xb8613f,x,Y+.12,z);
  for(let i=0;i<4;i++){const a=-w/2+i*w/3;for(const q of[-1,1]){st([a,.2,q*d/2],[a,h,q*d/2]);st([a,h,q*d/2],[a,h+.55,0])}}st([-w/2,h+.55,0],[w/2,h+.55,0]);for(const q of[-1,1])st([-w/2,h,q*d/2],[w/2,h,q*d/2]);for(const q of[-1,1])for(let i=0;i<5;i++)s.add(kugel(.15,7),i%2?0x5a8a3c:0x7fae45,x-.8+i*.4,Y+.42,z+q*.3).add(kugel(.07,6),0xd6402b,x-.7+i*.4,Y+.55,z+q*.33)}));
 {const g=new T.Group(),l=[[2.1,.78,0,Y+.62,.675,0],[2.1,.78,0,Y+.62,-.675,0]];for(const[w,h,x,y,z]of l){const m=new T.Mesh(new T.PlaneGeometry(w,h),glasM);m.position.set(GX-1.55+x,y,GZ-.95+z);g.add(m)}for(const q of[-1,1]){const m=new T.Mesh(new T.PlaneGeometry(2.1,.87),glasM);m.position.set(GX-1.55,Y+1.275,GZ-.95+q*.3375);m.rotation.x=-q*.887;g.add(m)}welt.add(g);ab('garten',3,g)}

 /* ---------- Mühle ---------- */
 const[MX,MZ]=[17.2,-23.6];
 gruppe(s=>s.add(kugel(3.6,16).scale(1,.2,1),0x94a653,MX,Y-.1,MZ),false);
 const turm=(s,putz,dach,tuer)=>{s.add(rohr(1,1.5,3.9,14),putz,MX,Y+2.4,MZ).add(rohr(1.5,1.55,.4,14),0xa39479,MX,Y+.6,MZ).add(kiste(.7,1.2,.3),tuer,MX,Y+1.15,MZ+1.38,-.12);for(const y of[2.5,3.5])s.add(kiste(.4,.5,.12),0x4c5f66,MX,Y+y,MZ+1.57-y*.128,-.12);if(dach)s.add(new T.ConeGeometry(1.25,1.3,14),dach,MX,Y+5,MZ)};
 bis('muehle',1,gruppe(s=>{turm(s,0xa79c86,0,0x6f6253);/* Nur noch Sparren statt einer Haube */for(let i=0;i<6;i++){const a=i*1.05;s.stab([MX+Math.cos(a)*1,Y+4.3,MZ+Math.sin(a)*1],[MX+Math.cos(a)*.15,Y+5+(i%3)*.16,MZ+Math.sin(a)*.15],.05,0x6f5a42)}s.stab([MX+1.6,Y+.5,MZ+1.3],[MX+2.9,Y+.6,MZ+1.9],.06,0x6f5a42).stab([MX+1.9,Y+.5,MZ+1.9],[MX+2.8,Y+.55,MZ+1.2],.05,0x6f5a42)}));
 ab('muehle',1,gruppe(s=>turm(s,0xfbf3e0,0xc4523a,0x3f6b56)));
 const fluegel=new T.Group();fluegel.position.set(MX,Y+4.1,MZ+1.45);welt.add(fluegel);{const s=new Satz();s.add(rohr(.16,.16,.7,10),0x7d4c28,0,0,-.2,Math.PI/2).add(kugel(.2,9),0xe0b54a,0,0,.18);for(let i=0;i<4;i++){const a=i*Math.PI/2+.5,d=(u,v)=>[Math.cos(a)*u-Math.sin(a)*v,Math.sin(a)*u+Math.cos(a)*v,.05];s.stab([0,0,.05],d(2.9,0),.055,0x7d4c28).stab(d(.7,.55),d(2.85,.55),.03,0x7d4c28);for(let k=0;k<7;k++)s.stab(d(.7+k*.358,0),d(.7+k*.358,.55),.025,0x7d4c28);const[x,y]=d(1.78,.28);s.add(kiste(2.1,.5,.03),0xfff6e0,x,y,.02,0,0,a)}malen(s,fluegel)}ab('muehle',2,fluegel);
 {const l=[];for(let i=0;i<9;i++)for(let j=0;j<22;j++)l.push([MX-1+j*.17+r()*.06,MZ+3.1+i*.3+r()*.08]);ab('muehle',3,viele(new T.ConeGeometry(.07,.75,4).translate(0,.37,0),l,i=>[0xe6b94a,0xd9a63a,0xf0cb6c][i%3],0,i=>.85+i%4*.08));ab('muehle',3,gruppe(s=>{for(const[x,z]of[[-1.5,1.9],[-1.95,1.6],[-1.75,2.25]])s.add(kugel(.26,8).scale(1,1.2,1),0xe6d3a4,MX+x,Y+.75,MZ+z)}))}

 /* ---------- Windrad mit Stromspeicher ---------- */
 const[WX,WZ]=[-9.2,-17.6],NABE=7.6;
 gruppe(s=>fleck(s,0xc9a873,[...reihe([-5.9,-16.6],[-7.6,-16],4,.5),[WX+1.4,WZ+1.9,1]]),false);
 /* Das alte Aggregat knattert, bis sich der Rotor dreht */
 bis('wind',2,gruppe(s=>{const p=platz(s,WX+1.9,WZ+1.9,.25);p(kiste(1.5,.8,.85),0x8f7a3c,0,.55,0);p(kiste(1.6,.12,.95),0x5f5a50,0,.1,0);p(kiste(.5,.45,.04),0x4a4640,-.35,.6,.44);p(kiste(.28,.28,.04),0xd6402b,.42,.68,.44);p(rohr(.06,.06,.7,7),0x4a4640,.45,1.25,-.15);p(rohr(.24,.24,.6,12),0x7a4a3a,-1.3,.3,.1)}));
 bis('wind',1,gruppe(s=>{for(const[x,z]of[[-.9,-.9],[.9,-.9],[-.9,.9],[.9,.9]])s.add(kiste(.08,.6,.08),0xd6402b,WX+x,Y+.3,WZ+z)}));
 ab('wind',1,gruppe(s=>{s.add(rohr(1.05,1.15,.28,18),0xcfc8b6,WX,Y+.14,WZ).add(rohr(.16,.36,NABE,14),0xfbf7ea,WX,Y+NABE/2,WZ).add(rohr(.345,.36,.35,14),0x3f6b56,WX,Y+.45,WZ).add(kiste(.34,.75,.1),0x3f6b56,WX,Y+.95,WZ+.32)}));
 ab('wind',2,gruppe(s=>s.add(kiste(.5,.5,1.15),0xfbf7ea,WX,Y+NABE,WZ+.1).add(kiste(.52,.12,1.17),0xd6402b,WX,Y+NABE,WZ+.1)));
 const rotor=new T.Group();rotor.position.set(WX,Y+NABE,WZ+.82);welt.add(rotor);{const s=new Satz();s.add(kugel(.24,10),0xfbf7ea,0,0,0);for(let i=0;i<3;i++){const a=i*Math.PI*2/3+.3,d=(u,v,w=0)=>[Math.cos(a)*u-Math.sin(a)*v,Math.sin(a)*u+Math.cos(a)*v,w];
  /* Ein flacher Kegel, mit der Spitze nach außen */s.add(new T.ConeGeometry(.2,2.7,8).scale(1,1,.3).translate(0,1.4,0),0xfbf7ea,0,0,0,0,0,a-Math.PI/2);const[x,y]=d(2.45,0);s.add(kiste(.2,.11,.07),0xd6402b,x,y,0,0,0,a)}malen(s,rotor)}ab('wind',2,rotor);
 /* Stromspeicher: ein Schrank auf Sockel, die Leuchten zeigen, wie voll er ist */
 const ladeM=new T.MeshBasicNodeMaterial({color:0x7fd06a});
 ab('wind',3,gruppe(s=>{const p=platz(s,WX+2.2,WZ+1.9,.25);p(kiste(2.5,.16,1.25),0xcfc8b6,0,.08,0);p(kiste(2.2,1.3,.95),0xfbf7ea,0,.8,0);p(kiste(2.3,.1,1.05),0x3f6b56,0,1.5,0);for(const q of[-.72,0,.72])p(kiste(.6,1,.04),0xdfe6dc,q,.78,.48);for(const q of[-.72,0])for(let k=0;k<4;k++)p(kiste(.4,.035,.03),0x7f8f88,q,.45+k*.1,.51);p(new T.ConeGeometry(.13,.3,3),0xf2b62e,0,1.05,.51,0,0,Math.PI)}));
 {const g=new T.Group(),h=new T.Group();h.position.set(WX+2.2,Y,WZ+1.9);h.rotation.y=.25;for(let k=0;k<4;k++){const m=new T.Mesh(kiste(.34,.12,.04),ladeM);m.position.set(.72,.48+k*.18,.52);h.add(m)}g.add(h);welt.add(g);ab('wind',3,g)}

 /* ---------- Alles fertig: Wimpel über dem Platz ---------- */
 const fest=gruppe(s=>{const bunt=[0xe0402f,0xf2b62e,0x3f7f9c,0xe884a8,0x6f9a3a];LATERNEN.forEach(([x,z],i)=>{for(const[a,b,n]of[[PX,PZ,9]]){const o=u=>[x+(a-x)*u,Y+2.5+1.1*u-1.1*u*(1-u),z+(b-z)*u];for(let k=0;k<n;k++){s.stab(o(k/n),o((k+1)/n),.012,0x3a2817);const[q,y,w]=o((k+.5)/n);s.add(new T.ConeGeometry(.11,.26,3),bunt[(k+i)%5],q,y-.14,w,Math.PI)}}})});

 /* ---------- Leute: je mehr gebaut ist, desto mehr sind unterwegs ---------- */
 const WEGE=[[[5.4,-17.2],[7.6,-12.6]],[[.2,-17],[-3,-16.4]],[[5.6,-19.6],[10.4,-18.5]],[[1.2,-21.4],[1.4,-22.9]],[[.4,-20.3],[4.7,-20.7]],[[12.6,-17.7],[15.8,-20]],[[4.6,-16.1],[.9,-15.9]],[[13.4,-15.2],[10.7,-15.2]]];
 const leute=[[0xd6402b,0x6a3b22,0x44668a],[0x3f7f9c,0xe0b54a,0x5a3823],[0xf0a22e,0x2e2013,0x3f6b56],[0x8c6cc0,0xb9b2a4,0x4a3526],[0xe884a8,0x8a4a26,0x44668a],[0x6f9a3a,0x2e2013,0x5a3823],[0xfff6e0,0xc46a2e,0x8f4a26],[0xf2c230,0x6a3b22,0x3f7f9c]].map((f,i)=>{const g=mensch(...f,i===5||i===7||i===1?.72:.95);g.visible=false;welt.add(g);return g});let menge=0;

 /* ---------- Anschlagbrett vor der Terrasse ---------- */
 const brett=new T.Group();{const s=new Satz();for(const q of[-.62,.62])s.add(kiste(.1,1.75,.1),0x7d4c28,q,.87,0);s.add(kiste(1.4,.85,.07),0xc79a5e,0,1.15,0);for(const q of[-1,1])s.add(kiste(.9,.07,.42),0xb8613f,q*.4,1.85,0,0,0,-q*.35);
  [[-.4,1.3,0xfff6e0,.06],[.05,1.2,0xf6dd8c,-.05],[.43,1.32,0xfff6e0,.04],[-.25,.93,0xcfe3c0,-.07],[.33,.92,0xf3c6b4,.08]].forEach(([x,y,f,d])=>s.add(kiste(.32,.3,.02),f,x,y,.045,0,0,d).add(kugel(.025,5),0xd6402b,x,y+.11,.06));malen(s,brett);brett.position.set(BRETT[0],Y,BRETT[1]);brett.rotation.y=.95;szene.add(brett)}
 const ruf=schein(0xffd25a,2.6,BRETT[0],Y+1.2,BRETT[1]);ruf.visible=false;let rufen=false;

 let da={};
 return{welt,brett,zeig(n,alles,offen,neues){da=n;for(const id in stufe){stufe[id].forEach((l,k)=>l?.forEach(g=>g.visible=n[id]>=k));vor[id].forEach((l,k)=>l?.forEach(g=>g.visible=n[id]<k))}fest.visible=alles;menge=Math.ceil(Object.values(n).reduce((a,b)=>a+b,0)/2);brett.visible=offen;rufen=offen&&neues},
  bewege(t,dt,nacht,ruhig){const q=ruhig?0:t;
   hellM.color.set(0x5d7480).lerp(c.set(0xffcf78),nacht);/* Mit dem Windrad brennt in allen Häusern Licht */dunkelM.color.set(0x5d7480).lerp(c.set(da.wind>1?0xffcf78:0x1c2c34),nacht);lichtM.color.set(0xf3ead2).lerp(c.set(0xffdf9a),nacht);
   for(const l of lichter){l.visible=nacht>.05;l.material.opacity=.7*nacht}
   ruf.visible=rufen;if(rufen)ruf.material.opacity=ruhig?.6:.45+.3*Math.sin(t*.004);
   if(da.muehle>2&&!ruhig)fluegel.rotation.z-=dt*.55;if(da.wind>1&&!ruhig)rotor.rotation.z-=dt*.9;
   /* Abends gehen die meisten heim */
   leute.forEach((g,i)=>{g.visible=i<(nacht>.5?Math.min(menge,2):menge);if(!g.visible)return;const[a,b]=WEGE[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=l/.55,rast=4+i%3*2,p=(q/1000+i*3.7)%(2*(n+rast)),hin=p<n+rast,u=Math.min(1,(hin?p:p-n-rast)/n),geht=u<1,w=hin?u:1-u;
    g.position.set(a[0]+(b[0]-a[0])*w,Y+.03+(geht&&!ruhig?Math.abs(Math.sin(t*.008+i))*.05:0),a[1]+(b[1]-a[1])*w);const d=hin?1:-1;if(geht)g.rotation.y=Math.atan2((b[0]-a[0])*d,(b[1]-a[1])*d)});
   if(da.wiese>2){bienen.visible=nacht<.5;if(bienen.visible){for(let i=0;i<22;i++){const a=q*.0009*(1+i%4*.25)+i*1.9,x=-3.4+i*.58;bienen.setMatrixAt(i,M.makeTranslation(x+Math.sin(a)*.8,Y+.85+Math.sin(a*1.9+i)*.28,-13.7+Math.cos(a*1.3+i)*1.2))}bienen.instanceMatrix.needsUpdate=true}}}}}
