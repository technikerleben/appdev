'use strict';
const verbs={go:'Gehe zu',look:'Ansehen',take:'Nimm',open:'Öffne',close:'Schließe',use:'Benutze',talk:'Rede mit',push:'Drücke',pull:'Ziehe'};
const rooms={...decks,land:'Absturzstelle',pod:'Kapsel 03',ridge:'Hochebene',canyon:'Silberschlucht',bridge:'Wracksteg',hangar:'Hangar'};
const items={
 cable:['Kupferband','Ein flaches Band aus Kupfer. Damit kann ich das Triebwerk wieder mit der Hülle verbinden.'],
 core:['Speicherchip','Der Chip zeigt, wo unser Schiff entlangfliegt. Er passt ins Cockpit der MÖWE.'],
 tool:['Multitool','Schere, Zange, Schraubendreher. Mit der Schere bin ich richtig gut.'],
 scanner:['Scanner','Der Scanner kann sich einen Funkkanal merken. Ich sollte ihn ans Radar in der Kapsel halten.'],
 rod:['Teleskopstab','Wenn ich ihn ausziehe, reicht er bis zur Mastspitze. Mir fehlt noch eine Leine.'],
 cord:['Fallschirmleine','Die hält selbst eine Kapsel. Ein Antennenmast dürfte kein Problem sein.'],
 hose:['Druckschlauch','Der rote Schlauch von der Außenwand passt an den Sauerstoffgenerator.'],
 boom:['Antennenstütze','Teleskopstab mit zwei Spannleinen. Damit lässt sich der Mast aufrichten.']
};
for(const [id,description] of Object.entries(rescueItems))items[id]=[plan.objects[id],description];
if(singleTrip)oneTrip.setup();
const storage=singleTrip?'letzter-orbit.einflug.1':'letzter-orbit.1',fresh=()=>({room:'land',air:38,energy:65,log:[],bag:['tool','scanner'],pump:false,cuff:false,caseOpen:false,spareOpen:false,mast:false,tuned:false,done:false,x:182,y:174,face:1});
let s=fresh(),persistent=true,returning=false,flight=null;
// Compare the entire last snapshot. A paused tab must never overwrite a later save.
let lastSave=null,blocked='',pendingSave=null,writing=false;
function validSave(value){
 return value&&Object.hasOwn(rooms,value.room)&&Array.isArray(value.bag)&&
  value.bag.every(k=>Object.hasOwn(items,k))&&
  [value.x,value.y,value.air].every(Number.isFinite)&&
  (value.log==null||Array.isArray(value.log))&&
  (!value.cargo||loading.valid(value.cargo))&&
  (!value.flight||!singleTrip&&validFlight(value.flight))&&
  (!value.voyage||singleTrip&&oneTrip.valid(value))&&
  (!value.checkpoint||validSave(value.checkpoint))&&(!value.rescueSave||validSave(value.rescueSave))
}
function decodeSave(raw){
 try{const value=JSON.parse(raw);return validSave(value)?value:null}catch{return null}
}
function saveMessage(){
 if(blocked==='conflict')return 'Ein anderer Tab hat den Spielstand geändert. Hier wird nicht mehr gespeichert. Lade die Seite neu, um den gespeicherten Stand zu übernehmen.';
 if(blocked==='damaged')return 'Spielstand nicht lesbar. Das Original bleibt erhalten. Bis zur Wiederherstellung wird nicht gespeichert.';
 return persistent?'Dein Spielstand wird auf diesem Gerät automatisch gespeichert.':'Speichern ist in diesem Browser nicht verfügbar.'
}
function stopWriting(reason){
 blocked=reason;persistent=false;
 const notice=$('saveNotice');
 notice.hidden=false;$('saveText').textContent=saveMessage();
 $('reloadSave').hidden=reason!=='conflict';
 $('recoverSave').hidden=reason!=='damaged'
}
try{
 lastSave=localStorage.getItem(storage)??null;
 if(lastSave!==null){
  const saved=decodeSave(lastSave);
  if(saved){s=saved;returning=true}
  else{stopWriting('damaged');returning=true}
 }
}catch{stopWriting('unavailable')}
migrate();
// A separate preview may seed an empty slot only. Even a cleared ground game wins.
if(!singleTrip&&!returning&&persistent){
 try{
  const old=JSON.parse(localStorage.getItem('letzter-orbit.4'));
  if(old?.started&&validFlight(old)){s.flight=old;returning=true}
 }catch{}
}
$('reloadSave').onclick=()=>location.reload();
$('recoverSave').onclick=()=>{
 if(blocked!=='damaged')return;
 let backup;
 try{backup=decodeSave(localStorage.getItem(storage+'.backup'))}catch{}
 const label=backup?'Sicherung wiederherstellen':'Neues Spiel anlegen';
 popup('Spielstand reparieren',backup?
  'Die letzte lesbare Sicherung führt nach '+(backup.flight?flightRooms[backup.flight.room]:rooms[backup.room])+'. Der beschädigte Stand wird getrennt aufbewahrt.':
  'Es gibt keine lesbare Sicherung. Der beschädigte Stand wird getrennt aufbewahrt. Ein neues Spiel beginnt bei Kapsel 03.',[
  [label,()=>writeSnapshot(JSON.stringify(backup||fresh()),true)]
 ],'Abbrechen')
};
window.addEventListener('storage',e=>{
 if(blocked||e.key!==storage&&e.key!==null)return;
 try{if((localStorage.getItem(storage)??null)!==lastSave)stopWriting('conflict')}
 catch{stopWriting('unavailable')}
});
const person={player:true,x:s.x,y:s.y,face:s.face,dest:null,phase:0,stride:0,act:-1000};
let verb='go',held='',hover='',speechUntil=0,now=0,previous=0,show=false;
const has=id=>s.bag.includes(id),remove=id=>s.bag=s.bag.filter(k=>k!==id);
const world=$('world'),dialog=$('dialog');
function writeSnapshot(raw,recover=false){
 function commit(){
  if(recover?blocked!=='damaged':blocked)return;
  try{
   if((localStorage.getItem(storage)??null)!==lastSave)return stopWriting('conflict');
   if(raw===lastSave)return;
   if(lastSave!==null)localStorage.setItem(storage+(recover?'.damaged':'.backup'),lastSave);
   localStorage.setItem(storage,raw);lastSave=raw;
   if(recover)location.reload()
  }catch{stopWriting('unavailable')}
 }
 // Serialize competing tabs where Web Locks are available. Else compare just before writing.
 const locks=window.navigator?.locks;
 if(!locks)return commit();
 if(writing){if(!recover)pendingSave=raw;return}
 writing=true;
 locks.request(storage,commit).catch(()=>stopWriting('unavailable')).finally(()=>{
  writing=false;
  const next=pendingSave;pendingSave=null;
  if(next&&!blocked)writeSnapshot(next)
 })
}
function save(){
 Object.assign(s,{unified:true,x:person.x,y:person.y,face:person.face});
 if(!blocked)writeSnapshot(JSON.stringify(s))
}
const tone=effects.tone;
function roomSound(){effects.scene(singleTrip&&s.voyage?'':s.room)}
function say(msg,ai=false){
 if(flight)return flight.say(msg,ai);
 if(examining||repairing)return examLines([[ai?'ari':'suit',msg]]);
 const el=$('speech');el.classList.toggle('ai',ai);el.textContent=(ai?'ARI · ':'')+msg;el.hidden=false;
 speechUntil=now+Math.max(3900,msg.length*69);
 speech.speak(msg,ai?'ari':'suit');
}
function quiet(){$('speech').hidden=true;speech.stop()}
dialog.oncancel=speech.stop;
function popup(title,body,options=[],back='Zurück'){
 quiet();
 dialog.className='';const c=$('content');c.replaceChildren();
 function add(tag,txt){let e=document.createElement(tag);e.textContent=txt;c.append(e);return e}
 const conversation=Array.isArray(body);
 add('h2',title);
 if(conversation){
  dialog.className='conversation';
  for(const [role,line] of body){
   const row=add('p',''),label=document.createElement('b');
   label.textContent={suit:'Ich',ari:'ARI',enna:'Enna',radio:'Jona'}[role];
   label.className=role;row.append(label,line)
  }
 }else for(let line of body.split('|'))add('p',line);
 for(let [name,fn] of [...options,[back,null]])add('button',name).onclick=()=>{speech.stop();dialog.close();if(fn)fn()};
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;
 if(conversation){speech.speak(body);return}
 if(title.startsWith('ARI /')||title==='Anzugdiagnose')speech.speak(body,'ari');
 if(title.startsWith('Kapsel 07 /'))speech.speak(body.split('|').slice(0,2).join(' '),'radio');
}
function basicTraining(){
 popup('Kapsel 03 / Grundkurs',[
  ['ari','Druckverlust im Primärkreislauf der Sauerstoffversorgung.'],
  ['suit','ARI, ich bin Sanitäter. Mein Grundkurs in Raumschifftechnik hat sechs Stunden gedauert.'],
  ['ari','Acht.'],
  ['suit','Zwei Stunden gingen für den Beamer drauf. Übersetz mir den Technikkram ab jetzt in menschliche Sprache. Das ist ein Befehl.'],
  ['ari',prefs.hints?'Links am Generator ist ein Schlauch gerissen. Und dein Handschuh hat ein Loch.':'Du verlierst Luft. Ich dachte, das hättest du gern gewusst.'],
  ['suit',prefs.hints?'Danke. Wo ist der Werkzeugkoffer?':'Danke. Die ersten drei Wörter hätten gereicht.']
 ],[],'An die Arbeit')
}
function objective(){
 if(singleTrip&&s.done)return oneTrip.goal();
 if(s.done)return secondGoal();
 if(!s.pump)return 'Der Sauerstoff wird knapp. Repariere den Generator in Kapsel 03.';
 if(!s.cuff)return 'Am Handschuh entweicht Luft. Flicke die Dichtung.';
 if(!s.tuned)return 'Finde heraus, auf welchem Kanal die anderen Kapseln funken.';
 if(!s.mast)return 'Repariere den Funkmast auf der Hochebene.';
 return 'Ruf Kapsel 07 über den Funkmast.'
}
function hint(){
 if(singleTrip&&s.done)return oneTrip.goal(true);
 if(!s.pump)return has('hose')?'Benutze den Druckschlauch mit dem Generator links in der Kapsel.':'Draußen hängen links an Kapsel 03 Schläuche. Löse den roten mit dem Multitool.';
 if(!s.cuff)return 'Öffne den orangefarbenen Werkzeugkoffer auf dem Sitz der Kapsel. Er enthält ein Flickset.';
 if(!s.tuned)return 'Benutze den Scanner aus dem Inventar mit dem Radar der Kapsel.';
 if(!s.mast){
  if(has('boom'))return 'Befestige die Antennenstütze am Funkmast rechts auf der Hochebene.';
  if(!has('cord'))return 'Nimm eine Leine vom Fallschirm rechts an der Absturzstelle.';
  return 'Wähle im Inventar den Teleskopstab und dann die Fallschirmleine. Damit kannst du den Mast abstützen.'
 }
 return s.done?secondGoal(true):'Am Funkmast kannst du den Kanal wählen, den dein Scanner gespeichert hat.'
}
function menu(){
 quiet();
 openBoard((singleTrip?'Ein Flug reicht':s.rescueSave?'III':s.chapter2?'II':'I')+' · '+rooms[s.room],saveMessage(),[
 ...flightOptions(),
 ...oneTrip.switchOption(),
 ['Anzugdisplay',()=>panel()],['Karte',()=>panel('map')],['Logbuch',()=>panel('log')],
 ...(globalThis.openIntro?[['Intro ansehen',()=>openIntro(true)]]:[]),
 ...(!singleTrip&&s.done?[['Funkspruch abspielen',ending]]:[]),
 ['Steuerung',()=>popup('Steuerung','Tippe auf den Boden zum Laufen. Tippe auf die Dinge, um sie zu benutzen. „Ansehen“ und danach ein Ziel zeigt dir Details. Weitere Aktionen findest du unter „Mehr“.|Wähle einen Gegenstand und danach sein Ziel oder einen zweiten Gegenstand. Erneutes Antippen oder Esc hebt die Auswahl auf.|'+(prefs.hints?'„Ziele“ oder die Leertaste zeigt alle erreichbaren Dinge als Tasten. ARI kennt dein Ziel. ':'')+'Verschiebe die Landschaft mit den Pfeilen oder per Wischgeste.|Über die Sauerstoffanzeige oder A öffnest du das Anzugdisplay. Dort findest du Scanner, Karte und Logbuch.|Die Sprechblase oben schaltet Stimmen ein und aus. Der Lautsprecher regelt die Geräusche.')],
 ...(s.rescueSave?[[ 'Kapitel neu starten',()=>popup('Neustart','Zum Handrad im Hangar zurückkehren? Nur der Fortschritt in Kapitel III geht verloren.',[['Neu starten',restartRescue]],'Abbrechen')]]:s.checkpoint?[['Kapitel neu starten',()=>popup('Neustart','Zum ersten Abstieg zurückkehren? Dein Fortschritt in Kapitel II geht verloren.',[['Neu starten',()=>{s=s.checkpoint;person.dest=null;descend()}]],'Abbrechen')]]:[]),
 [s.checkpoint||s.rescueSave?'Ganzes Spiel neu starten':'Kapitel neu starten',()=>popup('Neustart','Den gesamten Spielstand löschen?',[['Neu starten',restartCampaign]],'Abbrechen')]
 ],()=>{show=false;refreshPoints()})
}
$('stats').onclick=()=>panel();$('menu').onclick=menu;$('ari').onclick=ari;
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{say('Vollbild ist in diesem Browser nicht verfügbar.',true)}};
function toggleShow(){
 if(!prefs.hints)return;
 show=!show;displayTargets(show);if(show)moreActions(false)
}
$('detect').onclick=toggleShow;
function moreActions(open){
 $('verbs').hidden=!open;$('more').setAttribute('aria-expanded',open);
 if(open){show=false;displayTargets(false)}
}
$('more').onclick=()=>moreActions($('verbs').hidden);
$('inspect').onclick=()=>selectVerb(verb==='look'?'go':'look');
document.addEventListener('keydown',e=>{
 if(flight)return flight.keydown(e);
 if(dialog.open||person.ride||person.transport)return;
 if(e.key.toLowerCase()==='a'&&!e.altKey&&!e.ctrlKey&&!e.metaKey){panel();return}
 if(e.key==='Escape'){
  if(!$('verbs').hidden)return moreActions(false);
  if(show){show=false;displayTargets(false);return}
  if(repairing&&!held&&verb==='go')return closeCabinet();
  if(examining&&!held&&verb==='go')return leaveExam();
  reset();quiet();person.dest=null
 }
 if(e.code==='Space'&&document.activeElement.tagName!=='BUTTON'){e.preventDefault();toggleShow()}
});
function reset(){held='';verb='go';moreActions(false);command()}
function command(){
 const obj=nearby().find(o=>o.id===hover);
 const item=hover.startsWith('@')?items[hover.slice(1)]:null;
 let v=verb==='go'&&obj?obj.default:verb;
 if(held)v='use';
 if(verb==='go'&&item)v='use';
 const name=(v==='open'&&obj?.containerName)||obj?.name||item?.[0]||'';
 $('inspect').setAttribute('aria-pressed',verb==='look');
 $('action').innerHTML=!name&&verb==='go'&&!held?rooms[s.room]+(examining?' · Untersuchung':repairing?' · Sicherungskasten':''):'<strong>'+verbs[v]+'</strong> '+(held?items[held][0]+' mit ':'')+(name||'…');
 for(let b of $('verbs').children)b.setAttribute('aria-pressed',b.id===verb);
 for(let b of $('items').querySelectorAll('button'))b.setAttribute('aria-pressed',held===b.dataset.item)
}
function target(b,id,fn){
 b.onpointerenter=e=>{if(e.pointerType==='mouse'){hover=id;command()}};
 b.onpointerleave=()=>{hover='';command()};
 b.onclick=fn
}
function selectVerb(id){
 person.dest=null;held='';verb=id;moreActions(false);quiet();command();tone()
}
for(const [id,name]of Object.entries(verbs)){
 let b=document.createElement('button');b.id=id;b.innerHTML='<i>'+icon(id)+'</i>'+name;
 b.onclick=()=>selectVerb(verb===id&&!held?'go':id);
 if(id==='go'||id==='look')b.hidden=true;
 $('verbs').append(b)
}
function ui(){
 if(singleTrip){oneTrip.syncFlight();s.done=s.pump&&s.cuff;if(s.room==='hangar')s.plotted=true}
 syncRecords();
 const detail=examining||repairing;
 world.dataset.room=detail?'exam':s.room;
 $('canvas').hidden=detail;$('exam').hidden=!detail;
 $('examArt').hidden=!examining;$('fuseArt').hidden=!repairing;
 $('exam').setAttribute('aria-label',repairing?'Sicherungskasten':'Ennas Bein untersuchen');
 $('exam').dataset.done=String(seen('a0'));
 $('energy').textContent=s.energy+'%';
 $('place').textContent=singleTrip&&s.voyage?'Ein Flug reicht':repairing?'Sicherungskasten':examining?'Untersuchung':rooms[s.room];
 $('stats').dataset.low=String(s.air<25);
 $('stats').setAttribute('aria-label','Anzugdisplay öffnen · '+(s.air<25?'Achtung, wenig Luft. ':'')+'Sauerstoff '+s.air+' %, Energie '+s.energy+' %');
 $('air').textContent=(s.air<25?'! ':'')+s.air+'%';$('stats').style.color=s.air<25?'#ff8b67':'';
 $('gauge').innerHTML=Array.from({length:16},(_,i)=>'<b class="'+(i<Math.round(s.air*.16)?'on':'')+'"></b>').join('');
 moreActions(false);
 $('items').replaceChildren();hover='';
 for(const id of s.bag){
  const b=itemButton(id,items[id][0],()=>inventory(id));
  target(b,'@'+id,b.onclick);$('items').append(b)
 }
 refreshPoints();command();save();panButtons()
}
function refreshPoints(){
 $('points').replaceChildren();$('targets').replaceChildren();displayTargets(show);
 for(const obj of nearby()){
  const b=document.createElement('button');b.className='spot '+(obj.extra||'');b.setAttribute('aria-label',obj.name);b.id='obj-'+obj.id;
  if(examining||repairing){
   const label=document.createElement('span');label.textContent=obj.name;b.append(label)
  }
  const [x,y,w,h]=obj.box;Object.assign(b.style,{left:x/4.8+'%',top:y/2+'%',width:w/4.8+'%',height:h/2+'%'});
  const choose=()=>{
   if(show){show=false;displayTargets(false)}
   visit(obj)
  };
  target(b,obj.id,choose);$('points').append(b);
  targetButton(obj.name,choose)
 }
}
function inventory(id){
 moreActions(false);person.dest=null;quiet();tone();
 if(verb==='look'){say(id==='scanner'&&s.tuned?'Kapsel 07 · Notkanal 43,6 MHz. Im Rauschen höre ich eine Stimme.':items[id][1]);reset();return}
 if(held===id)return reset();
 if(held){
  if([held,id].sort().join()==='bottle,reg'&&complete('b3')){
   say('Flasche voll. Jetzt kann ich das Set an der Plattform unter dem Cockpit prüfen.')
  }else if([held,id].sort().join()==='cord,rod'){
   remove('rod');remove('cord');s.bag.push('boom');say('Den Stab ausgezogen, die Leine halbiert. Fertig ist die Antennenstütze.');tone(870)
  }else say('Die beiden passen nicht zusammen.');
  reset();ui();return
 }
 verb='use';held=id;command()
}
// A failed attempt is a line of dialogue, never a puzzle action.
const verbReplies={
 person:{
  take:'Menschen kommen bei mir auf die Liege. Im Rucksack ist es zu eng.',
  open:'Ich bin Sanitäter. Für so was hatten wir eine eigene Abteilung.',
  close:'Für den eigenen Anzug ist jeder selbst zuständig.',
  use:'Ich könnte auch einfach fragen.',
  push:'Erst fragen. Das kam im Grundkurs sogar zweimal vor.',
  pull:'Ich habe gerade alle Hände voll damit zu tun, die Leute heil zu lassen.'
 },
 device:{
  take:'Fest eingebaut. Ausnahmsweise hält hier mal was.',
  open:'Von außen verstehe ich schon wenig genug.',
  close:'Ich finde keine Klappe. Auch mal schön.',
  use:'Wenn ich jetzt irgendwas mache, muss ich es hinterher auch erklären.',
  talk:'Ich warte noch auf das erste Gerät, das sich bei mir bedankt.',
  push:'Da gibt nichts nach. Mein Daumen schon.',
  pull:'Das sitzt fest. Mein Rücken hat die zweite Meinung dazu.'
 },
 container:{
  take:'Ich hätte gern den Inhalt. Die Verpackung bleibt hier.',
  open:'Da komme ich so nicht rein.',
  close:'Wenn ich das zumache, brauche ich gleich wieder etwas daraus.',
  use:'Da steht bestimmt innen, wie es aufgeht.',
  talk:'Klopf, klopf. Den Rest des Witzes muss ich wohl auch übernehmen.',
  push:'Ein sehr kurzer Weg bis zur nächsten Delle.',
  pull:'Die Scharniere würden mitkommen.'
 },
 view:{
  take:'Ich mache mir ein Bild davon. Das wiegt weniger.',
  open:'Der Blick ist schon frei.',
  close:'Ich könnte die Augen zumachen. Dann fehlt mir aber der Überblick.',
  use:'Für eine Postkarte würde es reichen.',
  talk:'Das Echo hat heute frei.',
  push:'Dazu müsste ich erst mal rankommen.',
  pull:'So lang sind meine Arme selbst bei geringer Schwerkraft nicht.'
 }
};
function verbReply(o,v){
 return o.replies?.[v]??verbReplies[o.kind]?.[v]??o.look
}
const scenery=new Set(['planet','smoke','plants','plant','growth','window','ridge','back','wreck','down','bank','falls','river','cross','leave','climb']);
const containers=new Set(['shell','pod','box','out','seven','beacon','plate','gate','hull','shuttle']);
// Hit boxes and walk-to points in logical 480 by 200 scene coordinates.
function obj(id,name,box,x,def,look,extra){
 const kind=scenery.has(id)?'view':containers.has(id)?'container':'device';
 return {id,name,box,x,default:def,look,extra,kind}
}
function nearby(){
 const list=baseObjects();
 return singleTrip&&!repairing&&!examining?oneTrip.targets(list):list
}
function baseObjects(){
 if(repairing)return cabinetObjects();
 if(examining)return examObjects();
 if(decks[s.room])return rescueObjects();
 if(s.plotted&&(s.room==='hangar'||s.room==='canyon')){
  const old=chapterObjects().filter(o=>!['cockpit','shuttle'].includes(o.id));
  if(s.room==='canyon'&&seen('s4'))old.find(o=>o.id==='seven').box=[81,44,96,92];
  return [...old,...rescueObjects()]
 }
 switch(s.room){
 case 'canyon':case 'bridge':case 'hangar':return chapterObjects();
 case 'land':return [
 obj('shell','Kapsel 03',[4,40,128,112],143,'look','Die Kapsel hat mich runtergebracht. Für den Weg nach oben brauche ich eine Landefähre.'),
 obj('hose','Schläuche',[7,109,48,39],60,'look',has('hose')||s.pump?'Die restlichen Leitungen sind verschmort.':'Der blaue Schlauch ist verschmort. Beim roten sind beide Enden noch heil.'),
 obj('pod','Einstieg',[79,96,65,66],125,'go','Die Luke ist offen. Der Sauerstoffgenerator sitzt links im Innenraum.'),
 obj('planet','Ringplanet',[289,0,143,80],218,'look','Da oben wartet unser Rückkehrschiff. Von hier aus sehe ich nur Eis und Staub.'),
 obj('smoke','Rauchsäule',[238,84,54,49],246,'look','Das könnte der Antrieb der KEPLER sein. Von der Hochebene sehe ich mehr.'),
 obj('plants','Leuchtpflanzen',[135,120,31,34],162,'look','Das Licht pulsiert im Takt meiner Schritte. Wenn ich stehen bleibe, leuchtet es noch kurz nach.'),
 obj('rotor','Schubdüse',[239,151,64,28],230,'look','Eine abgerissene Schubdüse. Da blinkt noch ein Lämpchen. Vielleicht erkennt der Scanner etwas.'),
 obj('cord','Fallschirm',[353,54,125,101],375,'take','Die Seide ist zerrissen. Ein paar der Leinen sehen noch gut aus.'),
 obj('ridge','Hochebene',[449,152,31,42],449,'go','Hinter den Felsen führt ein Pfad nach oben.','exit')];
 case 'pod':return [
 ...(!seen('e1')&&!seen('runnerPair')?[obj('runners','Rückenlehne',[300,42,61,55],275,'use','Unter der Lehne liegen zwei gerade Schienen. Der Sitz drückt noch darauf.')]:[]),
 obj('pump','Sauerstoffgenerator',[5,33,99,120],128,'use',s.pump?'Die neue Leitung ist dicht.':'Der rote Schlauch ist gerissen. Draußen an der Kapsel habe ich so einen gesehen.'),
 obj('radar','Radar',[162,84,96,66],258,'use','Das Radar hat die letzten Funksignale gespeichert. Ich kann sie auf den Scanner übertragen.'),
 obj('window','Sichtfenster',[149,43,127,38],224,'look','Die Scheibe ist heil. Ungewöhnlich für ein Bauteil dieses Schiffes.'),
 obj('box','Werkzeugkoffer',[298,99,51,37],279,'open',s.caseOpen?'Ich habe alles Brauchbare mitgenommen.':'Orange. Genau wie mein Notfallkoffer. Da müsste ein Flickset für den Handschuh drin sein.'),
 obj('out','Absturzstelle',[382,24,90,138],408,'go','Draußen ist es kalt und die Luft ist giftig. Dafür stimmt die Aussicht.')];
 case 'ridge':return [
 obj('back','Absturzstelle',[0,153,33,42],29,'go','Der Weg zurück zu Kapsel 03.','exit left'),
 obj('plant','Schirmpilze',[0,41,69,94],77,'look','Sie wenden sich dem Licht an meinem Helm zu. Zum ersten Mal fühle ich mich hier beobachtet.'),
 obj('growth','Leuchtpilze',[151,141,49,41],143,'look','Sie blitzen auf, obwohl ich stillstehe. Woher kommt der Takt?'),
 obj('debris','Trümmerteil',[33,137,54,27],92,'look','Eine Abdeckung des Hangars. Vielleicht hat eine der Fähren den Absturz überstanden.'),
 obj('wreck','Wrack der KEPLER',[198,74,164,54],256,'look','Der Rumpf ist in zwei Teile zerbrochen. Der Hangar fehlt.'),
 obj('relay','Funkmast',[402,8,77,132],413,'use',s.mast?'Die Schiene hält. Der Empfang auch.':'Ein glatter Bruch. Den kann ich schienen. Ich brauche einen Stab und etwas zum Festbinden.'),
 ...(s.done?[obj('down','Silberschlucht',[434,135,46,36],445,'go','Mit der Winde am Felsrand komme ich zu Kapsel 07 hinunter. Der Abstieg kostet 12 % Sauerstoff.','exit down')]:[])];
 }
}
function walk(x,y,action){
 quiet();person.act=-2000;person.scanAt=null;
 const path=route(s.room,person,x,y);
 person.dest={...path.shift(),path,action}
}
$('canvas').onclick=e=>{
 if(s.room==='pit')return say('Der Sitzplan ist auf dem Bildschirm in der Mitte.');
 const b=e.currentTarget.getBoundingClientRect();
 const x=(e.clientX-b.left)*480/b.width,y=(e.clientY-b.top)*200/b.height;
 if(held||verb!=='go'){
  say(verb==='talk'?'Kharon IV schweigt.':verb==='look'?'Rostroter Staub. Er knirscht sogar im Funk.':'Hier finde ich dafür keinen Ansatzpunkt.');reset();return
 }
 walk(x,y)
};
function visit(o){
 const direct=verb==='go',v=direct?o.default:verb,item=held;reset();
 if(repairing)return cabinetAction(o.id,v,item);
 if(examining){
  if(!item&&v==='look'&&o.id==='toes'&&direct&&!seen('a0')){
   const act=verb=>()=>examAction(o.id,verb,'');
   return popup('Untersuchung / Zehen','Was möchte ich prüfen?',[
    ['Ansehen',act('look')],['Enna fragen',act('talk')],['Druck prüfen',act('push')]
   ])
  }
  return examAction(o.id,v,item)
 }
 const face=()=>{person.face=o.box[0]+o.box[2]/2>person.x?1:-1};
 if(v==='look'&&!item){
  person.dest=null;face();person.act=now;person.pose='inspect';
  if(o.id==='stern')return stern();
  say(o.look);return
 }
 // Refuse here too: even walking to the target would overwrite the saved position.
 if(!item&&o.allowed&&!o.allowed.includes(v)){
  person.dest=null;return rescueAction(o,item,v)
 }
 if(s.room==='pit'){quiet();handle(o.id,v,item);ui();return}
 const heights={relay:149,cord:159,pump:165,hose:162,pod:164,box:163,radar:162,ridge:155,cross:166,rotor:173,growth:178,gate:101,valve:116,down:145,climb:163};
 walk(o.x,heights[o.id]||171,()=>{
  face();person.act=now;
  const repair=(item==='hose'&&o.id==='pump')||(item==='boom'&&o.id==='relay');
  person.pose=repair?'repair':item==='scanner'?'inspect':
   ['cord','hose','box','rotor','growth','debris','beacon','plate'].includes(o.id)?'low':'use';
  if(repair)person.repairAt=now;
  handle(o.id,v,item);ui()
 })
}
function center(){trackActor(person.x,true);panButtons()}
function follow(){trackActor(person.x)}
function enter(room,x,face,firstLine='',ariVoice=false){
 show=false;
 examining=false;repairing=false;cabinetMotion=null;
 // ui() records the visit. Check the existing journal before that happens.
 const firstVisit=!s.log.includes(room);
 s.room=room;if(room==='pod')s.energy=100;
 const fillSuit=room==='lock'&&seen('supply')&&s.air<100;
 if(fillSuit)s.air=100;
 Object.assign(person,{...onGround(room,x,174),scanAt:null,repairAt:-2000,face,stride:0,act:-1000,dest:null});reset();ui();center();roomSound();tone(212,.18);
 // Keep the scroll container and all hit targets stable during transitions.
 $('canvas').animate([{opacity:.25},{opacity:1}],{duration:380});
 if(fillSuit)say('Die Leitung vom Steg funktioniert. Mein Sauerstofftank ist wieder voll.');
 else if(firstVisit&&firstLine){
  if(typeof firstLine==='function')firstLine();
  else say(firstLine,ariVoice)
 }
}
// The winch animates only the visible stretch of cliff. Save on solid ground.
function rideCable(up,arrive){
 person.ride={up,arrive,start:now};
 person.dest=null;person.stride=0;person.act=-2000;
 $('game').inert=true;
 tone(up?330:195,.42)
}
function figureHeight(p){
 // Elevation on the ramp changes, but the camera distance barely changes.
 return sceneHeight(s.room,p)
}
function handle(id,v,item){
 if(singleTrip&&oneTrip.act(id,v,item))return;
 if(id==='runners'||id==='cylinder')return loading.recover(id,v,item);
 if(s.plotted||singleTrip&&id==='spare'){
  const o=nearby().find(o=>o.id===id);
  if(o?.allowed)return rescueAction(o,item,v)
 }
 if(secondSites[s.room])return secondAction(id,v,item);
 if(id==='down'&&!item&&['go','use'].includes(v))return descend();
 if(item){
  if(item==='scanner'&&['rotor','growth','plant','plants','window'].includes(id))return survey();
  if(id==='hose'&&item==='tool')return getHose();
  if(id==='pump'&&item==='hose'){
   remove('hose');s.pump=true;s.air=100;tone(880);
   return say('Schlauch dicht. Tank voll. Jetzt kann ich hier jederzeit Sauerstoff nachfüllen.')
  }
  if(id==='radar'&&item==='scanner'){
   s.tuned=true;tone(920);return say('Signal von Kapsel 07 auf 43,6 MHz. Im Scanner gespeichert. Ob mich dort jemand hört?',true)
  }
  if(id==='relay'&&item==='boom'){
   remove('boom');s.mast=true;tone(900);return say('Mein erster Patient mit Antenne. Jetzt kann ich funken.')
  }
  if(id==='relay'&&item==='scanner')return radio();
  if(id==='rotor'&&item==='tool')return say('Ich würde den Empfänger lieber erst scannen.');
  if(id==='box'&&item==='tool')return openCase();
  if(id==='cord'&&item==='tool')return takeCord();
  if(id==='relay'&&['rod','cord'].includes(item))return say('Erst muss ich den Stab und die Leine im Inventar verbinden.');
  if(item==='scanner')return prefs.hints?say(nearby().find(o=>o.id===id).look,true):say('Keine neuen Messwerte.');
  return say(prefs.hints?'Das passt hier nicht. Vielleicht sieht ARI einen anderen Weg.':'Das passt hier nicht.')
 }
 if(['rotor','growth'].includes(id)&&v==='use')return survey();
 if(v==='talk'){
  if(id==='relay')return radio();
  if(['plant','plants'].includes(id))return say('Hallo? … Wenn das gerade ein Gruß war, habe ich ihn verpasst.')
 }
 if(v==='go'){
  if(id==='pod'){
   const refilled=s.pump&&s.air<100;
   if(s.pump)s.air=100;
   enter('pod',377,-1,basicTraining);
   if(refilled)$('stats').animate([{backgroundColor:'#287566'},{backgroundColor:'#162736'}],{duration:1000});
   return
  }
  if(id==='out'||id==='back'){
   if(id==='back')s.air-=8;
   enter('land',id==='back'?427:153,id==='back'?-1:1);return
  }
  if(id==='ridge'){
   if(!s.pump)return say(prefs.hints?'Vor dem Aufstieg brauche ich eine sichere Sauerstoffquelle. Der Generator in der Kapsel ist defekt.':'So weit reicht mein Sauerstoff noch nicht.',prefs.hints);
   if(!s.cuff)return say(prefs.hints?'Am Handschuh geht zu viel Luft verloren. Im Werkzeugkoffer liegt ein Flickset.':'Mein Anzug ist noch undicht.',prefs.hints);
   if(s.air<16)return say(prefs.hints?'Zu wenig Luft für Hin- und Rückweg. Geh zum Auftanken in die Kapsel.':'Zu wenig Luft für Hin- und Rückweg.',prefs.hints);
   s.air-=8;return enter('ridge',46,1,'Die KEPLER. Oder was davon übrig ist.')
  }
 }
 if(id==='box'&&['open','take','use'].includes(v))return openCase();
 if(id==='hose'&&['pull','take','use','open'].includes(v))return say(s.pump||has('hose')?'Der brauchbare Schlauch ist schon ausgebaut.':'Der Schlauch klemmt fest. Dafür habe ich doch ein Multitool.');
 if(id==='cord'&&['pull','take','use'].includes(v))return takeCord();
 if(id==='pump'&&['use','push','open'].includes(v)){
  if(s.pump){s.air=100;return say('Der Tank ist voll.',true)}
  return say(has('hose')?'Der Ersatzschlauch muss noch an den Generator.':'Der Schlauch ist gerissen. Draußen links an der Kapsel hängt ein passender Ersatz.')
 }
 if(id==='radar'&&['use','push'].includes(v))return say(s.tuned?'Kapsel 07 · 43,6 MHz.':prefs.hints?'Das Radar hat einen Funkspruch gespeichert. Halte den Scanner ans Radar.':'Ein Funkspruch ist gespeichert.',prefs.hints);
 if(id==='relay'&&['use','push','pull'].includes(v))return radio();
 if(id==='planet'&&v==='take')return say('Mein Rucksack ist etwas zu klein.');
 if(id==='shell'&&v==='open')return say('Die Luke steht schon offen.');
 if(id==='shell'&&v==='use')return handle('pod','go');
 if(id==='out'||id==='pod')return say('Die Luke klemmt in der offenen Position. Glück im Unglück.');
 say(verbReply(nearby().find(o=>o.id===id),v))
}
function getHose(){
 if(has('hose')||s.pump)return say('Ein Schlauch reicht.');
 s.bag.push('hose');tone(750);say('Der Druckschlauch ist frei. Jetzt kann ich den Generator reparieren.')
}
function takeCord(){
 if(s.mast||has('cord')||has('boom'))return say('Die übrigen Leinen sind gerissen.');
 s.bag.push('cord');tone(680);say('Eine intakte Fallschirmleine. Die nehme ich mit.')
}
function openCase(){
 if(s.caseOpen)return say('Der Koffer ist leer.');
 s.caseOpen=s.cuff=true;if(singleTrip)return say('Der Handschuh ist dicht.');s.bag.push('rod');tone(770);
 say('Der Handschuh ist geflickt. Den Teleskopstab nehme ich auch mit.')
}
function radio(){
 if(s.done)return ending();
 if(!s.mast)return say('Ich könnte den Mast schienen. Mit dem Teleskopstab und einer Leine.');
 if(!s.tuned)return say('Auf welchem Kanal funken die anderen? Das Radar in der Kapsel könnte es wissen.');
 popup('Funkmast / Notruf','Auf welchem Kanal soll ich senden?', ['41,3','43,6','46,3'].map(freq=>[freq+' MHz',()=>{
  if(freq==='43,6'){s.done=true;record('done');ui();tone(1050,.2);ending()}
  else say('Nur Rauschen. Ich sollte mir den Scanner noch einmal anschauen.')
 }]))
}
function ending(){
 popup('Kapsel 07 / 43,6 MHz','„Drei? Hier ist Sieben. Wir haben deine Kapsel fallen sehen. Ich dachte … Ach, ist das gut, dich zu hören.“|„Der Hangar liegt hinter der Schlucht. Eine Landefähre steht noch. Bring Werkzeug mit. Und beeil dich. Wir haben gerade ein zweites Signal empfangen.“|Kapitel I abgeschlossen · Fremder Boden',s.room==='ridge'&&!s.chapter2?[['In die Silberschlucht absteigen',()=>visit(nearby().find(o=>o.id==='down'))]]:[],'Weiter erkunden')
}
function advance(dt){
 const before=person.phase;
 let remaining=(s.room==='pod'?.119:.093)*dt;
 // Consume the whole distance even if the frame spans multiple waypoints.
 while(person.dest&&remaining>0){
  const d=person.dest,dx=d.x-person.x,dy=d.y-person.y;
  const dist=Math.hypot(dx,dy),step=Math.min(remaining,dist);
  if(Math.abs(dx)>.5)person.face=Math.sign(dx);
  person.phase+=step*Math.PI*suitUnits/(stepLength*figureHeight(person));
  remaining-=step;
  if(dist>step){
   person.x+=dx*step/dist;person.y+=dy*step/dist;
   break
  }
  person.x=d.x;person.y=d.y;
  if(d.path.length)Object.assign(d,d.path.shift());
  else{
   person.dest=null;
   if(d.action)d.action();else save()
  }
 }
 if(Math.floor(before/Math.PI)!==Math.floor(person.phase/Math.PI))effects.step();
 if(world.scrollWidth>world.clientWidth)follow()
}
document.addEventListener('visibilitychange',()=>{previous=0;flight?.visibility()});
function frame(t){
 if(flight){
  flight.frame(t);requestAnimationFrame(frame);return
 }
 const dt=previous?Math.min(800,t-previous):0;previous=t;
 if(repairing&&!document.hidden)paintCabinet(t);
 if(loading.playing)loading.frame(document.hidden?0:dt);
 if(dialog.open||document.hidden||examining||repairing){
  // Finish the lever movement even if the player immediately opens a menu.
  if(!document.hidden&&s.room==='engine'&&leverPose&&leverPose.value!==Number(!!s.pumping))render(s,person,now);
  requestAnimationFrame(frame);return
 }
 now+=dt;
 if(person.dest)advance(dt);
 if(person.transport){
  const {mode,start}=person.transport;
  const progress=(now-start)/transportDuration(mode);
  if(progress>=1){finishBed(mode);center()}
  else trackActor(transportX(mode,progress))
 }
 if(person.ride&&now-person.ride.start>=1900){
  const {arrive}=person.ride;
  person.ride=null;$('game').inert=false;arrive()
 }
 person.stride=Math.min(1,Math.max(0,person.stride+(person.dest?dt/130:-dt/120)));
 if(now>speechUntil&&!$('speech').hidden)$('speech').hidden=true;
 const el=$('speech');
 if(!el.hidden){
  const margin=el.offsetWidth/2+8;
  const x=person.x/480*world.scrollWidth-world.scrollLeft;
  el.style.left=world.scrollLeft+Math.min(world.clientWidth-margin,Math.max(margin,x))+'px';
  const aboveHelmet=person.y-figureHeight(person)-6;
  el.style.top=Math.max(el.offsetHeight+4,$('scene').offsetTop+aboveHelmet*$('scene').offsetHeight/200)+'px';
 }
 if(singleTrip&&s.voyage)oneTrip.drawFlight(now);
 else render(s,person,now);
 requestAnimationFrame(frame)
}
// One page, one event loop, one campaign. Only scene-specific inputs change.
const sharedInputs=['canvas','menu','ari','detect','inspect'];
const groundInputs=sharedInputs.map(id=>$(id).onclick);
function switchDeck(flying){
 $('game').classList.toggle('flight',flying);
 for(const id of ['items','more','stats'])$(id).hidden=flying;
 for(const id of ['choices','flightStats','goal'])$(id).hidden=!flying;
 for(const id of ['left','top'])$('speech').style[id]='';
 (flying?$('viewport'):world).append($('speech'));
 $('inspect').hidden=false;
 quiet();show=false;moreActions(false);
 world.scrollLeft=0
}
function takeControls(){
 if(singleTrip)return oneTrip.controls();
 if(flight||(!s.flight&&(!seen('e2')||s.room!=='pit')))return;
 const initial=!s.flight;
 person.dest=null;reset();switchDeck(true);
 effects.stopMusic();
 s.flight??=freshFlight();save();
 flight=createFlight(s.flight,initial)
}
function restartCampaign(){
 effects.stopMusic();flight=null;s=fresh();previous=0;
 sharedInputs.forEach((id,i)=>$(id).onclick=groundInputs[i]);
 $('flightStats').onclick=$('skip').onclick=null;
 switchDeck(false);enter('land',182,1);quiet();globalThis.openIntro?.()
}
window.addEventListener('resize',()=>flight?flight.center():center());
Object.assign(person,onGround(s.room,person.x,person.y));
if(s.flight)takeControls();else{ui();center();roomSound()}
requestAnimationFrame(frame)
