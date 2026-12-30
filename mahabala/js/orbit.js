import {T,RAUSCHEN,sterne,flaeche,mix,stufe} from './hilfen.js';
// Der Planet: ziehende Bänder in Ocker, Braun und schmutzigem Grün, Blitze und Polarlicht auf der Nachtseite.
export function orbit(){
 const sz=new T.Scene,cam=new T.PerspectiveCamera(40,1,.01,900),sonne=new T.Vector3(-1,.32,.55).normalize();
 sz.background=new T.Color(0x030303);sz.add(sterne(2600,500));
 const u={zeit:{value:0},sonne:{value:sonne},drehung:{value:0}};
 const kugel=new T.Mesh(new T.SphereGeometry(1,96,64),new T.ShaderMaterial({uniforms:u,
 vertexShader:`varying vec3 n,w;void main(){n=normalize(position);w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
 fragmentShader:RAUSCHEN+`uniform float zeit;uniform vec3 sonne;varying vec3 n,w;
 vec3 dreh(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x-s*p.z,p.y,s*p.x+c*p.z);}
 void main(){vec3 N=normalize(n),V=normalize(cameraPosition-w);float b=N.y;
 float zug=sin(b*13.)*.35+sin(b*29.+1.)*.12;vec3 p=dreh(N,zeit*.006*(1.+zug*2.)+zug*1.4);
 vec3 q=vec3(p.x,p.y*2.6,p.z);float a=fbm(q*2.2+zeit*.004);float c=fbm(vec3(q.x,q.y*2.1,q.z)*3.4+a*2.6);float e=fbm3(q*13.+c*4.);
 float band=.5+.5*sin(b*17.+c*4.2+a*2.);float m=clamp(band*.5+c*.75-.22,0.,1.);
 vec3 f=mix(vec3(.085,.052,.03),vec3(.36,.2,.078),smoothstep(.15,.6,m));f=mix(f,vec3(.66,.45,.2),smoothstep(.52,.95,m+e*.18));
 f=mix(f,vec3(.15,.17,.075),smoothstep(.45,.75,fbm3(q*1.7+9.))*.75);f*=.72+.5*e;
 float t=dot(N,sonne),licht=smoothstep(-.12,.75,t);vec3 aus=f*licht*vec3(1.15,.93,.74);
 aus+=f*vec3(1.4,.5,.2)*smoothstep(-.16,.06,t)*smoothstep(.3,.02,t)*.5;
 float nacht=smoothstep(.06,-.22,t);
 vec3 z=floor(N*15.);float an=step(.982,hash(z+floor(zeit*2.)*.37))*step(.55,hash(z+floor(zeit*19.)));float bl=an*pow(smoothstep(.55,.0,length(fract(N*15.)-.5)),2.)*smoothstep(.42,.75,c+e*.2);aus+=nacht*bl*vec3(.75,.6,.42);aus+=nacht*f*.035;
 float br=abs(b)-.7-.1*fbm3(vec3(N.xz*3.,zeit*.05));float vor=fbm3(vec3(atan(N.z,N.x)*7.,b*2.,zeit*.12));
 float pl=exp(-br*br*190.)*(.35+2.4*vor*vor)*nacht;aus+=pl*mix(vec3(1.,.82,.24),vec3(.8,.17,.06),smoothstep(.0,.09,abs(br)));
 float rand=pow(1.-max(dot(N,V),0.),3.);aus+=rand*vec3(.95,.6,.27)*smoothstep(-.25,.5,t)*.5;
 gl_FragColor=vec4(aus,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}));
 const huelle=new T.Mesh(new T.SphereGeometry(1.045,64,48),new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:T.BackSide,blending:T.AdditiveBlending,
 vertexShader:`varying vec3 n,w;void main(){n=normalize(position);w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
 fragmentShader:`uniform vec3 sonne;varying vec3 n,w;void main(){vec3 V=normalize(cameraPosition-w);float k=pow(clamp(-dot(normalize(n),V)*3.2,0.,1.),2.4);gl_FragColor=vec4(vec3(1.,.62,.28)*k*smoothstep(-.3,.6,dot(normalize(n),sonne)),k);}`}));
 const welt=new T.Group;welt.add(kugel,huelle);sz.add(welt);
 const schein=flaeche(128,128,(c,b)=>{const g=c.createRadialGradient(b/2,b/2,0,b/2,b/2,b/2);g.addColorStop(0,'#fff3dc');g.addColorStop(.09,'#ffcf8a');g.addColorStop(.2,'rgba(255,140,50,.34)');g.addColorStop(1,'rgba(255,110,30,0)');c.fillStyle=g;c.fillRect(0,0,b,b)});
 const stern=new T.Sprite(new T.SpriteMaterial({map:schein,blending:T.AdditiveBlending,depthWrite:false}));stern.position.copy(sonne).multiplyScalar(300);stern.scale.setScalar(58);sz.add(stern);
 const kai=new T.Sprite(new T.SpriteMaterial({map:schein,color:0x9fd2ff,blending:T.AdditiveBlending,depthWrite:false}));kai.position.set(5.4,2.7,-8);kai.scale.setScalar(.22);sz.add(kai);
 let a=.35,n=.16,va=0;const ziel=new T.Vector3,richtung=new T.Vector3;
 const sagara=new T.Vector3(.35,.2,.91).normalize();
 return{sz,cam,belichtung:1.15,frei:true,
 marken:[{ort:()=>sagara,name:'Sāgara',tun:'tauchen',sichtbar:c=>c.dot(sagara)>.25},{ort:()=>kai.position,name:'Der Kai',tun:'kai',sichtbar:()=>true}],
 ziehen(dx,dy){a-=dx*.005;va=-dx*.02;n=Math.max(-1.1,Math.min(1.1,n+dy*.004))},
 stell(p){ // p: 0 Umlaufbahn, 1 über der Dunstdecke
  const k=stufe(0,1,p),r=mix(3.35,1.035,1-(1-k)**2.2),hoch=cam.aspect<1?Math.min(1.95,1.02/cam.aspect):1;const zz=Math.atan2(sagara.x,sagara.z),zn=Math.asin(sagara.y);
  const aa=mix(a,zz,k),nn=mix(n,zn,k);richtung.set(Math.sin(aa)*Math.cos(nn),Math.sin(nn),Math.cos(aa)*Math.cos(nn));cam.position.copy(richtung).multiplyScalar(mix(r*hoch,r,k));cam.lookAt(ziel)},
 lauf(dt,t){u.zeit.value=t;a+=(va*.6+.012)*dt;va*=Math.exp(-dt*2.5)},auge:richtung}
}
