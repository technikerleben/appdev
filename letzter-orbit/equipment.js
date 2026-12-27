'use strict';
// Source pixels in the shared atlas. Scene coordinates use a 480 × 200 stage.
const equipment=(()=>{
 const sheet=new Image();
 const cells={
  tool:[2,2,106,112],
  scanner:[113,2,89,112],
  hose:[207,2,112,105],
  cord:[324,2,112,110],
  rod:[441,2,102,112],
  boom:[548,2,105,112],
  core:[658,2,112,91],
  cable:[775,2,107,112],
  link:[887,2,112,98],
  rail:[2,119,112,82],
  splint:[119,119,103,112],
  reg:[227,119,101,112],
  bottle:[333,119,81,112],
  pack:[419,119,100,112],
  valve:[524,119,111,112],
  arm:[640,119,107,112],
  panel:[752,119,54,112],
  hold:[811,119,112,111],
  folded:[2,236,112,111],
  ports:[119,236,112,74],
  socket:[236,236,104,112],
  winch:[345,236,112,82],
  locker:[462,236,100,112],
  memory:[567,236,112,79],
  rails:[684,236,112,62],
  cot:[2,353,275,152],
  lift:[282,353,295,99],
  flap:[582,353,148,79],
  closed:[735,353,207,228],
  open:[2,586,206,228],
  ramp:[213,586,209,240],
  pump:[427,586,90,110],
  pivot:[522,586,72,109],
  lever:[599,586,44,82]
 };
 const pending=new Map();
 let failed=false;
 function draw(g,id,x,y,w,h){
  if(!sheet.naturalWidth)return;
  g.drawImage(sheet,...cells[id],x,y,w,h)
 }
 function paintIcon(canvas,id){
  const g=canvas.getContext('2d'),[,,w,h]=cells[id],k=84/Math.max(w,h);
  g.imageSmoothingQuality='high';
  draw(g,id,48-w*k/2,48-h*k/2,w*k,h*k)
 }
 function iconCanvas(id){
  const el=document.createElement('canvas');el.width=el.height=96;
  if(sheet.naturalWidth)paintIcon(el,id);
  else{
   if(!failed)pending.set(el,id);
   // Labels keep the inventory usable until the sheet is decoded.
   const g=el.getContext('2d');g.fillStyle='#ffeed6';g.font='17px Orbit, monospace';g.textAlign='center';
   g.fillText(({tool:'Werkzeug',scanner:'Scanner',rails:'Schienen'})[id]||'…',48,53,92)
  }
  return el
 }
 sheet.onload=()=>{
  for(const [el,id] of pending){
   el.getContext('2d').clearRect(0,0,96,96);paintIcon(el,id)
  }
  pending.clear()
 };
 sheet.onerror=()=>{failed=true;pending.clear()};
 sheet.src='/letzter-orbit/art/ausruestung.webp';
 function onReady(fn){
  if(!sheet.naturalWidth&&!failed)sheet.addEventListener('load',fn,{once:true})
 }
 return {draw,iconCanvas,onReady}
})();
const gear=equipment.draw;
function itemArt(id){
 if(id!=='link')return equipment.iconCanvas(id);
 const el=document.createElement('img');el.src=copperImage.src;el.alt='';el.className='copperIcon';return el
}

function shadowUnder(g,x,y,w,h=2){
 g.save();g.fillStyle='#10091d88';g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fill();g.restore()
}

// Same wheelbase, patient pose, padded splint and grip in the wreck and on the ALBATROS.
function rescueCot(g,x,y,t,occupied,grip=true,brace=true){
 g.save();g.translate(x,y);
 shadowUnder(g,-1,0,40,2.1);
 if(!grip){
  g.save();g.beginPath();g.rect(-44,-44,81,46);g.clip()
 }
 gear(g,'cot',-43,-40,86,40);
 if(!grip)g.restore();
 // Match the two lamps and the hinged brakes in the close-up.
 for(const side of [-1,1]){
  const fitted=side<0?brace:grip;
  g.fillStyle=fitted?'#68ffde':'#ff7935';
  g.fillRect(side*31-2,-27,4,1.5);
  g.save();g.translate(side*28,-5);g.scale(side,1);
  if(grip&&brace)g.rotate(-1.03);
  g.fillStyle='#252136';g.fillRect(0,-1,10,2.5);
  g.fillStyle=grip&&brace?'#52c9bf':'#f27729';g.fillRect(7,-1,4,2);
  g.restore()
 }
 if(occupied){
  g.save();g.scale(.5,.5);g.filter='hue-rotate(260deg)';
  astronaut(g,{x:-14,y:-34,face:1,act:-1200,phase:0,stride:0,seated:true},t,false,true,55);
  g.restore()
 }
 if(brace){
  g.save();g.translate(occupied?5:18,-35);g.rotate(1.09);
  gear(g,'splint',-6,-13,12,26);
  g.restore()
 }
 g.restore()
}

// Move the original lever around the bolt, exposing the unobstructed bulkhead behind it.
let leverPose;
function pumpLever(g,pumping,t){
 const target=pumping?1:0;
 t=globalThis.performance?.now()??t;
 if(!leverPose||t<leverPose.t)leverPose={value:target,t};
 const step=Math.min(1,(t-leverPose.t)/305);
 leverPose.value+=Math.max(-step,Math.min(step,target-leverPose.value));
 leverPose.t=t;
 gear(g,'pivot',319,65,36,54.5);
 g.save();g.translate(332,110);
 g.rotate(-.97*leverPose.value);gear(g,'lever',-3,-38,22,41);g.restore()
}

function fuelLines(g,connected){
 gear(g,'ports',118,78,25,16);
 shadowUnder(g,158,150,15);
 gear(g,'ports',145,144,26,7);
 if(!connected)return;
 for(const i of [1,0]){
  const x=124+12*i,end=151+12*i;
  g.save();
  for(const [w,col,offset] of [[5.8,'#180f22',0],[4.4,i?'#913524':'#0c486e',0],[2.8,i?'#f57226':'#1f9fcd',-.35],[.75,i?'#ffc579':'#8de6ed',-1]]){
   g.beginPath();g.moveTo(x+offset,86);g.bezierCurveTo(x+offset,124,end+offset,118,end+offset,147);
   g.strokeStyle=col;g.lineWidth=w;g.stroke()
  }
  g.setLineDash([.65,2.3]);g.lineWidth=4;g.strokeStyle='#15183080';g.stroke();g.restore();
  const r=painter(g);
  for(const [u,v] of [[x,86],[end,143]]){
   r(u-3,v,6,5,ink);r(u-2,v,4,4,gray);r(u-1,v,1,4,white);r(u-3,v+2,6,1,silver)
  }
 }
}

function repairedMast(g){
 g.save();
 // A telescopic extension with two lengths of knotted parachute cord.
 for(const [x,y] of [[413,125],[469,112]]){
  g.beginPath();g.moveTo(446,35);g.quadraticCurveTo((446+x)/2,80,x,y);
  g.lineWidth=1.6;g.strokeStyle='#452139';g.stroke();
  g.lineWidth=.75;g.strokeStyle='#ffd38a';g.stroke();
  gear(g,'link',x-3,y-3,6,6)
 }
 g.translate(446,26);g.rotate(-.78);gear(g,'rod',-16,-17,33,35);g.restore();
 for(const y of [17,34,41]){
  const r=painter(g);
  r(441,y,10,3,ink);r(442,y,8,2,orange);r(443,y,6,1,gold);r(447,y,1,2,white)
 }
}
