'use strict';
// Eigenständige Regieprobe. Keine Spielstände oder Skripte des Spiels laden.
const $=id=>document.getElementById(id);
const canvas=document.querySelector('canvas'),g=canvas.getContext('2d',{alpha:false});
const art={},tau=Math.PI*2;
const clamp=t=>Math.max(0,Math.min(1,t));
function ease(t,a,b){const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function bar(x,y,X,Y,w,c){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
function oval(x,y,w,h,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,tau);g.fill()}
function glow(x,y,r,c){
 const d=g.createRadialGradient(x,y,0,x,y,r);d.addColorStop(0,c);d.addColorStop(1,'#00000000');
 rect(x-r,y-r,2*r,2*r,d)
}
const atlas={cot:[2,353,275,152],pack:[419,119,100,112],brace:[119,119,103,112],lift:[282,353,295,99],ports:[119,236,104,112]};
function gear(name,...box){g.drawImage(art.ausruestung,...atlas[name],...box)}
// Gelenke und Ausschnitte in den Koordinaten von art/suit.webp.
const cells={body:[48,0,610,1024,405,900],arm:[780,0,256,462,908,130],hand:[1190,0,230,460,1282,66],
 leg:[745,482,283,507,887,565],calf:[1165,472,240,378,1264,534],boot:[1160,788,330,186,1260,834]};
function part(who,key,x,y,r,s,h=s){
 const [u,v,w,d,px,py]=cells[key];g.save();g.translate(x,y);g.rotate(r);g.scale(s,h);
 g.drawImage(art[who],u,v,w,d,u-px,v-py,w,d);g.restore()
}
// Die warmen Spiegelungen im Visier bleiben bei allen drei Anzügen erhalten.
function uniform(role){
 const sheet=document.createElement('canvas');sheet.width=1536;sheet.height=1024;
 const ctx=sheet.getContext('2d');ctx.drawImage(art.suit,0,0);
 const frame=ctx.getImageData(0,0,1536,1024),p=frame.data;
 for(let i=0;i<p.length;i+=4){
  const x=i/4%1536,y=Math.floor(i/6144),r=p[i],v=p[i+1],b=p[i+2];
  if(!p[i+3]||r-v<36||v-b<12||(x>380&&x<690&&y<340))continue;
  if(y>345 && x<700 && (x>265 || y<392 || y>685))continue;
  if(x>1170 && y<450 && (y<173||y>270))continue;
  if(x>740 && x<1070 && y>456 && y<700)continue;
  const rgb=role==='enna'?[.77*r,.52*r,.97*r]:role==='jona'?[.28*r,.84*r,.83*r]:[.86*r,.97*r,.32*r];
  [p[i],p[i+1],p[i+2]]=rgb
 }
 ctx.putImageData(frame,0,0);art[role]=sheet
}
// Zwei Glieder vom Gelenk bis zum festen Griff. Der Ellbogen bleibt körperseitig.
function limb(role,x,y,X,Y,len,bend,s,leg=false){
 const dx=X-x,dy=Y-y,d=Math.max(.01,Math.hypot(dx,dy));
 const h=bend*Math.sqrt(Math.max(0,len*len-d*d/4));
 const u=x+dx/2-h*dy/d,v=y+dy/2+h*dx/d;
 const ang=(a,b)=>-Math.atan2(a,b);
 part(role,leg?'calf':'hand',u,v,ang(X-u,Y-v),s,Math.hypot(X-u,Y-v)/(leg?300:315));
 part(role,leg?'leg':'arm',x,y,ang(u-x,v-y),s,Math.hypot(u-x,v-y)/(leg?324:258))
}
function walker(role,side,travel,t,grip){
 const j=role==='jona',face=-side,x=side*(j?210:202);
 const q=travel/72,run=ease(travel,0,42)*(1-ease(travel,travelEnd-42,travelEnd));
 const bounce=Math.cos(q*tau)*2*run,hip=-126+bounce,lean=.115+.03*run+(j?-.06:.04)*Math.sin(t*1.6);
 const hand=j?[49,-128]:[51+28*grip,-129-35*grip];
 g.save();g.translate(x,0);g.scale(face,1);
 for(const dir of [-1,1]){
  const u=(q+(dir===1?1:0))%2,v=clamp(u-1);
  const step=u<=1?.5-u:-.5+ease(v,0,1);
  const fx=face*step*72*run+dir*16*(1-run),fy=-17-13*Math.sin(v*Math.PI)*run;
  if(dir<0)g.globalAlpha=.78;
  limb(role,dir*5,hip,fx,fy,58,-1,.148,true);
  part(role,'boot',fx,fy,face*.14*Math.sin(v*tau)*run,.144,.139);g.globalAlpha=1
 }
 limb(role,14,hip-58,51,-132,41,1,.147);
 part(role,'body',0,hip+Math.sin(3*t)*.95,lean,.148);
 limb(role,1,hip-62,...hand,43,1,.16);
 g.restore()
}
function patient(t,grip){
 const breath=1.6*Math.sin(2.4*t),y=-150;
 // Ennas Blick geht zum Fußende. Die Schiene und die Flasche fahren mit.
 for(const k of [-1,1]){
  const x=84+k*7;
  part('enna','boot',x,y+3,-1.23,.14);
  limb('enna',-30,y,x,y+3,62,-1,.137,true)
 }
 part('enna','body',-32,y+breath,-.73+.036*Math.sin(t*1.2),.135);
 // Ihr Ellenbogen liegt auf dem Kissen. Beim Lösen bleibt die Länge des Unterarms konstant.
 const elbowX=-71-7*grip;
 part('enna','hand',elbowX,-151,4.24-2.37*grip,.139,.14);
 part('enna','arm',-76,y-39+breath,-Math.atan2(elbowX+76,38),.134,.148);
 g.save();g.translate(44,-159);g.rotate(1.46);gear('brace',-16,-39,33,78);g.restore();
 for(const x of [25,63]){bar(x,-179,x+2,-139,7,'#34253b');bar(x-1,-175,x,-143,2,'#b59276')}
}
function cot(t,x,grip){
 oval(0,1,164,9,'#06061499');gear('cot',-168,-170,336,176);
 for(const dx of [-114,103]){
  g.save();g.translate(dx,-19);g.rotate(x/18);
  oval(0,0,8,8,'#956f5c');oval(0,0,6,6,'#392c3f');
  bar(-5,0,5,0,2,'#ecc291');g.restore()
 }
 patient(t,grip);
 for(const side of [-1,1])bar(136*side,-129,170*side,-129,7,'#d08150');
 rect(143,-133,19,8,'#e94332');
 g.beginPath();g.moveTo(-92,-105);g.bezierCurveTo(-145,-95,-155,-176,-118,-202);
 g.strokeStyle='#12192b';g.lineWidth=7;g.stroke();g.strokeStyle='#5e99a5';g.lineWidth=3;g.stroke();
 gear('pack',-119,-123,49,56);
 rect(-32,-127,105,6,'#231727');rect(-30,-126,99,2,'#eda376');
 rect(78,-116,15,4,'#85fff4');glow(86,-114,21,'#2bfbed55')
}
function edge(start,end,y,light=false){
 rect(start,y,end-start,155,'#101020');rect(start,y,end-start,12,'#644859');
 rect(start,y,end-start,3,'#ecb97c');rect(start,y+7,end-start,4,'#352941');
 for(let i=start+18;i<end-34;i+=60){
  rect(i,y+17,37,8,'#050813');rect(i+2,y+18,32,2,light?'#58d8d1':'#985445');
  rect(i,y+34,8,66,'#332335')
 }
}
function dock(t,A,rise,latch,door){
 // Feste Kante des Frachtraums. Der Rahmen liegt hinter der Führung.
 g.drawImage(art.hall,341,0,601,569,door-46,-432,530,474);
 g.drawImage(art.hall,341,0,601,569,door+484,-432,530,474);
 rect(door-46,-432,1110,480,'#0e102b80');
 for(let i=door;i<door+1030;i+=202){
  rect(i,-407,14,405,'#161630');rect(i,-400,4,386,'#534562');
  rect(i+34,-347,143,5,'#8efaff');glow(i+108,-347,108,'#38d3ed66')
 }
 rect(door-52,-434,74,431,'#110e23');rect(door-44,-414,55,413,'#53374e');
 for(let i=-391;i<-12;i+=58){
  rect(door-43,i,49,49,'#27243e');rect(door-41,i+1,43,3,'#886367');
  rect(door-39,i+8,7,32,'#df8750')
 }
 rect(door-6,-389,7,385,'#fdb673');
 rect(door+35,-315,155,64,'#18142cdd');
 g.fillStyle='#ffba70';g.font='bold 38px monospace';g.fillText('MÖWE',door+65,-269);
 edge(door-48,door+1120,0,true);
 const color=latch?'#79f8d7':'#ffc058';
 for(const x of [travelEnd-114,travelEnd+103]){
  const h=latch?17:0;
  for(const s of [-1,1]){rect(x+s*21-6,-h,12,h+6,'#a78061');rect(x+s*21-6,-h,12,3,color)}
  rect(x-19,13,38,7,color);glow(x,14,35,latch?'#42fcce77':'#f9914355')
 }
 if(A){
  const y=114*(1-rise);
  edge(-1060,-303,114);
  for(const s of [-1,1]){
   const x=s*Math.sqrt(485**2-(185-y)**2)/2;
   bar(-x,185,x,y+22,22,'#171830');bar(-x,185,x,y+22,14,'#745875');bar(-x,185,x,y+22,4,'#e5af78')
  }
  oval(0,103+y/2,13,13,'#100d21');oval(0,103+y/2,8,8,'#e09966');
  rect(-305,y,610,31,'#151326');rect(-305,y,610,5,'#ffd991');
  for(let i=-279;i<=274;i+=29)bar(i,y+8,i-14,y+26,12,'#da8937');
  for(const x of [-295,284])rect(x,y+9,11,15,rise===1?'#99ffdb':'#ffb75a')
 }else{
  edge(-1050,239,0);
  for(const y of [-26,0]){
   rect(218,y,door-246,15,'#262239');rect(218,y,door-246,5,'#f6c889');
   rect(218,y+4,door-246,3,'#75556a');
   for(let i=231;i<door-36;i+=21)rect(i,y+4,8,5,'#100e20')
  }
  for(const x of [224,door-49])rect(x,-3,20,7,'#89ebdf')
 }
}
let travelEnd=0;
function draw(t,A){
 const door=A?352:513;travelEnd=door+280;
 const rise=ease(t,2.84,5.55),y=A?114*(1-rise)-2.4*Math.sin(Math.PI*ease(t,5.41,5.73)):0;
 const travelTime=A?9.12:6.05;
 const u=clamp((t-travelTime)/(12.31-travelTime)),ramp=.19;
 const roll=(u<ramp?u*u/(2*ramp):u>1-ramp?1-ramp-(1-u)**2/(2*ramp):u-ramp/2)/(1-ramp);
 const x=travelEnd*roll;
 const grip=A?1-ease(t,8.41,9.17):0;
 const z=1.23-.27*ease(t,.6,2.4)+.21*ease(t,5.3,6.45)*(1-ease(t,8.2,9.7))*(A?1:0)+.27*ease(t,10.6,13.4);
 const follow=x+44+52*Math.sin(roll*Math.PI)-80*grip*(1-ease(t,0,2.4));
 const base=350+25*ease(t,11,13.4);
 g.setTransform(1.5,0,0,1.5,0,0);g.imageSmoothingQuality='high';
 rect(0,0,960,450,'#090919');
 g.save();g.translate(480,base);g.scale(z,z);g.translate(-follow,-y);
 g.drawImage(art.ridge,-870+follow*.36,-505,1770,744);
 for(const i of [-732,-478,209]){
  const X=i+follow*.32;
  g.drawImage(art.hangar,6,0,92,571,X,-530,138,760);
  rect(X,-520,5,716,'#bc7867');rect(X+137,-520,4,720,'#593f5b')
 }
 for(let i=0;i<5;i++){
  const X=-660+213*i+follow*.32;
  bar(X,-380,X+235,-285,6,'#171528');bar(X,-278,X+236,-373,9,'#100d22')
 }
 rect(-1180,-400,2000,44,'#19152c');rect(-1100,-360,1900,5,'#bc794c');
 rect(-1090,-39,1810,227,'#20162b');
 for(let i=-720;i<550;i+=78){rect(i,-36,74,45,'#38243b');rect(i,-34,74,3,'#ab6350')}
 rect(-1060,-49,1800,10,'#744351');rect(-1060,-51,1800,3,'#ffb36b')
 rect(-1300,-560,2900,900,'#180f2a76');
 glow(-180,-159,380,'#ff934638');
 dock(t,A,rise,t>=12.48,door);
 g.save();g.translate(x,y);
 for(const side of [-1,1])oval(side*209,2,68,9,'#040418ad');
 cot(t,x,grip);
 walker('jona',1,x,t,0);walker('medic',-1,x,t,grip);
 glow(-97,-235,82,'#ff9b3520');g.restore();
 // Das Licht der Luke streift beim Überqueren die Visiere.
 glow(door-20,-252,135,'#ffb54d50');
 g.restore();
 const shade=g.createRadialGradient(480,226,194,480,220,530);
 shade.addColorStop(0,'#100b2200');shade.addColorStop(1,'#080519a8');rect(0,0,960,450,shade);
}
const lines={
 A:[[0,'Enna','Dann bleib mit der Hand hier.'],[1.4,'Ich','Hier?'],[2.15,'Enna','Ja. Jetzt.'],[2.84,'','Luft zischt.'],[5.55,'','Der Lift rastet ein.'],[5.88,'Enna','Du kannst die Hand wieder wegnehmen.'],[7.7,'Ich','Wenn du meine loslässt.'],[10.22,'','Die Rollen laufen über die Schwelle.'],[12.48,'','Die Liege rastet ein.']],
 B:[[0,'Enna','Jona, stell dich ans Fußende.'],[1.45,'Jona','Da steh ich.'],[2.4,'Enna','Gut. Dann seh ich dich die ganze Zeit.'],[4.45,'Ich','Bereit?'],[5.15,'Enna','Jetzt.'],[5.88,'','Die Klammer schnappt zu. Eine Rolle quietscht.'],[7.5,'Enna','Ein Stück nach links, Jona.'],[9.2,'Jona','Mein links?'],[10.5,'Enna','Ja. Genau so.'],[12.48,'','Die Liege rastet ein.']]
};
let route='A',pos=0,playing=false,then=0,audio=null,sound=false;
function tickSound(start,end){
 if(!audio||!sound)return;
 const events=route==='A'?[2.84,5.55,10.28,11.02,12.48]:[5.88,7.02,8.35,9.74,12.48];
 for(const time of events){
  if(start>=time||time>end)continue;
  const hiss=time===2.84, wheeling=time===7.02;
  const source=hiss?audio.createBufferSource():audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime;
  const duration=hiss?.74:wheeling?.23:.15;
  if(hiss){
   const b=audio.createBuffer(1,Math.floor(audio.sampleRate*duration),audio.sampleRate);
   const v=b.getChannelData(0);for(let i=0;i<v.length;i++)v[i]=Math.random()-.5;source.buffer=b
  }else{
   source.type=wheeling?'sine':'triangle';source.frequency.value=wheeling?820:184;
   source.frequency.exponentialRampToValueAtTime(wheeling?1310:54,now+duration)
  }
  gain.gain.value=.0001;gain.gain.exponentialRampToValueAtTime(wheeling?.028:.15,now+.009);
  gain.gain.exponentialRampToValueAtTime(.0001,now+duration);
  source.connect(gain).connect(audio.destination);source.start();source.stop(now+duration)
 }
}
function show(t){
 pos=Math.max(0,Math.min(14,t));draw(pos,route==='A');
 const [,role,text]=lines[route].filter(([at])=>at<=pos).at(-1);
 const label=role?role+'  ·  '+text:'['+text+']';
 if($('line').textContent!==label)$('line').textContent=label;
 $('time').value=pos;$('clock').value=pos.toFixed(1).replace('.',',')+' s'
}
function stop(){playing=false;cancelAnimationFrame(then);$('play').textContent='Abspielen'}
function choose(key){
 stop();route=key;for(const id of ['a','b'])$(id).setAttribute('aria-pressed',String(key===id.toUpperCase()));show(0)
}
async function start(){
 await Promise.all(['ridge','hangar','hall','suit','ausruestung'].map(async name=>{
  const im=new Image();im.src='../art/'+name+'.webp';await im.decode();art[name]=im
 }));
 for(const who of ['medic','enna','jona'])uniform(who);
 $('a').onclick=()=>choose('A');$('b').onclick=()=>choose('B');
 $('play').disabled=false;
 $('time').oninput=e=>{stop();show(+e.target.value)};
 $('next').onclick=()=>{stop();show(lines[route].find(([t])=>t>pos+.005)?.[0]??0)};
 $('sound').onclick=()=>{
  if(!audio)audio=new AudioContext();sound=!sound;
  if(sound)audio.resume();else audio.suspend();
  $('sound').textContent=sound?'Ton an':'Ton aus';$('sound').setAttribute('aria-pressed',String(sound))
 };
 $('play').onclick=()=>{
  if(playing)return stop();
  if(pos===14)show(0);
  playing=true;$('play').textContent='Pause';
  const zero=performance.now()-1000*pos;
  function step(now){
   const t=(now-zero)/1000;tickSound(pos,t);show(t);
   if(t>=14)stop();else then=requestAnimationFrame(step)
  }
  then=requestAnimationFrame(step)
 };
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 choose('A')
}
start().catch(e=>{$('line').textContent='Bitte über einen lokalen Webserver öffnen. Die Bilder konnten nicht geladen werden.';console.error(e)});
