'use strict';
// Die Instrumente teilen ein Koordinatensystem mit den Spielräumen.
const tripArt=(()=>{
 const cyan='#7efbea',amber='#ffb360',white='#ffefdb',dark='#0b1126',steel='#5b7391';
 function pen(g){
  const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const bar=(x,y,X,Y,w,c)=>{g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.lineWidth=w;g.strokeStyle=c;g.stroke()};
  const text=(x,y,t,c=white,n=15)=>{g.font=n+'px Orbit,monospace';g.fillStyle=c;g.textAlign='center';g.fillText(t,x,y)};
  const dot=(x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=c;g.fill()};
  const lamp=(x,y,c,r=12)=>{
   const d=g.createRadialGradient(x,y,0,x,y,r);d.addColorStop(0,c);d.addColorStop(1,c+'00');box(x-r,y-r,2*r,2*r,d);dot(x,y,r*.2,white)
  };
  return {box,bar,text,dot,lamp}
 }
 function markers(g,room,t){
  const {box,bar,text,dot,lamp}=pen(g);
  if(room==='hangar'){
   if(!seen('s1')){
    for(const dy of [0,2,7])bar(316,183+dy,451,149+dy,dy===2?2:1,'#482630b9');
    lamp(440,99,cyan,calmScenery?.matches?8:7+4*Math.sin(t*.005))
   }
   for(const [w,c] of [[11,dark],[8,steel],[4,'#273149'],[1,amber]])bar(399,-6,seen('clear')?423:355,seen('clear')?35:85,w,c);
   const free=seen('yoke');
   if(!free)bar(181,138,157,132,1.4,white);
   if(seen('clear'))bar(423,35,442,1,1.5,amber);
   gear(g,'winch',166,121,37,29);
   if(free)gear(g,'arm',150,118,17,21);
   if(seen('c1'))for(const d of [1,-1])bar(124,115+5*d,134,115-5*d,1.8,amber);
   if(seen('c3')){
    bar(120,116,143,109,6,dark);bar(120,116,143,109,3,steel);
    for(const x of [126,133])bar(x,112-(x-126)*.3,x+2,118-(x-126)*.3,2,amber);
    lamp(141,109,seen('c4')?cyan:amber,3)
   }
   if(!seen('c4')){for(let i=0;i<6;i++)bar(116+i,142-i%2,140+i,144-i%3,1,'#ace3f5b0')}
   lamp(62,101,cyan,6)
  }else if(room==='canyon'){
   g.save();g.translate(73,119);g.rotate(.21);
   box(-14,-16,26,41,'#282135');box(-12,-14,22,36,'#514151');
   for(const x of [-10,2]){
    box(x,-13,7,33,dark);bar(x+4,-13,x+2,-1,3,'#b3805a');bar(x+3,17,x+5,9,3,'#9b7955')
   }
   g.restore()
  }else if(room==='engine'){
   for(const y of [62,82]){box(220,y,32,5,dark);box(221,y,30,2,amber)}
   if(!seen('sleeve')){gear(g,'pivot',222,55,28,40);lamp(236,76,cyan,7)}
  }else if(room==='ridge'){
   dot(268,102,7,dark);dot(268,102,5,steel);lamp(268,102,cyan,7);
   bar(260,105,279,97,2,white)
  }else if(room==='pit'){
   box(344,127,73,28,dark);text(380,145,'KURS',seen('course')?cyan:amber,10)
  }
 }
 function lights(g,lit,later){
  const {bar,lamp,dot}=pen(g);
  for(const [x,y] of [[150,80],[330,80]]){
   bar(x-12,y,x+12,y,1,white);bar(x,y-12,x,y+12,1,white);lamp(x,y,'#bce3ff',16)
  }
  lamp(later?288:240,later?133:80,amber,12);
  if(lit){lamp(269,89,'#fff3c0',153);dot(269,89,54,'#fff2ca88')}
 }
 function catchRing(g,u,still){
  const {bar,dot,box,text,lamp}=pen(g);
  const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
  const z=still?1:.56+.44*smooth(u/.38);
  g.save();g.translate(240,97);g.scale(z,z);g.translate(-240,-97);
  for(let i=0;i<32;i++){
   const a=i*Math.PI/16,b=a+.18;
   g.beginPath();g.arc(240,97,66,a,b);g.lineWidth=20;g.strokeStyle=i%2?'#475879':'#667596';g.stroke()
  }
  for(const [r,w,c] of [[80,2,amber],[56,7,dark],[54,2,white]]){
   g.beginPath();g.arc(240,97,r,0,Math.PI*2);g.lineWidth=w;g.strokeStyle=c;g.stroke()
  }
  for(const d of [-1,1]){
   const at=d<0?.4:.67,locked=u>=at;
   const move=still?Number(locked):smooth((u-at+.15)/.15);
   g.save();g.translate(240,97);g.scale(d,1);
   const x=139-73*move;
   for(const h of [-1,1]){
    bar(283,h*93,x+29,h*21,22,dark);bar(283,h*93,x+29,h*21,14,steel);
    bar(283,h*93,x+29,h*21,3,amber)
   }
   box(x,-37,38,74,dark);box(x+3,-34,29,68,'#b36a42');
   for(let j=0;j<5;j++)box(x+3,-27+j*12,29,6,'#48283a');
   box(x-8,-29,12,58,locked?cyan:amber);dot(x+17,0,10,dark);
   lamp(x+17,0,locked?cyan:amber,13);
   if(!still&&locked&&u<at+.09)lamp(x,0,'#ffecab',56*(1-(u-at)/.09));
   g.restore()
  }
  if(u>=.4){box(113,169,254,26,dark);text(240,187,u<.67?'LINKS VERRIEGELT':'BEIDE SEITEN FEST',cyan,13)}
  text(240,95,'BUGRING',white,14);text(240,114,u<.4?'0 / 2':u<.67?'1 / 2':'2 / 2',cyan,16);
  g.restore()
 }
 function panel(mode,on=false){
  const el=document.createElement('canvas');el.className='tripPicture';
  el.width=1440;el.height=675;el.setAttribute('aria-hidden','true');
  $('content').children[0].after?.(el);
  if(mode==='gauge')return loading.art.paint(el,mode,s.cargo?.path==='A',on);
  if(mode==='transfer'){
   if(!el.isConnected)return;
   el.hidden=true;
   loading.art.load().then(()=>{
    if(!el.isConnected)return;
    el.hidden=false;
    const start=performance.now();
    function draw(t){
     if(!el.isConnected||!dialog.open)return;
     const u=calmScenery?.matches?1:Math.min(1,(t-start)/1650);
     loading.art.paint(el,'transfer',on,u);
     if(u<1)requestAnimationFrame(draw)
    }
    draw(start)
   }).catch(()=>{el.hidden=true});return
  }
  const g=el.getContext('2d'),{box,bar,dot,text,lamp}=pen(g);
  g.scale(3,3);box(0,0,480,225,dark);
  for(let i=0;i<23;i++)bar(20+i*20,12,20+i*20,213,1,'#1c2941');
  for(let i=0;i<11;i++)bar(12,12+i*20,468,12+i*20,1,'#1c2941');
  if(mode==='glare'||mode==='stars'||mode==='course'){
   for(let i=0;i<135;i++)dot((17+i*173)%480,(i*i*31+29)%225,i%3*.42,'#91aad6');
   lights(g,mode==='glare',on||mode!=='stars');
   if(mode==='glare')return;
   if(mode==='course'){
    dot(240,80,3,white);bar(240,80,288,133,2,cyan);
    bar(240,80,321,80,1,amber);text(185,65,'04:10',white);text(316,159,'04:18',cyan)
   }else text(240,201,on?'04:18':'04:10',cyan)
  }else if(mode==='curve'){
   for(const [i,name] of ['ZELLE','DRUCK','ANTRIEB'].entries()){
    const y=45+i*54,c=[cyan,amber,white][i],x=i===1?288:348;
    text(63,y+6,name,c,15);
    if(i===1&&seen('refRun'))bar(120,y,452,y,3,'#ffdaa573');
    bar(120,y,on&&i?x:452,y,4,c);
    if(on&&i){bar(x,y,x+6,y+33,4,c);bar(x+6,y+33,452,y+33,4,c);lamp(x,y,c,8)}
   }
   for(const [x,n] of [[120,0],[288,12],[348,16],[451,24]])text(x,211,n+' s',white,14)
  }else if(mode==='mirror'||mode==='sleeve'){
   const y=mode==='mirror'&&on?42:77;
   for(const [a,c] of [[y,'#9d624c'],[131,steel]]){
    box(28,a,424,50,'#2d374e');box(33,a+4,414,38,c);box(33,a+4,414,3,'#ffdeb5');
    for(const x of [51,430]){dot(x,a+24,9,dark);dot(x,a+23,5,'#ada6b1')}
   }
   if(mode==='mirror'){
    box(205,y-18,70,69,'#e1a56d');box(211,y-14,58,63,'#673c41');dot(240,y+15,14,dark);dot(240,y+15,8,amber);
    if(on)lamp(239,111,cyan,12)
   }else{
    for(const x of [203,262])box(x,62,15,84,amber);
    if(on){box(193,61,95,89,steel);box(197,74,87,8,white);box(197,124,87,8,white);lamp(240,103,cyan)}
   }
  }else if(mode==='winch'){
   const y=on?70:118;
   box(86,y,289,29,steel);box(72,y+23,318,10,amber);
   bar(231,0,231,y,4,white);bar(231,y,122,y+23,4,white);bar(231,y,340,y+23,4,white);
   for(const d of [-1,1])bar(231-70*d,178,231+70*d,on?115:158,10,cyan);
   box(47,179,357,9,'#94aec4')
  }else if(mode==='plan'||mode==='load'){
   for(let i=0;i<5;i++){
    const c=i===4?amber:cyan;
    text(34,181-34*i,String(i+1),c);bar(58,175-34*i,448,175-34*i,1,i===3?cyan:steel)
   }
   if(mode==='load'){
    const y=on?39:73;
    bar(66,174,320,y,5,white);bar(320,y,389,on?164:y,5,on?amber:cyan);lamp(389,on?164:y,white)
   }else{
    bar(62,175,247,39,4,amber);bar(62,175,396,73,4,cyan);
    text(247,29,'5 MIN',amber);text(392,61,'8 MIN',cyan);text(240,210,'SCHUB  /  ZEIT',white)
   }
  }else if(mode==='approach'){
   box(196,57,88,103,'#174247');bar(196,57,196,160,2,cyan);bar(284,57,284,160,2,cyan);
   const x=on?240:95;g.strokeStyle=white;g.lineWidth=5;g.beginPath();g.arc(x,106,28,0,Math.PI*2);g.stroke();
   text(240,197,on?'0 m/s':'6 m/s',on?cyan:amber,19)
  }else if(mode==='echo'){
   if(seen('watch')){
    if(backgrounds.canyon.width)g.drawImage(backgrounds.canyon,0,0,480,110);
    box(0,0,480,110,'#09082290');box(0,116,480,109,'#05061c');
    for(let i=0;i<3;i++)lamp(200+i*45,74-i*11,cyan,19);
    dot(292,371,244,'#263659');dot(296,380,250,'#0e1334');
    lamp(365,170,amber,17);text(80,30,'01–03 / FLUSS');text(100,207,'04 / NACHTSEITE')
   }else{
    for(let i=0;i<4;i++){
     const x=90+100*i;
     box(x-38,59,76,88,i<3?'#1e2d48':'#1c4c58');bar(x-26,105,x+26,105,2,cyan);
     if(i===3)for(let k=0;k<8;k++)bar(x-19+5*k,105,x-19+5*k,105+(-1)**k*(34-4*k),3,amber);
     text(x,176,i<3?'PAUSE':'KLOPF',white,14)
    }
   }
  }
 }
 return {markers,panel,lights,catchRing}
})();
