'use strict';
const transportDuration=mode=>mode==='lift'?3400:mode?2100:3200;
function transportX(mode,f){
 if(mode==='lift')return 269;
 if(mode)return 231-306*f*f;
 return f<.53?216+335*(f/.53)**1.4:54+195*(f-.53)/.47
}
let knockStart=null,lastKnock=-1;
function hallDetails(g,s,t,glow,lamp){
 const r=painter(g),l=(...a)=>line(g,...a),lit=seen('s4');
 if(!lit){r(0,0,480,200,'#060728a3');glow(304,63,54,'#ec5318',.39)}
 if(s.cover){
  gear(g,'flap',212,110,44,28);
  if(!seen('s3')){
   g.save();g.translate(234,130);drawCopper(g,25);g.restore()
  }
 }else{
  r(228,122,6,4,gold);l(228,126,237,126,2,gold);l(236,126,230,132,2,gold)
 }
 // Shared diagonal and cartridge. The two outer glass fuses stay visible.
 r(296,70,17,22,deep);r(297,71,15,20,ink);
 for(let y=72;y<91;y+=3)r(298,y,13,1,'#302336');
 g.save();g.translate(304.5,81);g.rotate(-fuseAxis);
 for(const side of [-1,1]){
  g.fillStyle=s.linked||lit?'#ffc271':'#baa397';g.fillRect(side*7-2,-2,4,4);
  g.fillStyle=ink;g.fillRect(side*7-1,-1,2,2)
 }
 if(brokenFuse()||fittedFuse())drawCopper(g,18,brokenFuse(),brokenFuse()?0.6:0);
 g.restore();
 lamp(323,80,lit||(s.linked?'test':false));
 r(320,85,7,6,ink);
 if(lit){l(321,87,323,89,1,aqua);l(323,89,325,86,1,aqua)}
 else if(s.linked){r(323,85,1,3,gold);r(323,89,1,1,gold)}
 else{l(322,86,325,89,1,orange);l(322,89,325,86,1,orange)}
 if(!seen('s3'))glow(234,s.cover?130:127,12,gold,.45+.3*Math.cos(.004*t));
 if(lit){glow(61,50,21,aqua,.45);glow(423,69,18,gold,.42)}
}
function rampLocker(g,s){
 const r=painter(g),l=(...a)=>line(g,...a);
 shadowUnder(g,150,159,19);
 // Reuse the same door and recess in all three states.
 const closed=!s.spareOpen&&!seen('b2');
 g.save();
 if(closed){g.beginPath();g.rect(137,127,29,32);g.clip()}
 gear(g,'locker',124,128,42,31);g.restore();
 if(closed){
  g.save();g.beginPath();g.rect(137,133,26,24);g.clip();
  g.translate(163,129);g.scale(-1,1);
  gear(g,'locker',-1,0,73,31);g.restore();
  l(143,149,148,140,1,white);l(148,140,153,149,1,white);r(143,149,11,1,white);
  r(148,144,1,2,white);r(148,147,1,1,white)
 }else if(seen('b2')){
  r(139,134,22,21,'#281e27');r(141,136,18,18,'#120f20');
  for(const x of [142,156]){r(x,137,2,17,'#62515a');r(x,137,1,11,gray)}
  for(const y of [142,151]){r(141,y,18,2,deep);r(143,y,14,1,'#836357')}
 }
}
function drawDeck(g,s,p,t,glow,lamp){
 const r=painter(g),l=(...a)=>line(g,...a),a=t/1000;
 const room=s.room,move=p.transport,mode=move?.mode;
 const f=move?Math.min(1,(t-move.start)/transportDuration(mode)):0;
 function crew(x,y,role,walk=0,face=1,feet=y){
  g.save();g.scale(.5,.5);
  if(role!=='player')g.filter=role==='enna'?'hue-rotate(260deg)':'hue-rotate(168deg)';
  astronaut(g,{x,y,face,player:role==='player',stride:walk,phase:a*11,act:-2000,seated:role==='enna'},t+(role==='jona'?890:0),false,true,sceneHeight(room,{x,y:feet}));
  g.restore()
 }
 function bed(x,y,occupied=false){
  rescueCot(g,x,y,t,occupied,seen('a3')||s.fitFirst==='rail',seen('a3')||s.fitFirst==='splint')
 }
 if(room==='pit'){
  const ready=seen('e2');
  g.font='10px Orbit,monospace';g.fillStyle=aqua;
  g.fillText('MÖWE   /   '+(ready?'STARTFREIGABE':'SITZPLAN'),151,134);
  r(151,139,172,1,'#2e6077');
  g.fillStyle=white;g.fillText('01  Jona      02  Sanitäter',151,153);
  g.fillStyle=s.medSeat?aqua:gold;g.fillText(s.medSeat?'03  Rettungsliege':'03  Fracht',151,170);
  glow(307,129,12,aqua,.28+.21*Math.sin(a*4));r(305,127,4,4,aqua);
  glow(302,34,32,'#ffb44c',.16+.07*Math.sin(a*2));return
 }
 if(room==='lock'){
  glow(73,98,36,'#ffb167',.26+.04*Math.sin(a*2));
  if(!seen('a4')&&!move){crew(228,151,'enna');crew(295,149,'jona',0,-1)}
  if(s.bedOut&&!seen('a4')&&!move)bed(151,159);
  if(mode===true){
   const x=transportX(mode,f);
   bed(x,154,true);crew(x-52,158,'player',1,1);crew(x+54,160,'jona',1,-1)
  }
  lamp(388,91,seen('s2'))
 }else if(room==='hall'){
  hallDetails(g,s,t,glow,lamp)
 }else if(room==='med'){
  if(!move||f<.53){
   if(!seen('a2'))gear(g,'splint',66,87,21,27);
   else gear(g,'flap',67,88,21,26);
   if(!seen('b1'))gear(g,'reg',358,98,22,23);
   if(!calmScenery?.matches){
    // Sweep across the small monitor without covering the painted trace.
    const x=350+(a*10)%32;
    r(x,59,.8,23,'#acfff763');
    glow(x,71,6,aqua,.37);
    reflection(g,a,365,156,22,aqua)
   }
   glow(367,71,21,aqua,.23+.14*Math.cos(a*4))
  }
  if(!s.bedOut&&!move)bed(216,151);
  if(move&&f<.53){
   const x=transportX(mode,f);bed(x,156);crew(x-52,163,'player',1)
  }else if(move){
   const img=backgrounds.hall;
   if(img.width)g.drawImage(img,0,0,480,200);
   hallDetails(g,s,t,glow,lamp);
   const x=transportX(mode,f);bed(x,164);crew(x-52,170,'player',1)
  }
 }else if(room==='engine'){
  for(let n=1;n<=3;n++){
   if(seen('c1')||seen('c2')){
    const x=184+(n-1)*51,dir=tubeDirection(n),color=n===2?orange:dir<0?gold:aqua;
    for(let i=0;i<n;i++)r(x-2*n+4*i,105,2,5,color);
    if(!seen('c4')&&tubePulse(n,t))glow(188+(n-1)*49,64,15,color,.78);
    if(dir){
     const y=107+dir*(s.pumping?2-(a*5%4):0);
     l(x+6,y+dir,x+8,y-dir,1,color);l(x+8,y-dir,x+10,y+dir,1,color)
    }
   }
  }
  pumpLever(g,!!s.pumping,t);
  glow(429,78,40,gold,.16+.15*Math.sin(a*2));glow(340,92,15,gold,ready('c4')?.6:0)
 }else if(room==='canyon'){
  rampLocker(g,s)
 }else if(room==='hangar'){
  const powered=seen('s4'),aboard=seen('e1');
  gear(g,seen('s1')?'open':'closed',435,74,45,72);
  if(seen('s1'))glow(458,131,19,aqua,.25);
  else if(s.plotted){
   knockStart??=a;
   const knock=(a-knockStart)*2.7,beat=knock%9;
   if(knock<3&&lastKnock!==Math.floor(knock)){
    tone(135,.12,.08);lastKnock=Math.floor(knock)
   }
   if(beat>=3)glow(458,79,9,aqua,.7);
   else glow(458,111,18,gold,1-beat%1)
  }
  gear(g,s.folded?'folded':'hold',218,90,22,20);
  if(seen('a1'))gear(g,'flap',221,94,16,12);
  else if(!s.folded)gear(g,'rails',223,96,12,5);
  gear(g,'valve',308,101,17,16);
  if(s.connected||seen('b4')){
   gear(g,'pack',307,100,21,24);
   for(const y of [104,115]){r(307,y,21,2,ink);r(308,y,19,1,silver);r(317,y,3,2,gold)}
   glow(319,104,6,seen('b4')?aqua:gold,.57)
  }
  fuelLines(g,!seen('c4'));
  for(const [x,dir] of [[124,1],[136,-1]]){
   l(x-1,75+dir,x+1,75-dir,1,white);
   l(x+1,75-dir,x+3,75+dir,1,white)
  }
  const lifting=mode==='lift';
  const ramp=(start,end)=>Math.max(0,Math.min(1,(f-start)/(end-start)));
  const rise=lifting?ramp(0,.41)-ramp(.72,1):0,y=154-37*rise;
  const entry=lifting?ramp(.38,.72):0;
  // The pit stays visible throughout. Only the scissor mechanism moves.
  shadowUnder(g,269,165,61,4);
  if(lifting){
   const opening=Math.min(ramp(0,.25),1-ramp(.78,1));
   const width=Math.round(44*opening);
   g.save();g.beginPath();g.rect(269-width,69,width*2,51);g.clip();
   gear(g,'open',225,69,88,51);g.restore();
   for(const dir of [-1,1]){
    const x=269+dir*width;
    r(x,71,2,47,silver);r(x,76,2,6,gold);
    l(269+dir*40,160,269-dir*38,y,5,ink);
    l(269+dir*40,159,269-dir*38,y,3,gray);
    l(269+dir*40,159,269-dir*38,y,1,silver)
   }
  }
  gear(g,'lift',209,y-9,120,21);
  if(!powered||aboard)r(219,155,100,8,'#080e23aa');
  if(seen('a4')&&!aboard){
   if(entry<1){
    g.save();
    if(lifting){
     g.globalAlpha=1-Math.max(0,entry-.64)/.36;
     g.beginPath();g.rect(198,42+entry*31,142,130);g.clip();
     g.translate(269,y-entry*7);g.scale(1-.48*entry,1-.48*entry);g.translate(-269,-y)
    }
    bed(269,y,true);g.restore()
   }
   const follow=lifting?ramp(.42,.84):0;
   if(follow<1){
    g.save();g.translate(340-66*follow,151-46*follow);
    g.scale(1-.62*follow,1-.62*follow);g.globalAlpha=1-Math.max(0,follow-.75)*4;
    crew(0,0,'jona',lifting?1:0,-1,151);g.restore()
   }
  }
  if(lifting)crew(p.x,p.y,'player',0,-1);
  shadowUnder(g,362,157,13);
  gear(g,'panel',351,115,22,42);
  if(!powered){r(356,117,11,5,ink);return}
  ['a4','b4','c4'].forEach((id,i)=>{
   const x=358.6+i*3.35,on=seen(id);
   g.fillStyle=on?aqua:orange;g.beginPath();g.arc(x,119,1.42,0,Math.PI*2);g.fill();
   glow(x,119,4,on?aqua:orange,.72)
  })
 }
}
