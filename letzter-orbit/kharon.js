'use strict';
// The orange flight recorder and the emergency radio in capsule 07 are independent.
Object.assign(records,{
 silent:['Sender aus','Die orange Lampe ist aus. Unter den Steinen blitzt es weiter. Der Funk von Kapsel 07 läuft noch.'],
 trial:['Klopfprobe','Mit dem Multitool kann ich auf den Fels klopfen. Der Scanner zeichnet vier Takte auf.'],
 counterbeat:['Gegentakt','Bei jedem Schlag bleiben die Pilze dunkel. In jeder Pause leuchten sie. Ein Schlag im vierten Takt genügt für das alte Lichtsignal der KEPLER.'],
 watch:['Blick zurück','Enna richtet beim Start die Außenkamera der MÖWE auf die Schlucht. Wir sehen uns die Bilder an, sobald alle in Sicherheit sind.'],
 forward:['Blick voraus','Die Kamera bleibt auf die Flugbahn gerichtet. Wir nehmen die Messung im Anzug mit.']
});
const kharonReady=()=>singleTrip||has('core')||s.installed;
const recordingChoice=()=>seen('watch')||seen('forward');
const initialBeats='1110';
const replyBeats=pattern=>Array.from(pattern,b=>b==='1'?'0':'1').join('');
function rockKnock(){
 tone(136,.12,.08);tone(690,.026,.025)
}
function recorderSignal(){
 if(seen('silent'))return rockTest();
 popup('Flugschreiber / Sender',[
  ['suit',singleTrip?'Die Lampe blinkt immer noch.':'Der Chip ist draußen. Warum blinkt die Lampe noch?'],
  ['ari','Eigene Batterie. Ich kann den Sender ausschalten. Der Funk von Sieben bleibt an.'],
  ['suit',seen('growth')?'Dann müssten die Pilze auf der Hochebene aufhören zu blinken.':'Die Lichter im Fels blinken im gleichen Takt. Mal sehen, was die machen.']
 ],[['Sender abschalten',()=>{
  record('silent');tone(160,.18);ui();
  say('Die Lampe ist aus. Aber unter den Steinen leuchtet es weiter. Ich könnte die Pilze am Ufer untersuchen.')
 }]],'Weitergehen')
}
function rockTest(){
 if(seen('counterbeat'))return cameraTalk();
 if(seen('trial'))return beatPanel();
 const charged=s.energy>=15;
 popup('Silberschlucht / Licht im Fels',[
  ['ari','Der Sender ist aus. Die Schirmpilze am Ufer blinken weiter.'],
  ['suit','Wenn ich den Fuß aufsetze, gehen ein paar davon aus.'],
  [singleTrip&&!seen('s1')?'ari':'enna','Klopf mal mit dem Griff vom Multitool. Kriegst du die Pilze dazu, wie der Sender zu blinken? Dreimal Licht, dann dunkel.'],
  ['ari',charged?'Ich brauche 15 % Akku für die Aufnahme. Danach kannst du so oft klopfen, wie du willst.':singleTrip?'Für die Aufnahme brauche ich 15 % Akku. In 03 kannst du aufladen.':'Für die Aufnahme brauche ich 15 % Akku. An den Flaschen neben Kapsel 07 kannst du aufladen.']
 ],charged?[['Messung starten · 15 % Akku',()=>{
  s.energy-=15;record('trial');s.knocks=initialBeats;ui();beatPanel()
 }]]:[],'Später')
}
// Store the draft separately. An edited rhythm must never display a stale result.
function beatPanel(){
 quiet();
 const c=$('content');c.replaceChildren();dialog.className='beats';
 function add(parent,tag,cls,label){
  const node=document.createElement(tag);node.className=cls;node.textContent=label;parent.append(node);return node
 }
 function button(parent,label,fn,cls=''){
  const b=add(parent,'button',cls,label);b.onclick=fn;return b
 }
 const head=add(c,'div','beatHeader','');
 add(head,'h2','','Die Klopfprobe');
 add(head,'span','','Sender aus');
 add(c,'p','beatTask','Die Pilze sollen genauso blinken wie der Sender vor dem Abschalten. Tippe auf die vier Tasten, um Schläge und Pausen zu setzen.');
 const board=add(c,'div','beatBoard','');
 function row(label){const r=add(board,'div','beatRow','');add(r,'span','beatLabel',label);return r}
 const goal=row('Ziel'),input=row('Multitool'),output=row('Pilze');
 const status=add(c,'p','beatStatus','');status.setAttribute('role','status');
 const foot=add(c,'div','beatFoot','');
 const pads=[],lights=[];
 let draft=typeof s.knocks==='string'&&/^[01]{4}$/.test(s.knocks)?s.knocks:initialBeats;
 for(let i=0;i<4;i++){
  const lit=initialBeats[i]==='1';
  add(goal,'span',lit?'lit':'',lit?'Licht':'Dunkel');
  const pad=button(input,'',()=>{
   if(seen('counterbeat'))return;
   draft=draft.slice(0,i)+(draft[i]==='1'?'0':'1')+draft.slice(i+1);
   s.knocks=draft;save();tone(draft[i]==='1'?190:110,.06);paint()
  });
  pads.push(pad);lights.push(add(output,'span','',''))
 }
 const test=button(foot,'Klopfen',()=>{
  if(seen('counterbeat')){dialog.close();return cameraTalk()}
  if(draft==='0000'){status.textContent='Ganz still. Setze mindestens einen Schlag.';return}
  s.lastKnocks=draft;
  if(replyBeats(draft)===initialBeats){record('counterbeat');effects.cue('spur')}
  save();paint(true)
 },'beatTest');
 if(prefs.hints)button(foot,'ARI fragen',()=>{if(!seen('counterbeat'))status.textContent='Schau dir eine Spalte an. Was machen die Pilze, wenn du dort klopfst? Und was in einer Pause?'});
 button(foot,'Zur Schlucht',()=>{dialog.close();ui()});
 let sequence=0;
 function paint(replay=false){
  const take=++sequence;
  const result=s.lastKnocks===draft?replyBeats(draft):'';
  const solved=seen('counterbeat');
  for(let i=0;i<4;i++){
   const hit=draft[i]==='1',light=result[i]==='1';
   pads[i].textContent=(i+1)+' · '+(hit?'Klopf':'Pause');
   pads[i].setAttribute('aria-pressed',String(hit));pads[i].disabled=solved;
   lights[i].className=light?'lit':'';
   lights[i].textContent=result?(light?'Licht':'Dunkel'):'–';
   // Interrupt a previous run immediately when a pad changes.
   for(const node of [pads[i],lights[i]])node.getAnimations?.().forEach(animation=>animation.cancel());
   if(replay&&hit)globalThis.setTimeout?.(()=>{
    if(take===sequence&&dialog.open&&dialog.className==='beats'&&c.children[0]===head){
     rockKnock()
    }
   },i*320);
   if(replay&&!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
    const delay=i*320;
    pads[i].animate([{backgroundColor:hit?'#de8144':'#4b536b'},{}],{delay,duration:260});
    lights[i].animate([{opacity:0},{opacity:1}],{delay:delay+100,duration:180,fill:'backwards'})
   }
  }
  test.textContent=solved?singleTrip?'Probe sichern':'Crew anfunken':'Klopfen';
  status.textContent=solved?'Dreimal Licht. Dann dunkel. Genau wie der Sender.':result?'Vergleiche das Licht der Pilze mit dem Ziel. Du kannst dein Muster ändern.':'Bereit. Du bestimmst das Muster. ARI hält den Takt.'
 }
 paint();if(!dialog.open)dialog.showModal();dialog.scrollTop=0
}
function cameraTalk(){
 if(singleTrip&&s.room!=='pit')return popup('Kharon IV / Aufnahme','Die vier Takte sind im Anzug gespeichert.');
 if(recordingChoice())return popup('Kharon IV / Aufnahme',records.counterbeat[1]+'|'+records[seen('watch')?'watch':'forward'][1],[],singleTrip?'Zum Cockpit':'Zur Schlucht');
 function choose(id){
  record(id);ui();
  popup('MÖWE / Außenkamera',id==='watch'?
   [['enna','Ich drehe die Kamera beim Abheben nach hinten. Mal sehen, wie weit das Leuchten reicht.'],['radio','Und ich schaue nach vorn. Für uns alle drei.']]:
   [['radio','Danke. Die Trümmer vor uns reichen mir als Überraschung.'],['enna','Heb die Aufnahme auf. Ich möchte sie mir oben noch einmal anhören.']],[],singleTrip?'Zum Cockpit':'Zur Schlucht')
 }
 popup('Funk / Der vierte Takt',[
  ['suit','Ich klopfe einmal. Die Pilze leuchten dreimal. Immer in meinen Pausen.'],
  ['radio','Pack den Scanner ein. Ich will hier weg.'],
  ['enna','Warte. Ich kann die Kamera der MÖWE beim Start auf die Schlucht richten.'],
  ['radio','Mit dem ganzen Schrott da oben hätte ich die Kamera lieber vorn.']
 ],[['Enna · Die Schlucht filmen',()=>choose('watch')],['Jona · Nach vorn schauen',()=>choose('forward')]],'Später entscheiden')
}
