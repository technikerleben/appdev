/* Der Vorgarten vor der Doppeltür als Bild: Teich, Vogelhäuschen, Grillplatz, Pizzaofen, Fahnenmast, Bienenstöcke und was sich daran bewegt.
   Plätze und Hindernisse stehen in bau.js (VORGARTEN), die Formen in bilder.js (DING), damit Einkauf und Garten gleich aussehen. */
import * as T from '../lib/grafik.js';
import {Satz,kiste,kugel,rohr,toon} from './zeichnen.js';
import {DING} from './bilder.js';
import {VORGARTEN} from './bau.js';
const Y=-.3,MASS={teich:[1.62,1.25,1.12],futterhaus:.95,nistkasten:1.05,grill:1.1,pizzaofen:1.12,bienen:.85};
/* Das Gewächshaus von vorn, wie es auf der Wiese steht: heller Strich auf grünem Tuch */
function tuch(){const c=document.createElement('canvas');c.width=384;c.height=256;const g=c.getContext('2d');g.fillStyle='#2f7a45';g.fillRect(0,0,384,256);g.strokeStyle='#f3ead2';g.lineWidth=5;g.strokeRect(11,11,362,234);
 const zug=(b,...p)=>{g.lineWidth=b;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()};g.lineJoin=g.lineCap='round';
 /* Hauptschiff mit Dach, davor der Quergiebel mit Doppeltür */
 g.fillStyle='#cfe8d6';g.beginPath();g.moveTo(62,136);g.lineTo(88,74);g.lineTo(296,74);g.lineTo(322,136);g.lineTo(322,206);g.lineTo(62,206);g.fill();
 zug(6,62,136,88,74,296,74,322,136);zug(6,62,206,62,136,322,136,322,206);for(const x of[96,130,254,288])zug(3,x,136,x,206);for(const[a,b]of[[96,115],[130,142],[254,242],[288,269]])zug(3,a,136,b,74);
 g.fillStyle='#e6f4e4';g.beginPath();g.moveTo(148,206);g.lineTo(148,122);g.lineTo(192,58);g.lineTo(236,122);g.lineTo(236,206);g.fill();zug(7,142,130,192,56,242,130);zug(6,148,206,148,122,236,122,236,206);zug(3,192,122,192,62);
 g.fillStyle='#2f7a45';g.fillRect(170,146,44,60);zug(4,170,206,170,146,214,146,214,206);zug(3,192,146,192,206);
 g.fillStyle='#c9764c';g.fillRect(56,200,272,14);g.fillStyle='#e0b54a';for(const x of[88,192,296]){g.beginPath();g.arc(x,x===192?48:66,6,0,7);g.fill()}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
const meise=()=>new Satz().add(kugel(.11,10),0xf0cf4a,0,.1,0).add(kugel(.085,10),0x4f86b8,0,.23,.05).add(kugel(.05,8),0xf7f2e4,.0,.215,.105).add(rohr(.02,.001,.06,6),0x2e2013,0,.22,.16,Math.PI/2).add(kiste(.07,.03,.18),0x4f86b8,0,.12,-.14,.35).bau(new T.Group());
/* schein(farbe, größe, x, y, z) baut einen Lichtschein. Ergebnis: zeig(da, stöcke), feuer(k), aus(), froh(k), bewege(t, dt, nacht, ruhig) */
export function vorgartenBild(szene,schein){
 const netz={},stelle=(k,[x,z,d=0],form=DING[k][1])=>{const s=new Satz();form(s);const g=s.bau(new T.Group()),m=MASS[k]??1;Array.isArray(m)?g.scale.set(...m):g.scale.setScalar(m);g.position.set(x,Y,z);g.rotation.y=d;g.visible=false;szene.add(g);return g};
 for(const k of['teich','futterhaus','nistkasten','grill','pizzaofen'])netz[k]=stelle(k,VORGARTEN[k].ort);
 const stoecke=VORGARTEN.bienen.orte.map(o=>stelle('bienen',o));
 /* Fahnenmast mit wehendem Tuch */
 const mast=netz.fahne=stelle('fahne',VORGARTEN.fahne.ort,s=>s.add(rohr(.3,.4,.2,14),0xc9b38c,0,.1,0).add(rohr(.045,.07,5.2,12),0xf3ead2,0,2.7,0).add(kugel(.12),0xe0b54a,0,5.38,0)),BR=1.9,HO=1.27,NN=12;
 const stoff=new T.PlaneGeometry(BR,HO,NN,3).translate(BR/2+.06,0,0),form=stoff.attributes.position,ruhe=Float32Array.from(form.array),fahne=new T.Mesh(stoff,toon(0xffffff,{map:tuch(),side:T.DoubleSide}));fahne.castShadow=true;fahne.position.y=4.6;fahne.rotation.y=.5;mast.add(fahne);
 const wehe=t=>{for(let i=0;i<form.count;i++){const x=ruhe[i*3],u=(x-.06)/BR;form.setZ(i,Math.sin(u*5.2-t*.0042)*.16*u+Math.sin(u*9-t*.0067)*.04*u);form.setY(i,ruhe[i*3+1]-u*u*.1)}form.needsUpdate=true;stoff.computeVertexNormals()};wehe(700);
 /* Drei Goldfische ziehen ihre Runden knapp unter der Oberfläche */
 const wasser=.105,fische=[[0xee7a22,.5,1,0],[0xf3ead2,.34,-1.25,2],[0xd6402b,.62,.8,4]].map(([c,r,v,a])=>{const g=new Satz().add(kugel(.1,10).scale(.55,.3,1),c,0,0,0).add(new T.ConeGeometry(.07,.12,4).scale(1,1,.35),c,0,0,-.14,Math.PI/2).bau(new T.Group(),false);netz.teich.add(g);return{g,r,v,a}});
 const ringe=[0,1].map(i=>{const m=new T.Mesh(new T.RingGeometry(.9,1,26).rotateX(-Math.PI/2),new T.MeshBasicNodeMaterial({color:0xe9f7fb,transparent:true,opacity:0,depthWrite:false}));m.position.set([-.1,.3][i],wasser+.012,[.15,-.25][i]);netz.teich.add(m);return m});
 /* Eine Meise frisst am Futterhäuschen, eine schaut aus dem Nistkasten */
 const gast=meise();netz.futterhaus.add(gast);const kind=meise();kind.scale.setScalar(.72);netz.nistkasten.add(kind);
 /* Feuer im Grill und im Ofen: Flammen, Schein und etwas Rauch */
 const flamme=(k,x,y,z,m,ry)=>{const g=new T.Group(),l=[];for(const[c,a,b,h]of[[0xff7a2a,0,0,.34],[0xff9a3c,.14,.02,.26],[0xff9a3c,-.15,.01,.24],[0xffd25a,.03,.07,.18]]){const f=new T.Mesh(new T.ConeGeometry(.09,h,7).translate(0,h/2,0),new T.MeshBasicNodeMaterial({color:c}));f.position.set(a,0,b);g.add(f);l.push(f)}g.position.set(x,y,z);g.scale.setScalar(m);
  const licht=schein(0xff9a3c,1.7,x,y+.2,z+.1);g.visible=licht.visible=false;const rauch=Array.from({length:4},()=>{const p=new T.Mesh(kugel(.1,8),new T.MeshBasicNodeMaterial({color:0xb9b2a4,transparent:true,opacity:0,depthWrite:false}));p.visible=false;p.userData.ab=ry;netz[k].add(p);return p});netz[k].add(g,licht);return{g,l,licht,rauch,an:false}};
 const feuer={grill:flamme('grill',0,.6,.04,1.1,[0,1,0]),pizzaofen:flamme('pizzaofen',0,.9,.64,.8,[0,2,-.2])};
 /* Bienen kreisen tagsüber vor den Stöcken */
 const bienen=new T.InstancedMesh(kugel(.035,6),new T.MeshBasicNodeMaterial({color:0xe8a51e}),15),M=new T.Matrix4();bienen.frustumCulled=false;szene.add(bienen);
 const froh={};let volk=0;
 return{netz,stoecke,brennt:k=>feuer[k].an,froh(k){froh[k]=1},
  zeig(da,n){for(const k in netz)netz[k].visible=da(k);volk=n;stoecke.forEach((q,i)=>q.visible=i<n)},
  feuer(k){return feuer[k].an=!feuer[k].an},aus(){for(const k in feuer)feuer[k].an=false},
  bewege(t,dt,nacht,ruhig){const q=ruhig?0:t;for(const k in froh)froh[k]=Math.max(0,froh[k]-dt/2.4);
   if(netz.fahne.visible&&!ruhig)wehe(t);
   if(netz.teich.visible){const nah=froh.teich||0;for(const f of fische){const a=f.a+q*.00045*f.v,r=f.r*(1-.45*nah);f.g.position.set(Math.cos(a)*r,wasser-.005+.03*nah*Math.abs(Math.sin(t*.012+f.a)),Math.sin(a)*r);f.g.rotation.y=-a+(f.v>0?0:Math.PI)+(ruhig?0:Math.sin(t*.009+f.a)*.18)}
    ringe.forEach((m,i)=>{const u=ruhig?.5:(t*.0004+i*.5)%1;m.scale.setScalar(.05+.3*u);m.material.opacity=.55*(1-u)*(1-.5*nacht)})}
   if(netz.futterhaus.visible){/* Sie frisst eine Weile, fliegt fort und kommt wieder. Nachts schläft sie. */const u=(q/1000)%17,weg=u>13?Math.min(1,(u-13)/.9,(17-u)/.9):0;gast.visible=nacht<.5&&weg<.98;gast.position.set(.2+weg*1.2,1.09+weg*1.7+(froh.futterhaus&&!ruhig?Math.abs(Math.sin(t*.012))*.12:0),.1+weg*.5);gast.rotation.set(weg?0:Math.max(0,Math.sin(q*.006))*.6,.6+Math.round(Math.sin(q*.0007)*2)*.5,0)}
   if(netz.nistkasten.visible){const s=froh.nistkasten?1:nacht>.5?0:Math.max(0,Math.min(1,Math.sin(q*.0006)*4-1.6));kind.visible=s>.02;kind.position.set(0,1.38,.05+.13*s)}
   for(const k in feuer){const f=feuer[k],an=f.an&&netz[k].visible;f.g.visible=f.licht.visible=an;f.rauch.forEach((p,i)=>{p.visible=an&&!ruhig;if(!p.visible)return;const u=(t*.00028+i/4)%1,[x,y,z]=p.userData.ab;p.position.set(x+Math.sin(u*5+i)*.1+u*.2,y+u*1.3,z);p.scale.setScalar(.6+u*1.6);p.material.opacity=.42*(1-u)*Math.min(1,u*6)});if(!an)continue;
    f.l.forEach((m,i)=>m.scale.y=ruhig?1:.8+.35*Math.sin(t*.011+i*1.9)*Math.sin(t*.0073+i));f.licht.material.opacity=(.4+.4*nacht)*(ruhig?1:.88+.12*Math.sin(t*.013))}
   bienen.visible=volk>0&&nacht<.5;if(bienen.visible){bienen.count=volk*5;for(let i=0;i<bienen.count;i++){const[x,z]=VORGARTEN.bienen.orte[i/5|0],a=q*.0011*(1+i%3*.35)+i*2.4;bienen.setMatrixAt(i,M.makeTranslation(x+.1+Math.sin(a)*(.35+i%4*.12),.35+Math.sin(a*1.7+i)*.28,z+.45+Math.cos(a*1.3)*.4))}bienen.instanceMatrix.needsUpdate=true}}}}
