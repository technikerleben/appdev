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
// Helmet to soles spans 62 sprite pixels. The canvas uses two pixels per
// scene unit. The open doorway inside the pod is about 128 units tall.
function suitHeight(y,inside){
 return inside ? 118+(y-172)*.72 : 55+(y-172)*.46
}
// Articulated sprite. All joints use the same local pixel grid.
const sprite=document.createElement('canvas');sprite.width=52;sprite.height=68;
function astronaut(ctx,person,t,inside){
 const c=sprite.getContext('2d'),r=painter(c),l=(...a)=>line(c,...a);
 c.clearRect(0,0,52,68);
 const walking=!!person.dest,phase=person.phase,swing=walking?Math.sin(phase):0;
 const work=Math.max(0,1-Math.abs(t-person.act-230)/230);
 const bob=walking?Math.round(Math.cos(phase*2)):Math.round(Math.sin(t*.003)*.7);
 function leg(f){
  const x=f>0?25:17,foot=x+Math.round(swing*f*9),up=walking?Math.max(0,Math.round(f*5*Math.cos(phase))):0,knee=x+Math.round(swing*f*5)+up,y=50-up;
  const col=f>0?white:silver,shade=f>0?silver:gray;
  l(x,38,knee,y-2,10,ink);l(knee,y-2,foot,55-up,10,ink);
  l(x+1,39,knee+1,y-3,8,shade);l(x+4,39,knee+4,y-4,5,col);
  r(knee+1,y-1,8,4,deep);r(knee+4,y-1,6,3,red);r(knee+5,y-1,5,2,orange);
  l(knee+1,y+3,foot+1,55-up,8,shade);l(knee+4,y+3,foot+4,55-up,5,col);
  r(foot,59-up,11,6,ink);r(foot+8,61-up,6,4,ink);r(foot+1,60-up,9,3,gray);r(foot+3,60-up,7,2,col);r(foot+8,62-up,5,1,orange)
 }
 leg(-1);leg(1);
 c.save();c.translate(Math.round(work*2),bob+Math.round(work*2));
 // Back unit, tanks and telemetry
 r(9,11,2,16,ink);r(9,11,1,14,silver);r(9,10,2,2,orange);
 r(8,21,13,21,ink);r(7,24,12,15,deep);r(9,22,9,16,gray);r(10,22,7,16,silver);r(9,22,9,3,white);r(9,26,8,4,red);r(11,26,6,3,orange);r(9,32,5,5,deep);r(10,33,3,1,aqua);
 // Suit with orange webbing, control unit, belt
 r(15,21,21,22,ink);r(17,22,18,17,silver);r(21,23,14,14,white);r(25,24,10,5,orange);r(26,25,9,2,gold);
 r(28,28,9,8,deep);r(29,29,7,5,gray);r(30,30,5,2,aqua);r(30,33,2,1,red);
 r(16,38,19,4,deep);r(29,38,5,3,silver);r(29,38,4,1,white);r(17,42,16,2,gray);
 // Helmet shell and amber mirrored visor
 r(16,5,18,17,ink);r(14,8,23,12,ink);r(19,3,13,20,ink);r(17,5,16,15,silver);r(15,9,21,9,gray);r(18,6,17,10,white);r(20,4,11,3,light);r(16,9,4,6,white);
 r(22,8,14,12,ink);r(25,7,9,14,ink);r(35,10,3,8,ink);
 r(24,9,11,9,red);r(27,8,7,11,orange);r(25,10,11,7,gold);r(27,9,7,4,'#ffe693');r(25,10,3,3,light);r(28,9,2,1,light);
 r(25,14,11,3,'#9b462e');r(30,13,3,2,'#9b462e');r(27,16,8,2,'#55263a');r(34,15,2,1,gold);
 r(16,12,7,7,deep);r(17,13,5,5,silver);r(18,14,3,3,orange);r(21,20,5,2,white);r(32,20,3,2,silver);r(19,22,13,2,deep);
 // Shoulder, elbow, glove
 const elbow=17-Math.round(swing*5)+Math.round(work*6),hand=19-Math.round(swing*9)+Math.round(work*15),hy=39-Math.round(work*11+Math.abs(swing)*3);
 l(17,25,elbow,32,10,ink);l(elbow,32,hand,hy,9,ink);
 l(18,26,elbow+1,32,8,silver);l(20,25,elbow+3,31,5,white);
 r(18,25,7,4,orange);r(19,25,6,1,gold);r(18,30,4,3,blue);r(18,30,4,1,aqua);
 l(elbow+1,34,hand+1,hy,7,silver);l(elbow+3,34,hand+3,hy,4,white);
 r(hand,hy+1,8,6,deep);r(hand+1,hy,7,2,orange);r(hand+2,hy+3,5,2,gray);c.restore();
 const scale=suitHeight(person.y,inside)*2/62;
 ctx.save();ctx.translate(person.x*2,person.y*2);ctx.scale(scale*person.face,scale);
 ctx.fillStyle='#1a0e2e75';ctx.beginPath();ctx.ellipse(-3,-.6,22,3.8,0,0,Math.PI*2);ctx.fill();
 ctx.imageSmoothingEnabled=false;ctx.drawImage(sprite,-25,-65);ctx.restore()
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
 g.restore();astronaut(g,p,t,room==='pod')
}
