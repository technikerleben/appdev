'use strict';
// The same two contact centres drive the picture, the fit test and the inset in the hall.
let repairing=false, cabinetMotion=null, cabinetDirty=true;
const fuseAxis=Math.PI/4, contactDistance=69;
const copperImage=new Image();
copperImage.onload=()=>{cabinetDirty=true};
copperImage.src='/letzter-orbit/art/copper.webp';
const fittedFuse=()=>s.linked||seen('s4');
const brokenFuse=()=>!fittedFuse()&&!seen('fuseOut');
const looseFuse=()=>!fittedFuse()&&!brokenFuse()&&has('link');
const fuseAngle=()=>-fuseAxis*([0,1,2,3].includes(s.fuseTurn)?s.fuseTurn:0);
const pinsMeet=()=>Math.abs(Math.sin(fuseAngle()+fuseAxis))*contactDistance<1;
function fuseHint(direct){
 if(!repairing)return direct?'Öffne den Sicherungskasten im Versorgungsflur.':'Sieh dir den Kasten mit dem Blitz an.';
 if(brokenFuse())return direct?'Tippe auf die gebrochene Sicherung in der Mitte.':'Da stecken noch zwei Hälften im Halter.';
 if(s.linked)return direct?'Drücke rechts auf TEST.':'Gelb heißt, der Test steht noch aus.';
 if(!has('link'))return direct?'Geh zurück in den Flur. '+(s.cover?'Löse das Kupferstück am Gepäckband mit dem Multitool.':'Öffne die Wartungsklappe am Gepäckband.'):'Wo im Flur hast du den Blitz noch gesehen?';
 if(pinsMeet())return direct?'Wähle „Einsetzen“.':'Beide Enden liegen genau über den Kontakten.';
 return direct?'Drehe das Kupferstück, bis es von links unten nach rechts oben zeigt. Dann wähle „Einsetzen“.':'Beide Enden müssen gleichzeitig in die Halter passen.'
}
function openCabinet(){
 if(s.room!=='hall')return;
 quiet();repairing=true;cabinetMotion=null;cabinetDirty=true;person.dest=null;reset();ui();center();
 say(seen('s4')?'Licht an. Finger weg. Das war der ganze praktische Teil im Grundkurs.':
  s.linked?'Das Kupferstück sitzt. Die Taste leuchtet gelb.':
  brokenFuse()?'Die mittlere Sicherung ist durchgebrochen. Zum Glück ist der Halter abgeschaltet.':
  has('link')?'Mal sehen, ob die beiden Enden passen.':'Zwei leere Halter. Und ein Blitz auf dem Gehäuse.')
}
function closeCabinet(){
 repairing=false;cabinetMotion=null;quiet();reset();ui();center()
}
function cabinetObjects(){
 const area=(id,name,box,def='use',extra='')=>obj(id,name,box,0,def,'',extra);
 return [
  area('cabExit','‹ Zum Flur',[0,0,106,38],'go','cabControl'),
  area('bolt','Blitz',[2,44,74,95],'look'),
  area('socket',brokenFuse()?'Bruchstücke':looseFuse()||fittedFuse()?'Kupferstück':'Halter',[151,20,178,160]),
  area('checkPower','Prüftaste',[416,61,60,74],'push'),
  ...(looseFuse()?[
   area('turnFuse','Drehen',[0,151,108,49],'use','cabControl'),
   area('fitFuse','Einsetzen',[361,151,119,49],'use','cabControl')
  ]:[])
 ]
}
function cabinetAction(id,v,item){
 quiet();
 if(id==='cabExit')return closeCabinet();
 if(id==='bolt')return say('Ein gelber Blitz. Offenbar das Wappen der Haustechnik.');
 if(v==='look'&&!item){
  if(id==='checkPower')return say(seen('s4')?'Grün. Der Test war erfolgreich.':s.linked?'Die Prüftaste leuchtet gelb.':'Ein rotes Kreuz. Der Strom ist aus.');
  return say(brokenFuse()?'Das Kupfer ist in der Mitte gerissen. Beide Hälften stecken noch drin.':
   fittedFuse()?'Das Kupferstück sitzt fest.':looseFuse()&&pinsMeet()?'Die beiden Enden liegen genau über den Kontakten.':'Ein Kontakt links unten, der andere rechts oben.')
 }
 if(seen('s4'))return say('Der Flur hat Strom. Ich fasse da nichts mehr an.');
 if(item&&item!=='link'&&!(item==='tool'&&id==='socket'&&brokenFuse()))return say('Das passt hier nicht.');
 if(id==='checkPower'){
  if(item||!['use','push'].includes(v))return say('Das ist ein Taster. Viel mehr als drücken kann ich den nicht.');
  if(!s.linked||!ready('s4')){moveFuse('miss');return say('Rot. Die Verbindung ist unterbrochen.')}
  if(complete('s4')){
   moveFuse('power');
   return examLines([['ari','Licht an. Beide Türen sind frei. Die Ladeplattform hat Strom.'],['suit','Und das Gepäck?'],['ari','Muss getragen werden.']])
  }
  return
 }
 if(fittedFuse())return say('Beide Enden sitzen fest. Die Taste leuchtet gelb.');
 if(!item&&!['use','push'].includes(v)&&!(brokenFuse()&&['take','open','pull'].includes(v)))return say('Dafür ist mein Grundkurs zu lange her.');
 if(brokenFuse()){
  if(item==='link')return say('Da stecken noch die beiden alten Hälften drin.');
  record('fuseOut');ui();moveFuse('remove');tone(160,.11);
  return say(has('link')?'Die Reste sind raus. Das Ersatzteil ist genauso lang.':'Zwei halbe Sicherungen. Als Sanitäter würde ich jetzt zu Pflaster greifen.')
 }
 if(!looseFuse())return say('Der Halter ist leer. Mir fehlt ein passendes Ersatzteil.');
 if(id==='turnFuse'){
  s.fuseTurn=((s.fuseTurn||0)+1)%4;save();moveFuse('turn');tone(310,.07);
  return say(pinsMeet()?'Beide Enden liegen über den Kontakten.':'So liegen die Enden neben den Kontakten.')
 }
 if(!pinsMeet()){moveFuse('miss');tone(110,.12);return say('So passt es nicht. Ich will das Ding ja nicht gleich wieder verbiegen.')}
 if(!ready('s4'))return;
 remove('link');s.linked=true;delete s.fuseTurn;ui();moveFuse('fit');tone(540,.1);
 say('Beide Zapfen sind eingerastet. Die Taste leuchtet gelb.')
}
function moveFuse(kind){
 cabinetDirty=true;
 cabinetMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?null:{kind,start:null}
}

// A single transparent sprite, clipped along a jagged fracture for the damaged state.
function drawCopper(g,width,broken=false,apart=0){
 const h=width/3;
 if(!copperImage.naturalWidth)return;
 if(!broken){g.drawImage(copperImage,-width/2,-h/2,width,h);return}
 for(const side of [-1,1]){
  g.save();g.translate(side*apart,side*apart*.24);
  g.beginPath();g.moveTo(side*width,-h);
  for(const [x,y] of [[-2,-30],[3,-12],[-4,-3],[2,1],[-3,9],[3,15],[0,30]])g.lineTo((x+side*4)*width/180,y*width/180);
  g.lineTo(side*width,h);g.closePath();g.clip();
  g.filter='brightness(.71) saturate(.75)';
  g.drawImage(copperImage,-width/2,-h/2,width,h);g.restore()
 }
}
function drawContact(g,x,y,live){
 g.save();g.translate(x,y);
 const ring=(r,col)=>{g.fillStyle=col;g.beginPath();g.arc(0,0,r,0,2*Math.PI);g.fill()};
 const steel=g.createLinearGradient(-14,-16,11,17);
 ['#fff0c9','#95889a','#413b58','#171327','#98828b'].forEach((c,i)=>steel.addColorStop(i/4,c));
 ring(20,'#060719');ring(18,steel);ring(14,'#110f21');ring(12,live?'#69fff1':'#c27747');ring(9,'#040511');
 g.restore()
}
// The steel lip covers the outer tip when the cartridge has snapped into place.
function contactClip(g,side){
 g.save();g.rotate(-fuseAxis);g.translate(side*contactDistance,0);g.scale(side,1);
 const cap=g.createLinearGradient(0,-11,0,11);
 ['#fff0c1','#888399','#413750','#19152c','#8d8193'].forEach((col,i)=>cap.addColorStop(i/4,col));
 g.fillStyle='#100e20';g.fillRect(4,-11,10,22);
 g.fillStyle=cap;g.fillRect(5,-10,8,20);
 for(const y of [-7,6]){
  g.fillStyle='#1f172e';g.fillRect(8,y,3,3);
  g.fillStyle='#ffcb86';g.fillRect(8,y,2,1)
 }
 g.restore()
}
function paintCabinet(t){
 if(!cabinetMotion&&!cabinetDirty)return;
 cabinetDirty=false;
 const g=$('fuseArt').getContext('2d'),motion=cabinetMotion,kind=motion?.kind;
 if(motion)motion.start??=t;
 const p=motion?Math.min(1,(t-motion.start)/(kind==='power'?800:kind==='remove'?500:280)):1;
 if(p===1)cabinetMotion=null;
 const live=seen('s4'),loose=looseFuse(),drop=kind==='remove'&&p<1;
 g.save();g.setTransform(4,0,0,4,0,0);g.clearRect(0,0,480,196);
 g.translate(240,96);
 for(const side of [-1,1]){
  const x=side*contactDistance*Math.cos(fuseAxis),y=-side*contactDistance*Math.sin(fuseAxis);
  for(const [width,col] of [[18,'#090819'],[13,'#6f3a30'],[9,'#cd6934'],[3,live?'#83fff4':'#ffc073']]){
   g.strokeStyle=col;g.lineWidth=width;g.beginPath();g.moveTo(x,y);g.lineTo(x,-side*72);g.stroke()
  }
  drawContact(g,x,y,live)
 }
 if(brokenFuse()||drop||loose||fittedFuse()){
  g.save();
  const lift=kind==='fit'?1-p:loose?1:0;
  if(kind==='miss'&&loose)g.translate(Math.sin(p*Math.PI*4)*4,0);
  if(drop){g.globalAlpha=1-p*p;g.translate(0,p*p*85)}
  g.rotate(loose&&!drop?fuseAngle()+(kind==='turn'?(1-p)*fuseAxis:0):-fuseAxis);
  g.shadowColor='#03001899';g.shadowBlur=11+lift*15;g.shadowOffsetY=6+lift*18;
  drawCopper(g,177+lift*10,brokenFuse()||drop,drop?p*28:0);
  g.restore()
 }
 if(brokenFuse()||fittedFuse()&&(kind!=='fit'||p>.72)){
  for(const side of [-1,1])contactClip(g,side)
 }
 if(live){
  const n=kind==='power'?Math.ceil(p*9):9;
  for(let i=0;i<9;i++){
   g.fillStyle=i<n?'#73ffde':'#29394d';g.shadowColor='#40fbf7';g.shadowBlur=i<n?16:0;g.fillRect(-57+i*6,-60,4,6)
  }
  g.shadowBlur=0
 }
 g.translate(203, -2);
 const color=live?'#63ffe5':s.linked?'#ffcd42':'#ff5840';
 g.shadowColor=color;g.shadowBlur=kind==='miss'?38:22;
 g.fillStyle=color;g.beginPath();g.arc(0,0,kind==='power'?11+p*1.6:12.6,0,2*Math.PI);g.fill();
 g.shadowBlur=0;g.lineWidth=2.8;g.strokeStyle='#191125';g.beginPath();
 if(live){g.moveTo(-6,0);g.lineTo(-1,5);g.lineTo(7,-5)}
 else if(s.linked){g.moveTo(0,-7);g.lineTo(0,2);g.moveTo(0,4);g.lineTo(0,7)}
 else{g.moveTo(-5,-5);g.lineTo(5,5);g.moveTo(5,-5);g.lineTo(-5,5)}
 g.stroke();
 g.fillStyle='#100c1e';g.fillRect(-18,26,36,13);
 g.fillStyle='#ffe2ab';g.textAlign='center';g.font='bold 10px monospace';g.fillText('TEST',0,36);
 g.restore()
}
