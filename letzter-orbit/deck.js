'use strict';
// Small props share their silhouettes with the inventory and the animated sets.
function drawSupply(g,id){
 const r=painter(g),l=(...a)=>line(g,...a);
 if(id==='link'){
  l(6,19,17,7,8,red);l(6,18,17,6,6,orange);l(7,18,18,7,2,gold);
  for(const [x,y]of [[4,17],[19,4]]){r(x,y,9,10,deep);r(x,y,9,8,gold);r(x+1,y+1,6,5,orange);r(x+2,y,4,2,white);r(x+3,y+3,3,3,ink)}
 }else if(id==='rail'){
  for(const x of [3,22]){r(x,8,7,16,gray);r(x+1,7,4,15,silver);r(x,6,7,4,orange);r(x+1,6,5,1,gold);r(x,15,7,5,ink)}
  r(4,16,24,5,gray);r(5,16,22,2,white);r(10,15,12,7,red);r(11,15,10,4,orange);
  for(let i=12;i<=20;i+=2)r(i,16,1,3,gold)
 }else if(id==='splint'){
  for(const x of [8,21]){r(x,3,3,26,silver);r(x,5,1,21,light)}
  r(11,5,10,22,deep);r(12,6,8,19,blue);r(13,6,4,17,'#44ccc1');
  for(const y of [8,19]){r(7,y,18,5,ink);r(7,y,18,3,orange);r(19,y-1,4,5,white)}
 }else{
  if(id!=='reg'){
   r(10,9,14,20,gray);r(12,7,10,22,silver);r(12,9,4,17,light);
   r(10,12,14,6,blue);r(12,12,4,6,aqua);r(10,24,14,4,deep);r(12,24,4,3,gray);
   r(14,3,6,5,orange);r(13,3,8,2,gold)
  }
  if(id!=='bottle'){
   const y=id==='pack'?1:8;
   r(4,y+4,23,6,gray);r(5,y+4,21,2,white);r(5,y+9,4,5,orange);r(22,y+9,4,5,orange);
   r(10,y,12,12,deep);r(11,y+1,10,9,silver);r(12,y+2,8,7,ink);
   l(16,y+7,id==='pack'?19:13,y+4,1,aqua)
  }
 }
}
function supply(g,id,x,y,k){
 g.save();g.translate(x,y);g.scale(k,k);drawSupply(g,id);g.restore()
}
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
  g.save();g.translate(x,y);
  g.fillStyle='#0c081c85';g.beginPath();g.ellipse(0,0,45,3,0,0,Math.PI*2);g.fill();
  for(const dx of [-28,28]){
   l(dx,-4,-dx*.7,-22,4,ink);l(dx,-5,-dx*.7,-22,2,silver);
   r(dx-3,-8,7,8,ink);r(dx-4,-7,9,5,ink);r(dx-3,-7,6,5,gray);r(dx-1,-6,3,4,light);
   r(dx-1,-6,2,2,deep);r(dx-3,-10,5,2,orange);r(dx-2,-21,4,3,deep)
  }
  r(-36,-9,73,3,deep);r(-35,-9,70,1,silver);
  r(-39,-26,79,8,ink);r(-38,-26,77,5,gray);r(-36,-29,72,5,'#2d8d91');
  r(-36,-29,72,1,'#acfff1');r(-34,-24,67,2,white);
  for(let i=-34;i<35;i+=7){r(i,-28,1,3,'#1e666e');r(i+1,-28,1,2,'#54b8b2');r(i,-21,2,1,deep)}
  r(-33,-32,15,2,silver);r(-32,-33,12,1,light);
  r(-5,-16,11,4,ink);r(-4,-16,8,2,silver);r(-2,-15,3,2,gray);
  r(-7,-8,16,2,gray);r(-2,-8,5,1,light);
  l(-38,-25,-33,-34,3,gray);r(-33,-32,15,4,white);
  if(occupied)crew(-15,-27,'enna');
  if(seen('a3')||s.fitFirst==='rail'){r(39,-35,2,14,silver);r(37,-36,8,3,orange)}
  if(seen('a3')||s.fitFirst==='splint'){r(-3,-31,30,4,silver);for(const d of [1,18])r(d,-33,3,11,orange)}
  for(const dx of [-29,24]){r(dx,-23,7,4,blue);r(dx+1,-23,5,1,aqua)}
  for(const dx of [-31,31]){r(dx,-29,2,9,deep);r(dx,-25,2,4,orange)}
  r(-19,-24,9,3,red);r(-16,-27,3,9,red);
  g.restore()
 }
 function tag(x,y,on){
  r(x-8,y-7,17,15,ink);r(x-7,y-6,15,13,on?'#136365':'#72382c');
  for(const [dx,dy]of [[-4,3],[4,3]])l(x,y-4,x+dx,y+dy,1,on?aqua:gold);
  r(x-4,y+3,9,1,on?aqua:gold)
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
   r(214,118,39,19,gray);r(215,119,37,17,ink);r(215,117,37,2,white);
   r(220,126,6,5,gray);r(241,121,6,5,gray);
   if(!seen('s3'))supply(g,'link',224,117,.66)
  }else{
   r(228,122,6,4,gold);l(228,126,237,126,2,gold);l(236,126,230,132,2,gold)
  }
  if(s.linked)supply(g,'link',295,71,.6);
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
   if(seen('a2')){r(69,89,18,23,'#171328');r(73,88,9,2,gray)}
   if(!seen('b1'))supply(g,'reg',357,99,.82);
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
  if(s.pumping){l(332,111,312,80,4,ink);l(332,111,312,80,2,silver);l(320,92,312,80,5,gold)}
  glow(429,78,40,gold,.16+.15*Math.sin(a*2));glow(340,92,15,gold,ready('c4')?.6:0)
 }else if(room==='canyon'&&seen('s4')){
  tag(155,151,seen('b2'));glow(155,151,12,gold,seen('b2')?0:.35+.3*Math.sin(a*3))
 }else if(room==='hangar'){
  r(450,73,30,71,ink);r(452,75,28,66,gray);r(454,77,24,63,deep);
  if(seen('s1')){r(459,81,21,59,'#11152b');r(460,83,2,53,aqua);glow(464,87,10,aqua,.52)}
  else{
   for(let i=0;i<4;i++){r(453,78+i*16,25,2,ink);r(454,80+i*16,23,1,gray)}
   knockStart??=a;
   const knock=(a-knockStart)*2.7,beat=knock%9;
   if(knock<3&&lastKnock!==Math.floor(knock)){
    tone(135,.12,.08);lastKnock=Math.floor(knock)
   }
   r(460,84,10,7,ink);r(461,85,8,2,blue);
   if(beat>=3){r(463,86,4,2,white);glow(465,87,9,aqua,.7)}
   g.strokeStyle=gold;g.lineWidth=2;g.beginPath();g.arc(464,111,9,0,Math.PI*2);g.stroke();
   l(456,111,471,111,2,orange);l(463,103,463,118,2,orange);r(462,109,5,5,white);
   if(beat<3){glow(464,111,20,gold,1-beat%1);
    g.strokeStyle=white;g.globalAlpha=1-beat%1;g.beginPath();g.arc(464,111,13+beat%1*11,1.9,4.4);g.stroke();g.globalAlpha=1}
  }
  if(!seen('s4'))return;
  r(220,94,20,14,ink);r(221,95,18,12,s.folded?deep:gray);
  for(const x of [225,233])r(x,97,2,8,white);r(225,100,10,2,white);
  tag(323,112,seen('b4'));
  for(const x of [121,131]){r(x,83,9,9,ink);r(x+2,85,5,5,seen('c4')?gray:aqua)}
  if(!seen('c4'))for(let i=0;i<2;i++){
   const x=125+i*10;
   g.strokeStyle=ink;g.lineWidth=4;g.beginPath();g.moveTo(x,89);g.bezierCurveTo(x+2,144,157,122,153+i*8,148);g.stroke();
   g.strokeStyle=i?orange:blue;g.lineWidth=2;g.stroke()
  }
  const up=mode==='lift'?f*f:seen('e1')?1:0;
  const y=154-up*37;
  if(up<1){
   r(214,y,111,6,ink);r(215,y,109,2,silver);
   for(let i=0;i<10;i++)l(219+i*11,y+2,216+i*11,y+5,2,gold);
   if(seen('a4')){bed(269,y,true);crew(333,151,'jona',0,-1)}
   if(move)crew(351,169,'player',0,-1)
  }
  r(353,121,18,34,ink);r(355,123,14,30,gray);r(356,124,12,7,deep);
  ['a4','b4','c4'].forEach((id,i)=>r(357+i*4,126,3,3,seen(id)?aqua:orange));
  l(360,143,366,135,2,silver);r(364,132,7,5,gold)
 }
}
