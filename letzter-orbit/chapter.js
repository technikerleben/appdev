'use strict';
// Kapitel II – the relay is the checkpoint. The first three surveys stay optional.
const chapterTitle='II · Der vierte Takt';
const secondSites={canyon:'pulse',bridge:'hull',hangar:'bus'};
Object.assign(records,{
 canyon:['Silberschlucht','Am Sicherungsseil geht es zurück zur Hochebene. Hinter Kapsel 07 verlaufen zwei Spuren nach Osten, bis zum Rand der Schlucht.'],
 bridge:['Wracksteg','Der Hangar ist beim Absturz abgerissen. Er steckt im Fels gegenüber. Seine Laderampe reicht gerade bis ans Ufer.'],
 hull:['Schiffsname','An der Wand steht KEPLER. Der Steg ist verbogen, hält aber noch. Hinter dem großen Tor sehe ich die Fähre.'],
 seven:['Kapsel 07','Jona und die verletzte Enna warten an der äußeren Schleuse des Hangars. Die Flaschen an der Kapsel sind voll.'],
 enna:['Enna','Enna hat sich das Bein gebrochen. Ich kenne ihr „Gut“ von der Krankenstation. Ich habe ihr versprochen, dass wir zusammen fliegen.'],
 pulse:['Sendepause','Dreimal blinkt das Licht, dann ist Pause. Genau dann kann ich das Schloss öffnen.'],
 unlocked:['Flugschreiber','Der Flugschreiber ist offen. Innen steckt ein Chip mit den Flugdaten.'],
 core:['Speicherchip','Der Chip zeigt, wo wir unser Schiff finden. Er gehört ins Cockpit der Fähre.'],
 cable:['Kupferband','Das Kupferband unter der losen Platte passt an die beiden Schrauben am Triebwerk.'],
 hangar:['Hangar','Eine Fähre hat den Aufprall überstanden. Auf der Tragfläche steht noch der Name, den Enna ihr gegeben hat. MÖWE.'],
 bus:['Bordnetz','Für alle drei Geräte reicht der Strom nicht. Die Kühlung muss laufen. Sobald der Druck stabil ist, kann ich die Pumpe abschalten.'],
 grounded:['Kupferband','Das Kupferband sitzt fest. Am Heck sprühen keine Funken mehr.'],
 pressure:['Pumpe','Der Druck hält auch bei abgeschalteter Pumpe. Jetzt kann der Strom zum Flugrechner.'],
 online:['Flugrechner','Die MÖWE läuft wieder mit ihrer eigenen Batterie.'],
 installed:['Flugbahn','Der Chip steckt im Cockpit. Am grünen Bildschirm kann ich ausrechnen, wann wir starten müssen.'],
 plotted:['Fenster zum Orbit','Wir haben einen Kurs zum Rückkehrschiff. Drei Plätze, zwei funktionierende Sauerstoffanschlüsse. Ich werde niemanden hierlassen.']
});
function secondGoal(tip=false){
 const step=(goal,help)=>tip?help:goal;
 if(s.plotted)return rescueGoal(tip);
 if(!s.chapter2)return step('Steige rechts vom Funkmast in die Silberschlucht hinab.',s.air<32?'Tanke in Kapsel 03 auf. Für den Abstieg brauchst du 32 % einschließlich Rückweg.':'Folge dem Pfeil rechts unterhalb des Funkmasts. Sieben hat dort ein Seil befestigt.');
 if(!s.seven)return step('Finde heraus, wo die Besatzung von Kapsel 07 ist.','Benutze die offene Luke von Kapsel 07 oder funke Sieben über den Hangarcomputer an.');
 if(!s.unlocked)return step('Untersuche den orangefarbenen Sender in der Schlucht.',s.log.includes('warn')?'Jona hat den Sender bereits entriegelt. Öffne das Gehäuse.':'Öffne den Flugschreiber und sende den Befehl im vierten Takt. Da ist die Leitung frei.');
 if(!has('core')&&!s.installed)return step('Hol den Speicherchip aus dem Flugschreiber.','Benutze dein Multitool mit dem orangefarbenen Flugschreiber.');
 if(!s.grounded&&!has('cable'))return step('Am Triebwerk fehlt ein Stück Kupferband. Finde Ersatz.','Rechts neben dem Flugschreiber liegt eine lose Abdeckung. Löse ihr Kupferband mit dem Multitool.');
 if(!s.grounded)return step('Befestige das Kupferband am Triebwerk der Fähre.','Hinter Kapsel 07 führt der Wracksteg zum offenen Hangartor hinauf. Benutze das Kupferband mit dem Triebwerk links am Heck.');
 if(!s.online)return step('Schalte am gelben Kasten den Strom für die Fähre ein.',s.pressure?'Lass die Kühlung an. Schalte die Pumpe aus und die Navigation ein.':'Schalte am Verteiler erst die Kühlung ein, dann die Pumpe. Die Navigation muss dabei aus sein.');
 if(!s.installed)return step('Setze den Speicherchip in die Fähre ein.','Benutze den Speicherchip mit dem blauen Cockpitfenster der MÖWE.');
 return step('Finde am Hangarcomputer heraus, wann ihr starten müsst.','Benutze den grünen Bildschirm links von der Fähre und wähle „Startzeit berechnen“.')
}
function chapterObjects(){
 if(s.room==='bridge')return [
  obj('bank','Silberschlucht',[0,141,42,42],24,'go','Hier liegt das freie Ende des Ladestegs auf. Links geht es zurück zu Kapsel 07.','exit left'),
  obj('falls','Silberfluss',[106,59,142,58],177,'look','Von der Hochebene sah der Fluss so schmal aus. Jetzt spüre ich die Gischt am Visier.'),
  obj('hull','Hangar der KEPLER',[301,12,63,76],326,'look','Der Hangar steckt im Fels. Zum Glück reicht die Laderampe über den Fluss.'),
  obj('gate','Hangartor',[370,44,80,61],420,'go','Durch das aufgerissene Frachttor sehe ich das Heck einer Landefähre.','exit gate')];
 if(s.room==='canyon')return [
  obj('climb','Hochebene',[0,8,42,158],32,'go','Ein Sicherungsseil mit automatischer Winde. Der Aufstieg kostet 12 % Sauerstoff.','exit up'),
  obj('seven','Kapsel 07',[81,44,96,112],165,'use','Unten an der Luke blinkt der Funkhörer. Die Spuren zweier Menschen führen zum Steg. Eine Spur schleift.'),
  obj('tanks','Reserveflaschen',[47,98,34,52],78,'use','Zwei Sauerstoffflaschen und eine Ladebuchse. Mein Anzug hat denselben Anschluss.'),
  obj('river','Silberfluss',[217,75,111,75],263,'look','Das Wasser dampft. Wer den schmalen Wartungssteg da drüben gebaut hat, verdient eine Gehaltserhöhung.'),
  obj('beacon','Flugschreiber',[335,104,64,49],339,s.unlocked&&!has('core')&&!s.installed?'take':'open',
   s.unlocked?'Der Schreiber ist entriegelt.': 'Ein Ortungssender der KEPLER. Die Lampe blinkt dreimal, dann bleibt sie einen Takt dunkel.'),
  obj('plate','Lose Abdeckung',[405,116,55,40],415,'look',has('cable')||s.grounded?'Nur noch verbogenes Blech.':'Unter der Abdeckung ist ein geflochtenes Kupferband verschraubt.'),
  ...(!seen('s4')?[obj('reserve','Notfach unter der Rampe',[125,134,41,27],192,'look','Ein Dreieck. Der elektrische Verschluss hat keinen Strom.')]:[]),
  obj('cross','Wracksteg',[442,155,38,38],454,'go','Hinter den Platten beginnt ein Metallsteg. Er führt über den Fluss.','exit')];
 return [
  obj('leave','Wracksteg',[0,146,34,46],28,'go','Durch das offene Tor hinaus auf den Ladesteg.','exit left'),
  obj('terminal','Hangarcomputer',[40,87,49,60],96,'use','Der grüne Bildschirm hat eine eigene Batterie.'),
  obj('engine','Triebwerk',[96,66,62,54],124,'look',s.grounded?'Das Kupferband sitzt fest.':'Zwischen den Schrauben sprühen Funken. Da hing mal ein Kupferband.'),
  obj('shuttle','Landefähre MÖWE',[159,86,188,51],212,'look','Enna hat einen kleinen Vogel auf die Tragfläche gemalt. Die MÖWE. Sie hat es tatsächlich geschafft.'),
  obj('cockpit','Cockpit',[248,69,72,31],266,'use',s.installed?'Der Speicherchip sitzt im Flugrechner.':'Unter dem Fenster ist ein Schlitz für einen Speicherchip.'),
  ...(!s.plotted?[
   obj('side','Handrad der Seitentür',[435,74,45,72],424,'look','Das Rad sitzt fest. Auf der anderen Seite ist alles still.'),
   obj('service','Serviceklappe',[211,91,36,32],214,'look','Die Klappe ist gesperrt. Die Anzeige am Griff bleibt dunkel.'),
   obj('airValve','Sauerstoffanschluss',[304,100,26,31],289,'look','Eine Buchse für eine zweite Sauerstoffleitung.')
  ]:[]),
  ...(!seen('s4')?[obj('platform','Ladehebel',[350,111,34,45],389,'look','Der Hebel ist blockiert. Der Ladeplattform fehlt Strom.')]:[]),
  obj('power','Stromverteiler',[391,57,44,89],385,'use','Drei Schalter, aber nur Strom für zwei Geräte. Die Kühlung muss anbleiben.')];
}
function descend(){
 if(s.air<32)return say(prefs.hints?'Abstieg 12 %, Rückweg bis Kapsel 03 weitere 20 %. Erst in der Kapsel auftanken.':'Für Hin- und Rückweg brauche ich 32 % Sauerstoff.',prefs.hints);
 const first=!s.chapter2;
 if(first){
  s.checkpoint=JSON.parse(JSON.stringify({...s,room:'ridge',x:423,y:153,face:1}));
  s.chapter2=true
 }
 s.air-=12;enter('canyon',32,1);
 rideCable(false,()=>{
  if(first)popup(chapterTitle,'Silberschlucht · 180 Meter unter dem Funkmast|Das Seil schwingt noch. Vor der Kapsel liegen zwei Paar Fußspuren. Daneben im Staub eine Nachricht, mit einem Handschuh geschrieben.|„Drei, hör den Funk ab.“',[],'Seil aushaken')
 })
}
// Charge for a full crossing only. A detour back to the same bank is free.
function approach(from){
 const uphill=from==='canyon';
 s.bridgeFrom=from;
 enter('bridge',uphill?40:405,uphill?1:-1,uphill?'Da oben steckt der Hangar im Fels. Über die Rampe komme ich direkt zum Tor.':'Die Rampe führt hinunter zu Kapsel 07.')
}
function finishBridge(to){
 const crossed=s.bridgeFrom!==to;
 if(crossed)s.air-=6;
 delete s.bridgeFrom;
 if(to==='canyon')return enter('canyon',428,-1);
 enter('hangar',39,1,'Die MÖWE! Ich erkenne den kleinen Vogel, den Enna auf die Tragfläche gemalt hat.')
}
function sevenRadio(){
 if(seen('s1'))return popup('Kapsel 07 / Funk',crewLocation(),crewHelpOptions(),'Funk beenden');
 s.seven=true;record('seven');save();
 const message=s.plotted?'„Enna sagt, wir sollen ihren Platz freihalten. Sie hat noch nie einen Start der MÖWE verpasst.“':
  s.installed?'„Am Hangarcomputer kannst du jetzt die Startzeit berechnen.“':
  s.unlocked?'„Bring den Chip zur Fähre. Ohne ihn finden wir das Rückkehrschiff nie.“':
  s.log.includes('warn')?'„Danke für die Warnung! Ich hab das Schloss am Sender für dich geöffnet.“':
  '„Das zweite Signal kommt vom Flugschreiber. Er weiß, wo unser Schiff ist. Warte, bis das Licht kurz ausbleibt. Dann kannst du ihn öffnen.“';
 popup('Kapsel 07 / Jona','„Drei? Jona hier. Ich hab Enna über den Steg gebracht. Ihr Bein ist gebrochen. Wir warten an der Außenschleuse des Hangars.“|'+message,[
  ['Kann ich Enna sprechen?',ennaRadio],
  ['Was braucht die Fähre?',()=>popup('Kapsel 07 / Jona',s.grounded?secondGoal(true):'„Am Triebwerk fehlt ein Kupferband. Schau mal unter dem Blech neben dem Sender. Danach kannst du den Strom einschalten.“',[],'Verstanden')],
  ['Wo kann ich auftanken?',()=>popup('Kapsel 07 / Jona','„Links an unserer Kapsel hängen zwei Flaschen. Nimm dir, was du brauchst.“',[],'Danke')]
 ],'Funk beenden')
}
function ennaRadio(){
 record('enna');save();
 popup('Funk / Außenschleuse',[
  ['suit','Enna? Ich bin’s. Wie geht’s dir?'],
  ['enna','Gut.'],
  ['suit','Du weißt, dass ich das auf der Krankenstation auch nie geglaubt habe.'],
  ['enna','Das Bein tut höllisch weh. Wie geht’s der MÖWE?'],
  ['suit','Die MÖWE ist nach dir dran. Kannst du die Zehen bewegen?'],
  ['enna',s.grounded?'Ja. Und sag mir bitte, dass du das Kupferband am Triebwerk festgeschraubt hast.':'Ja. Am Triebwerk fehlt ein Kupferband. Unter dem Blech beim Sender ist eins.'],
  ['suit',s.grounded?'Sitzt fest. Jetzt bist du dran. Ich hol dich ab. Wir fliegen zusammen.':'Gut. Ich kümmere mich drum. Und dann hol ich dich ab. Wir fliegen zusammen.']
 ],[['Zurück zu Jona',sevenRadio]],'Funk beenden')
}
function releaseRecorder(){
 s.unlocked=true;record('unlocked');tone(870,.2);ui();say('Das Schloss springt auf. Zwei Schrauben halten den Chip fest.')
}
function recorder(){
 if(s.installed||has('core'))return say('Der Steckplatz ist leer. Der Notsender läuft unabhängig weiter.');
 if(s.unlocked)return say('Zwei winzige Schrauben halten den Chip fest. Gut, dass ich mein Multitool habe.');
 if(s.log.includes('warn'))return releaseRecorder();
 const known=prefs.hints&&(s.log.includes('wait')||s.log.includes('pulse'));
 popup('Flugschreiber / Empfang',known?'ARI hat die Sendepause markiert. Bei welchem Takt soll ich das Schloss öffnen?':'Der Sender hört nur in der Pause zu. Bei welchem Takt soll ich das Schloss öffnen?',
  [1,2,3,4].map(n=>['Takt '+n+(known&&n===4?' · Pause':''),()=>{
   if(n===4)return releaseRecorder();
   tone(114,.2);say(prefs.hints?'Der Sender übertönt mich. Ich sollte ihn mir genauer anschauen oder den Scanner benutzen.':'Der Sender übertönt mich.')
  }]));
 const display=document.createElement('div');display.className='pulses';
 for(let i=0;i<4;i++){const led=document.createElement('i');led.style.animationDelay=i*.6+'s';display.append(led)}
 $('content').children[1].append(display)
}
function switchboard(){
 if(!s.grounded)return say(prefs.hints?'Solange am Triebwerk Funken sprühen, bleibt der Strom aus. Dort fehlt ein Kupferband.':'Der Stromverteiler schaltet sofort wieder ab.',prefs.hints);
 if(s.online)return say('Die Fähre hat wieder Strom.',true);
 const loads=[['Kühlung',2],['Druckpumpe',3],['Navigation',3]];
 const draw=()=>loads.reduce((w,[,kw],i)=>w+((s.circuits>>i&1)*kw),0);
 popup('MÖWE / Notstrom','',loads.map(([name])=>[name]),'Verteiler schließen');
 const nodes=$('content').children;
 nodes[1].setAttribute('role','status');
 nodes[1].className='loadInfo';
 function update(message){
  const load=draw();
  nodes[1].textContent=load+' / 5 kW · '+(s.pressure?'Druck stabil':'Kein Druck');
  const rail=document.createElement('span');rail.className='rail';
  for(let i=0;i<5;i++){
   const bar=document.createElement('i');
   if(i<load)bar.className=i<2?'cool':'aux';
   rail.append(bar)
  }
  const guidance=s.pressure?'Schalte die Pumpe aus. Jetzt reicht der Strom für die Navigation.':'Erst die Kühlung einschalten, dann die Pumpe.';
  nodes[1].append(rail,message||(prefs.hints?guidance:''));
  loads.forEach(([name,kw],i)=>{
   const on=!!(s.circuits&1<<i);
   nodes[2+i].textContent=(on?'AN  · ':'AUS · ')+name+'  '+kw+' kW';
   nodes[2+i].setAttribute('aria-pressed',on)
  })
 }
 loads.forEach((_,i)=>nodes[2+i].onclick=()=>{
  const next=s.circuits^1<<i;
  if((next&6)&&!(next&1))return update('Die Kühlung muss laufen.');
  if(next===7)return update(prefs.hints?'Dafür reicht der Strom nicht. Schalte erst die Pumpe aus.':'Überlastung.');
  if((next&4)&&!s.pressure)return update(prefs.hints?'Für die Lenkung fehlt noch Druck. Schalte zuerst die Pumpe ein.':'Zu wenig Druck.');
  s.circuits=next;tone(360+i*165);
  if(next===3){s.pressure=true;record('pressure')}
  if(next===5){
   s.online=true;record('online');dialog.close();ui();tone(1010,.3);
   return say(prefs.hints?'Die Fähre hat wieder Strom. Jetzt fehlt der Chip mit den Flugdaten.':'Die Fähre hat wieder Strom.',true)
  }
  update('');save()
 });
 update('')
}
function flightPlan(){
 s.plotted=true;record('plotted');ui();
 popup('Kapsel 07 / Startfenster','„Drei, wir sehen deine Flugbahn. In 47 Minuten kommt das Rückkehrschiff über den Horizont. Dann haben wir genau einen Versuch.“|„Eine Sache noch. Ennas Sauerstoffanschluss ist abgerissen. Wir sind drei. Die Fähre kann nur zwei versorgen.“|Kapitel II abgeschlossen · Der vierte Takt',s.room==='hangar'&&!seen('s1')?[[ 'Dem Klopfen rechts folgen',()=>visit(nearby().find(o=>o.id==='wheel')) ]]:[],'Weiter erkunden')
 const plot=document.createElement('div');
 plot.innerHTML=`<svg viewBox="0 0 440 118" role="img" aria-label="Aufstieg der MÖWE zum Rückkehrschiff in 47 Minuten" class="trajectory">
 <defs><pattern id="grid" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M22 0H0V22" fill="none" stroke="#1b374a"/></pattern></defs>
 <path d="M0 0H440V118H0Z" fill="url(#grid)"/>
 <path d="M0 84Q128 44 322 118H0Z" fill="#133b49" stroke="#3c858c"/>
 <path d="M0 35Q210 -42 440 58" stroke="#638392" stroke-dasharray="4 5" fill="none"/>
 <path d="M66 72Q133 -24 368 31" class="ascent" stroke="#62f3dc" fill="none" stroke-width="2.5"/>
 <circle cx="66" cy="72" r="4" fill="#ffd6a2"/><circle cx="368" cy="31" r="8" stroke="#ffaf64" fill="none"/>
 <path d="M354 31H382M368 17V45" stroke="#ffaf64"/>
 <g font-size="15" fill="#d3fff2"><text x="26" y="101">KHARON IV</text><text x="197" y="62">T − 47 MIN</text><text x="303" y="85">RENDEZVOUS</text></g></svg>`;
 $('content').children[0].append(plot)
}
function terminal(){
 if(s.plotted)return popup('Hangar / MÖWE',prefs.hints?rescueGoal():'Flugbahn gespeichert. Das Startfenster steht fest.',[
  ...(!seen('s1')?[['Dem Klopfen rechts folgen',()=>visit(nearby().find(o=>o.id==='wheel'))]]:[]),
  ['Startfenster abspielen',flightPlan],...crewHelpOptions()
 ],'Terminal verlassen');
 const status=!s.grounded?'Fehler am Triebwerk.':!s.online?'Kein Strom.':!s.installed?'Flugdaten fehlen.':'Flugdaten geladen.';
 const diag=!s.grounded?'Am Triebwerk fehlt ein Kupferband.':!s.online?'Lass die Kühlung an. Sobald der Druck stabil ist, kannst du die Pumpe ausschalten. Dann reicht der Strom für die Navigation.':!s.installed?'Der Computer läuft. Setze den Chip am Cockpit ein.':'Wir wissen, wo das Schiff ist. Jetzt können wir die Startzeit berechnen.';
 popup('Hangar / MÖWE',prefs.hints?diag:status,[
  ...(s.installed?[['Startzeit berechnen',flightPlan]]:[]),
  ['Letzten Werftbericht lesen',()=>popup('Werftbericht / Enna','„Die MÖWE hat jetzt drei Sitze. Jona meint, ich hätte lieber Platz für Gepäck lassen sollen. Ich habe ihn gefragt, wer von uns dann im Frachtraum mitfliegt.“',[],'Schließen')],
  ['Sieben anfunken',sevenRadio]
 ],'Terminal verlassen')
}
function secondAction(id,v,item){
 const o=nearby().find(o=>o.id===id);
 if(o.default==='go'&&(item||v!=='go'))return say(item?o.look:verbReply(o,v));
 if(item==='scanner')return survey();
 if(['side','service','airValve','platform','reserve'].includes(id))return say(item?'Das passt hier nicht.':o.look);
 if(id==='plate'&&item==='tool'){
  if(has('cable')||s.grounded)return say('Das Kupferband ist schon ausgebaut.');
  s.bag.push('cable');record('cable');tone(710);return say('Ein Stück Kupferband. Sogar die Löcher für die Schrauben sind noch heil.')
 }
 if(id==='engine'&&item==='cable'){
  s.grounded=true;remove('cable');record('grounded');person.repairAt=now;person.pose='repair';tone(880);
  return say('Beide Enden verschraubt. Der Stromverteiler lässt sich jetzt einschalten.')
 }
 if(id==='beacon'&&item==='tool'&&s.unlocked&&!has('core')&&!s.installed){
  s.bag.push('core');record('core');tone(930);return say('Der Speicherchip ist frei. Jetzt brauche ich den Flugrechner der Fähre.')
 }
 if(['cockpit','shuttle','terminal'].includes(id)&&item==='core'){
  if(!s.online)return say('Das Cockpit hat keinen Strom. Ich muss erst die Navigation einschalten.');
  if(id==='terminal')return say('Der Chip gehört in den Schlitz unter dem Cockpitfenster.');
  s.installed=true;remove('core');record('installed');tone(1020);return say(prefs.hints?'Der Chip funktioniert. Am grünen Bildschirm kann ich jetzt den Kurs berechnen.':'Der Chip funktioniert.',true)
 }
 if(item&&!(id==='beacon'&&item==='tool'))return say('Das passt hier nicht.');
 if(v==='talk'&&id!=='seven'&&id!=='terminal')return say(verbReply(o,v));
 if(id==='climb'){
  if(s.air<20)return say(prefs.hints?'Für den Weg zurück zu Kapsel 03 brauchst du 20 %. Fülle den Tank an Kapsel 07.':'Der Rückweg kostet 20 % Sauerstoff.',prefs.hints);
  person.face=1;
  return rideCable(true,()=>{s.air-=12;enter('ridge',440,-1)})}
 if(id==='cross'){
  if(s.air<12)return say(prefs.hints?'Ich brauche 12 % für den Hin- und Rückweg. An Kapsel 07 hängen Reserveflaschen.':'Ich brauche 12 % für den Hin- und Rückweg.',prefs.hints);
  return approach('canyon')
 }
 if(id==='leave')return approach('hangar');
 if(id==='gate')return finishBridge('hangar');
 if(id==='bank')return finishBridge('canyon');
 if(id==='seven')return sevenRadio();
 if(id==='tanks'){s.air=s.energy=100;tone(790);return say('Sauerstoff und Akku sind voll.',true)}
 if(id==='beacon')return recorder();
 if(id==='plate')return say(has('cable')||s.grounded?'Das Band ist schon ab.':'Das Kupferband ist an beiden Enden verschraubt.');
 if(id==='power')return switchboard();
 if(id==='terminal')return terminal();
 if(id==='cockpit'||id==='shuttle')return say(s.installed?'Am grünen Bildschirm kann ich unsere Startzeit berechnen.':s.online?'Ein leerer Schacht für den Speicherchip.':'Das Cockpit ist dunkel. Ich prüfe den grünen Bildschirm.');
 return say(verbReply(o,v))
}
