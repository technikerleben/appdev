import * as T from '../lib/three.js';
export {T};
// Zufall mit festem Anfang: die Welt sieht bei jedem Besuch gleich aus.
export function wuerfel(s=1){return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const mix=(a,b,t)=>a+(b-a)*t;
export const stufe=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
export function flaeche(b,h,male,farbe=true){const c=document.createElement('canvas');c.width=b;c.height=h;male(c.getContext('2d'),b,h);const t=new T.CanvasTexture(c);if(farbe)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
export const RAUSCHEN=`
float hash(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float rau(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*rau(p);p=p*2.03+7.1;a*=.5;}return s;}
float fbm3(vec3 p){float a=.55,s=0.;for(int i=0;i<3;i++){s+=a*rau(p);p=p*2.1+3.7;a*=.5;}return s;}`;
export function sterne(n,r,saat=5){const w=wuerfel(saat),p=new Float32Array(n*3),f=new Float32Array(n*3);
 for(let i=0;i<n;i++){const z=w()*2-1,a=w()*6.283,q=Math.sqrt(1-z*z),h=.25+.75*w()**4,t=w();p.set([r*q*Math.cos(a),r*z,r*q*Math.sin(a)],i*3);f.set([h*(1-.15*t),h*.95,h*(.8+.2*t)],i*3)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('color',new T.BufferAttribute(f,3));
 return new T.Points(g,new T.PointsMaterial({size:1.7,sizeAttenuation:false,vertexColors:true,depthWrite:false,fog:false}))}
// Schwebstoffe: Punkte, die um die Kamera herum immer wieder auftauchen.
export function schnee(n,kiste,groesse,farbe){const w=wuerfel(n),p=new Float32Array(n*3);for(let i=0;i<n*3;i++)p[i]=w();
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{zeit:{value:0},auge:{value:new T.Vector3},kiste:{value:kiste},groesse:{value:groesse},farbe:{value:new T.Color(farbe)},kraft:{value:1}},
 vertexShader:`uniform float zeit,kiste,groesse;uniform vec3 auge;varying float h;void main(){
 vec3 q=position*kiste+vec3(zeit*.16,-zeit*.05,zeit*.07)*(.5+position.y)+.25*sin(zeit*.4+position.zxy*40.);
 q=mod(q-auge+kiste*.5,kiste)-kiste*.5+auge;vec4 v=viewMatrix*vec4(q,1.);float d=-v.z;
 h=smoothstep(.15,1.2,d)*(1.-smoothstep(kiste*.25,kiste*.5,d))*(.3+.7*position.x);gl_Position=projectionMatrix*v;gl_PointSize=clamp(groesse*(.5+position.z)/max(d,.1),1.,26.);}`,
 fragmentShader:`uniform vec3 farbe;uniform float kraft;varying float h;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(farbe,h*kraft*smoothstep(.5,.08,d));}`});
 const o=new T.Points(g,m);o.frustumCulled=false;return o}
// Fäden und dünne Häute: schmale Bänder, die sich in der Strömung einrollen.
export function faeden(n,kiste,laenge,farbe,saat=3){const w=wuerfel(saat),b=new T.PlaneGeometry(1,1,1,18),g=new T.InstancedBufferGeometry;g.index=b.index;g.attributes.position=b.attributes.position;g.attributes.uv=b.attributes.uv;
 const a=new Float32Array(n*4),c=new Float32Array(n*3);for(let i=0;i<n;i++){a.set([w(),w(),w(),w()],i*4);const haut=w()<.3;c.set([laenge*(.4+w()),haut?laenge*.32*w():laenge*.022,haut?.35:1],i*3)}
 g.setAttribute('ort',new T.InstancedBufferAttribute(a,4));g.setAttribute('mass',new T.InstancedBufferAttribute(c,3));g.instanceCount=n;
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{zeit:{value:0},auge:{value:new T.Vector3},kiste:{value:kiste},farbe:{value:new T.Color(farbe)},kraft:{value:1}},
 vertexShader:`attribute vec4 ort;attribute vec3 mass;uniform float zeit,kiste;uniform vec3 auge;varying float h;varying vec2 u;void main(){u=uv;
 vec3 m=ort.xyz*kiste+vec3(zeit*.2,-zeit*.04,zeit*.09)*(.4+ort.w);m=mod(m-auge+kiste*.5,kiste)-kiste*.5+auge;
 float s=position.y,r=(1.2+1.6*sin(zeit*.23+ort.w*40.))*s*1.7;vec3 q=vec3(position.x*mass.y,sin(r)*mass.x*.45,(1.-cos(r))*mass.x*.45);
 q.x+=sin(s*5.+zeit*.7+ort.x*30.)*mass.x*.09;float k=ort.w*6.28+zeit*.05;q.xz=mat2(cos(k),-sin(k),sin(k),cos(k))*q.xz;float l=ort.x*6.28;q.xy=mat2(cos(l),-sin(l),sin(l),cos(l))*q.xy;
 vec4 v=viewMatrix*vec4(m+q,1.);h=mass.z*smoothstep(.3,2.,-v.z)*(1.-smoothstep(kiste*.2,kiste*.48,-v.z));gl_Position=projectionMatrix*v;}`,
 fragmentShader:`uniform vec3 farbe;uniform float kraft;varying float h;varying vec2 u;void main(){float r=smoothstep(0.,.25,u.y)*smoothstep(1.,.75,u.y);gl_FragColor=vec4(farbe,h*r*kraft*.55);}`});
 const o=new T.Mesh(g,m);o.frustumCulled=false;return o}
