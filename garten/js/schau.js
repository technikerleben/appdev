/* Saatgutschau: zeigt, wie viele Sorten aus wenigen Zahlen entstehen. Testseite, nicht Teil des Spiels. */
import * as T from '../lib/grafik.js';
import {rng,toon,Satz,kiste,rohr} from './zeichnen.js';
import {ARTEN,alleSorten as gewoehnlich,raritaeten,beschreibe} from './sorten.js';
import {Beet} from './pflanze.js';
const $=i=>document.getElementById(i),ren=new T.WebGPURenderer({antialias:true});await ren.init();
ren.setPixelRatio(Math.min(devicePixelRatio,1.75));ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFShadowMap;$('welt').append(ren.domElement);
const szene=new T.Scene(),cam=new T.PerspectiveCamera(26,1,1,80);szene.background=new T.Color(0xf4dfae);
const S=6,Z=4,AB=1.25,platz=[];{const s=new Satz();s.add(kiste(S*AB+.6,.3,Z*AB+.6),0xd9b483,0,-.15,0);for(let z=0;z<Z;z++)for(let x=0;x<S;x++){const p=[(x-(S-1)/2)*AB,(z-(Z-1)/2)*AB];platz.push(p);s.add(rohr(.34,.25,.42),0xc8683f,p[0],.21,p[1]).add(rohr(.38,.38,.1),0xd2754a,p[0],.42,p[1]).add(rohr(.32,.32,.02),0x5a3823,p[0],.475,p[1])}s.bau(szene)}
const boden=new T.Mesh(new T.CircleGeometry(40,32).rotateX(-Math.PI/2),toon(0x9fae58));boden.position.y=-.31;boden.receiveShadow=true;szene.add(boden);
szene.add(new T.HemisphereLight(0xfff0cf,0x9a7a4a,2.2));const so=new T.DirectionalLight(0xffd48c,2.6);so.position.set(-6,10,4);so.castShadow=true;so.shadow.mapSize.setScalar(1024);so.shadow.normalBias=.03;Object.assign(so.shadow.camera,{left:-6,right:6,top:6,bottom:-6,far:30});szene.add(so);
const beet=new Beet(szene);let art='to',lage=1,gezeigt=[],neu=true;
const alleSorten=a=>[...gewoehnlich(a),...raritaeten(a)];
const gesamt=Object.keys(ARTEN).reduce((n,a)=>n+alleSorten(a).length,0);
function zeig(){const l=alleSorten(art),r=rng(lage);for(let i=l.length;i-->1;){const j=r()*(i+1)|0;[l[i],l[j]]=[l[j],l[i]]}gezeigt=platz.map((_,i)=>l[i%l.length]);male();
 $('text').textContent=`${ARTEN[art].name}: ${l.length} Sorten. Alle ${Object.keys(ARTEN).length} Arten zusammen: ${gesamt}. Tippe auf eine Pflanze.`;
 document.querySelectorAll('#arten button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.a===art))}
function male(){beet.setze(platz.map(([x,z],i)=>({k:gezeigt[i],x,y:.48,z,wuchs:$('wuchs').value/100,samen:i*37+lage})));neu=true}
$('arten').innerHTML=Object.entries(ARTEN).map(([k,a])=>`<button class="zettel" data-a="${k}">${a.name}</button>`).join('');
$('arten').onclick=e=>{const b=e.target.closest('button');if(b){art=b.dataset.a;zeig()}};$('wuchs').oninput=male;$('misch').onclick=()=>{lage++;zeig()};
const strahl=new T.Raycaster(),kisten=platz.map(([x,z])=>{const m=new T.Mesh(kiste(.95,1.8,.95));m.position.set(x,.9,z);m.updateMatrixWorld();return m});
ren.domElement.addEventListener('click',e=>{strahl.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam);const t=strahl.intersectObjects(kisten,false)[0];if(t){const k=gezeigt[kisten.indexOf(t.object)];$('text').textContent=`${beschreibe(k)}. Im Spielstand steht dafür nur „${k}“.`}});
addEventListener('resize',()=>neu=true);
ren.setAnimationLoop(()=>{if(!neu)return;neu=false;const w=innerWidth,h=innerHeight;ren.setSize(w,h);cam.aspect=w/h;const d=Math.max(12.5,17.5/cam.aspect);cam.position.set(0,d*.6,d*.8);cam.lookAt(0,.6,0);cam.updateProjectionMatrix();ren.render(szene,cam)});
zeig();window.schau={beet,ren,platz};
