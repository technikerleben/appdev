'use strict';
const transportDuration=mode=>mode==='lift'?1650:mode?2100:3200;
let knockStart=null,lastKnock=-1;
function drawDeck(g,s,p,t,glow,lamp){
 const r=painter(g),l=(...a)=>line(g,...a),a=t/1000;
 const room=s.room,move=p.transport,mode=move?.mode;
 const f=move?Math.min(1,(t-move.start)/transportDuration(mode)):0;
 function crew(x,y,role,walk=0,face=1){
  g.save();g.scale(.5,.5);
  if(role!=='player')g.filter=role==='enna'?'hue-rotate(260deg)':'hue-rotate(168deg)';
  astronaut(g,{x,y,face,stride:walk,phase:a*11,act:-2000,seated:role==='enna'},t+(role==='jona'?890:0),false,true,role==='player'?55:52);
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
   const x=231-306*f*f;
   bed(x,154,true);crew(x-52,158,'jona',1,-1);crew(x+54,160,'player',1,-1)
  }
  lamp(388,91,seen('s2'))
 }else if(room==='hall'){
  if(!seen('s4')){r(0,0,480,200,'#060728a3');glow(304,63,54,'#ec5318',.39)}
  if(s.cover){
   gear(g,'flap',212,110,44,28);
   if(!seen('s3'))gear(g,'link',224,119,19,16)
  }else{
   r(228,122,6,4,gold);l(228,126,237,126,2,gold);l(236,126,230,132,2,gold)
  }
  if(s.linked)gear(g,'link',294,70,16,14);
  lamp(321,71,seen('s4'));glow(233,127,12,gold,seen('s3')?0:.45+.3*Math.cos(4*a));
  if(seen('s4')){glow(61,50,21,aqua,.45);glow(423,69,18,gold,.42)}
 }else if(room==='med'){
  if(!s.bedOut&&!move)bed(216,151);
  if(move&&f<.53){
   const x=216+335*(f/.53)**1.4;bed(x,156);crew(x-52,163,'player',1)
  }else if(move){
   const img=backgrounds.hall;
   if(img.width)g.drawImage(img,0,0,480,200);
   const x=54+195*(f-.53)/.47;bed(x,164);crew(x-52,170,'player',1)
  }else{
   if(!seen('a2'))gear(g,'splint',66,87,21,27);
   else gear(g,'flap',67,88,21,26);
   if(!seen('b1'))gear(g,'reg',358,98,22,23);
   glow(367,71,21,aqua,.23+.14*Math.cos(a*4))
  }
 }else if(room==='engine'){
  for(let n=1;n<=3;n++){
   const x=137+n*49;
   if(seen('c1')||seen('c2')){
    for(let i=0;i<n;i++)r(x-2*n+4*i,106,2,6,n===2?orange:aqua);
    if(Math.floor(a*3)%10<n*2&&Math.floor(a*3)%2===0)glow(x,66,21,n===2?orange:aqua,.8)
   }
  }
  pumpLever(g,!!s.pumping,t);
  glow(429,78,40,gold,.16+.15*Math.sin(a*2));glow(340,92,15,gold,ready('c4')?.6:0)
 }else if(room==='canyon'&&seen('s4')){
  shadowUnder(g,151,158,17);
  if(seen('b2'))gear(g,'flap',137,141,31,17);
  else gear(g,'locker',134,128,31,31);
  glow(155,132,10,gold,seen('b2')?0:.32+.2*Math.sin(a*3))
 }else if(room==='hangar'){
  gear(g,seen('s1')?'open':'closed',441,74,45,72);
  if(seen('s1'))glow(463,131,19,aqua,.25);
  else{
   knockStart??=a;
   const knock=(a-knockStart)*2.7,beat=knock%9;
   if(knock<3&&lastKnock!==Math.floor(knock)){
    tone(135,.12,.08);lastKnock=Math.floor(knock)
   }
   if(beat>=3)glow(464,79,9,aqua,.7);
   else glow(464,111,18,gold,1-beat%1)
  }
  if(!seen('s4'))return;
  gear(g,s.folded?'folded':'hold',218,90,22,20);
  if(seen('a1'))gear(g,'flap',221,94,16,12);
  else if(!s.folded)gear(g,'rails',223,96,12,5);
  gear(g,'valve',308,101,17,16);
  if(s.connected||seen('b4')){
   gear(g,'pack',307,100,21,24);
   glow(319,104,6,seen('b4')?aqua:gold,.57)
  }
  fuelLines(g,!seen('c4'));
  for(const [x,dir] of [[124,1],[136,-1]]){
   l(x-1,75+dir,x+1,75-dir,1,white);
   l(x+1,75-dir,x+3,75+dir,1,white)
  }
  const up=mode==='lift'?f*f:seen('e1')?1:0;
  const y=154-up*37;
  if(up<1){
   shadowUnder(g,269,165,61,4);
   if(up>0){
    for(const dir of [-1,1]){
     const x=269+dir*40;
     l(x,160,269-dir*38,y,5,ink);
     l(x,159,269-dir*38,y,3,gray);
     l(x,159,269-dir*38,y,1,silver)
    }
   }
   gear(g,'lift',209,y-9,120,21);
   if(seen('a4')){bed(269,y,true);crew(340,151,'jona',0,-1)}
   if(move)crew(351,169,'player',0,-1)
  }
  shadowUnder(g,362,157,13);
  gear(g,'panel',351,115,22,42);
  ['a4','b4','c4'].forEach((id,i)=>{
   const x=358.6+i*3.35,on=seen(id);
   g.fillStyle=on?aqua:orange;g.beginPath();g.arc(x,119,1.42,0,Math.PI*2);g.fill();
   glow(x,119,4,on?aqua:orange,.72)
  })
 }
}
