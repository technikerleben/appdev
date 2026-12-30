import {T,RAUSCHEN} from './hilfen.js';
// Dunst, Sturm und Ozeanoberfläche in einem Bild. hoehe in Kilometern, 0 ist die Wasserlinie.
export function sturm(){
 const sz=new T.Scene,cam=new T.PerspectiveCamera(62,1,.1,10);
 const u={zeit:{value:0},hoehe:{value:30},seite:{value:1},neig:{value:-.3},roll:{value:0},blitz:{value:0},blick:{value:0}};
 const m=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,vertexShader:`varying vec2 q;void main(){q=position.xy;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:RAUSCHEN+`varying vec2 q;uniform float zeit,hoehe,seite,neig,roll,blitz,blick;
 vec3 himmel(vec3 d){vec3 f=mix(vec3(.12,.062,.026),vec3(.004,.004,.007),pow(clamp(d.y*2.6+.03,0.,1.),.4));
 float s=max(dot(d,normalize(vec3(-.55,.13,-1.))),0.);f+=vec3(1.,.5,.16)*(pow(s,900.)*7.+pow(s,60.)*.3+pow(s,9.)*.07);
 vec3 g=floor(d*190.);f+=step(.9975,hash(g))*smoothstep(.08,.35,d.y)*vec3(.8,.75,.65);
 float a=atan(d.x,-d.z);float w=a*2.4+fbm3(vec3(a*2.,zeit*.04,1.))*1.7;float v=pow(rau(vec3(w*9.,zeit*.1,d.y*1.4)),1.6);float ho=smoothstep(.09,.17,d.y+.05*sin(w*3.))*smoothstep(.62,.2,d.y)*smoothstep(-.35,.35,a);
 f+=ho*v*mix(vec3(.62,.5,.12),vec3(.5,.1,.035),smoothstep(.2,.55,d.y+.1*v))*1.5;return f;}
 void main(){vec2 p=q*vec2(seite,1.)*.62;float c=cos(roll),s=sin(roll);p=mat2(c,-s,s,c)*p;vec3 d=normalize(vec3(p,-1.));
 c=cos(neig);s=sin(neig);d.yz=mat2(c,s,-s,c)*d.yz;c=cos(blick);s=sin(blick);d.xz=mat2(c,-s,s,c)*d.xz;
 float drin=smoothstep(20.6,17.6,hoehe)*smoothstep(.15,1.9,hoehe),h=max(hoehe,.02);vec3 f;
 if(hoehe>17.){f=himmel(d);if(d.y<.0){float t=(h-16.8)/-d.y;vec3 o=vec3(d.x*t,0.,d.z*t-zeit*.25);float w=fbm(o*vec3(.17,1.,.42)+fbm3(o*.09)*2.);float k=fbm(o*.9+w*2.);
  vec3 g=mix(vec3(.04,.025,.013),vec3(.27,.165,.072),smoothstep(.25,.75,w*.75+k*.32));g=mix(g,vec3(.19,.19,.085),smoothstep(.5,.75,fbm3(o*.07+4.))*.6);f=mix(g*(1.+.9*smoothstep(.45,.7,w)),himmel(vec3(d.x,.0,d.z)),smoothstep(12.,150.,t));}}
 else{vec3 g=vec3(.17,.125,.075);f=g*(.55+.5*d.y);
  if(d.y<-.004){float t=h*3.2/-d.y;vec3 o=vec3(d.x*t+zeit*.5,zeit*.55,d.z*t-zeit*1.2);float e=min(1.,2.4/t);
   float w=1.-abs(fbm3(o*vec3(.55,.5,1.1))*2.-1.);float k=fbm3(o*vec3(2.6,1.,6.));float sch=smoothstep(.74,.98,w*.8+k*.38)*e;
   vec3 mm=mix(vec3(.022,.026,.016),vec3(.105,.095,.052),w*w);mm=mix(mm,vec3(.5,.42,.28),sch*.8);f=mix(mm,g*.75,smoothstep(1.,17.,t));}}
 vec3 r=vec3(q*vec2(seite,1.),0.);float lauf=zeit*2.6;
 float a1=fbm(vec3(r.xy*vec2(.75,1.9)+vec2(lauf*.45,lauf*.6+hoehe*1.7),zeit*.25));float a2=fbm3(vec3(r.xy*vec2(1.1,6.)*2.+vec2(lauf*2.3,lauf*.9),zeit*.4));
 float tag=.35+.65*smoothstep(2.,19.,hoehe);vec3 w=mix(vec3(.05,.035,.022),vec3(.47,.31,.15),smoothstep(.2,.8,a1))*tag;w*=.68+.75*a2;w+=blitz*vec3(1.05,.85,.58)*smoothstep(.32,.72,a1)*1.5;
 f=mix(f,w,drin);float reg=smoothstep(6.,1.,hoehe);float st=smoothstep(.79,.97,rau(vec3(r.x*70.+r.y*20.,r.y*2.5+lauf*5.,1.)));f+=st*reg*vec3(.1,.085,.06);f+=blitz*(1.-drin)*vec3(.16,.13,.09);
 gl_FragColor=vec4(f,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}));m.frustumCulled=false;sz.add(m);
 return{sz,cam,u,belichtung:1.25}
}
