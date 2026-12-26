'use strict';
// All drawing coordinates use the same 480 × 200 stage as the ground chapters.
const flightImages={};
for(const name of ['bay','helm','carrier','sky','shuttle']){
 const img=new Image();img.src=name+'.webp';flightImages[name]=img
}
const pi=Math.PI;
const frac=x=>x-Math.floor(x);
const rand=i=>frac(Math.sin(i*53.112+6.01)*38264);
const sat=x=>Math.max(0,Math.min(x,1));
const ease=x=>sat(x)**2*(3-2*sat(x));
function sheet(w,h){
 const cv=document.createElement('canvas');cv.width=w;cv.height=h;return cv
}
function planet(earth){
 // Orthographic sphere with a moving-daylight appearance, broken cloud bands and a thin limb.
 const cv=sheet(440,440),g=cv.getContext('2d');
 const noise=Float32Array.from({length:16384},(_,i)=>rand(i));
 function n(x,y){
  const u=Math.floor(x),v=Math.floor(y),a=ease(frac(x)),b=ease(frac(y)),k=8192+u+v*117;
  return (noise[k&16383]*(1-a)+noise[(k+1)&16383]*a)*(1-b)+(noise[(k+117)&16383]*(1-a)+noise[(k+118)&16383]*a)*b
 }
 function texture(x,y){return .49*n(x,y)+.26*n(x*2,y*2)+.15*n(x*5,y*5)+.1*n(x*13,y*13)}
 const data=g.createImageData(440,440);
 for(let y=0;y<440;y++)for(let x=0;x<440;x++){
  const u=(x-220)/219,v=(y-220)/219,h=1-u*u-v*v;
  if(h<0)continue;
  const z=Math.sqrt(h),lon=Math.atan2(u,z),lat=Math.asin(v);
  const a=lon*4+10,b=lat*4+10;
  const cloud=texture(a*2+Math.sin(7*b)*.39,b*4+n(a,b)*3);
  const ground=texture(a*1.6+n(a*4,b*4)*.7,b*1.45+n(a*5,b*5)*.8);
  const terrain=earth?(ground>.56?[58+ground*75,122,89]:[28,88,168]):[125+ground*96,58+ground*80,168+ground*60];
  const bright=.09+.95*sat(-.69*u-.58*v+.2*z),mist=sat((cloud-.51)*5);
  const haze=(1-z)**3,edge=earth?[104,211,255]:[255,138,209];
  const i=(y*440+x)*4;
  for(let k=0;k<3;k++)data.data[i+k]=((1-mist)*terrain[k]+mist*245)*bright+edge[k]*haze*(.45+bright);
  data.data[i+3]=255
 }
 g.putImageData(data,0,0);return cv
}
const spheres={};
function disk(g,x,y,r,earth){
 const halo=g.createRadialGradient(x,y,r*.92,x,y,r*1.08);
 halo.addColorStop(0,'#00000000');halo.addColorStop(.49,earth?'#6cddff99':'#f080ff96');halo.addColorStop(1,'#00000000');
 g.fillStyle=halo;g.fillRect(x-r*1.1,y-r*1.1,r*2.2,r*2.2);
 spheres[earth]??=planet(earth);g.drawImage(spheres[earth],x-r,y-r,2*r,2*r)
}
function haze(g,x,y,r,c,a=1){
 const grad=g.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,c);grad.addColorStop(1,c+'00');
 g.save();g.globalAlpha*=a;g.fillStyle=grad;g.fillRect(x-r,y-r,2*r,2*r);g.restore()
}
function space(g,t,scroll=0){
 const r=painter(g);r(0,0,480,200,'#05061a');
 haze(g,356,190,236,'#543a9a',.57);haze(g,169,-30,166,'#273362',.55);
 for(let i=0;i<395;i++){
  const d=rand(444+i),x=480*frac(rand(i)-scroll*(.12+d)*.002),y=rand(i+750)*200;
  const w=d>.965?1.25:.5;
  r(x,y,w,w,d>.8?light:d>.5?'#868bd1':'#4b508a');
  if(d>.98)haze(g,x,y,4,'#7dc8ff',.4+.22*Math.cos(i+t*2))
 }
}
function drawCarrier(g,x,y,w,t,burn=0){
 const ship=flightImages.carrier,h=w/3;
 if(!ship.naturalWidth)return;
 if(burn)for(const d of [.41,.69]){
  g.save();g.translate(x+6,y+h*d);g.scale(burn*5,1);
  haze(g,0,0,w*.052,'#69ccff',.8);haze(g,-3,0,w*.023,'#f8fffc',.9);g.restore()
 }
 g.drawImage(ship,x,y,w,h);
 for(const d of [.346,.50,.65]){
  const blink=.64+.29*Math.sin(t*3+d*35);
  haze(g,x+w*d,y+h*.54,w*.021,'#ffa839',blink)
 }
 haze(g,x+w*.566,y+3,w*.027,'#ff5533',Math.max(0,Math.sin(t*4)))
}
function ship4(g,x,y,k,pitch,t,thrust){
 // Engine burn and running lights track the shuttle on its flight path.
 g.save();g.translate(x,y);g.rotate(pitch);g.scale(k,k);
 function shape(col,...v){
  g.beginPath();for(let i=0;i<v.length;i+=2)g.lineTo(v[i],v[i+1]);
  g.closePath();g.fillStyle=col;g.fill()
 }
 const r=painter(g);
 if(thrust){
  const tail=thrust*(36+5*Math.sin(t*55));
  shape('#3f89f9cc',-39,-6,-43-tail,1,-39,8);
  shape('#c1ffff',-39,-4,-41-tail*.7,0,-39,6);
  haze(g,-45,1,18,'#92dfff',.74)
 }
 if(flightImages.shuttle.naturalWidth)g.drawImage(flightImages.shuttle,-45,-18,96,32);
 else shape(silver,-44,-6,9,-7,51,4,-42,7);
 haze(g,-39,11,3,'#ff432c',.66+.3*Math.sin(t*5));
 if(thrust)haze(g,-42,1,7,'#a2edff',.85)
 g.restore()
}
function ascent(g,t,u){
 if(u<.61){
  const v=u/.61;
  if(flightImages.sky.naturalWidth)g.drawImage(flightImages.sky,0,0,480,200);
  else space(g,t);
  for(let i=0;i<34;i++){
   const height=rand(i)*32;
   const x=520*frac(rand(i+97)-v*v*(1+rand(253+i)));
   const y=159+height+75*v*v;
   haze(g,x,y,10+height,'#ffc6d9',.23)
  }
  ship4(g,98+329*v*v,133-97*v*v,1.63-v*.92,-.06-.42*ease(v),t,1);
  if(v>.83){g.fillStyle='rgba(6,7,26,'+ease((v-.83)/.17)+')';g.fillRect(0,0,480,200)}
 }else{
  const v=(u-.61)/.39;space(g,t,v*45);disk(g,106,409,321,false);
  drawCarrier(g,322,27,126,t);ship4(g,28+255*v,184-115*ease(v),.85-.62*v,-.65+.54*v,t,.67)
 }
}
function cockpit4(g,t){
 const bg=backgrounds.pit;
 if(bg.width)g.drawImage(bg,0,0,480,200);
 const r=painter(g);
 g.font='10px Orbit,monospace';g.fillStyle=aqua;g.fillText('Crew 3/3 · Liege gesichert',151,133);
 r(151,138,171,1,'#355d74');
 for(const [i,id,title]of [[0,'seat','Enna'],[1,'course','Flugbahn']]){
  g.fillStyle=white;g.fillText(title,151,152+i*16);
  g.fillStyle=known(id)?aqua:gold;g.fillText(known(id)?'Bereit':i?'Prüfen':'Anfunken',251,152+i*16)
 }
 if(prefs.hints)haze(g,known('seat')?83:412,134,22,'#60fff6',.4+.22*Math.cos(4*t))
}
function corridor4(g,t){
 const r=painter(g);
 function rail(x,y,w,h){
  r(x-1,y-1,w+2,h+2,ink);r(x,y,w,h,gray);r(x,y,w,.7,white);
  r(x+4,y+h-1,w-5,1,deep);r(x,y,4,h,gold);r(x+w-4,y,3,h,deep);
  for(let i=8;i<w-3;i+=10){r(x+i,y,1,1,gray);r(x+i+1,y+h-1,1,1,silver)}
 }
 // The broad cargo rail remains on the rack.
 r(84,98,52,20,ink);r(85,99,50,18,'#252434');
 for(let x=86;x<134;x+=3)r(x,99,1,18,'#3b3340');
 for(const x of [88,128])r(x,100,2,16,gray);
 rail(86,110,47,5);r(106,110,6,5,ink);r(107,111,4,3,gold);
 if(!known('tools'))for(const y of [100,105])rail(86,y,47,2);
 for(const [x,y,w] of [[324,132,65],[321,136,71]]){
  r(x,y,w,2,ink);
  if(known('fitted'))rail(x,y,w,2)
 }
 if(known('fitted')){
  const locked=known('secured');
  r(384,locked?131:127,3,9,ink);r(385,locked?132:128,1,6,silver);
  haze(g,386,139,6,locked?aqua:orange,.91)
 }
 haze(g,245,112,23,'#27d3ff',.24+.12*Math.sin(t*3))
}
function transferX(u){
 return 27+329*ease(u/.66)+86*ease((u-.66)/.26)
}
function transferCrew(g,t,u){
 // Roll onto the platform, then turn into the corridor behind the jamb.
 const r=painter(g);
 const part=(start,end)=>ease(sat((u-start)/(end-start)));
 const approach=part(0,.66),turn=part(.66,.92),away=part(.85,1);
 const x=transferX(u),y=153-14*approach-16*turn;
 const zoom=1-.53*turn-.25*away;
 r(413,41,59,9,ink);g.font='6px Orbit,monospace';g.fillStyle=aqua;g.fillText('+ Station ›',418,48);
 g.save();g.beginPath();g.rect(6,20,463,161);g.clip();
 g.globalAlpha=1-away;
 g.translate(x,y);g.scale(zoom,zoom);
 rescueCot(g,0,0,t*1000,true);
 g.scale(.5,.5);g.filter='hue-rotate(168deg)';
 astronaut(g,{x:-49,y:4,face:1,phase:t*12,stride:1,act:-1000},t*1000,false,true,55);
 g.restore()
}
function paintFlight(time){
 const g=ctx,t=time/1000;
 g.save();g.scale(2,2);
 const k=film?.kind,u=film?sat((time-film.start)/film.len):0;
 if(film){
  const text={launch:u<.61?'Die MÖWE hebt ab.':'Über den Wolken von Kharon IV',dock:'Die MÖWE gleitet in Schleuse B.',transfer:'Auf dem Weg zur Krankenstation',home:u<.5?'Die ALBATROS verlässt den Orbit.':'Einige Wochen später …'}[k];
  if($('goal').textContent!==text)$('goal').textContent=text
 }
 if(k==='launch')ascent(g,t,u);
 else if(f.room==='orbit'){
  space(g,t);disk(g,272,755,603,false);
  drawCarrier(g,24,7,432,t);
  if(k==='dock'){
   const v=ease(u);
   const height=22*ease(u*3)*(1-ease((u-.83)/.17));
   g.fillStyle='#080919';g.fillRect(216,114-height,48,height);
   g.fillStyle='#8cfaef';g.fillRect(216,113-height,48,1);
   g.save();g.globalAlpha=1-ease((u-.73)/.15);
   ship4(g,68+172*v,173-71*v,.66-.48*v,-.41+.41*v,t,1-v);
   g.restore();
   haze(g,240,100,24,'#88ffee',v*.68)
  }else ship4(g,68,173+Math.sin(t)*2,.66,-.16,t,.14)
 }else if(k==='home'||f.room==='home'){
  const v=film?u:1;
  space(g,t,Math.min(v,.5)*100);
  if(v<.48){
   disk(g,55,327,269,false);drawCarrier(g,58+510*(v/.48)**2,38-v*72,322-v*230,t,1)
  }else{
   disk(g,363,131,112,true);drawCarrier(g,11+115*ease((v-.48)*2),88,170-(v-.48)*174,t,.25);
   if(v>.8){
    g.fillStyle=white;g.font='17px Orbit,monospace';g.fillText('KEPLER 03',24,42);
    g.font='10px Orbit,monospace';g.fillStyle=aqua;g.fillText('Kurs nach Hause',25,59)
   }
  }
  if(Math.abs(v-.48)<.1){g.fillStyle='rgba(3,5,19,'+(1-ease(Math.abs(v-.48)*10))+')';g.fillRect(0,0,480,200)}
 }else if(f.room==='pit')cockpit4(g,t);
 else{
  const bg=flightImages[f.room];if(bg?.naturalWidth)g.drawImage(bg,0,0,480,200);
  if(f.room==='bay'){
   corridor4(g,t);
   if(k==='transfer'){
    gear(g,'ramp',4,48,61,102);
    haze(g,35,143,18,'#8affff',.42);
    transferCrew(g,t,u)
   }
  }else{
   haze(g,89,99,13,'#4bff92',.17+.15*Math.sin(t*3));
   g.fillStyle=known('roster')?aqua:gold;g.font='6px Orbit,monospace';g.fillText(known('roster')?'ERDE':'SUCHE',354,106);
   for(let i=0;i<3;i++)haze(g,162+i*52,79+30*Math.sin(i),2,'#afbaff',.5+.45*Math.sin(t+i))
  }
  g.save();g.scale(.5,.5);astronaut(g,actor,time,false,true,59);
  g.restore()
 }
 g.restore()
}
