/* Asterion – original indexed art and game engine. 
   The background pixel buffer contains palette indices, never RGB animation frames. */
'use strict';
const W=320,H=240, $=id=>document.getElementById(id);
const canvas=$('canvas'), ctx=canvas.getContext('2d',{alpha:false});
const image=ctx.createImageData(W,H), rgba=new Uint32Array(image.data.buffer);
const palette=Array.from({length:256},()=>[0,0,0]);
function setColor(i,c){palette[i]=[parseInt(c.slice(0,2),16),parseInt(c.slice(2,4),16),parseInt(c.slice(4,6),16)]}
const colors=['080c16','101824','182534','223444','304958','42616b','5b777e','819391','aeb5a6','d4cbb4','22202b','42313c','65454a','865b58','b17f68','e0b68a','101c26','233b42','3b565a','567473','72918a','a0b2a1','bec9aa','e4dec6','1b2432','2e394c','46526b','63708a','8495a8','a2b3c2','c8d3d5','eff2db','251d24','453038','694641','916044','b88f5c','dbc398','3b222f','613b45','965052','d47960','27342b','435445','617b58','89a575','b3c292','dfe5bc','161b24','242d36','3a464d','536269','73838a','b0bec0','e0e0d1','324853','426777','61a2a3','7ed4c6','d7f0d7','211d38','3b3155','634f81','a58cba','c1cbea','f0ebdd','252a31','4a4547','71655d','9b8973','bcaa92','e0cba6','3c2621','684235','955b3d','bc8757','eabb83','fce5b5'];
colors.forEach((v,i)=>setColor(i,v));
function ramp(i,a,b){for(let j=0;j<16;j++){let t=(1-Math.cos(j/16*Math.PI*2))/2; palette[i+j]=a.map((v,k)=>Math.round(v+(b[k]-v)*t));}}
ramp(160,[10,43,61],[112,242,222]);ramp(176,[21,49,46],[180,244,138]);ramp(192,[46,42,38],[245,193,118]);ramp(208,[22,32,63],[222,232,248]);ramp(224,[50,19,24],[255,120,67]);ramp(240,[23,29,59],[159,135,234]);
let pixels=new Uint8Array(W*H), seed=1;
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function rect(x,y,w,h,c){x=Math.floor(x);y=Math.floor(y);w=Math.floor(w);h=Math.floor(h);let a=Math.max(0,x),b=Math.min(W,x+w);if(b<=a)return;for(let yy=Math.max(0,y);yy<Math.min(H,y+h);yy++)pixels.fill(c,yy*W+a,yy*W+b)}
function dot(x,y,c){x|=0;y|=0;if(x>=0&&x<W&&y>=0&&y<H)pixels[y*W+x]=c}
function line(x1,y1,x2,y2,c,t=1){x1=Math.round(x1);y1=Math.round(y1);x2=Math.round(x2);y2=Math.round(y2);let dx=Math.abs(x2-x1),dy=-Math.abs(y2-y1),sx=x1<x2?1:-1,sy=y1<y2?1:-1,e=dx+dy;while(true){rect(x1,y1,t,t,c);if(x1===x2&&y1===y2)break;let q=2*e;if(q>=dy){e+=dy;x1+=sx}if(q<=dx){e+=dx;y1+=sy}}}
function poly(p,c){let min=Math.max(0,Math.floor(Math.min(...p.map(a=>a[1])))),max=Math.min(H-1,Math.ceil(Math.max(...p.map(a=>a[1]))));for(let y=min;y<=max;y++){let hits=[];for(let i=0;i<p.length;i++){let a=p[i],b=p[(i+1)%p.length];if((a[1]<=y&&b[1]>y)||(b[1]<=y&&a[1]>y))hits.push(a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1]))}hits.sort((a,b)=>a-b);for(let z=0;z+1<hits.length;z+=2)rect(Math.ceil(hits[z]),y,Math.floor(hits[z+1])-Math.ceil(hits[z])+1,1,c)}}
function oval(cx,cy,rx,ry,c){for(let y=-ry;y<=ry;y++){let dx=Math.floor(rx*Math.sqrt(Math.max(0,1-y*y/(ry*ry))));rect(cx-dx,cy+y,dx*2+1,1,c)}}
function bevel(x,y,w,h,c=5){rect(x,y,w,h,1);rect(x+1,y+1,w-2,h-2,c);line(x+1,y+1,x+w-2,y+1,8);line(x+1,y+1,x+1,y+h-2,7);line(x+2,y+h-2,x+w-2,y+h-2,3);line(x+w-2,y+2,x+w-2,y+h-2,3)}
function stripe(x,y,w,h,a=192){for(let i=0;i<w;i++)rect(x+i,y,1,h,a+(i%16))}
function dither(x,y,w,h,c1,c2,odds=.18){for(let i=0;i<Math.floor(w*h*odds);i++){let xx=x+Math.floor(rand()*w),yy=y+Math.floor(rand()*h);if(xx>=0&&xx<W&&yy>=0&&yy<H&&pixels[yy*W+xx]===c1)dot(xx,yy,c2)}}
function stars(x,y,w,h){rect(x,y,w,h,0);for(let i=0;i<w*h/170;i++){let a=x+Math.floor(rand()*w),b=y+Math.floor(rand()*h);dot(a,b,208+Math.floor(rand()*16));if(rand()<.15){dot(a+1,b,26);dot(a,b+1,26)}}}
function windowSet(x,y,w,h,planet=false){bevel(x,y,w,h,6);rect(x+4,y+4,w-8,h-8,0);stars(x+5,y+5,w-10,h-10);if(planet){let cx=x+Math.floor(w*.68),cy=y+h-7;for(let yy=y+5;yy<y+h-5;yy++)for(let xx=x+5;xx<x+w-5;xx++){let ds=(xx-cx)**2+(yy-cy)**2;if(ds<38**2){let v=ds>35**2?57:yy<cy-16?26:yy<cy-4?55:25;if((xx+yy)%5===0&&rand()<.55)v=27;dot(xx,yy,v)}}}rect(x+3,y+3,w-6,2,7);line(x+4,y+h-4,x+w-4,y+h-4,2);for(let i=1;i<3;i++){rect(x+Math.floor(w*i/3)-1,y+3,4,h-6,4);rect(x+Math.floor(w*i/3),y+3,1,h-6,7)}}
function shell(theme){pixels.fill(1);const [wall,trim,floor]=theme;rect(0,0,320,240,wall);
poly([[0,0],[320,0],[266,30],[54,30]],3);poly([[0,0],[54,30],[54,146],[0,180]],trim);poly([[320,0],[266,30],[266,146],[320,180]],trim);
rect(54,30,212,117,wall);rect(56,32,208,3,7);rect(54,140,212,7,2);
for(let x=58;x<266;x+=42){line(x,36,x,139,3,1);line(x+1,36,x+1,139,6)}
poly([[0,180],[54,146],[266,146],[320,180],[320,240],[0,240]],floor);
for(let i=0;i<7;i++){let y=148+i*i*2.7; if(y<240)line(0,y,319,y,3)}
for(let x=-100;x<=440;x+=46)line(160+(x-160)*.28,146,x,239,3);
poly([[0,180],[13,180],[65,148],[56,148]],8);poly([[320,180],[307,180],[255,148],[264,148]],8);
poly([[0,6],[4,7],[59,32],[50,32]],7);poly([[320,6],[316,7],[261,32],[270,32]],7);
rect(87,13,146,4,0);stripe(90,14,140,2,192);rect(56,31,208,2,7);for(let i=0;i<12;i++){let x=i*27;rect(x,0,2,9,2)}
for(let y=42;y<148;y+=25){line(4,y,50,Math.round(y*.74+24),3);line(270,Math.round(y*.74+24),316,y,3)}
dither(0,32,320,108,wall,trim,.04);dither(0,150,320,90,floor,4,.075);
}
function bulkhead(x,y,w,h,lit=176){rect(x-4,y-4,w+8,h+5,1);bevel(x-2,y-2,w+4,h+2,5);rect(x+2,y+2,w-4,h-2,2);
poly([[x+2,y+2],[x+w/2-1,y+2],[x+w/2-1,y+h-2],[x+2,y+h-2]],4);
poly([[x+w/2+1,y+2],[x+w-3,y+2],[x+w-3,y+h-2],[x+w/2+1,y+h-2]],5);
line(x+w/2,y+2,x+w/2,y+h-1,1);rect(x+4,y+5,2,h-10,lit+5);rect(x+w-6,y+5,2,h-10,lit+11);
rect(x+7,y+h-12,w-14,4,3);stripe(x+4,y-6,w-8,2,lit);bevel(x+w+5,y+Math.round(h*.47),8,13,3);rect(x+w+7,y+Math.round(h*.47)+3,4,3,lit+8)}
function screen(x,y,w,h,k=176){bevel(x,y,w,h,3);rect(x+3,y+3,w-6,h-6,16);for(let j=1;j<h-5;j+=4){let a=x+5+(j%3);let width=Math.max(1,Math.floor((w-10)*(.4+rand()*.6)));stripe(a,y+2+j,Math.min(width,w-6-(a-x)),1,k)}}
function consoleAt(x,y,w,h,k=176){oval(x+w/2,y+h+1,Math.round(w*.6),9,2);poly([[x+7,y+h-4],[x+w-9,y+h-4],[x+w-4,y+h],[x+2,y+h]],3);rect(x+9,y+20,w-18,h-20,4);rect(x+12,y+23,4,h-24,6);poly([[x+6,y],[x+w-7,y],[x+w,y+23],[x,y+23]],7);poly([[x+8,y+2],[x+w-9,y+2],[x+w-3,y+20],[x+3,y+20]],2);for(let u=0;u<2;u++)screen(x+9+u*Math.floor((w-16)/2),y+3,Math.floor((w-20)/2),11,k);
for(let i=0;i<5;i++){rect(x+7+Math.floor(i*(w-14)/5),y+16,3,2,k+(i*3)%16)}line(x,y+23,x+w,y+23,3)}
function crate(x,y,w,h){oval(x+w/2,y+h,Math.ceil(w*.62),7,2);poly([[x,y],[x+8,y-6],[x+w+8,y-6],[x+w,y]],7);poly([[x+w,y],[x+w+8,y-6],[x+w+8,y+h-6],[x+w,y+h]],4);bevel(x,y,w,h,68);rect(x+4,y+4,w-8,h-8,66);rect(x+6,y+1,3,h-2,36);rect(x+w-9,y+1,3,h-2,36);rect(x+w/2-4,y+4,8,4,9)}
function cabinet(x,y,w,h){bevel(x,y,w,h,4);for(let yy=y+5;yy<y+h-6;yy+=14){bevel(x+4,yy,w-8,11,5);rect(x+w/2-5,yy+4,10,2,1);dot(x+6,yy+4,177+(yy%16))}}
function plant(x,y){oval(x,y+23,12,4,2);poly([[x-12,y],[x+12,y],[x+8,y+23],[x-8,y+23]],35);rect(x-12,y,24,3,36);for(let i=0;i<13;i++){let xx=x-19+Math.floor(rand()*39),yy=y-12-Math.floor(rand()*31);line(x,y,xx,yy,43);oval(xx,yy,5,3,i%3+44)}}
function tube(x,y,w,h){bevel(x,y,w,h,5);rect(x+4,y+7,w-8,h-14,16);for(let yy=y+7;yy<y+h-7;yy++){for(let xx=x+5;xx<x+w-5;xx++)dot(xx,yy,160+((yy+Math.floor(Math.abs(xx-x-w/2)*1.5))%16))}rect(x+5,y+8,2,h-16,59);rect(x+w-7,y+8,2,h-16,55);bevel(x-2,y,w+4,7,7);bevel(x-2,y+h-7,w+4,7,7)}
function rail(x,y,w,k=192){line(x,y,x+w,y,2,3);stripe(x,y,w,1,k);for(let a=x+6;a<x+w;a+=24){rect(a,y,2,12,5);rect(a-2,y+11,6,2,3)}}
function chair(x,y,c=39){oval(x,y+22,15,5,2);rect(x-3,y+10,6,12,5);rect(x-11,y+20,22,3,4);bevel(x-9,y-12,18,24,c);rect(x-6,y-9,12,15,c+1);rect(x-14,y+3,5,6,6);rect(x+9,y+3,5,6,6)}
const ART={
bridge(){shell([5,4,25]);windowSet(68,39,184,68,true);bulkhead(272,76,30,84);consoleAt(16,123,62,53,176);consoleAt(236,120,67,53,176);consoleAt(104,112,112,48,176);chair(160,148,39);chair(72,159,39);chair(239,163,39);rail(91,182,138,192);rect(119,199,82,2,192);stripe(120,200,80,2,192);},
engine(){shell([4,3,50]);bulkhead(10,74,31,85);cabinet(54,58,39,93);cabinet(233,53,35,98);rect(98,36,124,111,2);bevel(103,37,114,106,5);for(let i=0;i<4;i++){rect(105,43+i*22,110,5,3);stripe(110,44+i*22,100,2,160)}oval(160,151,51,13,1);oval(160,146,48,11,5);tube(135,45,50,99);oval(160,44,28,8,7);oval(160,44,23,5,160);oval(160,144,31,7,4);stripe(135,146,50,2,160);
for(let s of [-1,1]){let x=160+s*39;line(x,70,160+s*63,55,2,8);line(x,72,160+s*63,57,6,4);for(let i=0;i<23;i++)dot(x+s*i,71-Math.floor(i*.63),160+(i%16));line(160+s*40,117,160+s*67,136,2,8);line(160+s*40,117,160+s*67,136,5,4);for(let i=0;i<28;i++)dot(160+s*(40+i),118+Math.floor(i*.68),160+i%16)}
consoleAt(216,139,75,49,176);rail(102,164,103,224);for(let i=0;i<12;i++)rect(108+i*9,176,5,2,224+i%16);},
lab(){shell([17,5,51]);bulkhead(273,72,30,86);cabinet(58,54,44,88);bevel(119,40,114,70,5);screen(129,48,92,52,240);rect(123,97,106,7,4);bevel(17,121,119,38,7);rect(22,126,109,12,3);rect(27,139,12,29,4);rect(114,139,12,29,4);for(let i=0;i<3;i++){tube(42+i*26,82,17,43)}consoleAt(197,129,66,47,176);bevel(137,137,46,26,6);rect(142,142,36,13,2);stripe(145,145,30,3,240);rect(147,154,26,2,58);bevel(134,165,52,6,4);},
med(){shell([20,5,51]);bulkhead(13,73,30,86);bevel(65,39,183,68,6);screen(72,45,76,35,176);screen(157,45,82,35,176);rect(72,89,167,10,5);stripe(78,93,155,2,176);for(let i=0;i<2;i++){let x=77+i*126;oval(x+6,175,46,9,2);poly([[x-34,113],[x+30,113],[x+53,155],[x-45,155]],7);poly([[x-28,118],[x+26,118],[x+43,148],[x-35,148]],23);bevel(x-9,119,30,14,30);rect(x-30,156,78,6,4);rect(x-21,162,10,12,4);rect(x+27,162,10,12,4);bevel(x+39,143,12,25,5)}screen(273,76,34,41,176);},
hangar(){shell([25,4,50]);bulkhead(9,74,30,85);windowSet(58,36,204,82);rect(61,115,198,11,3);stripe(65,120,190,2,224);oval(170,168,88,17,1);
poly([[85,140],[108,103],[184,95],[232,129],[244,154],[202,163],[103,160]],6);poly([[108,103],[184,95],[232,129],[122,133]],29);poly([[123,112],[173,104],[206,121],[132,124]],25);poly([[133,114],[173,107],[197,119],[137,121]],57);poly([[85,140],[122,133],[232,129],[244,154],[202,163],[103,160]],5);poly([[90,143],[121,139],[120,150],[99,153]],28);poly([[122,137],[208,136],[224,147],[117,151]],27);rect(132,152,45,3,192);stripe(209,148,25,3,160);rect(105,160,29,8,3);rect(205,159,23,8,3);
crate(21,166,35,27);crate(265,151,35,36);crate(257,184,42,28);bevel(279,177,12,7,3);rect(282,179,6,3,176);},
lounge(){shell([12,11,34]);bulkhead(273,73,30,87);windowSet(68,39,185,76,true);plant(55,137);plant(254,138);oval(109,172,46,10,2);poly([[69,125],[145,125],[157,159],[62,159]],38);bevel(72,128,70,16,39);rect(67,145,86,11,40);rect(71,159,7,11,35);rect(141,159,7,11,35);
oval(206,171,38,8,2);oval(207,151,38,12,36);oval(207,148,38,10,69);rect(204,157,6,17,4);oval(207,174,16,4,3);rect(200,143,5,7,192);rect(215,145,5,6,176);chair(179,173,39);chair(245,165,39);cabinet(13,75,32,58);screen(19,80,20,16,176);rect(20,103,18,17,2);}
};
const sceneData={
bridge:{name:'Brücke',deck:1,spawn:[160,213], spots:[{id:'nav',name:'Navigationskonsole',r:[104,107,112,32],at:[160,182]},{id:'comms',name:'Kommunikation',r:[236,119,65,41],at:[231,186]},{id:'window',name:'Panoramafenster',r:[68,38,184,66],at:[160,179]},{id:'lift',name:'Turbolift',r:[271,74,34,43],at:[284,176]}]},
engine:{name:'Maschinenraum',deck:3,spawn:[54,204],spots:[{id:'core',name:'Reaktorkern',r:[105,36,111,119],at:[155,175]},{id:'repair',name:'Energie-Steuerkonsole',r:[216,138,76,45],at:[248,200]},{id:'lift',name:'Turbolift',r:[7,73,36,86],at:[39,175]}]},
lab:{name:'Forschungslabor',deck:2,spawn:[265,204],spots:[{id:'scanner',name:'Kalibrierstation',r:[133,132,54,41],at:[161,192]},{id:'tubes',name:'Probenbehälter',r:[38,80,83,48],at:[83,180]},{id:'analysis',name:'Analysekonsole',r:[197,128,67,42],at:[226,190]},{id:'lift',name:'Turbolift',r:[272,70,35,87],at:[283,177]}]},
med:{name:'Krankenstation',deck:2,spawn:[48,205],spots:[{id:'bed',name:'Diagnoseliege',r:[32,110,111,65],at:[89,190]},{id:'medscreen',name:'Vitaldaten',r:[65,39,183,67],at:[159,192]},{id:'lift',name:'Turbolift',r:[10,72,36,86],at:[43,178]}]},
hangar:{name:'Shuttlehangar',deck:3,spawn:[49,218],spots:[{id:'shuttle',name:'Shuttle Sonnentau',r:[85,95,160,75],at:[147,188]},{id:'spare',name:'Ersatzteilkiste',r:[255,148,56,65],at:[245,211]},{id:'lift',name:'Turbolift',r:[8,73,36,86],at:[41,175]}]},
lounge:{name:'Lounge',deck:1,spawn:[271,210],spots:[{id:'window',name:'Panoramafenster',r:[68,39,185,76],at:[159,190]},{id:'dispenser',name:'Getränkeautomat',r:[12,75,33,58],at:[45,176]},{id:'table',name:'Tisch',r:[170,136,76,44],at:[199,198]},{id:'lift',name:'Turbolift',r:[271,72,36,88],at:[283,178]}]}
};
const roomIDs=Object.keys(sceneData);
const cycles=[{a:160,name:'Energie',ms:88},{a:176,name:'Anzeigen',ms:162},{a:192,name:'Licht',ms:160},{a:208,name:'Sterne',ms:220},{a:224,name:'Warnung',ms:100},{a:240,name:'Scanner',ms:70}];
const palFrame=new Uint32Array(256);
function pack(c){return (255<<24)|(c[2]<<16)|(c[1]<<8)|c[0]}
let speed=1,paused=false,animTime=0,last=0,previewPower=false,editor=false;
function makePalette(){const working=palette.map(c=>c.slice());const ok=state.stage>=5||previewPower;
for(let g of cycles){let off=Math.floor(animTime/g.ms)%16;for(let i=0;i<16;i++){let src=palette[g.a+((i+off)%16)];if(!ok&&g.a===160){let v=src[1]/242;src=[Math.round(45+154*v),Math.round(18+62*v),Math.round(20+39*v)]}if(ok&&g.a===224){src=palette[176+((i+off)%16)]}working[g.a+i]=src}}
if(!ok){for(let i=192;i<208;i++)working[i]=working[i].map((v,k)=>Math.round(v*(k===0?.81:.59)))}
for(let i=0;i<256;i++)palFrame[i]=pack(working[i]);
return working}
function generate(room){seed=roomIDs.indexOf(room)*1049+17;ART[room]();}

const tasks=['Navigation untersuchen','Energiefehler diagnostizieren','Ersatzmodul bergen','Modul kalibrieren','Energieversorgung reparieren','Signal entschlüsseln'];
const objectives=['Untersuche auf der Brücke die Navigationskonsole.','Ermittle die Ursache im Maschinenraum.','Finde im Shuttlehangar ein Ersatzmodul.','Kalibriere das Modul im Forschungslabor.','Setze das kalibrierte Modul am Energieregler ein.','Entschlüssle das Signal auf der Brücke.','Mission abgeschlossen. Erkunde das Schiff im Normalbetrieb.'];
const hints=['Wähle Ansehen und klicke auf die mittlere Konsole der Brücke.','Untersuche den großen Reaktorkern oder die Steuerkonsole im Maschinenraum.','Wähle Nehmen und untersuche die Kisten rechts im Shuttlehangar.','Wähle das Ersatzmodul im Inventar und dann die Kalibrierstation in der Mitte des Labors.','Benutze das kalibrierte Modul aus dem Inventar an der rechten Energie-Steuerkonsole im Maschinenraum.','Benutze die Kommunikationskonsole rechts auf der Brücke.','Alle Systeme sind wieder online. Im Grafiklabor kannst du die Animationen untersuchen.'];
const defaultState=()=>({stage:0,room:'bridge',inventory:[],log:['Empfang eines unbekannten Signals.','Warnung: Hauptenergie instabil.'],sound:false});
const key='asterion.vga.v1';
function load(){try{const s=JSON.parse(localStorage.getItem(key));if(s&&roomIDs.includes(s.room)&&Number.isInteger(s.stage)&&s.stage>=0&&s.stage<=tasks.length&&Array.isArray(s.inventory)&&Array.isArray(s.log))return s}catch{}return defaultState()}
let state=load(),verb='ansehen',selected=null,position={x:160,y:210},target=null,pending=null,facing=1,walkPhase=0,hover=null;
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{}}
function speak(msg,who='MIRA VOSS · TECHNIK'){$('speaker').textContent=who;$('message').textContent=msg;}
function addLog(msg){state.log.unshift(msg);state.log=state.log.slice(0,12);save();updateUI()}
function advance(stage,line,msg){state.stage=stage;addLog(line);speak(msg);tone(stage===6?660:440,.13)}
function setVerb(v){verb=v;if(v!=='benutzen')selected=null;updateUI()}
const items={module:{name:'Ersatzmodul',icon:'▣'},calibrated:{name:'Kalibriertes Modul',icon:'▦'}};
const verbs=[['gehen','Gehen'],['ansehen','Ansehen'],['benutzen','Benutzen'],['nehmen','Nehmen'],['reden','Reden'],['öffnen','Öffnen']];
function button(label,fn,cls){let b=document.createElement('button');b.textContent=label;b.className=cls||'';b.addEventListener('click',fn);return b}
function updateUI(){
 const scene=sceneData[state.room];
 $('roomName').textContent=scene.name;$('deck').textContent='Deck '+scene.deck;
 $('status').textContent=state.stage>=5?'● NORMALBETRIEB':'● ENERGIESTÖRUNG';$('status').classList.toggle('ok',state.stage>=5);
 $('objective').textContent=objectives[state.stage];$('progress').textContent=state.stage+'/'+tasks.length;$('meterFill').style.width=(state.stage/tasks.length*100)+'%';
 $('tasks').replaceChildren(...tasks.map((v,i)=>{const li=document.createElement('li');li.textContent=v;li.className=i<state.stage?'done':i===state.stage?'current':'';return li}));
 $('verbs').replaceChildren(...verbs.map(([id,n])=>{const b=button(n,()=>setVerb(id));b.setAttribute('aria-pressed',String(verb===id));return b}));
 $('inventory').replaceChildren(...Array.from({length:3},(_,i)=>{let item=state.inventory[i];if(!item){let div=document.createElement('div');div.className='slot empty';return div}let b=button('',()=>{verb='benutzen';selected=selected===item?null:item;updateUI();speak(selected?'Benutze '+items[item].name+' mit einem Gegenstand im Raum.':'Kein Gegenstand ausgewählt.')},'slot');let icon=document.createElement('span');icon.className='itemIcon';icon.textContent=items[item].icon;let label=document.createElement('span');label.textContent=items[item].name;b.append(icon,label);b.setAttribute('aria-pressed',String(selected===item));return b}));
 $('map').replaceChildren(...[['bridge','lounge'],['lab','med'],['engine','hangar']].map((row,i)=>{let div=document.createElement('div');div.className='deck-row';let d=document.createElement('span');d.textContent='0'+(i+1);div.append(d);row.forEach(id=>{let b=button(sceneData[id].name,()=>enter(id));b.classList.toggle('active',state.room===id);b.setAttribute('aria-current',state.room===id?'location':'false');div.append(b)});return div}));
 $('log').replaceChildren(...state.log.map(t=>{let d=document.createElement('div');d.textContent=t;return d}));
 $('sound').textContent=state.sound?'Ton an':'Ton aus';$('sound').setAttribute('aria-pressed',String(state.sound));
}
function setHotspots(){ $('hotspots').replaceChildren(...sceneData[state.room].spots.map(s=>{const b=button('',()=>{if(editor)record(s.r[0]+s.r[2]/2,s.r[1]+s.r[3]/2);choose(s)},'hotspot');b.setAttribute('aria-label',s.name);b.style.left=(s.r[0]/W*100)+'%';b.style.top=(s.r[1]/H*100)+'%';b.style.width=(s.r[2]/W*100)+'%';b.style.height=(s.r[3]/H*100)+'%';b.addEventListener('pointerenter',()=>showHover(s));b.addEventListener('pointerleave',hideHover);b.addEventListener('focus',()=>showHover(s));b.addEventListener('blur',hideHover);return b}))}
function showHover(s){hover=s;$('hoverLabel').hidden=false;$('hoverLabel').textContent=verbs.find(v=>v[0]===verb)[1]+' '+s.name}
function hideHover(){hover=null;$('hoverLabel').hidden=true}
function enter(id,initial=false){if(!roomIDs.includes(id))return;state.room=id;const [x,y]=sceneData[id].spawn;position={x,y};target=null;pending=null;hideHover();generate(id);setHotspots();updateUI();save();if(!initial){speak('Deck '+sceneData[id].deck+' – '+sceneData[id].name+'.','BORDCOMPUTER');tone(275,.07)}}
function choose(s){tone(190,.035);target={x:s.at[0],y:s.at[1]};pending=verb==='gehen'&&s.id!=='lift'?null:{spot:s,verb,selected};if(verb==='gehen'&&s.id!=='lift')speak('Ich gehe zu '+s.name+'.')}
function handle(s,v,item){
 if(s.id==='lift'){if(v==='ansehen'){speak('Der Turbolift verbindet alle Decks. Wähle rechts einen Raum.')}else{speak('Zieldeck auswählen. Wähle einen Raum im Schiffsplan.','BORDCOMPUTER');$('map').querySelector('button').focus()}return}
 if(v==='reden'){speak('Hier ist niemand zum Reden.');return}
 if(s.id==='nav'){
  if(state.stage===0){advance(1,'Navigation: Energieverteiler meldet Defekt.','Die Navigation hat den Energieverteiler als Fehlerquelle identifiziert. Ich sollte in den Maschinenraum.')}
  else if(state.stage>=5){speak('Navigation und Antrieb sind wieder einsatzbereit. Das Signal wartet an der Kommunikation.')}
  else speak('Fehler im Energieverteiler. Ohne Energie ist die Navigation nur eingeschränkt verfügbar.');return
 }
 if(s.id==='comms'){
  if(state.stage===5&&v==='benutzen'){advance(6,'Signal dekodiert: Ursprung im Kallisto-Sektor.','„An alle Schiffe: Wir benötigen Hilfe.“ Das Signal kommt vom Forschungsposten Kallisto. Kurs gesetzt! – Ende der Tech-Demo.');return}
  if(state.stage===6){speak('Die Koordinaten von Kallisto sind gespeichert. Nächster Halt: der Forschungsposten.');return}
  speak(state.stage>=5?'Die Kommunikation funktioniert wieder. Benutze die Konsole, um das Signal zu entschlüsseln.':'Kommunikation unterbrochen. Der Empfänger benötigt die Hauptenergie.');return
 }
 if(s.id==='core'||s.id==='repair'){
  if(state.stage===0){speak('Die Anzeigen blinken rot. Prüfe zuerst die Navigation auf der Brücke.');return}
  if(state.stage===1){advance(2,'Defekt bestätigt: Phasenmodul ausgefallen.','Ein defektes Phasenmodul! Im Shuttlehangar müsste ein Ersatzteil liegen.');return}
  if(s.id==='repair'&&state.stage===4&&v==='benutzen'&&item==='calibrated'){state.inventory=state.inventory.filter(i=>i!=='calibrated');selected=null;advance(5,'Hauptenergie wiederhergestellt.','Das Modul sitzt. Die Energie fließt wieder – und die Beleuchtung hat sich geändert. Zurück zur Brücke!');return}
  speak(state.stage>=5?'Der Reaktor läuft stabil. Alle Anzeigen sind im grünen Bereich.':state.stage===4?'Benutze das kalibrierte Modul an der Energie-Steuerkonsole.':state.stage===3?'Das Ersatzmodul muss noch kalibriert werden.':'Der Regler benötigt ein neues Phasenmodul.');return
 }
 if(s.id==='spare'){
  if(state.stage===2&&['nehmen','öffnen','benutzen'].includes(v)){state.inventory.push('module');advance(3,'Ersatz-Phasenmodul geborgen.','Ein passendes Ersatzmodul! Ich muss es im Forschungslabor auf die Frequenz der Asterion einstellen.');return}
  speak(state.stage>2?'Die Ersatzteilkiste enthält nur noch Kabel und Schrauben.':state.stage===2?'Ein Phasenmodul liegt darin. Nimm es mit.':'Die Kiste enthält Ersatzteile für Schiffssysteme.');return
 }
 if(s.id==='scanner'||s.id==='analysis'){
  if(s.id==='scanner'&&state.stage===3&&v==='benutzen'&&item==='module'){state.inventory=['calibrated'];selected=null;advance(4,'Phasenmodul kalibriert: Frequenz stimmt.','Kalibrierung erfolgreich. Jetzt kann ich das Modul im Maschinenraum einsetzen.');return}
  speak(state.stage===3?'Benutze das Ersatzmodul aus deinem Inventar mit der Kalibrierstation.':state.stage>=4?'Kalibrierung abgeschlossen.':'Ein Scanner zur Präzisionskalibrierung von Bauteilen.');return
 }
 const extra={window:'Draußen glitzern die Sterne. Irgendwo dort muss die Quelle des Signals liegen.',tubes:'Proben von Algen und Kristallen – sie bleiben besser in ihren Behältern.',bed:'Die Diagnoseliege arbeitet mit der Notstromversorgung. Niemand braucht im Moment medizinische Hilfe.',medscreen:'Puls, Temperatur und Sauerstoffwerte – die Station ist einsatzbereit.',shuttle:'Die Sonnentau ist ein kleines Shuttle für Erkundungsmissionen.',dispenser:'Kaffee, Tee und heißes Sternennussgetränk. Im Moment fehlt mir dafür die Zeit.',table:'Die Mannschaft hat ihre Getränke stehen lassen, als der Alarm begann.'};
 speak(extra[s.id]||'Damit lässt sich gerade nichts anfangen.');
}
const rgb=(r,g,b)=>'rgb('+r+','+g+','+b+')';
function sprite(t){const walking=!!target;const sc=position.y>214?1.12:position.y>194?1:.86;
 ctx.save();ctx.translate(Math.round(position.x),Math.round(position.y));ctx.scale(facing*sc,sc);
 ctx.fillStyle='#0c1522';ctx.fillRect(-10,-2,20,3);ctx.fillRect(-7,-3,14,5);
 const swing=walking?Math.round(Math.sin(walkPhase)*3):0;
 const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
 r(-7,-29,14,19,'#131e2a');r(-6,-27,12,15,'#566d73');r(-6,-26,5,11,'#3c5a64');r(0,-26,5,11,'#688581');r(-4,-14,8,2,'#d7ad72');r(-4,-12,4,10,'#273948');r(1,-12,4,10,'#344958');r(-6-swing,-4,6,4,'#141a22');r(1+swing,-4,6,4,'#141a22');
 r(-9,-25,3,11,'#344958');r(6,-25,3,11,'#344958');r(-9,-16,3,3,'#b67e61');r(6,-16,3,3,'#b67e61');r(-6,-33,12,7,'#c38b65');r(-5,-35,10,5,'#4d3532');r(-6,-34,3,5,'#503a36');r(5,-32,2,4,'#c99572');r(2,-32,2,1,'#202629');r(-3,-28,6,2,'#e1ac81');r(-4,-24,2,3,'#e2b472');r(4,-22,2,2,'#b1d5cd');
 ctx.restore();
}
let ac=null;
function tone(freq=240,dur=.07){if(!state.sound)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume();let o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.setValueAtTime(freq,ac.currentTime);g.gain.setValueAtTime(.035,ac.currentTime);g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+dur);o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+dur)}catch{}}
function record(x,y){x=Math.max(0,Math.min(W-1,Math.floor(x)));y=Math.max(0,Math.min(H-1,Math.floor(y)));$('coords').textContent='X '+x+' · Y '+y+' · Index '+pixels[y*W+x]}
function eventXY(e){let r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]}
canvas.addEventListener('pointerdown',e=>{let [x,y]=eventXY(e);if(editor)record(x,y);if(y>=175){target={x:Math.max(14,Math.min(306,x)),y:Math.max(177,Math.min(233,y))};pending=null;hideHover()}else if(!editor){speak('Hier kann ich nicht entlanggehen. Wähle einen Bereich auf dem Boden oder einen Gegenstand.')}});
function buildPaletteUI(){ $('palette').replaceChildren(...cycles.map(g=>{const row=document.createElement('div');row.className='palette-row';const label=document.createElement('span');label.textContent=g.name;const sw=document.createElement('div');sw.className='swatches';for(let i=0;i<16;i++){const tile=document.createElement('span');tile.dataset.idx=g.a+i;tile.title='Index '+(g.a+i);sw.append(tile)}row.append(label,sw);return row}))}
function updateSwatches(p){if(!editor)return;$('palette').querySelectorAll('[data-idx]').forEach(n=>{n.style.background=rgb(...p[Number(n.dataset.idx)])})}
let lastSwatch=0;
function frame(t){let dt=Math.min(.05,(t-(last||t))/1000);last=t;if(!paused)animTime+=dt*1000*speed; if(target){let dx=target.x-position.x,dy=target.y-position.y,d=Math.hypot(dx,dy),step=dt*100;if(d<=step||d<1){position={...target};target=null;let action=pending;pending=null;if(action)handle(action.spot,action.verb,action.selected)}else{position.x+=dx/d*step;position.y+=dy/d*step;if(Math.abs(dx)>1)facing=dx<0?-1:1;walkPhase+=dt*18}}
 let p=makePalette();for(let i=0;i<pixels.length;i++)rgba[i]=palFrame[pixels[i]];ctx.putImageData(image,0,0);sprite(t);if(t-lastSwatch>100){updateSwatches(p);lastSwatch=t}requestAnimationFrame(frame)}
$('hint').onclick=()=>speak(hints[state.stage],'HINWEIS');
$('sound').onclick=()=>{state.sound=!state.sound;save();updateUI();if(state.sound)tone(400,.13)};
$('reset').onclick=()=>{if(!confirm('Spielstand wirklich löschen und neu starten?'))return;state=defaultState();selected=null;verb='ansehen';save();enter('bridge',true);speak('Ein unbekanntes Signal. Dann fiel die Hauptenergie aus. Ich sollte die Navigation prüfen.')};
$('labToggle').onclick=()=>{editor=!editor;$('lab').hidden=!editor;$('labToggle').setAttribute('aria-expanded',String(editor));if(editor){$('lab').scrollIntoView({behavior:'smooth',block:'nearest'});updateSwatches(makePalette())}};
$('pause').onclick=()=>{paused=!paused;$('pause').textContent=paused?'Animation fortsetzen':'Animation pausieren'};
$('speed').oninput=e=>{speed=Number(e.target.value);$('rate').textContent=speed.toLocaleString('de-DE',{minimumFractionDigits:1,maximumFractionDigits:2})+'×'};
$('showHotspots').onchange=e=>$('scene').classList.toggle('show-hotspots',e.target.checked);
$('previewPower').onchange=e=>previewPower=e.target.checked;
$('export').onclick=()=>{const out={version:1,width:W,height:H,room:state.room,scene:sceneData[state.room],palette,cycles,indexedPixels:Array.from(pixels)};const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(out)],{type:'application/json'}));a.download='asterion-'+state.room+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};
buildPaletteUI();enter(state.room,true);speak(state.stage===0?'Ein unbekanntes Signal. Dann fiel die Hauptenergie aus. Ich sollte die Navigation prüfen.':objectives[state.stage]);requestAnimationFrame(frame);
