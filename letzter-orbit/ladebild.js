'use strict';
// Gemeinsame Zeichenfunktionen für die Spielsequenz und die getrennte Regieprobe.
function createLoadingArt(prefix){
 let g,ready=false,pending;
 const art={},tau=Math.PI*2;
 function load(){
  if(!pending)pending=Promise.all(['ridge','hangar','suit','ausruestung'].map(async name=>{
   const im=new Image();im.src=prefix+name+'.webp';await im.decode();art[name]=im
  })).then(()=>{
   for(const role of ['medic','enna','jona'])uniform(role);
   ready=true
  }).catch(err=>{pending=null;throw err});
  return pending
 }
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
 const [u,v,w,d,px,py]=cells[key];g.save();
 g.translate(x,y);g.rotate(r);g.scale(s,h);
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
function patient(t,grip,sitting=0,offset=0){
 const breath=1.6*Math.sin(2.4*t),y=-150;
 // Ennas Blick geht zum Fußende. Die Schiene und die Flasche fahren mit.
 for(const k of [-1,1]){
  const x=84+k*7;
  const footY=y+3-19*sitting;
  part('enna','boot',x,footY,-1.23,.14);
  limb('enna',-30,y,x,footY,62,-1,.137,true)
 }
 part('enna','body',-32,y+breath,-.73+.58*sitting+.036*Math.sin(t*1.2),.135);
 // Ihr Ellenbogen liegt auf dem Kissen. Beim Lösen bleibt die Länge des Unterarms konstant.
 if(sitting){
  const angle=-.73+.58*sitting;
  limb('enna',-32+61*Math.sin(angle),y-61*Math.cos(angle),-94-offset,-157+offset*.52,42,-1,.143)
 }else{
 const elbowX=-71-7*grip;
 part('enna','hand',elbowX,-151,4.24-2.37*grip,.139,.14);
 part('enna','arm',-76,y-39+breath,-Math.atan2(elbowX+76,38),.134,.148);
 }
 g.save();g.translate(44,-159-13*sitting);g.rotate(1.46-.16*sitting);gear('brace',-16,-39,33,78);g.restore();
 for(const x of [25,63]){const dy=-.18*(x+30)*sitting;bar(x,-179+dy,x+2,-139+dy,7,'#34253b');bar(x-1,-175+dy,x,-143+dy,2,'#b59276')}
}
function cot(t,x,grip,sitting=0,shift=0){
 oval(0,1,164,9,'#06061499');gear('cot',-168,-170,336,176);
 for(const dx of [-114,103]){
  g.save();g.translate(dx,-19);g.rotate(x/18);
  oval(0,0,8,8,'#956f5c');oval(0,0,6,6,'#392c3f');
  bar(-5,0,5,0,2,'#ecc291');g.restore()
 }
 g.save();
 // Von der Sitzschale hinter der Liege nach vorn. Die Hand stützt sich am Polster ab.
 g.translate(shift,-shift*.52);
 patient(t,grip,sitting,shift);g.restore();
 for(const side of [-1,1])bar(136*side,-129,170*side,-129,7,'#d08150');
 rect(143,-133,19,8,'#e94332');
 g.beginPath();g.moveTo(-92,-105);g.bezierCurveTo(-145,-95,-155,-176,-118+sitting*61+shift,-202-shift*.52);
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
 // Unter Deck der MÖWE. Spanten vor der Außenhaut, eigener Platz für die Liege.
 const shell=g.createLinearGradient(0,-425,0,0);
 shell.addColorStop(0,'#100d26');shell.addColorStop(.5,'#334467');shell.addColorStop(1,'#0e1226');
 rect(door-46,-432,1100,474,shell);
 for(let x=door+32;x<door+1000;x+=202){
  rect(x,-246,154,204,'#141932');rect(x+5,-242,144,191,'#2c3657');
  for(let i=0;i<5;i++)rect(x+27,-223+i*7,98,4,'#101427');
  rect(x+7,-127,140,51,'#1d2240');
  rect(x+9,-122,136,9,'#89504a');
  rect(x+12,-122,127,3,'#eb9251');
  for(const z of [0,1]){
   const u=x+z*154;
   bar(u,-42,u,-279,13,'#0c1027');bar(u,-45,u,-279,5,'#57617c');
   bar(u,-279,u+(1-2*z)*52,-371,11,'#18182a');
   bar(u,-279,u+(1-2*z)*52,-371,4,'#817691')
  }
 }
 const wx=door+212;
 g.save();g.beginPath();g.roundRect(wx,-325,190,103,34);g.clip();
 g.drawImage(art.ridge,285,58,810,435,wx,-325,190,103);
 g.strokeStyle='#111427';g.lineWidth=16;g.stroke();g.restore();
 rect(door,-34,1100,35,'#17192d');rect(door,-24,1100,3,'#66708c');
 for(let i=0;i<12;i++)rect(door+20+76*i,-21,52,5,'#384060')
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
 rect(door+35,-315,155,64,'#151931');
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
  for(const x of [-295,284])rect(x,y+9,11,15,rise>=1?'#99ffdb':'#ffb75a')
 }else{
  edge(-1050,239,0);
  // Durchgehende schmale Trittbleche neben den beiden Kufen.
  for(const level of [-46,14]){
   rect(218,level,door-246,13,'#55445a');
   for(let i=224;i<door-36;i+=19)bar(i,level,i+7,level+11,5,'#db9247')
  }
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
 const rise=ease(t,2.84,5.55)+.016*Math.sin(Math.PI*ease(t,5.41,5.73)),y=A?114*(1-rise):0;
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
 g.save();
 // Kleine seitliche Korrektur vor der Schwelle. Alle drei ändern gemeinsam die Spur.
 const side=A?0:ease(t,10.48,11.38)*(1-ease(t,11.38,12.25));
 g.translate(x,y-5*side);g.scale(1-.015*side,1-.015*side);
 for(const side of [-1,1])oval(side*209,2,68,9,'#040418ad');
 cot(t,x,grip);
 walker('jona',1,x,t,0);walker('medic',-1,x,t,grip);
 glow(-97,-235,82,'#ff9b3520');g.restore();
 // Das Licht der Luke streift beim Überqueren die Visiere.
 glow(door-20,-252,135,'#ffb54d50');
 g.restore();
 const shade=g.createRadialGradient(480,226,194,480,220,530);
 shade.addColorStop(0,'#100b2200');shade.addColorStop(1,'#080519a8');rect(0,0,960,450,shade);
 if(!A&&t>5.33&&t<7.46){
  const u=ease(t,5.46,5.92);
  g.save();g.translate(672,14);g.globalAlpha=ease(t,5.33,5.5)*(1-ease(t,7.23,7.46));
  rect(0,0,267,139,'#0c1025');rect(3,3,261,133,'#25304c');
  pipe(133,83,1.05,2,0,u);
  label('HECK',133,30,'#ffb566',23);g.restore()
 }
}
const lines={
 A:[[0,'Enna','Dann bleib mit der Hand hier.'],[1.4,'Ich','Hier?'],[2.15,'Enna','Ja. Jetzt.'],[2.84,'','Luft zischt.'],[5.55,'','Der Lift rastet ein.'],[5.88,'Enna','Du kannst die Hand wieder wegnehmen.'],[7.7,'Ich','Wenn du meine loslässt.'],[10.22,'','Die Rollen laufen über die Schwelle.'],[12.48,'','Die Liege rastet ein.']],
 B:[[0,'Enna','Jona, stell dich ans Fußende.'],[1.45,'Jona','Da steh ich.'],[2.4,'Enna','Gut. Dann seh ich dich die ganze Zeit.'],[4.45,'Ich','Bereit?'],[5.15,'Enna','Jetzt.'],[5.88,'','Die Klammer schnappt zu. Eine Rolle quietscht.'],[7.5,'Enna','Ein Stück nach links, Jona.'],[9.2,'Jona','Mein links?'],[10.5,'Enna','Ja. Genau so.'],[12.48,'','Die Liege rastet ein.']]
};

function label(text,x,y,col='#f8edd5',size=30){
 g.fillStyle=col;g.font='bold '+size+'px system-ui,sans-serif';g.textAlign='center';g.fillText(text,x,y)
}
function pipe(x,y,k,kind,drop,closed){
 g.save();g.translate(x,y);g.scale(k,k);
 for(const side of [-1,1]){
  const offset=side===1?drop:0;
  rect(side===1?0:-123,-18+offset,123,36,'#0b1126');
  rect(side===1?0:-120,-13+offset,120,26,'#845668');
  rect(side===1?0:-120,-9+offset,120,6,'#f0a568');
  rect(side*52-8,-21+offset,16,42,'#9792a2');
  rect(side*52-6,-15+offset,5,30,'#363348')
 }
 if(kind===1||kind===3){
  for(const j of [-1,1]){
   rect(-92,24*j-6,184,12,'#858699');rect(-92,24*j-6,184,3,'#ffdb93');
   for(let i=-85;i<92;i+=16)rect(i,24*j-3,6,6,'#1c2037')
  }
  rect(-26,-3,26,6,'#fff');rect(0,-3+drop,26,6,'#fff')
 }
 if(kind===2||kind===3)for(const j of [-1,1]){
  const y=j*(14+18*(1-closed));
  rect(-37,y-12,74,24,'#1b142b');rect(-34,y-10,68,20,'#e68830');
  rect(-23,y-5,46,10,'#693339');rect(-12,y-3,24,6,closed>.95?'#84f7da':'#ffc480')
 }
 g.restore()
}
function planImage(c){
 g.setTransform(1.5,0,0,1.5,0,0);
 rect(0,0,960,450,'#0d1124');g.drawImage(art.ridge,0,0,960,385);
 rect(0,0,960,450,'#0d1026ab');
 const rail=c.rails===2,ram=c.ram===2;
 // Gesamtansicht im Schnitt. Über dem Lift bricht die obere Rampe ab.
 edge(-5,346,230);edge(603,966,230);
 rect(0,287,616,163,'#111529');
 for(let i=0;i<2;i++){
  const y=224-27*i;
  rect(332,y,22,13,'#e8994e');rect(596,y,22,13,'#e8994e');
  if(rail){rect(342,y,263,12,'#8e8495');rect(342,y,263,4,'#ffd688');
   for(let u=350;u<600;u+=19)rect(u,y+4,7,5,'#313047')}
 }
 for(const y of [168,249]){
  rect(330,y,289,12,'#292439');
  for(let u=332;u<610;u+=19)bar(u,y,u+7,y+11,6,'#fba64b')
 }
 g.save();g.translate(161,230);g.scale(.74,.74);cot(0,0,0);g.restore();
 rect(318,305,310,21,'#485575');rect(318,303,310,5,ram?'#8cffde':'#fbb465');
 bar(339,329,604,409,12,'#827788');bar(604,329,339,409,12,'#827788');
 if(ram){gear('ports',440,325,65,68);rect(455,368,35,6,'#ffbc5f')}
 label('LIFT',470,440,ram?'#72ffda':'#ffce98',32);
 label('RAMPE',476,143,rail?'#72ffda':'#ffce98',32);
 rect(651,20,293,190,'#141833ee');rect(651,20,293,4,'#f6994e');
 label('HECK',797,68,'#ffbc69',32);
 pipe(797,135,1,c.rails===1?(c.ram===1?3:1):c.ram===1?2:0,c.tested&&!c.rails&&!c.ram?14:0,0);
 label('MÖWE',790,350,'#ffbd73',46)
}
function gauge(A,failed){
 g.setTransform(1.5,0,0,1.5,0,0);
 rect(0,0,960,450,'#0c1023');rect(18,18,924,414,'#1c2943');
 rect(24,24,912,402,'#0c142a');label(A?'HECKSPIEGEL':'LEITUNGSDRUCK',480,74,'#9bede8',34);
 if(A){
  pipe(480,222,2.4,1,failed?18:0,0);
  label(failed?'Zwei Striche':'Ein Strich',480,393)
 }else{
  const ray=(r,R,a,width,color)=>bar(480+Math.cos(a)*r,355+Math.sin(a)*r,480+Math.cos(a)*R,355+Math.sin(a)*R,width,color);
  for(let i=0;i<=24;i++)ray(i%4?214:188,230,Math.PI*(1+i/24),i%4?4:8,'#acc4d4');
  ray(141,244,4.71,12,'#ffb556');ray(0,212,failed?4.28:5.15,12,'#fff7ef');oval(480,355,20,20,'#84eadd');
  label(failed?'Unter der Marke':'Druck stabil',480,410)
 }
}
return {load,lines,paint(canvas,mode,...args){
 g=canvas.getContext('2d',{alpha:false});
 if(mode==='gauge')gauge(...args);
 else if(!ready)return false;
 else if(mode==='transfer'){
  const [step,u]=args,close=step===1;
  const f=ease(u,0,1),zoom=close?2.45+1.25*f:1.39+.08*f;
  g.setTransform(1.5,0,0,1.5,0,0);g.imageSmoothingQuality='high';
  rect(0,0,960,450,'#12162c');
  if(backgrounds.lock.width)g.drawImage(backgrounds.lock,0,0,960,450);
  rect(0,0,960,450,'#180f2a88');glow(680,100,331,'#f9864445');
  g.save();g.translate(480,225);g.scale(zoom,zoom);g.translate(close?74:0,close?179:144);
  const progress=step===2?f:0;
  rect(-60,-173,174,20,'#382538');rect(-56,-175,166,6,'#a06c58');
  bar(-55,-161,-81,-156,13,'#665067');bar(108,-161,131,-149,13,'#665067');
  walker('jona',1,0,0,0);cot(0,0,0,1-progress*.95,24*(1-progress));
  walker('medic',-1,0,0,0);g.restore()
 }
 else if(mode==='plan')planImage(...args);
 else if(mode==='seat'){
  const [A,stage]=args;
  draw(13.5,A);
  const x=480-44*1.23;
  // Bodenanschläge und der eigentliche Riegel am Bett sind getrennte Teile.
  rect(x-47,208,92,28,'#151326');rect(x-43,212,84,20,'#605164');
  rect(x+(stage?-40:8),214,31,16,stage?'#74ffda':'#ffb152');
  if(stage===1){
   const u=x-116;
   oval(u,267,32,32,'#1b1529');oval(u,267,28,28,'#334762');
   bar(u,267,u+16,250,5,'#fff3ce');oval(u,267,5,5,'#ffb657');
   glow(u,265,54,'#79e5fa31')
  }
 }else draw(...args);
 return true
}}
}
