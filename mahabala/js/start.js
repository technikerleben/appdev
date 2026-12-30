import {T,stufe,mix} from './hilfen.js';
import {ORTE,DINGE} from './orte.js';
import {orbit} from './orbit.js';
import {sturm} from './sturm.js';
import {aussen} from './aussen.js';
import {hof,c17} from './innen.js';
import {kai,schleuse,aussenring,regelring,regelung,sicherung} from './kai.js';
import {laborgang,labor,halle4,depot,anleger,befragung,kante3107,basis} from './sagara.js';
import * as klang from './klang.js';
const $=i=>document.getElementById(i),leise=matchMedia('(prefers-reduced-motion:reduce)').matches;
let ren;try{ren=new T.WebGLRenderer({canvas:$('bild'),antialias:true,powerPreference:'high-performance'})}catch(e){$('laden').textContent='Dieses Gerät kann die 3D-Ansicht nicht anzeigen.';throw e}
ren.toneMapping=T.ACESFilmicToneMapping;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFShadowMap;ren.shadowMap.autoUpdate=false;
const bauen={orbit,sturm,aussen,hof,c17,kai,schleuse,aussenring,regelring,regelung,sicherung,laborgang,labor,halle4,depot,anleger,befragung,kante:kante3107,basis},da={},hole=n=>da[n]||(da[n]=bauen[n](ren));
let ort='orbit',szene,zeit=1,fahrt=null,dichte=Math.min(devicePixelRatio||1,1.75),uhr=0,vorher=performance.now(),langsam=0,schnell=0,wechselt=false;
function groesse(){const b=innerWidth,h=innerHeight;ren.setPixelRatio(dichte);ren.setSize(b,h,false);for(const n in da){const c=da[n].cam;c.aspect=b/h;c.updateProjectionMatrix();if(n=='sturm')da[n].u.seite.value=b/h}}
addEventListener('resize',groesse);
const KLANG={orbit:{luft:.02},aussen:{wasser:.55,pumpe:.1},hof:{pumpe:.32,luft:.16,wasser:.1},c17:{pumpe:.4,luft:.07,wasser:.2},kai:{luft:.012},aussenring:{luft:.05},schleuse:{pumpe:.2,luft:.16},regelring:{pumpe:.36,luft:.2},regelung:{pumpe:.42,luft:.1},sicherung:{pumpe:.26,luft:.24},laborgang:{pumpe:.3,luft:.12,wasser:.12},labor:{pumpe:.2,luft:.32},halle4:{pumpe:.7,luft:.2,wasser:.35},depot:{pumpe:.12,luft:.3},anleger:{pumpe:.5,luft:.1,wasser:.3},befragung:{pumpe:.18,luft:.14},kante:{pumpe:.25,wasser:.7},basis:{pumpe:.3,luft:.06,wasser:.4}};
// ---------- Marken ----------
const knoepfe=[];function marken(){$('marken').replaceChildren();knoepfe.length=0;if(fahrt)return;for(const m of szene.marken||[]){const k=document.createElement('button');k.type='button';k.className='marke'+(m.punkt?' punkt':'');if(m.name)k.textContent=typeof m.name=='function'?m.name():m.name;else k.setAttribute('aria-label',DINGE[typeof m.punkt=='function'?m.punkt():m.punkt][0]);k.onclick=()=>m.punkt?ding(typeof m.punkt=='function'?m.punkt():m.punkt):tu(m.tun);$('marken').append(k);knoepfe.push([k,m])}}
const v=new T.Vector3;function markenLegen(){const b=innerWidth,h=innerHeight,belegt=[];for(const [k,m] of knoepfe){v.copy(m.ort());const an=m.sichtbar(szene.auge)&&(szene.cam.updateMatrixWorld(),v.project(szene.cam),v.z<1&&Math.abs(v.x)<1.05&&Math.abs(v.y)<1.05);k.hidden=!an;if(an){const x=Math.min(b-k.offsetWidth-8,Math.max(8,(v.x*.5+.5)*b-(m.punkt?22:17))),q=k.offsetWidth;let y=(-v.y*.5+.5)*h-22;/* Beschriftungen rücken nach unten, statt sich zu verdecken */if(!m.punkt){for(let i=0;i<4;i++){const o=belegt.find(o=>x<o[0]+o[2]&&x+q>o[0]&&Math.abs(y-o[1])<48);if(!o)break;y=o[1]+49}belegt.push([x,y,q])}k.style.transform=`translate(${x|0}px,${y|0}px)`}}}
// ---------- Karten ----------
const el=(t,x)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;return e};
function zeige(...t){$('inhalt').replaceChildren(...t);if(!$('karte').open)$('karte').showModal();$('karte').scrollTop=0}
function ding(n){const [a,b]=DINGE[n];zeige(el('h2',a),el('p',b))}
function karte(){const o=ORTE[ort],l=(z)=>{const u=el('ul');z.forEach(x=>u.append(el('li',x)));return u};zeige(el('h2',o.name),el('p',o.text),el('h3','Handlung'),l(o.handlung),el('h3','Offen und angenommen'),l(o.offen),el('h3','Kapitel'),el('p',o.kapitel))}
const GRUPPEN=[['Im All',['orbit','kai']],['Sāgara',['aussen','hof','c17','laborgang','labor','halle4','depot','anleger','befragung']],['Draußen im Ozean',['kante','basis']],['Auf dem Kai',['schleuse','aussenring','regelring','regelung','sicherung']]];
function liste(){const teile=[el('h2','Orte')];for(const [t,l] of GRUPPEN){const w=el('div');w.className='wahl';for(const n of l){const k=el('button');k.type='button';k.append(ORTE[n].name,el('small',ORTE[n].lage));k.onclick=()=>{$('karte').close();geh(n)};w.append(k);if(n=='orbit'){const a=el('button');a.type='button';a.append('Abstieg nach Sāgara',el('small','Aus dem Orbit durch Sturm und Wasser'));a.onclick=()=>{$('karte').close();geh('orbit').then(tauche)};w.append(a)}}teile.push(el('h3',t),w)}zeige(...teile)}
$('zu').onclick=()=>$('karte').close();$('karte').onclick=e=>{if(e.target===$('karte'))$('karte').close()};$('handlung').onclick=karte;$('orte').onclick=liste;
$('ton').onclick=()=>{const a=klang.schalte();$('ton').textContent=a?'Ton an':'Ton aus';$('ton').setAttribute('aria-pressed',a)};
let hz;function hinweis(t){$('hinweis').textContent=t;$('hinweis').classList.add('an');clearTimeout(hz);hz=setTimeout(()=>$('hinweis').classList.remove('an'),5200)}
function tu(t){if(t=='tauchen')tauche();else if(t=='nahe'){szene.nahe();marken()}else geh(t)}
// ---------- Ortswechsel ----------
const warte=ms=>new Promise(r=>setTimeout(r,ms));
function leisten(){const zs=ORTE[ort].zeiten;$('zeit').hidden=!!fahrt||!zs;if(zs)$('zeit').replaceChildren(...zs.map(([z,n])=>{const k=el('button',n);k.type='button';k.dataset.z=z;k.setAttribute('aria-pressed',z===zeit);k.onclick=()=>stelleZeit(z);return k}));$('handlung').hidden=!!fahrt;$('tauchen').hidden=!!fahrt||ort!='orbit';$('tiefe').hidden=!fahrt;$('ort').textContent=fahrt?'Abstieg':ORTE[ort].name;$('lage').textContent=fahrt?'':ORTE[ort].lage;marken()}
async function geh(n,sofort){if(wechselt)return;wechselt=true;try{$('laden').textContent='';if(!sofort){$('blende').classList.remove('weg');await warte(leise?0:480)}
 fahrt=null;ort=n;szene=hole(n);if(n=='aussen')szene.sinken(1);if(n=='orbit')szene.stell(0);const zs=ORTE[n].zeiten;if(zs&&!zs.some(z=>z[0]==zeit))zeit=1;if(szene.stelle)szene.stelle(zeit);if(szene.start)szene.start();groesse();ren.shadowMap.needsUpdate=true;klang.mische(KLANG[n]);leisten();zeichne(0);await warte(60);$('blende').classList.add('weg');
 if(szene.gang)hinweis(n=='aussenring'?'Wischen zum Umsehen, auf den Steg tippen zum Gehen':'Wischen zum Umsehen, auf den Boden tippen zum Gehen')}finally{wechselt=false}}
function stelleZeit(z){zeit=z;document.querySelectorAll('#zeit button').forEach(k=>k.setAttribute('aria-pressed',+k.dataset.z===z));if(szene.stelle)szene.stelle(z);if(szene.start)szene.start();marken()}
// ---------- Abstieg ----------
const DAUER=46;function tauche(){if(fahrt||wechselt)return;hole('sturm');hole('aussen');groesse();fahrt={p:0,laeuft:true};$('halt').textContent='Anhalten';leisten()}
$('tauchen').onclick=tauche;$('halt').onclick=()=>{fahrt.laeuft=!fahrt.laeuft;$('halt').textContent=fahrt.laeuft?'Anhalten':'Weiter'};$('direkt').onclick=()=>geh('aussen');$('weg').oninput=e=>{if(fahrt){fahrt.p=e.target.value/1000;fahrt.laeuft=false;$('halt').textContent='Weiter'}};
const zahl=(x,n=0)=>x.toLocaleString('de-DE',{maximumFractionDigits:n,minimumFractionDigits:n});
function fahre(dt){const f=fahrt;if(f.laeuft)f.p=Math.min(1,f.p+dt/DAUER);$('weg').value=f.p*1000;const p=f.p;let t;
 if(p<.18){const k=p/.18;szene=da.orbit;szene.stell(k);const h=Math.exp(mix(Math.log(15000),Math.log(300),k));t=zahl(h)+' km über dem Ozean';klang.mische({luft:.03,sturm:.12*k})}
 else if(p<.56){const k=(p-.18)/.38,s=szene=da.sturm;const h=k<.3?mix(60,20.6,stufe(0,.3,k)):k<.8?mix(20.6,1.7,(k-.3)/.5):mix(1.7,0,(k-.8)/.2);s.u.hoehe.value=k<.3?mix(27,20.6,k/.3):h;const wa=stufe(.33,.42,k)*(1-stufe(.9,1,k)*.6);
  s.u.neig.value=k<.3?mix(-.4,-.16,k/.3):mix(-.16,k>.8?mix(-.2,-.75,(k-.8)/.2):-.2,1);s.u.roll.value=leise?0:wa*(.07*Math.sin(uhr*1.9)+.05*Math.sin(uhr*4.3+1));s.u.blick.value=leise?0:wa*.03*Math.sin(uhr*7);const b=Math.sin(uhr*.9)*Math.sin(uhr*2.3+2)*Math.sin(uhr*.37+.5);s.u.blitz.value=leise?0:wa*Math.max(0,b-.42)*2.4;
  t=h>30?zahl(h)+' km über dem Ozean':h>1?zahl(h,1)+' km über dem Ozean':zahl(h*1000)+' m über dem Ozean';klang.mische({sturm:.12+.75*wa,luft:.05})}
 else{const k=(p-.56)/.44,s=szene=da.aussen,m=stufe(-.35,1,k);const q=(m-stufe(-.35,1,0))/(1-stufe(-.35,1,0));s.sinken(q);t=zahl(q*1240)+' m Tiefe';klang.mische({wasser:.35+.3*q,sturm:.35*(1-Math.min(1,q*5)),pumpe:.12*q})}
 $('hoehe').textContent=t;if(p>=1){fahrt=null;ort='aussen';szene=da.aussen;szene.sinken(1);klang.mische(KLANG.aussen);leisten()}}
// ---------- Eingabe ----------
const bild=$('bild'),finger=new Map;let weit=0;bild.addEventListener('pointerdown',e=>{bild.setPointerCapture(e.pointerId);finger.set(e.pointerId,[e.clientX,e.clientY]);weit=0});
bild.addEventListener('pointermove',e=>{const f=finger.get(e.pointerId);if(!f)return;const dx=e.clientX-f[0],dy=e.clientY-f[1];f[0]=e.clientX;f[1]=e.clientY;weit+=Math.abs(dx)+Math.abs(dy);if(!fahrt&&finger.size==1)szene.ziehen(dx,dy)});
const strahl=new T.Raycaster,maus=new T.Vector2;function los(e){if(!finger.delete(e.pointerId)||e.type!='pointerup'||weit>9||fahrt||!szene.gang)return;maus.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);strahl.setFromCamera(maus,szene.cam);const t=strahl.intersectObject(szene.boden)[0];if(t)szene.gang.geh(t.point.x,t.point.z)}
bild.addEventListener('pointerup',los);bild.addEventListener('pointercancel',los);
const TAST={ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d',w:'w',a:'a',s:'s',d:'d',W:'w',A:'a',S:'s',D:'d'};
addEventListener('keydown',e=>{const t=TAST[e.key];if(!t||$('karte').open||e.target.tagName=='INPUT'||e.ctrlKey||e.metaKey)return;if(szene.gang){szene.gang.tasten[t]=true;e.preventDefault()}else if(!fahrt&&szene.ziehen){szene.ziehen({a:14,d:-14}[t]||0,{w:14,s:-14}[t]||0)}});
const alleLos=()=>{for(const n in da)if(da[n].gang)for(const t in da[n].gang.tasten)da[n].gang.tasten[t]=false};addEventListener('keyup',e=>{const t=TAST[e.key];if(t)for(const n in da)if(da[n].gang)da[n].gang.tasten[t]=false});addEventListener('blur',alleLos);$('karte').addEventListener('toggle',alleLos);
// ---------- Schleife ----------
function zeichne(dt){if(fahrt)fahre(dt);if(!fahrt&&ort=='orbit')szene.stell(0);if(szene.lauf)szene.lauf(dt,uhr);ren.toneMappingExposure=szene.belichtung||1;if(szene===da.sturm)szene.u.zeit.value=uhr;ren.render(szene.sz,szene.cam);markenLegen()}
function bildweise(){const j=performance.now(),d=j-vorher;vorher=j;const dt=Math.min(.05,d/1000);uhr+=dt;
 if(!wechselt&&d<400){if(d>30)langsam++;else langsam=Math.max(0,langsam-.6);if(langsam>45&&dichte>.7){dichte=Math.max(.7,dichte*.82);langsam=0;groesse()}}
 zeichne(dt)}
bild.addEventListener('webglcontextlost',e=>{e.preventDefault();$('blende').classList.remove('weg');$('laden').textContent='Die Grafik wurde unterbrochen. Bitte die Seite neu laden.'});
(async()=>{await Promise.race([Promise.all(['600 40px "Barlow Condensed"','500 40px "Barlow Condensed"'].map(f=>document.fonts.load(f,'Aā'))),warte(2500)]).catch(()=>{});
 const w=location.hash.slice(1);await geh(ORTE[w]?w:'orbit',true);ren.setAnimationLoop(bildweise);
 self.probe={wo:()=>szene.gang.p.toArray().map(x=>+x.toFixed(1)),geh,tauche,stelleZeit,setz:(p)=>{fahrt.p=p;fahrt.laeuft=false},blick:(x,z,dx,dy)=>{szene.gang.p.set(x,szene.gang.p.y,z);szene.gang.geh(x,z);szene.ziehen(dx,dy)}}})();
