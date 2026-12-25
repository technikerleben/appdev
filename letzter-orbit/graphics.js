'use strict';
const $=id=>document.getElementById(id);
const paths={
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
function itemArt(id){
 const el=document.createElement('canvas');el.width=el.height=32;
 const c=el.getContext('2d'),r=painter(c),l=(...a)=>line(c,...a);
 if(id==='tool'){
  l(6,23,21,8,5,gray);l(5,23,21,7,3,silver);l(4,22,12,14,6,red);l(4,21,12,13,5,orange);l(4,21,12,13,2,gold);
  for(let i=0;i<3;i++)l(6+i*2,21-i*2,8+i*2,23-i*2,1,red);
  r(17,7,10,7,gray);r(18,5,8,8,white);r(21,3,7,8,ink);l(17,7,21,3,2,white);l(22,12,27,7,2,silver);r(14,14,3,3,ink);r(14,14,2,2,aqua);
 }else if(id==='scanner'){
  r(9,3,2,9,silver);r(9,3,2,2,orange);r(8,10,17,18,gray);r(7,9,17,17,silver);r(7,9,17,2,white);r(9,11,13,10,ink);r(10,12,11,8,'#105878');
  l(11,17,14,17,1,aqua);l(14,17,16,13,1,aqua);l(16,13,17,16,1,aqua);r(18,16,3,1,aqua);r(10,23,6,2,deep);r(18,22,3,3,orange);r(17,7,5,2,orange);
 }else if(id==='hose'||id==='cord'){
  for(let j=0;j<2;j++)for(let k=0;k<100;k++){let a=k*.057;r(14+9*Math.sin(a),12+8*Math.cos(a)+j*4,3,3,id==='hose'?(a<3?red:orange):(j?gold:white))}
  r(14,19,4,7,silver);r(14,19,4,2,white);r(6,17,5,5,gray);r(6,17,4,3,white)
 }else if(id==='rod'){
  l(4,24,24,4,4,gray);l(4,24,24,4,2,white);r(3,24,6,4,orange);r(23,4,5,5,gold)
 }else if(id==='boom'){
  l(5,25,24,6,3,silver);l(5,25,24,6,1,white);l(12,2,29,19,2,gold);l(7,7,24,24,2,orange);r(13,14,5,5,gray);r(13,14,4,3,aqua)
 }
 return el
}
// Height and position are defined in the 480 × 200 walkable scene.
function suitHeight(y,inside){
 return inside ? 118+(y-172)*.72 : 55+(y-172)*.46
}
const suit=new Image();
// Shade the far limbs once, not on every draw call during a step.
let farSuit;
suit.onload=()=>{
 const sheet=document.createElement('canvas');
 sheet.width=suit.naturalWidth;sheet.height=suit.naturalHeight;
 const paint=sheet.getContext('2d');
 paint.drawImage(suit,0,0);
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
function astronaut(g,p,t,inside,repaired){
 if(!suit.naturalWidth)return;
 const scale=2*suitHeight(p.y,inside)/suitUnits;
 const stride=p.stride,cycle=p.phase,breath=Math.sin(t*.0028);
 const reach=Math.max(0,Math.sin(Math.PI*Math.min(1,Math.max(0,(t-p.act)/620))));
 const hipY=-887+stride*(47+41*Math.cos(2*cycle))+reach*25;
 const lean=.012+stride*.072+reach*.16;
 let sheet=farSuit||suit;
 const draw=(name,x,y,angle=0,sx=1,sy=sx)=>{
  const [u,v,w,h,ox,oy]=parts[name];
  g.save();g.translate(x,y);g.rotate(angle);g.scale(sx,sy);
  g.drawImage(sheet,u,v,w,h,u-ox,v-oy,w,h);
  g.restore()
 };
 function led(x,y,r,color){
  g.save();g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill();
  g.globalAlpha=.22;g.beginPath();g.arc(x,y,r*2,0,2*Math.PI);g.fill();g.restore()
 }
 // For half of a cycle the grounded boot travels backwards at walking speed.
 // During recovery, lift it through a smooth arc. Solve for a forward knee.
 function leg(side){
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
  const upper=.06+.48*wave+breath*.017-(side>0?reach*1.1:0);
  const lower=-.32+.41*wave-(side>0?reach*1.28:0);
  const x=side>0?-68:73,y=-426;
  const ex=x-39*Math.cos(upper)-225*Math.sin(upper);
  const ey=y-39*Math.sin(upper)+225*Math.cos(upper);
  g.save();g.translate(ex,ey);g.rotate(lower);
  draw('glove',0,0);
  if(side>0)led(2,118,10,repaired?'#72ffec':'#ffb04e');
  g.restore();
  draw('sleeve',x,y,upper)
 }
 g.save();g.translate(p.x*2,p.y*2);g.scale(scale*p.face,scale);
 g.fillStyle='#160f2b74';g.beginPath();g.ellipse(-28,-7,417,53,0,0,Math.PI*2);g.fill();
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='medium';
 leg(-1);
 g.save();g.translate(0,hipY);g.rotate(lean);arm(-1);g.restore();
 sheet=suit;
 leg(1);
 g.translate(0,hipY+breath*5);g.rotate(lean);draw('torso',0,0);
 led(-221,-861,8+2*Math.sin(t*.005),aqua);
 arm(1);
 g.restore()
}
const ctx=$('canvas').getContext('2d'),backgrounds={};
for(const name of ['land','pod','ridge']){
 const img=new Image();img.src='/letzter-orbit/art/'+name+'.webp';backgrounds[name]=img;
}
function render(s,p,t){
 const g=ctx,room=s.room,img=backgrounds[room],a=t/1000;
 if(!img.naturalWidth)return;
 g.drawImage(img,0,0,960,400);
 g.save();g.scale(2,2);
 function glow(x,y,r,color,k){
  g.globalAlpha=k;let grad=g.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,color);grad.addColorStop(1,color+'00');g.fillStyle=grad;g.fillRect(x-r,y-r,2*r,2*r);g.globalAlpha=1
 }
 function lamp(x,y,on){
  let col=on?aqua:'#ff3315';g.fillStyle=col;g.fillRect(x-3,y-3,6,6);
  glow(x,y,12,col,.56+.42*Math.cos(4*a));g.fillStyle=light;g.fillRect(x-1,y-1,2,2)
 }
 if(room==='pod'){
  lamp(89,64,s.pump);
  if(s.pump){
   for(const [w,col] of [[6,ink],[4,blue],[1,aqua]]){
    g.beginPath();g.moveTo(93,134);g.bezierCurveTo(111,157,127,116,94,105);g.lineWidth=w;g.strokeStyle=col;g.stroke()
   }
  }
  g.save();g.beginPath();g.rect(195,89,34,19);g.clip();g.translate(213,105);g.rotate(a*1.6);g.fillStyle='#54fffbc9';g.fillRect(0,0,20,.75);g.restore();
  glow(213,102,31,aqua,.1+.08*Math.sin(2*a))
 }else{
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
   glow(65,36,6,'#ff4532',.5+.45*Math.sin(a*4));
   glow(84,118,16,'#ff8500',.38+.2*Math.sin(a*5));
   for(const [x,y] of [[154,131],[451,132],[460,127],[346,133],[23,138]])glow(x,y,9,aqua,.46+.36*Math.sin(2*a+x));
  }else{
   glow(317,107,21,'#ffaf53',.51+.16*Math.sin(15*a));
   if(s.mast){
    line(g,445,43,421,131,1,white);line(g,445,43,457,123,1,white);
    line(g,445,49,445,6,3,deep);line(g,446,49,446,6,1,white);
    line(g,428,12,463,12,2,silver);glow(446,6,8,aqua,.8)
   }
   lamp(454,68,s.mast);
   for(let i=0;i<20;i++){g.fillStyle=gold;g.globalAlpha=(1-(a*.4+i*.13)%1);g.fillRect(310+i%9+Math.sin(i+a)*3,90-((a*.4+i*.13)%1)*22,.8,1)}
  }
 }
 g.restore();astronaut(g,p,t,room==='pod',s.cuff)
}
