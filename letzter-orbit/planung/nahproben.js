'use strict';
// Größenprobe. Tor und Instrumente sind eigens gezeichnete Funktionsskizzen.
const g=document.querySelector('canvas').getContext('2d');
const buttons=[...document.querySelectorAll('button')],images={};
const labels=[
 ['Die Lasche liegt am Rahmen an.','Die Fähre kippt. Im Spiegel öffnet sich ein Spalt.','Sie kippt zurück. Die Lasche liegt wieder an.'],
 ['Enna spürt die Berührung kaum.','Beim Zurückziehen streift der Handschuh den kleinen Zeh.','Enna · Du bist gerade an meinen kleinen Zeh gekommen.'],
 ['Die beiden weißen Striche liegen übereinander.','Jona · Weiße Striche. Eben war’s einer.','Jona · Wieder einer.'],
 ['Die Nadel steht über Ennas Strich.','Enna · An meinem Strich vorbei. Sie fällt noch.','Enna · Da ist sie wieder.']
];
function line(x,y,u,v,w,c){
 g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=c;g.lineWidth=w;g.stroke()
}
function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function pivot(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
let scene=0,frame=0;
function paint(){
 const changed=frame===1;
 g.setTransform(2,0,0,2,0,0);box(0,0,504,240,'#0f1a2e');
 if(scene===1){
  g.drawImage(frame?images.treated:images.exam,752,94,680,324,0,0,504,240);
  if(changed)g.drawImage(images.hands,0,0,384,384,311,177,171,171)
 }else if(scene===3){
  const ray=(r,R,a,width,color)=>line(252+Math.cos(a)*r,211+Math.sin(a)*r,252+Math.cos(a)*R,211+Math.sin(a)*R,width,color);
  for(let i=0;i<=24;i++)ray(i%4?172:153,185,Math.PI*(1+i/24),i%4?3:6,'#a4b8cb');
  ray(122,196,4.71,10,'#ffb556');ray(0,166,changed?4.28:5.15,10,'#ffffff');pivot(252,211,18,'#84eadd');
 }else{
  g.drawImage(images.hangar,160,103,452,213,0,0,504,240);
  box(0,0,504,240,'#11223abb');
  for(let i=0;i<2;i++){
   const y=changed&&i===0?37:65;
   box(26,y+54*i,452,54,'#192139');box(32,y+54*i+4,440,44,i?'#435476':'#846454');
   for(const x of [51,453])pivot(x,y+54*i+25,8,'#1c243a')
  }
  if(scene===0){
   const y=changed?37:65;
   box(211,y-29,82,80,'#be825e');box(219,y-22,66,70,'#6e4545');
   pivot(252,y+23,16,'#e6b57c');pivot(252,y+23,8,'#282339');
   line(0,6,250,6,19,'#83a0ab');line(250,6,503,24,17,'#83a0ab')
  }else{
   // Bei Weg A bleibt der Rahmen ruhig. Die beiden Markierungen trennen sich.
   box(0,0,504,240,'#111d36');box(34,28,436,184,'#040c1b');
   for(const x of [60,420])box(x,45,24,150,'#695972');
   for(const y of [86,154])box(82,y,339,4,'#405472');
   line(113,119,389,119,10,'#fff5dc');line(113,changed?83:119,389,changed?83:119,10,'#fff5dc')
  }
 }
 document.querySelector('p').textContent=labels[scene][frame];
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===scene||i===4+frame)))
}
Promise.all(['exam','treated','hands','hangar'].map(async name=>{
 const im=new Image();im.src='../art/'+name+'.webp';await im.decode();images[name]=im
})).then(()=>{buttons.forEach((b,i)=>b.onclick=()=>{if(i<4){scene=i;frame=0}else frame=i-4;paint()});paint()})
