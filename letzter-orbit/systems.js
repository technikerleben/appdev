'use strict';
// Permanent IDs keep saves independent of the text in the journal.
const records={
 land:['Absturzstelle','Sanitäter der KEPLER. Kapsel 03. Ich bin wach, ich kann laufen und ich weiß, wie ich heiße. Wo die anderen sind, weiß ich nicht.'],
 pod:['Kapsel 03','Hier lädt sich mein Anzug wieder auf. ARI hat jetzt den ausdrücklichen Befehl, den Technikkram für mich zu übersetzen.'],
 ridge:['Hochebene','Von hier sehe ich die KEPLER. Der Hangar fehlt zwischen den beiden Wrackteilen.'],
 hose:['Ersatzteil','Ich habe den roten Schlauch von der Kapsel abgebaut. Er passt an den Generator.'],
 pump:['Sauerstoff','Der Generator läuft. Wenn ich in die Kapsel gehe, füllt sich mein Tank.'],
 cuff:['Dichtung','Der Handschuh ist dicht. Das Licht am Handgelenk leuchtet wieder türkis.'],
 tuned:['Radar','Notfrequenz von Kapsel 07 · 43,6 MHz.'],
 cord:['Fallschirm','Eine der Fallschirmleinen ist noch tragfähig.'],
 boom:['Antennenstütze','Der Teleskopstab lässt sich mit der Leine abspannen.'],
 mast:['Funkmast','Der Mast auf der Hochebene steht wieder.'],
 done:['Antwort von Sieben','Die Crew meldet eine Landefähre hinter der Schlucht und ein zweites Signal.'],
 rotor:['Schubdüse','Alle elf Sekunden blinkt ein Licht an der Düse auf. Irgendwo da draußen sendet jemand ein Signal.'],
 growth:['Schirmpilze','Die Pilze leuchten alle elf Sekunden auf, selbst wenn ich stillstehe. Der Boden vibriert kurz zuvor.'],
 radar:['Radaraufzeichnung','Das Radar hat ein Echo aus dem Boden aufgezeichnet. Es kommt immer im gleichen Abstand.'],
 trace:['In der Schlucht','ARI hat die drei Messungen verglichen. Ein Sender in der Schlucht blinkt im Takt der Pilze.'],
 warn:['Nachricht an Sieben','Ich habe die Position durchgegeben. Jona hat das Schloss am Sender für mich geöffnet.'],
 wait:['Beobachtung','Ich habe ARI gebeten, die Impulse weiter aufzuzeichnen. Das Signal setzt jeden vierten Takt aus.']
};
function record(id){
 if(!s.log.includes(id))s.log.push(id)
}
function syncRecords(){
 record('land');
 if(s.pump||s.cuff||s.tuned)record('pod');
 record(s.room);
 for(const id of ['hose','pump','cuff','cord','boom','tuned','ridge','mast','done']){
  if(singleTrip&&id==='done')continue;
  if(s[id]||s.bag.includes(id)||(id==='ridge'&&(s.mast||!singleTrip&&s.done)))record(id)
 }
}
function migrate(){
 if(!Array.isArray(s.log))s.log=[];
 s.log=s.log.filter(id=>Object.hasOwn(records,id));
 // A transported patient is no longer available for an examination.
 if(s.log.includes('a4')&&!s.log.includes('a0'))s.log.splice(s.log.indexOf('a4'),0,'a0');
 if(!Number.isFinite(s.energy))s.energy=65;
 // Older dialogs left parts in the bag until the final check.
 s.bag=s.bag.filter(id=>!fitted(id));
 for(const state of [s,s.checkpoint,s.rescueSave,s.rescueSave?.checkpoint]){
  if(state)state.spareOpen??=false
 }
 syncRecords()
}
const sites={land:'rotor',pod:'radar',ridge:'growth'};
const scans=()=>Object.values(sites).filter(id=>s.log.includes(id));
const activeSite=()=>secondSites[s.room]||sites[s.room];
const scanName=()=>records[activeSite()][0];
function observation(id){
 if(singleTrip)return records[id][1];
 if(id==='pulse'&&seen('silent'))return 'Die Lampe am Flugschreiber bleibt dunkel. Die Pilze am Ufer leuchten weiter.';
 if(prefs.hints)return records[id][1];
 return ({
  pulse:'Der Sender blinkt in einem regelmäßigen Muster.',
  bus:'Drei Verbraucher hängen am selben Verteiler.',
  pressure:'Der Druck ist stabil.',
  trace:'Ein unbekanntes Signal wurde aufgezeichnet.',
  wait:'Die Aufzeichnung des Signals läuft.',
  radar:'Das Radar hat ein Echo vom Boden aufgezeichnet.'
 })[id]||records[id][1]
}
function survey(){
 const id=activeSite();
 const fresh=!s.log.includes(id);
 if(fresh&&s.energy<15){
  say(prefs.hints?singleTrip?'Lade den Scanner in Kapsel 03.':'Der Scanner braucht 15 % Energie. Nutze Kapsel 03 oder die Reserveflaschen an Kapsel 07.':'Der Scanner braucht 15 % Energie.',prefs.hints);
  return false
 }
 if(fresh){s.energy-=15;record(id)}
 person.scanAt=now;person.pose='inspect';person.act=now;center();
 tone(1130,.28);ui();
 say(observation(id)+(fresh?' Messung gespeichert.':''),prefs.hints);
 return true
}
function panel(tab='status'){
 quiet();person.dest=null;reset();
 const c=$('content');c.replaceChildren();dialog.className='display';
 function element(tag,parent,cls,txt){
  const node=document.createElement(tag);node.className=cls;
  if(txt!==undefined)node.textContent=txt;
  parent.append(node);return node
 }
 function btn(el,label,fn,cls=''){
  const button=element('button',el,cls,label);button.onclick=fn;return button
 }
 const head=element('div',c,'hudHead');
 element('h2',head,'','Anzugdisplay');
 element('span',head,'',rooms[s.room]);
 btn(head,'×',()=>dialog.close(),'dismiss').setAttribute('aria-label','Anzugdisplay schließen');
 const tabs=element('div',c,'tabs');
 for(const [id,title] of Object.entries({status:'Systeme',scan:'Scanner',map:'Karte',log:'Logbuch'})){
  const button=btn(tabs,title,()=>panel(id));
  button.setAttribute('aria-pressed',id===tab)
 }
 const body=element('div',c,'hudBody');
 function note(name,desc){
  const row=element('div',body,'note');element('b',row,'',name);element('p',row,'',desc)
 }
 if(tab==='status'){
  const status=element('div',body,'diagnosis');
  const suitView=element('canvas',status,'model');
  suitView.width=196;suitView.height=254;
  const outline=suitView.getContext('2d');
  outline.translate(0,-98);
  astronaut(outline,{player:true,x:48,y:170,face:1,phase:0,stride:0,act:-10000},0,true,s.cuff);
  const gauges=element('div',status,'readings');
  for(const [name,value,key]of [['Sauerstoff',s.air,'oxygen'],['Energie',s.energy,'power']]){
   const label=element('div',gauges,'meterLabel',name);
   element('span',label,'',value+' %');
   const track=element('div',gauges,'track');
   element('div',track,key).style.width=value+'%'
  }
  for(const [name,ok,a,b]of [['Dichtung',s.cuff,'Dicht','Leck'],['Generator',s.pump,'Aktiv','Defekt'],singleTrip?['Bahn',seen('course'),'Korrigiert','Unbestätigt']:['Funkmast',s.mast,'Bereit','Kein Netz']]){
   const row=element('div',gauges,'report',name);element('span',row,ok?'ok':'fault',ok?a:b)
  }
  if(prefs.hints)note('Auftrag',objective());
  note('Versorgung',s.chapter2?'Aufstieg zur Hochebene 12 %, weiter zur Absturzstelle 8 %. '+airMap()+(singleTrip?' Luft und Strom in 03.':' Vorräte an Kapsel 07 und in Kapsel 03.'):'Der Weg zur Hochebene kostet je Richtung 8 % Sauerstoff. In Kapsel 03 lädt der Akku automatisch.'+(s.pump?' Dort füllt sich auch der Tank.':''))
 }else if(tab==='map'){
  const chart=element('canvas',body,'chart');chart.width=680;chart.height=235;
  drawMap(chart);
  for(const id of ['pod','land','ridge']){
   const known=s.log.includes(id);
   note((s.room===id?'Hier · ':'')+(known?rooms[id]:'Unbekannt'),known?
    ({pod:'Bordstrom'+(s.pump?' und Sauerstoff verfügbar.':' verfügbar.'),land:'Zwischen Kapsel und Aufstieg.',ridge:s.mast?'Funkmast bereit.':'Der Mast ist beschädigt.'})[id]:
    (id==='pod'?'Durch die offene Luke im Westen.':'Aufstieg im Osten. Plane 16 % Sauerstoff für Hin- und Rückweg ein.'))
  }
  if(s.done)note((s.room==='canyon'?'Hier · ':'')+'Silberschlucht',singleTrip?'12 % ab Hochebene. Zwei abgerissene Flaschengurte.':'12 % vom Funkmast aus. Sauerstoff und Strom an Kapsel 07.');
  if(s.chapter2){
   note((s.room==='bridge'?'Hier · ':'')+'Wracksteg','Von Kapsel 07 nach Osten, dann über dem Fluss bergauf. '+airMap());
   note((s.room==='hangar'?'Hier · ':'')+'Hangar','Durch das offene Tor am oberen Ende des Stegs.')
  }
  if(s.plotted)note('Weg ins Wrack','Hangar rechts → Außenschleuse → Versorgungsflur. Links zur Krankenstation, rechts zum Maschinenraum. Aus dem Flur geht es unten zurück.');
  if(s.log.includes('trace'))note('Signalquelle',s.unlocked?'Flugschreiber der KEPLER.':'In der Silberschlucht.')
 }else if(tab==='scan'){
  const found=scans(),known=s.log.includes(activeSite());
  const scope=element('div',body,'scope');
  const radar=element('div',scope,'radar');
  element('i',radar,'beam');
  const readout=element('div',scope,'readout');
  element('b',readout,'',rooms[s.room]);element('p',readout,'','Akku '+s.energy+' % · Messreihe I '+found.length+' / 3');
  element('p',readout,'',s.tuned?'Kapsel 07 · 43,6 MHz':'Kein Funkkanal gespeichert');
  if(known)note(scanName(),observation(activeSite()));
  else note('Umgebung','Eine neue Messung benötigt 15 % Energie. Gespeicherte Messungen kannst du kostenlos wiederholen.');
  if(!known&&s.energy<15){
   if(s.room==='pod')btn(body,'Akku am Bordnetz laden',()=>{s.energy=100;ui();panel('scan')});
   else note('Akku leer',singleTrip?'Lade in Kapsel 03.':'Lade in Kapsel 03 oder an den Reserveflaschen bei Kapsel 07.')
  }else btn(body,known?'Messung wiederholen':'Umgebung scannen  ·  15 %',()=>{dialog.close();survey()},'primary');
  if(s.room==='canyon'&&kharonReady())btn(body,seen('silent')?'Klopfprobe am Fels':'Sender untersuchen',()=>{dialog.close();visit(nearby().find(o=>o.id==='beacon'))});
  if(found.length===3)btn(body,'Messungen mit ARI vergleichen',()=>{dialog.close();signalTalk()});
  else if(prefs.hints&&found.length)note('Offene Messorte',Object.keys(sites).filter(id=>!found.includes(sites[id])).map(id=>s.log.includes(id)?rooms[id]:'Unbesuchter Ort').join(' · '))
 }else{
  for(const id of [...s.log].reverse())note(String(s.log.indexOf(id)+1).padStart(2,'0')+'  /  '+records[id][0],observation(id));
  if(seen('e2'))btn(body,'Drei Stimmen abspielen',()=>{dialog.close();if(singleTrip)return popup('MÖWE / Besatzung',[['radio','Jona. Bereit.'],['enna','Enna.'],['suit','Hier. Alle an Bord.']]);finale()});
  if(!singleTrip&&s.plotted)btn(body,'Startfenster abspielen',()=>{dialog.close();flightPlan()});
  if(!singleTrip&&s.done)btn(body,'Funkspruch abspielen',()=>{dialog.close();ending()})
 }
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0
}
function drawMap(el){
 const g=el.getContext('2d');g.fillStyle='#0a1726';g.fillRect(0,0,680,235);
 for(let i=0;i<38;i++){
  g.beginPath();g.strokeStyle=i%4?'#153444':'#215060';
  for(let x=0;x<=680;x+=4){
   const y=i*9-47+Math.sin(x*.019+i*.11)*28+Math.sin(x*.046+i*.25)*9+Math.cos(x*.007)*22;
   g.lineTo(x,y)
  }
  g.stroke()
 }
 const inside=!!decks[s.room]||s.room==='hangar'&&seen('s1');
 const pts=inside?{hangar:[76,84],lock:[210,84],hall:[378,84],med:[554,35],engine:[554,157]}:s.done?{pod:[66,157],land:[157,93],ridge:[264,32],canyon:[360,176],bridge:[478,109],hangar:[602,54]}:{pod:[96,127],land:[320,155],ridge:[557,67]};
 g.setLineDash([6,6]);g.lineWidth=2;g.strokeStyle='#c9f4e3';g.beginPath();for(const [key,point]of Object.entries(pts)){
  if(key==='engine')g.moveTo(...pts.hall);
  g.lineTo(...point)
 }
 if(inside&&seen('e1')){pts.pit=[76,170];g.moveTo(...pts.hangar);g.lineTo(...pts.pit)}g.stroke();g.setLineDash([]);
 for(const [id,[x,y]]of Object.entries(pts)){
  const active=s.room===id,known=s.log.includes(id);
  g.fillStyle=g.strokeStyle=active?gold:known?aqua:silver;
  if(active){g.beginPath();g.arc(x,y,15,0,Math.PI*2);g.stroke()}
  g.fillRect(x-6,y-6,12,12);
  g.font=(s.done?16:20)+'px Orbit,monospace';g.textAlign='center';
  g.fillText(known?rooms[id]:'?',x,y+40)
 }
 if(!s.done&&s.log.includes('trace')){
  g.fillStyle=gold;g.fillText('Signal',591,191);g.fillRect(586,150,9,9)
 }
}
function ari(){
 if(!prefs.hints)return;
 if(singleTrip)return popup('ARI / Anzugfunk',objective(),[['Genauer',()=>popup('ARI / Hinweis',hint())],['Messungen',signalTalk],['Karte',()=>panel('map')]],'Funk beenden');
 const choices=[
  ...(s.plotted?[['Aufgaben der Crew',jobHelp]]:[]),
  ['Was ist passiert?',flightTalk],
  ['Wie steht es um meinen Anzug?',()=>popup('Anzugdiagnose','Sauerstoff '+s.air+' %. Energie '+s.energy+' %. '+(s.cuff?'Am Handschuh entweicht keine Luft mehr.':'Am Handschuh ist ein Riss. Damit kommst du nur kurze Strecken weit.'),[
   ['Zeig mir die Systeme.',()=>panel()],['Zurück zum Funk',ari]])],
  [scans().length?'Was sagen die Messungen?':'Empfängst du noch etwas?',signalTalk],
  [s.log.includes('pod')?'Auf Mensch, bitte.':'Gib mir einen Tipp.',()=>popup('ARI / Hinweis',hint(),[['Noch eine Frage.',ari]],'Funk beenden')],
  ...(s.log.includes('pod')?[['Gespräch aus Kapsel 03 abspielen',basicTraining]]:[])
 ];
 popup('ARI / Anzugfunk',objective(),choices,'Funk beenden')
}
function flightTalk(){
 if(!prefs.hints)return;
 popup('ARI / Flugprotokoll','Die KEPLER ist beim Bremsmanöver auseinandergebrochen. Kapsel 03 hat uns auf Kharon IV abgesetzt. Ich habe den Aufprall als Landung verbucht.',[
  ['Wie kommen wir hier weg?',()=>popup('ARI / Rückflug',s.plotted?rescueGoal():'Im Orbit wartet ein Rückkehrschiff. Uns fehlt eine Landefähre. '+(s.done?'Sieben hat eine im Hangar entdeckt.':'Ich würde zuerst die anderen Kapseln anfunken.'),[
    ['Kann unsere Kapsel starten?',()=>popup('ARI / Kapsel 03','Das Triebwerk liegt draußen. Selbst mit einer sehr langen Verlängerung wird das schwierig.',[['Und das Signal?',signalTalk],['Zurück zum Funk',ari]])],
    ['Zurück zum Funk',ari]])],
  ['Wer hat es noch geschafft?',()=>popup('ARI / Besatzung',s.plotted?crewLocation():s.done?(s.seven?'Jona und Enna warten an der äußeren Schleuse.':'Sieben hat geantwortet. Halte den Funkkanal offen.'):s.tuned?'Kapsel 07 hat ein Signal gesendet. Ob dort noch jemand ist? Das müssen wir herausfinden.':'Ich habe beim Absturz weitere Kapseln gesehen. Schau dir den Funkspeicher am Radar an.',[
    ['Zeig mir die Karte.',()=>panel('map')],['Zurück zum Funk',ari]])],
  ['Zurück zum Funk',ari]
 ],'Funk beenden')
}
// Comparing the finished surveys is part of the story in both modes.
// Without hints, ARI reports the source and the choice, never the solution.
function signalTalk(){
 if(singleTrip)return oneTrip.signal();
 if(!prefs.hints&&scans().length<3)return;
 const radio=prefs.hints?[['Zurück zum Funk',ari]]:[];
 if(seen('silent'))return popup('ARI / Silberschlucht',records[seen('counterbeat')?'counterbeat':'silent'][1],radio,'Funk beenden');
 if(s.unlocked)return popup('ARI / Flugschreiber','Der zweite Sender gehört zur KEPLER. Beim vierten Takt hört er zu. Und ich hatte mich schon auf außerirdisches Radio gefreut.',radio,'Funk beenden');
 const found=scans();
 if(found.length<3){
  const clue=found.length?'Alle elf Sekunden kommt ein Signal. Miss an allen drei Orten, damit ich die Quelle finden kann.':'Alle elf Sekunden knackst es im Empfänger. Der Scanner könnte herausfinden, woher das kommt.';
  return popup('ARI / Nebensignal',clue,[['Scanner aufrufen',()=>panel('scan')],...radio],'Funk beenden')
 }
 record('trace');save();
 if(s.log.includes('warn')||s.log.includes('wait')){
  const entry=s.log.includes('warn')?'warn':'wait';
  return popup('ARI / Nebensignal',entry==='warn'?'Jona hat die Warnung gehört. Du kannst den Sender jetzt einfach öffnen.':(prefs.hints?'Jeder vierte Impuls fehlt. Das Muster wiederholt sich. ':'Das Muster wiederholt sich. ')+'Ich habe die Aufnahme gesichert.',[['Position anzeigen',()=>panel('map')],...radio],'Funk beenden')
 }
 const result='Die Schirmpilze blitzen auf, bevor der Empfänger reagiert. Das Radar hat den Sender gefunden. Er liegt unten in der Schlucht.';
 const choices=s.done?[
  ['Warne Sieben vor dem Abstieg.',()=>{record('warn');save();signalTalk()}],
  ['Zeichne erst das Muster auf.',()=>{record('wait');save();signalTalk()}]
 ]:[['Wo liegt die Quelle?',()=>panel('map')],...radio];
 popup('ARI / Ortung',result+(s.done?' Was soll ich tun?':' Sobald wir Sieben erreichen, können wir die Position weitergeben.'),choices,'Funk beenden')
}
