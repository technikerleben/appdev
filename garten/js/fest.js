/* Schmuck zum Geburtstag des Gartens, sieben Tage lang: Wimpelketten, Luftballons, Torte und Partyhüte. Wann gefeiert wird, steht in rueckblick.js, der Platz der Torte in bau.js */
import * as T from '../lib/grafik.js';
import {Satz,V,kiste,kugel,rohr,toon} from './zeichnen.js';
import {HAUS,VORGARTEN} from './bau.js';
export const BUNT=[0xd6402b,0xf0a22e,0x4b7f8c,0x6fa83f,0x8c5ac0,0xf3b6c8];
const Y=-.3;
/* Wimpel sind flach, deshalb ein eigenes Netz ohne Tuschelinie. ketten: [von, bis, Durchhang] */
function wimpel(ziel,ketten){const s=new Satz(),v=[],f=[],c=new T.Color();let n=0;
 for(const[a,b,tief]of ketten){const A=V(...a),B=V(...b),l=A.distanceTo(B),m=Math.round(l/.36),o=u=>A.clone().lerp(B,u).setY(A.y+(B.y-A.y)*u-tief*4*u*(1-u));
  for(let i=0;i<m;i++){const p=o(i/m),q=o((i+1)/m);s.stab(p.toArray(),q.toArray(),.012,0xf3ead2);const x=p.clone().lerp(q,.12),y=p.clone().lerp(q,.88),z=p.clone().lerp(q,.5);z.y-=.34;c.set(BUNT[n++%BUNT.length]);for(const e of[x,z,y]){v.push(e.x,e.y,e.z);f.push(c.r,c.g,c.b)}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('color',new T.Float32BufferAttribute(f,3));g.computeVertexNormals();
 const m=new T.Mesh(g,toon(0xffffff,{map:null,vertexColors:true,side:T.DoubleSide}));m.castShadow=true;ziel.add(m);s.bau(ziel,false)}
function schild(){const c=document.createElement('canvas');c.width=512;c.height=176;const g=c.getContext('2d');g.fillStyle='#fff3d3';g.fillRect(0,0,512,176);g.strokeStyle='#a3421f';g.lineWidth=12;g.strokeRect(10,10,492,156);g.fillStyle='#a3421f';g.textAlign='center';g.textBaseline='middle';g.font="700 96px 'Averia Serif Libre',Georgia,serif";g.fillText('365 Tage',256,94);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
const hut=()=>{const s=new Satz();s.add(new T.ConeGeometry(.15,.4,16),0x8c5ac0,0,.2,0).add(rohr(.075,.1,.07,16),0xffc93c,0,.21,0).add(rohr(.125,.15,.06,16),0xffc93c,0,.05,0).add(kugel(.06),0xd6402b,0,.42,0);return s.bau(new T.Group())};
/* kopf: Rumpf der Figur, katze: Netz der Katze. Ergebnis: zeig(an), bewege(t, dt, innen, ruhig), jubel() */
export function festBild(szene,kopf,katze){
 const aussen=new T.Group(),innen=new T.Group(),huete=[hut(),hut()];szene.add(aussen,innen);
 huete[0].position.set(0,1.68,0);kopf.add(huete[0]);huete[1].position.set(.02,.98,.1);katze.add(huete[1]);
 /* Vier Masten: hinten in Buchskugel und Kasten, vorn in den Blumenkästen, also nie im Weg */
 const h=2.75,M=[[4.95,11.75],[10.75,11.45],[5.6,17.52],[9.4,17.52]],s=new Satz();for(const[x,z]of M){for(let i=0;i<6;i++)s.add(rohr(.04,.04,(h-Y)/6,8),i%2?0xf3ead2:0xd6402b,x,Y+(i+.5)*(h-Y)/6,z);s.add(kugel(.08),0xffc93c,x,h+.05,z)}s.bau(aussen);
 const o=i=>[M[i][0],h,M[i][1]];wimpel(aussen,[[o(0),o(2),.45],[o(1),o(3),.45],[o(2),o(3),.2]]);
 /* Das Schild über dem Zugang, von beiden Seiten zu lesen */
 const bild=new T.MeshBasicNodeMaterial({map:schild()});for(const q of[0,1]){const m=new T.Mesh(new T.PlaneGeometry(1.75,.6),bild);m.position.set(7.5,2.02,17.52+(q?-.012:.012));m.rotation.y=q*Math.PI;aussen.add(m)}
 {const q=new Satz();for(const x of[6.8,8.2])q.stab([x,2.3,17.52],[x,2.62,17.52],.012,0x3a2817);q.bau(aussen,false)}
 const{LX,LZ}=HAUS;wimpel(innen,[[[.4,2.6,.5],[LX/2,3.1,LZ/2],.3],[[LX/2,3.1,LZ/2],[LX-.4,2.6,LZ-.5],.3],[[.4,2.6,LZ-.5],[LX/2,3.1,LZ/2],.3],[[LX/2,3.1,LZ/2],[LX-.4,2.6,.5],.3]]);
 /* Luftballons: Trauben an den Buchskugeln neben der Tür und an den vorderen Masten */
 const trauben=[[5.4,.75,12.1,5],[9.6,.75,12.1,5],[5.6,1.35,17.52,3],[9.4,1.35,17.52,3]].map(([x,y,z,n],j)=>{const g=new T.Group(),q=new Satz();for(let i=0;i<n;i++){const a=i/n*6.283+j,r=i?.3:.05,p=[Math.cos(a)*r,1+(i%3)*.2,Math.sin(a)*r];q.stab([0,0,0],[p[0],p[1]-.2,p[2]],.008,0x3a2817).add(kugel(.19,12).scale(1,1.2,1),BUNT[(i+j*2)%6],...p).add(new T.ConeGeometry(.04,.06,6),BUNT[(i+j*2)%6],p[0],p[1]-.24,p[2])}q.bau(g);g.position.set(x,y,z);aussen.add(g);return g});
 /* Torte auf rundem Tisch, drei Kerzen */
 const torte=new T.Group(),k=new Satz(),kerzen=[];k.add(rohr(.06,.08,.62,10),0x7d4c28,0,.31,0).add(rohr(.24,.28,.05,14),0x7d4c28,0,.03,0).add(rohr(.46,.46,.05,24),0xf3ead2,0,.65,0).add(rohr(.3,.3,.2,24),0xf3b6c8,0,.78,0).add(rohr(.31,.31,.04,24),0xfff3d3,0,.88,0).add(rohr(.2,.2,.17,24),0xfff3d3,0,.98,0).add(rohr(.21,.21,.035,24),0xf3b6c8,0,1.07,0);
 for(let i=0;i<8;i++){const a=i*Math.PI/4;k.add(kugel(.04,8),0xd6402b,Math.cos(a)*.255,.92,Math.sin(a)*.255)}
 for(let i=0;i<3;i++){const a=i*2.094+.5,x=Math.cos(a)*.11,z=Math.sin(a)*.11;k.add(rohr(.017,.017,.16,8),BUNT[i+2],x,1.16,z);const m=new T.Mesh(new T.ConeGeometry(.028,.09,7),new T.MeshBasicNodeMaterial({color:0xffc93c}));m.position.set(x,1.29,z);torte.add(m);kerzen.push(m)}
 k.bau(torte);torte.position.set(VORGARTEN.torte.ort[0],Y,VORGARTEN.torte.ort[1]);aussen.add(torte);
 let an=false;
 return{zeig(da){an=da;aussen.visible=innen.visible=da;for(const q of huete)q.visible=da},
  bewege(t,sichtbar,ruhig){if(!an)return;innen.visible=sichtbar;if(ruhig)return;trauben.forEach((g,i)=>{g.rotation.x=Math.sin(t*.0011+i*1.7)*.09;g.rotation.z=Math.sin(t*.0009+i*2.3)*.11});kerzen.forEach((m,i)=>m.scale.y=.85+.25*Math.sin(t*.012+i*2))}}}
