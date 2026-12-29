/* Das alte Gewächshaus – erste spielbare Ecke
   Aufbau: 1 Spielstand · 2 Bühne · 3 Welt · 4 Bewuchs · 5 Figur · 6 Licht · 7 Regeln · 8 Eingabe · 9 Schleife */
import * as T from '../lib/grafik.js';
import {V,rng,weich,toon,Satz,kiste,kugel,rohr,blattform,HERZ,ZIPFEL,dreh,haufen} from './zeichnen.js';
const {createPlant,painterly,commonIvy,apple,hydrangea,mergeGeometries}=T;

const $=i=>document.getElementById(i);
const ruhig=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- 1 Spielstand ---------- */
const FACH='gewaechshaus_ecke_1';
const frisch=()=>({tag:1,nacht:false,efeu:Array(6).fill('gruen'),gewarnt:Array(6).fill(false),riss:Array(6).fill(false),winde:[0,0],gabel:false,kompost:0,ton:true,tuer:false});
let st=frisch();
try{const a=JSON.parse(localStorage.getItem(FACH));if(a?.efeu?.length===6)st={...st,...a}}catch{}
const sichern=()=>{try{localStorage.setItem(FACH,JSON.stringify(st))}catch{}};

/* ---------- 2 Bühne ---------- */
const ren=new T.WebGPURenderer({antialias:true});
await ren.init();
ren.setPixelRatio(Math.min(devicePixelRatio,1.75));
ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFShadowMap;
$('welt').append(ren.domElement);
const scene=new T.Scene();scene.background=new T.Color();scene.fog=new T.Fog(0,30,60);
const cam=new T.PerspectiveCamera(28,1,1,120);

const F={wiese:0x9fae58,platte:0xd9b483,ziegel:0xb8613f,rahmen:0x4f7a68,holz:0x9a6236,erde:0x5a3823,stein:0xc9b38c,ton:0xc8683f,stahl:0xaab4b4};
const BLATT=[0x86ad45,0x6c9a3c,0xa3be57];

/* ---------- 3 Welt ---------- */
const LX=8,LZ=6,r=rng(11);
{const s=new Satz();
 /* Sockel, Rahmen */
 s.add(kiste(LX+.3,.3,LZ+.3),F.stein,LX/2,-.17,LZ/2);
 s.add(kiste(4.72,.7,.24),F.ziegel,2.36,.35,0).add(kiste(2,.7,.24),F.ziegel,7.1,.35,0).add(kiste(.24,.7,LZ+.2),F.ziegel,0,.35,LZ/2);
 s.add(kiste(4.76,.1,.36),F.stein,2.36,.74,0).add(kiste(2,.1,.36),F.stein,7.1,.74,0).add(kiste(.36,.1,LZ+.3),F.stein,0,.74,LZ/2);
 for(const x of[0,1.18,2.36,3.54,4.72,6.1,7.05,8])s.stab([x,x>4.7&&x<6.2?0:.7,0],[x,3.3,0],x>4.7&&x<6.2?.075:.05,F.rahmen);
 for(let i=1;i<=5;i++)s.stab([0,.7,i*1.2],[0,3.3,i*1.2],.05,F.rahmen);
 s.stab([0,2.05,0],[4.72,2.05,0],.045,F.rahmen).stab([6.1,2.05,0],[8,2.05,0],.045,F.rahmen).stab([0,2.05,0],[0,2.05,LZ],.045,F.rahmen);
 s.stab([0,3.3,0],[8,3.3,0],.07,F.rahmen).stab([0,3.3,0],[0,3.3,LZ],.07,F.rahmen);
 for(const x of[0,2.36,4.72,6.1,8]){const d=Math.min(x,2);if(d)s.stab([x,3.3,0],[x,3.3+d*.62,d],.045,F.rahmen)}
 for(const z of[2.4,4.8])s.stab([0,3.3,z],[2,4.54,z],.045,F.rahmen);
 s.stab([0,3.3,0],[2,4.54,2],.06,F.rahmen).stab([2,4.54,2],[8,4.54,2],.06,F.rahmen).stab([2,4.54,2],[2,4.54,LZ],.06,F.rahmen);
 /* Tür zum nächsten Flügel */
 s.add(kiste(1.3,.8,.1),F.holz,5.41,.42,.02).add(kiste(1.3,.12,.12),F.holz,5.41,2.65,.02).add(kiste(.1,2.6,.12),F.holz,4.86,1.32,.02).add(kiste(.1,2.6,.12),F.holz,5.96,1.32,.02).add(kiste(.06,1.8,.08),F.holz,5.41,1.7,.02).add(kiste(1.1,.06,.08),F.holz,5.41,1.75,.02).add(kugel(.07),0xe0b54a,5.8,1.1,.12);
 /* Beete */
 for(const z of[2.55,4.35]){for(const q of[-1,1])s.add(kiste(2.7,.42,.1),F.holz,3.1,.23,z+q*.6).add(kiste(.1,.42,1.25),F.holz,3.1+q*1.34,.23,z);s.add(kiste(2.6,.34,1.12),F.erde,3.1,.2,z)}
 /* Pflanztisch mit Töpfen, Regentonne */
 s.add(kiste(1.5,.1,.8),F.holz,7,.95,.75);for(const x of[6.35,7.65])for(const z of[.45,1.05])s.add(kiste(.1,.9,.1),F.holz,x,.47,z);
 for(const[x,y,z,k]of[[6.6,1,.65,.9],[7.05,1,.85,.7],[7.45,1,.6,1],[7.5,.03,2,1.3],[7.15,.03,2.5,.95]])s.add(rohr(.22*k,.15*k,.36*k),F.ton,x,y+.18*k,z).add(rohr(.25*k,.25*k,.09*k),F.ton,x,y+.36*k,z).add(rohr(.2*k,.2*k,.02),F.erde,x,y+.41*k,z);
 s.add(rohr(.48,.42,1.1,20),0x4b6f78,.8,.57,5.35);for(const y of[.3,.85])s.add(new T.TorusGeometry(.47,.035,6,24),F.rahmen,.8,y,5.35,Math.PI/2);
 /* Laterne an der Strebe */
 s.stab([4.72,4.54,2],[4.72,3.62,2],.015,F.rahmen).add(new T.ConeGeometry(.24,.18,4),F.rahmen,4.72,3.6,2,0,Math.PI/4);
 /* Villa */
 const v=new Satz();v.add(kiste(9,5,4),F.stein,0,2.5,0).add(kiste(2.2,8,2.2),F.stein,-4.6,4,.8).add(new T.ConeGeometry(2,2.4,4),F.ziegel,-4.6,9.2,.8,0,Math.PI/4);
 const dach=new T.ConeGeometry(6.9,2.6,4).rotateY(Math.PI/4);dach.scale(1,1,.5);v.add(dach,F.ziegel,0,6.3,0);
 const villa=v.bau(new T.Group());villa.position.set(-5.5,-.3,-6);villa.rotation.y=Math.PI/4;scene.add(villa);
 for(const x of[-2,0,2,3.8])for(const y of[1.6,3.7]){const w=new T.Mesh(kiste(.8,1.2,.1),fensterMat(r()<.6));w.position.set(x,y,2.03);villa.add(w)}
 s.bau(scene);
 const wiese=new T.Mesh(new T.CircleGeometry(60,40).rotateX(-Math.PI/2),toon(F.wiese));wiese.position.y=-.32;wiese.receiveShadow=true;scene.add(wiese);
 const pl=new T.InstancedMesh(kiste(.94,.08,.94),toon(0xffffff,{}),LX*LZ);pl.receiveShadow=true;const M=new T.Matrix4(),c=new T.Color();
 for(let i=0;i<LX*LZ;i++){pl.setMatrixAt(i,M.makeRotationY((r()-.5)*.03).setPosition(i%LX+.5,.01+r()*.025,(i/LX|0)+.5));pl.setColorAt(i,c.set(F.platte).offsetHSL(0,0,(r()-.5)*.09))}scene.add(pl)}
function fensterMat(an){fensterMat.a??=new T.MeshToonNodeMaterial({color:0x4c5f66,emissive:0xe09a38,emissiveIntensity:0});fensterMat.b??=toon(0x4c5f66,{});return an?fensterMat.a:fensterMat.b}
const glut=new T.MeshBasicNodeMaterial({color:0xfff0c0});{const g=new T.Mesh(kiste(.24,.32,.24),glut);g.position.set(4.72,3.36,2);scene.add(g)}

/* Büsche und Bäume draußen, von tree.js gewachsen */
{const a=painterly.apply(apple,undefined,{targetHeight:[4,5]}),h=painterly.apply(hydrangea);
 for(const[x,z,s]of[[-3.6,1.2,3],[-4,6.2,8],[2.2,-4,5],[8,-3.6,12]]){const b=createPlant(a,{seed:s,season:.35});b.position.set(x,-.3,z);b.traverse(o=>{o.castShadow=false});scene.add(b)}
 for(const[x,z,s]of[[-1.3,3.4,1],[-1.2,5.4,2],[1.4,-1.4,3],[7.6,-1.4,4]]){const b=createPlant(h,{seed:s,season:.35});b.position.set(x,-.3,z);b.traverse(o=>{o.castShadow=false});scene.add(b)}}

/* ---------- 4 Bewuchs ---------- */
/* Efeu-Plätze 0–4 an den Wänden, 5 am Boden über der Grabegabel */
const PLATZ=[{x:1.2,z:0,w:'z'},{x:3.45,z:0,w:'z'},{x:5.41,z:0,w:'z',tuer:true},{x:0,z:1.75,w:'x'},{x:0,z:3.95,w:'x'},{x:6,z:3.6,w:'b'}];
const efeuArt=(wand)=>({...commonIvy,
 climber:{...commonIvy.climber,reach:wand?[4,4.6]:[1.5,1.8],leaders:wand?5:7,sideSpacing:.3,density:1,leafSpacing:.15,radius:.035,hang:.2,leaderLag:.1,climbingTendency:wand?.8:.1},
 foliage:{...commonIvy.foliage,size:.25,density:1},flowers:undefined,fruit:undefined,
 season:{leafColor:[{t:0,value:'#4f8a3c'},{t:.3,value:'#5d9a42'},{t:.6,value:'#c2a44c'},{t:.95,value:'#c08a4a'}],leafCoverage:[{t:0,value:1},{t:.95,value:.72}]}});
const wandArt=painterly.apply(efeuArt(true)),bodenArt=painterly.apply(efeuArt(false));
const efeu=PLATZ.map((p,i)=>{
 const nah=.2,pos=p.w==='z'?V(p.x,.04,nah):p.w==='x'?V(nah,.04,p.z):V(p.x,.06,p.z),o={pos,...p};
 if(st.efeu[i]==='weg'){o.weg=1;return o}
 /* Unsichtbares Rankgerüst im Raum der Pflanze (Wurzel = Ursprung) */
 let host;if(p.w!=='b'){const h=new T.Mesh(p.w==='z'?kiste(2,3.4,.1):kiste(.1,3.4,2));h.position.set(p.w==='z'?0:-.12,1.7,p.w==='z'?-.12:0);h.updateMatrixWorld();host={objects:[h]}}
 const pf=createPlant(p.w==='b'?bodenArt:wandArt,{seed:21+i*7,host,season:.25,mode:'climb',watchHost:false,worker:false});
 pf.position.copy(pos);scene.add(pf);o.pf=pf;o.weg=0;
 if(p.w!=='b'){/* dicker Stamm unten, hier wird gekappt */
  const g=new T.Group(),s=new Satz();for(let k=0;k<4;k++){const a=k*1.7+i;s.stab([Math.cos(a)*.1,0,Math.sin(a)*.05],[Math.cos(a+1.4)*.07,.34,Math.sin(a+1.4)*.04],.055,0x7a5a3c).stab([Math.cos(a+1.4)*.07,.34,Math.sin(a+1.4)*.04],[Math.cos(a+2.4)*.16,.8,0],.045,0x7a5a3c)}
  s.bau(g);g.position.copy(pos).add(p.w==='z'?V(0,0,.12):V(.12,0,0));if(p.w==='x')g.rotation.y=Math.PI/2;scene.add(g);o.stamm=g;
  const s2=new Satz();s2.add(rohr(.12,.12,.03,10),0xe6c890,0,.02,0);o.schnitt=s2.bau(new T.Group());o.schnitt.position.copy(g.position).setY(.3);o.schnitt.visible=false;scene.add(o.schnitt)}
 return o});

/* Scheiben: trüb unter Efeu, klar danach */
const scheiben=[];
const scheibe=(w,h,x,y,z,ry,platz)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicNodeMaterial({transparent:true,side:T.DoubleSide,depthWrite:false}));m.position.set(x,y,z);m.rotation.y=ry;scene.add(m);
 const s=[];for(const[a,b,c,d]of[[-.5,.3,-.1,.05],[-.1,.05,.5,.2],[-.1,.05,.1,-.5],[-.1,.05,-.3,-.5],[-.1,.05,.1,.5]])s.push(new Satz().stab([a*w,b*h,.02],[c*w,d*h,.02],.011,1).l.get(1)[0]);
 const riss=new T.Mesh(mergeGeometries(s),new T.MeshBasicNodeMaterial({color:0xffffff}));m.add(riss);scheiben.push({m,riss,platz,alt:scheiben.length%6===1})};
for(const y of[1.4,2.67]){[0,1,2,3].forEach(i=>scheibe(1.1,1.2,i*1.18+.59,y,0,0,i<2?0:1));scheibe(.9,1.2,6.57,y,0,0,-1);scheibe(.9,1.2,7.53,y,0,0,-1);for(let i=0;i<5;i++)scheibe(1.12,1.2,0,y,i*1.2+.6,Math.PI/2,i<2?3:4)}
scheibe(1,1.7,5.41,1.7,.0,0,2);

/* Lichtbahnen je Wandstück */
const strahlMat=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');let q=g.createLinearGradient(0,0,0,64);q.addColorStop(0,'#fff');q.addColorStop(1,'#000');g.fillStyle=q;g.fillRect(0,0,64,64);q=g.createLinearGradient(0,0,64,0);q.addColorStop(0,'#000');q.addColorStop(.5,'#fff');q.addColorStop(1,'#000');g.globalCompositeOperation='multiply';g.fillStyle=q;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
const strahlen=[];
PLATZ.forEach((p,i)=>{if(p.w==='b')return;for(const d of[-.55,.45]){const g=new T.BufferGeometry(),b=.85,q=p.w==='z'?[p.x+d,3.2,.05,p.x+d+b,3.2,.05,p.x+d+1.2,.06,3.6,p.x+d+b+1.5,.06,3.6]:[.05,3.2,p.z+d,.05,3.2,p.z+d+b,4.2,.06,p.z+d+.7,4.2,.06,p.z+d+b+1];
 g.setAttribute('position',new T.Float32BufferAttribute(q,3));g.setAttribute('uv',new T.Float32BufferAttribute([0,1,1,1,0,0,1,0],2));g.setIndex([0,2,1,1,2,3]);
 const m=new T.Mesh(g,new T.MeshBasicNodeMaterial({map:strahlMat,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false,opacity:0}));m.renderOrder=5;scene.add(m);strahlen.push({m,platz:i})}});

/* Ackerwinde in den Beeten, eigene Blätter */
const blattMat=toon(0xffffff,{side:T.DoubleSide}),bluetenMat=toon(0xffffff,{side:T.DoubleSide,emissive:0x9cc7d8,emissiveIntensity:0});
const winde=[2.55,4.35].map(bz=>{const l=[],b=[];for(let k=0;k<9;k++){let x=(r()-.5)*2.2,z=(r()-.5)*.8,a=r()*6.3;for(let i=0;i<24;i++){a+=(r()-.5)*.8;x+=Math.cos(a)*.1;z+=Math.sin(a)*.08;const y=.12+Math.abs(Math.sin(i*.3+k))*.42;l.push({p:V(x,y,z),q:dreh(.7+r(),r()*6.3,0),s:.19+r()*.09,c:BLATT[r()*3|0]});if(i%7===3)for(let q=0;q<5;q++)b.push({p:V(x,y+.1,z),q:dreh(.85,q*1.257,0),s:.17,c:0xfff6f4})}}
 const g=new T.Group();g.add(haufen(HERZ,blattMat,l),haufen(ZIPFEL,bluetenMat,b));g.position.set(3.1,.36,bz);scene.add(g);return{g,x:3.1,z:bz,s:1,ziel:1}});

/* Grabegabel unter dem Bodenefeu */
const gabelForm=()=>{const s=new Satz();s.stab([-.8,0,0],[.35,0,0],.04,F.holz).stab([-.8,0,-.14],[-.8,0,.14],.04,F.holz).stab([.35,0,-.2],[.35,0,.2],.032,F.stahl);for(const z of[-.2,-.07,.07,.2])s.stab([.35,0,z],[.85,.02,z],.024,F.stahl);return s.bau(new T.Group())};
const gabel=gabelForm();gabel.position.set(6,.12,3.6);gabel.rotation.y=-.5;scene.add(gabel);

const punkt=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'#fff');q.addColorStop(.25,'rgba(255,255,255,.55)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
const schein=(c,s,x,y,z)=>{const p=new T.Sprite(new T.SpriteNodeMaterial({map:punkt,color:c,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false}));p.scale.setScalar(s);p.position.set(x,y,z);p.renderOrder=6;scene.add(p);return p};
const glanz=schein(0xfff2b0,.7,6.3,.55,3.4),hof=schein(0xffb454,3.4,4.72,3.36,2);
const fliegen=Array.from({length:22},()=>{const p=schein(0xffe58a,.2,0,0,0);p.userData.b=[r()*LX,.5+r()*2.6,r()*LZ];return p});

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
 const h=gabelForm();h.rotation.set(0,0,-Math.PI/2);h.position.set(0,-.5,.1);h.visible=false;teil.ar.add(h);teil.gabel=h}
fig.position.set(6.4,.04,5.1);fig.rotation.y=-2.3;

/* Wegsuche auf einem 25-cm-Raster */
const R=.25,NX=LX/R,NZ=LZ/R,dicht=new Uint8Array(NX*NZ);
for(const[a,b,c,d]of[[1.55,4.65,1.75,3.35],[1.55,4.65,3.55,5.15],[6.1,7.9,.1,1.35],[7,8,1.6,2.9],[.2,1.4,4.75,6],[0,8,0,.45],[0,.45,0,6]])for(let i=0;i<NX*NZ;i++){const x=(i%NX+.5)*R,z=((i/NX|0)+.5)*R;if(x>a&&x<b&&z>c&&z<d)dicht[i]=1}
const feld=(x,z)=>Math.min(NZ-1,Math.max(0,z/R|0))*NX+Math.min(NX-1,Math.max(0,x/R|0));
function weg(zx,zz){const s=feld(fig.position.x,fig.position.z);let z=feld(zx,zz);
 if(dicht[z]){let b=1e9,q=z;for(let i=0;i<dicht.length;i++)if(!dicht[i]){const d=(i%NX-z%NX)**2+((i/NX|0)-(z/NX|0))**2;if(d<b)b=d,q=i}z=q}
 const von=new Int32Array(NX*NZ).fill(-1),k=new Float32Array(NX*NZ).fill(1e9),offen=new Set([s]);k[s]=0;
 while(offen.size){let c=-1,b=1e9;for(const o of offen)if(k[o]<b)b=k[o],c=o;offen.delete(c);if(c===z)break;const x=c%NX,y=c/NX|0;
  for(let dx=-1;dx<2;dx++)for(let dy=-1;dy<2;dy++){const X=x+dx,Y=y+dy,n=Y*NX+X;if(X<0||Y<0||X>=NX||Y>=NZ||dicht[n]||(dx&&dy&&(dicht[y*NX+X]||dicht[Y*NX+x])))continue;const g=k[c]+(dx&&dy?1.414:1);if(g<k[n]-1e-4){k[n]=g;von[n]=c;offen.add(n)}}}
 const l=[];for(let c=z;c>=0&&c!==s;c=von[c])l.unshift(V((c%NX+.5)*R,.04,((c/NX|0)+.5)*R));
 /* Ecken glätten: Zwischenpunkte auf freier Sichtlinie auslassen */
 const frei=(a,b)=>{const n=Math.ceil(a.distanceTo(b)/.08);for(let i=0;i<=n;i++){const q=a.clone().lerp(b,i/n);if(dicht[feld(q.x,q.z)])return false}return true};
 const aus=[];let a=fig.position.clone();while(l.length){let i=l.length-1;while(i>0&&!frei(a,l[i]))i--;a=l[i];aus.push(a);l.splice(0,i+1)}return aus}

/* ---------- 6 Licht, Tag und Nacht ---------- */
const hemi=new T.HemisphereLight(),sonne=new T.DirectionalLight();sonne.position.set(-4.5,10,-2.6);sonne.target.position.set(4,0,3);const gegen=new T.DirectionalLight();gegen.position.set(9,6,9);scene.add(hemi,sonne,sonne.target,gegen);
sonne.castShadow=true;sonne.shadow.mapSize.setScalar(matchMedia('(pointer:coarse)').matches?1024:2048);sonne.shadow.bias=-.0008;sonne.shadow.normalBias=.04;Object.assign(sonne.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:1,far:26});
const lampe=new T.PointLight(0xffb454,0,12,1.6);lampe.position.set(4.72,3,2.3);scene.add(lampe);
const TAG={bg:0xf4dfae,himmel:0xfff0cf,boden:0x9a7a4a,h:1.9,sonne:0xffd48c,s:2.7,strahl:0xffe2a0,st:.34,glas:0xd6ecdc,trueb:0x8a935a},NACHT={bg:0x0f2730,himmel:0x7ba6c4,boden:0x20383a,h:.7,sonne:0x9ecbe8,s:1.05,strahl:0xa9dcf0,st:.22,glas:0x6fa9b8,trueb:0x2f4a42};
let nacht=st.nacht?1:0,hell=0;const c1=new T.Color(),c2=new T.Color(),mix=(z,a,b,k)=>z.set(a).lerp(c2.set(b),k);
const klar=PLATZ.map((_,i)=>st.efeu[i]==='weg'?1:0);
function licht(){const n=weich(nacht);hell=klar.slice(0,5).reduce((a,b)=>a+b,0)/5;
 mix(scene.background,TAG.bg,NACHT.bg,n);scene.fog.color.copy(scene.background);
 mix(hemi.color,TAG.himmel,NACHT.himmel,n);mix(hemi.groundColor,TAG.boden,NACHT.boden,n);hemi.intensity=(TAG.h+(NACHT.h-TAG.h)*n)*(.78+.34*hell);
 mix(sonne.color,TAG.sonne,NACHT.sonne,n);gegen.color.copy(hemi.color);gegen.intensity=1.15-.75*n;sonne.intensity=TAG.s+(NACHT.s-TAG.s)*n;
 lampe.intensity=24*n;glut.color.set(0xfff0c0).lerp(c2.set(0xffd27a),n);hof.material.opacity=.55*n;hof.visible=n>.01;fensterMat.a.emissiveIntensity=n;bluetenMat.emissiveIntensity=.45*n;
 for(const s of scheiben){const k=s.platz<0?1:klar[s.platz];mix(c1,TAG.trueb,NACHT.trueb,n);s.m.material.color.copy(c1).lerp(mix(new T.Color(),TAG.glas,NACHT.glas,n),k);s.m.material.opacity=.7-.4*k;s.riss.visible=s.alt||(s.platz>=0&&st.riss[s.platz]&&s.m.position.y<2);s.riss.material.color.set(n>.5?0xbfdfe6:0xffffff)}
 for(const s of strahlen){mix(s.m.material.color,TAG.strahl,NACHT.strahl,n);s.m.material.opacity=(TAG.st+(NACHT.st-TAG.st)*n)*klar[s.platz];s.m.visible=klar[s.platz]>.01}
 fliegen.forEach(f=>f.visible=n>.05)}

/* ---------- Ton (erzeugt, keine Dateien) ---------- */
let ac=null;
function klang(art){if(!st.ton)return;try{ac??=new AudioContext();ac.resume();const t=ac.currentTime;
 const rausch=(ab,d,f,q,g)=>{const b=ac.createBuffer(1,ac.sampleRate*d,ac.sampleRate),x=b.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=(Math.random()*2-1)*(1-i/x.length)**2;const s=ac.createBufferSource(),fi=ac.createBiquadFilter(),v=ac.createGain();s.buffer=b;fi.type='bandpass';fi.frequency.value=f;fi.Q.value=q;v.gain.value=g;s.connect(fi).connect(v).connect(ac.destination);s.start(t+ab)};
 const note=(ab,f,d,g=.09)=>{const o=ac.createOscillator(),v=ac.createGain();o.type='triangle';o.frequency.value=f;v.gain.setValueAtTime(0,t+ab);v.gain.linearRampToValueAtTime(g,t+ab+.01);v.gain.exponentialRampToValueAtTime(.0004,t+ab+d);o.connect(v).connect(ac.destination);o.start(t+ab);o.stop(t+ab+d)};
 ({schnipp(){rausch(0,.05,3800,3,.6);rausch(.09,.07,2600,3,.6)},knirsch(){for(let i=0;i<6;i++)rausch(i*.07,.06,1900+i*330,9,.55)},klirr(){for(let i=0;i<7;i++)note(i*.035,1900+Math.random()*2400,.35,.06);rausch(0,.25,5200,1,.4)},raschel(){for(let i=0;i<7;i++)rausch(i*.09,.2,1500+Math.random()*1300,.8,.24)},erde(){rausch(0,.22,300,1,.9);rausch(.25,.2,420,1,.6)},fund(){[523,659,784,1047].forEach((f,i)=>note(i*.1,f,.7))},licht(){[392,494,587,784].forEach((f,i)=>note(.25+i*.16,f,1.5,.055))},schritt(){rausch(0,.05,240,1,.12)}})[art]()}catch{}}

/* ---------- 7 Regeln ---------- */
const sag=t=>$('text').textContent=t;
let tun=null,pfad=[],akt=0,schlafend=false;
function geh(x,z,f,blick){pfad=weg(x,z);tun=f?{f,blick}:null;akt=0;if(!pfad.length)ankunft()}
function ankunft(){if(!tun)return;if(tun.blick)fig.rotation.y=Math.atan2(tun.blick.x-fig.position.x,tun.blick.z-fig.position.z);const q=tun;tun=null;akt=.0001;setTimeout(()=>{q.f();anzeige();sichern()},ruhig?50:420)}
const vor=o=>o.w==='z'?[o.x,.85]:o.w==='x'?[.85,o.z]:[o.x-.2,o.z+1];
function kappen(i){const o=efeu[i];if(st.efeu[i]!=='gruen')return ziehen(i);st.efeu[i]='gekappt';klang('schnipp');sag('Gekappt. Über Nacht vertrocknet der Efeu und lässt das Glas los.')}
function ziehen(i){const o=efeu[i],z=st.efeu[i];if(z==='weg')return;
 if(i<5&&z!=='trocken'&&!st.gewarnt[i]){st.gewarnt[i]=true;klang('knirsch');o.zitter=1;return sag(z==='gekappt'?'Noch sitzt er fest, das Glas knirscht. Bis morgen warten?':'Das Glas knirscht! Der Efeu hält die Scheiben fest. Besser zuerst unten am Stamm kappen.')}
 const riss=i<5&&z!=='trocken';st.efeu[i]='weg';st.kompost++;o.fall=.0001;wirbel(PLATZ[i],z==='trocken'?[0xa08a3c,0x8a5f33,0xb99a4c]:[0x3f7034,0x568b3a,0x7ba044],1.9);klang('raschel');
 if(i===5){sag('Unter dem Efeu liegt eine Grabegabel! Tippe darauf, um sie aufzuheben.');return klang('fund')}
 if(riss){st.riss[i]=true;klang('klirr');sag('Licht fällt herein, aber beim Reißen sind Scheiben gesprungen. Sie lassen sich später ersetzen.')}
 else{klang('licht');sag(i===2?'Eine Tür! Dahinter liegt noch ein Flügel des Gewächshauses.':'Der Efeu löst sich sauber, und Licht fällt herein.')}}
function graben(k){if(st.winde[k]!==0)return;const w=winde[k];w.ziel=0;wirbel({x:w.x,z:w.z},BLATT,2);
 if(st.gabel){st.winde[k]=-1;st.kompost++;klang('erde');sag('Mit der Wurzel ausgehoben. Hier kannst du bald pflanzen.')}
 else{st.winde[k]=st.tag+2;klang('raschel');sag('Abgerissen, aber die Wurzel steckt noch in der Erde. Dafür bräuchtest du eine Grabegabel.')}}
function schlafen(){if(schlafend)return;schlafend=true;pfad=[];tun=null;const d=$('dunkel');d.textContent='Tag '+(st.tag+1);d.classList.add('an');
 setTimeout(()=>{st.tag++;let t=0,w=0;st.efeu.forEach((z,i)=>{if(z==='gekappt'){st.efeu[i]='trocken';t++}});st.winde.forEach((z,k)=>{if(z>0&&st.tag>=z){st.winde[k]=0;winde[k].ziel=1;w++}});
  sag(w?'Die Ackerwinde ist wieder ausgetrieben. Ihre Wurzel muss heraus.':t?'Der gekappte Efeu ist trocken. Jetzt lässt er sich abziehen.':'Ein neuer Morgen im Gewächshaus.');anzeige();sichern();d.classList.remove('an');schlafend=false},1300)}
const WERK=[['Gartenschere','<circle cx="6" cy="18" r="3"/><circle cx="18" cy="18" r="3"/><path d="M8 16 17 3M16 16 7 3"/>',()=>1],['Gießkanne','<path d="M6 10h9v10H6zM15 15l6-6M19 7l3 3M8 10c0-6 6-6 6 0"/>',()=>1],['Grabegabel','<path d="M12 2v10M9 2h6M6 21v-6q0-3 6-3t6 3v6M10 21v-8M14 21v-8"/>',()=>st.gabel],['Kittmesser','<path d="M9 2h6v8H9zM10 10l-2 10 7-3 -1-7"/>',()=>0]];
function anzeige(){$('stand').textContent=`Tag ${st.tag} · ${st.kompost} Kompost`;
 $('tools').innerHTML=WERK.map(([n,p,da])=>`<i class="zettel ${da()?'':'fehlt'}" role="img" aria-label="${n}${da()?'':' (noch nicht gefunden)'}"><svg viewBox="0 0 24 24">${p}</svg></i>`).join('');
 $('licht').innerHTML=st.nacht?'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/></svg>':'<svg viewBox="0 0 24 24"><path d="M20 14A8.500 8.500 0 1 1 10 4a7 7 0 0 0 10 10z"/></svg>';
 $('ton').innerHTML=`<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z${st.ton?'M16 9q2 3 0 6M19 6q4 6 0 12':'M17 9l5 6M22 9l-5 6'}"/></svg>`;$('ton').setAttribute('aria-pressed',st.ton);
 $('schlaf').classList.toggle('ruf',st.efeu.includes('gekappt')&&!st.efeu.slice(0,5).includes('gruen'));document.body.classList.toggle('nacht',st.nacht);
 efeu.forEach((o,i)=>{if(o.schnitt)o.schnitt.visible=st.efeu[i]!=='gruen'&&st.efeu[i]!=='weg'});
 if(st.efeu.every(z=>z==='weg')&&st.winde.every(z=>z===-1)&&!st.fertig){st.fertig=true;setTimeout(()=>sag('Die Ecke ist frei. Sieh dir das Licht an, auch bei Nacht. Und die Tür?'),3200)}}

/* ---------- 8 Eingabe ---------- */
const ziele=[],unsicht=new T.MeshBasicNodeMaterial({visible:false});
const ziel=(w,h,d,x,y,z,da,f)=>{const m=new T.Mesh(kiste(w,h,d),unsicht);m.position.set(x,y,z);m.updateMatrixWorld();ziele.push({m,da,f});return m};
efeu.forEach((o,i)=>{const b=V(o.x,1,o.z),da=()=>st.efeu[i]!=='weg';
 if(o.w!=='b')ziel(.8,.95,.8,o.pos.x+(o.w==='x'?.2:0),.45,o.pos.z+(o.w==='z'?.2:0),()=>st.efeu[i]==='gruen',()=>geh(...vor(o),()=>kappen(i),b));
 o.w==='b'?ziel(2.2,.4,2.2,o.x,.2,o.z,da,()=>geh(...vor(o),()=>ziehen(i),b)):ziel(o.w==='z'?2.1:.5,3.5,o.w==='z'?.5:2.1,o.w==='z'?o.x:.2,1.8,o.w==='z'?.2:o.z,da,()=>geh(...vor(o),()=>ziehen(i),b))});
winde.forEach((w,k)=>ziel(2.8,.9,1.3,w.x,.5,w.z,()=>1,()=>geh(k?w.x+.6:4.9,k?w.z+1:w.z,()=>st.winde[k]===0?graben(k):sag(st.winde[k]<0?'Freie, lockere Erde. Pflanzen kommen im nächsten Bauschritt.':'Von der Winde ist nichts zu sehen. Die Wurzel lebt aber noch.'),V(w.x,0,w.z))));
ziel(1.7,.5,1.1,6,.25,3.6,()=>st.efeu[5]==='weg'&&!st.gabel,()=>geh(5.8,4.5,()=>{st.gabel=true;klang('fund');teil.gabel.visible=true;sag('Grabegabel gefunden! Damit bekommst du die Ackerwinde samt Wurzel aus den Beeten.')},V(6,0,3.6)));
ziel(1.2,2.6,.3,5.41,1.3,.1,()=>st.efeu[2]==='weg',()=>geh(5.41,.8,()=>{st.tuer=true;klang('knirsch');sag('Die Tür klemmt noch. Durch das Glas siehst du Farne, so hoch wie du selbst.')},V(5.41,0,0)));
ziel(1.1,1.2,1.1,.8,.6,5.35,()=>1,()=>geh(1.7,5.4,()=>sag('Eine alte Regentonne, noch ohne Zulauf.'),V(.8,0,5.35)));
ziel(1.6,1.5,1,7,.75,.75,()=>1,()=>geh(6.9,1.7,()=>sag('Der Pflanztisch. Die Töpfe sind leer, aber heil.'),V(7,0,.75)));
const boden=ziel(LX,.1,LZ,LX/2,0,LZ/2,()=>1,null);
const strahl=new T.Raycaster(),maus=new T.Vector2();
function tippen(x,y){if(schlafend)return;const b=ren.domElement.getBoundingClientRect();maus.set((x-b.left)/b.width*2-1,1-(y-b.top)/b.height*2);strahl.setFromCamera(maus,cam);
 const t=strahl.intersectObjects(ziele.filter(z=>z.da()).map(z=>z.m),false)[0];if(!t)return;const z=ziele.find(q=>q.m===t.object);ring.position.copy(t.point).setY(Math.max(.07,t.point.y));ring.userData.t=1;ring.position.y=.08;z.f?z.f():geh(t.point.x,t.point.z)}
const ring=new T.Mesh(new T.RingGeometry(.2,.27,28).rotateX(-Math.PI/2),new T.MeshBasicNodeMaterial({color:0xffffff,transparent:true,depthWrite:false}));ring.userData.t=0;scene.add(ring);
let winkel=0,zoom=1;const finger=new Map();let start=null,abstand=0;
const el=ren.domElement;
el.addEventListener('pointerdown',e=>{el.setPointerCapture(e.pointerId);finger.set(e.pointerId,[e.clientX,e.clientY]);if(finger.size===1)start={x:e.clientX,y:e.clientY,w:winkel,zug:false};else{start.zug=true;const[a,b]=[...finger.values()];abstand=Math.hypot(a[0]-b[0],a[1]-b[1])/zoom}});
el.addEventListener('pointermove',e=>{if(!finger.has(e.pointerId))return;finger.set(e.pointerId,[e.clientX,e.clientY]);
 if(finger.size===2){const[a,b]=[...finger.values()];zoom=Math.max(.8,Math.min(2.2,Math.hypot(a[0]-b[0],a[1]-b[1])/abstand))}
 else if(start){const d=e.clientX-start.x;if(Math.hypot(d,e.clientY-start.y)>9)start.zug=true;if(start.zug)winkel=Math.max(-.7,Math.min(.7,start.w-d*.005))}});
const hoch=e=>{const war=finger.delete(e.pointerId);if(war&&e.type==='pointerup'&&!finger.size&&start&&!start.zug)tippen(e.clientX,e.clientY);if(finger.size===1&&start){const[a]=[...finger.values()];start={x:a[0],y:a[1],w:winkel,zug:true}}};
el.addEventListener('pointerup',hoch);el.addEventListener('pointercancel',hoch);
el.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.max(.8,Math.min(2.2,zoom*Math.exp(-e.deltaY*.0012)))},{passive:false});
$('licht').onclick=()=>{st.nacht=!st.nacht;anzeige();sichern()};$('schlaf').onclick=schlafen;$('ton').onclick=()=>{st.ton=!st.ton;anzeige();sichern()};$('egal').onclick=()=>document.body.classList.add('egal');
let sicher=0;$('neu').onclick=()=>{if(performance.now()-sicher<4000){st={...frisch(),ton:st.ton};sichern();location.reload()}else{sicher=performance.now();sag('Wirklich neu anfangen? Dann tippe noch einmal auf den Pfeil.')}};

/* ---------- 9 Schleife ---------- */
winde.forEach((w,k)=>{w.s=w.ziel=st.winde[k]===0?1:0});
efeu.forEach((o,i)=>{o.welk=st.efeu[i]==='trocken'?1:0});if(st.gabel)teil.gabel.visible=true;
/* Leistungsschutz: ruckelt es, erst Schatten seltener rechnen, dann Auflösung senken */
let bilder=0,zeit=0,stufe=0;const dichte0=ren.getPixelRatio();
function schonen(ms){if(ms>250)return;bilder++;zeit+=ms;if(bilder<80)return;const m=zeit/bilder;bilder=zeit=0;if(m>27&&stufe<3){stufe++;if(stufe===1)ren.shadowMap.autoUpdate=false;else ren.setPixelRatio(Math.max(.8,dichte0*(stufe===2?.75:.55)))}}
let takt=0;
const blick=V(3.9,1.35,2.9),M=new T.Matrix4();let vorher=performance.now(),lauf=0;
function bild(t){schonen(t-vorher);if(stufe&&++takt%4===0)ren.shadowMap.needsUpdate=true;const dt=Math.min(.05,(t-vorher)/1000);vorher=t;
 const w=innerWidth,h=innerHeight,g=ren.getSize(new T.Vector2());if(g.x!==w||g.y!==h){ren.setSize(w,h);cam.aspect=w/h}
 const d=Math.max(18.500,20.500/Math.max(cam.aspect,.5))/zoom,a=Math.PI/4+winkel,e=.56,k=weich((zoom-1)/.9);const mitte=blick.clone().lerp(fig.position.clone().setY(.9),k);
 cam.position.set(mitte.x+Math.sin(a)*Math.cos(e)*d,mitte.y+Math.sin(e)*d,mitte.z+Math.cos(a)*Math.cos(e)*d);cam.lookAt(mitte);cam.updateProjectionMatrix();scene.fog.near=d+9;scene.fog.far=d+34;
 /* Laufen */
 if(pfad.length){const z=pfad[0],q=z.clone().sub(fig.position).setY(0),l=q.length(),s=dt*2.9;if(l<=s){fig.position.copy(z);pfad.shift();if(!pfad.length)ankunft()}else{fig.position.addScaledVector(q.normalize(),s);let u=Math.atan2(q.x,q.z)-fig.rotation.y;u=Math.atan2(Math.sin(u),Math.cos(u));fig.rotation.y+=u*Math.min(1,dt*12)}
  const v=lauf;lauf+=dt*9;if((v/Math.PI|0)!==(lauf/Math.PI|0))klang('schritt')}else lauf+=(Math.round(lauf/Math.PI)*Math.PI-lauf)*Math.min(1,dt*10);
 const sw=Math.sin(lauf)*.65;teil.bl.rotation.x=sw;teil.br.rotation.x=-sw;teil.al.rotation.x=-sw*.7;teil.ar.rotation.x=sw*.7;teil.rumpf.position.y=Math.abs(sw)*.04;
 if(akt){akt+=dt;const q=Math.sin(Math.min(1,akt/.8)*Math.PI);teil.al.rotation.x=teil.ar.rotation.x=-1.5*q+Math.sin(akt*22)*.18*q;if(akt>.8)akt=0}
 /* Efeu */
 efeu.forEach((o,i)=>{if(!o.pf)return;const z=st.efeu[i]==='trocken'||(st.efeu[i]==='weg'&&o.welk>.5)?1:0;if(z&&o.welk<1)o.welk=Math.min(1,o.welk+dt*2);const se=.25+o.welk*.7;if(Math.abs(o.pf.season-se)>.001)o.pf.season=se;
  if(o.zitter>0){o.zitter-=dt*1.6;const y=Math.sin(t*.06)*.035*Math.max(0,o.zitter);o.pf.position.set(o.pos.x+y,o.pos.y,o.pos.z+y)}
  if(o.fall){o.fall+=dt/.95;const q=Math.min(1,o.fall),s=q*q;o.pf.position.set(o.pos.x+(o.w==='x'?s*.9:0),o.pos.y-s*(o.w==='b'?.6:.3),o.pos.z+(o.w==='z'?s*.9:0));o.pf.scale.set(1-(o.w==='b'?s:0)*.9,Math.max(.02,1-s),1-(o.w==='b'?s:0)*.9);
   if(o.stamm)o.stamm.scale.y=Math.max(.01,1-s);if(q===1){scene.remove(o.pf);o.pf.dispose();if(o.stamm){scene.remove(o.stamm);scene.remove(o.schnitt);o.schnitt.visible=false}o.pf=null}}});
 let neuLicht=false;PLATZ.forEach((_,i)=>{if(st.efeu[i]==='weg'&&klar[i]<1){klar[i]=Math.min(1,klar[i]+dt/1.6);neuLicht=true}});
 const nz=st.nacht?1:0;if(nacht!==nz){nacht+=Math.sign(nz-nacht)*Math.min(Math.abs(nz-nacht),dt/(ruhig?.01:1.2));neuLicht=true}if(neuLicht)licht();
 winde.forEach(o=>{o.s+=(o.ziel-o.s)*Math.min(1,dt*5);const s=Math.max(.001,o.s);o.g.visible=s>.02;o.g.scale.set(1,s,1)});
 gabel.visible=!st.gabel;glanz.visible=!st.gabel;glanz.material.opacity=ruhig?.6:.25+.6*Math.max(0,Math.sin(t*.0032))**3;
 if(flug.length||flugNetz.userData.an){for(let i=0;i<70;i++){const o=flug[i];if(o){o.t+=dt;o.v.y-=dt*3;o.v.multiplyScalar(1-dt*1.3);o.p.addScaledVector(o.v,dt);o.a+=dt*4;if(o.p.y<.1){o.p.y=.1;o.v.set(0,0,0);o.a-=dt*4}flugNetz.setMatrixAt(i,M.compose(o.p,dreh(o.a,o.a*.7,0),V(1,1,1).multiplyScalar(o.s*weich((2.6-o.t)*2)+.0001)));flugNetz.setColorAt(i,c1.set(o.c))}else flugNetz.setMatrixAt(i,M.makeScale(0,0,0))}
  for(let i=flug.length;i--;)if(flug[i].t>2.6)flug.splice(i,1);flugNetz.userData.an=flug.length>0;flugNetz.instanceMatrix.needsUpdate=true;flugNetz.instanceColor.needsUpdate=true}
 if(nacht>.05)fliegen.forEach((f,i)=>{const b=f.userData.b,q=ruhig?0:t;f.position.set(b[0]+Math.sin(q/1700+i)*.5,b[1]+Math.sin(q/1100+i*2)*.3,b[2]+Math.cos(q/1900+i)*.5);f.material.opacity=nacht*(.45+.55*Math.sin(q/500+i*1.7)**2)});
 if(ring.userData.t>0){ring.userData.t-=dt*1.8;const q=Math.max(0,ring.userData.t);ring.material.opacity=q*.9;ring.scale.setScalar(1.7-q*.7)}ring.visible=ring.userData.t>0;
 ren.render(scene,cam)}
licht();anzeige();$('knoepfe').hidden=false;
sag(st.tag>1||st.kompost?'Willkommen zurück im Gewächshaus.':'Alles zugewachsen. Unter dem Efeu am Boden glänzt etwas. Tippe darauf.');
window.spiel={st:()=>st,ziele,cam,ren,fig};
ren.setAnimationLoop(bild);
