/* Die Gäste als Bild: Falter und andere Tiere aus einfachen Formen, dazu ihre Bewegung. Regeln stehen in gaeste.js.
   Jede Figur schaut nach +z und ist rund eine Einheit groß. Gebaut wird ein Tier erst, wenn es zum ersten Mal da ist. */
import * as T from '../lib/grafik.js';
import {Satz,V,kiste,kugel,rohr,rng} from './zeichnen.js';
import {DING} from './bilder.js';
import {GAESTE,GAST} from './gaeste.js';
import {KAESTEN,VORGARTEN} from './bau.js';
const D=0x2b2220,W=0xf7f1e0;
/* Falter: [Saum, Fläche, Flecken auf dem vorderen und hinteren Flügel [x, z, Radius, Farbe], Schwänzchen] */
const AUGE=(x,z,r,a,b)=>[[x,z,r,a],[x,z,r*.58,b]],FALTER={
 weissling:[0xd9d4bf,0xfaf7ea,[[.52,.34,.09,0x4a443c],[.36,.16,.05,0x4a443c]]],
 zitrone:[0xc9bb35,0xf5e74e,[[.36,.18,.04,0xe8862a],[.28,-.2,.04,0xe8862a]]],
 pfauenauge:[0x4a2a1c,0xb8452b,[...AUGE(.5,.3,.12,0xf0cf6a,0x3b5fa8),...AUGE(.34,-.24,.12,0xd9cba4,0x2f4f9a),[.3,.34,.05,D]]],
 fuchs:[0x3a2a24,0xe97a2a,[[.28,.3,.06,D],[.42,.34,.05,0xf4d35a],[.52,.3,.05,D],[.34,.1,.05,D],[.24,-.14,.1,0x6b3a22],[.42,-.3,.035,0x5f8fd8],[.3,-.38,.035,0x5f8fd8]]],
 schwalbe:[D,0xf6de6e,[[.22,.32,.06,D],[.38,.36,.05,D],[.5,.2,.05,D],[.34,-.3,.05,0x4f78c0],[.2,-.36,.06,0xd6402b]],1],
 distel:[0x3b2c24,0xe59a5a,[[.5,.4,.05,W],[.6,.28,.04,W],[.3,.28,.06,D],[.4,.14,.05,D],[.24,-.28,.04,D],[.36,-.24,.04,D]]],
 blaeuling:[0xeaf0f8,0x5f92e6,[[.34,.2,.03,0x2f4f9a]]],
 admiral:[0x1d1815,0x342a25,[[.24,.12,.07,0xe0452a],[.34,.2,.075,0xe0452a],[.44,.27,.07,0xe0452a],[.54,.42,.05,W],[.62,.32,.035,W],[.4,-.3,.06,0xe0452a],[.28,-.38,.06,0xe0452a]]],
 apollo:[0xc2c3ba,0xfaf8ee,[[.28,.3,.06,D],[.44,.34,.06,D],[.5,.16,.05,D],...AUGE(.32,-.2,.085,D,0xe0382a),...AUGE(.2,-.34,.07,D,0xe0382a)]],
 trauermantel:[0xf2e2a4,0x5e2029,[[.5,.3,.035,0x6f9be0],[.44,.16,.035,0x6f9be0],[.38,-.22,.035,0x6f9be0],[.28,-.32,.035,0x6f9be0],[.3,.4,.04,0xf2e2a4]]],
 schiller:[0x2a2136,0x5a56e0,[[.3,.24,.05,W],[.44,.34,.05,W],[.52,.18,.04,W],[.24,-.18,.05,W],[.34,-.26,.045,W],...AUGE(.4,-.12,.05,0xe8862a,D)]],
 totenkopf:[0x2d241c,0x6e5636,[[.3,.24,.06,0x3a2d20],[.46,.34,.05,0xc9b07a],[.52,.18,.04,0x3a2d20],[.24,-.2,.15,0xe8b23e],[.28,-.26,.05,0x3a2d20]]],
 himmel:[0x14202e,0x2f9bf0,[[.3,.26,.11,0x6cc4ff],[.2,-.18,.11,0x6cc4ff],[.56,.4,.03,W],[.62,.28,.03,W]]]};
const scheibe=(rx,ry,rz)=>kugel(1,14).scale(rx,ry,rz);
function falter(id){const[saum,flaeche,flecken,schwanz]=FALTER[id],g=new T.Group(),k=new Satz(),dick=id==='totenkopf',fl=[];
 k.add(scheibe(dick?.1:.055,dick?.1:.055,dick?.4:.32),dick?0xd9a53a:D,0,.02,-.06).add(kugel(dick?.12:.075,10),dick?0x3a2d20:D,0,.03,.16);if(dick)k.add(kugel(.055,8),0xf0dfae,0,.13,.17);
 for(const q of[-1,1])k.stab([0,.05,.26],[q*.14,.14,.5],.012,D).add(kugel(.024,6),D,q*.14,.14,.5);k.bau(g);
 for(const q of[-1,1]){const f=new T.Group(),s=new Satz();
  for(const[a,y,c]of[[1,.012,saum],[.84,.024,flaeche]])s.add(scheibe(.37*a,y,.25*a),c,q*.36,0,.22,0,-q*.45,0).add(scheibe(.27*a,y,.24*a),c,q*.26,-.004,-.2,0,q*.5,0);
  if(schwanz)s.add(scheibe(.03,.014,.14),saum,q*.26,-.004,-.48,0,q*.2,0);
  flecken.forEach(([x,z,r,c],i)=>s.add(scheibe(r,.03+i*.008,r),c,q*x,0,z));s.bau(f,false);f.position.y=.04;g.add(f);fl.push(f)}
 return{g,fl}}
const gross=(x,y,z,r,sx,sy,sz)=>[kugel(r).scale(sx,sy,sz),x,y,z];
const fluegel=(g,farbe,rx,rz,x,y,z,ry=0)=>[-1,1].map(q=>{const f=new T.Group(),s=new Satz();s.add(scheibe(rx,.02,rz),farbe,q*rx*.95,0,0,0,q*ry,0);s.bau(f,false);f.position.set(q*x,y,z);g.add(f);return f});
const TIER={
 hummel(){const g=new T.Group(),s=new Satz();s.add(scheibe(.24,.23,.17),0x2b2220,0,0,.1).add(scheibe(.25,.24,.1),0xf0b52e,0,.01,.19).add(scheibe(.27,.26,.12),0xf0b52e,0,0,-.06).add(scheibe(.26,.25,.14),0x2b2220,0,0,-.19).add(scheibe(.17,.17,.12),W,0,0,-.31).add(kugel(.14),0x2b2220,0,.01,.33);for(const q of[-1,1])s.stab([q*.05,.1,.4],[q*.12,.2,.52],.014,D);s.bau(g);return{g,fl:fluegel(g,0xdcebf0,.24,.12,.07,.2,0,.4)}},
 marien(){const g=new T.Group(),s=new Satz();s.add(scheibe(.34,.25,.38),0xd8322a,0,.06,-.05).add(scheibe(.2,.15,.14),D,0,.07,.32).add(kugel(.045,8),W,-.11,.14,.38).add(kugel(.045,8),W,.11,.14,.38).add(kiste(.02,.02,.7),D,0,.305,-.06);for(const[x,y,z]of[[.17,.25,.08],[.22,.21,-.14],[.14,.24,-.27]])for(const q of[-1,1])s.add(kugel(.06,8),D,q*x,y,z);s.add(kugel(.06,8),D,0,.28,.17);for(const q of[-1,1]){s.stab([q*.06,.14,.42],[q*.13,.2,.54],.012,D);for(const z of[-.2,0,.2])s.stab([q*.2,0,z],[q*.4,-.14,z*1.3],.022,D)}s.bau(g);return{g}},
 stieglitz(){const g=new T.Group(),s=new Satz();s.add(scheibe(.2,.2,.3),0xb98a5a,0,.22,0).add(scheibe(.15,.15,.2),W,0,.16,.1).add(kugel(.15),0x2b2220,0,.46,.17).add(scheibe(.13,.12,.1),0xd6342a,0,.45,.26).add(scheibe(.155,.07,.1),W,0,.45,.15).add(new T.ConeGeometry(.045,.16,7),0xf0dcc0,0,.44,.4,Math.PI/2).add(kiste(.14,.04,.32),0x2b2220,0,.18,-.38,.2);for(const q of[-1,1])s.add(scheibe(.05,.13,.25),0x2b2220,q*.19,.25,-.07).add(scheibe(.045,.05,.17),0xf4c832,q*.21,.24,-.04).add(kugel(.022,6),W,q*.09,.51,.28).stab([q*.06,.06,.02],[q*.06,-.06,.04],.016,0x8a5a3a);s.bau(g);return{g}},
 libelle(){const g=new T.Group(),s=new Satz();s.add(kugel(.1),0x2f9a8c,0,0,.3).add(scheibe(.1,.1,.17),0x2f9a8c,0,0,.12).stab([0,0,0],[0,.01,-.72],.035,0x3fb4d8).add(kugel(.05,8),0x1f5f78,0,.01,-.74);for(const q of[-1,1])s.add(kugel(.07,8),0x7a2f2a,q*.07,.05,.35);for(const z of[-.2,-.4,-.58])s.add(rohr(.042,.042,.03,8),0x1f3f48,0,.004,z,Math.PI/2);s.bau(g);return{g,fl:[...fluegel(g,0xd4eef4,.33,.07,.05,.08,.17,-.12),...fluegel(g,0xd4eef4,.3,.08,.05,.07,.02,.16)]}},
 hoernchen(){const g=new T.Group(),s=new Satz(),F=0xb5562a,sch=new T.Group(),q2=new Satz();s.add(scheibe(.21,.27,.22),F,0,.3,0).add(scheibe(.14,.19,.12),W,0,.28,.12).add(scheibe(.16,.15,.17),F,0,.66,.1).add(kugel(.07),W,0,.61,.22).add(kugel(.022,6),D,0,.64,.285);for(const q of[-1,1])s.add(new T.ConeGeometry(.05,.17,5),F,q*.1,.85,.06,0,0,-q*.15).add(kugel(.028,6),D,q*.09,.7,.22).add(scheibe(.1,.12,.16),F,q*.14,.13,.06).stab([q*.15,.44,.1],[q*.05,.42,.26],.042,F).add(scheibe(.06,.04,.12),F,q*.13,.03,.16);s.add(kugel(.055,8),0x6b4a2a,0,.43,.28).bau(g);
  for(const[y,z,r]of[[.12,-.24,.12],[.3,-.36,.16],[.52,-.4,.18],[.74,-.34,.17],[.88,-.22,.12]])q2.add(kugel(r),F,0,y,z);q2.bau(sch);g.add(sch);return{g,schwanz:sch}},
 igel(){const g=new T.Group(),s=new Satz(),r=rng(5),B=0x6b4c34;s.add(scheibe(.3,.25,.37),B,0,.27,-.05).add(scheibe(.17,.15,.2),0xe2c49a,0,.2,.28).add(new T.ConeGeometry(.09,.2,9),0xe2c49a,0,.18,.48,Math.PI/2).add(kugel(.045,8),D,0,.19,.59);for(const q of[-1,1])s.add(kugel(.028,6),D,q*.09,.27,.42).add(kugel(.055,8),0xc9a27a,q*.13,.33,.28).add(scheibe(.06,.05,.09),0xc9a27a,q*.15,.04,.16).add(scheibe(.06,.05,.09),0xc9a27a,q*.15,.04,-.22);
  for(let i=0;i<46;i++){const a=r()*Math.PI*2,h=.15+r()*1.35,n=V(Math.cos(a)*Math.cos(h),Math.sin(h),Math.sin(a)*Math.cos(h));if(n.z>.72)continue;const p=[n.x*.28,.27+n.y*.23,-.05+n.z*.34];s.stab(p,[p[0]+n.x*.13,p[1]+n.y*.13,p[2]+n.z*.13-.04],.014,i%3?0x3f2c1e:0xc9a878)}s.bau(g);return{g}},
 fledermaus(){const g=new T.Group(),s=new Satz(),F=0x5a4650;s.add(scheibe(.13,.13,.2),F,0,0,0).add(kugel(.12),F,0,.05,.2);for(const q of[-1,1])s.add(new T.ConeGeometry(.055,.17,5),F,q*.08,.19,.19,0,0,-q*.2).add(kugel(.022,6),W,q*.05,.08,.31);s.bau(g);const fl=[-1,1].map(q=>{const f=new T.Group(),w=new Satz(),H=0x6f5664;w.add(scheibe(.28,.02,.2),H,q*.24,0,.02).add(scheibe(.24,.02,.15),H,q*.52,0,.04,0,q*.3,0).stab([0,.015,.14],[q*.45,.02,.2],.022,F).stab([q*.45,.02,.2],[q*.76,.01,.02],.018,F);w.bau(f);f.position.set(q*.08,.03,0);g.add(f);return f});return{g,fl}},
 schwaenzchen(){const g=new T.Group(),s=new Satz(),B=0x8a7058;s.add(scheibe(.13,.13,.28),B,0,0,0).add(kugel(.11),B,0,.02,.27).add(kiste(.3,.03,.16),0x3a2d26,0,0,-.33).stab([0,0,.36],[0,-.08,.72],.01,D);for(const q of[-1,1])s.add(kugel(.03,6),D,q*.07,.05,.34).stab([q*.03,.08,.34],[q*.16,.18,.5],.014,D).add(kugel(.045,6),W,q*.11,0,-.18);s.bau(g);return{g,fl:[...fluegel(g,0x9a8068,.32,.1,.08,.06,.1,-.25),...fluegel(g,0xee8a2e,.19,.1,.08,.04,-.08,.3)]}}};
const figur=id=>TIER[id]?.()??falter(id);
const klapp=(f,w)=>f.fl?.forEach((n,i)=>n.rotation.z=(i%2?1:-1)*w);
/* Bilder fürs Gästebuch, gemalt wie die Waren im Einkauf. Die Flieger zeigen den Rücken und den Kopf nach oben, damit man ihre Flügel sieht */
for(const{id}of GAESTE)DING['gast_'+id]=[1.15,()=>{},()=>{const f=figur(id),g=new T.Group(),boden=['marien','stieglitz','hoernchen','igel'].includes(id);klapp(f,.16);g.add(f.g);f.g.rotation.set(boden?0:id==='fledermaus'?.5:-1.05,boden?.55:id==='fledermaus'?.2:Math.PI+.25,0,'YXZ');f.g.scale.setScalar({hummel:1.1,stieglitz:1.35,igel:1.25,hoernchen:1.1,marien:1.25,fledermaus:.72,libelle:.85,schwaenzchen:.88}[id]??.92);f.g.position.y={stieglitz:.16,hoernchen:.02,igel:.2,marien:.42,libelle:.72,schwaenzchen:.5}[id]??.58;return g}];
/* So groß ist ein Gast im Garten. Etwas größer als in echt, sonst sähe man ihn auf dem Handy nicht */
const MASS={hummel:.5,marien:.34,stieglitz:.62,libelle:.72,hoernchen:.72,igel:.78,fledermaus:.95,schwaenzchen:.62,blaeuling:.4,himmel:.66,totenkopf:.6};
const TEICH=VORGARTEN.teich.ort,Y=-.27,KASTEN=KAESTEN.map(([a,b,c,d])=>[(a+b)/2,.62,(c+d)/2]);
/* Wege am Boden [x, z] */
const HOPSER=[[10.1,11.9],[9.9,13.5],[8.9,13.7],[9.7,12.9]],IGELWEG=[[6.1,13.1],[6.5,16.6],[8.9,16.9],[8.5,13.3]];
/* Um unbekannte Gäste läuft ein goldener Ring, auch durch Dachbalken hindurch sichtbar. platz(b, i) liefert [x, y, z] der Blüte oder null, wenn dort nichts Reifes mehr steht.
   Ergebnis: zeig(liste, unbekannt(id)), bewege(t, dt, nacht, ruhig, beet), unter(strahl), wo(id), gruppe */
export function gaesteBild(szene,platz,cam){
 const gruppe=new T.Group(),netz=new Map(),p=V(0,0,0),ring=new T.RingGeometry(.44,.5,36);szene.add(gruppe);let da=[];
 function hole(id){if(!netz.has(id)){const f=figur(id),g=new T.Group(),glanz=new T.Mesh(ring,new T.MeshBasicNodeMaterial({color:0xffc21a,transparent:true,depthTest:false,depthWrite:false,fog:false}));glanz.renderOrder=7;f.g.scale.setScalar(MASS[id]??.52);g.add(f.g);gruppe.add(g,glanz);f.g.traverse(o=>o.castShadow=false);netz.set(id,{...f,halt:g,glanz,takt:netz.size*1.7})}return netz.get(id)}
 /* Weicher Übergang zum nächsten Ziel, damit niemand springt */
 const zu=(n,x,y,z,k,dreh)=>{const o=n.halt.position;if(n.neu){o.set(x,y,z);n.neu=false}else{const dx=x-o.x,dz=z-o.z;if(dreh&&Math.hypot(dx,dz)>.004){const u=Math.atan2(dx,dz)-n.halt.rotation.y;n.halt.rotation.y+=Math.atan2(Math.sin(u),Math.cos(u))*Math.min(1,k*1.6)}o.lerp(p.set(x,y,z),Math.min(1,k))}};
 const strecke=(l,u)=>{const i=u|0,a=l[i%l.length],b=l[(i+1)%l.length],f=u-i;return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]};
 function bewegeEinen(n,a,t,dt,ruhig,o){const s=ruhig?0:t/1000+n.takt*3,id=a.id;
  if(id==='libelle'){const k=s/2.6|0,w=k*2.4;zu(n,TEICH[0]+Math.cos(w)*1.1,.55+.2*Math.sin(w*1.7),TEICH[1]+Math.sin(w*1.3)*.75,dt*4.5,true);klapp(n,ruhig?.1:Math.sin(t*.06)*.3);return}
  if(id==='fledermaus'){const w=s*1.25;zu(n,7.5+Math.cos(w)*2.6,2.3+.45*Math.sin(w*2.3),13.6+Math.sin(w*1.35)*1.9,dt*5,true);klapp(n,ruhig?.2:Math.sin(t*.022)*.75);return}
  if(id==='igel'){const[x,z]=strecke(IGELWEG,s*.085);zu(n,x,Y,z,1,false);const[x2,z2]=strecke(IGELWEG,s*.085+.02);n.halt.rotation.y=Math.atan2(x2-x,z2-z);n.g.rotation.z=ruhig?0:Math.sin(t*.011)*.06;return}
  if(id==='hoernchen'){/* Es hüpft ein Stück, sitzt dann aufrecht und knabbert */const u=s/4.2,i=u|0,f=Math.max(0,(u-i-.68)/.32),[x,z]=strecke(HOPSER,i+f),geht=f>0&&f<1;zu(n,x,Y+(geht?Math.abs(Math.sin(f*Math.PI*3))*.22:0),z,1,false);if(geht){const A=HOPSER[i%4],B=HOPSER[(i+1)%4];n.halt.rotation.y=Math.atan2(B[0]-A[0],B[1]-A[1])}n.g.rotation.x=geht?.35:ruhig?0:Math.max(0,Math.sin(t*.02))*.05;n.schwanz.rotation.x=ruhig?0:Math.sin(t*.004)*.09;return}
  const[x,y,z]=o;
  if(id==='marien'){const w=s*.25;zu(n,x+Math.cos(w)*.09,y-.06,z+Math.sin(w)*.09,dt*3,true);return}
  if(id==='stieglitz'){zu(n,x,y+.02,z,dt*3,false);const k=ruhig?0:Math.max(0,Math.sin(t*.0035))*Math.abs(Math.sin(t*.013));n.g.rotation.x=k*.75;n.halt.rotation.y=.6+(ruhig?0:Math.round(Math.sin(s*.4)*2)*.5);return}
  if(id==='hummel'||id==='schwaenzchen'){/* Steht vor der Blüte in der Luft und wechselt alle paar Sekunden die Seite */const w=(s/3.4|0)*2.1;zu(n,x+Math.cos(w)*.3,y+.1+(ruhig?0:Math.sin(t*.006)*.05),z+Math.sin(w)*.3,dt*3.2,false);const u=Math.atan2(x-n.halt.position.x,z-n.halt.position.z)-n.halt.rotation.y;n.halt.rotation.y+=Math.atan2(Math.sin(u),Math.cos(u))*Math.min(1,dt*6);klapp(n,ruhig?.3:Math.sin(t*.07)*.65);return}
  /* Falter: sitzt auf der Blüte und öffnet langsam die Flügel, dann eine Runde um die Pflanze */
  const u=s%9,fliegt=!ruhig&&u>5.6,f=(u-5.6)/3.4,w=f*Math.PI*4+n.takt;
  if(fliegt){const r=.55*Math.sin(f*Math.PI);zu(n,x+Math.cos(w)*r,y+.12+Math.sin(f*Math.PI)*.45+Math.sin(t*.012)*.06,z+Math.sin(w)*r,dt*5,true);klapp(n,.35+.75*Math.sin(t*.028))}else{zu(n,x,y+.03,z,dt*5,false);klapp(n,ruhig?.25:.55+.45*Math.sin(t*.0022))}}
 return{gruppe,
  zeig(liste,unbekannt){const ids=new Set(liste.map(h=>h[0]));for(const[id,n]of netz)if(!ids.has(id)){n.halt.visible=n.glanz.visible=false;n.fort=true}
   da=liste.map(([id,b,i])=>{const n=hole(id);if(n.fort!==false){n.fort=false;n.neu=true}n.fremd=unbekannt(id);return{id,b,i,n}})},
  /* beet: In der Beetansicht ist nur zu sehen, wer an diesem Beet sitzt, sonst null */
  bewege(t,dt,nacht,ruhig,beet){da.forEach(({id,b,i,n},j)=>{const a=GAST[id],wach=a.nacht?nacht>.5:nacht<.5;let o=null,hier=b;
    if(b!==undefined)o=platz(b,i);if(!o){hier=-1;o=KASTEN[j%KASTEN.length]}
    /* In der Beetansicht reicht das Bild nicht bis zu den Blüten hinauf, also sitzt er vorn auf halber Höhe */else if(beet!==null){p.copy(cam.position).sub({x:o[0],y:0,z:o[2]}).setY(0).setLength(.3);o=[o[0]+p.x,.42+(o[1]-.42)*.5,o[2]+p.z]}
    n.halt.visible=wach&&(beet===null||hier===beet);n.glanz.visible=n.halt.visible&&n.fremd;if(!n.halt.visible)return;
    bewegeEinen(n,a,t,dt,ruhig,o);if(n.glanz.visible){n.glanz.position.copy(n.halt.position);n.glanz.position.y+=.08;n.glanz.quaternion.copy(cam.quaternion);const k=ruhig?.3:t/1500%1;n.glanz.scale.setScalar(.85+k*.45);n.glanz.material.opacity=ruhig?.9:1-k*k}})},
  /* Welcher Gast ist gemeint? Er ist klein und bewegt sich, deshalb zählt auch knapp daneben */
  unter(strahl,nah=.42){let best='',d=nah;for(const{id,n}of da){if(!n.halt.visible)continue;const e=strahl.ray.distanceToPoint(p.copy(n.halt.position).setY(n.halt.position.y+.1));if(e<d)d=e,best=id}return best},
  wo:id=>netz.get(id)?.halt.position,
  froh(id){const n=netz.get(id);if(n)n.takt+=1.9}}}
