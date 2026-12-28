'use strict';
// Reuse the two selectors and the pump latch from existing chapter III saves.
const tubeMarks=['–','I','II','III'];
const tubePulse=(n,t)=>Math.floor(t/310)%10<2*n&&Math.floor(t/310)%2===0;
const tubeDirection=n=>n===2||seen('c4')?0:seen('c3')?(n===3?1:-1):Number(s.send===n)-Number(s.backflow===n);
function pumpStation(){
 if(!seen('c1')&&!complete('c1'))return;
 quiet();
 const root=$('content'),reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 root.replaceChildren();dialog.className='tankBoard';
 function add(tag,cls,text='',parent=root){
  const node=document.createElement(tag);node.className=cls;node.textContent=text;parent.append(node);return node
 }
 add('h2','tankTitle','Tankstand / Leitungstest');
 const gauge=add('div','tankGauge'),level=add('i','','',gauge),reading=add('span','','',gauge);
 const plate=add('div','tankPlate'),glass=add('canvas','tankGlass','',plate);
 glass.width=580;glass.height=610;glass.setAttribute('aria-hidden','true');
 const valves=['send','backflow'].map((key,i)=>{
  const button=add('button','tankValve','',plate);
  const wheel=add('canvas','tankWheel','',button);
  wheel.width=wheel.height=420;wheel.setAttribute('aria-hidden','true');
  drawValve(wheel.getContext('2d'),i);
  const caption=add('span','','',button);
  const name=i?'Zurück':'Zum Schiff';
  let clicks=0;
  function refresh(){
   const value=seen('c3')?(i?1:3):s[key]||0;
   caption.textContent=name+' · '+tubeMarks[value];
   button.setAttribute('aria-label',name+', '+(value?'Rohr '+value:'kein Rohr')+(seen('c3')?'':', Ventil drehen'));
   button.disabled=seen('c3');
   wheel.style.transform='rotate('+(value?((value-1)*120+clicks*360): -120)+'deg)'
  }
  button.onclick=()=>{
   if(seen('c3'))return;
   if(s[key]===3)clicks++;
   remember(key,(s[key]||0)%3+1);
   fault='';refresh();tone(285+i*95,.075);
   report(!s.send||!s.backflow?'Jedes Ventil wählt eine Leitung.':'Beide Ventile sind eingestellt.','suit',false);
   paint()
  };
  return refresh
 });
 const status=add('p','tankReport');
 status.setAttribute('role','status');status.setAttribute('aria-atomic','true');
 const action=add('button','tankAction','Test');
 const hint=prefs.hints?add('button','tankHint','ARI fragen'):null;
 const exit=add('button','tankExit','Tankstand verlassen');
 function leave(){speech.stop();dialog.close()}
 exit.onclick=leave;
 if(hint)hint.onclick=()=>report(rescueHint(!seen('c2')?'c2':seen('c3')?'c4':'c3'),'ari');
 function report(text,role='suit',read=true){
  status.textContent=(role==='ari'?'ARI · ':'')+text;
  status.dataset.role=role;
  if(read)speech.speak(text,role==='ari'?'ari':'suit')
 }
 let fault='',flowStart=null,last=-100;
 function controls(){
  valves.forEach(refresh=>refresh());
  action.hidden=seen('c4');
  if(hint)hint.hidden=seen('c4');
  action.textContent=s.pumping?'Hebel zurück':seen('c3')?'Hebel ziehen':'Test';
  action.dataset.phase=seen('c3')?'lever':'test'
 }
 function reject(type,text){
  fault=type;tone(113,.16);report(text,'fault');paint()
 }
 action.onclick=()=>{
  if(seen('c4'))return;
  if(s.pumping){
   if(flowStart!==null){finishFlow();paint();return}
   leave();return lever()
  }
  if(seen('c3')){
   lever(true);controls();
   if(!reduced&&glass.isConnected){
    flowStart=performance.now();action.textContent='Überspringen';
    if(hint)hint.hidden=true;
    report('Die MÖWE tankt. Der Rücklauf ist dicht.')
   }else finishFlow();
   paint();return
  }
  if(!s.send||!s.backflow)return reject('empty','Wähle für beide Richtungen ein Rohr.');
  if(s.send===2||s.backflow===2)return reject('crack','Die Spur endet am Riss im mittleren Rohr.');
  if(s.send===s.backflow)return reject('same','Zwei Richtungen brauchen zwei verschiedene Rohre.');
  if(!seen('c2'))return reject('stern','Die Pfeile am Heck der MÖWE fehlen mir noch.');
  if(s.send!==3)return reject('reverse','Die Spur läuft rückwärts. Ich habe die Leitungen vertauscht.');
  if(complete('c3')){
   fault='';controls();report('Beide Leitungen sind dicht. Der gelbe Hebel ist frei.');paint()
  }
 };
 function finishFlow(){
  flowStart=null;controls();tone(890,.14);report(leverStatus())
 }
 function paint(t=globalThis.performance?.now()||0){
  if(flowStart!==null&&t-flowStart>=3400)finishFlow();
  const fill=flowStart!==null?Math.max(0,(t-flowStart)/3400):Number(!!s.pumping||seen('c4'));
  const pct=Math.floor(fill*100)+'%';
  if(level.style.width!==pct){level.style.width=pct;reading.textContent='MÖWE · '+pct}
  drawFuelGlass(glass.getContext('2d'),reduced?0:t,fault,flowStart!==null,reduced)
 }
 function frame(t){
  if(!glass.isConnected||!dialog.open||dialog.className!=='tankBoard')return;
  if(t-last>32){last=t;paint(t)}
  requestAnimationFrame(frame)
 }
 controls();
 report(seen('c3')?leverStatus():!seen('c2')?'Das mittlere Rohr ist gerissen. Am Heck der MÖWE sind die Pfeile.':
  'Die Pfeile vom Heck stehen im Logbuch. Das mittlere Rohr hat einen Riss.','suit',false);
 dialog.showModal();dialog.scrollTop=0;paint();
 if(!reduced&&glass.isConnected&&!seen('c4'))requestAnimationFrame(frame)
}
function drawValve(g,i){
 g.translate(210,210);
 const metal=g.createLinearGradient(-84,-176,84,176);
 const colors=i?['#fff2bc','#ffb433','#bd551b','#803221','#ff9a34']:['#c4fff3','#3cdbcf','#158c9d','#19516c','#35bbbd'];
 colors.forEach((c,j)=>metal.addColorStop(j/4,c));
 function disk(r,col){
  g.fillStyle=col;g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.fill()
 }
 function cast(wheelWidth,spokeWidth,col){
  g.strokeStyle=col;g.lineWidth=wheelWidth;
  g.beginPath();g.arc(0,0,159,0,2*Math.PI);g.stroke();
  g.lineWidth=spokeWidth;
  for(let n=0;n<3;n++){
   g.rotate(Math.PI*2/3);
   g.beginPath();g.moveTo(0,0);g.lineTo(0,-153);g.stroke()
  }
 }
 g.save();g.translate(0,11);cast(55,56,'#060719');g.restore();
 cast(54,56,'#0c0b1c');cast(45,46,colors[3]);cast(38,38,metal);
 g.save();g.translate(-3,-6);cast(5,6,'#ffffdf84');g.restore();
 for(let n=0;n<12;n++){
  g.rotate(Math.PI/6);g.fillStyle='#0a10254d';
  for(let k=-1;k<=1;k++)g.fillRect(k*7-1,-176,3,33)
 }
 g.fillStyle='#fff7d4';g.beginPath();g.moveTo(0,-197);g.lineTo(21,-155);g.lineTo(-21,-155);g.fill();
 disk(68,'#080818');disk(62,metal);disk(50,'#282337');disk(42,'#0a0b1b');
 g.beginPath();
 for(let j=0;j<6;j++)g.lineTo(34*Math.cos(j*Math.PI/3),34*Math.sin(j*Math.PI/3));
 g.closePath();g.fillStyle='#afa8ac';g.fill();g.strokeStyle='#e6d6c6';g.lineWidth=4;g.stroke();
 disk(20,'#51495c');disk(15,'#282038')
}
// Sight glasses and number plates are registered to the 1962 x 801 artwork.
function drawFuelGlass(g,t,fault,flow,reduced){
 g.clearRect(0,0,580,610);
 for(let n=1;n<=3;n++){
  const x=290+(n-2)*192,dir=tubeDirection(n);
  const selected=s.send===n||s.backflow===n;
  const failed=selected&&(fault==='reverse'||fault==='same'||(fault==='crack'&&n===2));
  const color=failed||n===2?'#ff633e':dir<0?'#ffb23f':'#65ffed';
  const lit=reduced||tubePulse(n,t);
  g.save();g.translate(x,0);
  g.fillStyle='#0b0c1e';g.fillRect(-65,8,130,72);
  g.strokeStyle='#827082';g.lineWidth=4;g.strokeRect(-65,8,130,72);
  g.fillStyle=color;g.shadowColor=color;g.shadowBlur=lit?16:0;
  for(let k=0;k<n;k++)g.fillRect((k-(n-1)/2)*29-7,23,14,42);
  g.shadowBlur=0;g.save();g.beginPath();g.rect(-48,149,96,307);g.clip();
  if(selected||dir){
   const shine=g.createLinearGradient(-50,0,50,0);
   shine.addColorStop(0,color+'58');shine.addColorStop(.35,color+'0f');shine.addColorStop(1,color+'61');
   g.fillStyle=shine;g.fillRect(-48,149,96,307)
  }
  if(failed&&fault==='same'){
   g.strokeStyle=color;g.lineWidth=12;
   g.beginPath();g.moveTo(-30,272);g.lineTo(30,332);g.moveTo(30,272);g.lineTo(-30,332);g.stroke()
  }else if(dir||failed||n===2&&selected){
   const d=n===2?(s.send===2?1:-1):dir||1;
   if(n===2){g.beginPath();g.rect(-49,d>0?307:149,98,158);g.clip()}
   if(flow){
    g.fillStyle=color+'85';g.fillRect(-48,149,96,307);
    for(let j=0;j<16;j++){
     g.fillStyle=j%3?'#fffbd9cc':color;
     g.fillRect(-38+j*27%75,302-d*((t*(.13+j%3*.037)+j*53)%330-165),4+j%5,8+j%13)
    }
   }
   const speed=flow ? .27 : (failed||seen('c3')) ? .16 : 0;
   g.strokeStyle=color;g.lineWidth=12;g.shadowColor=color;g.shadowBlur=12;
   for(let j=-2;j<=2;j++){
    const y=302+j*111-d*(speed?t*speed%111:0);
    g.beginPath();g.moveTo(-26,y+d*13);g.lineTo(0,y-d*13);g.lineTo(26,y+d*13);g.stroke()
   }
  }
  g.restore();
  if(n===2){
   g.strokeStyle=failed?'#fffbdd':'#ff774f';g.lineWidth=6;
   g.beginPath();g.moveTo(-52,348);g.lineTo(-15,319);g.lineTo(-20,308);g.lineTo(20,278);g.lineTo(22,265);g.lineTo(52,229);g.stroke()
  }
  g.fillStyle='#0e0a1a';g.fillRect(-49,549,98,44);
  g.shadowColor=color;g.shadowBlur=lit?19:0;g.fillStyle=lit?color:'#44394a';g.fillRect(-39,558,78,26);
  g.restore()
 }
}
