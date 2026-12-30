'use strict';
// All drawing coordinates use the same 480 × 200 stage as the ground chapters.
function createFlightView(known){
const flightImages={};
for(const name of ['bay','helm','carrier','sky','shuttle']){
 const img=new Image();img.src='/letzter-orbit/kapitel-4/'+name+'.webp';flightImages[name]=img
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
// The three panes follow the inner seals of art/pit.webp. Everything outside
// them (stick, radar, trim and controls) stays in the pilot's reference frame.
const panes=[
 [[23,71],[32,50],[51,23],[79,34],[87,41],[114,101],[110,105],[78,107],[37,98]],
 [[104,43],[115,30],[139,20],[168,16],[204,13],[219,13],[222,19],[269,19],[276,12],[319,15],[352,20],[369,26],[376,38],[376,45],[349,101],[343,104],[307,105],[305,107],[278,107],[273,104],[205,104],[201,107],[176,107],[170,105],[135,104],[131,101]],
 [[368,101],[395,43],[401,36],[430,24],[444,41],[458,70],[448,98],[403,107],[372,105]]
];
function glazing(g){
 g.beginPath();
 for(const path of panes){
  g.moveTo(...path[0]);
  for(let i=1;i<path.length;i++)g.lineTo(...path[i]);
  g.closePath()
 }
 g.clip()
}
function phaseLabel(u){
 return u<.12?'Triebwerke zünden':u<.30?'Die MÖWE hebt ab':u<.54?'Über den Wolken von Kharon IV':u<.77?'Die Atmosphäre wird dünner':u<.9?'Umlaufbahn erreicht':'ALBATROS in Sicht'
}
function textAt(g,x,y,size,color,text,align='left'){
 g.font=size+'px Orbit,monospace';g.fillStyle=color;g.textAlign=align;g.fillText(text,x,y)
}
function consolePanel(g,t,u){
 const r=painter(g);
 g.save();
 const active=u!==undefined;
 // Scanner sweep and radio levels stay on the physical instruments.
 const angle=(active?5:1.75)*t;
 g.strokeStyle='#8cffeea0';g.lineWidth=.85;g.beginPath();g.moveTo(76,142);
 g.lineTo(76+13*Math.cos(angle),142+10*Math.sin(angle));g.stroke();
 for(let i=0;i<6;i++){
  const h=2+Math.floor((active?10:4)*(.5+.5*Math.sin(t*9+2*i)));
  r(365+3.1*i,157-h,2,h,'#7bf8e1')
 }
 const cleared=known('seat')&&known('course');
 const c=active||cleared?aqua:gold;
 r(145,124,186,1,'#214465');r(145,180,186,1,'#214465');
 textAt(g,146,134,8,aqua,'MÖWE  /  '+(active?'FLUGDATEN':'STARTKONTROLLE'));
 textAt(g,330,134,8,white,'03 / 03','right');
 r(145,137,186,1,'#244061');
 if(!active){
  for(const [x,label,key] of [[146,'Radar','course'],[248,'Bordfunk','seat']]){
   const ok=known(key);
   r(x,143,5,5,ok?aqua:gold);
   textAt(g,x+9,149,9,white,label);
   if(ok)textAt(g,x+62,149,8,aqua,'OK')
  }
  r(145,154,186,23,cleared?aqua:'#716083');
  r(146,155,184,21,cleared?'#12594f':'#241f3b');
  if(cleared)haze(g,237,165,44,aqua,.12+.07*Math.sin(5*t));
  textAt(g,238,170,12,cleared?'#e1fff2':'#bcb2cd','FLUG STARTEN','center');
  for(const x of [151,319]){
   r(x,163,6,5,c);if(!cleared){r(x+1,160,4,4,c);r(x+2,161,2,2,ink)}
  }
  if(prefs.hints&&!cleared)haze(g,known('seat')?76:406,139,22,aqua,.27+.16*Math.cos(4*t))
 }else{
  const climb=sat((u-.12)/.77),alt=182*climb*climb*(2-climb);
  const speed=7.6*ease((u-.12)/.76);
  textAt(g,146,149,8,silver,'HÖHE');textAt(g,330,149,8,silver,'GESCHWINDIGKEIT','right');
  textAt(g,146,163,12,white,alt<1?Math.floor(alt*1000)+' m':Math.floor(alt)+' km');
  textAt(g,330,163,12,white,speed<1?Math.round(speed*1000)+' m/s':speed.toFixed(1).replace('.',',')+' km/s','right');
  const thrust=Math.min(1,.03+u*7,sat((.9-u)*4));
  for(let i=0;i<37;i++)r(146+i*5,170,4,6,i<37*thrust?(i>30?gold:aqua):'#253856');
  if(u>.9)textAt(g,237,175,8,aqua,'ORBIT','center')
 }
 g.restore()
}
function cockpit4(g,t){
 const bg=backgrounds.pit;
 if(bg.width)g.drawImage(bg,0,0,480,200);
 consolePanel(g,t)
}
// A cached soft particle used for many independent volumes in camera space.
let vapor;
function throughClouds(g,u){
 if(u<.24||u>.60)return;
 if(!vapor){
  vapor=sheet(128,128);const b=vapor.getContext('2d');
  for(let i=0;i<18;i++)haze(b,44+40*rand(27*i),45+38*rand(7*i),24+17*rand(i+9),i%3?'#ffe9d4':'#e0c3ff',.23)
 }
 g.save();
 const opacity=ease((u-.24)/.11)*(1-ease((u-.41)/.19));
 for(let i=0;i<65;i++){
  const z=1.5+rand(i+51)*3.2-(u-.19)*9.8;
  if(z<.13||z>2)continue;
  const x=238+(rand(i+211)-.5)*532/z,y=52+(rand(i+381)-.42)*141/z;
  const w=Math.min(300,(52+rand(77+i)*75)/z);
  if(x+w<0||x-w>480||y+w<0||y-w>110)continue;
  g.globalAlpha=opacity*sat((2-z)*1.8)*sat((z-.13)*4)*.40;
  g.drawImage(vapor,x-w,y-w*.62,w*2,w*1.24)
 }
 g.restore()
}
function limb(g,u){
 // The apparent radius shrinks with altitude and the horizon curves into view.
 const a=ease((u-.5)/.43),r=1850-1300*a,y=117-39*a;
 g.save();g.translate(248,y);g.rotate(-.07*a);
 g.beginPath();g.arc(0,r,r,0,2*pi);
 const atm=g.createLinearGradient(0,-16,0,65);
 atm.addColorStop(0,'#ffb1b8');atm.addColorStop(.21,'#ffe2e2');atm.addColorStop(.29,'#c38ce8');
 atm.addColorStop(.52,'#543f8c');atm.addColorStop(1,'#111936');
 g.fillStyle=atm;g.fill();
 g.strokeStyle='#ffaff8';g.lineWidth=1.4;g.shadowColor='#bc62ff';g.shadowBlur=19;g.stroke();
 g.shadowBlur=0;g.clip();
 for(let i=0;i<260;i++){
  const x=560*frac(rand(i)+u*.06)-280,b=rand(i+281);
  const y=r-Math.sqrt(r*r-x*x)+2+30*b;
  g.save();g.translate(x,y);g.rotate(Math.asin(x/r));g.scale(1,.04+.15*b);
  haze(g,0,0,8+32*rand(i+537),i%4?'#f6d5f7':'#333461',.23);g.restore()
 }
 g.restore()
}
function ascent(g,t,u,showCarrier=true){
 const bg=backgrounds.pit,sky=flightImages.sky;
 const power=ease(u/.09)*(1-ease((u-.37)/.4));
 const kick=Math.exp(-Math.abs(u-.119)*56);
 const shake=(power+kick*1.6)*(.62+.38*Math.cos(25*u)**2);
 const dx=shake*(.58*Math.sin(75*t)+.47*Math.sin(143*t));
 const dy=shake*(1.15*Math.sin(103*t)+.44*Math.sin(57*t));
 g.save();
 // Extra bleed on all edges keeps the canvas covered during vibration.
 g.translate(240+dx,100+dy);g.rotate(dx*.002);
 const zoom=1+.036*power+.10*ease((u-.19)/.55);
 g.scale(zoom,zoom);g.translate(-240,-100);
 if(bg.width)g.drawImage(bg,0,0,480,200);
 if(u>.105){
  g.save();glazing(g);
  const lift=ease((u-.105)/.19),pitch=ease((u-.21)/.25);
  const night=ease((u-.415)/.28);
  const roll=.036*Math.sin(lift*pi)-.08*Math.sin(pitch*pi);
  g.translate(240,57);g.rotate(roll);g.translate(-240,-57);
  space(g,t,0);
  if(sky.naturalWidth&&night<1){
   g.save();g.globalAlpha=1-night;
   g.drawImage(sky,-22,-73+66*pitch,528,220);g.restore()
  }
  if(lift<1&&bg.width){
   // The distant mesa drops below the sill later than the near roof.
   const rise=ease((u-.129)/.14);
   g.save();
   g.globalAlpha=1-ease((u-.112)/.062);
   g.drawImage(bg,0,0,480,200);
   g.restore();
   g.save();
   g.translate(0,rise*83);g.globalAlpha=ease((u-.11)/.055)*(1-rise);
   g.beginPath();
   for(const [x,y] of [[129,83],[154,79],[158,84],[164,66],[170,65],[174,76],[183,75],[191,81],[198,76],[202,70],[207,70],[208,61],[214,60],[217,68],[220,66],[222,74],[232,78],[240,72],[243,77],[257,81],[259,86],[301,86],[304,75],[310,76],[311,84],[331,74],[343,72],[348,56],[351,52],[356,55],[359,69],[344,103],[136,103]])g.lineTo(x,y);
   g.closePath();g.clip();g.drawImage(bg,0,0,480,200);
   g.restore();
   // Track near beams separately from the valley. Project points towards
   // the outside of the windshield as their distance from the pilot falls.
   g.save();
   const depth=1-.78*ease(lift*1.6);
   g.globalAlpha=1-ease((u-.137)/.042);
   g.translate(240,76);g.scale(1/depth,1/depth);g.translate(-240,-76);
   g.beginPath();
   for(const path of [
    [[22,72],[33,47],[51,23],[79,34],[87,41],[98,67],[92,73],[91,89],[85,99],[84,107],[37,98]],
    [[108,42],[117,31],[139,21],[168,18],[204,14],[217,14],[217,21],[206,26],[184,33],[183,44],[166,41],[156,54],[141,58],[127,74],[121,75]]
   ]){
    g.moveTo(...path[0]);for(const pt of path.slice(1))g.lineTo(...pt);g.closePath()
   }
   g.clip();g.drawImage(bg,0,0,480,200);g.restore()
  }
  if(u<.36){
   haze(g,248,81,200,'#ffc075',.61*Math.sin(pi*lift));
   for(let i=0;i<62;i++){
    const z=1.12+rand(i)*.97-ease((u-.105)/.215)*2.15;
    if(z<.08)continue;
    const x=(rand(212+i)-.5)*365,y=(rand(8+i)-.46)*122;
    g.strokeStyle='rgba(255,230,191,'+(.78*ease((u-.105)/.07))+')';g.lineWidth=.8;
    g.beginPath();g.moveTo(240+x/z,61+y/z);g.lineTo(240+x/(z+.05),61+y/(z+.05));g.stroke()
   }
  }
  throughClouds(g,u);
  if(u>.49){
   limb(g,u);
   const v=ease((u-.735)/.265);
   if(showCarrier&&v>0){
    const w=4+137*v*v;
    drawCarrier(g,278-38*v-w/2,36+14*v-w/6,w,t);
    haze(g,278-38*v,36+14*v,9,'#ffe4b2',.7*(1-v))
   }
  }
  g.restore()
 }
 // Reflected engine light on the two struts and changing instrument lamps.
 for(const x of [104,376]){
  haze(g,x,103,31,'#ff7b32',power*(.35+.09*Math.sin(t*56)));
  haze(g,x,103,24,'#45baff',.21*ease((u-.5)/.32))
 }
 consolePanel(g,t,u);
 g.restore()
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
function paintFlight(time,f,actor,film){
 const g=ctx,t=time/1000;
 g.save();g.scale(2,2);
 const k=film?.kind,u=film?sat((time-film.start)/film.len):0;
 if(film){
  const text={launch:phaseLabel(u),dock:'Die MÖWE gleitet in Schleuse B.',transfer:'Auf dem Weg zur Krankenstation',home:u<.5?'Die ALBATROS verlässt den Orbit.':'Einige Wochen später …'}[k];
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
return {paintFlight,transferX,ascent,space,drawCarrier}
}
