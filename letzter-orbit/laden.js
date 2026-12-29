'use strict';
// Vom ersten Test am Heck bis zur Nachprobe. Der einzige irreversible Schritt
// legt Weg, leere Kartusche und Ankunft in derselben Momentaufnahme fest.
const loading=(()=>{
 const art=createLoadingArt('/letzter-orbit/art/');
 let movie=null,active=null;
 Object.assign(records,{
  seatProp:['Lehne abgestützt','Die Lehne in 03 hängt jetzt am Anschlag. Ich komme an beide Schienen.'],
  runnerPair:['Bergung · 03','Zwei Führungsschienen aus dem Sitz. Die Löcher liegen auf beiden Seiten gleich weit auseinander.'],
  ramCell:['Bergung · 07','Die Druckkartusche passt auf den Türkolben. Sie reicht für einen Hub.'],
  tiltTest:['Lastprobe','Im Stand hält der Druck. Wenn Jona das Joch bewegt, hebt sich die Leitung am Heck.'],
  liftWay:['Kartusche leer · Lift','Die Schienen halten die Leitung am Heck. Jona sieht die beiden Kontrollstriche im Spiegel. Enna ist an Bord.'],
  clampWay:['Kartusche leer · Klammer','Die Klammer sitzt, die Schienen liegen über dem Spalt. Enna sieht die Drucknadel an Platz drei.']
 });
 function recover(id,v,item){
  if(seen('e1')||s.cargo?.path)return;
  if((item&&item!=='tool')||!['use','pull','take','open','push','go'].includes(v)&&!item)return say('Ich muss das Teil erst aus der Halterung lösen.');
  if(id==='runners'){
   if(seen('runnerPair'))return;
   if(!seen('seatProp'))return popup('Kapsel 03 / Rückenlehne','Der Sitz hängt schief. Unter der Lehne stecken zwei Schienen.',[
    ['Lehne abstützen',()=>{record('seatProp');tone(160,.22);ui();say('Der Anschlag hält. Jetzt sind die Schienen frei.')}]
   ],'Später');
   record('runnerPair');say('Beide gerade. Ich schnall sie außen an den Rucksack.')
  }else{
   if(seen('ramCell'))return;
   record('ramCell');say('Ein Hub. Damit krieg ich die Tür genau einmal auf.')
  }
  tone(426,.14);ui()
 }
 function goal(hint){
  if(s.cargo?.path)return 'Am Ladehebel die Liege verriegeln, den Anschluss prüfen und Jona das Joch bewegen lassen.';
  if(!seen('runnerPair')||!seen('ramCell')){
   if(!hint)return 'Am Ladehebel fehlt noch Material. Die Anzeige nennt die Fundorte.';
   return [!seen('runnerPair')?'Stütz in Kapsel 03 die Lehne ab und nimm beide Schienen.':'',!seen('ramCell')?'Nimm die Druckkartusche rechts am Ausstieg von 07.':''].join(' ').trim()
  }
  return hint?'Probier am Ladehebel eine Befestigung am Heck und einen Weg für die Liege aus. Frag Enna vor dem Auslösen.':'Prüfe am Ladehebel, ob die MÖWE Enna aufnehmen kann.'
 }
 function route(c){
  if(!c||!seen('tiltTest')||!seen('runnerPair')||!seen('ramCell'))return '';
  return c.rails===1&&c.ram===2?'A':c.rails===2&&c.ram===1?'B':''
 }
 function node(parent,tag,cls,text){
  const n=document.createElement(tag);n.className=cls;
  if(text)n.textContent=text;
  parent.append(n);return n
 }
 function leave(){
  movie=active=null;speech.stop();dialog.oncancel=speech.stop;dialog.close()
 }
 function button(parent,name,action,cls='',pressed){
  const b=node(parent,'button',cls,name),owner=active;
  if(pressed!==undefined)b.setAttribute('aria-pressed',String(pressed));
  b.onclick=()=>{if(dialog.open&&owner===active)action()};return b
 }
 function layout(title,description,kind=''){
  quiet();const root=$('content');root.replaceChildren();
  dialog.className='cargo '+kind;
  const pic=node(root,'canvas','cargoPicture');
  pic.width=1440;pic.height=675;pic.setAttribute('role','img');pic.setAttribute('aria-label',title);
  const panel=node(root,'section','cargoPanel');
  const head=node(panel,'h2','',title);
  const note=node(panel,'p','cargoNote',description);note.setAttribute('role','status');
  const actions=node(panel,'div','cargoActions');
  active={pic,panel,head,note,actions};
  dialog.oncancel=e=>{e.preventDefault();leave()};
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;return active
 }
 function picture(owner,kind,...args){
  if(art.paint(owner.pic,kind,...args))return;
  art.load().then(()=>{
   if(active===owner&&dialog.open)art.paint(owner.pic,kind,...args)
  }).catch(()=>{if(active===owner)owner.pic.hidden=true})
 }
 function planText(c){
  if(!seen('tiltTest'))return 'Jona steht am Prüfhebel. Der Druck hält im Stand. Was passiert, wenn die Fähre kippt?';
  if(!seen('runnerPair')||!seen('ramCell'))return 'Die Leitung hebt sich am Heck. Vor der Luke fehlt ein Stück Rampe. '+(prefs.hints?goal(true):'Die Liste zeigt, was noch fehlt.');
  if(c.rails&&c.rails===c.ram)return c.rails===1?'Jona · Und wie komm ich mit der Liege da rüber?':'Enna · Was hält die Leitung, wenn wir abheben?';
  if(route(c)==='A')return 'Die Schienen stützen das Heck. Der Lift bringt die Liege bis zur Luke. Die Kartusche ist noch voll.';
  if(route(c)==='B')return 'Die Schienen liegen über dem Spalt. Ein Hub schließt die Klammer am Heck. Die Kartusche ist noch voll.';
  if(!c.rails&&!c.ram)return 'Die Leitung hebt sich am Heck. Vor der Luke fehlt ein Stück Rampe. Was kommt wohin?';
  return c.rails===1||c.ram===1?'Der Weg zur Luke fehlt.':'Am Heck fehlt noch die Befestigung.'
 }
 function open(){
  if(!ready('e1')||s.room!=='hangar')return;
  const c=s.cargo??={rails:0,ram:0};
  if(c.path)return check();
  const panel=layout('MÖWE · Ladebucht',planText(c));
  picture(panel,'plan',{...c,tested:seen('tiltTest')});
  if(!seen('tiltTest')){
   button(panel.actions,'Joch bewegen lassen',()=>{
    record('tiltTest');save();tone(154,.26);open();
    active.note.textContent='Jona · Eine Daumenbreite.   Ich · Und der Druck fällt schon.';
    speech.speak([['radio','Eine Daumenbreite.'],['suit','Und der Druck fällt schon.']]);
    if(prefs.hints&&(!seen('runnerPair')||!seen('ramCell')))active.note.textContent+=' '+goal(true)
   },'cargoGo')
  }else{
   for(const [key,name,found,last] of [['rails','Schienen · 03','runnerPair','Rampe'],['ram','Kartusche · 07','ramCell','Lift']]){
    const row=node(panel.actions,'div','cargoRow');
    node(row,'b','',name);
    if(!seen(found)){node(row,'span','','Fehlt');continue}
    const group=node(row,'div','cargoGroup');group.setAttribute('role','group');group.setAttribute('aria-label',name);
    ['Frei',key==='ram'?'Klammer':'Heck',last].forEach((label,i)=>{
     button(group,label,()=>{
      c[key]=i;save();tone(335,.07);open();
      active.actions.querySelectorAll?.('.cargoGroup button')[key==='rails'?i:i+(seen('runnerPair')?3:0)]?.focus?.()
     },'',c[key]===i)
    })
   }
   if(route(c))button(panel.actions,'Enna fragen',consent,'cargoGo');
   else if(prefs.hints&&seen('runnerPair')&&seen('ramCell')){
    const ari=button(panel.actions,'ARI fragen',()=>{
    if(ari.dataset.detail){
     active.note.textContent='ARI · Schienen am Heck lassen die Kartusche für den Lift frei. Auf der Rampe tragen sie die Liege. Dann schließt die Kartusche die Klammer am Heck.';
     speech.speak(active.note.textContent.slice(6),'ari');return
    }
    active.note.textContent='ARI · Welches Problem bleibt übrig, wenn du beides hier einbaust?';
    speech.speak('Welches Problem bleibt übrig, wenn du beides hier einbaust?','ari');
    ari.dataset.detail='1';ari.textContent='Genauer'
    })
   }
  }
  button(panel.actions,'Zurück zum Hangar',leave);
  panel.actions.querySelector?.('button')?.focus()
 }
 function consent(){
  const path=route(s.cargo);if(!path||s.cargo.path)return;
  const A=path==='A';
  const dialogue=A?[
   ['suit','Die Schienen bleiben hinten dran. Du fährst mit dem Lift.'],
   ['enna','Kann der unterwegs stehen bleiben?'],['radio','Erst oben. Da rastet er ein.'],
   ['enna','Dann bleib mit der Hand hier.'],['suit','Hier?'],['enna','Ja. Jetzt.']
  ]:[
   ['suit','Die Kartusche macht die Klammer zu. Wir schieben dich rüber.'],
   ['enna','Jona, stell dich ans Fußende.'],['radio','Da steh ich.'],
   ['enna','Gut. Dann seh ich dich die ganze Zeit.'],['suit','Bereit?'],['enna','Jetzt.']
  ];
  leave();
  popup('Ein Hub · '+(A?'Lift':'Klammer'),dialogue,[
   [A?'Lift auslösen':'Klammer schließen und schieben',()=>commit(path)],['Noch warten',open]
  ],'Zum Hangar');
  const pic=node($('content'),'canvas','cargoConsent');
  pic.width=1440;pic.height=675;pic.setAttribute('aria-label',A?'Enna hält die Hand des Sanitäters':'Jona steht am Fußende');
  dialog.classList.add('boardingConsent');
  if(!art.paint(pic,'film',0,A))art.load().then(()=>art.paint(pic,'film',0,A)).catch(()=>{pic.hidden=true})
 }
 function commit(path){
  const c=s.cargo;
  if(!ready('e1')||s.room!=='hangar'||!path||c?.path||path!==route(c))return;
  Object.assign(c,{path,stage:0});record(path==='A'?'liftWay':'clampWay');ui();
  // Keine Zwischenposition speichern. Ein Reload endet an den Bodenanschlägen.
  const owner=layout('MÖWE · '+(path==='A'?'Lift':'Schienen'),'','cargoFilm');
  const frames=art.lines[path].filter(row=>row[0]>=(path==='A'?2.84:5.88));
  movie={owner,path,frames,i:0,t:frames[0][0],paused:false,stills:!!calmScenery?.matches};
  const m=movie;
  function next(){
   if(m.i===frames.length-1)return finish();
   m.t=frames[++m.i][0];display(m,true)
  }
  if(m.stills)button(owner.actions,'Weiter',next,'cargoGo');
  else{
   const pause=button(owner.actions,'Pause',()=>{m.paused=!m.paused;pause.textContent=m.paused?'Weiter':'Pause'})
  }
  button(owner.actions,'Überspringen',finish);
  dialog.oncancel=e=>{e.preventDefault();finish()};
  owner.actions.querySelector?.('button')?.focus();
  display(m,true)
 }
 function display(m,changed){
  const {owner,frames,i,path,t}=m;
  if(changed){
   const [,role,text]=frames[i];
   owner.note.textContent=role?role+' · '+text:'['+text+']';
   if(role)speech.speak(text,role==='Jona'?'radio':role==='Enna'?'enna':'suit');
   else effects.loadingSound(i===0?(path==='A'?'air':'clamp'):t>=12?'lock':t<6?'stop':'wheels')
  }
  const time=m.stills?[5.1,5.7,6.6,8.35,10.45,13.4][i]:t;
  const at=m.stills&&path==='B'?[6,8.2,9.1,10.6,13.4][i]:time;
  if(!art.paint(owner.pic,'film',at,path==='A')&&changed)picture(owner,'film',at,path==='A')
 }
 function frame(dt){
  const m=movie;
  if(!m||m.paused||m.stills||document.hidden)return;
  const boundary=m.frames[m.i+1]?.[0]??14;
  const to=m.t+Math.min(dt,250)/1000;
  if(to>=boundary&&speech.speaking){
   m.hold=(m.hold||0)+dt;
   if(m.hold<8000)return
  }
  m.t=to;
  if(to>=14)return finish();
  const changed=to>=boundary;
  if(changed){m.i++;m.hold=0}
  display(m,changed)
 }
 function finish(){
  if(!movie)return;
  movie=null;speech.stop();check()
 }
 function check(){
  const c=s.cargo;
  if(!c?.path||seen('e1'))return;
  const stage=c.stage;
  const texts=[
   'Die Räder stehen am Anschlag. Der Riegel unter dem Polster ist noch offen.',
   'Der Riegel sitzt. Die kleine Flasche ist mit Enna mitgefahren.',
   'Ennas Anschluss hält. Jona steht am Prüfhebel.',
   c.path==='A'?'Jona · Ich bin schon drüber. Die beiden Striche liegen noch übereinander.':'Enna · Die Nadel steht genau auf meinem Strich.'
  ];
  const panel=layout('Platz 03 · Nachprobe',texts[stage]);
  if(stage<2)picture(panel,'seat',c.path==='A',stage);
  else picture(panel,'gauge',c.path==='A',false);
  const label=['Liege verriegeln','Anschluss prüfen','Joch erneut bewegen','Prüfung abschließen'][stage];
  button(panel.actions,label,()=>{
   if(stage===3){
    leave();if(complete('e1'))say('Enna ist an Bord. Ich steige vorn ein.');return
   }
   c.stage++;save();effects.loadingSound(stage===1?'air':'lock');check();
   if(stage===2)speech.speak(c.path==='A'?'Ich bin schon drüber. Die beiden Striche liegen noch übereinander.':'Die Nadel steht genau auf meinem Strich.',c.path==='A'?'radio':'enna')
  },'cargoGo');
  button(panel.actions,'Zurück zum Hangar',leave);
  panel.actions.querySelector?.('button')?.focus()
 }
 function valid(c){
  if(![0,1,2].includes(c.rails)||![0,1,2].includes(c.ram))return false;
  if(c.path===undefined)return c.stage===undefined;
  return [0,1,2,3].includes(c.stage)&&(
   c.path==='A'&&c.rails===1&&c.ram===2||c.path==='B'&&c.rails===2&&c.ram===1)
 }
 return {open,goal,recover,frame,valid,get playing(){return !!movie},art}
})();
