import {T,wuerfel,flaeche,schnee,faeden,mix,stufe} from './hilfen.js';
// Sāgara von außen: Zentralbereich, Laborring, Wohnring und der Anleger am oberen Ende.
export function aussen(){
 const sz=new T.Scene,cam=new T.PerspectiveCamera(46,1,.3,900),w=wuerfel(11);
 sz.background=new T.Color(0x010304);sz.fog=new T.FogExp2(0x010304,.0062);
 sz.add(new T.HemisphereLight(0x5f7f86,0x2a3018,1.15));
 const boden=new T.PlaneGeometry(900,900,110,110);boden.rotateX(-Math.PI/2);const bp=boden.attributes.position;
 for(let i=0;i<bp.count;i++){const x=bp.getX(i),z=bp.getZ(i),r=Math.hypot(x,z);let y=1.7*Math.sin(x*.05+Math.sin(z*.031)*2)+1.3*Math.cos(z*.067+x*.02)+.7*Math.sin(x*.19+z*.13);y*=stufe(60,150,r);y-=stufe(150,330,-z+x*.35)*190;bp.setY(i,y-.3)}
 boden.computeVertexNormals();
 const matte=flaeche(512,512,(c,b)=>{c.fillStyle='#4d5538';c.fillRect(0,0,b,b);const r=wuerfel(4);for(let i=0;i<5200;i++){const x=r()*b,y=r()*b,g=2+r()*16;c.globalAlpha=.05+.12*r();c.fillStyle=['#7d8a4c','#2c3222','#5f5a36','#8e9a63'][r()*4|0];c.beginPath();c.ellipse(x,y,g,g*(.3+r()*.5),r()*6,0,7);c.fill()}c.globalAlpha=.3;c.strokeStyle='#a9b57a';for(let i=0;i<260;i++){c.lineWidth=.5+r();c.beginPath();let x=r()*b,y=r()*b;c.moveTo(x,y);c.quadraticCurveTo(x+r()*40-20,y+r()*40-20,x+r()*60-30,y+r()*60-30);c.stroke()}});
 matte.wrapS=matte.wrapT=T.RepeatWrapping;matte.repeat.set(34,34);
 sz.add(new T.Mesh(boden,new T.MeshStandardMaterial({map:matte,bumpMap:matte,bumpScale:3,roughness:1})));
 const rumpfbild=flaeche(1024,256,(c,b,h)=>{c.fillStyle='#8b8d86';c.fillRect(0,0,b,h);const r=wuerfel(8);for(let x=0;x<16;x++)for(let y=0;y<4;y++){const g=118+r()*34|0;c.fillStyle=`rgb(${g+4},${g+3},${g-6})`;c.fillRect(x*64+1.5,y*64+1.5,61,61)}
  for(let i=0;i<420;i++){c.globalAlpha=.04+.08*r();c.fillStyle=['#4a5240','#5c5a48','#3a4038'][r()*3|0];const x=r()*b,y=r()*h;c.fillRect(x,y,2+r()*7,14+r()*70)}c.globalAlpha=1});
 rumpfbild.wrapS=rumpfbild.wrapT=T.RepeatWrapping;
 const haut=(x,y)=>{const t=rumpfbild.clone();t.repeat.set(x,y);t.needsUpdate=true;return new T.MeshStandardMaterial({map:t,bumpMap:t,bumpScale:1.2,roughness:.72,metalness:.12})};
 const dunkel=new T.MeshStandardMaterial({color:0x32352f,roughness:.8,metalness:.4});
 const st=new T.Group;sz.add(st);const form=(g,m,x,y,z,e=st)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);e.add(o);return o};
 const torus=(R,r,y,m)=>{const o=form(new T.TorusGeometry(R,r,20,150),m,0,y,0);o.rotation.x=Math.PI/2;return o};
 torus(42,5.2,8,haut(26,3));torus(72,6,8,haut(42,3));
 form(new T.CylinderGeometry(19,21,17,48),haut(12,2),0,8.5,0);form(new T.SphereGeometry(19,48,16,0,Math.PI*2,0,1.05).scale(1,.62,1),haut(12,2),0,11,0);
 form(new T.CylinderGeometry(4.4,5.2,34,24),haut(4,4),0,36,0);form(new T.CylinderGeometry(9,7,6,24),haut(6,1),0,54,0);form(new T.CylinderGeometry(10.5,10.5,1.4,24),dunkel,0,57.5,0);
 for(let i=0;i<3;i++){const a=i*2.094+.5,k=form(new T.CapsuleGeometry(1.7,4.4,8,16),haut(2,2),Math.cos(a)*12.6,53.5,Math.sin(a)*12.6);const arm=form(new T.CylinderGeometry(.7,.7,5,10),dunkel,Math.cos(a)*9.5,53.5,Math.sin(a)*9.5);arm.rotation.set(0,-a,Math.PI/2);k.userData=0}
 // Verbindungsgänge, Rippen und Stützen
 const M=new T.Matrix4,Q=new T.Quaternion,E=new T.Euler,V=new T.Vector3,G=new T.Vector3(1,1,1);
 const viele=(g,m,l)=>{const o=new T.InstancedMesh(g,m,l.length);l.forEach((q,i)=>{M.compose(V.fromArray(q[0]),Q.setFromEuler(E.fromArray(q[1])),G.fromArray(q[2]||[1,1,1]));o.setMatrixAt(i,M)});st.add(o);return o};
 for(let i=0;i<6;i++){const a=i*Math.PI/3+.26,o=form(new T.CylinderGeometry(2.7,2.7,50,18),haut(3,10),Math.cos(a)*45,8,Math.sin(a)*45);o.rotation.set(0,-a,Math.PI/2)}
 const rip=[],stz=[],fen=[],fek=[];
 for(const [R,r,n] of [[42,5.2,36],[72,6,60]]){for(let i=0;i<n;i++){const a=i/n*6.2832;rip.push([[Math.cos(a)*R,8,Math.sin(a)*R],[0,-a,0],[r+.28,r+.28,1.6]]);if(i%2==0)stz.push([[Math.cos(a)*R,1.3,Math.sin(a)*R],[0,-a,0]])}
  for(let i=0;i<n*3;i++){if(i%3==0)continue;const a=(i/3+0)/n*6.2832;for(const s of [1,-1]){if(w()<.24)continue;const l=.42,x=R+s*Math.cos(l)*(r+.02);(w()<.8?fen:fek).push([[Math.cos(a)*x,8+Math.sin(l)*r,Math.sin(a)*x],[0,-a,s*l*(1)],[.16,.85,1.5]])}}}
 for(let e=0;e<3;e++)for(let i=0;i<34;i++){if(w()<.3)continue;const a=i/34*6.2832,R=20.2-e*.45;fen.push([[Math.cos(a)*R,4.2+e*4.3,Math.sin(a)*R],[0,-a,0],[.3,.8,1.5]])}
 for(let e=0;e<6;e++)for(let i=0;i<4;i++){const a=i*1.571+e*.4;fek.push([[Math.cos(a)*4.75,24+e*4.6,Math.sin(a)*4.75],[0,-a,0],[.3,.6,.6]])}
 const ripg=new T.TorusGeometry(1,.035,6,26);viele(ripg,dunkel,rip.map(q=>[q[0],[0,q[1][1],0],[q[2][0],q[2][1],8]]));
 viele(new T.CylinderGeometry(.7,1.2,3.2,8),dunkel,stz);
 const box=new T.BoxGeometry(1,1,1);viele(box,new T.MeshBasicMaterial({color:new T.Color(1.7,.98,.36)}),fen);viele(box,new T.MeshBasicMaterial({color:new T.Color(.55,1.05,1.25)}),fek);
 // Außenschleuse mit zwei Greifarmen
 const sl=new T.Group;sl.position.set(76,8,14);sl.rotation.y=-.18;st.add(sl);form(new T.CylinderGeometry(5,5,9,24).rotateZ(Math.PI/2),haut(4,1),4,0,0,sl);form(new T.TorusGeometry(4.2,.5,10,32).rotateY(Math.PI/2),dunkel,8.6,0,0,sl);form(new T.CircleGeometry(3.8,32).rotateY(Math.PI/2),new T.MeshBasicMaterial({color:new T.Color(.9,.62,.25)}),8.55,0,0,sl);
 for(const s of [1,-1]){const a=form(new T.CylinderGeometry(.35,.5,8,8),dunkel,11.6,s*3.6,0,sl);a.rotation.z=Math.PI/2+s*.22;const b=form(new T.CylinderGeometry(.25,.35,4,8),dunkel,16.6,s*3.4,0,sl);b.rotation.z=Math.PI/2-s*.65}
 // Scheinwerfer mit sichtbaren Kegeln
 const kegelstoff=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,vertexShader:`varying float l,k,d;void main(){l=uv.y;vec3 n=normalize(normalMatrix*normal);vec4 v=modelViewMatrix*vec4(position,1.);k=abs(dot(n,normalize(-v.xyz)));d=-v.z;gl_Position=projectionMatrix*v;}`,
  fragmentShader:`varying float l,k,d;void main(){gl_FragColor=vec4(vec3(.62,.78,.7),pow(l,2.)*pow(k,1.6)*.3*exp(-d*.004));}`});
 for(let i=0;i<9;i++){const a=i/9*6.283+.2,p=new T.Vector3(Math.cos(a)*76,17,Math.sin(a)*76),h=30,k=new T.Mesh(new T.ConeGeometry(10,h,28,1,true).translate(0,-h/2,0),kegelstoff);k.position.copy(p);const ri=new T.Vector3(Math.cos(a)*1.3,-1,Math.sin(a)*1.3).normalize();k.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),ri);st.add(k);form(new T.SphereGeometry(.55,10,8),new T.MeshBasicMaterial({color:new T.Color(3,3.2,2.8)}),p.x,p.y,p.z)
  if(i%3==0){const s=new T.SpotLight(0xd6f0dc,9000,170,.7,.7,1.7);s.position.copy(p);s.target.position.copy(p).add(ri.multiplyScalar(30));st.add(s,s.target)}}
 for(const [x,y,z,f,k] of [[0,30,0,0xffd9a0,5200],[55,20,34,0xffd8a4,3200],[-54,20,-36,0xffd8a4,3200],[-30,24,58,0xbfe6e0,2900],[34,24,-56,0xbfe6e0,2600]]){const l=new T.PointLight(f,k,120,1.7);l.position.set(x,y,z);st.add(l)}
 const strahler=new T.SpotLight(0xe2eedd,9000,170,.55,.8,1.5);sz.add(strahler,strahler.target);
 const sn=schnee(1500,70,150,0xb9cfb4),fd=faeden(260,90,6,0x9fc0a0);sz.add(sn,fd);
 let a=.75,n=.3,va=0,sink=1;const ziel=new T.Vector3,oben=new T.Color(0x4a4220),mitte=new T.Color(0x14210f),tief=new T.Color(0x010304),f=new T.Color;
 return{sz,cam,belichtung:1.2,frei:true,
 marken:[{ort:()=>V.set(0,20,0).clone(),name:'Zentraler Hof',tun:'hof',sichtbar:()=>sink>=1},{ort:()=>new T.Vector3(-62,15,44),name:'Unterkunft C-17',tun:'c17',sichtbar:()=>sink>=1},{ort:()=>new T.Vector3(0,58,0),name:'Anleger',tun:'anleger',sichtbar:()=>sink>=1},{ort:()=>new T.Vector3(-40,16,-24),name:'Laborring',tun:'laborgang',sichtbar:()=>sink>=1},{ort:()=>new T.Vector3(30,2,-108),name:'Plateaukante',tun:'kante',sichtbar:()=>sink>=1}],
 ziehen(dx,dy){a-=dx*.005;va=-dx*.015;n=Math.max(.05,Math.min(1.2,n+dy*.004))},
 sinken(p){sink=p;const m=p*1240; // p: 0 Wasserlinie, 1 Ankunft
  f.copy(oben).lerp(mitte,stufe(0,160,m)).lerp(tief,stufe(90,420,m));sz.fog.color.copy(f);sz.background.copy(f);sz.fog.density=mix(.03,.0062,stufe(120,900,m))},
 lauf(dt,t){a+=(va*.5+(sink>=1?.018:0))*dt;va*=Math.exp(-dt*2.5);const r=cam.aspect<1?250:165,k=stufe(.55,1,sink),y0=mix(420,0,stufe(0,1,sink));
  const rr=mix(60,r,k);if(sink>.9)sz.fog.density=cam.aspect<1?.0042:.0062;cam.position.set(Math.sin(a)*Math.cos(n)*rr,18+Math.sin(n)*rr+y0,Math.cos(a)*Math.cos(n)*rr);ziel.set(0,mix(cam.position.y-46,18,k),0);cam.lookAt(ziel);
  for(const o of [sn,fd]){o.material.uniforms.zeit.value=t;o.material.uniforms.auge.value.copy(cam.position);if(sink<1)o.material.uniforms.auge.value.y=cam.position.y}
  strahler.position.copy(cam.position);strahler.target.position.copy(ziel)}}
}
