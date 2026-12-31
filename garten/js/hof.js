/* Der Vorgarten vor der Doppeltür als Bild: Teich, Vogelhäuschen, Grillplatz, Pizzaofen, Fahnenmast, Bienenstöcke und was sich daran bewegt.
   Plätze und Hindernisse stehen in bau.js (VORGARTEN), die Formen in bilder.js (DING), damit Einkauf und Garten gleich aussehen. */
import * as T from '../lib/grafik.js';
import {Satz,V,kiste,kugel,rng,rohr,toon} from './zeichnen.js';
import {DING} from './bilder.js';
import {KAESTEN,TERRASSE,VORGARTEN} from './bau.js';
const Y=-.3,MASS={teich:[1.62,1.25,1.12],futterhaus:.95,nistkasten:1.05,grill:1.1,pizzaofen:1.12,bienen:.85,brunnen:.72};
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
/* Die Terrasse selbst: Natursteinplatten im Verband, Ziegelkante, bepflanzte Kästen. Die Mitte bleibt für das runde Pflaster vor der Tür frei. mitte: [x, z, Radius] */
function terrasse(szene,[mx,mz,mr]){
 const r=rng(12),[a,b,c,d]=TERRASSE,s=new Satz(),l=[],reihe=.62;
 s.add(kiste(b-a,.03,d-c),0xa98d68,(a+b)/2,-.312,(c+d)/2);
 for(let z=c,i=0;z<d-.05;z+=reihe,i++)for(let x=a-(i%2?.45:0);x<b-.05;){const w=.72+r()*.42,x1=Math.max(a,x),x2=Math.min(b,x+w);x+=w;if(x2-x1<.12)continue;
  const q=[(x1+x2)/2,z+reihe/2,x2-x1-.045,Math.min(reihe,d-z)-.045];if(Math.hypot(Math.max(0,Math.abs(q[0]-mx)+q[2]/2),Math.max(0,Math.abs(q[1]-mz)+q[3]/2))>mr)l.push(q)}
 const n=new T.InstancedMesh(kiste(1,.04,1),toon(0xffffff,{}),l.length),M=new T.Matrix4(),f=new T.Color();n.receiveShadow=true;
 l.forEach(([x,z,w,t],i)=>{n.setMatrixAt(i,M.makeScale(w,1,t).setPosition(x,-.3+r()*.008,z));n.setColorAt(i,f.set([0xe2cda0,0xd8bf90,0xdcc7a4,0xcfb58a][r()*4|0]).offsetHSL(0,0,(r()-.5)*.03))});szene.add(n);
 /* Ziegelkante rundum, vorn in der Mitte offen */
 const kante=(x,z,q)=>s.add(kiste(q?.17:.3,.1,q?.3:.17),r()<.5?0xb8613f:0xa9553a,x,-.275,z);
 for(let x=a+.16;x<b;x+=.33){if(x<5||x>10)kante(x,c,0);if(Math.abs(x-mx)>1.5)kante(x,d,0)}for(let z=c+.16;z<d;z+=.33){kante(a,z,1);kante(b,z,1)}
 /* Blumenkästen: Lavendel, Margeriten, Ringelblumen und Mohn im Wechsel */
 for(const[x1,x2,z1,z2]of KAESTEN){const w=x2-x1,t=z2-z1,x=(x1+x2)/2,z=(z1+z2)/2;s.add(kiste(w,.42,t),0xb8613f,x,-.09,z).add(kiste(w+.1,.07,t+.1),0xc9b38c,x,.14,z).add(kiste(w-.1,.05,t-.1),0x5a3823,x,.17,z);
  for(let i=0,u=x1+.2;u<x2-.12;u+=.25,i++){const v=z+(i%2?.08:-.08),h=.2+r()*.1;s.add(kugel(.16+r()*.04,7),i%3?0x5a8a3c:0x4d7a35,u,.24,v);
   if(i%3===0)for(let k=0;k<4;k++){const e=k*1.6+i,X=u+Math.cos(e)*.1,Z=v+Math.sin(e)*.08;s.add(new T.ConeGeometry(.032,.26,5),0x8c6cc0,X,.24+h,Z)}
   else for(let k=0;k<4;k++){const e=k*1.7+i;s.add(kugel(.055,6),[0xf7f2e4,0xf0a22e,0xd6402b,0xf3b6c8][(i/2|0)%4],u+Math.cos(e)*.12,.24+h*.75,v+Math.sin(e)*.11)}}}
 s.bau(szene)}
/* Runder Tisch mit Decke und vier Stühlen, dazu Teller, Tomaten und eine Kerze */
const tischForm=s=>{s.add(rohr(.07,.09,.7,10),0x7d4c28,0,.35,0).add(rohr(.3,.34,.06,14),0x7d4c28,0,.03,0).add(rohr(.62,.62,.05,28),0x9a6236,0,.72,0).add(rohr(.52,.52,.02,28),0xf3ead2,0,.755,0).add(rohr(.2,.13,.09,16),0x4b7f8c,0,.81,0);
 for(const[x,z]of[[-.07,.03],[.07,.05],[0,-.08]])s.add(kugel(.07,9),0xd6402b,x,.88,z);
 for(let i=0;i<4;i++){const a=i*Math.PI/2,q=(w,h,t,c,x,y,z)=>{const v=V(x,y,z).applyAxisAngle(V(0,1,0),a);s.add(kiste(w,h,t),c,v.x,v.y,v.z,0,a,0)};
  q(.4,.05,.38,0x9a6236,0,.43,.86);for(const x of[-.16,.16]){q(.05,.42,.05,0x3f6b56,x,.21,.72);q(.05,.92,.05,0x3f6b56,x,.46,1.02)}for(const y of[.62,.76,.9])q(.38,.08,.04,0x9a6236,0,y,1.02);
  const v=V(0,.775,.38).applyAxisAngle(V(0,1,0),a);s.add(rohr(.12,.1,.02,14),0xe9b65c,v.x,v.y,v.z)}};
/* Arbeitsplatte zwischen Grill und Ofen mit Brett, Brot und Kräutertopf */
const thekeForm=s=>s.add(kiste(.72,.8,.8),0xb8613f,0,.4,0).add(kiste(.78,.08,.92),0xc9b38c,0,.84,0).add(kiste(.4,.03,.28),0x9a6236,-.08,.9,.14).add(kugel(.1,9).scale(1.4,.7,1),0xc98a45,-.08,.96,.14).add(rohr(.1,.075,.15,12),0xc8683f,.2,.95,-.24).add(kugel(.12,8),0x5b9438,.2,1.1,-.24).add(kiste(.5,.42,.03),0x2e2013,0,.42,.4);
/* schein(farbe, größe, x, y, z) baut einen Lichtschein. Ergebnis: zeig(da, stöcke), feuer(k), aus(), froh(k), bewege(t, dt, nacht, ruhig) */
export function vorgartenBild(szene,schein){
 terrasse(szene,[7.5,11.5,3.76]);
 const netz={},stelle=(k,[x,z,d=0],form=DING[k][1])=>{const s=new Satz();form(s);const g=s.bau(new T.Group()),m=MASS[k]??1;Array.isArray(m)?g.scale.set(...m):g.scale.setScalar(m);g.position.set(x,Y,z);g.rotation.y=d;g.visible=false;szene.add(g);return g};
 for(const k of['teich','futterhaus','nistkasten','grill','pizzaofen','brunnen'])netz[k]=stelle(k,VORGARTEN[k].ort);
 const stoecke=VORGARTEN.bienen.orte.map(o=>stelle('bienen',o));
 netz.tisch=stelle('tisch',VORGARTEN.tisch.ort,tischForm);netz.theke=stelle('theke',VORGARTEN.theke.ort,thekeForm);
 /* Lichterkette über dem Essplatz, gehört zum Tisch */
 const kette=netz.kette=new T.Group(),birnen=new T.MeshBasicNodeMaterial({color:0xffd98a}),lichter=[];{const s=new Satz(),H=2.75,P=[[1.25,11.65],[4.85,17.5],[4.3,12],[1.25,17.5]];for(const[x,z]of P)s.add(rohr(.035,.05,H-Y,8),0x7d4c28,x,(H+Y)/2,z).add(kugel(.07,8),0xe0b54a,x,H,z);
  for(const[p,q]of[[P[0],P[1]],[P[2],P[3]]]){const o=u=>[p[0]+(q[0]-p[0])*u,H-.06-.55*4*u*(1-u),p[1]+(q[1]-p[1])*u];for(let i=0;i<12;i++){s.stab(o(i/12),o((i+1)/12),.013,0x3a2817);if(i){const[x,y,z]=o(i/12);lichter.push([x,y-.09,z])}}}s.bau(kette);
  const m=new T.InstancedMesh(kugel(.07,8),birnen,lichter.length),M=new T.Matrix4();lichter.forEach((o,i)=>m.setMatrixAt(i,M.makeTranslation(...o)));kette.add(m);kette.visible=false;szene.add(kette)}
 const kettenschein=lichter.filter((_,i)=>i%3===1).map(o=>{const l=schein(0xffc06a,1.3,...o);kette.add(l);return l});
 /* Fahnenmast mit wehendem Tuch */
 const mast=netz.fahne=stelle('fahne',VORGARTEN.fahne.ort,s=>s.add(rohr(.3,.4,.2,14),0xc9b38c,0,.1,0).add(rohr(.045,.07,5.2,12),0xf3ead2,0,2.7,0).add(kugel(.12),0xe0b54a,0,5.38,0)),BR=1.9,HO=1.27,NN=12;
 const stoff=new T.PlaneGeometry(BR,HO,NN,3).translate(BR/2+.06,0,0),form=stoff.attributes.position,ruhe=Float32Array.from(form.array),fahne=new T.Mesh(stoff,toon(0xffffff,{map:tuch(),side:T.DoubleSide}));fahne.castShadow=true;fahne.position.y=4.6;fahne.rotation.y=.5;mast.add(fahne);
 const wehe=t=>{for(let i=0;i<form.count;i++){const x=ruhe[i*3],u=(x-.06)/BR;form.setZ(i,Math.sin(u*5.2-t*.0042)*.16*u+Math.sin(u*9-t*.0067)*.04*u);form.setY(i,ruhe[i*3+1]-u*u*.1)}form.needsUpdate=true;stoff.computeVertexNormals()};wehe(700);
 /* Drei Goldfische ziehen ihre Runden knapp unter der Oberfläche */
 const wasser=.105,fische=[[0xee7a22,.5,1,0],[0xf3ead2,.34,-1.25,2],[0xd6402b,.62,.8,4]].map(([c,r,v,a])=>{const g=new Satz().add(kugel(.1,10).scale(.55,.3,1),c,0,0,0).add(new T.ConeGeometry(.07,.12,4).scale(1,1,.35),c,0,0,-.14,Math.PI/2).bau(new T.Group(),false);netz.teich.add(g);return{g,r,v,a}});
 const ringe=[0,1].map(i=>{const m=new T.Mesh(new T.RingGeometry(.9,1,26).rotateX(-Math.PI/2),new T.MeshBasicNodeMaterial({color:0xe9f7fb,transparent:true,opacity:0,depthWrite:false}));m.position.set([-.1,.3][i],wasser+.012,[.15,-.25][i]);netz.teich.add(m);return m});
 /* Wasser im Brunnen: Von der Spitze springt es in die Schale, von der Schale läuft es in acht Strahlen ins Becken */
 const STRAHLEN=8,JE=5,tropfen=new T.InstancedMesh(kugel(.032,6),new T.MeshBasicNodeMaterial({color:0xd9f2fa}),STRAHLEN*JE*2),TM=new T.Matrix4();tropfen.frustumCulled=false;netz.brunnen.add(tropfen);
 const plaetschern=(t,mehr)=>{for(let i=0;i<STRAHLEN*JE;i++){const a=(i%STRAHLEN)/STRAHLEN*Math.PI*2,u=(t*.0011+(i/STRAHLEN|0)/JE+i%2*.1)%1,h=.2+.35*mehr,r=.05+.25*u,s=.4+.2*u;tropfen.setMatrixAt(i*2,TM.makeTranslation(Math.cos(a)*r,1.36+h*4*u*(1-u)-.27*u,Math.sin(a)*r));tropfen.setMatrixAt(i*2+1,TM.makeTranslation(Math.cos(a+.39)*s,1.09-.66*u*u,Math.sin(a+.39)*s))}tropfen.instanceMatrix.needsUpdate=true};plaetschern(300,0);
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
  zeig(da,n){for(const k in netz)netz[k].visible=da(k==='kette'?'tisch':k);volk=n;stoecke.forEach((q,i)=>q.visible=i<n)},
  feuer(k){return feuer[k].an=!feuer[k].an},aus(){for(const k in feuer)feuer[k].an=false},
  bewege(t,dt,nacht,ruhig){const q=ruhig?0:t;for(const k in froh)froh[k]=Math.max(0,froh[k]-dt/2.4);
   if(netz.fahne.visible&&!ruhig)wehe(t);for(const l of kettenschein){l.visible=nacht>.05;l.material.opacity=.5*nacht}
   if(netz.teich.visible){const nah=froh.teich||0;for(const f of fische){const a=f.a+q*.00045*f.v,r=f.r*(1-.45*nah);f.g.position.set(Math.cos(a)*r,wasser-.005+.03*nah*Math.abs(Math.sin(t*.012+f.a)),Math.sin(a)*r);f.g.rotation.y=-a+(f.v>0?0:Math.PI)+(ruhig?0:Math.sin(t*.009+f.a)*.18)}
    ringe.forEach((m,i)=>{const u=ruhig?.5:(t*.0004+i*.5)%1;m.scale.setScalar(.05+.3*u);m.material.opacity=.55*(1-u)*(1-.5*nacht)})}
   if(netz.brunnen.visible){tropfen.material.color.setScalar(1-.45*nacht);if(!ruhig)plaetschern(t,froh.brunnen||0)}
   if(netz.futterhaus.visible){/* Sie frisst eine Weile, fliegt fort und kommt wieder. Nachts schläft sie. */const u=(q/1000)%17,weg=u>13?Math.min(1,(u-13)/.9,(17-u)/.9):0;gast.visible=nacht<.5&&weg<.98;gast.position.set(.2+weg*1.2,1.09+weg*1.7+(froh.futterhaus&&!ruhig?Math.abs(Math.sin(t*.012))*.12:0),.1+weg*.5);gast.rotation.set(weg?0:Math.max(0,Math.sin(q*.006))*.6,.6+Math.round(Math.sin(q*.0007)*2)*.5,0)}
   if(netz.nistkasten.visible){const s=froh.nistkasten?1:nacht>.5?0:Math.max(0,Math.min(1,Math.sin(q*.0006)*4-1.6));kind.visible=s>.02;kind.position.set(0,1.38,.05+.13*s)}
   for(const k in feuer){const f=feuer[k],an=f.an&&netz[k].visible;f.g.visible=f.licht.visible=an;f.rauch.forEach((p,i)=>{p.visible=an&&!ruhig;if(!p.visible)return;const u=(t*.00028+i/4)%1,[x,y,z]=p.userData.ab;p.position.set(x+Math.sin(u*5+i)*.1+u*.2,y+u*1.3,z);p.scale.setScalar(.6+u*1.6);p.material.opacity=.42*(1-u)*Math.min(1,u*6)});if(!an)continue;
    f.l.forEach((m,i)=>m.scale.y=ruhig?1:.8+.35*Math.sin(t*.011+i*1.9)*Math.sin(t*.0073+i));f.licht.material.opacity=(.4+.4*nacht)*(ruhig?1:.88+.12*Math.sin(t*.013))}
   bienen.visible=volk>0&&nacht<.5;if(bienen.visible){bienen.count=volk*5;for(let i=0;i<bienen.count;i++){const[x,z]=VORGARTEN.bienen.orte[i/5|0],a=q*.0011*(1+i%3*.35)+i*2.4;bienen.setMatrixAt(i,M.makeTranslation(x+.1+Math.sin(a)*(.35+i%4*.12),.35+Math.sin(a*1.7+i)*.28,z+.45+Math.cos(a*1.3)*.4))}bienen.instanceMatrix.needsUpdate=true}}}}
