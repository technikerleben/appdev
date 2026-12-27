'use strict';
// The same two items are used in the inventory, the close-up and the transport.
function stretcher(item){
 if(seen('a3'))return rollBed(false);
 quiet();
 const root=$('content'),reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 root.replaceChildren();dialog.className='cotBoard';
 function add(tag,cls,text='',parent=root){
  const node=document.createElement(tag);node.className=cls;node.textContent=text;parent.append(node);return node
 }
 const mounted=id=>seen('a3')||s.fitFirst===id;
 const parts=[
  {id:'splint',name:'Beinschiene',socket:'Polster',info:'Zwei Gurte passen in die Aussparung im Polster.',step:'a2'},
  {id:'rail',name:'Haltegriff',socket:'Fußende',info:'Am Fußende sitzen zwei Ösen für die Krallen.',step:'a1'}
 ];
 let selected=parts.find(p=>p.id===item&&has(item))?.id||'';
 add('h2','cotHeading','Rettungsliege');
 const lock=add('span','cotLock'),scene=add('div','cotScene');
 const canvas=add('canvas','','',scene);
 canvas.width=1962;canvas.height=801;canvas.setAttribute('aria-hidden','true');
 const status=add('p','cotReport');
 status.setAttribute('role','status');status.setAttribute('aria-atomic','true');
 const bar=add('div','cotTools');
 for(const part of parts){
  const target=part.target=add('button','cotSocket',part.socket,scene);
  target.setAttribute('aria-label',part.socket);
  target.dataset.socket=part.id;
  target.onclick=()=>place(part);
  const pick=part.pick=add('button','cotPart',part.name,bar);
  pick.append(itemArt(part.id));
  pick.onclick=()=>{
   if(mounted(part.id))return;
   if(!has(part.id))return report(part.id==='rail'?'Mir fehlt der Griff mit den beiden Krallen.':'Die kurze Beinschiene fehlt mir noch.');
   select(selected===part.id?'':part.id)
  };
  enableDrag(pick,part)
 }
 const go=add('button','cotGo','Zur Schleuse schieben',bar);
 const hint=prefs.hints?add('button','cotHelp','ARI fragen',bar):null;
 const exit=add('button','cotExit','Zurück',bar);
 function close(){speech.stop();dialog.close()}
 exit.onclick=close;
 go.onclick=()=>{if(seen('a3')){close();rollBed(false)}};
 if(hint)hint.onclick=()=>{
  const part=parts.find(p=>p.id===selected)||parts.find(p=>has(p.id))||parts.find(p=>!mounted(p.id));
  if(!part)return;
  report(!has(part.id)?rescueHint(part.step):part.id==='rail'?'Setze den Haltegriff rechts an die beiden Ösen.':'Lege die Beinschiene auf das rechte Polster.','ari')
 };
 function report(text,role='suit',read=true){
  status.dataset.role=role;status.textContent=(role==='ari'?'ARI · ':'')+text;
  if(read)speech.speak(text,role==='ari'?'ari':'suit')
 }
 function prompt(){
  if(selected)return 'Wohin passt '+(selected==='rail'?'der Haltegriff?':'die Beinschiene?');
  if(seen('a3')||!parts.some(p=>has(p.id)))return bedStatus();
  return 'Wähle ein Teil und tippe auf die passende Stelle an der Liege.'
 }
 function select(id){
  selected=id;update();report(prompt(),'suit',false);paint()
 }
 function update(){
  lock.textContent=seen('a3')?'Rollen frei':'Rollen blockiert';
  lock.dataset.ready=String(seen('a3'));
  for(const {id,pick,target,name} of parts){
   const done=mounted(id),state=done?'Montiert':has(id)?'Im Gepäck':'Fehlt';
   pick.dataset.state=state;pick.disabled=done;
   pick.setAttribute('aria-label',name+', '+state);
   pick.setAttribute('aria-pressed',String(selected===id));
   target.disabled=done;
   target.dataset.active=String(!!selected&&prefs.hints)
  }
  go.hidden=!seen('a3');
  if(hint)hint.hidden=seen('a3')
 }
 function place(part){
  if(mounted(part.id))return;
  if(!selected)return report(part.info);
  if(selected!==part.id){
   tone(113,.1);
   return report(selected==='rail'?'Die Krallen finden im Polster keinen Halt.':'Die Schiene braucht eine flache Auflage.','fault')
  }
  if(!has(selected))return;
  if(!s.fitFirst){
   remove(selected);remember('fitFirst',selected);tone(415,.1)
  }else if(!complete('a3'))return;
  selected='';update();report(bedStatus());animate(part.id);
  if(seen('a3'))go.focus?.()
 }
 // Tap and keyboard operation remain available even without pointer capture.
 function enableDrag(pick,part){
  let drag=null;
  pick.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0||!has(part.id)||!pick.setPointerCapture)return;
   drag={x:e.clientX,y:e.clientY};pick.setPointerCapture(e.pointerId)
  };
  pick.onpointermove=e=>{
   if(!drag||!e.isPrimary)return;
   if(!drag.icon){
    if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7)return;
    select(part.id);
    drag.icon=itemArt(part.id);drag.icon.className='cotDrag';scene.append(drag.icon)
   }
   const rect=scene.getBoundingClientRect();
   drag.icon.style.left=(e.clientX-rect.left)+'px';
   drag.icon.style.top=(e.clientY-rect.top)+'px'
  };
  pick.onpointercancel=()=>{drag?.icon?.remove();drag=null};
  pick.onpointerup=e=>{
   if(!drag||!e.isPrimary)return;
   const moved=!!drag.icon;pick.onpointercancel();
   if(!moved)return;
   // Pointer capture sends the synthetic click back to the source button.
   pick.addEventListener('click',cancel,{once:true,capture:true});
   function cancel(ev){ev.stopImmediatePropagation()}
   setTimeout(()=>pick.removeEventListener('click',cancel,true),0);
   const target=parts.find(p=>{
    const r=p.target.getBoundingClientRect();
    return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom
   });
   if(target)place(target)
  }
 }
 let serial=0;
 function paint(id='',f=1){
  drawCotDetail(canvas.getContext('2d'),mounted('rail'),mounted('splint'),id,f)
 }
 function animate(id){
  const token=++serial;
  if(reduced||!canvas.isConnected)return paint();
  let start;
  function step(now){
   if(!canvas.isConnected||!dialog.open||token!==serial)return;
   start??=now;
   const f=Math.min(1,(now-start)/(seen('a3')?780:370));
   paint(id,f);
   if(f<1)requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
 }
 update();report(prompt(),'suit',false);paint();
 equipment.onReady(()=>{if(canvas.isConnected)paint()});
 dialog.showModal();dialog.scrollTop=0
}

// Coordinates on the 1962 x 801 medical bay plate.
function drawCotDetail(g,grip,brace,moving='',f=1){
 g.clearRect(0,0,1962,801);
 const ready=grip&&brace;
 const clamp=x=>Math.min(1,Math.max(0,x));
 const travel=(1-clamp(f*(ready?2.1:1)))**3;
 const release=ready?clamp((f-.47)/.53):0;
 function stroke(points,color,width){
  g.strokeStyle=color;g.lineWidth=width;g.beginPath();
  for(const [x,y] of points)g.lineTo(x,y);
  g.stroke()
 }
 function light(x,on){
  g.save();g.translate(x,374);
  const col=on?'#63ffe5':'#ff7935';
  g.shadowColor=col;g.shadowBlur=22;
  g.fillStyle=col;
  for(let n=-2;n<=2;n++)g.fillRect(n*16-6,-10,12,20);
  g.restore()
 }
 light(302,brace);light(1564,grip);
 // Rubber-lined cradle and two quick-release buckles.
 g.save();g.translate(1377,206);
 g.fillStyle='#0a1a2e82';g.fillRect(-182,-29,360,76);
 g.setLineDash([17,11]);
 stroke([[-174,-24],[170,-24],[179,41],[-170,41],[-174,-24]],'#ffe0a2',5);
 g.setLineDash([]);
 for(const x of [-58,81]){
  if(brace){
   g.fillStyle='#332035';g.fillRect(x-20,12,40,67);
   g.fillStyle='#c45d25';g.fillRect(x-14,12,28,64);
   g.fillStyle='#ffae4d';g.fillRect(x-10,15,4,55)
  }else{
   g.fillStyle='#142231';g.fillRect(x-19,34,38,53)
  }
  g.fillStyle='#a5a7a5';g.fillRect(x-16,46,32,28);
  g.fillStyle=brace?'#65ffdc':'#222437';g.fillRect(x-12,53,24,14)
 }
 if(brace){
  const dy=moving==='splint'?travel*137:0;
  g.save();g.translate(0,-dy);
  g.scale(1,.63);g.rotate(1.11);gear(g,'splint',-114,-164,228,328);g.restore()
 }
 g.restore();
 for(const y of [187,354]){
  g.fillStyle='#17172a';g.fillRect(1639,y-23,64,46);
  g.fillStyle='#c1a993';g.fillRect(1643,y-19,56,38);
  g.fillStyle='#302733';g.fillRect(1650,y-13,42,26);
  g.fillStyle='#ffba5e';g.fillRect(1656,y-5,30,10)
 }
 if(grip){
  g.save();g.translate(1735+(moving==='rail'?travel*132:0),271);
  g.rotate(Math.PI/2);gear(g,'rail',-108,-82,216,164);g.restore()
 }
 // Brake shoes swing up about the axle bolts once both parts have latched.
 for(const side of [-1,1]){
  g.save();g.translate(side<0?435:1437,694);g.scale(side,1);
  g.rotate(-release*1.03);
  const arm=[[0,0],[56,-5],[92,32],[130,32]];
  stroke(arm,'#140f21',32);stroke(arm,'#736077',23);stroke(arm,'#c9b2a1',9);
  g.fillStyle='#130f22';g.fillRect(77,14,76,43);
  g.fillStyle=ready&&release>.8?'#22bcae':'#d35320';g.fillRect(81,18,68,31);
  g.fillStyle=ready&&release>.8?'#affff0':'#ffb35a';g.fillRect(81,18,68,5);
  for(let n=0;n<4;n++)stroke([[91+n*15,27],[87+n*15,43]],'#291e32',6);
  for(const [r,c] of [[20,'#201927'],[15,'#d7c2b9'],[9,'#675773']]){
   g.fillStyle=c;g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.fill()
  }
  g.restore()
 }
}
