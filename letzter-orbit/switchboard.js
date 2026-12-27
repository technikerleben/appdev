'use strict';
// Bits 0–2 are the same three circuits stored in the original Chapter II saves.
const circuits=[['Kühlung',2],['Druckpumpe',3],['Navigation',3]];
const activeCircuits=()=>s.online?5:(s.circuits||0);
const circuitLoad=mask=>circuits.reduce((total,[,kw],i)=>total+((mask>>i&1)*kw),0);
function powerHint(){
 if(!(activeCircuits()&1))return 'Schalte die Kühlung ein. Sie muss anbleiben.';
 if(!s.pressure)return 'Schalte die Pumpe ein, bis der Druck stabil ist.';
 if(activeCircuits()&2)return 'Der Druck hält. Schalte die Pumpe wieder aus.';
 return 'Jetzt reicht der Strom für die Navigation.'
}
function switchboard(){
 if(!s.grounded)return say(prefs.hints?'Am Triebwerk fehlt das Kupferband. Solange es dort funkt, bleibt der Strom aus.':'Der Stromverteiler schaltet sofort wieder ab.',prefs.hints);
 quiet();
 const root=$('content');
 root.replaceChildren();dialog.className='powerBoard';
 function add(parent,tag,cls,text=''){
  const el=document.createElement(tag);el.className=cls;el.textContent=text;parent.append(el);return el
 }
 const head=add(root,'div','powerHead');
 add(head,'h2','','MÖWE · Notstrom');
 const meter=add(head,'div','powerMeter'),watts=add(meter,'span','');
 const bars=Array.from({length:5},()=>add(meter,'i',''));
 const pressure=add(head,'span','pressure');
 const panel=add(root,'div','powerPlate'),canvas=add(panel,'canvas','');
 canvas.width=1962;canvas.height=802;canvas.setAttribute('aria-hidden','true');
 const switches=circuits.map(([name,kw],i)=>{
  const button=add(panel,'button','breaker',name);
  button.style.top=((circuitY(i)-100)/8.02)+'%';
  button.setAttribute('aria-label',name+', '+kw+' Kilowatt');
  button.onclick=()=>flip(i);
  return button
 });
 const foot=add(root,'div','powerFoot'),report=add(foot,'div','powerReport');
 report.setAttribute('role','status');report.setAttribute('aria-atomic','true');
 const help=prefs.hints?add(foot,'button','powerHelp','ARI fragen'):null;
 if(help)help.onclick=()=>message(powerHint(),'ari');
 const close=add(foot,'button','powerClose','Zum Hangar');
 close.onclick=()=>{speech.stop();dialog.close()};
 function message(text,role='suit',read=true){
  report.textContent=(role==='ari'?'ARI · ':'')+text;
  report.dataset.role=role;
  if(read)speech.speak(text,role)
 }
 function update(){
  const mask=activeCircuits(),load=circuitLoad(mask);
  watts.textContent=load+' / 5 kW';
  bars.forEach((bar,i)=>bar.className=i<load?(i<2?'cool':'aux'):'');
  pressure.textContent=s.pressure?'Druck stabil':'Kein Druck';
  pressure.dataset.ready=String(!!s.pressure);
  switches.forEach((button,i)=>{
   const on=!!(mask&1<<i);
   button.setAttribute('aria-pressed',String(on));
   button.dataset.rating=circuits[i][1]+' kW · '+(on?'AN':'AUS');
   button.disabled=!!s.online
  });
  if(help)help.hidden=!!s.online;
  close.classList.toggle('ready',!!s.online)
 }
 function reject(i,reason){
  tone(108,.13);message(reason);animate(i,true)
 }
 function flip(i){
  if(s.online||!dialog.open)return;
  const next=activeCircuits()^(1<<i);
  if((next&6)&&!(next&1))return reject(i,'Zu heiß. Ohne Kühlung schaltet der Verteiler ab.');
  if(circuitLoad(next)>5)return reject(i,'Das wären 8 kW. Mehr als 5 liefert die Batterie nicht.');
  if((next&4)&&!s.pressure)return reject(i,'Die Lenkung hat noch keinen Druck.');
  s.circuits=next;
  if(next===3){s.pressure=true;record('pressure')}
  if(next===5){
   s.online=true;record('online');ui();
   message('Die MÖWE hat wieder Strom. Und ich noch alle zehn Finger.');
   close.focus?.()
  }else{
   save();
   const line=next===3?'Der Druck ist stabil.':i===1?'Die Pumpe ist aus. Der Druck hält.':
    next===1?'Die Kühlung läuft.':'Die Kühlung ist aus.';
   message(line)
  }
  tone(s.online?1010:360+i*165,s.online?0.3:0.1);
  update();animate(i,false)
 }
 // Cancel an unfinished throw on a second tap. The saved state is always authoritative.
 let motion=0;
 function animate(index,blocked){
  const token=++motion,reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  let start;
  function step(t){
   if(token!==motion||!dialog.open||dialog.className!=='powerBoard'||!canvas.isConnected)return;
   start??=t;
   const f=Math.min(1,(t-start)/(blocked?300:380));
   drawSwitchboard(canvas,activeCircuits(),index,f,blocked);
   if(f<1)requestAnimationFrame(step)
  }
  if(reduced||!canvas.isConnected)drawSwitchboard(canvas,activeCircuits());
  else requestAnimationFrame(step)
 }
 update();
 message(s.online?'Die Fähre hat Strom. Ich lasse die Schalter so.':
  s.pressure?'Der Druck ist stabil.': 'Drei Schalter. Fünf Kilowatt. Das kriege ich hin.','suit',false);
 drawSwitchboard(canvas,activeCircuits());
 dialog.showModal();dialog.scrollTop=0
}

// Coordinates refer to the painted 1962 × 802 front plate. A whole row is a single touch target.
const circuitY=i=>199+i*206;
function drawSwitchboard(canvas,mask,changed=-1,progress=1,blocked=false){
 const g=canvas.getContext('2d');
 g.clearRect(0,0,canvas.width,canvas.height);
 for(let i=0;i<3;i++){
  const on=!!(mask&1<<i),f=i===changed?progress:1;
  const bounce=blocked&&f<1;
  const turn=bounce?0.38*Math.sin(f*Math.PI):f*f*(3-2*f);
  const position=bounce?(on?1-turn:turn):(on?turn:1-turn);
  g.save();g.translate(0,circuitY(i));
  const light=on?'#76fff0':'#bcb6ca';
  drawCircuitIcon(g,i,bounce?'#ff7b55':light);
  if(on||f<1)lightCircuit(g,bounce?'#ff4020':'#ff9b24',bounce?turn*1.7:position);
  drawRocker(g,position,bounce);
  g.restore()
 }
}
function drawCircuitIcon(g,i,color){
 g.save();g.translate(282,0);g.lineWidth=7;g.strokeStyle=color;g.lineCap='round';g.lineJoin='round';
 g.beginPath();
 if(i===0){
  for(let n=0;n<6;n++){
   const angle=n*Math.PI/3,c=Math.cos(angle),sine=Math.sin(angle);
   g.moveTo(0,0);g.lineTo(38*sine,-38*c);
   g.moveTo(28*sine-11*c,-28*c-11*sine);g.lineTo(18*sine,-18*c);g.lineTo(28*sine+11*c,-28*c+11*sine)
  }
 }else if(i===1){
  g.arc(0,1,33,Math.PI*.78,Math.PI*2.22);g.moveTo(-23,25);g.lineTo(23,25);
  g.moveTo(-3,6);g.lineTo(17,-14);
  for(let n=-1;n<=1;n++){g.moveTo(n*22,n?-16:-26);g.lineTo(n*18,n?-12:-20)}
 }else{
  g.moveTo(-33,26);g.lineTo(0,-36);g.lineTo(33,26);g.lineTo(0,12);g.closePath();
  g.moveTo(0,-32);g.lineTo(0,9)
 }
 g.stroke();g.restore()
}
function lightCircuit(g,col,level){
 g.save();g.globalAlpha=level;g.globalCompositeOperation='screen';
 const bloom=g.createLinearGradient(0,-54,0,54);
 for(const [at,alpha] of [[0,'00'],[.25,'4a'],[.5,'ff'],[.75,'4a'],[1,'00']])bloom.addColorStop(at,col+alpha);
 g.fillStyle=bloom;g.fillRect(851,-54,395,108);
 g.shadowColor=col;g.shadowBlur=18;g.strokeStyle=col;g.lineWidth=9;
 for(const dir of [-1,1]){
  g.beginPath();g.moveTo(1392,dir*17);g.lineTo(1438,dir*17);g.moveTo(1474,dir*17);g.lineTo(1506,dir*17);g.lineTo(1518,dir*35);g.stroke()
 }
 g.strokeStyle='#ffeca3';g.lineWidth=5;g.beginPath();g.moveTo(889,0);g.lineTo(956,0);
 for(let n=0;n<47;n++)g.lineTo(957+n*4,n%2?10:-10);
 g.lineTo(1145,0);g.lineTo(1208,0);g.stroke();
 g.restore()
}
function drawRocker(g,amount,fault){
 g.save();g.translate(1629,-3);
 const color=fault?'#ff5b36':amount>.5?'#5cffe3':'#aaa1a0';
 function metal(y,h,stops){
  const grad=g.createLinearGradient(0,y,0,y+h);
  stops.forEach((c,i)=>grad.addColorStop(i/(stops.length-1),c));
  return grad
 }
 function bevel(x,y,w,h,cut,paint){
  g.fillStyle=paint;g.beginPath();
  for(const [dx,dy] of [[cut,0],[w-cut,0],[w,cut],[w,h-cut],[w-cut,h],[cut,h],[0,h-cut],[0,cut]])g.lineTo(x+dx,y+dy);
  g.closePath();g.fill()
 }
 bevel(-68,-69,136,138,10,'#060617');
 bevel(-64,-65,128,130,9,metal(-65,130,['#e7c7ae','#705975','#302e49','#857d83']));
 bevel(-60,-61,120,122,8,'#0e0d1d');
 const offset=amount*2-1;
 const top=-54-offset*4,bottom=54-offset*4,mid=-offset*8;
 bevel(-51,top,102,bottom-top,6,metal(top,bottom-top,['#9b95a1','#343046','#1b162b']));
 bevel(-47,top+4,94,mid-top-4,5,metal(top,mid-top,['#5c586b','#3e394e','#2a253a']));
 bevel(-47,mid+1,94,bottom-mid-6,5,metal(mid,bottom-mid,['#191729','#383247','#574b61']));
 g.fillStyle='#100c1e';g.fillRect(-43,mid-3,86,6);
 g.fillStyle='#96879b';g.fillRect(-40,mid+3,80,2);
 g.fillStyle=amount>.5?color:'#ddd5ca';g.fillRect(-3,(top+mid)/2-9,6,18);
 g.lineWidth=5;g.strokeStyle=amount>.5?'#958898':'#fff0d6';g.beginPath();g.arc(0,(mid+bottom)/2,9,0,Math.PI*2);g.stroke();
 g.fillStyle='#070817';g.fillRect(-78,-32,12,64);
 g.fillStyle=color;g.shadowColor=color;g.shadowBlur=fault||amount>.5?14:0;g.fillRect(-76,14-44*amount,8,16);
 g.restore()
}
