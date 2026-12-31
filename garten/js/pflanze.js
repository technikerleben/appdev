/* Baut jede Sorte aus fünf gemeinsamen Grundformen (Blatt, Halm, Blütenblatt, Kugel, Stiel).
   Alle Pflanzen einer Fläche teilen sich fünf Netze: Speicher und Zeichenaufwand bleiben klein. */
import * as T from '../lib/grafik.js';
import {V,rng,weich,toon,tusche,blattform,HERZ,ZIPFEL,dreh} from './zeichnen.js';
import {lies} from './sorten.js';
const FORM={blatt:HERZ,halm:blattform([[0,0],[.05,.3],[.04,.75],[0,1]]),zipfel:ZIPFEL,fleck:new T.CircleGeometry(1,14).rotateX(-Math.PI/2),kugel:new T.SphereGeometry(1,12,9),stiel:new T.CylinderGeometry(1,1,1,6).translate(0,.5,0)};
const GRUEN=[0x4f8a35,0x6fa83f,0x5b9438],UNREIF=0x9dbb55,GOLD=2.39996;
const c=new T.Color(),c2=new T.Color(),AUF=V(0,1,0);

/* Liefert die Teile einer Pflanze. wuchs 0–1: bis .6 wächst das Grün, danach Blüte oder Frucht. */
export function teile(k,x,y,z,wuchs,samen,gib){
 const s=lies(k),A=k.slice(0,2),a=s.art,r=rng(samen),g=weich(wuchs/.65),b=weich((wuchs-.5)/.35),reif=weich((wuchs-.75)/.2),H=a.hoch*g*(.92+r()*.16),dreh0=r()*6.3,pick=()=>GRUEN[r()*3|0];
 if(g<=.01)return;
 const teil=(f,px,py,pz,q,sx,sy,sz,farbe)=>gib(f,V(x+px,y+py,z+pz),q,V(sx,sy,sz),farbe);
 const blatt=(px,py,pz,neig,dr,gr,farbe=pick(),f='blatt',br=1)=>teil(f,px,py,pz,dreh(neig,dr,0),gr*br,gr,gr,farbe);
 const stiel=(px,pz,qx,qz,h,d,farbe=GRUEN[0])=>{const v=V(qx-px,h,qz-pz),l=v.length();teil('stiel',px,0,pz,new T.Quaternion().setFromUnitVectors(AUF,v.normalize()),d,l,d,farbe)};
 const reifFarbe=()=>c.set(UNREIF).lerp(c2.set(s.farbe),reif).getHex();
 const ruhe=dreh(0,0,0);
 ({stab(){
   if(A==='to'||A==='gu')teil('stiel',0,0,0,ruhe,.02,a.hoch*1.02,.02,0x9a6236);else stiel(0,0,0,0,H,.022);
   const n=a.hoch>1?17:12;for(let i=0;i<n;i++){const h=H*(.14+.84*i/n);blatt(0,h,0,.95+r()*.45,dreh0+i*GOLD,(.3+r()*.08)*(.5+.5*g))}
   /* Aubergine und Gurke: wenige, große Früchte, die nach unten hängen */
   if(A==='au'||A==='gu'){if(b>0){const m=s.mass,anz=Math.round((A==='au'?4:6)/Math.sqrt(m)),R=(A==='au'?.095:.06)*m*b,[d,l]=A==='au'?[[1,1.45],[.62,2.1]][s.form]:[[.95,3.1],[1.1,1.8]][s.form];
     for(let i=0;i<anz;i++){const w=dreh0+i*2.1,oben=Math.max(H*(.42+.45*i/anz),R*l*2+.04),ab=.17+R*d,x=Math.cos(w)*ab,z=Math.sin(w)*ab;teil('kugel',x,oben-R*l,z,ruhe,R*d,R*l,R*d,reifFarbe());
      if(A==='au')teil('kugel',x,oben-R*.18,z,ruhe,R*d*.72,R*.34,R*d*.72,GRUEN[0]);else teil('zipfel',x,oben-R*l*2,z,dreh(2.6,w,0),R*1.6,R*1.6,R*1.6,0xf5c542)}}
    return}
   if(b>0){const m=s.mass,anz=Math.round((a.hoch>1?9:A==='ch'?10:6)/Math.sqrt(m)),R=(A==='ch'?.062:.088)*m*b,f=A==='to'?[[1,1,1],[.78,1.45,.78],[1.25,.82,1.25]][s.form]:A==='ch'?[[.62,2.3,.62],[1,1,1]][s.form]:[[1,1.2,1],[.72,1.75,.72]][s.form];
    for(let i=0;i<anz;i++){const w=dreh0+i*2.1,h=H*(.2+.62*i/anz),ab=.13+R*.7;teil('kugel',Math.cos(w)*ab,h,Math.sin(w)*ab,dreh(0,w,0),R*f[0],R*f[1],R*f[2],reifFarbe())}}},
  /* Erdbeere: flache Blätter, darunter hängen Früchte am Rand */
  beere(){for(let i=0;i<16;i++)blatt(0,.03,0,.55+.75*(i%4)/3+r()*.15,dreh0+i*GOLD,(.3+r()*.07)*g);
   if(b>0)for(let i=0;i<6;i++){const w=dreh0+i*1.047,m=s.mass,q=.24+.05*(i%2),R=.075*m*b,x=Math.cos(w)*q,z=Math.sin(w)*q;stiel(0,0,x,z,.24*g,.008);if(i===5)for(let j=0;j<5;j++)teil('zipfel',x,.26*g,z,dreh(1.3,j*1.257,0),.075,.075,.075,0xfbf6ea);
    else{teil('kugel',x,.2*g,z,ruhe,R*(s.form?.82:1),R*(s.form?1.45:1.1),R*(s.form?.82:1),reifFarbe());for(let j=0;j<3;j++)blatt(x,.2*g+R*(s.form?1.2:.9),z,1.2,w+j*2.1,R*1.1,GRUEN[1])}}},
  /* Beerensträucher: überhängende Ruten mit Laub, daran die Früchte je Art */
  strauch(){const m=s.mass,ruten=A==='hd'||A==='sg'?7:6,lang=A==='hb'||A==='bb',holz=lang?0x7f8a4a:0x8a6238,punkt=(w,t)=>{const q=(lang?.05+.24*t*t:.03+.24*t);return[Math.cos(w)*q,H*(t-(lang?.16*t*t*t:0)),Math.sin(w)*q]};
   for(let i=0;i<ruten;i++){const w=dreh0+i*GOLD,h=.78+r()*.22;let a=punkt(w,0);
    for(const t of[.5,1]){const e=punkt(w,t*h),v=V(e[0]-a[0],e[1]-a[1],e[2]-a[2]),l=v.length();teil('stiel',...a,new T.Quaternion().setFromUnitVectors(AUF,v.normalize()),.013,l,.013,holz);a=e}
    const n=lang?5:6;for(let j=0;j<n;j++){const[x,y,z]=punkt(w,h*(.3+.7*(j+1)/n));blatt(x,y,z,.85+r()*.5,w+j*GOLD,(A==='hd'?.13:A==='sg'?.15:.18)*(.5+.5*g),pick())}
    if(b<=0)continue;
    const je=lang?2:A==='sg'?3:A==='hd'?3:2;for(let j=0;j<je;j++){const[x,y,z]=punkt(w,h*(.52+.5*j/je+r()*.08)),u=w+(j%2?1:-1)*.8,X=x+Math.cos(u)*.14,Z=z+Math.sin(u)*.14,f=reifFarbe();
     if(lang){/* aus kleinen Kügelchen */const R=.036*m*b,hoch=s.form?4:3;for(let e=0;e<hoch;e++)for(let q=0;q<(e===hoch-1?1:3);q++)teil('kugel',X+(e===hoch-1?0:Math.cos(q*2.1+e)*R*(s.form?.75-.12*e:.8)),y-.03-e*R*1.05,Z+(e===hoch-1?0:Math.sin(q*2.1+e)*R*(s.form?.75-.12*e:.8)),ruhe,R,R,R,f)}
     else if(A==='jb'){/* hängende Rispe */const R=.034*m*b,k=s.form?7:4;for(let e=0;e<k;e++)teil('kugel',X+Math.cos(e*2.4)*R*.7,y-.02-e*R*1.15,Z+Math.sin(e*2.4)*R*.7,ruhe,R*(1-e*.05),R*(1-e*.05),R*(1-e*.05),f)}
     else if(A==='hd')for(let e=0;e<3;e++){const R=.042*m*b;teil('kugel',X+Math.cos(e*2.1)*R,y-.02-e%2*R*.6,Z+Math.sin(e*2.1)*R,ruhe,R,R*(s.form?.7:1),R,f)}
     else{const R=.055*m*b;teil('kugel',X,y-.05-R,Z,ruhe,R,R*(s.form?1.5:1.05),R,f);blatt(X,y-.05-R*(s.form?2.3:1.9),Z,2.6,w,R*.7,0x8a6238,'zipfel')}}}},
  /* Bäumchen mit runder Krone. Zitrusfrüchte hängen in der Krone, Kakao wächst direkt am Stamm. Kaffee ist ein Strauch in Etagen, die Kirschen sitzen dicht an den Zweigen. */
  baum(){if(A==='ka'||A==='kr'){const m=s.mass,W=(A==='ka'?.27:.31)*(.4+.6*g),L=(A==='ka'?.17:.23)*(.45+.55*g),st=5;teil('stiel',0,0,0,ruhe,.028,H*.95,.028,0x7d5a38);
    for(let e=0;e<st;e++){const y=H*(.28+.155*e),l=W*(1-e*.16),je=e===st-1?3:4;for(let j=0;j<je;j++){const w=dreh0+e*.8+j*6.283/je,cx=Math.cos(w),cz=Math.sin(w);teil('stiel',0,y,0,new T.Quaternion().setFromUnitVectors(AUF,V(cx,.25,cz).normalize()),.011,l,.011,0x7d5a38);
      for(let q=0;q<3;q++){const u=l*(.4+.3*q);for(const o of[-1,1])if(q<2||o>0)blatt(cx*u,y+u*.25,cz*u,q===2?1.3:1.15,q===2?w:w+o*1.1,L,[0x2f6a30,0x3f7f35,0x4f8f3c][(e+j+q)%3],'blatt',A==='ka'?.5:.72)}
      if(b>0&&e<4){const R=(A==='ka'?.034:.03)*m*b;for(let q=0;q<(A==='ka'?3:4);q++){const u=l*(.32+.17*q),v=q%2?1:-1;teil('kugel',cx*u-cz*v*R,y+u*.25-R*.9,cz*u+cx*v*R,ruhe,R,R*(s.form?1.4:1.05),R,reifFarbe())}}}}return}
   const kk=A==='kk',m=s.mass,Y=H*(kk?.78:.7),R=(kk?.2:.24)*(.45+.55*g),n=kk?20:34;teil('stiel',0,0,0,ruhe,kk?.04:.03,Y,kk?.04:.03,0x8a6238);
   for(let i=0;i<n;i++){const t=(i+.5)/n,h=1-2*t,q=Math.sqrt(1-h*h),w=dreh0+i*GOLD;blatt(Math.cos(w)*q*R*.6,Y+h*R*.75,Math.sin(w)*q*R*.6,kk?1.5+t*.8:.5+t*1.5,w,(kk?.3:.17)*(.45+.55*g),kk?(i%5?[0x3f7a35,0x55923f][i%2]:0xa9683c):[0x3a7a34,0x4f9240,0x2f6a30][i%3],'blatt',kk?.62:.95)}
   if(b<=0)return;
   if(kk){const f=s.form?[1,1.25,1]:[.78,1.75,.78],r1=.072*m*b;for(let i=0;i<5;i++){const w=dreh0+i*2.2,ab=.035+r1*f[0],h=H*(.2+.1*i);teil('kugel',Math.cos(w)*ab,h,Math.sin(w)*ab,dreh(0,w,0),r1*f[0],r1*f[1],r1*f[2],reifFarbe())}return}
   const r1=(A==='zi'?.058:.068)*m*b,oval=A==='zi'?!s.form:s.form,anz=Math.round(9/Math.sqrt(m));
   for(let i=0;i<anz;i++){const t=(i+.5)/anz,h=.55-1.35*t,q=Math.sqrt(Math.max(.1,1-h*h)),w=dreh0+i*2.4,x=Math.cos(w)*q*R*1.12,z=Math.sin(w)*q*R*1.12,y=Y+h*R*.95;teil('kugel',x,y,z,ruhe,r1*(oval?.88:1),r1*(oval?1.32:1),r1*(oval?.88:1),reifFarbe())}
   for(let i=0;i<4;i++){const w=dreh0+i*1.6+.5;for(let j=0;j<5;j++)teil('zipfel',Math.cos(w)*R*.8,Y+R*.75,Math.sin(w)*R*.8,dreh(1.2,j*1.257,0),.05,.05,.05,0xfdf8ee)}},
  /* Orchidee: breite Blätter am Boden, darüber zwei Bögen voller Blüten */
  orchidee(){const m=s.mass;for(let i=0;i<6;i++)blatt(0,.02,0,1.05+(i%2)*.2,dreh0+i*1.05,.36*g,[0x4a8a3e,0x3b7836][i%2],'blatt',.55);
   for(let j=0;j<2;j++){const w=dreh0+j*2.7,punkt=t=>[Math.cos(w)*(.03+.27*t*t),H*(1.12*t-.24*t*t*t),Math.sin(w)*(.03+.27*t*t)];let a=punkt(0);
    for(let i=1;i<=5;i++){const e=punkt(i/5),v=V(e[0]-a[0],e[1]-a[1],e[2]-a[2]),l=v.length();teil('stiel',...a,new T.Quaternion().setFromUnitVectors(AUF,v.normalize()),.011,l,.011,0x6f8f3f);a=e}
    if(b<=0)continue;for(let i=0;i<5;i++){const[px,h,pz]=punkt(.5+i*.125),R=.105*m*b*(1-i*.08),kopf=dreh(1.05,w+(i%2?.75:-.75),0),schmal=s.form?.55:1.15;
     for(let q=0;q<5;q++)teil('zipfel',px,h,pz,kopf.clone().multiply(dreh(1.4,q*1.257,0)),R*2*schmal,R*(s.form?1.25:1),R,c.set(s.farbe).offsetHSL(0,0,q%2?-.02:.01).getHex());
     const o=V(0,R*.16,R*.14).applyQuaternion(kopf);teil('kugel',px+o.x,h+o.y,pz+o.z,kopf,R*.24,R*.2,R*.3,k[2]==='3'?0xb8452e:0xc2356e)}}},
  knolle(){if(A==='mh'){/* Möhre: feines Laub, die Wurzel schaut aus der Erde */const R=.12*s.mass*(.35+.65*b)*g,lang=s.form;for(let i=0;i<9;i++){const w=dreh0+i*GOLD,n=.12+r()*.32,L=a.hoch*g*(.75+r()*.3),q=dreh(n,w,0),o=V(0,1,0).applyQuaternion(q);teil('halm',0,R*.6,0,q,L,L,L,pick());for(let j=1;j<5;j++)blatt(o.x*L*j*.2,R*.6+o.y*L*j*.2,o.z*L*j*.2,.7,w+(j%2?1.3:-1.3),.13*g)}
    return teil('kugel',0,lang?R*.2:R*.25,0,ruhe,R*(lang?.72:1.05),R*(lang?1.9:1),R*(lang?.72:1.05),s.farbe)}
   const R=.13*s.mass*(.35+.65*b)*g,oben=R*(s.form?1.35:1);for(let i=0;i<6;i++)blatt(0,oben,0,.12+r()*.4,dreh0+i*1.05,.34*g);{teil('kugel',0,s.form?R*.15:R*.3,0,ruhe,R*(s.form?.8:1),R*(s.form?1.7:1),R*(s.form?.8:1),s.farbe)}},
  rosette(){const n=s.form?15:22;for(let i=0;i<n;i++){const t=i/n;blatt(0,.03+t*.07,0,(s.form?1.15:1.3)*(1-t)+(s.form?.35:.08),dreh0+i*GOLD,(.42-.16*t)*s.mass*g,k[2]==='3'?(r()<.4?0x8a4038:0x8fb344):c.set(s.farbe).offsetHSL(0,0,t*.1-.03).getHex())}
   if(!s.form)teil('kugel',0,.12*s.mass*g,0,ruhe,.13*s.mass*g,.12*s.mass*g,.13*s.mass*g,c.set(s.farbe).offsetHSL(0,0,.09).getHex())},
  busch(){const fein=s.form,n=fein?34:22,m=s.mass;for(let i=0;i<4;i++){const w=dreh0+i*1.57;stiel(0,0,Math.cos(w)*.09*m,Math.sin(w)*.09*m,H*m*.8,.012)}
   for(let i=0;i<n;i++){const t=i/n,w=dreh0+i*GOLD,q=(.13-.09*t)*m;blatt(Math.cos(w)*q,H*m*(.15+.8*t),Math.sin(w)*q,.5+(1-t)*.8,w+1.57,(A==='pe'?(fein?.12:.17):fein?.14:.23)*m*g,c.set(s.farbe).offsetHSL(0,0,(r()-.5)*(A==='pe'?.12:.07)).getHex(),'blatt',A==='sb'&&fein?.42:1)}
   if(A==='sb'&&b>0)for(let i=0;i<3;i++){const w=dreh0+i*2.1,q=.07*m;stiel(0,0,Math.cos(w)*q,Math.sin(w)*q,H*m*1.15,.008,0x7f9a68);for(let j=0;j<4;j++){const R=.028*m*b*(1.1-j*.15);teil('kugel',Math.cos(w)*q,H*m*1.15+j*.045*m,Math.sin(w)*q,ruhe,R,R,R,0x7f6fc0)}}},
  horst(){const m=s.mass;for(let i=0;i<(s.form?20:30);i++){const w=r()*6.3,q=r()*.09;blatt(Math.cos(w)*q,0,Math.sin(w)*q,r()*.42,w,(s.form?.62:.5)*g*(.75+r()*.4),pick(),'halm')}
   if(b>0)for(let i=0;i<4;i++){const w=dreh0+i*1.6,q=.11;stiel(0,0,Math.cos(w)*q,Math.sin(w)*q,H*.95,.009);const R=.07*m*b;teil('kugel',Math.cos(w)*q,H*.95+R*.5,Math.sin(w)*q,ruhe,R,R*.95,R,s.farbe)}},
  aehre(){for(let i=0;i<16;i++)blatt(0,0,0,.3+r()*.7,dreh0+i*GOLD,.34*g,0x8fa37c,'halm');
   for(let i=0;i<9;i++){const w=dreh0+i*GOLD,q=.05+.15*Math.sqrt(i/9),h=H*(.8+r()*.25);stiel(0,0,Math.cos(w)*q,Math.sin(w)*q,h,.007,0x7f9a68);
    if(b>0){for(let j=0;j<4;j++){const R=.03*s.mass*b*(1.15-j*.17);teil('kugel',Math.cos(w)*q,h+j*.045*s.mass,Math.sin(w)*q,ruhe,R,R*1.25,R,s.farbe)}if(s.form)for(const u of[0,2.1,4.2])blatt(Math.cos(w)*q,h+.17*s.mass,Math.sin(w)*q,.35,u,.12*s.mass*b,s.farbe,'zipfel')}}},
  blume(){const riese=a.hoch>1.3,m=s.mass,koepfe=riese?1:a.hoch<.7?2:3,mitte=riese?0x5a3823:A==='mo'?0x2e2a22:A==='da'?0xd9a02c:0xe0b13a;
   for(let j=0;j<koepfe;j++){const w=dreh0+j*2.1,q=koepfe>1?.13:0,h=H*(1-j*.14),px=Math.cos(w)*q,pz=Math.sin(w)*q;stiel(0,0,px,pz,h,riese?.028:.013);
    for(let i=0;i<(riese?7:4);i++)blatt(px*(i/5),h*(.12+.7*i/(riese?7:4)),pz*(i/5),1+r()*.4,w+i*GOLD,(riese?.36:.23)*(.5+.5*g));
    if(b<=0)continue;const R=(riese?.31:a.hoch<.7?.17:.19)*m*b,voll=s.form,ringe=voll?3:1,mz=A==='mo'&&!voll?5:voll===2?12:A==='ko'&&!voll?8:riese?15:11;
    /* Kopf leicht zur Sonne geneigt */
    const kopf=dreh(riese?.55:.28,.8+r()*.5,0);
    /* Ranunkel: viele runde Blätter dicht übereinander, innen aufrecht wie eine Kugel. Offen zeigt sie die dunkle Mitte. */
    if(A==='rk'){const lagen=s.form?3:5;for(let v=0;v<lagen;v++)for(let i=0;i<8;i++){const t=v/(s.form?4:lagen-1),L=R*(1.05-t*.3);teil('zipfel',px,h+v*.004,pz,kopf.clone().multiply(dreh(1.3-t*1.12,i*.785+v*.42,0)),L*2,L,L,c.set(s.farbe).offsetHSL(0,0,(v%2?.045:-.02)-(i%2)*.02).getHex())}
     const M=R*(s.form?.3:.2),o=V(0,s.form?.02:R*.5,0).applyQuaternion(kopf);teil('kugel',px+o.x,h+o.y,pz+o.z,kopf,M,M*.8,M,s.form?0x2e2a22:0x9fb04a);continue}
    for(let v=0;v<ringe;v++)for(let i=0;i<mz;i++){const t=v/ringe,q2=kopf.clone().multiply(dreh(1.38-t*.85,i*6.283/mz+v*.28,0)),L=R*(1-t*.28),br=L*(A==='mg'?.72:A==='mo'?2:A==='ko'?1.45:voll===2?.62:1);teil('zipfel',px,h+.01+v*.012,pz,q2,br,L,L,c.set(s.farbe).offsetHSL(0,0,t*.07-(i%2)*.018).getHex())}
    if(!voll||riese){const M=R*(riese?.42:A==='mo'?.22:.27);teil('kugel',px,h+.015,pz,kopf,M,M*.5,M,mitte)}}}
 })[a.bau]()}

/* Eine Pflanzfläche. setze([{k,x,y,z,wuchs,samen,welk,nass}]) zeichnet alle Pflanzen neu.
   Ein Eintrag ohne k mit fleck:Farbe malt nur einen runden Fleck auf die Erde. */
export class Beet{
 constructor(szene){this.szene=szene;this.netz={};this.mat=toon(0xffffff,{side:T.DoubleSide});this.gruppe=new T.Group();szene.add(this.gruppe)}
 setze(pflanzen){const l={blatt:[],halm:[],zipfel:[],kugel:[],stiel:[],fleck:[]},flach=dreh(0,0,0);
  for(const p of pflanzen){const f=p.fleck??(p.nass?0x3a2214:null);if(f!==null)l.fleck.push([V(p.x,p.y+.012,p.z),flach,V(p.nass||p.gross?.23:.12,1,p.nass||p.gross?.23:.12),f]);if(!p.k)continue;
   const kipp=p.welk?new T.Quaternion().setFromEuler(new T.Euler(.16,0,.2)):null;
   teile(p.k,p.x,p.y,p.z,p.wuchs,p.samen,(f,o,q,s,farbe)=>{if(kipp){o.x-=p.x;o.y-=p.y;o.z-=p.z;o.applyQuaternion(kipp);o.y*=.74;o.x+=p.x;o.y+=p.y;o.z+=p.z;q=kipp.clone().multiply(q);if(f==='blatt'||f==='halm')q.multiply(dreh(.55,0,0));farbe=c.set(farbe).lerp(c2.set(0xa8945a),.45).getHex()}l[f].push([o,q,s,farbe])})}
  const M=new T.Matrix4();this.zahl=0;
  for(const f in l){const n=l[f].length;let m=this.netz[f];
   if(!m||m.userData.platz<n){if(m){this.gruppe.remove(m,m.userData.linie??m);m.dispose()}
    const platz=Math.max(64,Math.ceil(n*1.4));m=this.netz[f]=new T.InstancedMesh(FORM[f],this.mat,platz);m.userData.platz=platz;m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.setColorAt(0,c.set(0xffffff));this.gruppe.add(m);
    if(f==='kugel'){const li=new T.InstancedMesh(FORM[f],linie(),platz);li.instanceMatrix=m.instanceMatrix;li.frustumCulled=false;m.userData.linie=li;this.gruppe.add(li)}}
   l[f].forEach(([o,q,s,farbe],i)=>{m.setMatrixAt(i,M.compose(o,q,s));m.setColorAt(i,c.set(farbe))});
   m.count=n;m.visible=n>0;m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;if(m.userData.linie){m.userData.linie.count=n;m.userData.linie.visible=n>0}this.zahl+=n}}}
let lin;const linie=()=>{if(!lin){lin=new T.MeshBasicNodeMaterial({color:0x2e2013,side:T.BackSide});lin.positionNode=T.positionLocal.add(T.normalLocal.mul(.009))}return lin};
