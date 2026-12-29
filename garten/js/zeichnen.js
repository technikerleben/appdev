/* Gemeinsamer Bilderbuch-Look: Tonstufen, Pinselstruktur, Tuschelinien und einfache Formen */
import * as T from '../lib/grafik.js';
export const V=(x,y,z)=>new T.Vector3(x,y,z);
export const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const weich=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};

export const pinsel=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),r=rng(4);
 g.fillStyle='#eee';g.fillRect(0,0,256,256);g.lineCap='round';
 for(let i=0;i<420;i++){const v=190+r()*65|0;g.strokeStyle=`rgba(${v},${v-4},${v-12},.4)`;g.lineWidth=3+r()*10;const x=r()*256,y=r()*256;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+20,y+r()*14-7,x+30+r()*50,y+r()*20-10);g.stroke()}
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;return t})();
const stufen=(()=>{const c=[115,190,255],d=new Uint8Array(12);c.forEach((v,i)=>d.set([v,v,v,255],i*4));const t=new T.DataTexture(d,3,1);t.minFilter=t.magFilter=T.NearestFilter;t.needsUpdate=true;return t})();
const farben=new Map();
export const toon=(c,o)=>{if(o)return new T.MeshToonNodeMaterial({color:c,map:pinsel,gradientMap:stufen,...o});if(!farben.has(c))farben.set(c,new T.MeshToonNodeMaterial({color:c,map:pinsel,gradientMap:stufen}));return farben.get(c)};
export const tusche=new T.MeshBasicNodeMaterial({color:0x2e2013,side:T.BackSide});tusche.positionNode=T.positionLocal.add(T.normalLocal.mul(.02));

/* Sammelt Formen gleicher Farbe zu einem Netz: wenige Zeichenaufrufe fürs Smartphone */
export class Satz{constructor(){this.l=new Map();this.m=new T.Matrix4()}
 add(geo,color,x=0,y=0,z=0,rx=0,ry=0,rz=0){const g=geo.index?geo.toNonIndexed():geo.clone();g.applyMatrix4(this.m.compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),V(1,1,1)));(this.l.get(color)??this.l.set(color,[]).get(color)).push(g);return this}
 stab(a,b,r,color){const A=V(...a),B=V(...b),d=B.clone().sub(A),g=new T.CylinderGeometry(r,r,d.length(),8).toNonIndexed();g.applyMatrix4(this.m.compose(A.add(B).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()),V(1,1,1)));(this.l.get(color)??this.l.set(color,[]).get(color)).push(g);return this}
 bau(ziel,linie=true){for(const[c,gs]of this.l){const g=T.mergeGeometries(gs),m=new T.Mesh(g,toon(c));m.castShadow=m.receiveShadow=true;ziel.add(m);if(linie)ziel.add(new T.Mesh(g,tusche))}return ziel}}
export const kiste=(w,h,d)=>new T.BoxGeometry(w,h,d),kugel=(r,n=14)=>new T.SphereGeometry(r,n,n*.7|0),rohr=(a,b,h,n=16)=>new T.CylinderGeometry(a,b,h,n);


/* Flache Blattformen und viele davon auf einmal */
export function blattform(p){const v=[],uv=[],f=(...q)=>q.forEach(a=>{v.push(a[0],a[1],-Math.abs(a[0])*.45);uv.push(a[0]+.5,a[1])});for(const s of[1,-1])for(let i=1;i<p.length-1;i++){const b=[p[i][0]*s,p[i][1]],c=[p[i+1][0]*s,p[i+1][1]];s>0?f([0,0],b,c):f([0,0],c,b)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g}
export const HERZ=blattform([[0,0],[.42,-.12],[.4,.3],[0,1]]),ZIPFEL=blattform([[0,0],[.16,.4],[.24,.85],[0,1]]);
export const dreh=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'));
export function haufen(geo,mat,l){const m=new T.InstancedMesh(geo,mat,l.length),M=new T.Matrix4(),c=new T.Color();l.forEach((o,i)=>{m.setMatrixAt(i,M.compose(o.p,o.q,V(o.s,o.s,o.s)));m.setColorAt(i,c.set(o.c))});m.castShadow=m.receiveShadow=true;m.frustumCulled=false;return m}
