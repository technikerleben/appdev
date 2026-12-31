/* Die Orangerie als Bild: Glasbau hinter der alten Tür, der in sieben Tagen wächst. Die Regeln stehen in orangerie.js, der Grundriss in bau.js */
import * as T from '../lib/grafik.js';
import {V,rng,toon,Satz,kiste,kugel,rohr,dreh,haufen,ZIPFEL} from './zeichnen.js';
import {ORANGERIE,PALMEN,TROPENORTE} from './bau.js';
const {X1,X2,Z1,M}=ORANGERIE,E=3.3,FIRST=5,H=.5,ZM=Z1/2,G1=X1-Z1/2,G2=X2+Z1/2;
/* Mitte der Wärmepumpe, rechts neben der Orangerie */
export const PUMPE=[10.75,.5,-4.3];
/* Düsen der Beregnungsanlage [x,z], zwei über jedem Beet */
export const DUESEN=TROPENORTE.flatMap(([x,z])=>[[x-.7,z],[x+.7,z]]);
const F={rahmen:0xf3e8cd,stein:0xc9b38c,ziegel:0xb8613f,hell:0xe9d8b0,rot:0xc27a55,petrol:0x3f8c86,petrol2:0x5aa8a0,gold:0xe0b54a,holz:0x9a6236,brett:0xc99a62,palme:[0x4f9240,0x3f7f38,0x6aa84a]};
const viereck=(a,b,c,d)=>[a,b,c,a,c,d].flat();
/* Ergebnis: gruppe, waende [{voll, nx, nz, ab}] zum Ausblenden wie im Gewächshaus, glas (Material), luefter (drehen sich, wenn sie läuft), waermeOrt, zeig(stufe, warm). stufe null: noch nicht bestellt, 0 bis 7: Bautage */
export function orangerie(szene){
 const gruppe=new T.Group();szene.add(gruppe);
 /* ab hier: Teile mit dem Bautag, an dem sie dazukommen. bis: Baustellenkram, der danach wieder verschwindet */
 const teile=[],teil=(ab,satz,ziel=gruppe,bis=99)=>{const g=satz.bau(new T.Group());ziel.add(g);teile.push({g,ab,bis});return g};
 /* Fundament, Boden und Sockel */
 teil(1,new Satz().add(kiste(X2-X1+.5,.3,-Z1+.25),F.stein,(X1+X2)/2,-.19,ZM-.1));
 {const l=[];for(let x=0;x<11;x++)for(let z=0;z<8;z++)l.push([X1+.4+x*.8,-.4-z*.775,(x+z)%2]);const m=new T.InstancedMesh(kiste(.78,.08,.755),toon(0xffffff,{}),l.length),q=new T.Matrix4(),c=new T.Color();l.forEach(([x,z,f],i)=>{m.setMatrixAt(i,q.makeTranslation(x,.02,z));m.setColorAt(i,c.set(f?F.hell:F.rot))});m.receiveShadow=true;const g=new T.Group();g.add(m);gruppe.add(g);teile.push({g,ab:2,bis:99});
  const s=new Satz();s.add(kiste(X2-X1+.24,H,.26),F.ziegel,(X1+X2)/2,H/2,Z1).add(kiste(X2-X1+.34,.09,.36),F.stein,(X1+X2)/2,H+.04,Z1);for(const x of[X1,X2])s.add(kiste(.26,H,-Z1),F.ziegel,x,H/2,ZM).add(kiste(.36,.09,-Z1),F.stein,x,H+.04,ZM);
  /* Stufe an der alten Tür */s.add(kiste(1.15,.07,.5),F.stein,M,.03,-.12);teil(2,s)}
 /* Wände: Pfeiler und Rundbögen, je Wand ein Stück, das zur Kamera hin verschwindet */
 const waende=[],glas=new T.MeshBasicNodeMaterial({color:0xd6ecdc,transparent:true,opacity:.18,side:T.DoubleSide,depthWrite:false});
 const scheibe=(ecken,ziel)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(ecken,3));const m=new T.Mesh(g,glas),h=new T.Group();h.add(m);ziel.add(h);teile.push({g:h,ab:5,bis:99})};
 const stueck=(nx,nz,ab)=>{const voll=new T.Group();gruppe.add(voll);waende.push({voll,nx,nz,ab});return voll};
 /* Eine Wand entlang u, von a nach b in n Bögen. ort(u) gibt x und z */
 const wand=(nx,nz,a,b,n,ort)=>{const voll=stueck(nx,nz,.1),s=new Satz(),w=(b-a)/n,quer=!!nz,dy=quer?0:Math.PI/2;
  for(let i=0;i<=n;i++){const[x,z]=ort(a+i*w);s.add(kiste(.26,E-H,.26),F.rahmen,x,(E+H)/2,z).add(kiste(.36,.12,.36),F.stein,x,E-.16,z)}
  for(let i=0;i<n;i++){const[x,z]=ort(a+(i+.5)*w),R=w/2-.17,y=E-.32-R;s.add(new T.TorusGeometry(R,.045,6,18,Math.PI),F.rahmen,x,y,z,0,dy).add(new T.TorusGeometry(R*.5,.025,5,12,Math.PI),F.rahmen,x,y,z,0,dy).stab([x,H,z],[x,y+R,z],.03,F.rahmen);
   for(const h of[1.25,y]){const[p,q]=[ort(a+i*w+.13),ort(a+(i+1)*w-.13)];s.stab([p[0],h,p[1]],[q[0],h,q[1]],.028,F.rahmen)}}
  const[mx,mz]=ort((a+b)/2),L=b-a+.3;s.add(quer?kiste(L,.16,.34):kiste(.34,.16,L),F.rahmen,mx,E,mz);teil(3,s,voll);
  const p=ort(a),q=ort(b);scheibe(viereck([p[0],H,p[1]],[q[0],H,q[1]],[q[0],E,q[1]],[p[0],E,p[1]]),voll)};
 wand(0,-1,X1,X2,5,u=>[u,Z1]);wand(-1,0,Z1,-.05,3,u=>[X1,u]);wand(1,0,Z1,-.05,3,u=>[X2,u]);
 /* Walmdach aus vier Flächen */
 {const e=[[X1,E,0],[X2,E,0],[X2,E,Z1],[X1,E,Z1]],l=[G1,FIRST,ZM],r=[G2,FIRST,ZM],R=F.rahmen;
  for(const[nx,nz,ecken]of[[0,1,[e[0],e[1],r,l]],[0,-1,[e[2],e[3],l,r]],[-1,0,[e[3],e[0],l]],[1,0,[e[1],e[2],r]]]){const voll=stueck(nx,nz,-.2),s=new Satz(),[a,b]=ecken,o=ecken.slice(2);
   s.stab(a,o.at(-1),.055,R).stab(b,o[0],.055,R).stab(a,b,.05,R);for(let i=1;i<6;i++){const t=i/6,x=a[0]+(b[0]-a[0])*t,z=a[2]+(b[2]-a[2])*t,k=nz?Math.min(1,Math.min(x-X1,X2-x)/(G1-X1)):Math.min(z-Z1,-z)/(-Z1/2),y=E+(FIRST-E)*k;s.stab([x,E,z],nz?[x,y,nz>0?ZM*k:Z1-ZM*k]:[nx<0?X1+(G1-X1)*k:X2-(X2-G2)*k,y,z],.028,R)}
   teil(4,s,voll);scheibe(ecken.length>3?viereck(a,b,o[0],o[1]):[a,b,o[0]].flat(),voll)}
  const s=new Satz();s.stab(l,r,.08,R);for(let x=G1+.2;x<G2;x+=.5)s.add(kugel(.05,8),R,x,FIRST+.13,ZM);for(const x of[G1,G2])s.stab([x,FIRST,ZM],[x,FIRST+.5,ZM],.04,R).add(kugel(.13),F.gold,x,FIRST+.56,ZM);const g=teil(4,s);waende.first=g}
 /* Heizung an der Rückwand: gusseiserner Rippenheizkörper mit Goldzier und Steinplatte */
 const anzeige=new T.MeshBasicNodeMaterial({color:0x2a3330}),luefter=[];
 {const s=new Satz(),x=M,z=Z1+.42,n=11,w=.15,L=n*w,y0=.2,y1=1.12;
  for(let i=0;i<n;i++){const u=x+(i-(n-1)/2)*w;for(const q of[-.09,.09])s.add(rohr(.052,.052,y1-y0,10),F.petrol,u,(y0+y1)/2,z+q);for(const y of[y0,y1])s.add(kugel(.075,10),F.petrol,u,y,z-.09).add(kugel(.075,10),F.petrol,u,y,z+.09).add(kiste(.13,.12,.2),F.petrol,u,y,z);
   s.add(kiste(.07,.05,.03),F.gold,u,(y0+y1)/2,z+.14)}
  s.stab([x-L/2,y1-.05,z],[x+L/2,y1-.05,z],.045,F.petrol2).stab([x-L/2-.12,y0+.02,z],[x+L/2+.12,y0+.02,z],.045,F.petrol2).stab([x-L/2+.05,(y0+y1)/2,z+.14],[x+L/2-.05,(y0+y1)/2,z+.14],.018,F.gold);
  for(const q of[-1,1])s.add(rohr(.05,.08,.16,10),F.gold,x+q*(L/2-.08),.12,z).stab([x+q*(L/2-.1),1.18,z],[x+q*(L/2-.1),1.34,z],.03,F.gold);
  s.add(kiste(L+.3,.07,.52),F.rahmen,x,1.36,z).add(kiste(L+.2,.05,.42),F.stein,x,1.31,z);
  /* Drehknopf und Rohre an der Wand entlang zur Wärmepumpe */s.add(rohr(.07,.07,.08,12),F.gold,x+L/2+.16,.36,z).stab([x+L/2+.16,y0+.02,z],[x+L/2+.16,.34,z],.03,0xb9713f);
  for(const h of[.12,.22])s.stab([x+L/2+.1,h,z-.2],[X2-.16,h,z-.2],.028,0xb9713f).stab([X2-.16,h,z-.2],[X2-.16,h,-4.3],.028,0xb9713f).stab([X2-.16,h,-4.3],[X2+.6,h,-4.3],.028,0xb9713f);
  teil(6,s)}
 /* Die Wärmepumpe selbst steht draußen auf einem Kiesbett, der Lüfter bläst vom Haus weg */
 {const s=new Satz(),[x,,z]=PUMPE,r=.44,y=.42,v=x+.34,D=0x2c4644;
  s.add(kiste(1.15,.12,1.8),F.stein,x,-.26,z).add(kiste(.9,.1,1.5),F.hell,x,-.17,z);for(const q of[-.5,.5])s.add(kiste(.6,.1,.12),0x55605e,x,-.08,z+q);
  s.add(kiste(.62,1.12,1.45),0xf1ead6,x,.53,z).add(kiste(.7,.07,1.53),F.petrol,x,1.12,z).add(kiste(.64,.08,1.47),F.petrol,x,.03,z);
  for(let i=0;i<6;i++)s.add(kiste(.03,.035,.26),D,v-.02,.28+i*.1,z-.55);
  s.add(new T.TorusGeometry(r,.045,8,30),F.petrol,v,y+.12,z+.17,0,Math.PI/2).add(rohr(r,r,.03,26),D,v-.02,y+.12,z+.17,0,0,Math.PI/2);
  const w=new Satz();for(let i=0;i<5;i++){const a=i*Math.PI*.4;w.add(kiste(r*.78,.15,.02),F.petrol2,Math.cos(a)*r*.48,Math.sin(a)*r*.48,0,.35,0,a)}w.add(kugel(.07),F.gold,0,0,0);
  const dose=new T.Group(),rad=w.bau(new T.Group());dose.position.set(v+.03,y+.12,z+.17);dose.rotation.y=Math.PI/2;dose.add(rad);luefter.push(rad);
  for(const q of[-.5,0,.5]){const h=r*Math.sqrt(1-q*q);s.stab([v+.08,y+.12-h,z+.17+q*r],[v+.08,y+.12+h,z+.17+q*r],.012,F.hell)}
  const g=teil(6,s);g.add(dose);const f=new T.Mesh(kiste(.03,.07,.16),anzeige);f.position.set(v-.01,.94,z-.55);g.add(f)}
 /* Palmen in Kübeln, sie ziehen als Letzte ein */
 const palmen=(liste,samen)=>{const s=new Satz(),l=[],q=rng(samen);for(const[x,z,h]of liste){const k=h<1?.72:1;s.add(rohr(.36,.26,.5,14),0xc8683f,x,.3,z).add(rohr(.4,.4,.1,14),0xd2754a,x,.56,z).add(rohr(.33,.33,.03,14),0x5a3823,x,.62,z);for(let i=0;i<6;i++)s.add(rohr(.075,.1,h/6+.03,8),i%2?0x8a6238:0x9c7144,x,.6+(i+.5)*h/6,z);
   for(let a=0;a<9;a++){const w=a*.7+q()*.3;for(let i=1;i<10;i++){const u=i/10,d=u*.72*k,y=.6+h+(Math.sin(u*2.5)*.34-u*u*.42)*k;for(const e of[-1,1])l.push({p:V(x+Math.sin(w)*d,y,z+Math.cos(w)*d),q:dreh(1.25,w+e*.95,0),s:.34*k*(1.1-u*.8),c:F.palme[q()*3|0]})}}}
  const g=teil(7,s);g.add(haufen(ZIPFEL,toon(0xffffff,{side:T.DoubleSide}),l));return g};
 /* Die an den Seiten stünden in der Beetansicht im Bild, spiel.js blendet sie dort aus */
 palmen(PALMEN.slice(0,6),51);waende.seite=palmen(PALMEN.slice(6),7);
 /* Baustelle: abgesteckter Platz am ersten Tag, danach Bretter, Steine und ein Gerüst */
 {const s=new Satz(),p=[[X1,-.4],[X2,-.4],[X2,Z1],[X1,Z1]];p.forEach(([x,z],i)=>{const[a,b]=p[(i+1)%4];s.stab([x,-.3,z],[x,.75,z],.04,F.brett).stab([x,.6,z],[a,.6,b],.014,0xa3421f)});teil(0,s,gruppe,0)}
 {const s=new Satz(),y=.06;for(let i=0;i<5;i++)s.add(kiste(2.3,.09,.24),i%2?F.brett:F.holz,2.7,y+.06+i*.1,-1.9+(i%2)*.1);for(let i=0;i<9;i++)s.add(kiste(.42,.19,.24),F.ziegel,7.4+(i%3)*.46,y+.1+(i/3|0)*.2,-2);
  s.add(rohr(.24,.2,.32,12),0x7f9aa3,6.3,y+.17,-3.4).add(rohr(.2,.2,.02,12),F.hell,6.3,y+.33,-3.4);teil(1,s,gruppe,6)}
 {const s=new Satz();for(const x of[3.4,5.4,7.4])for(const z of[Z1-.35,Z1-1.05])s.stab([x,-.3,z],[x,3.3,z],.04,F.brett);for(const h of[1.2,2.5])s.add(kiste(4.3,.07,.8),F.brett,5.4,h,Z1-.7);s.stab([3.4,-.2,Z1-1.05],[5.4,2.5,Z1-1.05],.03,F.brett).stab([7.4,-.2,Z1-1.05],[5.4,2.5,Z1-1.05],.03,F.brett);teil(3,s,gruppe,5)}
 /* Beregnungsanlage: Kupferrohre unter dem Dach mit Düsen über jedem Beet. Sichtbar macht sie spiel.js */
 const beregnung=new T.Group();{const s=new Satz(),K=0xb9713f,y=2.75;for(const z of[-1.95,-4.35]){s.stab([X1+.15,y,z],[X2-.15,y,z],.035,K);for(const x of[X1+.15,X2-.15])s.stab([x,y,z],[x,E,z],.02,K)}s.stab([X2-.15,y,-1.95],[X2-.15,y,-4.35],.035,K).stab([X2-.15,y,-3.15],[X2-.15,.2,-3.15],.035,K);
  for(const[x,z]of DUESEN)s.stab([x,y,z],[x,y-.12,z],.022,K).add(rohr(.03,.08,.08,10),F.petrol,x,y-.15,z);s.bau(beregnung);gruppe.add(beregnung)}
 return{gruppe,waende,glas,luefter,beregnung,waermeOrt:[M,.7,Z1+.95],zeig(stufe,warm){gruppe.visible=stufe!==null;for(const q of teile)q.g.visible=stufe!==null&&stufe>=q.ab&&stufe<=q.bis;anzeige.color.set(warm?0x9df07a:0x2a3330)}}}
/* Gemauerter Trog statt Holzrahmen */
export const trog=()=>{const s=new Satz();for(const q of[-1,1])s.add(kiste(2.7,.42,.12),F.ziegel,0,.21,q*.59).add(kiste(.12,.42,1.06),F.ziegel,q*1.29,.21,0).add(kiste(2.8,.06,.2),F.stein,0,.42,q*.58).add(kiste(.2,.06,1),F.stein,q*1.29,.42,0);return s.add(kiste(2.5,.34,1.08),0x4a2e1c,0,.2,0).bau(new T.Group())};
