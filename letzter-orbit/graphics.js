'use strict';
const $=id=>document.getElementById(id);
const paths={
 helmet:'M3 11V7a5 5 0 0 1 10 0v4l-2 2H5z M3 7h10M6 10h4M5 15h6',
 cell:'M1 4h12v8H1z M15 6v4M4 6v4m3-4v4m3-4v4',
 pin:'M5 2h6v2h2v6h-2v2H9v2H7v-2H5v-2H3V4h2z M7 6h2v2H7z',
 full:'M2 6V2h4m4 0h4v4m0 4v4h-4m-4 0H2v-4',
 menu:'M1 3h14M1 8h14M1 13h14',
 mute:'M1 6h3l4-4v12l-4-4H1z M11 6l4 4m0-4-4 4',
 sound:'M1 6h3l4-4v12l-4-4H1z M10 5q3 3 0 6m2-8q5 5 0 10',
 eye:'M1 8Q8-3 15 8Q8 19 1 8z M7 7h2v2H7z',
 bot:'M2 5h12v8H2zM8 5V2m-2 0h4M0 7v4m16-4v4M5 8v2m6-2v2',
 go:'M1 6h7V2l7 6-7 6v-4H1',
 look:'M2 4l2-2h6l2 2v6l-2 2H4l-2-2z M11 11l4 4M5 7V5h2',
 take:'M2 8l3 2V3h2v4-6h2v6-4h2v5-3h2v6l-2 3H6z',
 open:'M2 6l6-3 6 3-6 3z M2 6v6l6 3 6-3V6M8 9v6M2 6 1 3l5-2 2 2 2-2 5 2-1 3',
 close:'M2 5l6-3 6 3v7l-6 3-6-3z M2 5l6 3 6-3M8 8v7M5 4l6 3v3',
 use:'M13 2l-3 3 1 2 4-2-1 4-4 1-5 5-3-3 5-5V4l3-3z',
 push:'M1 2h4v12H1M15 8H8m3-4L7 8l4 4',
 pull:'M1 2h4v12H1m6-6h7m-3-4 4 4-4 4',
 talk:'M2 2h12v9H8l-4 3v-3H2zM4 6h1m2 0h2m2 0h1'
};
function icon(k){return '<svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'}
document.querySelectorAll('i').forEach(el=>el.innerHTML=icon(el.dataset.icon));
const ink='#141226',deep='#333151',gray='#676080',silver='#abaacc',white='#ffeed6',light='#fff9eb',orange='#f17036',red='#a93a33',gold='#ffbc52',aqua='#77fff2',blue='#2688aa';
function painter(ctx){
 return (x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
}
function line(ctx,x,y,u,v,size,c){
 const r=painter(ctx),n=Math.max(Math.abs(x-u),Math.abs(y-v),1);
 for(let i=0;i<=n;i++)r(x+(u-x)*i/n,y+(v-y)*i/n,size,size,c)
}
{
 const ctx=$('logo').getContext('2d'),r=painter(ctx);
 for(let y=-10;y<=10;y++)for(let x=-10;x<=10;x++)if(x*x+y*y<105) r(20+x,y+13,1,1,[white,gold,'#ff9345','#ed6553','#b84855','#713859'][Math.min(5,Math.floor((y+10+x*.36)/4))]||white);
 for(let i=0;i<190;i++){const a=i*.017,u=Math.cos(a)*20;r(20+u,13-u*.43+Math.sin(a)*3.2,2,2,ink);r(20+u,12-u*.43+Math.sin(a)*3.2,2,1,white)}
 r(36,16,1,5,aqua);r(34,18,5,1,aqua);r(4,5,2,2,white)
}
// Height and position are defined in the 480 × 200 walkable scene.
function sceneHeight(room,p){
 if(room==='bridge')return bridgeHeight(p.x);
 const factor={hangar:1.16,hall:1.14,med:1.14,engine:1.12,lock:1.12}[room]||1;
 return suitHeight(p.y,room==='pod')*factor
}
function suitHeight(y,inside){
 return inside ? 118+(y-172)*.72 : 55+(y-172)*.46
}
const suit=new Image();
// Shade the far limbs once, not on every draw call during a step.
let farSuit,nearSuit;
suit.onload=()=>{
 const sheet=document.createElement('canvas');
 sheet.width=suit.naturalWidth/4;sheet.height=suit.naturalHeight/4;
 const paint=sheet.getContext('2d');
 paint.imageSmoothingQuality='high';
 paint.drawImage(suit,0,0,sheet.width,sheet.height);
 nearSuit=document.createElement('canvas');
 nearSuit.width=sheet.width;nearSuit.height=sheet.height;
 nearSuit.getContext('2d').drawImage(sheet,0,0);
 paint.globalCompositeOperation='source-atop';
 paint.fillStyle='rgba(20,14,48,.35)';
 paint.fillRect(0,0,sheet.width,sheet.height);
 farSuit=sheet
};
suit.src='/letzter-orbit/art/suit.webp';
// Source rectangles and pivots (x, y, width, height, pivotX, pivotY).
const parts={
 torso:[48,0,610,1024,405,900],
 sleeve:[780,0,256,462,908,130],
 glove:[1190,0,230,460,1282,66],
 thigh:[745,482,283,507,887,565],
 shin:[1165,472,240,378,1264,534],
 boot:[1160,788,330,186,1260,834]
};
const suitUnits=1787,stepLength=640;
const bridgeHeight=x=>55-(x-40)*.014;
// Reflective tape follows each limb in atlas coordinates, including when mirrored.
const medicTape={
 torso:[332,81,368,47,422,24,485,16,543,35,572,58,515,61,456,58,398,72,351,102],
 sleeve:[827,237,872,222,916,220,960,232,949,266,910,256,872,258,826,271],
 shin:[1208,641,1337,596,1329,639,1212,682]
};
function astronaut(g,p,t,inside,repaired,height=suitHeight(p.y,inside)){
 if(!suit.naturalWidth)return;
 const scale=2*height/suitUnits;
 const stride=p.stride,cycle=p.phase,breath=Math.sin(t*.0028);
 const age=t-p.act;
 const pose=p.pose;
 const duration=pose==='repair'?1120:pose==='inspect'?860:740;
 const pulse=Math.sin(Math.PI*Math.min(1,Math.max(0,age/duration)));
 const inspect=pose==='inspect'?pulse:0;
 const crouch=(pose==='low'||pose==='repair')?pulse:0;
 const reach=pose==='inspect'?.68*inspect:pulse;
 const hipY=(p.seated?-211:-887)+stride*(47+41*Math.cos(2*cycle))+reach*25+crouch*300+(p.ride?105:0);
 const lean=p.seated?-.28:p.ride?-.11:.012+stride*.072+reach*.16+crouch*.46+inspect*.05;
 let sheet=farSuit||suit;
 const draw=(name,x,y,angle=0,sx=1,sy=sx)=>{
  const [u,v,w,h,ox,oy]=parts[name];
  g.save();g.translate(x,y);g.rotate(angle);g.scale(sx,sy);
  const f=sheet===suit?1:.25;
  g.drawImage(sheet,u*f,v*f,w*f,h*f,u-ox,v-oy,w,h);
  const tape=medicTape[name];
  if(tape&&p.player){
   g.translate(-ox,-oy);g.beginPath();g.moveTo(tape[0],tape[1]);
   for(let j=2;j<tape.length;j+=2)g.lineTo(tape[j],tape[j+1]);
   g.closePath();g.lineWidth=12;g.lineJoin='round';g.strokeStyle=ink;g.stroke();
   g.fillStyle=sheet!==farSuit?'#dcff36':'#b4cb39';g.fill()
  }
  g.restore()
 };
 function led(x,y,r,color){
  g.save();g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill();
  g.globalAlpha=.22;g.beginPath();g.arc(x,y,r*2,0,2*Math.PI);g.fill();g.restore()
 }
 // For half of a cycle the grounded boot travels backwards at walking speed.
 // During recovery, lift it through a smooth arc. Solve for a forward knee.
 function leg(side){
  if(p.seated){
   const x=side*33;
   draw('thigh',x,hipY,-1.47,1.05,1.22);
   draw('shin',x+379,hipY+39,-1.39,1.05,1.17);
   draw('boot',x+713,hipY+100,-1.36,1.05,1);
   return
  }
  const u=(cycle/Math.PI+(side<0?1:0))%2;
  const swing=Math.max(0,u-1);
  const x=side*-42;
  const footX=(1-stride)*(-125*side)+stride*stepLength*(u<1?.5-u:-.5+3*swing*swing-2*swing*swing*swing);
  const footY=-121-stride*115*Math.sin(swing*Math.PI);
  const dx=footX-x,dy=footY-hipY;
  const a=385,b=391,d=Math.min(a+b,Math.hypot(dx,dy));
  const thigh=Math.atan2(dx,dy)+Math.acos(Math.min(1,(a*a+d*d-b*b)/(2*a*d)));
  const kx=x+a*Math.sin(thigh),ky=hipY+a*Math.cos(thigh);
  const shin=Math.atan2(footX-kx,footY-ky);
  draw('shin',kx,ky,-shin-.014,1.05,Math.hypot(footX-kx,footY-ky)/300);
  draw('boot',footX,footY,Math.sin(2*Math.PI*swing)*stride*.20,1.13,1.02);
  draw('thigh',x,hipY,-thigh,1.03,a/321)
 }
 function arm(side){
  const wave=Math.cos(cycle)*stride*side;
  const upper=p.ride?-.48:.06+.48*wave+breath*.017-(side>0?reach*1.1-crouch*.12:0);
  const lower=p.ride?-2.4:-.32+.41*wave-(side>0?reach*1.28+inspect*.75+(pose==='repair'?Math.sin(age*.031)*pulse*.22:0):0);
  const x=side>0?-68:73,y=-426;
  const ex=x-39*Math.cos(upper)-225*Math.sin(upper);
  const ey=y-39*Math.sin(upper)+225*Math.cos(upper);
  g.save();g.translate(ex,ey);g.rotate(lower);
  draw('glove',0,0);
  if(inspect>0&&side>0){
   g.fillStyle='#16172a';g.fillRect(73,245,65,161);
   g.fillStyle='#7597b3';g.fillRect(78,251,54,149);
   g.fillStyle=aqua;g.fillRect(89,270,32,99)
  }
  if(side>0)led(2,118,10,repaired?'#72ffec':'#ffb04e');
  g.restore();
  draw('sleeve',x,y,upper)
 }
 g.save();g.translate(p.x*2,p.y*2);g.scale(scale*p.face,scale);
 if(!p.ride){g.fillStyle='#160f2b74';g.beginPath();g.ellipse(-28,-7,417,53,0,0,Math.PI*2);g.fill()}
 g.imageSmoothingEnabled=true;
 leg(-1);
 g.save();g.translate(0,hipY);g.rotate(lean);arm(-1);g.restore();
 sheet=nearSuit||suit;
 leg(1);
 g.translate(0,hipY+breath*5);g.rotate(lean);draw('torso',0,0);
 led(-221,-861,8+2*Math.sin(t*.005),aqua);
 arm(1);
 g.restore()
}
const fieldArt=new Image();
fieldArt.src='/letzter-orbit/art/field.webp';
function prop(g,type,x,y,w,h){
 if(!fieldArt.naturalWidth)return;
 const rect={stone:[40,105,708,322],rotor:[817,125,688,320],
  flora:[117,543,541,420],box:[944,624,416,330]}[type];
 g.drawImage(fieldArt,...rect,x,y,w,h)
}
// A pulse travels through the ground before the receiver registers it.
function echo(a,delay=0){
 const dt=(a+11-delay)%11;
 return Math.max(0,1-dt/.85)**2
}
function foreground(g,room,p,a,front,glow){
 const land=room==='land';
 const y=land?175:178;
 const x=land?271:176;
 if(front!==(p.y<y))return;
 g.save();g.fillStyle='#280f2688';
 g.beginPath();g.ellipse(x,y+3,land?33:26,3.8,0,0,Math.PI*2);g.fill();
 if(land){
  prop(g,'rotor',237,151,68,31);
  const flash=echo(a,.6);
  glow(266,161,6+flash*9,aqua,.1+.9*flash)
 }else{
  prop(g,'flora',149,140,54,42);
  const response=Math.max(0,1-Math.abs(p.x-176)/95);
  for(const [u,v] of [[177,148],[166,156],[186,159]]){
   glow(u,v,8+response*7+echo(a)*10,aqua,Math.min(1,.11+echo(a)+response*(.46+.2*Math.sin(a*5+u))))
  }
 }
 g.restore()
}
function sky(g,a,land,glow){
 // Slowly crossing companion moon and its sunlit rim.
 const x=(land?217:224)+Math.sin(a*.009)*55,y=land?35:42;
 g.fillStyle='#7d77ac';g.beginPath();g.arc(x,y,3.6,0,Math.PI*2);g.fill();
 g.fillStyle='#ffceb3';g.beginPath();g.arc(x,y,3.7,-1.7,1);
 g.quadraticCurveTo(x+2.7,y-.9,x-.47,y-3.6);g.fill();
 // Bands of fine illuminated vapour drift independently in the far sky.
 for(let i=0;i<5;i++){
  const u=(i*47+a*(1+i*.11))%220+119,v=44+i*6;
  g.fillStyle='#ffa4aa';g.globalAlpha=.38*Math.min(1,(u-119)/42,(339-u)/42);
  for(let k=0;k<34;k++){
   const h=Math.round((1+Math.cos((k-17)*.18))*(1+.5*Math.sin(i+k*.51)));
   g.fillRect(u+k,Math.floor(v+Math.sin(k/9+i)*2)-h,1.1,h)
  }
 }
 g.globalAlpha=1;
 for(let i=0;i<28;i++){
  const f=(i*.373+a*(land?.15:.102))%1;
  const u=(land?257:304)+f*(land?18:49)+Math.sin(i*19+f*10)*f*(land?3:12);
  const v=(land?116:88)-f*(land?33:83);
  glow(u,v,(land?2:6)+f*(land?6:20),i%3?'#573960':'#ffa982',Math.sin(f*Math.PI)*.38)
 }
}
function silk(g,a){
 g.save();g.beginPath();g.moveTo(407,100);g.lineTo(425,84);
 g.lineTo(448,67);g.lineTo(466,61);g.lineTo(462,86);
 g.lineTo(448,92);g.lineTo(433,111);g.lineTo(420,105);g.lineTo(407,111);g.clip();
 for(let i=0;i<5;i++){
  const x=405+(a*6+i*15)%75;
  const sheen=g.createLinearGradient(x-9,90,x+8,96);
  sheen.addColorStop(0,'#2c153000');sheen.addColorStop(.38,'#29143635');
  sheen.addColorStop(.65,'#ffe9b530');sheen.addColorStop(1,'#ffe9b500');
  g.fillStyle=sheen;g.fillRect(x-19,58,39,58)
 }
 g.restore();
 // Loose ribbons are pinned to the canopy at one end. Waves travel downwind.
 for(const [x,y,len,c] of [[410,101,33,'#f68c50'],[433,112,23,'#ffd9b2'],[452,96,23,'#f37732']]){
  let u=x,v=y;
  for(let i=1;i<=len;i++){
   const f=i/len;
   const nextX=x+f*(-14+4*Math.sin(a*3.3-f*5+x)+3*Math.sin(a*1.6));
   const nextY=y+i*.84+Math.sin(a*3.3-f*6)*f*2.7;
   line(g,u,v,nextX,nextY,2,'#602743');line(g,u,v,nextX,nextY,1,c);
   u=nextX;v=nextY
  }
 }
}
function sparks(g,x,y,age){
 if(age<0||age>1000)return;
 for(let i=0;i<14;i++){
  const f=(age-i*40)/455;
  if(f>0&&f<1){
   g.fillStyle=i%2?'#ffc766':'#fff3bd';g.globalAlpha=1-f;
   g.fillRect(x+Math.sin(i*5)*f*12,y+16*f*f-f*(6+i),1.1,1.5)
  }
 }
 g.globalAlpha=1
}

const ctx=$('canvas').getContext('2d'),backgrounds={};
// Hull stencils in scene pixels. Keep the seams and wear visible under the paint.
function hullNumber(g,room){
 const digits={
  0:[30,51,51,51,51,51,30],
  3:[62,3,3,30,3,3,62],
  7:[63,51,6,12,12,24,24]
 };
 const [code,x,y]=room==='land'?['03',100,208]:['07',190,197];
 g.save();g.translate(x,y);g.transform(1,-.155,.07,1,0,0);
 for(let i=0;i<2;i++){
  digits[code[i]].forEach((bits,row)=>{
   for(let col=0;col<6;col++){
    if(!(bits&(32>>col)))continue;
    const u=i*23+col*3,v=row*3;
    g.fillStyle='#ffefc881';g.fillRect(u,v+1,3.3,3.3);
    g.fillStyle='#1c1929ef';g.fillRect(u,v,3.3,3.3);
    if((row*13+col*17+i)%7===0){g.fillStyle='#d3b99f80';g.fillRect(u+1,v+1,1,1)}
   }
  })
 }
 g.restore()
}
for(const name of ['land','pod','ridge','canyon','bridge','hangar','lock','hall','med','engine','pit']){
 const img=new Image();
 img.onload=()=>{
  const plate=document.createElement('canvas');plate.width=960;plate.height=400;
  const c=plate.getContext('2d');c.imageSmoothingQuality='high';
  c.drawImage(img,0,0,960,400);
  if(name==='land'||name==='canyon')hullNumber(c,name);
  backgrounds[name]=plate
 };
 img.src='/letzter-orbit/art/'+name+'.webp';backgrounds[name]=img;
}
// Small reflected lights anchored to the painted floor, not the player.
const calmScenery=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
function reflection(g,a,x,y,width,color){
 for(let j=0;j<12;j++){
  const z=j/12;
  const w=width*(.32+.25*Math.sin(j*19+a*1.6)+z*.43);
  g.globalAlpha=(1-z)*(.18+.07*Math.cos(j*.8+a*2));
  g.fillStyle=color;
  g.fillRect(x-w/2+Math.sin(j*7+a)*2,y+j*1.7,w,.75)
 }
 g.globalAlpha=1
}
function render(s,p,t){
 const g=ctx,room=s.room,img=backgrounds[room],a=t/1000;
 if(!img.width&&!img.naturalWidth)return;
 g.drawImage(img,0,0,960,400);
 g.save();g.scale(2,2);
 function glow(x,y,r,color,k){
  g.globalAlpha=k;let grad=g.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,color);grad.addColorStop(1,color+'00');g.fillStyle=grad;g.fillRect(x-r,y-r,2*r,2*r);g.globalAlpha=1
 }
 function lamp(x,y,on){
  const col=on==='test'?'#ffdb34':on?aqua:'#ff3315';g.fillStyle=col;g.fillRect(x-3,y-3,6,6);
  glow(x,y,12,col,.56+.42*Math.cos(4*a));g.fillStyle=light;g.fillRect(x-1,y-1,2,2)
 }
 if(decks[room])drawDeck(g,s,p,t,glow,lamp);
 else if(room==='bridge'){
  for(const [x,y] of [[134,157],[184,149],[231,142],[274,136],[314,131],[354,125],[390,119]]){
   const supply=s.log.includes('supply'),valve=s.bridgeRoute==='valve';
   const color=supply?aqua:valve?'#ffe263':'#ff9126';
   glow(x,y,valve?10:7,color,.4+.22*Math.sin(3*a-x*.03));
   if(supply||valve){g.fillStyle=color;g.fillRect(x-1.5,y-1,3,2)}
  }
  if(valvePending()||s.log.includes('supply')){
   // Handwheel below the walkway, turned by an eighth once the line is open.
   const open=s.log.includes('supply'),color=open?aqua:'#ffe263';
   glow(314,133,open?12:17,color,open?.4:.42+.24*Math.sin(3*a));
   g.save();g.translate(314,133);g.rotate(open?Math.PI/4:0);
   g.strokeStyle='#241d2e';g.lineWidth=4;g.beginPath();g.arc(0,0,7,0,Math.PI*2);g.stroke();
   g.strokeStyle=g.fillStyle=color;g.lineWidth=2;g.beginPath();g.arc(0,0,7,0,Math.PI*2);g.stroke();
   g.fillRect(-7,-.8,14,1.6);g.fillRect(-.8,-7,1.6,14);g.restore()
  }
  for(const x of [394,426])glow(x,x===394?57:52,9,aqua,.38+.1*Math.cos(4*a));
  for(let i=0;i<21;i++){
   const f=(i*.163+a*.64)%1;
   g.fillStyle='#c2fbff88';g.fillRect(233+i%6,78+f*32,.5,1.8);
   glow(218+i*1.52+Math.sin(a+i)*3,114-f*4,7,'#c7efff',.1*(1-f))
  }
  glow(25,118,14,aqua,.18+.12*Math.cos(3*a));
  if(s.online)glow(418,86,9,aqua,.65);
 }else if(room==='canyon'){
  if(!calmScenery?.matches){
   // Mist rises above the bends of the river.
   for(let i=0;i<11;i++){
    const u=(a*.079+i*.29)%1;
    glow(236+i*6+Math.sin(a*.5+i)*6,114-i*1.5-u*13,14,'#abf7ff',Math.sin(u*Math.PI)*.14)
   }
  }
  // The cut edge of the landing ramp continues in the next scene.
  shadowUnder(g,461,176,26,3);
  const ramp=backgrounds.bridge;
  if(ramp.width===960){
   g.save();g.beginPath();g.moveTo(433,174);g.lineTo(446,162);
   g.lineTo(480,157);g.lineTo(480,175);g.lineTo(445,178);g.closePath();g.clip();
   g.drawImage(ramp,230,260,100,50,430,153,50,25);g.restore()
  }
  const beat=(a%11)/2.75;
  const silent=s.log.includes('silent'),flash=!silent&&beat<3&&beat%1<.16;
  const rhythm=silent&&typeof s.lastKnocks==='string'?replyBeats(s.lastKnocks):initialBeats;
  if(silent||s.installed||s.bag.includes('core')){
   const pulse=rhythm[Math.floor(beat)]==='1'?Math.max(0,1-(beat%1)*2.5):0;
   for(const [x,y] of [[332,146],[324,151],[316,149],[308,154]]){
    g.fillStyle='#192e43';g.fillRect(x-1,y,2,4);
    g.fillStyle=pulse>.15?aqua:'#32717c';g.fillRect(x-3,y-1,6,2);g.fillRect(x-2,y-2,4,1);
    glow(x,y,10,aqua,.15+.7*pulse)
   }
  }
  if(!flash){g.fillStyle='#622332dc';g.fillRect(377,109,9,8)}
  else glow(381,113,22,'#ffb73a',.95);
  for(const [x,y] of [[187,115],[195,127],[151,64],[452,62],[23,131]]){
   glow(x,y,10,aqua,.23+.17*Math.sin(a*2+x)+(flash?.33:0))
  }
  for(let j=0;j<20;j++){
   const k=(j*.153+a*.69)%1;
   g.fillStyle='#e2ffff88';g.fillRect(320+j%6,68+k*25,.6,1+j%4);
   glow(307+j*1.6+Math.sin(j+a)*4,99-k*5,6,'#a4edff',.11*(1-k))
  }
  glow(132,111,12,'#ff9b4c',.48+.18*Math.sin(a*3));
  if(!singleTrip&&!s.grounded&&!s.bag.includes('cable')){
   gear(g,'cable',418,130,21,21)
  }
  if(s.unlocked){
   if(!s.installed&&!s.bag.includes('core')){
    gear(g,'memory',364,127,28,17);glow(378,135,9,aqua,.38)
   }else gear(g,'flap',364,125,28,19)
  }
 }else if(room==='hangar'){
  if(!calmScenery?.matches){
   reflection(g,a,64,155,25,aqua);
   reflection(g,a,419,153,43,s.online?aqua:'#ffab42');
   for(let j=0;j<22;j++){
    const u=(a*(.025+.003*(j%3))+j*.17)%1;
    g.fillStyle='#ffe2a681';g.fillRect(298+u*71,48+(j*19)%37+Math.sin(7*u+j)*6,1,.65)
   }
  }
  for(let i=0;i<3;i++){
   // Each painted tube slopes slightly upward to the right.
   const y=84.25+14.4*i,on=!!(activeCircuits()&1<<i);
   g.save();g.translate(421,y);g.rotate(-.045+i*.016);
   g.fillStyle=on?'#ac4f1d':'#1f1629';g.fillRect(-9,-2.75,18,5.5);
   g.fillStyle=on?'#f68c2b':'#372a3e';g.fillRect(-9,-1.85,18,3.7);
   g.fillStyle=on?'#fff4bf':'#8c7282';g.fillRect(-9,-.35,18,.7);
   for(let x=-4;x<5;x+=1.25)g.fillRect(x,-1,.7,2);
   g.restore();
   if(on)glow(421,y,10,'#ffa035',.47)
  }
  const f=a*1.65%5;
  for(let j=0;j<18;j++){
   const v=f-j*.024;
   if(v<0||v>1)continue;
   g.globalAlpha=1-v;
   g.fillStyle=j%2?gold:white;
   g.fillRect(282+Math.sin(17*j)*v*18,6+v*v*50,.7,1+v*3)
  }
  g.globalAlpha=1;
  if(s.grounded){
   g.save();g.translate(125,110);g.rotate(.66);gear(g,'cable',-7,-15,14,30);g.restore();
   sparks(g,119,108,t-p.repairAt)
  }else if(!singleTrip)sparks(g,119,108,t%2300);
  glow(63,102,13,aqua,.2+.1*Math.sin(a*3));
  if(s.online){
   lamp(420,128,true);
   for(const [x,y] of [[264,81],[277,84],[289,88],[301,90]])glow(x,y,9,aqua,.54+.2*Math.cos(a*2));
   glow(131,91,20,aqua,.62);glow(124,155,25,aqua,.17)
  }
  if(s.installed)lamp(268,106,true)
 }else if(room==='pod'){
  lamp(89,64,s.pump);
  if(!seen('e1')&&!seen('runnerPair')){
   for(const x of [308,344]){
    g.fillStyle='#291e2e';g.fillRect(x,57,6,40);
    g.fillStyle='#e3b777';g.fillRect(x+1,57,3,40);
    for(let i=61;i<97;i+=7){g.fillStyle='#251829';g.fillRect(x+1,i,3,2)}
   }
   if(seen('seatProp'))gear(g,'arm',316,65,21,30)
  }
  if(!calmScenery?.matches){
   reflection(g,a,413,159,40,'#68eaff');
   if(!s.pump)for(let i=0;i<8;i++){
    const u=(a*.76+i/8)%1;
    glow(99+u*14,145-u*12+Math.sin(9*u)*1.5,2+u*7,'#c7ebff',.26*(1-u))
   }
  }
  if(s.caseOpen)prop(g,'box',303,94,38,33);
  if(s.tuned)glow(216,99,9,aqua,.38+.2*Math.cos(a*4));
  glow(205,102,7,aqua,echo(a,.3));
  if(s.pump){
   gear(g,'pump',65.5,96.5,45,55);
   sparks(g,91,107,t-p.repairAt)
  }
  g.save();g.beginPath();g.rect(195,89,34,19);g.clip();g.translate(213,105);g.rotate(a*1.6);g.fillStyle='#54fffbc9';g.fillRect(0,0,20,.75);g.restore();
  glow(213,102,31,aqua,.1+.08*Math.sin(2*a))
 }else{
  sky(g,a,room==='land',glow);
  for(let i=0;i<42;i++){
   let x=(i*173.7)%477,y=(i*31.7)%45;
   if(room==='land'?x>160&&x<310:x>123&&x<305){
    g.globalAlpha=Math.max(0,Math.sin(i*12+a*2));g.fillStyle=light;
    g.fillRect(x-1,y,3,.5);g.fillRect(x,y-1,.5,3)
   }
  }
  for(let i=0;i<52;i++){
   g.globalAlpha=.24+.21*Math.sin(a+i);g.fillStyle=i%4?gold:white;
   g.fillRect((i*93+a*(4+i%11))%480,121+i*73%62+Math.sin(a+i)*3,i%4===0?2:1,.7)
  }g.globalAlpha=1;
  if(room==='land'){
   silk(g,a);
   const loose=!s.mast&&!s.bag.includes('cord')&&!s.bag.includes('boom');
   for(const [width,col] of [[2.3,ink],[1,gold]]){
    g.beginPath();g.moveTo(393,118);g.lineTo(382,139);
    if(loose){g.bezierCurveTo(368,164,335,146,354,155);g.quadraticCurveTo(375,161,386,154)}
    g.lineWidth=width;g.strokeStyle=col;g.stroke()
   }
   if(s.pump||s.bag?.includes('hose')){
    // The removed hose leaves a pair of empty sockets on the hull.
    gear(g,'ports',27,119,15,12)
   }
   glow(65,36,6,'#ff4532',.5+.45*Math.sin(a*4));
   glow(84,118,16,'#ff8500',.38+.2*Math.sin(a*5));
   for(const [x,y] of [[154,131],[451,132],[460,127],[346,133],[23,138]]){
    const near=Math.max(0,1-Math.abs(x-p.x)/69);
    glow(x,y,7+near*10,aqua,.27+.13*Math.sin(2*a+x)+near*(.25+.3*p.stride*Math.cos(p.phase*2)))
   };
  }else{
   glow(317,107,21,'#ffaf53',.51+.16*Math.sin(15*a));
   if(s.mast){
    repairedMast(g);glow(446,5,8,aqua,.8)
   }
   lamp(454,68,s.mast);
   shadowUnder(g,452,147,20);
   if(s.done){
    for(let i=0;i<5;i++)line(g,456+i*.35,135,479+i*.35,146,1,i===2?gold:i===1?orange:ink);
   }
   gear(g,'winch',434,121,35,27);
   if(s.done)glow(466,136,4,aqua,.75)
   if(s.mast)sparks(g,424,113,t-p.repairAt);
   if(s.done&&!singleTrip)for(let k=0;k<3;k++){
    const f=(a*.41+k/3)%1;
    g.strokeStyle='#9fffee';g.lineWidth=.72;g.globalAlpha=1-f;
    g.beginPath();g.arc(444,21,8+f*38,2.52,3.66);g.stroke()
   }
   g.globalAlpha=1;
   for(let i=0;i<20;i++){g.fillStyle=gold;g.globalAlpha=(1-(a*.4+i*.13)%1);g.fillRect(310+i%9+Math.sin(i+a)*3,90-((a*.4+i*.13)%1)*22,.8,1)}
  }
 }
 if(['hangar','canyon'].includes(room))drawDeck(g,s,p,t,glow,lamp);
 if(singleTrip)tripArt.markers(g,room,t);
 if(room==='pit'){g.restore();return}
 if(room==='land'||room==='ridge')foreground(g,room,p,a,false,glow);
 let actor=p,height=sceneHeight(room,p);
 if(p.ride){
  const u=Math.min(1,Math.max(0,(t-p.ride.start)/1900));
  const travel=.5-.5*Math.cos(Math.PI*u);
  actor={...p,x:32+Math.sin(u*Math.PI*2),y:p.y*(p.ride.up?1-travel:travel)};
  line(g,26,0,actor.x-6,actor.y-32,2,red);
  line(g,26,0,actor.x-6,actor.y-32,1,gold)
 }
 g.restore();if(!p.transport)astronaut(g,actor,t,room==='pod',s.cuff,height);
 g.save();g.scale(2,2);
 if(room==='land'||room==='ridge'){
  foreground(g,room,p,a,true,glow);
  if(room==='land')prop(g,'stone',-24,165,84,38);
  else prop(g,'stone',389,163,98,43)
 }
 if(p.scanAt!=null&&t-p.scanAt<1280){
  const progress=(t-p.scanAt)/1280;
  g.globalAlpha=1-progress;g.strokeStyle=aqua;g.lineWidth=1;
  g.beginPath();g.ellipse(p.x,p.y-4,progress*160,progress*24,0,0,Math.PI*2);g.stroke()
 }
 g.restore()
}
