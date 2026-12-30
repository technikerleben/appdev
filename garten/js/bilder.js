/* Kleine Warenbilder, gezeichnet mit der Grafik des Spiels statt als Dateien.
   hol(id) liefert ein <img>. Das Bild erscheint, sobald arbeite() es gemalt hat. */
import * as T from '../lib/grafik.js';
import {Satz,kiste,rohr,kugel} from './zeichnen.js';
import {Beet} from './pflanze.js';
import {ARTEN,lies} from './sorten.js';
const H=0x9a6236,S=0xb4bebe,G=0x3f6b56,To=0xc8683f,E=0x5a3823,Bl=0x4b7f8c,ring=(R,d,a)=>new T.TorusGeometry(R,d,8,28,a);
export const DING={
 glas:[1.35,s=>s.add(kiste(1.05,1.2,.05),0xbfe0dc,0,.65,0).add(kiste(1.15,.07,.09),G,0,.05,0).add(kiste(1.15,.07,.09),G,0,1.25,0).add(kiste(.07,1.2,.09),G,-.55,.65,0).add(kiste(.07,1.2,.09),G,.55,.65,0).add(kiste(.05,.7,.06),0xf4fffb,-.2,.75,.02,0,0,-.5).add(kiste(.05,.4,.06),0xf4fffb,.05,.6,.02,0,0,-.5)],
 lack:[1.5,s=>s.add(rohr(.42,.42,.8,20),S,0,.42,0).add(rohr(.43,.43,.42,20),G,0,.42,0).add(rohr(.45,.45,.07,20),0xd5dcda,0,.84,0).add(rohr(.36,.36,.03,20),G,0,.88,0).add(ring(.44,.025,Math.PI),S,0,.8,0).stab([.1,.9,.1],[.42,1.5,.1],.045,H).add(kiste(.2,.16,.1),0xe0b54a,.12,.95,.1,0,0,-.49)],
 scharnier:[1,s=>{for(const[x,y]of[[-.12,.72],[.12,.24]])s.add(kiste(.8,.3,.06),0xe0b54a,x+.3,y,0).add(rohr(.08,.08,.38,12),0xc4953a,x-.16,y,.03).add(kugel(.05),0x7d5a20,x+.2,y,.05).add(kugel(.05),0x7d5a20,x+.52,y,.05)}],
 messer:[1.2,s=>s.add(rohr(.09,.11,.6,12),H,0,.3,0).add(rohr(.12,.12,.06,12),0xe0b54a,0,.62,0).add(kiste(.3,.5,.04),S,0,.9,0)],
 tuete:[1.3,s=>s.add(kiste(.86,1.15,.1),0xf1e2bd,0,.6,0).add(kiste(.9,.2,.13),0x8c5ac0,0,1.12,0).add(ring(.17,.05,4.2),0xa3421f,0,.74,.07,0,0,-1.3).add(kiste(.09,.16,.06),0xa3421f,0,.47,.07).add(kugel(.065),0xa3421f,0,.3,.08)],
 duenger:[1.3,s=>s.add(rohr(.44,.5,.85,14),0xc9a873,0,.43,0).add(rohr(.2,.44,.2,14),0xc9a873,0,.95,0).add(rohr(.22,.22,.07,14),0xa3421f,0,1.06,0).add(rohr(.34,.18,.2,14),0xd8ba88,0,1.18,0).add(kugel(.15),0x4f8a35,-.09,.5,.42).add(kugel(.15),0x6fa83f,.11,.6,.41)],
 korb:[1.2,s=>s.add(rohr(.55,.4,.42,18),0xb98245,0,.21,0).add(ring(.55,.05),0x8a5a2c,0,.42,0,Math.PI/2).add(ring(.48,.045),0x8a5a2c,0,.2,0,Math.PI/2).add(ring(.5,.04,Math.PI),0x8a5a2c,0,.42,0)],
 paket:[1.1,s=>s.add(kiste(1.3,.85,.95),0xc99a62,0,.42,0).add(kiste(.12,.87,.97),0xa3421f,0,.42,0).add(kiste(1.32,.87,.12),0xa3421f,0,.42,0).add(kugel(.12),0xa3421f,-.13,.92,0).add(kugel(.12),0xa3421f,.13,.92,0)],
 kanne:[1.3,s=>s.add(rohr(.36,.42,.7,20),Bl,-.3,.35,0).add(ring(.36,.04),0x3a636d,-.3,.7,0,Math.PI/2).stab([.06,.2,0],[.7,.95,0],.05,Bl).add(rohr(.16,.06,.14),0x3a636d,.75,1,0,0,0,-.8).add(ring(.32,.045,Math.PI),Bl,-.35,.7,0)],
 schere:[1.7,s=>s.stab([-.1,.75,0],[.32,1.6,0],.05,S).stab([.1,.75,.05],[-.32,1.6,.05],.05,S).stab([-.1,.75,0],[-.42,.1,0],.075,0xa3421f).stab([.1,.75,.05],[.42,.1,.05],.075,0xa3421f)],
 schaufel:[1.7,s=>s.add(kiste(.44,.07,.09),H,0,1.62,0).stab([0,1.62,0],[0,.62,0],.05,H).add(kiste(.44,.42,.06),S,0,.45,0).add(rohr(.22,.04,.3,4),S,0,.1,0)],
 topf:[.7,s=>s.add(rohr(.34,.25,.42),To,0,.21,0).add(rohr(.38,.38,.1),0xd2754a,0,.42,0).add(rohr(.32,.32,.02),E,0,.475,0)],
 kuebel:[1.3,s=>{s.add(kiste(1.2,.75,1.2),H,0,.4,0).add(kiste(1.3,.1,1.3),0xb07a48,0,.8,0).add(kiste(1.05,.03,1.05),E,0,.86,0)}],
 ampel:[1.75,s=>{s.add(rohr(.45,.25,.34),0x7a5a3c,0,.35,0).add(rohr(.42,.42,.02),E,0,.53,0);for(const a of[0,2.1,4.2])s.stab([Math.cos(a)*.43,.5,Math.sin(a)*.43],[0,1.6,0],.015,0x3a2817)}],
 tonne:[1.9,s=>s.add(rohr(.52,.46,1.2,20),Bl,0,.6,0).add(ring(.51,.035),G,0,.3,0,Math.PI/2).add(ring(.51,.035),G,0,.9,0,Math.PI/2).stab([.1,1.9,-.2],[.1,1.2,-.2],.06,G)],
 pumpe:[1,s=>s.add(kiste(1,.12,.62),H,0,.06,0).add(rohr(.24,.24,.7,16),Bl,-.05,.4,0,0,0,Math.PI/2).add(rohr(.28,.28,.1,16),0x3a636d,-.4,.4,0,0,0,Math.PI/2).add(rohr(.28,.28,.1,16),0x3a636d,.3,.4,0,0,0,Math.PI/2).add(rohr(.08,.08,.4),G,.12,.75,0).add(kugel(.07),0xffc93c,-.08,.67,.02)],
 lampe:[1.5,s=>s.stab([-.75,0,0],[-.75,1.35,0],.04,G).stab([.75,0,0],[.75,1.35,0],.04,G).add(kiste(1.7,.1,.34),G,0,1.38,0).add(kiste(1.5,.07,.24),0xff9fd8,0,1.3,0)],
 helfer:[1.4,s=>{s.add(kiste(.72,.5,.6),0xe0b54a,0,.45,0).add(kiste(.46,.2,.06),0x2e3b40,0,.5,.31);for(const x of[-.11,.11])s.add(kugel(.055),0x9fe8d0,x,.5,.35);for(const x of[-.4,.4])for(const z of[-.18,.2])s.add(rohr(.17,.17,.1,14),0x4a3526,x,.17,z,0,0,Math.PI/2);s.add(rohr(.36,.27,.26,16),0xb98245,0,.84,0).add(ring(.36,.04),0x8a5a2c,0,.97,0,Math.PI/2).stab([.3,.7,-.2],[.3,1.3,-.2],.02,S).add(kugel(.06),0xa3421f,.3,1.33,-.2)}],
 schlauch:[1.1,s=>{for(let i=0;i<4;i++)s.add(ring(.34+i*.1,.05),i%2?0x2f5a45:0x3f7a5c,0,.4+i*.02,0,Math.PI/2)}],
 solar:[1.5,s=>{s.add(kiste(1.6,.07,1),0x274a6b,0,.8,0,.6);for(let i=-2;i<3;i++)s.add(kiste(.02,.085,1),0x9fc0d4,i*.32,.8,0,.6);for(const x of[-.7,.7])s.stab([x,.02,-.4],[x,1.08,-.42],.04,S)}]};
export function warenbilder(ren){
 const fertig=new Map(),liste=[],cam=new T.PerspectiveCamera(18,1,.5,60),MASS=176;
 /* Ersatz, falls das Gerät das Abmalen nicht zulässt: Farbtupfer der Sorte */
 const ersatz=k=>{const c=!DING[k]&&ARTEN[k.slice(0,2)]?lies(k).farbe:0x8a7a55;return`data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><path d="M20 36V18" stroke="#4f8a35" stroke-width="3"/><circle cx="20" cy="14" r="10" fill="#${c.toString(16).padStart(6,'0')}" stroke="#2e2013" stroke-width="1.500"/></svg>`)}`};
 function male(k){const sz=new T.Scene();sz.add(new T.HemisphereLight(0xfff0cf,0x9a7a4a,2.3));const so=new T.DirectionalLight(0xffe0a8,2.6);so.position.set(-4,8,6);sz.add(so);const s=new Satz();let h;
  if(DING[k]){h=DING[k][0];DING[k][1](s)}else{h=ARTEN[k.slice(0,2)].hoch+.62;DING.topf[1](s);new Beet(sz).setze([{k,x:0,y:.48,z:0,wuchs:1,samen:5}])}
  s.bau(sz);const w=innerWidth,H2=innerHeight;cam.aspect=w/H2;cam.updateProjectionMatrix();const m=Math.max(h,1.15)*.62/Math.tan(Math.PI/20),v=new T.Vector3(.4,.36,1).normalize();cam.position.set(v.x*m,h/2+v.y*m,v.z*m);cam.lookAt(0,h/2,0);
  ren.setClearColor(0x000000,0);ren.render(sz,cam);
  const q=ren.domElement,c=document.createElement('canvas');c.width=c.height=MASS;const g=c.getContext('2d',{willReadFrequently:true}),a=q.height;g.drawImage(q,(q.width-a)/2,0,a,a,0,0,MASS,MASS);
  sz.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh)o.geometry.dispose()});
  const d=g.getImageData(0,0,MASS,MASS).data;let n=0,voll=0;for(let i=3;i<d.length;i+=64){n++;if(d[i]>20)voll++}
  return voll<n*.02||voll>n*.97?ersatz(k):c.toDataURL('image/webp',.86)}
 return{
  hol(k,text=''){if(!fertig.has(k)&&!liste.includes(k))liste.push(k);return`<img data-bild="${k}" alt="${text}" ${fertig.has(k)?`src="${fertig.get(k)}"`:''}>`},
  offen:()=>liste.length>0,
  arbeite(){const k=liste.shift();let u;try{u=male(k)}catch{u=ersatz(k)}fertig.set(k,u);document.querySelectorAll(`img[data-bild="${k}"]`).forEach(i=>i.src=u)}}}
